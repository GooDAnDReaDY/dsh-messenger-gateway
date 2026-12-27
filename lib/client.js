// dsh-messenger-gateway — browser (client) half.
// Settings card on Plugins → Plugin settings tab (settings.plugin.item).
// Config managed via reactive ctx.configForms snapshot.

window.__ModuleLoader__.load({
  id: '@goodandready/dsh-messenger-gateway',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
    const React = require('react')

    const NS = 'dsh-messenger-gateway'
    const ROUTE_PREFIX = '/dsh-messenger-gateway'
    // Plugins page row seat: key = '<package name>#<row id>', row id as cordis.patch.yml declares it.
    const PKG = '@goodandready/dsh-messenger-gateway'
    const ROW_ID = 'dsh-messenger-gateway'
    const ROW_CONFIG_KEY = PKG + '#' + ROW_ID

    function timeoutSignal(ms) {
      if (typeof AbortSignal?.timeout === 'function') {
        return AbortSignal.timeout(ms)
      }
      const controller = new AbortController()
      setTimeout(() => controller.abort(new Error('TimeoutError')), ms)
      return controller.signal
    }

    const en = {
      title: 'Messenger gateway',
      description: 'Telegram bot: text, voice, photos, documents, and interactive asks.',
      'settings.loading': 'Loading Messenger gateway settings…',
      'settings.retry': 'Retry',
      'save.failed': 'Save failed — {list}',
      'settings.unavailable': 'Settings unavailable (host namespace is not ready).',
      'header.title': 'Telegram & Multi-Messenger Gateway',
      'header.sub': 'Bridge between DeepSeek Harness and Telegram: sessions, steer, forum topics, inline buttons, and optional voice notes.',
      'badge.online': 'Telegram online (@{username})',
      'badge.running': 'Running',
      'badge.stopped': 'Stopped',
      'badge.token_ok': 'Token ✓',
      'badge.token_missing': 'Token missing',
      'badge.pairing_count': 'Pairing: {count}',
      'badge.transport': 'Transport: {mode}',
      save: 'Save Changes',
      saved: 'Settings saved successfully',
      saving: 'Saving…',
      showAdvanced: '⚙️ Advanced connection & polling settings',
      hideAdvanced: 'Hide advanced settings',
      telegram: 'Telegram Bot Configuration',
      telegramSub: 'Main bot credentials, whitelist, and message delivery settings.',
      agent: 'Agent & Reasoning Execution',
      agentSub: 'Model routing, instruction overrides, and turn timeout control.',
      media: 'Media & File Limits',
      mediaSub: 'Document extraction and image upload limits.',
      tts: 'Voice Replies (dsh-tts)',
      ttsSub: 'Synthesize spoken replies for Telegram voice messages.',
      advanced: 'Connection & Polling Internals',
      botToken: 'Telegram Bot Token',
      botTokenHint: 'Obtained via @BotFather. Leave empty to keep existing configured token.',
      allowedIds: 'Allowed Telegram User IDs',
      allowedIdsHint: 'Comma-separated list of user IDs. Leave empty to allow all users (pairing requests enabled).',
      textFormat: 'Text Format Rendering',
      textFormatHtml: 'Markdown → Telegram HTML (recommended)',
      textFormatPlain: 'Plain text (no formatting)',
      disableTelegram: 'Disable Telegram Bot',
      enableTelegram: 'Enable Telegram Bot',
      provider: 'Provider Override',
      providerHint: 'Leave empty to use DSH default provider',
      model: 'Model Override',
      modelHint: 'Leave empty to use DSH default model',
      photoOnly: 'Photo without Caption Behavior',
      photoPrompt: 'Wait for question (recommended)',
      photoRun: 'Reply immediately',
      instruction: 'Extra Agent Instruction',
      instructionHint: 'Prepended to each inbound messenger message',
      instructionPlaceholder: 'Empty = built-in relay instruction (Russian, concise)',
      maxMessageLength: 'Max Reply Length (characters)',
      turnTimeout: 'Agent Turn Timeout (seconds)',
      maxDocMb: 'Max Document Size (MB)',
      maxImageMb: 'Max Photo Size (MB)',
      maxTextKb: 'Max Extracted Text from Document (KB)',
      ttsEnable: 'Enable Voice Replies (requires dsh-tts)',
      ttsMaxChars: 'Max Spoken Characters per Voice Note',
      pollTimeout: 'Long Poll Timeout (seconds)',
      pollInterval: 'Long Poll Interval (ms)',
      idleTimeout: 'Idle Chat Timeout (seconds)',
      pairing: 'Pairing Requests & Authorization',
      pairingSub: 'Authorize new users when whitelist is restricted.',
      pairingEmpty: 'No pending pairing codes',
      pairingApprove: 'Approve',
      pairingReject: 'Reject',
      pairingRefresh: 'Refresh List',
      groupsEnable: 'Respond in Telegram Groups & Supergroups',
      groupMention: 'Require @mention, reply, or /command in groups',
      reactionsEnable: 'React with 👀 while processing turn',
      progressEnable: 'Progress status message (Thinking → Delete → Final)',
      showReasoning: 'Show reasoning / thought process in chat',
      thoughtCollapse: 'Collapse finished thoughts into expandable blockquote',
      approvalsEnable: 'Human-in-the-Loop action approvals (interactive cards)',
      approvalsSensitivity: 'Action Approval Sensitivity',
      approvalsTimeout: 'Approval Timeout (seconds)',
      statusIndicator: 'Bot Status Description Indicator (Online/Offline)',
      statusIndicatorHint: 'Sets bot short description via Telegram API (visible to all users).',
      statusOnline: 'Online status text',
      statusOffline: 'Offline status text',
      transport: 'Telegram Transport Mode',
      transportPoll: 'Long poll (getUpdates)',
      transportWebhook: 'Webhook (HTTPS)',
      webhookUrl: 'Public Webhook HTTPS URL',
      webhookUrlHint: 'Public endpoint where Telegram sends updates',
      webhookSecret: 'Webhook Secret Token',
      webhookSecretHint: 'Leave empty to keep current configured secret',
      webhookSecretConfigured: 'Secret set',
      webhookSecretRequired: 'Secret required',
      proxyUrl: 'Proxy URL (HTTP, HTTPS, SOCKS5)',
      proxyUrlHint: 'Optional proxy for Telegram API requests (e.g. socks5://127.0.0.1:1080 or http://127.0.0.1:8080). Leave empty to keep the configured proxy.',
      apiRoot: 'Custom Telegram Bot API Base URL',
      apiRootHint: 'Custom API root for reverse proxies or local Bot API servers. Default: https://api.telegram.org',
      workingDir: 'Working directory (agent.cwd)',
      workingDirHint: 'Default workspace root for agent turns and file explorer (/files, /get). Empty = host launch directory ({effective}).',
      sessionScope: 'Group Session Scope',
      sessionScopeChat: 'Shared per chat/topic',
      sessionScopeUser: 'Per-user session (recommended)',
      sessionList: 'Conversation switching (/sessions, /resume)',
      sessionTitleFromChat: 'Name new sessions after their chat',
      voiceMode: 'Voice Reply Mode',
      voiceModeMirror: 'Mirror inbound voice (reply voice only if input was voice)',
      voiceModeAlways: 'Always synthesize voice note',
      voiceModeOff: 'Off (unless explicitly toggled via /voice)',
      webhooksEnabled: 'Enable inbound webhook events (/events)',
      webhooksSecret: 'Webhooks Secret',
      webhooksSecretHint: 'Bearer / x-webhook-secret token for POST /events. Leave empty to keep the configured secret.',
      securityTrustProxy: 'Trust local reverse proxy (security.trustProxy)',
      securityTrustProxyHint: 'Enable only behind a trusted local reverse proxy: allows non-loopback Host/Origin on loopback requests.',
      internalBaseURL: 'Internal base URL',
      internalBaseURLHint: 'Base URL for host services (empty = auto-detect from webServer port).',
      quickActions: 'Quick Actions Keyboard (/new, /stop, /voice, /status)',
      artifactPreviews: 'Render diagram and table previews in Telegram',
      'diag.title': '⚡ Diagnostics & Telegram Smoke Test',
      'diag.desc': 'Test connection to Telegram Bot API, measure network latency, and verify bot identity.',
      'diag.smoke_btn': 'Run Telegram Smoke Test (Ping)',
      'diag.smoke_testing': 'Testing Telegram API…',
      'diag.smoke_ok': 'Telegram API OK! Latency: {latency} ms (@{username}, ID: {id})',
      'diag.smoke_err': 'Smoke test failed: {error}',
      'stats.title': '📊 Gateway Telemetry & Session Counters',
      'stats.desc': 'Real-time counters from the running gateway process.',
      'stats.sent': 'Messages Delivered',
      'stats.errors': 'Delivery Errors',
      'stats.uptime': 'Gateway Uptime',
      'stats.active_chats': 'Active Chats in Memory',
      // Updater
      'updater.title': 'Plugin Self-Updater',
      'updater.desc': 'Check npmjs registry for updates and upgrade in-place.',
      'updater.current': 'Current version: {version}',
      'updater.checking': 'Checking for updates…',
      'updater.available': 'Update available: v{version}',
      'updater.upToDate': 'Up to date',
      'updater.btn_check': 'Check for Updates',
      'updater.btn_update': 'Update to v{version}',
      'updater.updating': 'Updating…',
      'updater.success': 'Updated to v{version}! Please restart DSH service if required.',
      'updater.failed': 'Update failed: {error}',
      'updater.check_failed': 'Update check failed: {error}',
      // Discord
      discord: 'Discord Gateway',
      discordSub: 'Discord bot and outbound webhook delivery settings.',
      enableDiscord: 'Enable Discord',
      disableDiscord: 'Disable Discord',
      discordToken: 'Discord Bot Token',
      discordTokenHint: 'From Discord Developer Portal. Leave empty to keep existing.',
      discordWebhook: 'Discord Webhook URL',
      discordWebhookHint: 'Incoming webhook for sending messages/notifications. Leave empty to keep the configured URL.',
      // Slack
      slack: 'Slack Gateway',
      slackSub: 'Slack bot and incoming webhook settings.',
      enableSlack: 'Enable Slack',
      disableSlack: 'Disable Slack',
      slackToken: 'Slack Bot Token (xoxb-…)',
      slackTokenHint: 'Bot User OAuth Token. Leave empty to keep existing.',
      slackWebhook: 'Slack Webhook URL',
      slackWebhookHint: 'Incoming webhook URL for channel notifications. Leave empty to keep the configured URL.',
      // Cron badge
      'badge.cron_count': 'Cron: {count}',
      'badge.api_degraded': 'Telegram API degraded ({count})',
      // Settings parity (issue 237): schema fields surfaced in the card
      allowlistMode: 'Allowlist Mode',
      allowlistModeHint: 'closed (default) refuses unknown users until paired; open admits everyone when the list is empty — for public bots only.',
      allowlistClosed: 'closed (fail-closed)',
      allowlistOpen: 'open (public)',
      defaultLocale: 'Bot Language',
      defaultLocaleHint: 'Language for bot service messages (en / zh).',
      webAppEnabled: 'Mini App dashboard enabled',
      webAppUrl: 'Mini App URL',
      webAppUrlHint: 'Public HTTPS URL; empty = auto-detect from webhook origin.',
      costFooter: 'Show cost footer under replies',
      budgetAlert: 'Budget alert threshold (USD, 0 = off)',
      forumMirrorEnable: 'Mirror replies into forum topics',
      forumMirrorChat: 'Forum mirror chat ID',
      memoryEnable: 'Inject agent memories (memory-brain)',
      memoryBaseUrl: 'Memory service URL',
      memoryBaseUrlHint: 'Default http://127.0.0.1:28080; empty = default.',
      approvalsSensitivity: 'Approval Sensitivity',
      approvalsSensitivityHint: 'Which tool calls require confirmation before execution.',
      sensAll: 'all tool calls',
      sensMutations: 'mutations only',
      sensDisabled: 'disabled',
      streamingEnable: 'Stream replies into one message',
      streamEditInterval: 'Stream edit interval (ms)',
      mediaGroupDebounce: 'Album grouping debounce (ms)',
    }

    const zh = {
      title: 'Messenger gateway',
      description: 'Telegram 机器人：文本、语音、图片、文档和交互式询问。',
      'settings.loading': '正在加载 Messenger gateway 设置…',
      'settings.retry': '重试',
      'save.failed': '保存失败 — {list}',
      'settings.unavailable': '设置不可用（主机命名空间未就绪）。',
      'header.title': 'Telegram 与多消息平台网关',
      'header.sub': 'DeepSeek Harness 与 Telegram 之间的桥梁：会话、转向提示、论坛话题、内联按钮和可选语音。',
      'badge.online': 'Telegram 在线 (@{username})',
      'badge.running': '运行中',
      'badge.stopped': '已停止',
      'badge.token_ok': '令牌有效 ✓',
      'badge.token_missing': '缺少令牌',
      'badge.pairing_count': '配对: {count}',
      'badge.transport': '传输方式: {mode}',
      save: '保存更改',
      saved: '设置保存成功',
      saving: '保存中…',
      showAdvanced: '⚙️ 高级连接与轮询设置',
      hideAdvanced: '隐藏高级设置',
      telegram: 'Telegram 机器人设置',
      telegramSub: '主机器人凭证、白名单与消息发送设置。',
      agent: '智能体与推理行为',
      agentSub: '模型路由、附加指令与轮次超时设置。',
      media: '媒体与文件限制',
      mediaSub: '文档提取与图片上传限制。',
      tts: '语音回复 (dsh-tts)',
      ttsSub: '为 Telegram 语音消息合成语音回复。',
      advanced: '连接与轮询内部设置',
      botToken: 'Telegram 机器人令牌',
      botTokenHint: '从 @BotFather 获取。留空保持现有配置。',
      allowedIds: '允许的 Telegram 用户 ID',
      allowedIdsHint: '逗号分隔的用户 ID 列表。留空允许所有用户（启用配对请求）。',
      textFormat: '文本格式化渲染',
      textFormatHtml: 'Markdown → Telegram HTML (推荐)',
      textFormatPlain: '纯文本 (无格式化)',
      disableTelegram: '停用 Telegram 机器人',
      enableTelegram: '启用 Telegram 机器人',
      provider: '提供商覆盖',
      providerHint: '留空使用 DSH 默认提供商',
      model: '模型覆盖',
      modelHint: '留空使用 DSH 默认模型',
      photoOnly: '无附言图片处理方式',
      photoPrompt: '等待问题 (推荐)',
      photoRun: '立即回复',
      instruction: '额外智能体指令',
      instructionHint: '添加到每条来自网关的消息前',
      instructionPlaceholder: '留空 = 内置指令',
      maxMessageLength: '最大回复长度 (字符)',
      turnTimeout: '智能体轮次超时 (秒)',
      maxDocMb: '最大文档大小 (MB)',
      maxImageMb: '最大图片大小 (MB)',
      maxTextKb: '文档提取最大文本量 (KB)',
      ttsEnable: '启用语音回复 (需 dsh-tts)',
      ttsMaxChars: '每条语音消息最大字数',
      pollTimeout: '长轮询超时 (秒)',
      pollInterval: '长轮询间隔 (毫秒)',
      idleTimeout: '空闲会话超时 (秒)',
      pairing: '配对请求与授权',
      pairingSub: '受限白名单下授权新用户。',
      pairingEmpty: '暂无待处理配对码',
      pairingApprove: '批准',
      pairingReject: '拒绝',
      pairingRefresh: '刷新列表',
      groupsEnable: '在群组和超级群组中响应',
      groupMention: '群组中需 @提及、回复或 /命令',
      reactionsEnable: '处理中添加 👀 表情反应',
      progressEnable: '进度状态提示 (思考中 → 删除 → 最终回复)',
      showReasoning: '在聊天中显示推理思考过程',
      thoughtCollapse: '将已完成的思考折叠为可展开的引用块',
      approvalsEnable: '人在回路操作授权确认（交互式卡片）',
      approvalsSensitivity: '操作授权敏感度',
      approvalsTimeout: '授权确认超时时间 (秒)',
      statusIndicator: '机器人状态描述指示器 (Online/Offline)',
      statusIndicatorHint: '通过 Telegram API 设置机器人简介（所有人可见）。',
      statusOnline: '在线状态文本',
      statusOffline: '离线状态文本',
      transport: 'Telegram 传输模式',
      transportPoll: '长轮询 (getUpdates)',
      transportWebhook: 'Webhook (HTTPS)',
      webhookUrl: '公开 Webhook HTTPS 地址',
      webhookUrlHint: 'Telegram 投递更新的公开端点',
      webhookSecret: 'Webhook 密钥令牌',
      webhookSecretHint: '留空保持当前配置的密钥',
      webhookSecretConfigured: '密钥已设置',
      webhookSecretRequired: '必须设置密钥',
      proxyUrl: '代理地址 (HTTP, HTTPS, SOCKS5)',
      proxyUrlHint: 'Telegram API 请求的可选代理（例如 socks5://127.0.0.1:1080 或 http://127.0.0.1:8080）。留空保持当前代理。',
      apiRoot: '自定义 Telegram Bot API 地址',
      apiRootHint: '用于反向代理或本地 Bot API 服务器的自定义根地址。默认：https://api.telegram.org',
      workingDir: '工作目录 (agent.cwd)',
      workingDirHint: 'Agent 执行与文件管理器 (/files, /get) 的根目录。留空则跟随宿主启动目录 ({effective})。',
      sessionScope: '群组会话范围',
      sessionScopeChat: '每个聊天/话题共享',
      sessionScopeUser: '每用户独立会话 (推荐)',
      sessionList: '会话切换 (/sessions, /resume)',
      sessionTitleFromChat: '按聊天名称命名新会话',
      voiceMode: '语音回复模式',
      voiceModeMirror: '镜像输入语音 (仅语音输入时回复语音)',
      voiceModeAlways: '始终合成语音回复',
      voiceModeOff: '关闭 (除非通过 /voice 启用)',
      webhooksEnabled: '启用入站 Webhook 事件 (/events)',
      webhooksSecret: 'Webhooks 密钥',
      webhooksSecretHint: 'POST /events 使用的 Bearer / x-webhook-secret 令牌。留空保持已配置密钥。',
      securityTrustProxy: '信任本地反向代理 (security.trustProxy)',
      securityTrustProxyHint: '仅在受信任的本地反向代理后启用：允许 loopback 请求使用非 loopback 的 Host/Origin。',
      internalBaseURL: '内部基础 URL',
      internalBaseURLHint: '宿主服务基础 URL（留空则按 webServer 端口自动检测）。',
      quickActions: '快捷操作键盘 (/new, /stop, /voice, /status)',
      artifactPreviews: '在 Telegram 中预览图表与表格',
      'diag.title': '⚡ 诊断与连通性检查 (Smoke test)',
      'diag.desc': '检查 Telegram Bot API 连接、测量延迟并验证机器人名称。',
      'diag.smoke_btn': '测试 Telegram 连接 (Ping)',
      'diag.smoke_testing': '正在连接 Telegram API…',
      'diag.smoke_ok': 'Telegram API 连接成功！延迟: {latency} 毫秒 (@{username}, ID: {id})',
      'diag.smoke_err': '连通性检查失败: {error}',
      'stats.title': '📊 网关遥测与计数器',
      'stats.desc': '运行中网关进程的实时统计。',
      'stats.sent': '已发送消息',
      'stats.errors': '发送错误数',
      'stats.uptime': '运行时间',
      'stats.active_chats': '内存中活跃聊天数',
      // Updater
      'updater.title': '插件自更新',
      'updater.desc': '从 npmjs 仓库检查更新并直接就地升级。',
      'updater.current': '当前版本: {version}',
      'updater.checking': '正在检查更新…',
      'updater.available': '发现新版本: v{version}',
      'updater.upToDate': '已是最新版本',
      'updater.btn_check': '检查更新',
      'updater.btn_update': '更新至 v{version}',
      'updater.updating': '正在更新…',
      'updater.success': '已更新至 v{version}！如需生效请重启 DSH 服务。',
      'updater.failed': '更新失败: {error}',
      'updater.check_failed': '检查更新失败: {error}',
      // Discord
      discord: 'Discord 网关',
      discordSub: 'Discord 机器人与出站 Webhook 设置。',
      enableDiscord: '启用 Discord',
      disableDiscord: '停用 Discord',
      discordToken: 'Discord 机器人令牌',
      discordTokenHint: '从 Discord 开发者平台获取。留空保持现有配置。',
      discordWebhook: 'Discord Webhook URL',
      discordWebhookHint: '用于发送消息或通知的传入 Webhook。留空保持已配置的 URL。',
      // Slack
      slack: 'Slack 网关',
      slackSub: 'Slack 机器人与 Webhook 设置。',
      enableSlack: '启用 Slack',
      disableSlack: '停用 Slack',
      slackToken: 'Slack 机器人令牌 (xoxb-…)',
      slackTokenHint: 'Bot 用户 OAuth 令牌。留空保持现有配置。',
      slackWebhook: 'Slack Webhook URL',
      slackWebhookHint: '用于频道通知的传入 Webhook URL。留空保持已配置的 URL。',
      // Cron badge
      'badge.cron_count': '定时任务: {count}',
      'badge.api_degraded': 'Telegram API 异常 ({count} 次连续错误)',
      // Settings parity (issue 237)
      allowlistMode: '白名单模式',
      allowlistModeHint: 'closed（默认）在配对通过前拒绝未知用户；open 在列表为空时放行所有人——仅适用于公共机器人。',
      allowlistClosed: 'closed（默认拒绝）',
      allowlistOpen: 'open（公共）',
      defaultLocale: '机器人语言',
      defaultLocaleHint: '机器人服务消息的语言（en / zh）。',
      webAppEnabled: '启用 Mini App 面板',
      webAppUrl: 'Mini App 地址',
      webAppUrlHint: '公网 HTTPS 地址；留空则从 webhook 来源自动推断。',
      costFooter: '在回复下方显示成本页脚',
      budgetAlert: '预算告警阈值（USD，0 = 关闭）',
      forumMirrorEnable: '将回复镜像到论坛话题',
      forumMirrorChat: '论坛镜像 chat ID',
      memoryEnable: '注入代理记忆（memory-brain）',
      memoryBaseUrl: '记忆服务地址',
      memoryBaseUrlHint: '默认 http://127.0.0.1:28080；留空使用默认值。',
      approvalsSensitivity: '审批灵敏度',
      approvalsSensitivityHint: '哪些工具调用需要先确认再执行。',
      sensAll: '所有工具调用',
      sensMutations: '仅修改型调用',
      sensDisabled: '禁用',
      streamingEnable: '将回复流式写入同一条消息',
      streamEditInterval: '流式编辑间隔（毫秒）',
      mediaGroupDebounce: '相册分组防抖（毫秒）',
    }


    function makeT(locale) {
      const DICT = String(locale || '').startsWith('zh') ? zh : en
      return (key, params) => {
        let text = DICT[key] || en[key] || key
        if (params && typeof params === 'object') {
          for (const k of Object.keys(params)) {
            text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(params[k]))
          }
        }
        return text
      }
    }

    function ensureCss() {
      if (typeof document === 'undefined') return
      const id = 'dsh-messenger-gateway-full-css'
      if (document.getElementById(id)) return
      const style = document.createElement('style')
      style.id = id
      style.dataset.dshPlugin = NS
      style.textContent = `
.msgw-page{display:flex;flex-direction:column;gap:16px;color:var(--dsw-alias-label-primary);font-family:inherit}
.msgw-page-seat{padding:0}
.msgw-header{display:flex;flex-direction:column;gap:4px;padding-bottom:12px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.msgw-foot{display:flex;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2)}
.msgw-card{margin-bottom:12px}
.msgw-head{background:none;border:none;cursor:pointer;display:flex;align-items:center;width:100%;padding:0;text-align:left}
.msgw-title{font-weight:600;font-size:15px}
.msgw-body{margin-top:16px}
.msgw-page-title{font-size:18px;font-weight:700;display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:var(--dsw-alias-label-primary)}
.msgw-page-sub{font-size:13px;color:var(--dsw-alias-label-secondary);line-height:1.4}

.msgw-badge{font-size:11px;font-weight:600;padding:2px 8px;border-radius:12px;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.msgw-badge-ok{background:var(--dsw-alias-state-success-bg, var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-state-success-primary);border:1px solid var(--dsw-alias-state-success-border, var(--dsw-alias-border-l2))}
.msgw-badge-warn{background:var(--dsw-alias-state-warning-bg, var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-state-warning-primary);border:1px solid var(--dsw-alias-state-warning-border, var(--dsw-alias-border-l2))}
.msgw-badge-bad{background:var(--dsw-alias-state-error-bg, var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-state-error-primary);border:1px solid var(--dsw-alias-state-error-border, var(--dsw-alias-border-l2))}

.msgw-section-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px}
.msgw-section-title{font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary);display:flex;align-items:center;justify-content:space-between}
.msgw-section-desc{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.4;margin-top:-6px}

.msgw-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.msgw-field{display:flex;flex-direction:column;gap:6px}
.msgw-label{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}
.msgw-hint{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.3}

.msgw-input,.msgw-select,.msgw-textarea{width:100%;box-sizing:border-box;height:34px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font:inherit;font-size:13px;outline:none;transition:border-color .15s}
.msgw-input:focus,.msgw-select:focus,.msgw-textarea:focus{border-color:var(--dsw-alias-label-primary)}
.msgw-textarea{height:auto;min-height:72px;padding:8px 12px}
.msgw-check{display:flex;gap:8px;align-items:center;cursor:pointer;font-size:13px;color:var(--dsw-alias-label-primary);user-select:none}

.msgw-btn{appearance:none;font:inherit;cursor:pointer;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:7px 14px;font-size:13px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .15s ease}
.msgw-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-4, var(--dsw-alias-bg-layer-2));border-color:var(--dsw-alias-label-dimmed, var(--dsw-alias-border-l2))}
.msgw-btn-primary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-3);border-color:transparent}
.msgw-btn-primary:hover:not(:disabled){opacity:0.88}
.msgw-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-border, var(--dsw-alias-border-l2))}
.msgw-btn-danger:hover:not(:disabled){background:var(--dsw-alias-state-error-bg, var(--dsw-alias-bg-hover));border-color:var(--dsw-alias-state-error-primary)}
.msgw-btn-mini{padding:4px 10px;font-size:12px;border-radius:6px}
.msgw-btn:disabled{opacity:0.5;cursor:not-allowed}

.msgw-alert-ok{padding:10px 14px;border-radius:8px;background:var(--dsw-alias-state-success-bg, var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-state-success-primary);font-size:13px;border:1px solid var(--dsw-alias-state-success-border, var(--dsw-alias-border-l2))}
.msgw-alert-err{padding:10px 14px;border-radius:8px;background:var(--dsw-alias-state-error-bg, var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-state-error-primary);font-size:13px;border:1px solid var(--dsw-alias-state-error-border, var(--dsw-alias-border-l2))}
.msgw-banner-warning{padding:12px 16px;border-radius:8px;background:var(--dsw-alias-state-warning-bg, var(--dsw-alias-bg-layer-2));border:1px solid var(--dsw-alias-state-warning-border, var(--dsw-alias-state-warning-primary));color:var(--dsw-alias-state-warning-primary);font-size:13px;display:flex;align-items:center;gap:10px;font-weight:500}

.msgw-stat-grid{display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:10px}
.msgw-stat-box{padding:12px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);display:flex;flex-direction:column;gap:4px}
.msgw-stat-val{font-size:18px;font-weight:700;color:var(--dsw-alias-label-primary)}
.msgw-stat-lbl{font-size:12px;color:var(--dsw-alias-label-secondary)}

.msgw-table{width:100%;border-collapse:collapse;margin-top:4px}
.msgw-table th{text-align:left;font-size:12px;color:var(--dsw-alias-label-secondary);padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);font-weight:600}
.msgw-table td{padding:8px;border-bottom:1px solid var(--dsw-alias-border-l2);font-size:13px;color:var(--dsw-alias-label-primary)}
.msgw-table tr:hover{background:var(--dsw-alias-bg-layer-2)}
.msgw-preview{padding:12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);font-family:monospace;font-size:12px;white-space:pre-wrap;word-break:break-all;border:1px solid var(--dsw-alias-border-l2)}
`
      document.head.appendChild(style)
    }

    function createErrorBoundary() {
      if (!React || typeof React.Component !== 'function') {
        return function NoopBoundary(props) { return props?.children || null }
      }
      return class ErrorBoundary extends React.Component {
        constructor(props) {
          super(props)
          this.state = { hasError: false, error: null }
        }
        static getDerivedStateFromError(error) {
          return { hasError: true, error }
        }
        componentDidCatch(error, errorInfo) {
          console.error('[dsh-messenger-gateway] React UI Error:', error, errorInfo)
        }
        render() {
          if (this.state.hasError) {
            return React.createElement(
              'div',
              { className: 'msgw-alert-err', role: 'alert', style: { margin: '12px 0', padding: '14px', borderRadius: '8px' } },
              React.createElement('div', { style: { fontWeight: 600, marginBottom: '6px' } }, '⚠️ Messenger Gateway UI Error:'),
              React.createElement('div', { style: { fontSize: '12px', wordBreak: 'break-all' } }, String(this.state.error?.message || this.state.error)),
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'msgw-btn msgw-btn-mini',
                  style: { marginTop: '10px' },
                  onClick: () => this.setState({ hasError: false, error: null }),
                },
                (this.props.t || makeT(this.props.locale))('settings.retry')
              )
            )
          }
          return this.props?.children || null
        }
      }
    }
    const ErrorBoundary = createErrorBoundary()

    function FallbackChevron(props) {
      return React.createElement(
        'svg',
        { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', ...props },
        React.createElement('polyline', { points: '6 9 12 15 18 9' })
      )
    }
    function Chevron(props) {
      const CoreChevron = props?.ctx?.get?.('icons')?.IconChevronDownOutline14
      if (CoreChevron) return React.createElement(CoreChevron, props)
      return React.createElement(FallbackChevron, props)
    }

    function idsToText(ids) { return (Array.isArray(ids) ? ids : []).map(String).filter(Boolean).join(', ') }
    function textToIds(text) {
      return String(text || '').split(/[\s,]+/).map((s) => s.trim()).filter(Boolean).map(Number).filter((n) => Number.isFinite(n))
    }
    function bytesToMb(n) { return Math.round(Number(n || 0) / (1024 * 1024)) }
    function mbToBytes(n) { return Math.max(1, Math.round(Number(n || 1))) * 1024 * 1024 }

    // a11y (issue 238): associate the label with its control without hooks — derive a
    // stable DOM id from the label text (labels are unique among card fields).
    function fieldIdFromLabel(label) {
      return 'msgw-f-' + String(label || '').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase()
    }

    function Field({ label, hint, children }) {
      let id
      let control = children
      // Only single labelable controls get the association; a wrapper div with
      // a nested row would produce an invalid htmlFor target (issue 238).
      if (children && typeof children === 'object' && children.type && children.props
          && ['input', 'select', 'textarea'].includes(children.type)) {
        if (!children.props.id) {
          // Rebuild the control element with the id injected — works in real
          // React and in the test mock alike (no cloneElement dependency).
          const newId = fieldIdFromLabel(label)
          control = React.createElement(children.type, { ...children.props, id: newId }, children.props.children)
          id = newId
        } else {
          id = children.props.id
        }
      }
      return React.createElement('div', { className: 'msgw-field' },
        React.createElement('label', { className: 'msgw-label', htmlFor: id }, label),
        hint ? React.createElement('div', { className: 'msgw-hint' }, hint) : null,
        control,
      )
    }

    const SETTINGS_KEYS = ['enabled', 'defaultLocale', 'internalBaseURL', 'security', 'telegram', 'discord', 'slack', 'webhooks', 'agent', 'media', 'tts', 'memory']

    function draftFromStored(s) {
      const src = (s && typeof s === 'object') ? s : {}
      const t = src.telegram || {}
      const d = src.discord || {}
      const sl = src.slack || {}
      const a = src.agent || {}
      const m = src.media || {}
      const tts = src.tts || {}
      const mem = src.memory || {}
      const wh = src.webhooks || {}
      const sec = src.security || {}
      return {
        enabled: src.enabled !== false,
        defaultLocale: src.defaultLocale === 'zh' ? 'zh' : 'en',
        internalBaseURL: typeof src.internalBaseURL === 'string' ? src.internalBaseURL : '',
        security: {
          trustProxy: sec.trustProxy === true,
        },
        webhooks: {
          enabled: wh.enabled !== false,
          secret: '',
          secretConfigured: wh.secretConfigured === true,
        },
        telegram: {
          enabled: t.enabled === true,
          allowedUserIds: Array.isArray(t.allowedUserIds) ? t.allowedUserIds : [],
          allowlistMode: t.allowlistMode === 'open' ? 'open' : 'closed',
          pollTimeoutSeconds: Number(t.pollTimeoutSeconds) || 50,
          pollIntervalMs: Number(t.pollIntervalMs) || 500,
          commands: Array.isArray(t.commands) ? t.commands : [],
          textFormat: t.textFormat === 'plain' ? 'plain' : 'html',
          homeChatId: t.homeChatId != null ? t.homeChatId : '',
          homeThreadId: Number(t.homeThreadId) || 0,
          homes: Array.isArray(t.homes) ? t.homes : [],
          pairingEnabled: t.pairingEnabled !== false,
          streaming: t.streaming === true,
          streamEditIntervalMs: Number(t.streamEditIntervalMs) || 1200,
          progressEnabled: t.progressEnabled !== false,
          showReasoning: t.showReasoning !== false,
          thoughtCollapse: t.thoughtCollapse !== false,
          approvalsEnabled: t.approvalsEnabled !== false,
          approvalsSensitivity: t.approvalsSensitivity || 'mutations',
          approvalsTimeoutMs: Number(t.approvalsTimeoutMs) || 300000,
          groupsEnabled: t.groupsEnabled !== false,
          groupRequireMention: t.groupRequireMention !== false,
          reactionsEnabled: t.reactionsEnabled !== false,
          statusIndicator: t.statusIndicator === true,
          statusOnline: t.statusOnline || 'Online',
          statusOffline: t.statusOffline || 'Offline',
          transport: t.transport === 'webhook' ? 'webhook' : 'poll',
          webhookUrl: t.webhookUrl || '',
          webhookPath: t.webhookPath || '/dsh-messenger-gateway/telegram/webhook',
          // Configured-flags come from the server projection (issue 237): the badge
          // and placeholder must reflect the STORED secret, not the draft.
          webhookSecretConfigured: t.webhookSecretConfigured === true,
          botTokenConfigured: t.botTokenConfigured === true,
          voiceMode: t.voiceMode || 'mirror',
          quickActions: t.quickActions === true,
          artifactPreviews: t.artifactPreviews !== false,
          webAppEnabled: t.webAppEnabled !== false,
          webAppUrl: t.webAppUrl || '',
          costFooter: t.costFooter === true,
          budgetAlertThresholdUsd: Number(t.budgetAlertThresholdUsd) || 0,
          mediaGroupDebounceMs: Number(t.mediaGroupDebounceMs) || 650,
          forumMirrorEnabled: t.forumMirrorEnabled === true,
          forumMirrorChatId: t.forumMirrorChatId != null ? t.forumMirrorChatId : '',
          notifyBridge: t.notifyBridge || { enabled: false, events: ['task_done', 'error'], home: 'default', excludeSessionPrefixes: ['msgw-'] },
          alerts: t.alerts || { enabled: false, chatId: '', threadId: 0, home: '', events: ['error', 'pairing'] },
          botToken: t.botToken || '',
          webhookSecret: t.webhookSecret || '',
          proxyUrl: t.proxyUrl || '',
          apiRoot: t.apiRoot || '',
        },
        discord: {
          enabled: d.enabled === true,
          botToken: d.botToken || '',
          botTokenConfigured: d.botTokenConfigured === true,
          webhookUrl: '',
          webhookUrlConfigured: d.webhookUrlConfigured === true || d.webhookConfigured === true,
        },
        slack: {
          enabled: sl.enabled === true,
          botToken: sl.botToken || '',
          botTokenConfigured: sl.botTokenConfigured === true,
          webhookUrl: '',
          webhookUrlConfigured: sl.webhookUrlConfigured === true || sl.webhookConfigured === true,
        },
        agent: {
          provider: a.provider || '',
          model: a.model || '',
          cwd: typeof a.cwd === 'string' ? a.cwd : '',
          instructionPrefix: a.instructionPrefix || '',
          maxMessageLength: Number(a.maxMessageLength) || 4000,
          turnTimeoutMs: Number(a.turnTimeoutMs) || 600000,
          idleTimeoutMs: Number(a.idleTimeoutMs) || 3600000,
          photoOnlyMode: a.photoOnlyMode || 'prompt',
          sessionScope: a.sessionScope || 'user',
          sessionList: a.sessionList !== false,
          sessionTitleFromChat: a.sessionTitleFromChat === true,
        },
        media: {
          maxDocBytes: Number(m.maxDocBytes) || 20971520,
          maxImageBytes: Number(m.maxImageBytes) || 20971520,
          maxTextInjectBytes: Number(m.maxTextInjectBytes) || 102400,
        },
        tts: {
          enabled: tts.enabled === true,
          maxChars: Number(tts.maxChars) || 4000,
          voiceSummary: tts.voiceSummary === true,
        },
        memory: {
          enabled: mem.enabled !== false,
          baseUrl: typeof mem.baseUrl === 'string' ? mem.baseUrl : '',
          tokenEnv: mem.tokenEnv || 'MEMORY_BRAIN_TOKEN',
          autoInject: mem.autoInject !== false,
          budget: Number(mem.budget) || 2000,
          timeoutMs: Number(mem.timeoutMs) || 3500,
        },
      }
    }

    function SettingsPage(props) {
      const ctx = props?.ctx
      const t = props?.t || makeT(props?.locale)

      const [token, setToken] = React.useState('')
      const [webhookSecret, setWebhookSecret] = React.useState('')
      const [webhooksSecret, setWebhooksSecret] = React.useState('')
      const [allowText, setAllowText] = React.useState('')
      const [discordToken, setDiscordToken] = React.useState('')
      const [slackToken, setSlackToken] = React.useState('')
      const [discordWebhook, setDiscordWebhook] = React.useState('')
      const [slackWebhook, setSlackWebhook] = React.useState('')
      const [updateState, setUpdateState] = React.useState({
        checking: false,
        updating: false,
        currentVersion: '',
        latestVersion: '',
        updateAvailable: false,
        error: '',
        notice: '',
      })
      const [pending, setPending] = React.useState([])
      const [status, setStatus] = React.useState(null)
      const [smokeResult, setSmokeResult] = React.useState(null)
      const [err, setErr] = React.useState('')
      const [msg, setMsg] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [showAdvanced, setShowAdvanced] = React.useState(false)

      React.useEffect(() => {
        ensureCss()
      }, [])

      const scope = React.useMemo(() => {
        const configForms = ctx?.get?.('configForms') || ctx?.configForms
        return configForms ? configForms.get(NS) : undefined
      }, [ctx])

      const snapshot = React.useSyncExternalStore(
        React.useMemo(() => (cb) => (scope ? scope.subscribe(cb) : () => {}), [scope]),
        React.useCallback(() => (scope ? scope.getSnapshot() : { status: 'loading' }), [scope]),
        React.useCallback(() => ({ status: 'loading' }), []),
      )

      const snapStatus = (snapshot && snapshot.status) || 'loading'
      const stored = (snapshot && snapshot.value) || {}
      const [cfg, setCfg] = React.useState(null)

      React.useEffect(() => {
        if (snapStatus === 'ready' && cfg === null) {
          setCfg(draftFromStored(stored))
          setAllowText(idsToText(stored?.telegram?.allowedUserIds))
        }
      }, [snapStatus, stored, cfg])

      const loadStatus = React.useCallback(async () => {
        try {
          const res = await fetch(`${ROUTE_PREFIX}/status`, { credentials: 'same-origin', cache: 'no-store', signal: timeoutSignal(10000) })
          const data = await res.json().catch(() => ({}))
          if (res.ok && data.ok) {
            setStatus(data)
          }
        } catch (err) {
          console.debug?.('[dsh-messenger-gateway] client status poll error:', err?.message || err)
        }
      }, [])

      const loadPairing = React.useCallback(async () => {
        try {
          const res = await fetch(`${ROUTE_PREFIX}/pairing`, { credentials: 'same-origin', cache: 'no-store', signal: timeoutSignal(10000) })
          const data = await res.json().catch(() => ({}))
          if (res.ok && data.ok) setPending(Array.isArray(data.pending) ? data.pending : [])
        } catch (err) {
          console.debug?.('[dsh-messenger-gateway] client pairing poll error:', err?.message || err)
        }
      }, [])

      React.useEffect(() => {
        loadStatus()
        loadPairing()
        const timer = setInterval(() => {
          loadStatus()
          loadPairing()
        }, 10000)
        return () => clearInterval(timer)
      }, [loadStatus, loadPairing])

      const loadUpdateStatus = React.useCallback(async () => {
        setUpdateState((s) => ({ ...s, checking: true, error: '' }))
        try {
          const res = await fetch(`${ROUTE_PREFIX}/update`, { cache: 'no-store', signal: timeoutSignal(15000) })
          const data = await res.json().catch(() => ({}))
          if (res.ok && data.ok) {
            setUpdateState((s) => ({
              ...s,
              checking: false,
              currentVersion: data.currentVersion || '',
              latestVersion: data.latestVersion || '',
              updateAvailable: !!data.updateAvailable,
            }))
          } else {
            setUpdateState((s) => ({ ...s, checking: false, error: data.error || `HTTP ${res.status}` }))
          }
        } catch (e) {
          setUpdateState((s) => ({ ...s, checking: false, error: String(e.message || e) }))
        }
      }, [])

      const handleTriggerUpdate = async () => {
        if (updateState.updating) return
        setUpdateState((s) => ({ ...s, updating: true, error: '', notice: '' }))
        try {
          const res = await fetch(`${ROUTE_PREFIX}/update`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json',
              'x-dsh-plugin-update': '1',
            },
            signal: timeoutSignal(60000),
          })
          const data = await res.json().catch(() => ({}))
          if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`)
          setUpdateState((s) => ({
            ...s,
            updating: false,
            updateAvailable: false,
            currentVersion: data.updatedVersion || s.latestVersion,
            notice: t('updater.success', { version: data.updatedVersion || s.latestVersion }),
          }))
        } catch (e) {
          setUpdateState((s) => ({
            ...s,
            updating: false,
            error: t('updater.failed', { error: String(e.message || e) }),
          }))
        }
      }

      React.useEffect(() => {
        loadUpdateStatus()
      }, [loadUpdateStatus])

      const handleSmoke = async () => {
        setBusy('smoke')
        setErr('')
        setMsg('')
        setSmokeResult(null)
        try {
          const res = await fetch(`${ROUTE_PREFIX}/smoke`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ timeoutMs: 8000 }),
            signal: timeoutSignal(15000),
          })
          const data = await res.json().catch(() => ({}))
          if (!data.ok) throw new Error(data.error || `HTTP ${res.status}`)
          setSmokeResult(data)
          setMsg(t('diag.smoke_ok', { latency: data.latencyMs, username: data.botUsername, id: data.botId }))
          await loadStatus()
        } catch (e) {
          setErr(t('diag.smoke_err', { error: String(e.message || e) }))
        } finally {
          setBusy('')
        }
      }

      const mergePatch = (base, patch) => ({
        ...base,
        ...patch,
        telegram: { ...base.telegram, ...(patch.telegram || {}) },
        discord: { ...base.discord, ...(patch.discord || {}) },
        slack: { ...base.slack, ...(patch.slack || {}) },
        tts: { ...base.tts, ...(patch.tts || {}) },
        agent: { ...base.agent, ...(patch.agent || {}) },
        media: { ...base.media, ...(patch.media || {}) },
      })

      const save = async (patch = {}) => {
        if (!scope || !cfg) return
        setBusy('save')
        setErr('')
        setMsg('')
        try {
          let next = mergePatch(cfg, patch)
          if (token.trim()) next.telegram = { ...next.telegram, botToken: token.trim() }
          if (webhookSecret.trim()) next.telegram = { ...next.telegram, webhookSecret: webhookSecret.trim() }
          next.telegram.allowedUserIds = textToIds(allowText)
          if (discordToken.trim()) next.discord = { ...next.discord, botToken: discordToken.trim() }
          if (slackToken.trim()) next.slack = { ...next.slack, botToken: slackToken.trim() }
          if (discordWebhook.trim()) next.discord = { ...next.discord, webhookUrl: discordWebhook.trim() }
          if (slackWebhook.trim()) next.slack = { ...next.slack, webhookUrl: slackWebhook.trim() }
          if (webhooksSecret.trim()) next.webhooks = { ...next.webhooks, secret: webhooksSecret.trim() }

          const broken = []
          for (const key of SETTINGS_KEYS) {
            if (next[key] !== undefined) {
              try {
                await scope.set(key, next[key])
              } catch (e) {
                broken.push(key + ': ' + (e && e.message || String(e)))
              }
            }
          }
          if (broken.length) {
            setErr(t('save.failed', { list: broken.join('; ') }))
            return
          }
          setCfg(next)
          setToken('')
          setWebhookSecret('')
          setDiscordToken('')
          setSlackToken('')
          setDiscordWebhook('')
          setSlackWebhook('')
          setWebhooksSecret('')
          setMsg(t('saved'))
          setTimeout(() => setMsg(''), 3000)
          await loadPairing()
          await loadStatus()
        } catch (e) {
          setErr(String(e.message || e))
        } finally {
          setBusy('')
        }
      }

      if (snapStatus === 'loading') {
        return React.createElement('div', { className: 'msgw-page' }, t('settings.loading'))
      }
      if (snapStatus !== 'ready') {
        return React.createElement('div', { className: 'msgw-page' },
          React.createElement('div', { className: 'msgw-banner-warning' }, t('settings.unavailable'))
        )
      }
      if (!cfg) {
        return React.createElement('div', { className: 'msgw-page' }, t('settings.loading'))
      }

      const isRunning = Boolean(status?.running)
      const botUsername = status?.botUsername || (status?.config?.telegram?.botUsername) || ''
      const hasToken = Boolean(status?.config?.telegram?.botTokenConfigured || cfg.telegram?.botTokenConfigured || token.trim())
      const transportMode = cfg.telegram?.transport || 'poll'
      const pendingCount = pending.length

      return React.createElement(
        'div',
        { className: 'msgw-page' },

        // Header with badges
        React.createElement(
          'div',
          { className: 'msgw-header' },
          React.createElement(
            'div',
            { className: 'msgw-page-title' },
            `💬 ${t('header.title')}`,
            React.createElement(
              'span',
              { className: `msgw-badge ${isRunning ? 'msgw-badge-ok' : 'msgw-badge-bad'}` },
              isRunning
                ? (botUsername ? t('badge.online', { username: botUsername }) : t('badge.running'))
                : t('badge.stopped')
            ),
            React.createElement(
              'span',
              { className: `msgw-badge ${hasToken ? 'msgw-badge-ok' : 'msgw-badge-warn'}` },
              hasToken ? t('badge.token_ok') : t('badge.token_missing')
            ),
            React.createElement(
              'span',
              { className: 'msgw-badge msgw-badge-ok' },
              t('badge.transport', { mode: transportMode })
            ),
            pendingCount > 0
              ? React.createElement(
                  'span',
                  { className: 'msgw-badge msgw-badge-warn' },
                  t('badge.pairing_count', { count: pendingCount })
                )
              : null,
            (status?.scheduledCount > 0)
              ? React.createElement(
                  'span',
                  { className: 'msgw-badge msgw-badge-ok' },
                  t('badge.cron_count', { count: status.scheduledCount })
                )
              : null,
            status?.apiHealth?.degraded
              ? React.createElement(
                  'span',
                  { className: 'msgw-badge msgw-badge-bad' },
                  t('badge.api_degraded', { count: status.apiHealth.consecutiveFailures })
                )
              : null
          ),
          React.createElement('div', { className: 'msgw-page-sub' }, t('header.sub'))
        ),

        // Global Alert banners
        err ? React.createElement('div', { className: 'msgw-alert-err', role: 'alert' }, err) : null,
        msg ? React.createElement('div', { className: 'msgw-alert-ok', role: 'status', 'aria-live': 'polite' }, msg) : null,

        // Self-Updater Card
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement(
            'div',
            { className: 'msgw-section-title' },
            React.createElement('span', null, `🚀 ${t('updater.title')}`),
            React.createElement(
              'div',
              { className: 'msgw-row' },
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'msgw-btn msgw-btn-mini',
                  disabled: updateState.checking || updateState.updating,
                  onClick: loadUpdateStatus,
                },
                updateState.checking ? t('updater.checking') : t('updater.btn_check')
              ),
              updateState.updateAvailable
                ? React.createElement(
                    'button',
                    {
                      type: 'button',
                      className: 'msgw-btn msgw-btn-mini msgw-btn-primary',
                      disabled: updateState.updating,
                      onClick: handleTriggerUpdate,
                    },
                    updateState.updating ? t('updater.updating') : t('updater.btn_update', { version: updateState.latestVersion })
                  )
                : null
            )
          ),
          React.createElement('div', { className: 'msgw-section-desc' }, t('updater.desc')),
          React.createElement(
            'div',
            { className: 'msgw-row', style: { fontSize: '13px' } },
            React.createElement('span', { style: { color: 'var(--dsw-alias-label-secondary)' } },
              t('updater.current', { version: updateState.currentVersion || status?.version || '...' })
            ),
            updateState.checking
              ? React.createElement('span', { className: 'msgw-badge msgw-badge-warn' }, t('updater.checking'))
              : updateState.updateAvailable
                ? React.createElement('span', { className: 'msgw-badge msgw-badge-warn' }, t('updater.available', { version: updateState.latestVersion }))
                : updateState.currentVersion && !updateState.error
                  ? React.createElement('span', { className: 'msgw-badge msgw-badge-ok' }, `✓ ${t('updater.upToDate')}`)
                  : null
          ),
          updateState.notice ? React.createElement('div', { className: 'msgw-alert-ok', role: 'status', 'aria-live': 'polite' }, updateState.notice) : null,
          updateState.error ? React.createElement('div', { className: 'msgw-alert-err', role: 'alert' }, updateState.error) : null
        ),

        // Card 1: Telegram Connection & Bot
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement(
            'div',
            { className: 'msgw-section-title' },
            React.createElement('span', null, `🤖 ${t('telegram')}`),
            React.createElement(
              'button',
              {
                type: 'button',
                className: `msgw-btn msgw-btn-mini ${cfg.telegram.enabled ? 'msgw-btn-danger' : 'msgw-btn-primary'}`,
                disabled: !!busy,
                onClick: () => save({ telegram: { enabled: !cfg.telegram.enabled } }),
              },
              cfg.telegram.enabled ? t('disableTelegram') : t('enableTelegram')
            )
          ),
          React.createElement('div', { className: 'msgw-section-desc' }, t('telegramSub')),
          React.createElement(Field, { label: t('botToken'), hint: t('botTokenHint') },
            React.createElement('input', {
              type: 'password',
              className: 'msgw-input',
              value: token,
              placeholder: hasToken ? '••••••••••••••••••••' : '123456789:ABCdefGHI...',
              onChange: (e) => setToken(e.target.value),
            })
          ),
          React.createElement(Field, { label: t('allowedIds'), hint: t('allowedIdsHint') },
            React.createElement('textarea', {
              className: 'msgw-textarea',
              value: allowText,
              onChange: (e) => setAllowText(e.target.value),
              rows: 2,
              placeholder: '108191529, 987654321',
            })
          ),
          React.createElement(Field, { label: t('textFormat') },
            React.createElement(
              'select',
              {
                className: 'msgw-select',
                value: cfg.telegram?.textFormat || 'html',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, textFormat: e.target.value } }),
              },
              React.createElement('option', { value: 'html' }, t('textFormatHtml')),
              React.createElement('option', { value: 'plain' }, t('textFormatPlain'))
            )
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.groupsEnabled !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, groupsEnabled: e.target.checked } }),
            }),
            t('groupsEnable')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.groupRequireMention !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, groupRequireMention: e.target.checked } }),
            }),
            t('groupMention')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.reactionsEnabled !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, reactionsEnabled: e.target.checked } }),
            }),
            t('reactionsEnable')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.progressEnabled !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, progressEnabled: e.target.checked } }),
            }),
            t('progressEnable')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.showReasoning !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, showReasoning: e.target.checked } }),
            }),
            t('showReasoning')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.thoughtCollapse !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, thoughtCollapse: e.target.checked } }),
            }),
            t('thoughtCollapse')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.approvalsEnabled !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, approvalsEnabled: e.target.checked } }),
            }),
            t('approvalsEnable')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.quickActions !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, quickActions: e.target.checked } }),
            }),
            t('quickActions')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.artifactPreviews !== false,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, artifactPreviews: e.target.checked } }),
            }),
            t('artifactPreviews')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.telegram?.statusIndicator === true,
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, statusIndicator: e.target.checked } }),
            }),
            t('statusIndicator')
          ),
          cfg.telegram?.statusIndicator === true ? React.createElement(Field, { label: t('statusOnline') },
            React.createElement('input', {
              className: 'msgw-input',
              value: cfg.telegram?.statusOnline || 'Online',
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, statusOnline: e.target.value } }),
            })
          ) : null,
          cfg.telegram?.statusIndicator === true ? React.createElement(Field, { label: t('statusOffline') },
            React.createElement('input', {
              className: 'msgw-input',
              value: cfg.telegram?.statusOffline || 'Offline',
              onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, statusOffline: e.target.value } }),
            })
          ) : null
        ),

        // Card 2: Diagnostics & Telegram Smoke Test
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement('div', { className: 'msgw-section-title' }, t('diag.title')),
          React.createElement('div', { className: 'msgw-section-desc' }, t('diag.desc')),
          React.createElement(
            'div',
            { className: 'msgw-row' },
            React.createElement(
              'button',
              {
                type: 'button',
                className: 'msgw-btn msgw-btn-primary',
                disabled: !!busy || !hasToken,
                onClick: handleSmoke,
              },
              busy === 'smoke' ? t('diag.smoke_testing') : t('diag.smoke_btn')
            )
          ),
          smokeResult
            ? React.createElement(
                'div',
                { className: 'msgw-preview' },
                `✅ Latency: ${smokeResult.latencyMs} ms | Bot: @${smokeResult.botUsername || 'unknown'} (ID: ${smokeResult.botId})`
              )
            : null
        ),

        // Card 3: Telemetry & Gateway Counters
        status?.stats ? React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement('div', { className: 'msgw-section-title' }, t('stats.title')),
          React.createElement('div', { className: 'msgw-section-desc' }, t('stats.desc')),
          React.createElement(
            'div',
            { className: 'msgw-stat-grid' },
            React.createElement(
              'div',
              { className: 'msgw-stat-box' },
              React.createElement('div', { className: 'msgw-stat-val' }, String(status.stats.sent || 0)),
              React.createElement('div', { className: 'msgw-stat-lbl' }, t('stats.sent'))
            ),
            React.createElement(
              'div',
              { className: 'msgw-stat-box' },
              React.createElement('div', { className: 'msgw-stat-val' }, String(status.stats.errors || 0)),
              React.createElement('div', { className: 'msgw-stat-lbl' }, t('stats.errors'))
            ),
            React.createElement(
              'div',
              { className: 'msgw-stat-box' },
              React.createElement('div', { className: 'msgw-stat-val' }, String(status.activeChats || 0)),
              React.createElement('div', { className: 'msgw-stat-lbl' }, t('stats.active_chats'))
            ),
            React.createElement(
              'div',
              { className: 'msgw-stat-box' },
              React.createElement('div', { className: 'msgw-stat-val' }, `${status.uptimeSec || 0}s`),
              React.createElement('div', { className: 'msgw-stat-lbl' }, t('stats.uptime'))
            )
          )
        ) : null,

        // Card 4: Agent & Turn Execution
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement('div', { className: 'msgw-section-title' }, `🧠 ${t('agent')}`),
          React.createElement('div', { className: 'msgw-section-desc' }, t('agentSub')),
          React.createElement(Field, { label: t('provider'), hint: t('providerHint') },
            React.createElement('input', {
              className: 'msgw-input',
              value: cfg.agent?.provider || '',
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, provider: e.target.value } }),
            })
          ),
          React.createElement(Field, { label: t('model'), hint: t('modelHint') },
            React.createElement('input', {
              className: 'msgw-input',
              value: cfg.agent?.model || '',
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, model: e.target.value } }),
            })
          ),
          React.createElement(Field, {
            label: t('workingDir'),
            hint: t('workingDirHint', {
              effective: status?.config?.agent?.effectiveCwd || status?.config?.agent?.defaultCwd || 'process.cwd()',
            }),
          },
            React.createElement('input', {
              className: 'msgw-input',
              value: cfg.agent?.cwd || '',
              placeholder: status?.config?.agent?.defaultCwd || '',
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, cwd: e.target.value } }),
            }),
            status?.config?.agent?.cwdWarning ? React.createElement(
              'span',
              { className: 'msgw-badge msgw-badge-bad', style: { marginTop: '6px' } },
              `⚠️ ${status.config.agent.cwdWarning}`
            ) : null
          ),
          React.createElement(Field, { label: t('photoOnly') },
            React.createElement(
              'select',
              {
                className: 'msgw-select',
                value: cfg.agent?.photoOnlyMode || 'prompt',
                onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, photoOnlyMode: e.target.value } }),
              },
              React.createElement('option', { value: 'prompt' }, t('photoPrompt')),
              React.createElement('option', { value: 'run' }, t('photoRun'))
            )
          ),
          React.createElement(Field, { label: t('sessionScope') },
            React.createElement(
              'select',
              {
                className: 'msgw-select',
                value: cfg.agent?.sessionScope || 'user',
                onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, sessionScope: e.target.value } }),
              },
              React.createElement('option', { value: 'user' }, t('sessionScopeUser')),
              React.createElement('option', { value: 'chat' }, t('sessionScopeChat'))
            )
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.agent?.sessionList !== false,
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, sessionList: e.target.checked } }),
            }),
            t('sessionList')
          ),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: cfg.agent?.sessionTitleFromChat === true,
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, sessionTitleFromChat: e.target.checked } }),
            }),
            t('sessionTitleFromChat')
          ),
          React.createElement(Field, { label: t('instruction'), hint: t('instructionHint') },
            React.createElement('textarea', {
              className: 'msgw-textarea',
              value: cfg.agent?.instructionPrefix || '',
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, instructionPrefix: e.target.value } }),
              rows: 3,
              placeholder: t('instructionPlaceholder'),
            })
          ),
          React.createElement(Field, { label: t('maxMessageLength') },
            React.createElement('input', {
              type: 'number',
              className: 'msgw-input',
              min: 500,
              max: 8000,
              value: cfg.agent?.maxMessageLength ?? 4000,
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, maxMessageLength: Number(e.target.value) || 4000 } }),
            })
          ),
          React.createElement(Field, { label: t('turnTimeout') },
            React.createElement('input', {
              type: 'number',
              className: 'msgw-input',
              min: 30,
              max: 3600,
              value: Math.round((cfg.agent?.turnTimeoutMs ?? 600000) / 1000),
              onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, turnTimeoutMs: (Number(e.target.value) || 600) * 1000 } }),
            })
          )
        ),

        // Card 5: Media & TTS
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement('div', { className: 'msgw-section-title' }, `📎 ${t('media')}`),
          React.createElement('div', { className: 'msgw-section-desc' }, t('mediaSub')),
          React.createElement(Field, { label: t('maxDocMb') },
            React.createElement('input', {
              type: 'number',
              className: 'msgw-input',
              min: 1,
              max: 50,
              value: bytesToMb(cfg.media?.maxDocBytes),
              onChange: (e) => setCfg({ ...cfg, media: { ...cfg.media, maxDocBytes: mbToBytes(e.target.value) } }),
            })
          ),
          React.createElement(Field, { label: t('maxImageMb') },
            React.createElement('input', {
              type: 'number',
              className: 'msgw-input',
              min: 1,
              max: 50,
              value: bytesToMb(cfg.media?.maxImageBytes),
              onChange: (e) => setCfg({ ...cfg, media: { ...cfg.media, maxImageBytes: mbToBytes(e.target.value) } }),
            })
          ),
          React.createElement(Field, { label: t('maxTextKb') },
            React.createElement('input', {
              type: 'number',
              className: 'msgw-input',
              min: 16,
              max: 512,
              value: Math.round((cfg.media?.maxTextInjectBytes ?? 102400) / 1024),
              onChange: (e) => setCfg({ ...cfg, media: { ...cfg.media, maxTextInjectBytes: (Number(e.target.value) || 100) * 1024 } }),
            })
          ),
          React.createElement('div', { style: { height: '8px' } }),
          React.createElement('div', { className: 'msgw-section-title' }, `🔊 ${t('tts')}`),
          React.createElement('div', { className: 'msgw-section-desc' }, t('ttsSub')),
          React.createElement('label', { className: 'msgw-check' },
            React.createElement('input', {
              type: 'checkbox',
              checked: !!cfg.tts?.enabled,
              onChange: (e) => setCfg({ ...cfg, tts: { ...cfg.tts, enabled: e.target.checked } }),
            }),
            t('ttsEnable')
          ),
          cfg.tts?.enabled ? React.createElement(Field, { label: t('ttsMaxChars') },
            React.createElement('input', {
              type: 'number',
              className: 'msgw-input',
              min: 100,
              max: 8000,
              value: cfg.tts?.maxChars ?? 4000,
              onChange: (e) => setCfg({ ...cfg, tts: { ...cfg.tts, maxChars: Number(e.target.value) || 4000 } }),
            })
          ) : null,
          React.createElement(Field, { label: t('voiceMode') },
            React.createElement(
              'select',
              {
                className: 'msgw-select',
                value: cfg.telegram?.voiceMode || 'mirror',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, voiceMode: e.target.value } }),
              },
              React.createElement('option', { value: 'mirror' }, t('voiceModeMirror')),
              React.createElement('option', { value: 'always' }, t('voiceModeAlways')),
              React.createElement('option', { value: 'off' }, t('voiceModeOff'))
            )
          )
        ),

        // Card: Discord Gateway
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement(
            'div',
            { className: 'msgw-section-title' },
            React.createElement('span', null, `🎮 ${t('discord')}`),
            React.createElement(
              'button',
              {
                type: 'button',
                className: `msgw-btn msgw-btn-mini ${cfg.discord?.enabled ? 'msgw-btn-danger' : 'msgw-btn-primary'}`,
                disabled: !!busy,
                onClick: () => save({ discord: { enabled: !cfg.discord?.enabled } }),
              },
              cfg.discord?.enabled ? t('disableDiscord') : t('enableDiscord')
            )
          ),
          React.createElement('div', { className: 'msgw-section-desc' }, t('discordSub')),
          React.createElement(Field, { label: t('discordToken'), hint: t('discordTokenHint') },
            React.createElement('input', {
              type: 'password',
              className: 'msgw-input',
              value: discordToken,
              placeholder: (status?.config?.discord?.botTokenConfigured || cfg.discord?.botTokenConfigured) ? '••••••••••••••••' : 'Discord Bot Token',
              onChange: (e) => setDiscordToken(e.target.value),
            })
          ),
          React.createElement(Field, { label: t('discordWebhook'), hint: t('discordWebhookHint') },
            React.createElement('input', {
              type: 'password',
              className: 'msgw-input',
              value: discordWebhook,
              placeholder: (status?.config?.discord?.webhookUrlConfigured || cfg.discord?.webhookUrlConfigured) ? '••••••••••••••••' : 'https://discord.com/api/webhooks/...',
              onChange: (e) => setDiscordWebhook(e.target.value),
            })
          )
        ),

        // Card: Slack Gateway
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement(
            'div',
            { className: 'msgw-section-title' },
            React.createElement('span', null, `💼 ${t('slack')}`),
            React.createElement(
              'button',
              {
                type: 'button',
                className: `msgw-btn msgw-btn-mini ${cfg.slack?.enabled ? 'msgw-btn-danger' : 'msgw-btn-primary'}`,
                disabled: !!busy,
                onClick: () => save({ slack: { enabled: !cfg.slack?.enabled } }),
              },
              cfg.slack?.enabled ? t('disableSlack') : t('enableSlack')
            )
          ),
          React.createElement('div', { className: 'msgw-section-desc' }, t('slackSub')),
          React.createElement(Field, { label: t('slackToken'), hint: t('slackTokenHint') },
            React.createElement('input', {
              type: 'password',
              className: 'msgw-input',
              value: slackToken,
              placeholder: (status?.config?.slack?.botTokenConfigured || cfg.slack?.botTokenConfigured) ? '••••••••••••••••' : 'xoxb-...',
              onChange: (e) => setSlackToken(e.target.value),
            })
          ),
          React.createElement(Field, { label: t('slackWebhook'), hint: t('slackWebhookHint') },
            React.createElement('input', {
              type: 'password',
              className: 'msgw-input',
              value: slackWebhook,
              placeholder: (status?.config?.slack?.webhookUrlConfigured || cfg.slack?.webhookUrlConfigured) ? '••••••••••••••••' : 'https://hooks.slack.com/services/...',
              onChange: (e) => setSlackWebhook(e.target.value),
            })
          )
        ),

        // Card 6: Pairing Requests
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement(
            'div',
            { className: 'msgw-section-title' },
            React.createElement('span', null, `🔑 ${t('pairing')}`),
            React.createElement(
              'button',
              {
                type: 'button',
                className: 'msgw-btn msgw-btn-mini',
                disabled: !!busy,
                onClick: loadPairing,
              },
              t('pairingRefresh')
            )
          ),
          React.createElement('div', { className: 'msgw-section-desc' }, t('pairingSub')),
          !(pending && pending.length)
            ? React.createElement('div', { className: 'msgw-hint' }, t('pairingEmpty'))
            : React.createElement(
                'table',
                { className: 'msgw-table' },
                React.createElement(
                  'tbody',
                  null,
                  pending.map((row) =>
                    React.createElement(
                      'tr',
                      { key: row.code },
                      React.createElement('td', null, row.username ? `@${row.username}` : '—'),
                      React.createElement('td', null, `ID: ${row.userId}`),
                      React.createElement('td', { style: { fontFamily: 'monospace', fontWeight: 600 } }, row.code),
                      React.createElement(
                        'td',
                        { style: { textAlign: 'right' } },
                        React.createElement(
                          'button',
                          {
                            type: 'button',
                            className: 'msgw-btn msgw-btn-mini msgw-btn-primary',
                            style: { marginRight: '6px' },
                            disabled: !!busy,
                            onClick: async () => {
                              setBusy('approve')
                              setErr('')
                              try {
                                const res = await fetch(`${ROUTE_PREFIX}/pairing/approve`, {
                                  method: 'POST',
                                  credentials: 'same-origin',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ code: row.code }),
                                  signal: timeoutSignal(15000),
                                })
                                const data = await res.json()
                                if (!res.ok || !data.ok) throw new Error(data.error || res.status)
                                await loadPairing()
                              } catch (e) {
                                setErr(String(e.message || e))
                              } finally {
                                setBusy('')
                              }
                            },
                          },
                          t('pairingApprove')
                        ),
                        React.createElement(
                          'button',
                          {
                            type: 'button',
                            className: 'msgw-btn msgw-btn-mini msgw-btn-danger',
                            disabled: !!busy,
                            onClick: async () => {
                              setBusy('reject')
                              setErr('')
                              try {
                                const res = await fetch(`${ROUTE_PREFIX}/pairing/reject`, {
                                  method: 'POST',
                                  credentials: 'same-origin',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ code: row.code }),
                                  signal: timeoutSignal(15000),
                                })
                                const data = await res.json()
                                if (!res.ok || !data.ok) throw new Error(data.error || res.status)
                                await loadPairing()
                              } catch (e) {
                                setErr(String(e.message || e))
                              } finally {
                                setBusy('')
                              }
                            },
                          },
                          t('pairingReject')
                        )
                      )
                    )
                  )
                )
              )
        ),

        // Card 7: Advanced Connection & Webhook
        React.createElement(
          'div',
          { className: 'msgw-section-card' },
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'msgw-btn',
              style: { width: '100%', justifyContent: 'space-between' },
              'aria-expanded': showAdvanced,
              'aria-controls': 'msgw-advanced-panel',
              onClick: () => setShowAdvanced((v) => !v),
            },
            React.createElement('span', null, showAdvanced ? t('hideAdvanced') : t('showAdvanced')),
            React.createElement('span', { style: { transform: showAdvanced ? 'rotate(180deg)' : 'none', transition: 'transform .16s' } },
              React.createElement(Chevron)
            )
          ),
          showAdvanced ? React.createElement(
            'div',
            { id: 'msgw-advanced-panel', style: { display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' } },
            React.createElement(Field, { label: t('transport') },
              React.createElement(
                'select',
                {
                  className: 'msgw-select',
                  value: cfg.telegram?.transport || 'poll',
                  onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, transport: e.target.value } }),
                },
                React.createElement('option', { value: 'poll' }, t('transportPoll')),
                React.createElement('option', { value: 'webhook' }, t('transportWebhook'))
              )
            ),
            React.createElement(Field, { label: t('webhookUrl'), hint: t('webhookUrlHint') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.telegram?.webhookUrl || '',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, webhookUrl: e.target.value } }),
              })
            ),
            React.createElement(Field, {
              label: React.createElement('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } },
                t('webhookSecret'),
                cfg.telegram?.webhookSecretConfigured
                  ? React.createElement('span', { className: 'msgw-badge msgw-badge-ok' }, t('webhookSecretConfigured'))
                  : (cfg.telegram?.transport === 'webhook'
                      ? React.createElement('span', { className: 'msgw-badge msgw-badge-bad' }, t('webhookSecretRequired'))
                      : null)
              ),
              hint: t('webhookSecretHint')
            },
              React.createElement('input', {
                type: 'password',
                className: 'msgw-input',
                value: webhookSecret,
                placeholder: cfg.telegram?.webhookSecretConfigured ? '••••••••••••••••' : '',
                onChange: (e) => setWebhookSecret(e.target.value),
              })
            ),
            React.createElement(Field, { label: t('proxyUrl'), hint: t('proxyUrlHint') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.telegram?.proxyUrl || '',
                placeholder: 'socks5://127.0.0.1:1080 or http://127.0.0.1:8080',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, proxyUrl: e.target.value } }),
              })
            ),
            React.createElement(Field, { label: t('apiRoot'), hint: t('apiRootHint') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.telegram?.apiRoot || '',
                placeholder: 'https://api.telegram.org',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, apiRoot: e.target.value } }),
              })
            ),
            React.createElement(Field, { label: t('pollTimeout') },
              React.createElement('input', {
                type: 'number',
                className: 'msgw-input',
                min: 10,
                max: 60,
                value: cfg.telegram?.pollTimeoutSeconds ?? 50,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, pollTimeoutSeconds: Number(e.target.value) || 50 } }),
              })
            ),
            React.createElement(Field, { label: t('pollInterval') },
              React.createElement('input', {
                type: 'number',
                className: 'msgw-input',
                min: 100,
                max: 5000,
                value: cfg.telegram?.pollIntervalMs ?? 500,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, pollIntervalMs: Number(e.target.value) || 500 } }),
              })
            ),
            React.createElement(Field, { label: t('idleTimeout') },
              React.createElement('input', {
                type: 'number',
                className: 'msgw-input',
                min: 300,
                max: 86400,
                value: Math.round((cfg.agent?.idleTimeoutMs ?? 3600000) / 1000),
                onChange: (e) => setCfg({ ...cfg, agent: { ...cfg.agent, idleTimeoutMs: (Number(e.target.value) || 3600) * 1000 } }),
              })
            ),
            // Settings parity (issue 237): schema fields that had no UI surface.
            React.createElement(Field, { label: t('allowlistMode'), hint: t('allowlistModeHint') },
              React.createElement(
                'select',
                {
                  className: 'msgw-select',
                  value: cfg.telegram?.allowlistMode || 'closed',
                  onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, allowlistMode: e.target.value } }),
                },
                React.createElement('option', { value: 'closed' }, t('allowlistClosed')),
                React.createElement('option', { value: 'open' }, t('allowlistOpen'))
              )
            ),
            React.createElement(Field, { label: t('defaultLocale'), hint: t('defaultLocaleHint') },
              React.createElement(
                'select',
                {
                  className: 'msgw-select',
                  value: cfg.defaultLocale || 'en',
                  onChange: (e) => setCfg({ ...cfg, defaultLocale: e.target.value }),
                },
                React.createElement('option', { value: 'en' }, 'English'),
                React.createElement('option', { value: 'zh' }, '中文')
              )
            ),
            React.createElement(Field, { label: t('approvalsSensitivity'), hint: t('approvalsSensitivityHint') },
              React.createElement(
                'select',
                {
                  className: 'msgw-select',
                  value: cfg.telegram?.approvalsSensitivity || 'mutations',
                  onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, approvalsSensitivity: e.target.value } }),
                },
                React.createElement('option', { value: 'all' }, t('sensAll')),
                React.createElement('option', { value: 'mutations' }, t('sensMutations')),
                React.createElement('option', { value: 'disabled' }, t('sensDisabled'))
              )
            ),
            React.createElement('label', { className: 'msgw-check' },
              React.createElement('input', {
                type: 'checkbox',
                checked: cfg.telegram?.streaming === true,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, streaming: e.target.checked } }),
              }),
              t('streamingEnable')
            ),
            React.createElement(Field, { label: t('streamEditInterval') },
              React.createElement('input', {
                type: 'number',
                className: 'msgw-input',
                min: 200,
                max: 10000,
                value: cfg.telegram?.streamEditIntervalMs ?? 1200,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, streamEditIntervalMs: Number(e.target.value) || 1200 } }),
              })
            ),
            React.createElement(Field, { label: t('mediaGroupDebounce') },
              React.createElement('input', {
                type: 'number',
                className: 'msgw-input',
                min: 0,
                max: 5000,
                value: cfg.telegram?.mediaGroupDebounceMs ?? 650,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, mediaGroupDebounceMs: Number(e.target.value) || 650 } }),
              })
            ),
            React.createElement('label', { className: 'msgw-check' },
              React.createElement('input', {
                type: 'checkbox',
                checked: cfg.telegram?.webAppEnabled !== false,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, webAppEnabled: e.target.checked } }),
              }),
              t('webAppEnabled')
            ),
            React.createElement(Field, { label: t('webAppUrl'), hint: t('webAppUrlHint') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.telegram?.webAppUrl || '',
                placeholder: 'https://bot.example.com',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, webAppUrl: e.target.value } }),
              })
            ),
            React.createElement('label', { className: 'msgw-check' },
              React.createElement('input', {
                type: 'checkbox',
                checked: cfg.telegram?.costFooter === true,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, costFooter: e.target.checked } }),
              }),
              t('costFooter')
            ),
            React.createElement(Field, { label: t('budgetAlert') },
              React.createElement('input', {
                type: 'number',
                step: '0.5',
                min: 0,
                className: 'msgw-input',
                value: cfg.telegram?.budgetAlertThresholdUsd ?? 0,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, budgetAlertThresholdUsd: Number(e.target.value) || 0 } }),
              })
            ),
            React.createElement('label', { className: 'msgw-check' },
              React.createElement('input', {
                type: 'checkbox',
                checked: cfg.telegram?.forumMirrorEnabled === true,
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, forumMirrorEnabled: e.target.checked } }),
              }),
              t('forumMirrorEnable')
            ),
            React.createElement(Field, { label: t('forumMirrorChat') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.telegram?.forumMirrorChatId || '',
                placeholder: '-1001234567890',
                onChange: (e) => setCfg({ ...cfg, telegram: { ...cfg.telegram, forumMirrorChatId: e.target.value } }),
              })
            ),
            React.createElement('label', { className: 'msgw-check' },
              React.createElement('input', {
                type: 'checkbox',
                checked: cfg.memory?.enabled !== false,
                onChange: (e) => setCfg({ ...cfg, memory: { ...cfg.memory, enabled: e.target.checked } }),
              }),
              t('memoryEnable')
            ),
            React.createElement(Field, { label: t('memoryBaseUrl'), hint: t('memoryBaseUrlHint') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.memory?.baseUrl || '',
                placeholder: 'http://127.0.0.1:28080',
                onChange: (e) => setCfg({ ...cfg, memory: { ...cfg.memory, baseUrl: e.target.value } }),
              })
            ),
            React.createElement('label', { className: 'msgw-check' },
              React.createElement('input', {
                type: 'checkbox',
                checked: cfg.webhooks?.enabled !== false,
                onChange: (e) => setCfg({ ...cfg, webhooks: { ...cfg.webhooks, enabled: e.target.checked } }),
              }),
              t('webhooksEnabled')
            ),
            React.createElement(Field, { label: t('webhooksSecret'), hint: t('webhooksSecretHint') },
              React.createElement('input', {
                type: 'password',
                className: 'msgw-input',
                value: webhooksSecret,
                placeholder: cfg.webhooks?.secretConfigured ? '••••••••••••••••' : '',
                onChange: (e) => setWebhooksSecret(e.target.value),
              })
            ),
            React.createElement(Field, { label: t('securityTrustProxy'), hint: t('securityTrustProxyHint') },
              React.createElement('label', { className: 'msgw-check' },
                React.createElement('input', {
                  type: 'checkbox',
                  checked: cfg.security?.trustProxy === true,
                  onChange: (e) => setCfg({ ...cfg, security: { ...cfg.security, trustProxy: e.target.checked } }),
                }),
                t('securityTrustProxy')
              )
            ),
            React.createElement(Field, { label: t('internalBaseURL'), hint: t('internalBaseURLHint') },
              React.createElement('input', {
                className: 'msgw-input',
                value: cfg.internalBaseURL || '',
                placeholder: 'http://127.0.0.1:<port>',
                onChange: (e) => setCfg({ ...cfg, internalBaseURL: e.target.value }),
              })
            )
          ) : null
        ),

        // Sticky Footer
        React.createElement(
          'div',
          {
            className: 'msgw-foot',
            style: {
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              paddingTop: '12px',
              borderTop: '1px solid var(--dsw-alias-border-l2)',
            },
          },
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'msgw-btn msgw-btn-primary',
              disabled: !!busy,
              onClick: () => save({}),
            },
            busy === 'save' ? t('saving') : t('save')
          )
        )
      )
    }

    function PluginCard(props) {
      const [open, setOpen] = React.useState(false)
      const cardCtx = (props && props.ctx) || (typeof ctx !== 'undefined' ? ctx : undefined)
      const t = props?.t || makeT(props?.locale)
      React.useEffect(() => {
        ensureCss()
      }, [])

      // Plugins page row seat ('plugins.row.config'): the host page draws the title,
      // icon and crumb and provides its own padding, so view 'page' renders the form
      // bare (no card chrome, which would double the border and clip the left edge)
      // and view 'summary' renders the one-line state under the row title.
      if (props && props.view === 'summary') {
        return React.createElement('div', { className: 'msgw-sub' }, t('description'))
      }
      if (props && props.view === 'page') {
        return React.createElement(
          'div',
          { className: 'msgw-page-seat' },
          React.createElement(ErrorBoundary, { t },
            React.createElement(SettingsPage, { ...props, ctx: cardCtx, t })
          )
        )
      }

      return React.createElement(
        'li',
        { className: 'msgw-card msgw-section-card', style: { listStyle: 'none', marginBottom: '12px' } },
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'msgw-head',
            style: {
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              padding: 0,
              textAlign: 'left',
            },
            'aria-expanded': open,
            onClick: () => setOpen((v) => !v),
          },
          React.createElement(
            'div',
            { className: 'msgw-headText', style: { flex: 1 } },
            React.createElement('div', { className: 'msgw-title', style: { fontWeight: 600, fontSize: '15px' } }, t('title')),
            React.createElement('div', { className: 'msgw-sub', style: { fontSize: '13px', color: 'var(--dsw-alias-label-secondary)' } }, t('description'))
          ),
          React.createElement(
            'span',
            { className: 'msgw-chev', style: { transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .16s' } },
            React.createElement(Chevron, { ctx: cardCtx })
          )
        ),
        open
          ? React.createElement(
              'div',
              { className: 'msgw-body', style: { marginTop: '16px' } },
              React.createElement(
                ErrorBoundary,
                null,
                React.createElement(SettingsPage, { ...props, ctx: cardCtx, t })
              )
            )
          : null
      )
    }

    function refreshMirrorUntilVisible(ctx) {
      const visible = () => {
        try {
          const s = (ctx?.get && ctx.get('lanSettings')) || (ctx?.get && ctx.get('configForms')) || ctx?.configForms
          const view = s?.describe?.()?.getSnapshot?.()?.view
          return !!view && Array.isArray(view.namespaces) && view.namespaces.some((row) => row.ns === NS)
        } catch (_) {
          return false
        }
      }
      if (visible()) return () => {}
      let tries = 0
      const timer = setInterval(() => {
        if (visible() || tries >= 15) { clearInterval(timer); return }
        tries += 1
        try {
          const s = (ctx?.get && ctx.get('lanSettings')) || (ctx?.get && ctx.get('configForms')) || ctx?.configForms
          s?.describe?.()?.load?.()
        } catch (_) { if (_) { /* best-effort */ }
          /* safe fallback if configForms is not yet attached to container */
        }
      }, 1000)
      return () => clearInterval(timer)
    }

    function apply(ctx) {
      try {
        if (typeof ctx.effect === 'function') {
          ctx.effect(() => {
            try {
              const loc = ctx?.get?.('locale') || ctx?.locale
              if (loc?.register) {
                loc.register(NS, { en, zh })
              }
            } catch (taken) {
              console.warn('[dsh-messenger-gateway] dictionary already registered:', taken && taken.message)
            }
          }, 'dsh-messenger-gateway: dictionaries')
        } else {
          const loc = ctx?.get?.('locale') || ctx?.locale
          if (loc?.register) {
            loc.register(NS, { en, zh })
          }
        }
      } catch (err) {
        console.warn('[dsh-messenger-gateway] dictionary registration error:', err && err.message)
      }

      if (typeof ctx.effect === 'function') {
        ctx.effect(
          () => refreshMirrorUntilVisible(ctx),
          'dsh-messenger-gateway: re-read the settings mirror until our namespace appears',
        )
      }

      function registerSlotWhenReady(slotName, registerFn) {
        const slots = ctx?.get?.('slots') || ctx?.slots
        if (!slots) return
        if (typeof slots.inject === 'function') {
          try {
            slots.inject(slotName, () => {
              try {
                return registerFn()
              } catch (err) {
                console.warn('[dsh-messenger-gateway] Error registering slot ' + slotName + ':', err)
              }
            })
            return
          } catch (err) {
            console.warn('[dsh-messenger-gateway] Failed to inject slot ' + slotName + ':', err)
          }
        }
        if (typeof slots.register === 'function') {
          try {
            registerFn()
          } catch (err) {
            console.warn('[dsh-messenger-gateway] Failed direct registration for ' + slotName + ':', err)
          }
        }
      }

      // Plugin-list seat (current core, 0.1.6-alpha.2): the Plugins page lists this
      // entry as a card and opens the entry's own page with the settings form. The
      // label is a static string on purpose — it is resolved while the page renders,
      // and a locale lookup there would take the whole client batch down with it.
      registerSlotWhenReady('plugins.item', () => {
        const slots = ctx?.get?.('slots') || ctx?.slots
        return slots.register(
          {
            name: 'plugins.item',
            id: ROW_ID,
            order: 60,
            label: () => 'Messenger gateway',
            locale: NS,
            inject: () => ({ ctx }),
          },
          (props) => React.createElement(ErrorBoundary, { t: props?.t }, React.createElement(PluginCard, { ...props, ctx: (props && props.ctx) || ctx }))
        )
      })

      // Row seat and the legacy seats stay as fallbacks so settings never become
      // unreachable.
      registerSlotWhenReady('plugins.row.config', () => {
        const slots = ctx?.get?.('slots') || ctx?.slots
        return slots.register(
          {
            name: 'plugins.row.config',
            key: ROW_CONFIG_KEY,
            locale: NS,
            inject: () => ({ ctx }),
          },
          (props) => React.createElement(ErrorBoundary, { t: props?.t }, React.createElement(PluginCard, { ...props, ctx: (props && props.ctx) || ctx }))
        )
      })

      registerSlotWhenReady('settings.plugin.item', () => {
        const slots = ctx?.get?.('slots') || ctx?.slots
        return slots.register(
          {
            name: 'settings.plugin.item',
            key: NS,
            locale: NS,
            inject: () => ({ ctx }),
          },
          (props) => React.createElement(ErrorBoundary, { t: props?.t }, React.createElement(PluginCard, { ...props, ctx: (props && props.ctx) || ctx }))
        )
      })
    }

    module.exports = { apply, inject: ['slots', 'locale', 'configForms'] }
    return module.exports
  },
})
