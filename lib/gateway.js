import { noteSuppressed } from './best-effort.js';
import { createArtifactStore } from './webapp.js'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { installModelSelection } from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { SessionId } from '@deepseek-ai/dsh-session'
import createAdapters from './adapters/index.js'
import { sessionKey } from './topics.js'
import { resolveNamedHome, listHomes } from './homes.js'
import { assistantText } from './text.js'
import { collectAssistantParts } from './outbound.js'
import { extractTextDelta, extractReasoningDelta, extractToolName } from './stream.js'
import { clearModelCatalogCache } from './models.js'
import { createVoicePrefs } from './voice-prefs.js'
import { executeMessengerAsk, releaseCallbacks, rejectPendingAsk } from './ask.js'
import { createPersonaStore, BUILTIN_PERSONAS } from './personas.js'
import { formatAlertMessage, resolveAlertTarget } from './alerts.js'
import { createScheduler } from './scheduler.js'
import { createPairingStore } from './pairing.js'
import { isTopicGoneError } from './telegram-errors.js'
import { ensureContentArray } from './content-guard.js'
import { ApiHealthTracker } from './api-health.js'
import { t } from './locales/index.js'
import { handleGatewayCommand } from './gateway-commands.js'
import { handleGatewayCallback } from './gateway-callbacks.js'
import { runGatewayTurn, buildUserContent, answerApproval } from './gateway-turn.js'
import {
  syncTelegramCommands,
  mirrorSessionToForumTopic, relayTurnToForumMirror,
  restoreSkillGesture,
} from './forum-mirror.js'
import { resolveInternalBaseUrl } from './config.js'
import { resolveEffectiveCwd, registerSessionInWorkspace, createTopicWorkspaceStore, getCwdWarning } from './workspace.js'
import { chatLabel } from './labels.js'
import { createOutboxQueue, resolveOutboxStoragePath } from './outbox.js'
import { createSessionOwnerStore } from './session-owners.js'
import { realpathSync } from 'node:fs'
import { resolve } from 'node:path'


const PLUGIN = 'dsh-messenger-gateway'

export class Gateway {
  constructor(ctx, config, hooks = {}) {
    this.ctx = ctx
    this.config = config
    this.hooks = hooks
    this.chats = new Map()
    // Single-flight chat creation (#215): key -> in-flight createChat promise
    this.chatCreating = new Map()
    // DLQ alert rate limiting (#226): chatId -> last alert timestamp
    this.dlqAlertAt = new Map()
    this.sessionToChat = new Map()
    this.sessionToThread = new Map()
    this.threadToSession = new Map()
    this.pending = new Map()
    this.pendingAsks = new Map()
    this.adapters = new Map()
    this.adapterList = []
    this.recentSessions = new Map()
    // True after stop(): start() must bail out when it has been overtaken.
    this.stopped = false
    this.disposeListener = undefined
    this.idleTimer = undefined
    this.callbackIndex = new Map()
    this.logger = ctx?.logger || console
    const home = process.env.DSH_HOME || join(homedir(), '.dsh')
    this.pairing = createPairingStore(join(home, 'messenger-gateway', 'pairing.json'), { logger: this.logger })
    this.voicePrefs = createVoicePrefs(join(home, 'messenger-gateway', 'voice-prefs.json'), { logger: this.logger })
    this.chatTts = createVoicePrefs(join(home, 'messenger-gateway', 'chat-tts.json'), { logger: this.logger })
    this.muted = createVoicePrefs(join(home, 'messenger-gateway', 'muted.json'), { logger: this.logger })
    this.personas = createPersonaStore(join(home, 'messenger-gateway', 'personas.json'), { logger: this.logger })
    this.topicWorkspaces = createTopicWorkspaceStore(join(home, 'messenger-gateway', 'topic-workspaces.json'), { logger: this.logger })
    this.sessionOwners = createSessionOwnerStore(join(home, 'messenger-gateway', 'session-owners.json'), { logger: this.logger })
    this.chatLocales = createVoicePrefs(join(home, 'messenger-gateway', 'chat-locales.json'), { logger: this.logger })
    this.outbox = createOutboxQueue({
      storagePath: resolveOutboxStoragePath(join(home, 'messenger-gateway')),
      senderFn: async (job) => {
        await this.messengerSend(job.target, job.payload)
      },
      onDlq: (job, err) => {
        this.notifyDlq(job, err)
      },
      logger: this.logger,
    })
    this.scheduler = createScheduler(join(home, 'messenger-gateway', 'scheduled.json'), async (task) => {
      const target = {
        platform: task.platform || 'telegram',
        chatId: task.chatId,
        threadId: task.threadId || 0,
      }
      const locale = this.resolveLocale({ chatId: task.chatId })
      if (task.prompt || task.action === 'prompt') {
        const promptText = task.prompt || task.text
        try {
          await this.dispatchAutonomousPrompt(target, promptText, locale)
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err)
          this.ctx.logger?.warn?.(`dsh-messenger-gateway: cron prompt error: ${msg}`)
          await this.sendToMessenger(target, {
            text: `⚠️ <b>[Cron Error]</b>\n${msg}`,
          }).catch((e) => this.recordApiFailure('cron.error_alert', e))
        }
      } else {
        const text = t('remind.prefix', { text: task.text }, locale)
        await this.sendToMessenger(target, { text })
      }
    }, { logger: this.ctx?.logger || console })
    this.stats = { sent: 0, errors: 0, startedAt: Date.now() }
    this.apiHealth = new ApiHealthTracker({ logger: this.logger })
    this.artifactStore = createArtifactStore(100)
    this.skillNameMap = new Map()
    this.rawSkillNames = new Set()
  }

  get consecutiveApiFailures() {
    return this.apiHealth.consecutiveFailures
  }

  get lastApiError() {
    return this.apiHealth.lastError
  }

  recordApiFailure(op, err) {
    this.apiHealth.recordFailure(op, err)
  }

  recordApiSuccess() {
    this.apiHealth.recordSuccess()
  }

  resolveWebAppUrl() {
    const tg = this.tg() || {}
    if (tg.webAppEnabled === false) return ''
    if (tg.webAppUrl && String(tg.webAppUrl).trim()) return String(tg.webAppUrl).trim()
    const hookUrl = String(tg.webhookUrl || '').trim()
    if (hookUrl && hookUrl.startsWith('http')) {
      try {
        const u = new URL(hookUrl)
        return `${u.origin}/dsh-messenger-gateway/webapp`
      } catch (err) { if (err) { /* best-effort */ }
        // ignore malformed webhookUrl
      }
    }
    return ''
  }

  resolveLocale(input) {
    if (input?.locale) return input.locale
    const chatId = input?.chatId
    if (chatId && this.chatLocales?.get(chatId)) return this.chatLocales.get(chatId)
    if (input?.languageCode) {
      const code = String(input.languageCode).toLowerCase()
      if (code.startsWith('zh')) return 'zh'
      if (code.startsWith('en')) return 'en'
    }
    return this.config?.defaultLocale || 'en'
  }

  async dispatchAutonomousPrompt(target, promptText, locale = 'en') {
    const key = this.sessionKeyFor(target)
    const reply = async (payload) => {
      await this.sendToMessenger(target, typeof payload === 'string' ? { text: payload } : payload)
    }
    const input = {
      platform: target.platform || 'telegram',
      chatId: target.chatId,
      threadId: target.threadId || 0,
      text: promptText,
      reply,
      locale,
    }
    const chat = await this.getOrCreateChat(key, input)
    const turnInput = { ...input, attachments: [], inboundWasVoice: false }
    chat.turnActive = true
    try { chat.abort?.abort?.() } catch (err) { if (err) { /* best-effort */ } /* safe best-effort abort */ }
    const ac = new AbortController()
    // Per-turn ownership token (#211): state cleanup is ownership-scoped, so a
    // stale turn can never clear a newer turn's abort/state.
    chat.turnOwner = ac
    chat.abort = ac
    const run = chat.busy.then(() => this.runTurn(chat, turnInput, ac.signal))
    chat.busy = run.catch((e) => { noteSuppressed('gateway run', e) })
    run.catch((err) => {
      const msg = err instanceof Error ? err.message : String(err)
      this.ctx.logger?.warn?.(`dsh-messenger-gateway: cron turn: ${msg}`)
      if (chat.turnOwner === ac) {
        chat.turnActive = false
        chat.abort = undefined
      }
    })
    return run
  }

  isMuted(chatId) { return this.muted.get(chatId) === true }
  setMuted(chatId, on) { return this.muted.set(chatId, on) }

  baseUrl() {
    return resolveInternalBaseUrl(this.config, this.ctx)
  }

  tg() { return this.config.telegram || {} }

  effectiveAllowedIds() {
    const fromConfig = (this.tg().allowedUserIds || []).map(Number).filter(Number.isFinite)
    const fromPairing = this.pairing.listApproved()
    return [...new Set([...fromConfig, ...fromPairing])]
  }

  isUserAllowed(userId) {
    const ids = this.effectiveAllowedIds()
    const mode = this.tg()?.allowlistMode || 'closed'
    if (mode === 'closed') {
      return ids.length > 0 && ids.includes(Number(userId))
    }
    return ids.length === 0 || ids.includes(Number(userId))
  }

  resolveHomeTarget(platform = 'telegram', name) {
    const tg = this.tg()
    const home = resolveNamedHome(tg, name)
    if (!home) return null
    const out = { platform, chatId: home.chatId, homeName: home.name }
    if (home.threadId > 0) out.threadId = home.threadId
    return out
  }

  // DLQ alert delivery (#226): sent DIRECTLY (bypassing the outbox — alerting
  // about the queue through the queue is the recursion) and deduplicated per
  // chat (one alert per chat per 60s) so a permanently failing chat does not
  // generate an alert storm.
  notifyDlq(job, err) {
    const chatId = String(job.target?.chatId || '')
    const now = Date.now()
    const last = this.dlqAlertAt.get(chatId) || 0
    if (now - last < 60_000) {
      this.logger?.warn?.(`[outbox] DLQ alert for ${chatId} suppressed (rate limit): ${err?.message || err}`)
      return
    }
    this.dlqAlertAt.set(chatId, now)
    this.sendAlert('error', {
      code: 'OUTBOX_DLQ',
      message: `Outbox message failed permanently to ${job.target?.chatId}: ${err.message}`,
      chatId: job.target?.chatId,
      threadId: job.target?.threadId,
    }, { bypassOutbox: true }).catch((e) => this.recordApiFailure('outbox.dlq_alert', e))
  }

  async sendAlert(type, payload = {}, opts = {}) {
    try {
      const target = resolveAlertTarget(this)
      if (!target) return
      if (this.config.telegram?.alerts?.enabled === false) return
      const allowedEvents = this.config.telegram?.alerts?.events || ['error', 'pairing']
      if (type !== 'status' && !allowedEvents.includes(type)) return

      const text = formatAlertMessage(type, payload)
      // bypassOutbox: DLQ alerts must not re-enter the queue they report on (#226)
      await this.sendToMessenger(target, { text }, opts.bypassOutbox ? { reliable: false } : opts)
    } catch (err) {
      this.ctx.logger?.warn?.(`sendAlert (${type}): ${err.message}`)
    }
  }

  handleHostEvent(session, event) {
    if (!session || !event) return
    if (this.config.telegram?.forumMirrorEnabled) {
      if (event.type === 'turn/start' || event.type === 'session/create') {
        this.mirrorSessionToForumTopic(session).catch?.((e) => this.logger?.debug?.('mirror error:', e?.message || e))
      } else if (event.type === 'turn/end') {
        this.relayTurnToForumMirror(session, event).catch?.((e) => this.logger?.debug?.('relay mirror error:', e?.message || e))
      }
    }

    const collector = this.pending.get(session.id)
    if (!collector) return
    if (event.type === 'assistant/message') {
      const msg = event.data?.message || event.data
      const text = assistantText(msg)
      if (text) collector.lastText = text
      const extra = collectAssistantParts(msg)
      for (const img of extra.images) collector.images.push(img)
      const usage = event.data?.usage || msg?.usage
      if (usage) collector.usage = usage
    } else if (event.type === 'assistant/chunk') {
      const chunk = event.data?.chunk || event.data
      if (chunk?.type === 'usage' && chunk?.usage) {
        collector.usage = chunk.usage
      }
      const delta = extractTextDelta(event.data?.chunk || event.data)
      const reasoningDelta = extractReasoningDelta(event.data?.chunk || event.data)
      if (delta || reasoningDelta) {
        if (delta) collector.streamText = (collector.streamText || '') + delta
        if (reasoningDelta) collector.reasoningText = (collector.reasoningText || '') + reasoningDelta
        collector.onStream?.(collector.streamText || '', collector.toolName, collector.reasoningText)
      }
    } else if (event.type === 'tool/call') {
      collector.toolName = extractToolName(event.data || event) || collector.toolName
      collector.onStream?.(collector.streamText || '', collector.toolName, collector.reasoningText)
    } else if (event.type === 'tool/result') {
      collector.toolName = ''
      collector.onStream?.(collector.streamText || '', '', collector.reasoningText)
    } else if (event.type === 'turn/end') {
      collector.reason = event.data?.reason || event.reason || event.data
    }
  }

  async start() {
    this.stopped = false
    const onHost = (session, event) => this.handleHostEvent(session, event)
    const unsubs = [
      this.ctx.on('session/event', onHost),
      this.ctx.on('turn/end', (session, data) => onHost(session, { type: 'turn/end', data })),
      this.ctx.on('turn/start', (session, data) => onHost(session, { type: 'turn/start', data })),
      this.ctx.on('assistant/message', (session, message) => onHost(session, { type: 'assistant/message', data: { message } })),
      this.ctx.on('assistant/chunk', (session, chunk) => onHost(session, { type: 'assistant/chunk', data: { chunk } })),
      this.ctx.on('tool/call', (session, data) => onHost(session, { type: 'tool/call', data })),
      this.ctx.on('tool/result', (session, data) => onHost(session, { type: 'tool/result', data })),
    ]
    this.disposeListener = () => {
      for (const un of unsubs) {
        if (typeof un === 'function') un()
      }
    }
    const adapters = createAdapters({
      config: this.config,
      onMessage: (input) => this.handleMessage(input),
      onCallback: (cb) => this.handleCallback(cb),
      onUnauthorized: (input) => this.handleUnauthorized(input),
      isUserAllowed: (id) => this.isUserAllowed(id),
      logger: this.ctx.logger,
    })
    const dropAdapter = (adapter) => {
      this.adapters.delete(adapter.name)
      this.adapterList = this.adapterList.filter((item) => item !== adapter)
      if (this.tgAdapter === adapter) this.tgAdapter = undefined
    }
    if ((this.tg()?.allowlistMode || 'closed') === 'open' && this.effectiveAllowedIds().length === 0) {
      this.ctx.logger?.warn?.('[dsh-messenger-gateway] telegram allowlist is empty in "open" mode: the bot will accept messages from any Telegram user.')
    }
    for (const adapter of adapters) {
      // Register the adapter BEFORE `await adapter.start()`: starting an adapter
      // performs network calls (getMe/setMyCommands/deleteWebhook), and if a
      // stop() arrives meanwhile (a settings reload runs sync() -> stop()+start()),
      // an unregistered adapter would never be stopped and its getUpdates loop
      // would live forever. Several such leaked pollers steal the same updates
      // from each other — the bot answers a command 2-N times.
      this.adapterList.push(adapter)
      this.adapters.set(adapter.name, adapter)
      if (adapter.name === 'telegram') this.tgAdapter = adapter
      try {
        await adapter.start()
        if (this.stopped) {
          try { await adapter.stop?.() } catch (e) { this.logger?.debug?.('adapter stop error:', e?.message || e) }
          dropAdapter(adapter)
          return
        }
        this.ctx.logger?.info?.(`dsh-messenger-gateway: ${adapter.name} started`)
      } catch (err) {
        dropAdapter(adapter)
        this.ctx.logger?.warn?.(`dsh-messenger-gateway: ${adapter.name}: ${err.message}`)
      }
    }
    if (this.stopped) return
    if (this.adapters.has('telegram')) {
      await this.syncTelegramCommands().catch((err) => {
        this.ctx.logger?.warn?.(`Initial syncTelegramCommands: ${err?.message || err}`)
      })
    }
    if (this.stopped) return
    const rawIdle = Number(this.config.agent?.idleTimeoutMs)
    const idleMs = Number.isFinite(rawIdle) && rawIdle > 0 ? rawIdle : 86_400_000
    this.idleTimer = setInterval(() => this.reapIdle(), Math.min(idleMs, 60_000))
    this.idleTimer.unref?.()
    this.outbox?.start()
    this.scheduler.start()
  }

  // Async (#228): awaiting adapter stops lets the Telegram adapter flush its
  // pending media-group buffer BEFORE the chats below are disposed, so a
  // config change or restart can no longer drop an un-flushed album. The
  // production caller (index.js sync chain) already awaits stop(); the flag
  // changes above stay synchronous, so sync callers observe `stopped` and the
  // timer teardown immediately as before.
  async stop() {
    this.stopped = true
    if (this.outbox) this.outbox.stop()
    if (this.scheduler) this.scheduler.stop()
    if (this.disposeListener) this.disposeListener()
    clearModelCatalogCache()
    if (this.idleTimer) clearInterval(this.idleTimer)
    for (const a of this.adapterList) { try { await a.stop?.() } catch (e) { this.logger?.debug?.('adapter stop error:', e?.message || e) } }
    this.adapterList = []
    this.adapters.clear()
    this.tgAdapter = undefined
    for (const chat of this.chats.values()) chat.dispose().catch((e) => this.logger?.debug?.('dispose error:', e?.message || e))
    this.chats.clear()
    this.sessionToChat.clear()
    this.sessionToThread.clear()
    this.threadToSession.clear()
    this.recentSessions.clear()
    for (const pending of this.pendingAsks.values()) {
      releaseCallbacks(this.callbackIndex, pending.callbackKeys)
      rejectPendingAsk(pending, new Error('gateway stopped'))
    }
    this.pending.clear()
    this.pendingAsks.clear()
    this.callbackIndex.clear()
  }

  /**
   * Live config swap without gateway recreation (#224). Callers (index.js
   * sync) only route here when the transport-critical slice is unchanged, so
   * polling, active chats and pending asks survive; adapters that snapshot
   * safe options re-apply them from the matching config section.
   */
  applyConfig(next) {
    this.config = next
    let commandsChanged = false
    for (const adapter of this.adapterList) {
      const section = next?.[adapter.name]
      if (section && typeof adapter.applyLiveConfig === 'function') {
        const beforeCommands = adapter.name === 'telegram' ? JSON.stringify(adapter.commands || []) : ''
        adapter.applyLiveConfig(section, next)
        if (adapter.name === 'telegram' && JSON.stringify(adapter.commands || []) !== beforeCommands) {
          commandsChanged = true
        }
      }
    }
    return commandsChanged
  }

  getAdapter(platform) { return this.adapters.get(platform) }

  async sendToMessenger(target, payload, opts = {}) {
    if (opts.reliable !== false && this.outbox) {
      return this.outbox.enqueue({
        target,
        payload: typeof payload === 'string' ? { text: payload } : payload,
        type: opts.type || 'message',
      })
    }
    return this.messengerSend(target, payload)
  }

  async messengerSend(target, payload) {
    let resolved = target
    if (!resolved?.chatId && resolved?.platform) {
      const home = this.resolveHomeTarget(resolved.platform, resolved.home || resolved.name)
      if (!home) throw new Error('target.chatId required (or set telegram home channel)')
      resolved = { ...home, ...resolved, chatId: home.chatId, threadId: resolved.threadId ?? home.threadId }
    }
    // /mute stops ALL outbound delivery to the chat (#231): notify bridge,
    // messenger tool, HTTP sends and cron prompts all funnel through here.
    // The interactive turn conversation (chat.reply) is unaffected.
    if (resolved.chatId !== undefined && this.isMuted?.(resolved.chatId)) {
      return { ok: true, muted: true }
    }
    const adapter = this.getAdapter(resolved.platform)
    if (!adapter?.sendTo) throw new Error(`adapter ${resolved.platform} unavailable`)
    try {
      await adapter.sendTo(resolved.chatId, payload, { threadId: resolved.threadId })
      this.stats.sent++
      this.recordApiSuccess()
    } catch (err) {
      this.stats.errors++
      this.recordApiFailure('messengerSend', err)
      if (isTopicGoneError(err)) {
        this.logger?.warn?.(`messengerSend: topic gone for ${resolved.platform}:${resolved.chatId}:${resolved.threadId} — the chat/topic was deleted; skipping delivery`)
        return
      }
      throw err
    }
  }

  async messengerAsk(target, payload, timeoutMs = 300_000) {
    // Send-only adapters (#236): an interactive ask would hang until the
    // timeout because there is no inbound path — fail fast instead.
    const askAdapter = this.adapters.get(target?.platform)
    if (askAdapter?.sendOnly) {
      throw new Error(`interactive asks are not supported on send-only adapters (${target.platform})`)
    }
    return executeMessengerAsk(this, target, payload, timeoutMs)
  }


  async messengerProgress(target, payload) {
    await this.messengerSend(target, { text: payload.text })
  }

  async handleUnauthorized(input) {
    const { reply, userId, username } = input
    const locale = this.resolveLocale(input)
    if (!this.tg().pairingEnabled) {
      await reply(t('msg.not_allowed', {}, locale))
      return
    }
    try {
      const { code } = this.pairing.requestCode(userId, { username })
      await reply(t('msg.pairing_requested', { userId, code }, locale))
      this.sendAlert('pairing', { userId, username, code }).catch((e) => this.recordApiFailure('alert.pairing', e))
    } catch (err) {
      if (err.code === 'RATE_LIMIT') await reply(t('msg.pairing_rate_limit', {}, locale))
      else await reply(t('msg.exception', { message: err.message }, locale))
    }
  }

  async handleCallback(cb) {
    return handleGatewayCallback(this, cb)
  }

  sessionKeyFor(input) {
    const scope = this.config.agent?.sessionScope || 'user'
    return sessionKey({
      platform: input.platform,
      chatId: input.chatId,
      threadId: input.threadId || 0,
      userId: input.userId,
      chatType: input.chatType,
      scope,
    })
  }

  isChatBusy(chat) {
    return Boolean(chat?.turnActive)
  }

  async handleMessage(input) {
    const { text, reply } = input
    const key = this.sessionKeyFor(input)
    const body = String(text || '').trim()
    let attachments = [...(input.attachments || [])]
    const hasMedia = attachments.length > 0
    if (!body && !hasMedia) return
    if (body.startsWith('/')) {
      const cmdResult = await this.handleCommand(key, body, input)
      if (!cmdResult?.forwardToAgent) return
    }
    try {
      const chat = await this.getOrCreateChat(key, input)
      const photoOnlyMode = this.config.agent?.photoOnlyMode ?? 'prompt'
      const incomingPhotoOnly = hasMedia && attachments.every((a) => a.kind === 'photo' || a.kind === 'sticker') && !body
      if (incomingPhotoOnly && photoOnlyMode === 'prompt') {
        chat.pendingMedia = [...(chat.pendingMedia || []), ...attachments]
        const n = chat.pendingMedia.length
        const locale = this.resolveLocale(input)
        const msg = n === 1
          ? t('photo.received_one', {}, locale)
          : t('photo.received_many', { count: n }, locale)
        return reply(msg)
      }
      if (chat.pendingMedia?.length) {
        attachments = [...chat.pendingMedia, ...attachments]
        chat.pendingMedia = []
      }
      const inboundWasVoice = attachments.some((a) => a.kind === 'voice' || a.kind === 'audio')
      let personaOverride
      for (const [pId] of Object.entries(BUILTIN_PERSONAS)) {
        if (pId === 'default') continue
        const tag = `@${pId}`
        if (body.toLowerCase().includes(tag)) {
          personaOverride = pId
          break
        }
      }
      const cleanBody = restoreSkillGesture(this, body)

      // Try DSH runtime command execution (e.g. /compact, /goal, plugin commands)
      if (body.startsWith('/')) {
        const commandsService = this.ctx.get ? this.ctx.get('commands') : this.ctx?.commands
        if (commandsService && typeof commandsService.execute === 'function') {
          const cmdAbort = chat.abort || new AbortController()
          const createdAbort = !chat.abort
          if (createdAbort) {
            chat.abort = cmdAbort
          }
          try {
            const outcome = await commandsService.execute(chat.agent, cleanBody, attachments || [], cmdAbort.signal)
            if (outcome !== undefined) {
              const replyText = outcome?.result?.kind === 'text'
                ? outcome.result.text
                : (typeof outcome?.result?.text === 'string'
                    ? outcome.result.text
                    : (outcome?.result?.kind === 'error' ? (outcome.result.text || 'Command execution error') : undefined))
              const cmdName = cleanBody.split(/\s+/)[0]
              const msg = replyText ?? t('msg.command_done', { cmd: cmdName }, this.resolveLocale(input))
              if (msg) {
                await reply(msg)
              }
              return
            }
          } catch (cmdErr) {
            if (cmdAbort.signal.aborted) return
            const errMsg = cmdErr instanceof Error ? cmdErr.message : String(cmdErr)
            this.ctx.logger?.warn?.(`dsh-messenger-gateway: runtime command: ${errMsg}`)
            try { await reply(t('msg.exception', { message: errMsg }, this.resolveLocale(input))) } catch (repErr) { this.recordApiFailure('reply.exception', repErr) }
            return
          } finally {
            if (createdAbort && chat.abort === cmdAbort) {
              chat.abort = undefined
            }
          }
        }
      }

      const turnInput = { ...input, text: cleanBody, attachments, inboundWasVoice, personaOverride }

      // Hermes-like steer: while a turn is running, inject followup instead of abort+restart
      if (this.isChatBusy(chat)) {
        const steerText = body || (hasMedia ? '(steer: media)' : '')
        const content = await this.buildUserContent({
          ...turnInput,
          text: steerText,
          steer: true,
        }, undefined)
        chat.agent.followup(createUserMessage(/** @type {any} */ ({
          content: ensureContentArray(content),
          source: { kind: 'user', plugin: PLUGIN, form: 'steer', origin: 'telegram' },
        })))
        chat.lastUsed = Date.now()
        try { await reply(t('msg.steer_added', {}, this.resolveLocale(input))) } catch (err) { this.recordApiFailure('reply.steer_added', err) }
        return
      }

      // Mark busy BEFORE yielding to the poll loop, otherwise steer/stop never see an active turn.
      chat.turnActive = true
      try { chat.abort?.abort?.() } catch (err) { if (err) { /* best-effort */ } /* safe best-effort abort */ }
      const ac = new AbortController()
      // Per-turn ownership token (#211): state cleanup is ownership-scoped, so
      // a stale turn's finally/error handler can never clear a newer turn's
      // abort/state.
      chat.turnOwner = ac
      chat.abort = ac
      const run = chat.busy.then(() => this.runTurn(chat, turnInput, ac.signal))
      chat.busy = run.catch((e) => { noteSuppressed('gateway run', e) })
      // Do NOT await: Telegram poll is sequential; awaiting blocked steer and /stop until the turn finished.
      run.catch((err) => {
        const msg = err instanceof Error ? err.message : String(err)
        this.ctx.logger?.warn?.(`dsh-messenger-gateway: background turn: ${msg}`)
        this.sendAlert('error', {
          code: err?.code || 'BACKGROUND_ERROR',
          message: msg,
          sessionId: chat.agent?.session?.id,
          chatId: input.chatId,
          threadId: input.threadId,
        }).catch((e) => this.recordApiFailure('alert.turn', e))
        if (chat.turnOwner === ac) {
          chat.turnActive = false
          chat.abort = undefined
        }
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      this.ctx.logger?.warn?.(`dsh-messenger-gateway: message: ${msg}`)
      try { await reply(t('msg.exception', { message: msg }, this.resolveLocale(input))) } catch (repErr) { this.recordApiFailure('reply.exception', repErr) }
    }
  }

  async handleCommand(key, text, input) {
    return handleGatewayCommand(this, key, text, input)
  }

  async syncTelegramCommands() {
    return syncTelegramCommands(this)
  }

  async mirrorSessionToForumTopic(session) {
    return mirrorSessionToForumTopic(this, session)
  }

  async relayTurnToForumMirror(session, event) {
    return relayTurnToForumMirror(this, session, event)
  }

  async getOrCreateChat(key, input) {
    let chat = this.chats.get(key)
    if (!chat) {
      // Single-flight (#215): webhook updates and media-group flushes can hit
      // the same key concurrently; without a shared in-flight promise each
      // caller creates its own session and the loser is never disposed.
      let flight = this.chatCreating.get(key)
      if (!flight) {
        flight = (async () => {
          const threadKey = `${input.chatId}:${input.threadId || 0}`
          let existingSessionId = this.threadToSession.get(threadKey)
          if (existingSessionId) {
            const owner = this.sessionOwners?.get?.(String(existingSessionId))
            if (owner && owner !== key) existingSessionId = undefined
          }
          const created = await this.createChat(key, input, existingSessionId)
          this.chats.set(key, created)
          return created
        })()
        this.chatCreating.set(key, flight)
      }
      chat = await flight
    }
    chat.lastUsed = Date.now()
    chat.target = { platform: input.platform, chatId: input.chatId, threadId: input.threadId || 0 }
    return chat
  }

  resolveAgentModel() {
    const agentCfg = this.config.agent || {}
    let provider = String(agentCfg.provider || '').trim()
    let model = String(agentCfg.model || '').trim()
    if (provider && model) return { provider, model }
    const selection = this.ctx.get('agentDefaultModel')?.currentSelection?.()
    if (!selection?.provider || !selection?.model) {
      throw new Error('Please select a model in Settings -> Models (or set agent.provider/model in profile)')
    }
    return { provider: provider || selection.provider, model: model || selection.model }
  }

  resolveEffectiveCwdFor(chatId, threadId = 0) {
    if (this.topicWorkspaces) {
      const bound = this.topicWorkspaces.get(chatId, threadId)
      if (bound?.path) {
        const warning = getCwdWarning(bound.path)
        if (!warning) {
          try {
            return realpathSync(resolve(bound.path))
          } catch {
            return resolve(bound.path)
          }
        }
      }
    }
    return resolveEffectiveCwd(this.config.agent?.cwd, this.ctx?.logger)
  }

  async createChat(key, input, existingSessionId) {
    if (existingSessionId) {
      const owner = this.sessionOwners?.get?.(String(existingSessionId))
      if (owner && owner !== key) throw new Error('Session belongs to another chat')
    }
    const { provider, model } = this.resolveAgentModel()
    const agentCfg = this.config.agent || {}
    const cwd = this.resolveEffectiveCwdFor(input.chatId, input.threadId)
    const self = this
    const agents = this.ctx.get?.('agents') || this.ctx.agents
    const targetSessionId = existingSessionId ? SessionId(existingSessionId) : SessionId(`msgw-${randomUUID()}`)
    const setup = (agentCtx) => {
      installModelSelection(agentCtx, { current: { provider, model }, assembled: undefined })
      if (self.tg().approvalsEnabled !== false) {
        agentCtx.on('approval/request', (req, next) => self.answerApproval(key, req, next))
      }
    }
    const handle = existingSessionId
      ? (agents.resume
          ? await agents.resume({
              resumeSessionId: SessionId(existingSessionId),
              agentOptions: { provider, model },
              setup,
            })
          : await agents.create({
              sessionId: targetSessionId,
              meta: { cwd },
              agentOptions: { provider, model },
              setup,
            }))
      : await agents.create({
          sessionId: targetSessionId,
          meta: { cwd },
          agentOptions: { provider, model },
          setup,
        })
    await handle.agent.whenIdle()
    if (!existingSessionId) {
      await registerSessionInWorkspace(this.ctx, targetSessionId, cwd, this.ctx.logger).catch((e) => { this.logger?.debug?.('registerSessionInWorkspace error:', e?.message || e) })
    }
    // Opt-in: name the session after the chat that opened it, so a bot serving
    // several chats keeps an unambiguous session list.
    if (!existingSessionId && agentCfg.sessionTitleFromChat === true) {
      try {
        const titleService = this.ctx.get?.('sessionTitle') ?? this.ctx.sessionTitle
        const label = chatLabel({
          platform: input?.platform,
          chatType: input?.chatType,
          chatTitle: input?.chatTitle,
          threadId: input?.threadId || 0,
          userName: input?.userName,
          userUsername: input?.userUsername,
        })
        if (titleService?.rename && label) titleService.rename(handle.agent.session, label)
      } catch (err) {
        this.ctx.logger?.warn?.(`[dsh-messenger-gateway] session title rename failed: ${err?.message || err}`)
      }
    }
    const chat = {
      key, agent: handle.agent, dispose: handle.dispose, busy: Promise.resolve(),
      lastUsed: Date.now(), abort: undefined, pendingMedia: [], turnActive: false,
      sessionAllowlist: new Set(),
      target: input ? { platform: input.platform, chatId: input.chatId, threadId: input.threadId || 0 } : undefined,
    }
    this.sessionToChat.set(String(handle.agent.session.id), key)
    this.sessionOwners?.set?.(String(handle.agent.session.id), key)
    if (existingSessionId && input) {
      const threadKey = `${input.chatId}:${input.threadId || 0}`
      this.threadToSession.set(threadKey, existingSessionId)
      this.sessionToThread.set(existingSessionId, { chatId: input.chatId, threadId: input.threadId || 0 })
    }
    return chat
  }

  async answerApproval(chatKeyValue, req, next) {
    return answerApproval(this, chatKeyValue, req, next)
  }

  async buildUserContent(input, signal) {
    return buildUserContent(this, input, signal)
  }

  async runTurn(chat, input, signal) {
    return runGatewayTurn(this, chat, input, signal)
  }

  reapIdle() {
    const rawTimeout = Number(this.config.agent?.idleTimeoutMs)
    const timeout = Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : 86_400_000
    const now = Date.now()
    for (const [key, chat] of this.chats) {
      if (!chat.turnActive && now - chat.lastUsed > timeout) {
        if (chat.agent?.session?.id) {
          const sid = String(chat.agent.session.id)
          this.sessionToChat.delete(sid)
          const threadInfo = this.sessionToThread.get(sid)
          if (threadInfo) {
            this.threadToSession.delete(`${threadInfo.chatId}:${threadInfo.threadId}`)
            this.sessionToThread.delete(sid)
          }
        }
        this.chats.delete(key)
        chat.dispose().catch((e) => this.logger?.debug?.('reapIdle error:', e?.message || e))
      }
    }
  }

  async approvePairingCode(code, actorUserId = 0) {
    const res = this.pairing.approveCode(code, actorUserId)
    if (!res.ok) return res
    const merged = this.effectiveAllowedIds()
    for (const a of this.adapterList) a.setAllowedUserIds?.(merged)
    try { await this.hooks?.persistAllowedUserIds?.(merged) } catch (e) {
      this.ctx.logger?.warn?.(`persist allowlist: ${e.message}`)
    }
    return { ...res, allowedUserIds: merged }
  }

  rejectPairingCode(code) {
    return this.pairing.rejectCode(code)
  }

  async probeTelegram(timeoutMs = 10000) {
    const adapter = this.getAdapter('telegram')
    if (!adapter) {
      return { ok: false, error: 'Telegram adapter not initialized' }
    }
    if (typeof adapter.probeHealth === 'function') {
      return adapter.probeHealth(timeoutMs)
    }
    return { ok: false, error: 'probeHealth not implemented on adapter' }
  }

  getBotInfo() {
    const adapter = this.getAdapter('telegram')
    return {
      botId: adapter?.botId || 0,
      botUsername: adapter?.botUsername || '',
      pollingConflict: Boolean(adapter?.pollingConflict),
    }
  }

  async messengerAskFromAgent(agent, payload, timeoutMs) {
    const sessionId = String(agent?.session?.id || '')
    const key = this.sessionToChat.get(sessionId)
    const chat = key ? this.chats.get(key) : null
    if (!chat?.target) throw new Error('messenger_ask: no telegram chat for this agent session')
    return this.messengerAsk(chat.target, payload, timeoutMs)
  }

  get messenger() {
    return {
      adapters: () => [...this.adapters.keys()],
      // Send-only adapters are surfaced separately (#236) so /status and the
      // dashboard can distinguish them from bidirectional ones without
      // breaking the existing `adapters` name list.
      sendOnlyAdapters: () => [...this.adapters.entries()]
        .filter(([, adapter]) => adapter?.sendOnly)
        .map(([name]) => name),
      activeChats: () => this.chats.size,
      home: (name) => this.resolveHomeTarget('telegram', name),
      homes: () => listHomes(this.tg()),
      pairingPending: () => this.pairing.listPending(),
      pairingApproved: () => this.pairing.listApproved(),
      send: (target, payload) => this.messengerSend(target, payload),
      ask: (target, payload, timeoutMs) => this.messengerAsk(target, payload, timeoutMs),
      progress: (target, payload) => this.messengerProgress(target, payload),
      probeTelegram: (timeoutMs) => this.probeTelegram(timeoutMs),
      getBotInfo: () => this.getBotInfo(),
    }
  }
}
