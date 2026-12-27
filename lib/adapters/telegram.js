import { readFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { writeJsonAtomicSync } from '../storage-atomic.js'
import {
  cacheName,
  extOf, saveToCache, safeName, TELEGRAM_MAX_DOC_BYTES,
} from '../media.js'
import { splitText, splitMarkdownForTelegram } from '../text.js'
import { prepareTelegramText } from '../telegram-format.js'
import { normalizeTelegramCommands } from '../commands.js'
import { normalizeThreadId, telegramThreadParams } from '../topics.js'
import {
  shouldProcessTelegramMessage, stripBotCommandSuffix,
} from '../groups.js'
import { isResendSafeNetworkError, isPollingConflict, isTopicGoneError, computePollBackoffMs, telegramApiError, isRateLimitError, isParseModeError, retryAfterSecondsOf } from '../telegram-errors.js'
import { extractTelegramInboundMedia, probeTelegramHealth } from './telegram-inbound.js'
import { createProxiedFetch, describeProxy, normalizeApiRoot } from '../proxy.js'

const TELEGRAM_MAX = 4096

// Telegram re-delivers updates that were not acknowledged with a higher offset
// (adapter restart, two getUpdates conflicts, duplicate delivery). Processed
// update ids live at module scope, so even across several polling cycles a
// command is never executed twice.
const PROCESSED_UPDATE_LIMIT = 1000
const processedUpdateIds = new Set()

function rememberUpdate(id) {
  processedUpdateIds.add(id)
  if (processedUpdateIds.size > PROCESSED_UPDATE_LIMIT) {
    const oldest = processedUpdateIds.values().next().value
    processedUpdateIds.delete(oldest)
  }
}

import { buildQuickActionsKeyboard, REMOVE_REPLY_KEYBOARD } from '../commands.js'
export { buildQuickActionsKeyboard, REMOVE_REPLY_KEYBOARD }

export class TelegramAdapter {
  constructor(opts) {
    this.name = 'telegram'
    this.token = String(opts.botToken || '').trim()
    this.timeoutSeconds = Number(opts.timeoutSeconds) || 50
    this.pollIntervalMs = Number(opts.pollIntervalMs) || 500
    this.media = opts.media || {}
    this.webAppUrl = String(opts.webAppUrl || '').trim()
    this.onMessage = opts.onMessage
    this.onCallback = opts.onCallback
    this.onUnauthorized = opts.onUnauthorized
    this.isUserAllowed = opts.isUserAllowed
    this.logger = opts.logger
    this.sendRetryMax = 2
    this.sendRetryBaseMs = 400
    this.pollingConflict = false
    this.pollErrorCount = 0
    this.started = false
    this.webhookUrl = String(opts.webhookUrl || '').trim()
    this.webhookSecret = String(opts.webhookSecret || '').trim()
    this.stopped = false
    this.transport = opts.transport === 'webhook' ? 'webhook' : 'poll'
    this.mediaGroups = new Map()
    this.mediaGroupDebounceMs = Number(opts.mediaGroupDebounceMs) || 650
    this.pollTimer = undefined
    // Offset persistence (#208): the last update_id survives restarts so a
    // fresh poll does not replay the tail of the previous session.
    this.offsetPath = opts.offsetPath || join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'storages', 'telegram-offset.json')
    this.offset = this.loadOffset()
    this.botId = 0
    this.botUsername = ''
    this.apiRoot = normalizeApiRoot(opts.apiRoot)
    this.proxyUrl = String(opts.proxyUrl || '').trim()
    // Bot API proxy: http(s)-CONNECT and SOCKS5 (including credentials), with
    // no external dependencies. Empty setting -> value from the environment
    // (TELEGRAM_PROXY / DSH_MESSENGER_TELEGRAM_PROXY / HTTPS_PROXY / ALL_PROXY).
    this.proxy = describeProxy(this.proxyUrl)
    try {
      this.apiFetch = createProxiedFetch(this.proxyUrl, { logger: this.logger }) || fetch
      if (this.proxy.active) this.logger?.info?.(`dsh-messenger-gateway: telegram via proxy ${this.proxy.label}`)
    } catch (err) {
      this.proxy = { ...this.proxy, active: false, error: err.message }
      this.apiFetch = fetch
      this.logger?.error?.(`dsh-messenger-gateway: telegram proxy is invalid, using direct connection: ${err.message}`)
    }
    // Non-transport options (#224) are snapshotted through the same helper a
    // live config update uses, so constructor and applyLiveConfig cannot drift.
    this.applyLiveConfig(opts)
  }

  /**
   * Re-snapshot NON-transport options from a new telegram config section
   * (#224). Transport-critical fields (token, proxy, apiRoot, transport,
   * webhook URL/secret, poll intervals) require a gateway restart and are
   * deliberately ignored here.
   */
  applyLiveConfig(tg = {}, fullConfig = null) {
    this.allowedUserIds = (tg.allowedUserIds || []).map(Number).filter((n) => Number.isFinite(n))
    this.allowlistMode = tg.allowlistMode === 'open' ? 'open' : 'closed'
    this.commands = normalizeTelegramCommands(tg.commands)
    this.textFormat = tg.textFormat === 'plain' ? 'plain' : 'html'
    this.groupsEnabled = tg.groupsEnabled !== false
    this.groupRequireMention = tg.groupRequireMention !== false
    this.reactionsEnabled = tg.reactionsEnabled !== false
    this.quickActions = tg.quickActions === true
    this.artifactPreviews = tg.artifactPreviews !== false
    this.statusIndicator = tg.statusIndicator === true
    this.statusOnline = String(tg.statusOnline || 'Online')
    this.statusOffline = String(tg.statusOffline || 'Offline')
    this.mediaGroupDebounceMs = Number(tg.mediaGroupDebounceMs) || 650
    if (fullConfig && fullConfig.media && typeof fullConfig.media === 'object') {
      this.media = fullConfig.media
    }
    const tgCfg = fullConfig?.telegram || tg
    const nextWebAppUrl = tgCfg.webAppEnabled === false
      ? ''
      : String(tgCfg.webAppUrl || (tgCfg.webhookUrl && String(tgCfg.webhookUrl).startsWith('http')
          ? `${new URL(tgCfg.webhookUrl).origin}/dsh-messenger-gateway/webapp`
          : '')).trim()
    const webAppChanged = nextWebAppUrl !== this.webAppUrl
    this.webAppUrl = nextWebAppUrl
    if (webAppChanged && this.started && !this.stopped) {
      this.syncWebAppMenuButton().catch((err) => {
        this.logger?.warn?.(`dsh-messenger-gateway: telegram setChatMenuButton: ${err.message}`)
      })
    }
  }

  async syncWebAppMenuButton() {
    if (this.webAppUrl) {
      await this.call('setChatMenuButton', {
        menu_button: {
          type: 'web_app',
          text: '📊 Dashboard',
          web_app: { url: this.webAppUrl },
        },
      })
    } else {
      await this.call('setChatMenuButton', { menu_button: { type: 'default' } })
    }
  }

  setAllowedUserIds(ids) {
    this.allowedUserIds = (ids || []).map(Number).filter((n) => Number.isFinite(n))
  }

  loadOffset() {
    try {
      if (existsSync(this.offsetPath)) {
        const raw = JSON.parse(readFileSync(this.offsetPath, 'utf8'))
        return Number(raw.offset) || 0
      }
    } catch (e) {
      this.logger?.warn?.(`telegram offset load: ${e.message}`)
    }
    return 0
  }

  persistOffset() {
    try {
      writeJsonAtomicSync(this.offsetPath, { offset: this.offset, updatedAt: Date.now() })
    } catch (e) {
      this.logger?.debug?.(`telegram offset persist: ${e.message}`)
    }
  }

  async call(method, params = {}, externalSignal) {
    const timeoutMs = (this.timeoutSeconds * 1000) + 15000
    // A long poll holds its request open for `timeoutSeconds`, so stopping the
    // adapter has to cancel it: otherwise a reloaded instance keeps processing
    // updates with the code that is already gone.
    const timeoutSignal = AbortSignal.timeout(timeoutMs)
    const signal = externalSignal && typeof AbortSignal.any === 'function'
      ? AbortSignal.any([timeoutSignal, externalSignal])
      : externalSignal || timeoutSignal
    const fetchOpts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      keepalive: true,
      signal,
    }
    const res = await this.apiFetch(`${this.apiRoot}/bot${this.token}/${method}`, fetchOpts)
    const json = await res.json().catch(() => ({}))
    // #219: attach the structured response fields (429 parameters.retry_after,
    // migrate targets) to the error instead of dropping them into a string.
    if (!res.ok || json.ok === false) throw telegramApiError(method, json.description, res.status, json.parameters)
    return json.result
  }

  async callMultipart(method, form) {
    const timeoutMs = (this.timeoutSeconds * 1000) + 30000
    const fetchOpts = {
      method: 'POST',
      body: form,
      keepalive: true,
      signal: AbortSignal.timeout(timeoutMs),
    }
    const res = await this.apiFetch(`${this.apiRoot}/bot${this.token}/${method}`, fetchOpts)
    const json = await res.json().catch(() => ({}))
    if (!res.ok || json.ok === false) throw telegramApiError(method, json.description, res.status, json.parameters)
    return json.result
  }

  // Retry a send only when resending cannot duplicate a message (#219):
  // - resend-safe network errors (the request never reached Telegram);
  // - 429 rate limits (Telegram rejected the request BEFORE processing and
  //   tells us exactly how long to wait — previously the direct send path
  //   failed fast and doubled requests during throttle windows).
  // Permanent errors (other 4xx/5xx) and ambiguous timeouts are not retried.
  async sendWithRetry(method, params, { multipart = false } = {}) {
    const fn = () => (multipart ? this.callMultipart(method, params) : this.call(method, params))
    let lastErr
    for (let attempt = 0; attempt <= this.sendRetryMax; attempt++) {
      try {
        return await fn()
      } catch (err) {
        lastErr = err
        if (attempt >= this.sendRetryMax) throw err
        if (isRateLimitError(err)) {
          const seconds = retryAfterSecondsOf(err) || 1
          this.logger?.warn?.(`telegram ${method} rate limited (attempt ${attempt + 1}/${this.sendRetryMax}), honoring retry_after ${seconds}s: ${err.message}`)
          await new Promise((r) => setTimeout(r, Math.min(60_000, seconds * 1000) + Math.floor(Math.random() * 250)))
          continue
        }
        if (!isResendSafeNetworkError(err)) throw err
        this.logger?.warn?.(`telegram ${method} resend-safe network error (attempt ${attempt + 1}/${this.sendRetryMax}), retrying: ${err.message}`)
        await new Promise((r) => setTimeout(r, this.sendRetryBaseMs * (attempt + 1)))
      }
    }
    throw lastErr
  }

  async getFile(fileId) { return this.call('getFile', { file_id: fileId }) }

  async downloadFile(filePath) {
    const timeoutMs = (this.timeoutSeconds * 1000) + 30000
    const fetchOpts = {
      keepalive: true,
      signal: AbortSignal.timeout(timeoutMs),
    }
    const res = await this.apiFetch(`${this.apiRoot}/file/bot${this.token}/${filePath}`, fetchOpts)
    if (!res.ok) throw new Error(`telegram download HTTP ${res.status}`)
    return new Uint8Array(await res.arrayBuffer())
  }

  async registerCommands(commands) {
    if (commands && Array.isArray(commands)) {
      this.commands = normalizeTelegramCommands(commands)
    }
    if (!this.commands.length) return
    await this.call('setMyCommands', { commands: this.commands })
  }

  async createForumTopic(chatId, name, options = {}) {
    return this.call('createForumTopic', {
      chat_id: chatId,
      name: String(name || '').slice(0, 128),
      ...(options.iconColor ? { icon_color: options.iconColor } : {}),
      ...(options.iconCustomEmojiId ? { icon_custom_emoji_id: options.iconCustomEmojiId } : {}),
      ...options,
    })
  }

  async closeForumTopic(chatId, messageThreadId) {
    return this.call('closeForumTopic', {
      chat_id: chatId,
      message_thread_id: messageThreadId,
    })
  }

  // Bots have no presence dot; the short description is the closest surface.
  // Opt-in only — it mutates the bot's global profile visible to all users.
  async setStatusIndicator(text) {
    if (!this.statusIndicator) return
    try {
      await this.call('setMyShortDescription', { short_description: String(text || '').slice(0, 120) })
    } catch (err) {
      this.logger?.warn?.(`telegram setMyShortDescription: ${err.message}`)
    }
  }

  async start() {
    if (!this.token) throw new Error('telegram bot token is empty')
    this.stopped = false
    try {
      const me = await this.call('getMe')
      this.botId = Number(me.id) || 0
      this.botUsername = String(me.username || '')
      this.logger?.info?.(`dsh-messenger-gateway: telegram bot @${this.botUsername} (${this.botId})`)
    } catch (err) {
      this.logger?.warn?.(`dsh-messenger-gateway: telegram getMe: ${err.message}`)
    }
    if (this.statusIndicator) await this.setStatusIndicator(this.statusOnline)
    try {
      await this.registerCommands()
      this.logger?.info?.(`dsh-messenger-gateway: telegram commands registered (${this.commands.length})`)
    if (this.webAppUrl) {
      try {
        await this.call('setChatMenuButton', {
          menu_button: {
            type: 'web_app',
            text: '📊 Dashboard',
            web_app: { url: this.webAppUrl },
          },
        })
        this.logger?.info?.(`dsh-messenger-gateway: telegram menu button configured (${this.webAppUrl})`)
      } catch (err) {
        this.logger?.warn?.(`dsh-messenger-gateway: telegram setChatMenuButton: ${err.message}`)
      }
    }
    } catch (err) {
      this.logger?.warn?.(`dsh-messenger-gateway: telegram setMyCommands: ${err.message}`)
    }
    if (this.stopped) return
    if (this.transport === 'webhook') {
      if (!this.webhookUrl) throw new Error('telegram webhookUrl is required for webhook transport')
      if (!this.webhookSecret) throw new Error('telegram webhookSecret is required for webhook transport')
      try {
        await this.call('deleteWebhook', { drop_pending_updates: false })
      } catch (err) {
        this.logger?.debug?.('telegram deleteWebhook failed (safe to ignore):', err?.message || err)
      }
      const params = {
        url: this.webhookUrl,
        allowed_updates: ['message', 'callback_query'],
        drop_pending_updates: false,
        secret_token: this.webhookSecret,
      }
      await this.call('setWebhook', params)
      // The webhook URL carries the secret token path: log only the origin (#205)
      let webhookLogTarget = this.webhookUrl
      try { webhookLogTarget = `${new URL(this.webhookUrl).origin}/***` } catch (err) { if (err) { /* best-effort */ } /* keep raw */ }
      this.logger?.info?.(`dsh-messenger-gateway: telegram webhook set → ${webhookLogTarget}`)
      this.started = true
      return
    }
    try {
      await this.call('deleteWebhook', { drop_pending_updates: false })
    } catch (err) {
      this.logger?.debug?.('telegram deleteWebhook failed (safe to ignore):', err?.message || err)
    }
    // start() may have been overtaken by stop() during the network calls above.
    if (this.stopped) return
    this.started = true
    this.poll()
  }

  // Async (#228): flushing pending album groups must complete before the
  // gateway disposes the chat state — the gateway now awaits adapter stops.
  // Callers that ignore the returned promise keep their old fire-and-forget
  // behavior (flush runs in the background instead of being skipped).
  async stop() {
    this.stopped = true
    this.started = false
    try { this.pollAbort?.abort() } catch (err) { if (err) { /* best-effort */ } /* best effort */ }
    // Flush AFTER the stop flag so no new updates race the flush, but BEFORE
    // the gateway clears chats — handleMediaGroup does not check `stopped`
    // and the flushed album is still deliverable here (#228).
    try { await this.flushAllMediaGroups() } catch (e) {
      this.logger?.debug?.('telegram media group flush on stop failed:', e?.message || e)
    }
    if (this.mediaGroups) {
      for (const group of this.mediaGroups.values()) {
        if (group.timeout) clearTimeout(group.timeout)
      }
      this.mediaGroups.clear()
    }
    if (this.pollTimer) clearTimeout(this.pollTimer)
    if (this.statusIndicator) this.setStatusIndicator(this.statusOffline).catch((err) => {
      this.logger?.debug?.('telegram setStatusIndicator offline failed:', err?.message || err)
    })
  }

  schedulePoll(delayMs) {
    if (this.stopped) return
    const delay = delayMs !== undefined ? delayMs : this.pollIntervalMs
    this.pollTimer = setTimeout(() => this.poll(), delay)
    this.pollTimer.unref?.()
  }

  async poll() {
    if (this.stopped) return
    this.pollAbort = new AbortController()
    const signal = this.pollAbort.signal
    let backoffDelay
    try {
      const updates = await this.call('getUpdates', {
        timeout: this.timeoutSeconds,
        offset: this.offset,
        allowed_updates: ['message', 'callback_query'],
      }, signal)
      this.pollingConflict = false
      this.pollErrorCount = 0
      let maxSeen = this.offset
      for (const update of updates || []) {
        maxSeen = Math.max(maxSeen, update.update_id + 1)
        await this.dispatchUpdate(update)
      }
      if (maxSeen !== this.offset) {
        this.offset = maxSeen
        this.persistOffset()
      }
    } catch (e) {
      if (!this.stopped) {
        this.pollErrorCount = (this.pollErrorCount || 0) + 1
        if (isPollingConflict(e)) {
          this.pollingConflict = true
          backoffDelay = 15_000
          this.logger?.error?.(`poll: TELEGRAM CONFLICT — another bot instance is polling the same token. Stop the duplicate instance. (${e.message})`)
        } else {
          backoffDelay = computePollBackoffMs(this.pollIntervalMs, this.pollErrorCount)
          this.logger?.warn?.(`poll: ${e.message} (retrying in ${backoffDelay}ms, error #${this.pollErrorCount})`)
        }
      }
    }
    this.schedulePoll(backoffDelay)
  }

  async dispatchUpdate(update) {
    // Shared dedup for BOTH transports (#208): Telegram redelivers updates on
    // timeout or 5xx, and the webhook path has no offset bookkeeping. Updates
    // without an id (synthetic/internal dispatches) bypass the dedup.
    const uid = update.update_id
    if (uid !== undefined) {
      if (processedUpdateIds.has(uid)) {
        this.logger?.debug?.(`telegram: skipping already handled update ${uid}`)
        return
      }
      rememberUpdate(uid)
    }
    if (update.callback_query) {
      const fromId = update.callback_query.from?.id
      if (fromId && !this.allowed(fromId)) {
        await this.call('answerCallbackQuery', {
          callback_query_id: update.callback_query.id,
          text: 'Access denied',
          show_alert: true,
        }).catch((e) => { this.logger?.debug?.('answerCallbackQuery access denied failed:', e?.message || e) })
        return
      }
      try { await this.onCallback?.(this.wrapCallback(update.callback_query)) } catch (e) {
        this.logger?.warn?.(`callback: ${e.message}`)
      }
      return
    }
    const msg = update.message
    if (!msg) return

    if (msg.media_group_id) {
      this.bufferMediaGroup(msg)
      return
    }

    // #228: a text update must not overtake an album that is still inside the
    // debounce buffer — flush every pending group of THIS chat first so the
    // album is processed before the text that followed it.
    try { await this.flushPendingMediaGroupsFor(msg.chat?.id) } catch (e) {
      this.logger?.warn?.(`flush pending media group before text: ${e.message}`)
    }

    try { await this.handleMessage(msg) } catch (e) {
      this.logger?.warn?.(`message: ${e.message}`)
    }
  }

  /** HTTP webhook entry (caller verifies secret). */
  async handleWebhookUpdate(update) {
    if (this.stopped) return
    await this.dispatchUpdate(update)
  }

  wrapCallback(cq) {
    const chatId = cq.message?.chat?.id
    const messageId = cq.message?.message_id
    return {
      platform: 'telegram', chatId, threadId: cq.message?.message_thread_id || 0, userId: cq.from?.id, data: cq.data, callbackQueryId: cq.id,
      message: cq.message,
      answer: async (text) => this.call('answerCallbackQuery', { callback_query_id: cq.id, text: text || '' }),
      editMessage: async (text, replyMarkup) => {
        const { text: formatted, parseMode } = this.formatOutgoingText(text)
        const params = { chat_id: chatId, message_id: messageId, text: formatted, reply_markup: replyMarkup }
        if (parseMode) /** @type {any} */ (params).parse_mode = parseMode
        try {
          return await this.call('editMessageText', params)
        } catch (err) {
          if (!parseMode) throw err
          return this.call('editMessageText', { chat_id: chatId, message_id: messageId, text, reply_markup: replyMarkup })
        }
      },
      editReplyMarkup: async (replyMarkup) => {
        return this.call('editMessageReplyMarkup', {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: replyMarkup,
        })
      },
    }
  }

  allowed(userId) {
    if (typeof this.isUserAllowed === 'function') return this.isUserAllowed(userId)
    if (this.allowlistMode === 'closed') {
      return this.allowedUserIds.length > 0 && this.allowedUserIds.includes(Number(userId))
    }
    return this.allowedUserIds.length === 0 || this.allowedUserIds.includes(Number(userId))
  }

  async downloadByFileId(fileId, prefix, ext, name = '') {
    const file = await this.getFile(fileId)
    const bytes = await this.downloadFile(file.file_path)
    const resolvedExt = ext || extOf(file.file_path, '') || ''
    const path = saveToCache(this.media.cacheDir, cacheName(prefix, resolvedExt, name), bytes)
    return { path, bytes, file }
  }

  async setReaction(chatId, messageId, emoji) {
    if (!this.reactionsEnabled || !messageId) return
    try {
      await this.call('setMessageReaction', {
        chat_id: chatId,
        message_id: messageId,
        reaction: emoji ? [{ type: 'emoji', emoji }] : [],
      })
    } catch (e) {
      this.logger?.warn?.(`reaction: ${e.message}`)
    }
  }

  bufferMediaGroup(msg) {
    const key = `${msg.chat.id}:${msg.media_group_id}`
    let group = this.mediaGroups.get(key)
    if (!group) {
      group = {
        messages: [],
        timeout: null,
      }
      this.mediaGroups.set(key, group)
    }
    if (group.timeout) {
      clearTimeout(group.timeout)
    }
    group.messages.push(msg)
    group.timeout = setTimeout(() => {
      this.flushMediaGroup(key).catch((e) => {
        this.logger?.warn?.(`flushMediaGroup failed: ${e.message}`)
      })
    }, this.mediaGroupDebounceMs)
    group.timeout.unref?.()
  }

  // Flush every pending album group of one chat, in buffer insertion order
  // (#228): keeps "album → next text" ordering when the text update arrives
  // before the debounce timer has fired.
  async flushPendingMediaGroupsFor(chatId) {
    if (!this.mediaGroups?.size) return
    const prefix = `${chatId}:`
    for (const key of [...this.mediaGroups.keys()]) {
      if (String(key).startsWith(prefix)) {
        await this.flushMediaGroup(key)
      }
    }
  }

  // Flush every pending album group regardless of chat (#228): used on stop so
  // a config change or restart cannot silently drop an un-flushed album.
  async flushAllMediaGroups() {
    if (!this.mediaGroups?.size) return
    for (const key of [...this.mediaGroups.keys()]) {
      try {
        await this.flushMediaGroup(key)
      } catch (e) {
        this.logger?.warn?.(`flushAllMediaGroups ${key}: ${e.message}`)
      }
    }
  }

  async flushMediaGroup(key) {
    const group = this.mediaGroups.get(key)
    if (!group) return
    this.mediaGroups.delete(key)
    if (group.timeout) {
      clearTimeout(group.timeout)
      group.timeout = null
    }
    const messages = group.messages || []
    if (!messages.length) return

    await this.handleMediaGroup(messages)
  }

  async handleMediaGroup(messages) {
    if (!messages.length) return
    const primaryMsg = messages.find((m) => m.text || m.caption) || messages[messages.length - 1]
    const chatId = primaryMsg.chat.id
    const chatType = primaryMsg.chat?.type || 'private'
    const userId = primaryMsg.from?.id ?? chatId

    const textPieces = []
    for (const m of messages) {
      const t = m.text ?? m.caption
      if (t && !textPieces.includes(t)) textPieces.push(t)
    }
    let text = textPieces.join('\n\n')
    const entities = messages.flatMap((m) => m.entities || m.caption_entities || [])

    const gate = shouldProcessTelegramMessage({
      chatType,
      text,
      entities,
      replyTo: primaryMsg.reply_to_message,
      botId: this.botId,
      botUsername: this.botUsername,
      groupsEnabled: this.groupsEnabled,
      requireMention: this.groupRequireMention,
    })
    if (!gate.ok) return

    if (!this.allowed(userId)) {
      if (chatType !== 'private') return
      if (this.onUnauthorized) {
        await this.onUnauthorized({
          platform: 'telegram', chatId, userId, threadId: primaryMsg.message_thread_id || 0,
          username: primaryMsg.from?.username || '',
          reply: async (payload) => this.sendReply(chatId, primaryMsg.message_id, payload, primaryMsg.message_thread_id || 0),
        })
      }
      return
    }

    text = stripBotCommandSuffix(text, this.botUsername)
    const threadId = primaryMsg.message_thread_id || 0
    const maxDocBytes = this.media.maxDocBytes ?? TELEGRAM_MAX_DOC_BYTES
    const maxTextInjectBytes = this.media.maxTextInjectBytes ?? 100 * 1024
    const replyMsg = primaryMsg.reply_to_message
    let replyText = ''
    if (replyMsg) {
      const quoted = replyMsg.text ?? replyMsg.caption ?? ''
      const quoteFrag = primaryMsg.quote?.text || ''
      replyText = quoteFrag
        ? `${quoted}${quoted ? '\n' : ''}[quote: ${quoteFrag}]`
        : quoted
    }

    const allAttachments = []
    const docTextPieces = []
    for (const m of messages) {
      const inbound = await extractTelegramInboundMedia(this, m, '', maxDocBytes, maxTextInjectBytes)
      if (inbound.attachments?.length) {
        allAttachments.push(...inbound.attachments)
      }
      if (inbound.text) {
        docTextPieces.push(inbound.text)
      }
    }
    if (docTextPieces.length) {
      text = text ? `${text}\n\n${docTextPieces.join('\n\n')}` : docTextPieces.join('\n\n')
    }

    const messageId = primaryMsg.message_id
    const reply = async (payload) => this.sendReply(chatId, messageId, payload, threadId)
    const typing = async () => {
      try {
        await this.call('sendChatAction', { chat_id: chatId, action: 'typing', ...telegramThreadParams(threadId) })
      } catch (err) {
        this.logger?.debug?.('telegram sendChatAction typing failed:', err?.message || err)
      }
    }
    const startStream = async () => this.startStreamMessage(chatId, messageId, threadId)
    const startProgress = async () => this.startProgressMessage(chatId, messageId, threadId)
    const react = async (emoji) => this.setReaction(chatId, messageId, emoji)

    await this.onMessage({
      platform: 'telegram', chatId, userId, threadId, chatType, text,
      chatTitle: primaryMsg.chat?.title,
      userName: [primaryMsg.from?.first_name, primaryMsg.from?.last_name].filter(Boolean).join(' '),
      userUsername: primaryMsg.from?.username,
      attachments: allAttachments, replyText,
      messageId, reply, typing, startStream, startProgress, react,
    })
  }

  async handleMessage(msg) {
    const chatId = msg.chat.id
    const chatType = msg.chat?.type || 'private'
    const userId = msg.from?.id ?? chatId
    let text = msg.text ?? msg.caption ?? ''
    const entities = msg.entities || msg.caption_entities || []
    const gate = shouldProcessTelegramMessage({
      chatType,
      text,
      entities,
      replyTo: msg.reply_to_message,
      botId: this.botId,
      botUsername: this.botUsername,
      groupsEnabled: this.groupsEnabled,
      requireMention: this.groupRequireMention,
    })
    if (!gate.ok) return

    if (!this.allowed(userId)) {
      if (chatType !== 'private') return
      if (this.onUnauthorized) {
        await this.onUnauthorized({
          platform: 'telegram', chatId, userId, threadId: msg.message_thread_id || 0,
          username: msg.from?.username || '',
          reply: async (payload) => this.sendReply(chatId, msg.message_id, payload, msg.message_thread_id || 0),
        })
      }
      return
    }

    text = stripBotCommandSuffix(text, this.botUsername)
    const threadId = msg.message_thread_id || 0
    const maxDocBytes = this.media.maxDocBytes ?? TELEGRAM_MAX_DOC_BYTES
    const maxTextInjectBytes = this.media.maxTextInjectBytes ?? 100 * 1024
    const replyMsg = msg.reply_to_message
    let replyText = ''
    if (replyMsg) {
      const quoted = replyMsg.text ?? replyMsg.caption ?? ''
      const quoteFrag = msg.quote?.text || ''
      replyText = quoteFrag
        ? `${quoted}${quoted ? '\n' : ''}[quote: ${quoteFrag}]`
        : quoted
    }

    const inbound = await extractTelegramInboundMedia(this, msg, text, maxDocBytes, maxTextInjectBytes)
    text = inbound.text
    const attachments = inbound.attachments

    const messageId = msg.message_id
    const reply = async (payload) => this.sendReply(chatId, messageId, payload, threadId)
    const typing = async () => {
      try {
        await this.call('sendChatAction', { chat_id: chatId, action: 'typing', ...telegramThreadParams(threadId) })
      } catch (err) {
        this.logger?.debug?.('telegram sendChatAction typing failed:', err?.message || err)
      }
    }
    const startStream = async () => this.startStreamMessage(chatId, messageId, threadId)
    const startProgress = async () => this.startProgressMessage(chatId, messageId, threadId)
    const react = async (emoji) => this.setReaction(chatId, messageId, emoji)

    await this.onMessage({
      platform: 'telegram', chatId, userId, threadId, chatType, text, attachments, replyText,
      chatTitle: msg.chat?.title,
      userName: [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' '),
      userUsername: msg.from?.username,
      messageId, reply, typing, startStream, startProgress, react,
    })
  }

  async startProgressMessage(chatId, replyTo, threadId = 0) {
    const result = await this.call('sendMessage', {
      chat_id: chatId,
      text: '⏳ Thinking…',
      reply_to_message_id: replyTo,
      ...telegramThreadParams(threadId),
    })
    const messageId = result?.message_id
    return {
      messageId,
      edit: async (text) => {
        const plain = String(text || '⏳ Thinking…').slice(0, TELEGRAM_MAX)
        try {
          await this.call('editMessageText', { chat_id: chatId, message_id: messageId, text: plain || '⏳ Thinking…' })
        } catch (err) {
          const msg = String(err.message || '')
          if (!msg.includes('message is not modified')) this.logger?.warn?.(`progress edit: ${err.message}`)
        }
      },
      remove: async () => {
        try {
          await this.call('deleteMessage', { chat_id: chatId, message_id: messageId })
        } catch (err) {
          this.logger?.debug?.('telegram progress deleteMessage failed:', err?.message || err)
        }
      },
    }
  }

  async startStreamMessage(chatId, replyTo, threadId = 0) {
    let result
    try {
      result = await this.call('sendMessage', {
        chat_id: chatId,
        text: '…',
        reply_to_message_id: replyTo,
        ...telegramThreadParams(threadId),
      })
    } catch (err) {
      if (threadId && isTopicGoneError(err)) {
        this.logger?.warn?.(`telegram stream start topic gone (thread ${threadId}), fallback main chat: ${err.message}`)
        result = await this.call('sendMessage', {
          chat_id: chatId,
          text: '…',
          reply_to_message_id: replyTo,
        })
      } else {
        throw err
      }
    }
    const messageId = result?.message_id
    return {
      messageId,
      edit: async (text, options = {}) => {
        const plain = String(text || '…').slice(0, TELEGRAM_MAX)
        const params = { chat_id: chatId, message_id: messageId, text: plain || '…' }
        if (options?.parseMode || options?.parse_mode) {
          params.parse_mode = options.parseMode || options.parse_mode
        }
        try {
          await this.call('editMessageText', params)
        } catch (err) {
          if (params.parse_mode) {
            try {
              await this.call('editMessageText', { chat_id: chatId, message_id: messageId, text: plain || '…' })
              return
            } catch (innerErr) {
              const msg = String(innerErr.message || '')
              if (!msg.includes('message is not modified')) throw innerErr
              return
            }
          }
          const msg = String(err.message || '')
          if (!msg.includes('message is not modified')) throw err
        }
      },
      finalize: async (text, payload = {}) => {
        const { text: formatted, parseMode } = this.formatOutgoingText(String(text || ''), payload)
        const chunk = splitText(formatted, TELEGRAM_MAX)[0] || '…'
        const params = { chat_id: chatId, message_id: messageId, text: chunk }
        if (parseMode) /** @type {any} */ (params).parse_mode = parseMode
        try {
          await this.call('editMessageText', params)
        } catch (err) {
          if (!parseMode) {
            const msg = String(err.message || '')
            if (!msg.includes('message is not modified')) throw err
            return
          }
          await this.call('editMessageText', { chat_id: chatId, message_id: messageId, text: splitText(String(text || ''), TELEGRAM_MAX)[0] || '…' })
        }
      },
    }
  }

  async sendMedia(chatId, file, threadId = 0) {
    const form = new FormData()
    form.append('chat_id', String(chatId))
    const thread = telegramThreadParams(threadId)
    if (thread.message_thread_id) form.append('message_thread_id', String(thread.message_thread_id))
    const blob = new Blob([file.bytes])
    const name = safeName(file.name || 'file')
    const isSvg = file.mime === 'image/svg+xml' || (file.name && file.name.toLowerCase().endsWith('.svg'))
    const send = (m, f) => this.sendWithRetry(m, f, { multipart: true })
    const method = (file.kind === 'photo' && !isSvg) ? 'sendPhoto'
      : (file.kind === 'voice') ? 'sendVoice'
      : (file.kind === 'audio') ? 'sendAudio'
      : (file.kind === 'video') ? 'sendVideo'
      : 'sendDocument'
    const fieldName = (file.kind === 'photo' && !isSvg) ? 'photo'
      : (file.kind === 'voice') ? 'voice'
      : (file.kind === 'audio') ? 'audio'
      : (file.kind === 'video') ? 'video'
      : 'document'
    form.append(fieldName, blob, name)
    try {
      return await send(method, form)
    } catch (err) {
      if (threadId && isTopicGoneError(err)) {
        this.logger?.warn?.(`telegram sendMedia topic gone (thread ${threadId}), fallback main chat: ${err.message}`)
        const fallbackForm = new FormData()
        fallbackForm.append('chat_id', String(chatId))
        fallbackForm.append(fieldName, blob, name)
        return await send(method, fallbackForm)
      }
      throw err
    }
  }

  formatOutgoingText(text, payload = {}) {
    const mode = payload.parseMode === 'HTML' ? 'html'
      : payload.parseMode === 'plain' ? 'plain'
      : this.textFormat
    return prepareTelegramText(text, mode)
  }

  async sendFormattedMessage(chatId, replyTo, text, payload, threadId, replyMarkup) {
    const effectiveMarkup = replyMarkup !== undefined
      ? replyMarkup
      : (this.quickActions && !threadId
          ? buildQuickActionsKeyboard(this.webAppUrl)
          : (!threadId ? REMOVE_REPLY_KEYBOARD : undefined))
    // Chunk the RAW markdown so that every Telegram message carries complete,
    // unclosed-tag-free HTML (#229): splitting after the HTML conversion could
    // cut a tag at the chunk boundary.
    const rawChunks = splitMarkdownForTelegram(
      text,
      TELEGRAM_MAX,
      (s) => this.formatOutgoingText(s, payload).text,
    )
    for (let i = 0; i < rawChunks.length; i++) {
      const { text: formatted, parseMode } = this.formatOutgoingText(rawChunks[i], payload)
      const params = {
        chat_id: chatId,
        text: formatted,
        reply_to_message_id: i === 0 ? replyTo : undefined,
        reply_markup: i === 0 ? effectiveMarkup : undefined,
        ...telegramThreadParams(threadId),
      }
      if (parseMode) /** @type {any} */ (params).parse_mode = parseMode
      try {
        await this.sendWithRetry('sendMessage', params)
      } catch (err) {
        if (threadId && isTopicGoneError(err)) {
          this.logger?.warn?.(`telegram send topic gone (thread ${threadId}), fallback main chat: ${err.message}`)
          params.message_thread_id = undefined
          delete params.message_thread_id
          await this.sendWithRetry('sendMessage', params)
          continue
        }
        if (!parseMode) throw err
        // #219: fall back to plain only when the formatted message was
        // REJECTED at parse time (never delivered). Rate limits, network
        // failures and chat errors propagate — a blind plain resend doubled
        // throttled requests and could duplicate a delivered message.
        if (!isParseModeError(err)) throw err
        this.logger?.warn?.(`telegram HTML send failed, fallback plain: ${err.message}`)
        try {
          await this.call('sendMessage', {
            chat_id: chatId,
            text: rawChunks[i],
            reply_to_message_id: i === 0 ? replyTo : undefined,
            reply_markup: i === 0 ? effectiveMarkup : undefined,
            ...telegramThreadParams(threadId),
          })
        } catch (err2) {
          if (threadId && isTopicGoneError(err2)) {
            this.logger?.warn?.(`telegram plain send topic gone (thread ${threadId}), fallback main chat: ${err2.message}`)
            await this.call('sendMessage', {
              chat_id: chatId,
              text: rawChunks[i],
              reply_to_message_id: replyTo,
              reply_markup: i === 0 ? effectiveMarkup : undefined,
            })
          } else {
            throw err2
          }
        }
      }
    }
  }


  async sendReply(chatId, replyTo, payload, threadId = 0) {
    const body = typeof payload === 'string' ? { text: payload } : (payload || {})
    const files = Array.isArray(body.files) ? body.files : []
    const text = String(body.text || '')
    const replyMarkup = body.replyMarkup
    for (const file of files) {
      try {
        const bytes = file.bytes || (file.path ? await readFile(file.path) : null)
        if (!bytes) continue
        await this.sendMedia(chatId, { ...file, bytes }, threadId)
      } catch (e) { this.logger?.warn?.(`send media: ${e.message}`) }
    }
    if (text) await this.sendFormattedMessage(chatId, replyTo, text, body, threadId, replyMarkup)
  }

  async sendTo(chatId, payload, opts = {}) {
    return this.sendReply(chatId, undefined, payload, normalizeThreadId(opts.threadId))
  }

  async probeHealth(timeoutMs = 10000) {
    return probeTelegramHealth(this, timeoutMs)
  }
}
