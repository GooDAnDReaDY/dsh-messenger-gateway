import z from '@deepseek-ai/schemastery'

// DSH persists plugin settings (into the profile patch) only for schema paths it
// can treat as live-editable: every write goes through `volatileForm(schema)` in
// @deepseek-ai/dsh-settings and is rejected with
// `Config field "<path>" is not volatile` otherwise. Only `enabled` and
// `internalBaseURL` were volatile, so the settings card could not save anything
// else. The configurable sections are declared volatile as a whole — the card
// edits them as live values and the gateway restarts its adapters on change.

const HomeEntry = z.object({
  name: z.string().default('default'),
  chatId: z.union([z.number(), z.string()]),
  threadId: z.number().default(0),
})

export const PluginConfig = z.object({
  enabled: z.boolean().volatile().default(true),
  internalBaseURL: z.string().volatile().default('').description('Internal base URL for host services; if omitted, resolved dynamically from webServer port or falls back to http://127.0.0.1:3080'),
  defaultLocale: z.union([z.const('en'), z.const('zh')]).volatile().default('en').description('Default language for bot messages and notifications (en, zh)'),
  security: z.object({
    trustProxy: z.boolean().default(false).description('Enable ONLY behind a trusted local reverse proxy: allows non-loopback Host/Origin headers (e.g. your-domain.local) on loopback requests. Default off — loopback trust requires pinned localhost/127.0.0.1/[::1] Host names (DNS rebinding defense)'),
  }).volatile().default({}),
  telegram: z.object({
    enabled: z.boolean().default(false),
    botToken: z.string().role('secret').default(''),
    allowedUserIds: z.array(z.number()).default([]),
    allowlistMode: z.union([z.const('open'), z.const('closed')]).default('closed')
      .description('Allowlist mode: closed (default, fail-closed) refuses unknown users until they are allowlisted or paired; open admits ALL users when the list is empty — enable explicitly only for public assistant bots'),
    pollTimeoutSeconds: z.number().default(50),
    pollIntervalMs: z.number().default(500),
    commands: z.array(z.object({
      command: z.string(),
      description: z.string(),
    })).default([]),
    textFormat: z.union([z.const('html'), z.const('plain')]).default('html').description('html: Markdown→Telegram HTML; plain: unformatted plain text'),
    homeChatId: z.union([z.number(), z.string()]).default('').description('Legacy default home chatId'),
    homeThreadId: z.number().default(0),
    homes: z.array(HomeEntry).default([]).description('Named homes (forum topics / channels)'),
    pairingEnabled: z.boolean().default(true).description('Issue pairing codes to unknown users so the admin can approve them into the allowlist (the bootstrap path for the default closed mode)'),
    streaming: z.boolean().default(false).description('If true, edit one Telegram message while tokens arrive; default off'),
    streamEditIntervalMs: z.number().default(1200),
    progressEnabled: z.boolean().default(true),
    mediaGroupDebounceMs: z.number().default(650),
    showReasoning: z.boolean().default(true).description('Display model reasoning/thought process in chat'),
    thoughtCollapse: z.boolean().default(true).description('Collapse finished thoughts into expandable blockquote'),
    approvalsEnabled: z.boolean().default(true),
    approvalsSensitivity: z.union([z.const('all'), z.const('mutations'), z.const('disabled')]).default('mutations').description('Sensitivity level: mutations only, all tool calls, or disabled'),
    approvalsTimeoutMs: z.number().default(300000).description('Timeout in ms before auto-rejecting pending approval (default 5m)'),
    groupsEnabled: z.boolean().default(true).description('Process group/supergroup messages'),
    groupRequireMention: z.boolean().default(true).description('In groups, only respond to @mention, reply-to-bot, or /commands'),
    reactionsEnabled: z.boolean().default(true).description('React with 👀 while processing a turn'),
    statusIndicator: z.boolean().default(false).description('Opt-in: set bot short description to Online/Offline (bots have no presence)'),
    statusOnline: z.string().default('Online'),
    statusOffline: z.string().default('Offline'),
    transport: z.union([z.const('poll'), z.const('webhook')]).default('poll'),
    webhookUrl: z.string().default(''),
    webhookSecret: z.string().role('secret').default(''),
    webhookPath: z.string().default('/dsh-messenger-gateway/telegram/webhook'),
    proxyUrl: z.string().role('secret').default('').description('Proxy for Telegram Bot API calls: http(s)://[user:pass@]host:port or socks5://[user:pass@]host:port (socks5h/socks are aliases). Empty = take from the environment (TELEGRAM_PROXY/HTTPS_PROXY/ALL_PROXY); off/none/direct = never use a proxy'),
    apiRoot: z.string().default('').description('Custom Telegram Bot API root URL (default: https://api.telegram.org)'),
    voiceMode: z.union([z.const('mirror'), z.const('always'), z.const('off')]).default('mirror')
      .description('mirror: TTS when inbound was voice; always/off override (per-user /voice wins)'),
    quickActions: z.boolean().default(false).description('Show quick actions keyboard in Telegram (/new, /stop, /voice, /status)'),
    artifactPreviews: z.boolean().default(true).description('Render diagrams and formatted tables as previews'),
    webAppEnabled: z.boolean().default(true).description('Enable Telegram Mini App dashboard for artifacts and status'),
    webAppUrl: z.string().default('').description('Public HTTPS URL for Telegram Mini App (empty = auto-detect from webhookUrl origin)'),
    costFooter: z.boolean().default(false).description('Append compact execution & cost footer to bot replies (e.g. ⏱️ 2.4s · 1.8k tokens · deepseek-chat)'),
    budgetAlertThresholdUsd: z.number().default(0).description('Session budget warning threshold in USD (0 = disabled)'),
    notifyBridge: z.object({
      enabled: z.boolean().default(false),
      events: z.array(z.string()).default(['task_done', 'error']),
      home: z.string().default('default'),
      excludeSessionPrefixes: z.array(z.string()).default(['msgw-']),
    }).default({ enabled: false }),
    alerts: z.object({
      enabled: z.boolean().default(false),
      chatId: z.union([z.number(), z.string()]).default(''),
      threadId: z.number().default(0),
      home: z.string().default(''),
      events: z.array(z.string()).default(['error', 'pairing']),
    }).default({ enabled: false }),
    forumMirrorChatId: z.union([z.number(), z.string()]).default('').description('Mirror assistant replies of every session into this forum topic chat'),
    forumMirrorEnabled: z.boolean().default(false).description('Mirror assistant replies into a dedicated forum topic per session'),
  }).volatile(),
  discord: z.object({
    enabled: z.boolean().default(false),
    botToken: z.string().role('secret').default(''),
    webhookUrl: z.string().role('secret').default(''),
  }).default({ enabled: false }).volatile(),
  slack: z.object({
    enabled: z.boolean().default(false),
    botToken: z.string().role('secret').default(''),
    webhookUrl: z.string().role('secret').default(''),
  }).default({ enabled: false }).volatile(),
  webhooks: z.object({
    enabled: z.boolean().default(true),
    secret: z.string().role('secret').default(''),
  }).default({ enabled: true }).volatile(),
  media: z.object({
    cacheDir: z.string().default(''),
    maxDocBytes: z.number().default(20 * 1024 * 1024),
    maxTextInjectBytes: z.number().default(100 * 1024),
    maxImageBytes: z.number().default(20 * 1024 * 1024),
  }).volatile(),
  tts: z.object({
    enabled: z.boolean().default(false),
    maxChars: z.number().default(4000),
    voiceSummary: z.boolean().default(false).description('Speak concise TL;DR summary while full text is sent to chat'),
  }).volatile(),
  memory: z.object({
    enabled: z.boolean().default(true),
    baseUrl: z.string().default('').description('Base URL for dsh-memory-brain service (default http://127.0.0.1:28080)'),
    tokenEnv: z.string().default('MEMORY_BRAIN_TOKEN').description('Environment variable name containing the bearer token'),
    token: z.string().role('secret').default('').description('Explicit bearer token if not using tokenEnv'),
    autoInject: z.boolean().default(true).description('Automatically retrieve and inject user memories into agent turn context'),
    budget: z.number().default(2000).description('Character budget for injected memories'),
    timeoutMs: z.number().default(3500).description('HTTP request timeout in ms for memory-brain calls'),
  }).default({ enabled: true }).volatile(),
  agent: z.object({
    provider: z.string().default(''),
    model: z.string().default(''),
    cwd: z.string().default(''),
    instructionPrefix: z.string().default(''),
    maxMessageLength: z.number().default(4000),
    idleTimeoutMs: z.number().default(3_600_000),
    turnTimeoutMs: z.number().default(600_000),
    photoOnlyMode: z.union([z.const('prompt'), z.const('run')]).default('prompt'),
    sessionScope: z.union([z.const('chat'), z.const('user')]).default('user')
      .description('In groups: user = per-user session; chat = shared session for the chat/topic'),
    sessionTitleFromChat: z.boolean().default(false)
      .description('Name each new session after its chat (TG · @user, TG · Group › topic N) instead of leaving the generated title'),
    sessionList: z.boolean().default(true)
      .description('Enable /sessions and /resume commands to list and switch between recent conversations'),
  }).volatile(),
})

export const Config = PluginConfig

/**
 * Transport-critical config slice (#224): adapters snapshot their options
 * when the gateway starts, so a change in ANY of these fields requires a
 * full gateway recreation. Everything else (tts, agent model/cwd, homes,
 * allowlist, quick actions, security…) is applied live on the running
 * gateway — an active dialog, streaming replies, pending asks and the
 * Telegram polling offset are preserved.
 */
export function transportSignatureOf(cfg) {
  return JSON.stringify({
    enabled: cfg?.enabled,
    sessionScope: cfg?.agent?.sessionScope,
    telegram: {
      enabled: cfg?.telegram?.enabled,
      botToken: cfg?.telegram?.botToken,
      proxyUrl: cfg?.telegram?.proxyUrl,
      apiRoot: cfg?.telegram?.apiRoot,
      transport: cfg?.telegram?.transport,
      webhookUrl: cfg?.telegram?.webhookUrl,
      webhookSecret: cfg?.telegram?.webhookSecret,
      pollIntervalMs: cfg?.telegram?.pollIntervalMs,
      pollTimeoutSeconds: cfg?.telegram?.pollTimeoutSeconds,
    },
    discord: { enabled: cfg?.discord?.enabled, botToken: cfg?.discord?.botToken, webhookUrl: cfg?.discord?.webhookUrl },
    slack: { enabled: cfg?.slack?.enabled, botToken: cfg?.slack?.botToken, webhookUrl: cfg?.slack?.webhookUrl },
  })
}

// Unwrap Volatile boxes before any caller reads a value. The Loader mutates the
// boxes in place and re-announces them with loader/volatile-update, so this must
// read the entry config lazily rather than caching the parsed result.
export function plainConfig(value) {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(plainConfig)
  if (typeof value.get === 'function') return plainConfig(value.get())
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plainConfig(v)]))
}

export function resolveInternalBaseUrl(config = {}, ctx) {
  const val = typeof config?.internalBaseURL?.get === 'function'
    ? config.internalBaseURL.get()
    : config?.internalBaseURL
  const raw = String(val || '').trim()
  if (raw) return raw
  const ws = ctx?.get?.('webServer') || ctx?.webServer
  const rawPort = ws?.port ?? (typeof ws?.address === 'function' ? ws.address()?.port : null)
  const port = Number(rawPort)
  if (Number.isInteger(port) && port > 0 && port <= 65535) {
    return `http://127.0.0.1:${port}`
  }
  // #276: never fall back to our own installation's port. The host reports
  // its port above; when it does not, only an explicit environment value is
  // acceptable. An empty string means "unknown" and callers must fail loudly.
  const envPort = Number(process.env.DSH_PORT || process.env.PORT)
  if (Number.isInteger(envPort) && envPort > 0 && envPort <= 65535) {
    return `http://127.0.0.1:${envPort}`
  }
  return ''
}

