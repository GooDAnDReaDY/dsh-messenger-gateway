# 📦 @goodandready/dsh-messenger-gateway

<p align="center">
  <a href="https://www.npmjs.com/package/@goodandready/dsh-messenger-gateway"><img src="https://img.shields.io/npm/v/@goodandready/dsh-messenger-gateway.svg?style=flat-square" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg?style=flat-square" alt="license"></a>
  <a href="https://github.com/topics/dsh-plugin"><img src="https://img.shields.io/badge/DSH-Plugin-blue.svg?style=flat-square" alt="DSH Plugin"></a>
</p>

<p align="center">
  <a href="README.md">🇬🇧 English</a> •
  <a href="README.ru.md">🇷🇺 Русский</a> •
  <a href="README.zh.md">🇨🇳 中文</a>
</p>

---

## ⚡ 概览

**`dsh-messenger-gateway`** 是 **DeepSeek Harness (DSH)** 与外部即时通讯工具之间的双向消息网关。Telegram 是完整的双向通道：文本、语音、图片、文档、内联按钮、论坛话题、steer/follow-up、操作授权以及 Mini App 面板。Discord 和 Slack 为 **send-only** 出站通道。

## 功能

- Telegram long-poll 或 webhook（支持动态更新 webhook 路径）。
- Telegram Bot API 代理：HTTP、HTTPS、SOCKS5（含 `socks5h://`），支持 `TELEGRAM_PROXY` / `HTTPS_PROXY` / `ALL_PROXY` / `NO_PROXY` 环境变量。
- 自定义 `telegram.apiRoot`（本地 Bot API 或反向代理；明文 `http` 仅允许 loopback）。
- 白名单 + 配对码（默认 `allowlistMode: closed`，fail-closed；配对码为 8 位）。
- `/sessions` 与 `/resume <n|id>` 会话切换，仅限当前聊天/用户的会话。
- 会话隔离：`agent.sessionScope`（`user` 或 `chat`）、Telegram 论坛话题、`sessionTitleFromChat`。
- 多通道：Telegram（双向）、Discord 和 Slack（send-only；Discord 支持 webhook/Bot API 文件附件，Slack 仅文本，文件会被明确拒绝）。
- `messenger_ask` 交互提问（单选/多选、分页）。
- Mermaid/图表 SVG/PNG 预览和表格格式化。
- 角色/人格（`/role`、`/bind`、`/preset`），工具与技能（`/skills`、`/tools`）。
- 历史导出（`/export`）、回退（`/rewind`）、分支（`/fork`）。
- 工作区文件管理（`/files`、`/get`），带路径穿越和隐藏文件保护。
- 管理员告警（`/setalert`、`/alert`）。
- 提醒和定时任务（`/remind`、`/cron`），持久化调度器。
- 入站 webhook 事件（`POST /dsh-messenger-gateway/events`），强制密钥校验。
- Outbox 重试与 DLQ，多写入者文件锁和重启恢复。
- HITL 操作授权（fail-closed），内联 Approve / Reject / Steer / Allow Session 按钮。
- Telegram Mini App (TMA)：artifact 面板、状态、outbox 重试；`initData` 换取短期 session token；artifact 按聊天隔离。
- Notify bridge：Web 会话事件转发到 Telegram home。
- 语音：`dsh-voice` 入站转写、`dsh-vision-bridge` 图片理解、`dsh-tts` 语音回复（非 Opus 音频用 `ffmpeg` 转为 OGG/Opus）。
- 用户记忆：`dsh-memory-brain`（`/memory`、`/forget`，所有操作限定 `user:<id>`）。
- Token 与费用统计（`/cost`、`telegram.costFooter`、`telegram.budgetAlertThresholdUsd`）。
- `/mute` / `/unmute`：停止该聊天的全部出站投递。

## 安装

```bash
dsh plugin --profile web add @goodandready/dsh-messenger-gateway
```

打开 **Settings → Plugins → Messenger gateway**，启用 Telegram 并填写 BotFather token（只写字段；留空保持现有 token），再设置白名单或使用配对。

### 可选配套插件（同一 profile）

| 插件 | 作用 |
|------|------|
| `@goodandready/dsh-voice` | 转写入站语音 |
| `@goodandready/dsh-tts` | 合成语音回复 |
| `@goodandready/dsh-vision-bridge` | 描述入站图片 |

它们不是本包的 npm 依赖，需要单独安装。

### 语音消息

使用 Telegram `sendVoice`。若 TTS 返回 MP3 或其他非 Opus 音频，网关调用 `ffmpeg`（`libopus`）生成 OGG；若 `ffmpeg` 不可用或失败，则作为普通音频文件发送。

## 命令（Telegram）

命令列表来自统一注册表 `COMMAND_REGISTRY`（`lib/commands.js`）；`/help` 和 Telegram 自动补全均由它生成。

| 命令 | 说明 |
|------|------|
| `/help` | 显示帮助 |
| `/new` | 新建会话 |
| `/sessions` | 列出当前聊天最近的会话 |
| `/resume <n\|id>` | 切换到当前聊天的会话 |
| `/stop` | 中断当前回复 |
| `/model [list\|<prov> <mod>]` | 选择模型 |
| `/role [name]` | 切换角色/人格 |
| `/bind [role]` | 为聊天/话题绑定人格 |
| `/preset [name]` | 为聊天/话题绑定预设 |
| `/lang [en\|zh]` | 机器人消息语言 |
| `/rewind [N]` | 回退最近 N 轮 |
| `/fork` | 分支会话 |
| `/export` | 导出历史为 Markdown |
| `/skills` | 列出工具与技能 |
| `/tools` | 列出当前工具 |
| `/project` | 绑定话题工作目录（`/project bind <path>`） |
| `/memory [add <fact>]` | 查看/添加用户记忆 |
| `/forget <id\|all>` | 删除用户记忆 |
| `/outbox [retry\|clear]` | outbox 队列与 DLQ |
| `/cost` | 会话 token 与费用估算 |
| `/cwd` | 当前工作目录 |
| `/files [dir]` | 工作区文件浏览 |
| `/get <path>` | 下载工作区文件 |
| `/remind <time> <text>` | 设置提醒（例：`/remind 15m 调用客户`） |
| `/cron` | 周期性自主任务 |
| `/topic <name>` | 创建独立会话的论坛话题 |
| `/status` | 网关和模型状态 |
| `/top` | 进程资源、运行时间、聊天数 |
| `/app`, `/dashboard` | 打开 Mini App 面板 |
| `/keyboard on\|off` | 快捷操作键盘 |
| `/voice on\|off` | 用户的语音回复开关 |
| `/tts on\|off\|status` | 当前聊天的语音合成 |
| `/mute` / `/unmute` | 关闭/开启该聊天的投递 |
| `/update [now]` | 检查或安装插件更新 |
| `/start` | 欢迎并连接 |
| `/whoami` | 你的 Telegram 用户 ID |
| `/pair CODE` | 批准配对码 |
| `/sethome [name]` | 将当前聊天/话题设为命名 home |
| `/home` | 列出 home 频道 |
| `/setalert` | 设置告警频道 |
| `/alert [test]` | 告警频道状态/测试 |

## Multi-Transport（Discord 与 Slack）

- **Discord：** `discord.enabled: true`，提供 `webhookUrl` 或 `botToken`；目标频道用 `chatId`，webhook 模式可用 `default`/`webhook`。webhook 与 Bot API 均支持附件。
- **Slack：** `slack.enabled: true`，提供 `webhookUrl` 或 `botToken`；目标频道用 `chatId`，线程用 `threadId`。仅支持文本，带 `files` 的请求会返回明确错误。

> **Send-only (#236)：** Discord/Slack 没有入站路径，`messenger_ask` 与审批卡片不可用；`/status` 与面板会标记为 `send-only`。

## Agent 工具与 HTTP

- 工具：`messenger_ask`，通过内联按钮向用户提问并把结果返回给 agent。
- HTTP（webhooks 启用时）：`/messenger/send`、`/messenger/ask`、`/messenger/progress`、`/events`。
- Cordis 服务：`ctx.messenger`。

## 配置与安全说明

- `sessionScope`：`user`（默认）或 `chat`；`/sessions` 和 `/resume` 按会话所有者隔离。
- `allowlistMode`：`closed`（默认，fail-closed）或 `open`（空名单时允许所有人，仅用于公共机器人）。
- `security.trustProxy` 默认 `false`；仅在可信的本地反向代理后开启。Loopback 请求要求固定 Host（`localhost` / `127.0.0.1` / `[::1]`），拒绝 `127.*.evil` 等 DNS-rebinding 域名，包括 `POST /update`。
- `/get` 与 `/files` 需要白名单且拒绝隐藏文件；`agent.cwd` 经过 symlink/path traversal 防护。
- `telegram.proxyUrl`、`discord.webhookUrl`、`slack.webhookUrl`、各 token 和 `webhooks.secret` 均为密钥：`/status` 与 `/config` 只返回 `*Configured` 标志和掩码，留空保存保持原值；代理解析错误也会屏蔽凭据。
- 压缩包按实际解压字节限额（不信任 ZIP 头声明）；docx 解压上限 16 MB。
- Mini App：`initData` 经 HMAC 校验，必须有 `auth_date`，1 小时有效期，并一次性换取 session token（重复原始 `initData` 会被拒绝）；不接受 URL 中的 `initData`。artifact 只对所属聊天可见（白名单管理员可见全部）。读 API 仅接受 GET，页面请求带超时。页面加载官方脚本 `https://telegram.org/js/telegram-web-app.js`（Telegram 必需的外部资源）。
- HITL 审批默认 fail-closed：`mutations` 模式下除可识别的只读白名单工具外均需确认；没有聊天目标时直接拒绝。
- Telegram 更新在 poll/webhook 间共享去重；offset 跨重启持久化且静默保存。
- SVG artifact 会清理脚本、事件属性、`javascript:`/实体编码 URL、`foreignObject`/`iframe`，并在 HTML 中转义 artifact ID。
- 并发 `ask` 上限 200，超时上限 10 分钟。
- 长回复按原始 Markdown 分块（感知 ``` 代码块），保证每个 Telegram 分块 ≤ 4096 且标签闭合。
- `telegram.apiRoot` 的明文 `http` 仅允许 loopback；webhook URL 日志隐藏秘密路径。
- `webhooks.enabled: false` 时 `/messenger/*` 和 `/events` 返回 404；`webAppEnabled: false` 时整个 Mini App 返回 404 并清除菜单按钮。
- Outbox：`enqueue`、`flush`、`retryDlq`、`clearDlq` 均在锁内重新读取磁盘；DLQ 告警绕过队列并按聊天限频。用户回复直接流式发送，不在 outbox 重试保证内。
- `/messenger/send` 的 `replyMarkup` 按 Telegram inline keyboard 约束校验。
- 状态文件（pairing、session-owners、outbox、scheduled、topic-workspaces、voice-prefs、personas、muted、chat-tts、telegram-offset）原子写入（fsync + rename），保留 `.bak`、`schemaVersion` 与迁移；损坏文件保存为 `.corrupt-*` 并可从 `.bak` 恢复（包括主文件缺失场景）。
- 配置应用分粒度：`pollTimeoutSeconds` 与传输字段会重建 gateway；`media`、`mediaGroupDebounceMs`、`webAppUrl`/`webAppEnabled`、`commands` 等安全选项热更新（同步 `setMyCommands` 与菜单按钮）。
- `/mute` 停止该聊天的所有出站投递（notify bridge、`messenger.send`、HTTP、cron、forum mirror），不影响交互对话。
- 设置卡片基于 schema：所有顶层 section（`enabled`、`defaultLocale`、`internalBaseURL`、`security`、`telegram`、`discord`、`slack`、`webhooks`、`agent`、`media`、`tts`、`memory`）均可编辑保存，高级区包含 webhooks、`security.trustProxy`、状态指示等。密钥为只写；`alerts`/`notifyBridge` 细项、`homes`/`commands` 数组、`memory.tokenEnv` 通过 profile/命令配置（`/setalert`、`/home`、`/memory`）。
- `sessionList`: `true` 启用 `/sessions` 和 `/resume`。
- `sessionTitleFromChat`: `false` 时使用生成标题；开启后按聊天命名（`TG · @user`、`TG · Group › topic N`）。
- `voiceMode`: `mirror` / `always` / `off`；`tts.enabled` / `tts.maxChars`；`notifyBridge`；`memory`。

## Client UI

- 注册 `plugins.item`、`plugins.row.config` 与兼容的 `settings.plugin.item` 插槽。
- 设置快照状态为 `loading` / `unavailable` / `ready`；不可用时不渲染表单并显示警告。
- `en`/`zh` 词典在 `ctx.effect` 中注册，重复注册会被安全处理。

## 环境要求

- DeepSeek Harness web（或兼容 profile）。
- 与 Harness 安装匹配的 Node.js。
- 从非 Opus TTS 生成语音消息时可选安装 `ffmpeg`。

## 许可证

MIT © GooDAnDReaDY
