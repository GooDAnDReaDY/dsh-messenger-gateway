## 0.4.59 (2026-12-27)

### Compatibility
- DSH `0.4.0-rc.1`: `engines.dsh` and DSH `@deepseek-ai/dsh-*` peer ranges extended with `>=0.4.0-rc.1 <0.5.0-0` while preserving 0.2/0.3 support (#316).
- Verified DSH 0.4 runtime/UI contracts and added semver regression coverage.

## 0.4.58 (2026-12-24)

### Added
- Vendored internal dsh-plugin-kit 0.2.0 into lib/kit/ (no runtime package dependency).
- Standard files and scripts/dsh-plugin-check.mjs; npm run check:self.

## 0.4.57 (2026-12-22)

### Fixed
- Updater CLI working directory fallback honors DSH_HOME instead of always using ~/.dsh.

## 0.4.56 (2026-12-22)

### Fixed
- `/dsh-messenger-gateway/webapp` and Telegram webhook declare `auth: 'anonymous'` for DSH 0.3 (#309, #310).

## 0.4.55 (2026-12-19)

- DSH 0.3 Desktop (#305): one-click updater and status route honor the admitted owner Peer from DSH 0.3 WebServer for shell-forwarded requests; legacy checks remain.
- Hygiene (#306): replaced six silent void-catch blocks with noteSuppressed debug logging.
- Tests: added Desktop peer cases.

## 0.4.54

- Fix: `deploy.sh` derives the nvm node bin from the DSH service unit (matching the DSH 0.3 runtime CLI) and authenticates its healthcheck through the per-start journal token cookie; falls back to direct loopback when token auth is absent (#303).

## 0.4.53

Audit fixes (#282–#301): security hardening, TMA session exchange, settings/card and state reliability, documentation and test isolation.

### Fixed
- TMA auth now exchanges the one-time `initData` for a short-lived session token; dashboard requests reuse the token while raw `initData` replay is still rejected (#282).
- Updater loopback gate uses the pinned Host/Origin list; `isLoopback` validates real IP octets instead of a `127.` string prefix (#283).
- Tests run with an isolated temporary `DSH_HOME`; `verify-dsh-load` also isolates its state and a guard test protects real `~/.dsh` (#284).
- Settings card preserves `agent.sessionList` and `agent.sessionTitleFromChat` on save (#285).
- Markdown chunking keeps oversized fenced code blocks within Telegram's 4096 limit with balanced fences and hard-splits long code lines (#286).
- Messenger write routes enforce same-origin `Origin`/`Referer` in the session-auth path, matching the settings gate (#287).
- `/sessions` and `/resume` are scoped to the owning chat/user via a persistent session-owner map; shared-topic reuse is blocked (#288).
- Outbox `retryDlq`/`clearDlq` reload the on-disk queue under the lock, restoring the multi-writer guarantee (#289).
- Live config applies `mediaGroupDebounceMs`, `media`, `webAppUrl`/menu button and re-registers commands; `pollTimeoutSeconds` is now in the transport signature (#290).
- Proxy parse errors and diagnostics redact credentials; Discord/Slack webhook URLs are treated as secrets with configured/masked projection and write-only card inputs (#291, #292).
- SVG sanitizer is tag-based and blocks slash-separated handlers, entity-obfuscated URLs and dangerous elements; artifact ids are escaped in dashboard HTML (#293).
- State reads self-heal a missing main file from `.bak`; failed sync writes remove temp files (#294).
- `/forget` only deletes memories resolved from the user's own list and sends the user scope (#295).
- Model rate lookup uses exact/longest key matching (`gpt-4o-mini` no longer gets `gpt-4o` rates) (#296).
- README.ru/zh rewritten to match current commands/config/security; docs-parity checks all three READMEs (#297).
- Settings card exposes webhooks, `security.trustProxy`, `internalBaseURL` and status controls; dead locale keys removed (#298).
- Tests replaced local replicas with real Gateway/forum-mirror/webhook/events paths; forum mirror strips `<think>` blocks (#299).
- Discord webhook sends file attachments; Slack rejects files explicitly (#300).
- Mini App read API is GET-only, dashboard fetches have timeouts, and the external Telegram script is documented (#301).

## 0.4.52

- Fix: `engines.dsh` ? ??? ???? DSH-peer-?? ?????? ????????? 0.3-line (`>=0.2.0 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0`); ??????? `>=0.2.0` ? `^0.2.0-rc.1` ?? ???????? prerelease `0.3.0-rc.1`, ??????? ????????? ?? rc1 ??????????? (#280).
- Add: ???? `test/core-range.test.mjs` ????????? `engines.dsh` ? ?????? DSH-peer ????? `semver.satisfies`.

## 0.4.51

### Fixed
- `resolveInternalBaseUrl` больше не возвращает порт нашей web-инсталляции: порядок — явный `internalBaseURL`, порт из `ctx.webServer`, затем `DSH_PORT`/`PORT`; при отсутствии данных возвращается пустая строка, и вызывающий код не идёт на чужой порт (#276).
- Пример в `/project bind` больше не содержит домашний путь разработчика (#276).
- В `.gitignore` добавлены артефакты агентских сессий (`.commandcode/`, `fork_ctx.txt`, `issues_*.txt`, `r<digit>*.txt`), в `AGENTS.md` зафиксировано место для временных файлов (#277).
- `lib/memory-brain.js`: русские NLU-паттерны помечены как функциональные данные, раздел «Language-neutral functional data» добавлен в `docs/design/DESIGN.md`; тест `test/no-stray-cyrillic.test.mjs` падает на любой новой кириллице в `lib/` (#278).

### Tests
- 594/594; тесты #137 переведены на новый контракт base URL (env вместо встроенного порта).

# Changelog

## 0.4.50

Patch release: CHANGELOG completeness guard and a reliable deploy healthcheck.

### Docs
- **CHANGELOG completeness (#242):** the skipped releases 0.4.8 (PR #108) and 0.3.14 (PR #48) are backfilled from the tag history with explicit notes; an `Unreleased` section now exists for merged-to-main work; the empty duplicate 0.4.45 header is gone; `test/changelog-hygiene.test.mjs` keeps the file complete in CI (no duplicate headers, shipped version documented, backfills in place). The semver-policy part of the issue is closed by the owner's decision: the project stays on the 0.4.x patch line, minor bumps require explicit approval.

### Tooling
- **deploy.sh healthcheck retry (#274):** the single status check 3 s after the restart is replaced by a poll loop (every 2 s, up to 30 s) — the service boots in 8–12 s and four healthy deploys on 2026-11-19 were falsely reported as failures; verified live.

## 0.4.49

Patch release on the 0.4 line: three reliability/quality batches (PR #266, #270, #271, #273) released together after the unapproved minor-line versions were revoked.

### Fixes
- **429 retry_after Honored on the Direct Send Path (#219):**
  - The adapter attaches the structured Telegram response fields (`parameters.retry_after`, status code) to thrown errors — `call()`/`callMultipart()` no longer drop them into a description string.
  - `sendWithRetry` waits `retry_after` (+jitter, capped at 60 s) and retries: a 429 is rejected BEFORE processing, so resending cannot duplicate a message. Previously the direct send path failed fast and doubled requests during throttle windows.
  - The HTML→plain fallback fires only for parse rejections (`can't parse entities` / empty text) where the formatted message was never delivered — a blind plain resend can no longer duplicate a delivered message.
- **Album Ordering and Flush-on-Stop (#228):**
  - A text update no longer overtakes an album buffered in the media-group debounce: `dispatchUpdate` flushes the pending groups of the SAME chat before handling a non-album message (per-chat ordering, other chats unaffected).
  - `stop()` is async and flushes all pending albums before clearing the buffer (the gateway awaits adapter stops BEFORE disposing chats) — a config change or restart delivers in-flight albums instead of dropping them.

### Fixes
- **Group Reply Gate Fails Closed (#212):**
  - A group message that is a REPLY now passes only when it is addressed to OUR bot: `isReplyToBot` requires an exact sender-id match with the resolved `botId` and no longer treats any bot's `is_bot` flag as sufficient.
  - While the bot identity is unknown (`getMe` not resolved), the reply gate stays off (fail closed). Replies to third-party bots can no longer start a turn — no more bot-linking loops and no prompt-injection surface through other bots.
- **Settings Card Accessibility (#238):**
  - Every Field associates its label with the control (`htmlFor`/`id`, id derived from the label text; single labelable controls only) — clicking a label focuses the input, screen readers pair text with fields.
  - Error banners announce via `role=alert`, success banners via `role=status` + `aria-live=polite` (save/update/error-boundary).
  - The Advanced disclosure exposes `aria-expanded` + `aria-controls` and the panel id, so collapsed/expanded state is announced.

### Tooling
- **Preflight Scripts Verify Real Guarantees (#244):**
  - pack-check validates the package CONTENT against an explicit allowlist plus the unconditional npm denylist (AGENTS.md, docs/, test/, scripts/, lockfiles, maps, logs, archives, secret files) — unexpected or forbidden paths FAIL the check, not just oversized files.
  - verify-dsh-load performs a real `apply()` into a Cordis-like mock host (messenger service provided, admin routes registered, notify bridge subscribed, clean dispose) and exits non-zero on any load failure.
  - smoke-http checks the fail-closed auth boundaries the plugin actually serves: the Telegram webhook and /events reject unauthenticated writes, a malformed PUT /config is rejected with 400 and leaves the stored config byte-identical. The aspirational `/plugins/.../client.js` probe is removed (the settings card is delivered by the DSH core slot surface).

### Cleanup (post-merge audit)
- **Dead Exports Removed (#268):** `processDiagramsAndTables` (sync) and `isSensitiveTool` had zero production callers — their coverage lived only in tests. Removed; the mermaid-extraction test now covers the async production path, approval behavior stays covered by the sensitivity/isSafeReadOnlyTool tests.
- **Comments in English (#269):** all Cyrillic comments in lib/ translated; the bilingual memory-command patterns in memory-brain.js are documented functional data (Locked Design Decision in DESIGN.md).

### Docs
- **Documentation Matches the Code (#243):**
  - README describes the actual settings seats (`plugins.row.config` + `plugins.item`, legacy `settings.plugin.item` fallback) and now documents ALL 43 registry commands (including `/app`, `/dashboard`, `/lang`, `/bind`, `/preset`, `/project`, `/memory`, `/forget`, `/outbox`, `/cost`, `/cron`, `/update`, `/pair`, `/mute`, `/unmute`).
  - DESIGN.md no longer lists `/files` and `/get` as REST endpoints (they are Telegram commands); the route/security table now covers the real route set (`/pairing` list, `/messenger` schema, `/webapp` initData gate, `/update`) and drops the stale `/pairing/pending` shape.
  - AGENTS.md references npm commands (repo and CI are npm-based).
  - NEW `test/docs-parity.test.mjs` keeps the docs honest in CI: every registry command must appear in README, the DESIGN endpoint enumeration must not contain Telegram commands, the security table must reference the full real route set.

### Fixes
- **Settings-Card Marker Classes and Locale Strings (#239):**
  - The five rule-less marker classes (`msgw-card/head/title/body/foot`) now have `ensureCss` rules identical to their inline styles — visual output unchanged, classes keep serving as test hooks.
  - The error-boundary Retry button renders through `t('settings.retry')` (existing en+zh key) and "Save failed — {list}" became the `save.failed` locale key (en+zh).
  - The "split into modules" criterion is intentionally not fulfilled: the kernel loads `lib/client.js` via the `window.__ModuleLoader__.load({ id, factory })` contract (single file, no build step). Recorded as a Locked Design Decision in DESIGN.md.

### Packaging
- **`engines.dsh` Declared (#248):** `package.json` now states `engines: { dsh: ">=0.2.0" }`, so the market index can communicate the host requirement (aligns with the supported peer line).

## 0.4.48

### Refactoring
- **Modular Entry Point (#233):**
  - `lib/index.js` is reduced from 805 to 253 lines and now contains only plugin registration and lifecycle. Route handlers moved to `lib/routes.js` (admin endpoints, messenger API, Mini App dashboard, plugin updater), the notify bridge to `lib/notify-bridge.js`, the config projection to `lib/config-projection.js`, the static gateway persist hooks to `lib/persist-hooks.js` and the `messenger_ask` tool to `lib/tools.js`.
  - Public API is unchanged (same exports), behavior is covered by the existing test suite.

### Features
- **Single Command Registry (#235):**
  - `COMMAND_REGISTRY` in `lib/commands.js` is now the single source of truth: the `/help` text and the Telegram autocomplete list (`setMyCommands`) are both derived from it, so a new command can no longer be added in one place and forgotten in the other.
  - Commands that were missing from help and/or autocomplete — `/app`, `/dashboard`, `/lang`, `/home`, `/alert`, `/update`, `/topic` — are now visible to users.
  - A parity test (`test/commands-parity.test.mjs`) enforces registry ↔ help ↔ autocomplete ↔ handler consistency.

### Fixes
- **Discord and Slack Declared Send-Only (#236):**
  - The Discord and Slack adapters are now explicitly send-only transports: they have no inbound path (no interactions endpoint / Slack events API), so interactive features are no longer offered there — `messenger_ask` and approval cards fail fast instead of hanging for the full 5-minute timeout; approvals auto-reject (fail-closed).
  - `/status`, `GET /status` and the Mini App dashboard distinguish send-only adapters from bidirectional ones (`discord (send-only)` instead of an undifferentiated "active" list).
  - README and DESIGN.md now state that Telegram is the only bidirectional transport.

## 0.4.47

### Performance
- **No Synchronous FS on the Hot Path (#225):**
  - cwd resolution (`resolveEffectiveCwd`/`getCwdWarning`) is memoized for 10 s (bounded to 64 entries) — inbound messages no longer run `statSync`/`realpathSync` per message; the fallback warning logs once per cache lifetime instead of every message. Measured on a local FS: 5000 cached resolutions take ~0.7 ms vs ~28 ms uncached (the gap is far larger on network filesystems).
  - Outbox persistence is batched: bursts of enqueues coalesce into one debounced (~250 ms) disk write under the multi-writer lock, with a merge-before-write so a deferred persist can never overwrite a newer on-disk state (`unsavedIds` protects locally added jobs); `flush()` keeps persisting on every dirty pass and `stop()` forces the last window out before exit.

### Fixes
- **Dispose and Route Guards (#230):**
  - the dispose teardown now clears the gateway variable, so `getGw()` no longer hands out a stopped instance after reload/dispose (verified behaviorally: the messenger service reports `gateway not running` after dispose);
  - every HTTP route registration is guarded — a profile without a webServer service loads the plugin with a warning instead of crashing (`registerRoute` helper for all config/webhook/pairing/webapp routes, the messenger API routes and the plugin updater).
- **Dead Code Removed (#234):**
  - the unused `Gateway.collectDynamicSkills` wrapper is removed (the logic lives in forum-mirror/integrations and the method had no callers);
  - the never-filled `collector.parts` is gone — inline plugin image URLs are now extracted from the actual assistant text (`lastText`/`streamText`), wiring the previously dead branch to live data;
  - the dead `ctx.get('messenger-gateway')` fallback in `getGw` is documented as the explicit integration seam and can no longer mask a stopped gateway after dispose.

## 0.4.46


### Fixes
- **Mute Stops All Delivery (#231):**
  - `/mute` now gates every outbound path through `messengerSend` (notify bridge, messenger tool, HTTP sends, cron prompts) and the forum mirror — delivery to a muted chat returns `{ok, muted}` instead of being silently ignored; the interactive turn conversation is unaffected.
  - The Mini App dashboard shows REAL outbox counters (`status().pendingCount`/`dlqCount` — the old property reads were always 0) and surfaces the DLQ count next to the queue.
- **Schema-Driven Config Projection (#232):**
  - `publicConfig` now derives the client projection from the resolved config itself: every schema field is visible, secrets become `<field>Configured` flags (explicit `SECRET_FIELDS` list, proxy keeps its mask), and derived runtime values (homes, proxy status, effective cwd, internalBaseURL) are appended on top. A parity test asserts every resolved schema leaf is covered.
  - Previously invisible settings are now projected: `defaultLocale`, `memory`, `webhooks`, `allowlistMode`, `webAppEnabled`, `costFooter`, `budgetAlertThresholdUsd`, `alerts`, and more.
  - The dead nested `telegram.forumMirror` schema section is removed; the flat `forumMirrorEnabled`/`forumMirrorChatId` fields (what the code actually reads) remain.
- **Settings Card Parity (#237):**
  - The webhook secret badge and placeholder copy `webhookSecretConfigured`/`botTokenConfigured` from the server projection — no more permanent "Secret required" in webhook mode when the secret is set.
  - Dead form fields that do not exist in the schema are removed (Discord channel list, Slack default channel) — input no longer goes nowhere.
  - The advanced section now surfaces settings that had no UI: allowlist mode, bot language, approval sensitivity, streaming (+ edit interval, album debounce), Mini App on/off and URL, cost footer, budget alert threshold, forum mirror, and memory-brain injection.
  - The card persists the new `defaultLocale` and `memory` sections; `memory.token` (secret) merges safely server-side and `telegram.proxyUrl`/`memory.token` are added to the secret-guard.

## 0.4.45

### Reliability
- **Idempotent Settings Lifecycle (#223):**
  - settings-bridge bus subscriptions (loader/volatile-update, internal/update, app-boot/config-reload) register inside a `ctx.effect`, so a disposed plugin instance never keeps stale listeners; repeated mounts of the settings service no longer duplicate subscriptions.
- **Granular Config Sync (#224):**
  - a settings change that does not touch the transport-critical slice (tokens, proxy, apiRoot, poll/webhook transport, adapter enablement, session scope) is applied LIVE on the running gateway: active dialogs, streaming replies, pending asks and the Telegram polling offset survive; gateway recreation is serialized (single-flight) so concurrent sync events can no longer race stop()/start() cycles.
- **Durable State Persistence (#227):**
  - every state file write is fsynced before the rename and the directory is fsynced after; the previous good version is kept as `.bak`; all stores carry a `schemaVersion` envelope with migrations from legacy files; a corrupted state file is preserved as `.corrupt-<ts>`, recovered from `.bak` when possible, and NEVER silently replaced by empty state — pairing fails closed with an explicit error.
  - Fixed a latent bug: the topic-workspace store called an unimported `writeJsonAtomicSync` (ReferenceError swallowed by its save guard), so topic workspace bindings were never persisted.

### Fixes
- Sync now applies non-transport changes (tts, agent model/cwd, homes, allowlist, quick actions, security) without dropping the live Telegram session (#224).


## 0.4.44

### Reliability
- **Settings Write Mutex (#221):**
  - All settings writers (PUT /config, persist hooks for allowlist/home/homes/model/voice summary/quick actions) serialize through a single `writeExclusive` mutex and each re-reads the current config at execution time — concurrent chat commands and card saves no longer lose updates.
- **Telegram Message Chunking by Source (#229):**
  - `/get`-style replies and turn answers now split the RAW markdown into chunks whose FORMATTED HTML stays within the Telegram limit — an HTML tag can no longer be cut at a chunk boundary; fenced blocks are never split across messages.

### Fixes
- **Runtime Toggles Persist (#222):**
  - `/voice summary on|off` and `/keyboard on|off` now persist through the settings writer hooks, so they survive config syncs and `/config` reports the live state.
- **HTML Fallback Chunk Alignment:**
  - The plain-text fallback on HTML parse errors now uses the same source chunking, eliminating the HTML/plain chunk misalignment.

### Documentation
- DESIGN.md locked decisions and README notes updated.

## 0.4.43

### Reliability
- **Outbox Multi-Writer Safety (#218):**
  - All outbox mutations (enqueue, flush, retryDlq, clearDlq) take an exclusive lock file scoped to the queue path (stale locks stolen after 30s) and reload the on-disk state inside it. Two gateway processes sharing a home no longer play last-write-wins — no job loss, no duplicates.
- **DLQ Alert Bypass & Rate Limit (#226):**
  - DLQ alerts are sent directly via the adapter (bypassing the outbox they report on — the previous path re-enqueued the alert into the same failing queue) and are rate-limited to one alert per chat per 60 seconds.
- **Guarantee Scope Documented (#217):**
  - README and DESIGN.md now state explicitly: the outbox retry guarantee covers alerts, cron and autonomous messages; turn replies are streamed directly by design.

### Documentation
- DESIGN.md locked decisions and README reliability notes updated.

## 0.4.42

### Reliability
- **Edit Scheduler Cancel (#216):**
  - `createEditScheduler` gained `cancel()`: pending edits are dropped and the timer stopped. All exit paths of a turn (abort branch, error catch, finally) cancel the scheduler before finalize, so a stale stream edit can no longer overwrite the delivered message.
- **Timer/Listener Leak Fixed (#220):**
  - `whenIdleWithTimeout` now cleans up unconditionally: `clearTimeout` and abort-listener removal run on every resolution path (idle win, timeout, abort) — long-lived chats no longer accumulate timers and listeners.
- **/fork Full Teardown (#214):**
  - Before replacing the chat, `/fork` disposes the old chat agent and clears `sessionToChat`/`sessionToThread`/`threadToSession`/`pending` mappings, so ask/approvals from the old session no longer route into the new chat and the old agent stops consuming events.

### Documentation
- DESIGN.md locked decisions extended (scheduler cancel, timer cleanup, /fork teardown).

## 0.4.41

### Reliability & Concurrency
- **Per-Turn Ownership Token (#211):**
  - Each dispatched turn stores its own AbortController as `chat.turnOwner`; the turn's finally block clears `turnActive`/`abort`/`pending` only if ownership still belongs to it. A stale turn finishing late can no longer strip the newer turn's abort/state or orphan its pending collector.
- **/stop Keeps the Busy Chain (#213):**
  - `/stop` no longer replaces `chat.busy` with a resolved promise (`releaseChatTurn` removed). The aborted run stays in the busy chain, so the next message starts only after the interrupted turn has fully drained — no second parallel `runTurn` over the same session with mixed answers.
- **Single-Flight Chat Creation (#215):**
  - `getOrCreateChat` coalesces concurrent callers per session key through an in-flight promise map. Webhook updates and media-group flushes hitting a new chat simultaneously create exactly one session; the losing agent is never created and never leaked.

### Documentation
- DESIGN.md locked decisions extended with the turn-ownership contract.

## 0.4.40

### Reliability & Hardening
- **Update Deduplication & Offset Persistence (#208):**
  - `update_id` deduplication moved into `dispatchUpdate` — shared by polling and webhook transports, so repeated deliveries never execute commands twice.
  - The poll offset is persisted to `DSH_HOME/storages/telegram-offset.json` and survives restarts (no replay of the last batch).
- **File & Document Layer Hardening (#209):**
  - `/get` reads through a file descriptor opened after the boundary check — a symlink swap between check and read can no longer redirect the read.
  - Pending interactive asks are bounded (200 concurrent) and the ask timeout is clamped to 10 minutes.
  - The PDF stream parser uses a linear `indexOf` scan without lazy quantifiers (no catastrophic backtracking on crafted files).
- **Dashboard SVG Sanitizer (#210):**
  - Everything entering the artifact store passes `sanitizeSvgMarkup`: script blocks, `on*` event handlers and `javascript:` URLs are stripped, so the dashboard innerHTML path cannot become a stored-XSS sink.
  - Dashboard metadata rendering uses `textContent` for dynamic values.

### Documentation
- DESIGN.md locked decisions and README security notes updated.

## 0.4.39

### Security & Hardening
- **apiRoot Transport & Log Redaction (#205):**
  - Plain `http` apiRoot is only accepted for loopback hosts (a local Bot API server); remote plain-text endpoints are rejected because the bot token travels in the URL path.
  - The webhook URL is logged without its secret token path (`origin/***`).
- **Route Switches & Auth (#206):**
  - GET `/messenger` (API schema) and GET/HEAD `/update` now require the same trusted-caller gate as other admin reads.
  - `webhooks.enabled: false` removes the messenger write routes entirely (404) instead of leaving them trusted-accessible.
  - `replyMarkup` passed to `/messenger/send` is schema-validated (button text/action/size limits) so phishing-shaped inline keyboards are rejected before delivery.
- **webAppEnabled Takes the Surface Down (#207):**
  - `telegram.webAppEnabled: false` now answers 404 for the dashboard and every `/webapp/api/*` endpoint, clears the adapter-derived webAppUrl and stops the menu button from being set.

### Documentation
- README and DESIGN.md document the apiRoot policy, route switches, replyMarkup validation and webAppEnabled semantics.

## 0.4.38

### Security & Hardening
- **Mini App initData Hardening (#202):**
  - `auth_date` is now required — initData without it is rejected instead of living forever.
  - Default acceptance window reduced from 24h to 1h.
  - `query_id` is one-time: a replayed initData string is rejected (`replayed_query_id`), with automatic GC of expired ids.
  - `initData` in the URL query string is no longer accepted (leaks into history/Referer/access logs); the Mini App must send it via the `Authorization: tma` header.
- **HITL Approvals Fail-Closed and Allowlist-Based (#203):**
  - Policy inverted: in `mutations` sensitivity every tool requires confirmation unless it is recognizably read-only (read/list/get/view/show/describe prefixes without write/exec/send hints). Network, send and MCP tools (`web_search`, `http_request`, `send_email`, `mcp__*`) now prompt.
  - A chat without a target now fails closed (rejects the action) instead of silently executing.
- **State File Permissions (#204):**
  - All state files (pairing store, outbox queue, voice prefs, chat locales, workspaces) are created with mode `0600` inside `0700` directories, so message texts and approved user ids are no longer world-readable.

### Documentation
- DESIGN.md locked decisions and README security notes updated.

## 0.4.37

### Documentation
- README configuration notes gained the 0.4.36 hardening bullets: proxyUrl secret masking (keep-on-empty), archive extraction caps (per-entry and per-archive, actual bytes) and chat-scoped Mini App artifacts. No functional changes.

## 0.4.36

### Security & Hardening
- **Archive Bomb Protection (#199):**
  - Every ZIP entry inflate is capped with `maxOutputLength` and the archive carries an overall extraction budget counted against ACTUAL inflated bytes — the declared `uncompressedSize` in a ZIP header is attacker-controlled and no longer trusted. A lying header cannot balloon the heap (OOM) anymore.
  - DOCX text extraction caps `word/document.xml` inflation at 16 MB.
- **Proxy Credentials Masked (#200):**
  - `telegram.proxyUrl` is now a `role('secret')` field: GET `/config` returns `proxyUrlConfigured` plus a masked value (`scheme://user:***@host:port`) instead of raw credentials, so passwords never reach the DOM, screenshots or reports.
  - PUT `/config` treats an empty value or an echoed mask as "keep the configured proxy" (same semantics as `botToken`).
- **Mini App Artifact Isolation (#201):**
  - `/api/artifacts` and `/api/artifact` are chat-scoped: a Telegram user sees only artifacts produced in their own private chat; the full store is visible to allowlisted admins.
  - Mini App authentication now delegates the allowlist check to `gw.isUserAllowed`, honoring `allowlistMode` — in the default closed mode an empty allowlist closes the artifacts API completely.

### Documentation
- DESIGN.md locked decisions extended; README.md documents proxy masking, archive caps and artifact isolation.

## 0.4.35

### Security & Hardening
- **Allowlist Closed by Default (#196, BREAKING):**
  - `telegram.allowlistMode` now defaults to `closed` (fail-closed): a fresh install with an empty `allowedUserIds` refuses every user instead of handing full agent control to anyone. Unknown users are onboarded via the pairing flow (`/start` → approve in the settings card).
  - `open` remains an explicit opt-in for public assistant bots; a startup warning still logs the exposure, and `/status` now reports `allowlistMode` + `allowlistCount`.
  - Missing `allowlistMode` falls back to `closed` in both `Gateway.isUserAllowed` and the Telegram adapter.
- **DNS Rebinding Defense (#198):**
  - Loopback-trusted HTTP requests now require pinned `localhost` / `127.0.0.1` / `[::1]` Host names; a rebound domain (resolving to `127.0.0.1`) with attacker-matched Host/Origin is rejected. `x-forwarded-host` is never trusted.
  - `isAuthorizedMessengerRequest` gains origin validation for loopback remotes (previously none).
  - New setting `security.trustProxy` (default `false`): explicit opt-in for trusted local reverse proxies, threaded through all admin, messenger, and Mini App routes.
- **File Command Authorization (#197):**
  - `/files` and `/get` now require `isUserAllowed` (previously any group member could read `agent.cwd`).
  - Hidden (dot) files are never served: `/get .env`, `/files .git/config` and similar paths are rejected; listings already skipped them.

### Documentation
- README (EN/RU/ZH) and DESIGN.md document the closed default, pairing bootstrap, hidden-file policy, Host pinning and `security.trustProxy`.

## 0.4.34

### Test Foundation & QA (#240, #245)
- **Tests Execute Real Production Code (test/**, #240):**
  - Removed test-local copies of production logic (approval gate with an outdated three-button contract, `releaseChatTurn`, photo-only predicate); suites now drive the real `answerApproval` (four-button fail-closed contract), `Gateway.handleMessage` photo-only gate and `releaseChatTurn` from `lib/gateway-commands.js`.
  - Replaced source-text regex scans with behavioral coverage: real `runGatewayTurn` integration with a scripted fake agent (relay, answer delivery, abort cleanup, document injection), real `Gateway.handleHostEvent` collector flow, real `reapIdle` map cleanup and real browser-bundle execution (`lib/client.js`) through a minimal React replacement: seat registration order, snapshot status gating, save error collection, view branches, polling fetch signals.
  - Added Windows-portable filename handling in the file-manager escaping test (POSIX-only dangerous-name flow plus a pure `escapeHtml` test), making the suite green on Windows and Linux.
- **Worktree Hygiene (#245):**
  - Removed completed worktree leftovers under `.worktrees/` (branches verified merged into `main`, issues closed, no open PRs) and deleted their merged local/remote branches.

### CI & Tooling (#241)
- **Gitea Actions CI Quality Gate (.gitea/workflows/ci.yml):**
  - New pipeline on push/PR: dependency audit, ESLint, `tsc --checkJs`, unit tests with coverage report (artifact upload), and pack composition check.
- **ESLint + TypeScript Checks (eslint.config.js, tsconfig.json, package.json):**
  - Added devDependencies (`eslint`, `typescript`, `globals`, `@types/node`) and scripts `lint`, `typecheck`, `test:coverage`.
  - Rules: `no-undef`, `no-unused-vars` (strict in `lib/`, warn-level in tests), no raw `rgba()`/hex colors in the settings card, banned `alpha.2` identifiers (`settingsNamespace`, `installSettingsSection`, `deepEqualJson`, `@deepseek-ai/dsh-settings` import).
  - `tsc --noEmit` over `lib/` and `scripts/` (ES2024); the browser bundle `lib/client.js` is verified by runtime render tests and is typed with the client refactor (#239).
- **Dead Code Cleaned (lib/, #234 partial):**
  - Removed unused imports and declarations surfaced by the linter (`parseDocument`, `IMAGE_EXT_TO_MIME`, `VIDEO_EXT_TO_MIME`, `basename`, `classifyDocument`, `TEXT_INJECT_EXTS`, `escapeHtml`, `storeModelSelection`, `stripReasoningPreamble`, `processDiagramsAndTables`, `parseReasoningStream`, `normalize`, `useActiveLocale`, `turnStarts`, unused `webAppUrl` destructure and others).
- **Latent Crash Fix (lib/gateway-turn.js):**
  - `const answer` reassigned by the cost footer path (`answer += footer`) would have thrown `TypeError: Assignment to constant variable` whenever `telegram.costFooter` was enabled; the binding is now `let`.

## 0.4.33

### Bug Fixes & Reliability
- **Gateway Constructor `recentSessions` Initialization (lib/gateway.js, #19):**
  - Initialized `this.recentSessions = new Map()` in `Gateway` constructor and added `this.recentSessions.clear()` in `Gateway.prototype.stop()`.
  - Fixes `TypeError: Cannot read properties of undefined (reading 'set')` when executing `/sessions`.
- **Session Resume Delegation via `agents.resume` (lib/gateway.js, #20):**
  - Updated `Gateway.prototype.createChat` to call `agents.resume` instead of `agents.create` when resuming existing sessions (`existingSessionId`).
  - Fixes `Error: session "msgw-..." already exists` on `/resume <id|index>` and skips workspace registration and auto-rename on resume path.
- **Session Auto-Title Derivation & Boilerplate Sanitization (lib/gateway-turn.js, lib/gateway-commands.js, #21):**
  - Placed user prompt at the beginning of turn content parts, followed by `[MESSENGER_RELAY_INSTRUCTION]`, so DSH auto-titling derives from the user's actual request rather than fixed channel boilerplate.
  - Sanitized `/sessions` view to filter out legacy boilerplate titles starting with `Channel: Messenger` or `[Channel: Messenger`, falling back to session IDs.
- **Textual Model Catalog Listing via `/model list` (lib/gateway-commands.js, #22):**
  - Added dedicated `/model list` (and `/model ls`, `/model all`) handler outputting a clean textual listing of providers and models with current model marked `✅` and runnable `<code>/model <provider> <model></code>` lines for tap-to-copy.
- **Single-Writer Pattern for Model Selection Persistence (lib/gateway-commands.js, lib/gateway-callbacks.js, #23):**
  - Consolidated `/model <provider> <model>` command and inline keyboard selection to use a single-writer strategy: `agentDefaultModel.saveSelection()` is primary, and `hooks.persistAgentModel()` serves as fallback only when `agentDefaultModel` is unavailable.
  - Fixes `Error: HMR transactions cannot be nested` caused by dual sequential profile writes on consecutive switches.

### Security & Hardening
- **Comprehensive HTML Entity Escaping in Commands and File Manager (lib/file-manager.js, lib/gateway-callbacks.js, lib/gateway-commands.js):**
  - Escaped all dynamic user inputs, file paths, model names, cron/reminder texts, and topic names when rendering Telegram HTML formatting, preventing Telegram HTML entity parse errors (`400 Bad Request: can't parse entities`) and markup injection.

## 0.4.32

### Features & Usability
- **Native Approval & Terminal Outcome Telegram Notifications without External Hooks (lib/index.js, docs/migration-external-hooks.md, test/notify-bridge-extended.test.mjs, #187):**
  - Enhanced `telegram.notifyBridge` to handle action approval requests (`approval/asked`, `approval/request`) and all terminal outcomes (`completed`, `error`, `blocked`, `max-tokens`) natively without relying on external hook scripts or deprecated settings files.
  - Implemented replay prevention guard to eliminate duplicate notifications during projection replay.
  - Ensured non-blocking asynchronous dispatch so agent turns are never delayed or stalled.
  - Maintained complete isolation for messenger sessions (`excludeSessionPrefixes: ['msgw-']`) and respected Telegram home mute states.
  - Added comprehensive test suite in `test/notify-bridge-extended.test.mjs` (7 tests).
  - Added migration and duplicate-avoidance guide in `docs/migration-external-hooks.md`.

### Security & Hardening
- **Transitive Dependency Audit Fixes (zod & fast-uri) (package.json, package-lock.json, #186):**
  - Added npm overrides for `zod: ^4.6.6` and `fast-uri: ^3.1.9`, resolving GHSA-mrhx-c7xc-m3w5 (memory exhaustion) and GHSA-w74x-v6f9-j3xg (scheme spoofing).
  - `npm audit --omit=dev` reports 0 vulnerabilities with 0 runtime dependencies and all 9 peerDependencies intact.
- **Path Resolution & Dead Export Clean-up (lib/file-manager.js, lib/http.js, lib/models.js, lib/stream.js, lib/workspace.js, #185):**
  - Unified path containment check to use `resolveInside` in `file-manager.js` (`listFiles`, `getFileForDownload`).
  - Wired `isPrivateAddress` into `isTrustedSettingsRequest` for explicit LAN rejection and removed unused alias `isLoopbackOrLan`.
  - Wired `clearModelCatalogCache` to `Gateway.prototype.stop`.
  - Wired `formatReasoningFinal` into `gateway-turn.js` final answer assembly, unifying thought block markup formatting.
  - Removed unused dead function `resolveTopicWorkspacesStoragePath`.
- **Preflight Clean-up & Empty Catch Elimination (lib/*.js):**
  - Replaced all empty `catch` blocks across the codebase with debug logging or explicit void handlers.
  - `preflight.sh` returns `FAIL=0` with clean package composition.

### Build & Maintenance
- **Pack Integrity & Tarball Artifact Elimination (scripts/pack-check.mjs, package.json, test/pack-check.test.mjs, docs/deployment.md, #184):**
  - Removed legacy `.tgz` release archives from repository root.
  - Added `scripts/pack-check.mjs` and `npm run pack:check` script (enforcing clean root checkout and file size limit ≤ 262,144 bytes).
  - Added test suite in `test/pack-check.test.mjs` (2 tests).
  - Documented packaging guidelines in `docs/deployment.md`.

## 0.4.31

### Security & Hardening
- **Fail-Closed Allowlist Mode & Startup Warning (lib/config.js, lib/adapters/telegram.js, lib/gateway.js, test/allowlist-mode.test.mjs, #182, GitHub #17):**
  - Added `telegram.allowlistMode` setting with `'open'` (default) and `'closed'` modes.
  - In `'closed'` mode, an empty allowlist admits nobody (fail-closed), routing all messages from unapproved senders to pairing/rejection.
  - Added startup logger warning when `allowlistMode` is `'open'` and `allowedUserIds` is empty, alerting administrators to the open access configuration.
  - Unit tests in `test/allowlist-mode.test.mjs` (6 tests).

### Features & Usability
- **Conversation Switching from Chat via `/sessions` and `/resume` (lib/gateway-commands.js, lib/commands.js, lib/config.js, lib/gateway.js, test/sessions-resume.test.mjs, #182, GitHub #18):**
  - Added `/sessions` command: queries recent messenger conversations (`msgw-*`, unarchived) via host `sessionQuery`, formats a numbered list with titles and workspace directories, and remembers indices for the chat.
  - Added `/resume <n|id>` command: safely transitions chat onto an existing conversation, reattaching sessions via `createChat(key, input, targetSessionId)` while keeping session/thread mappings consistent.
  - Refuses session switching while a turn is actively running (`turnActive`).
  - Added `agent.sessionList: boolean` configuration flag (default `true`).
  - Registered `/sessions` and `/resume` in `DEFAULT_TELEGRAM_COMMANDS` and `/help`.
  - Unit tests in `test/sessions-resume.test.mjs` (6 tests).

## 0.4.30

### Bug Fixes
- **Stop Gateway on Plugin Dispose & Cancel In-Flight Long Poll (lib/index.js, lib/adapters/telegram.js, #180, GitHub #14):**
  - Registered gateway teardown as an effect (`ctx.effect(() => () => { ... })`) because Cordis does not deliver a `dispose` event to `ctx.on('dispose')`.
  - Added `pollAbort` (`AbortController`) to `TelegramAdapter` to immediately abort in-flight `getUpdates` requests during reload, preventing leaked long polls and conflicting update consumers.
- **Detach Session Mappings Before Disposing Old Chat on `/new` (lib/gateway-commands.js, #180, GitHub #15):**
  - Cleared all four session mappings (`chats`, `sessionToChat`, `sessionToThread`, `threadToSession`) before disposing the old chat.
  - Deferred `chat.dispose()` out of band via `setImmediate` to prevent turn drain races where closing events were appended outside an active SessionStore.

### Features & Usability
- **Name Sessions After Originating Chat (lib/labels.js, lib/gateway.js, lib/adapters/telegram.js, lib/config.js, test/labels.test.mjs, #180, GitHub #16):**
  - Added pure `chatLabel` utility (`lib/labels.js`) creating readable titles like `TG · @username` for direct messages or `TG · Group › topic N` for forum topics.
  - Added `agent.sessionTitleFromChat: boolean` config option (default `false`) to rename new sessions via `sessionTitle.rename`.
  - Added unit test suite `test/labels.test.mjs` (5 tests).

## 0.4.29

### Bug Fixes
- **Resolve WebApp URL in Gateway Sessions & Commands (lib/gateway.js, lib/gateway-turn.js, lib/gateway-commands.js, #178, GitHub #13):**
  - Implemented missing Gateway.prototype.resolveWebAppUrl() method in lib/gateway.js, preventing TypeError: gw.resolveWebAppUrl is not a function during turn reply processing.
  - Added optional chaining safeguards gw.resolveWebAppUrl?.() in 
unGatewayTurn and handleGatewayCommand.
  - Added unit test covering 
esolveWebAppUrl() resolution and derivation in 	est/webapp.test.mjs.


## 0.4.28

### Features & Usability
- **Telegram Mini App (TMA) Dashboard for Artifacts, Kanban & Gateway Status (lib/webapp.js, lib/adapters/telegram.js, lib/artifacts.js, lib/gateway-commands.js, lib/config.js, #150):**
  - Lightweight mobile web UI mounted under /dsh-messenger-gateway/webapp styled with native Telegram CSS theme variables (--tg-theme-*).
  - Cryptographic HMAC-SHA256 validation of window.Telegram.WebApp.initData with secret key derived from bot token (WebAppData), freshness checking of uth_date, and user access verification (
alidateTelegramWebAppData).
  - In-memory ring buffer store createArtifactStore capturing generated Mermaid diagrams, charts, and tables with deep-linking #artifact=<id> support.
  - Fullscreen artifact viewer with zoomable/pannable SVG rendering, syntax-highlighted code inspection, and one-tap copy button.
  - Live host health and adapter status dashboard: uptime, message counters, active chats, and Outbox DLQ monitoring with quick retry action.
  - Integration into Telegram Bot UX: persistent menu button [📊 Dashboard] via Bot API setChatMenuButton, quick actions keyboard expansion, and /app chat command.
  - Unit tests in 	est/webapp.test.mjs (8 tests).
- **Design Contract Alignment (docs/design/DESIGN.md, #150):**
  - Locked design contract for Mini App authentication and artifact routing.


## 0.4.27

### Reliability & Cost Tracking
- **Outbound Transactional Queue (Outbox DLQ) with Offline Recovery & Backoff (lib/outbox.js, lib/gateway.js, lib/gateway-commands.js, lib/commands.js, #155):**
  - Zero-dependency transactional queue (outbox-queue.json) persisting outbound messenger operations to disk before delivery.
  - Automatic offline buffering, retry scheduling with exponential backoff and jitter (computeOutboxBackoffMs), and Telegram 
etry_after header adherence.
  - Fail-closed terminal error detection (isTerminalSendError) diverting non-retryable failures directly to Dead Letter Queue (DLQ).
  - Admin notifications to pairing chat on DLQ overflows.
  - Operational /outbox command (/outbox, /outbox retry, /outbox clear) for inspection and manual recovery.
  - Comprehensive unit test coverage in 	est/outbox.test.mjs (8 tests).
- **Token Usage & Cost Tracker in Messenger Sessions (lib/cost-tracker.js, lib/gateway-turn.js, lib/gateway-commands.js, lib/config.js, lib/commands.js, #156):**
  - Extracted usage metrics (prompt, completion, reasoning, cached tokens) and turn duration from assistant stream events.
  - Multi-tier session projection reading (session.projection('costByModel')) with fallback to local turn accumulation and latest turn metrics.
  - Accurate pricing calculations (DEFAULT_MODEL_RATES, DeepSeek official token rates).
  - Configurable compact cost footer (	elegram.costFooter: true) appending ⏱ 2.4s · 🧠 1.2k · 💬 450 · .0024 to turn replies.
  - Configurable budget alert threshold (	elegram.budgetAlertThresholdUsd), emitting warning alerts when spending thresholds are reached.
  - Interactive /cost command with detailed breakdown of prompt, completion, cached tokens, and estimated cost in USD.
  - Comprehensive unit test coverage in 	est/cost-tracker.test.mjs (8 tests).
- **Design Contract Alignment (docs/design/DESIGN.md, #155, #156):**
  - Locked design contracts for outbox recovery mechanisms, DLQ storage schemas, and token metering footers.


## 0.4.26

### Features & Usability
- **Topic-Based Autonomous Workspaces & Isolated Git Worktrees (`lib/workspace.js`, `lib/gateway-commands.js`, `lib/gateway.js`, #151):**
  - Persistent workspace binding store `createTopicWorkspaceStore` (`~/.dsh/storages/topic-workspaces.json`) binding forum topics to isolated directory paths and persona roles.
  - Interactive `/project` command: `/project bind <path> [role]`, `/project unbind`, `/project list`, `/project` (status).
  - Git repository and worktree inspection (`inspectGitWorkspace`), detecting branches, clean/dirty worktrees, and detached states.
  - Per-topic working directory resolution (`resolveEffectiveCwdFor(chatId, threadId)`) dynamically applied to `/cwd`, `/files`, `/get` and turn execution.
  - Automatic session registration in `ctx.workspaceRegistry` and fallback to `~/.dsh/storages/workspace.json`.
  - Unit tests in `test/topic-workspaces.test.mjs` (3 tests).
- **Persistent User Profiles & Memory via `dsh-memory-brain` (`lib/memory-brain.js`, `lib/gateway-turn.js`, `lib/gateway-commands.js`, `lib/config.js`, #152):**
  - Dependency-free client for companion memory service `dsh-memory-brain` using JSON-RPC `/mcp` and REST API.
  - Strict user-level scope isolation (`scope: "user:<userId>"`), preventing cross-user context leakage in shared chats and forum topics.
  - Automatic memory injection (`autoInject`): retrieves relevant user preferences and injects `[User Memory Profile (userId: ...)]` into agent turn context.
  - Chat commands `/memory` (list active memories, `/memory add <fact>`) and `/forget <id|all>` (supports prefix IDs or full cleanup).
  - Background conversational preference recording (`recordTurnMemory`): captures explicit statements of preferences, names, and guidelines upon turn completion.
  - Fail-open resilience: graceful degradation when `dsh-memory-brain` is unavailable or restarted.
  - Unit tests in `test/memory-brain.test.mjs` (6 tests).
- **Design Contract Alignment (`docs/design/DESIGN.md`, #151, #152):**
  - Updated Section 10 with topic workspace storage specifications and memory scoping invariants.

## 0.4.25

### Features & Usability
- **Batch Media Ingestion & Media Group Debouncing (`lib/adapters/telegram.js`, `lib/config.js`, #154):**
  - Grouped inbound Telegram messages sharing identical `media_group_id` into a sliding debounce window (`mediaGroupDebounceMs`, default: `650ms`).
  - Aggregated all photos, videos, and documents from a single album into a single unified agent turn with multiple image attachments.
  - Combined captions and text from album items, preventing fragmented turns and duplicate "photo received" prompts.
  - Safe best-effort timer cleanup on adapter `stop()`.
- **Zero-Dependency Safe Zip Archive Ingestion (`lib/documents.js`, `lib/adapters/telegram-inbound.js`, #154):**
  - Integrated zero-dependency Central Directory and local file header parser using standard library `node:zlib`.
  - Strict path traversal protection (`isSafeZipPath`) against Zip Slip vulnerabilities (blocking `..`, leading slashes, and Windows drive roots).
  - Enforced security limits: max 100 entries, 10MB total uncompressed extraction limit (zip bomb guard), and 512KB single file limit.
  - Automatically filtered out non-code binaries, lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`), and build directories (`node_modules`, `.git`, `dist`, `.turbo`, `build`, `vendor`).
  - Generated structured ASCII file tree summaries and injected extracted source code directly into conversation context.
  - Unit tests added in `test/batch-media-zip.test.mjs` (6 tests).
- **Mermaid & Charts Visualizer with Companion Photo Previews (`lib/artifacts.js`, `lib/gateway-turn.js`, #153):**
  - Diagram type detection (`detectDiagramType`) for Mermaid diagrams (`pie`, `xychart`, `sequence`, `flowchart`, `code`).
  - Dedicated vector SVG card generators using modern dark palette: `renderPieChartSvg` (donut slices with percentages & legend), `renderXyChartSvg` (axes, gridlines, bars, line charts).
  - In-memory SHA-256 hash caching (`getCachedDiagram` / `setCachedDiagram`) avoiding redundant re-renders.
  - Asynchronous SVG-to-PNG conversion via local `ffmpeg` (`convertSvgToPng`).
  - Companion visual preview cards dispatched as Telegram photos (`kind: photo`, `mime: image/png`), ensuring crisp mobile readability with inline references to the original code.
  - Graceful fallback: defaults to `.svg` document attachment or styled code card on conversion error.
  - Unit tests added in `test/artifacts.test.mjs` (10 tests).
- **Design Contract Alignment (`docs/design/DESIGN.md`, #154, #153):**
  - Updated Section 10 (Locked Design Decisions) with batch media debouncing, safe zip ingestion, and visualizer invariants.

## 0.4.24

### Features & Usability
- **Live Reasoning Streaming & Collapsible Thought Blocks (`lib/stream.js`, `lib/telegram-format.js`, `lib/gateway.js`, `lib/gateway-turn.js`, #149):**
  - Integrated live streaming extraction for reasoning and `<thought>` blocks during LLM responses.
  - Streaming previews display intermediate reasoning progress (`💭 Thinking... (Xs)
> latest snippet`) and auto-switch to output when final response tokens start arriving.
  - Completed reasoning blocks are wrapped into native Telegram expandable blockquotes (`<blockquote expandable>💭 Thought (Xs)
...</blockquote>`), keeping chats clean and readable on mobile and desktop clients while preserving the full thought process.
  - Added user settings `showReasoning` (`boolean`, default: `true`) and `thoughtCollapse` (`boolean`, default: `true`).
  - Unit tests added in `test/stream-reasoning.test.mjs` (11 tests).
- **Interactive Action Approval Cards with Inline Diff & Buttons (`lib/gateway-turn.js`, `lib/config.js`, `lib/client.js`, `lib/locales/`, #148):**
  - Structured formatting for action approval cards (`formatApprovalCard`) when the model requests execution of sensitive tools.
  - Syntax-highlighted code blocks for command execution (`<pre><code class="language-bash">...</code></pre>`).
  - Unified diff view (`<pre><code class="language-diff">...</code></pre>`) with green/red additions/deletions highlighting for file modifications (`edit_file`, `write_file`).
  - 4 interactive action buttons: `[✅ Approve]`, `[❌ Reject]`, `[✏️ Steer / Amend]`, `[⚡ Trust Session]`.
  - Added configurable sensitivity `approvalsSensitivity`: `all` (prompts for every tool), `mutations` (default; prompts only for commands, file edits, git, deploy, and mutations while letting read-only tools run smoothly), and `disabled`.
  - Added fail-closed timeout protection `approvalsTimeoutMs` (default 5 minutes), auto-rejecting pending actions if unanswered.
  - Unit tests added in `test/action-approvals.test.mjs` (8 tests).
- **Design Contract Alignment (`docs/design/DESIGN.md`, #148):**
  - Updated Section 10 (Locked Design Decisions) with HITL action approval UX, sensitivity tiers, and fail-closed timeout invariants.

## 0.4.23

### Bug Fixes & Usability
- **Runtime Commands AbortSignal on Idle Chat (`lib/gateway.js`, #167, Refs GH #11):**
  - Resolved `TypeError: Cannot read properties of undefined (reading aborted)` when running DSH runtime commands (`/compact`, `/goal`, plugin commands) between agent turns.
  - Initialized a scoped `AbortController` and passed `cmdAbort.signal` to `commandsService.execute(agent, cleanBody, attachments, cmdAbort.signal)` when `chat.abort` is undefined on idle chats.
  - Linked `chat.abort = cmdAbort` during execution so that `/stop` or turn cancellation can abort active commands.
  - Cleaned up `chat.abort` back to `undefined` in `finally` block to maintain idle chat invariants.
- **Design Contract Alignment (`docs/design/DESIGN.md`, #167):**
  - Updated Section 10 (Locked Design Decisions) with architecture guarantees for runtime command `AbortSignal` propagation.

## 0.4.22

### Bug Fixes & Usability
- **Skill Gesture Hyphen Restoration (`lib/forum-mirror.js`, `lib/gateway.js`, #164, Refs GH #9):**
  - Maintained dynamic mapping from Telegram-sanitized underscore command names back to original hyphenated skill names (`gw.skillNameMap`).
  - Added `restoreSkillGesture(gw, body)` to restore hyphenated skill gesture tokens (e.g. `/code_review` -> `/code-review`), enabling DSH's `@deepseek-ai/dsh-tool-skill` `SKILL_GESTURE` scanner to recognize and load skills tapped from Telegram's command menu.
  - Preserved literal underscore skill names if explicitly registered in the raw skill registry.
  - Stripped optional `@BotName` group mentions before matching.
- **DSH Runtime Command Direct Execution (`lib/gateway.js`, #165, Refs GH #10):**
  - Integrated direct execution of DSH runtime commands (`/compact`, `/goal`, and custom plugin commands) via Cordis `commands.execute(chat.agent, cleanBody, attachments, signal)`.
  - Returned execution outcome directly to the messenger user (`outcome.result?.text` or localized `msg.command_done`) without initiating unnecessary LLM turns or consuming model tokens.
  - Seamlessly fell through to standard turn loop (`runTurn`) when command is unhandled or corresponds to a skill gesture.
  - Added localized strings for `msg.command_done` in English and Chinese.
- **Design Contract Alignment (`docs/design/DESIGN.md`, #164, #165):**
  - Updated Section 10 (Locked Design Decisions) with architecture guarantees for skill hyphen restoration and runtime command execution.

## 0.4.21

### Bug Fixes & Usability
- **Dynamic Skills Registration & Telegram Autocomplete (`lib/forum-mirror.js`, #161, Refs GH #7):**
  - Made `collectDynamicSkills(ctx)` asynchronous with `await skillsService.list()`, resolving silent promise iteration errors and ensuring dynamic skills populate Telegram command autocomplete.
  - Aligned user-invocability checks with the `@deepseek-ai/dsh-skill` contract (`s.invocation?.userInvocable !== false`).
  - Implemented `truncateSafe()` utility enforcing a strict 80-character budget per dynamic skill to avoid Telegram Bot API aggregate command limits (`BOT_COMMANDS_TOO_MUCH`).
  - Guaranteed UTF-16 surrogate safety, preventing lone high surrogates (`!str.isWellFormed()`) that previously caused Telegram `400 Bad Request`.
- **Slash Command Agent Pass-Through (`lib/gateway-commands.js`, `lib/gateway.js`, #162, Refs GH #8):**
  - Allowed unrecognized slash commands to pass through to the underlying DSH agent (`forwardToAgent: true`) instead of immediately rejecting them with `Unknown command /xxx`.
  - Enables messenger invocation of DSH runtime commands (`/compact`, `/goal`), dynamic skills, and plugin commands.
  - Automatically strips Telegram group/forum bot username tags (e.g. `/compact@MyBot` -> `/compact`) before feeding the turn to the agent.
- **Design Contract Alignment (`docs/design/DESIGN.md`, #161, #162):**
  - Updated Section 10 (Locked Design Decisions) with architecture guarantees for dynamic skill collection and command pass-through.

## 0.4.20

### Features & Usability
- **Working Directory (`agent.cwd`) in Web UI Settings Card (`lib/client.js`, `lib/index.js`, #159, #160, Refs GH #6):**
  - Exposed the previously invisible `agent.cwd` configuration parameter in the Web UI Settings card under *Agent & reasoning behaviour*.
  - Added dynamic hint showing effective directory fallback (`process.cwd()`) when left blank.
  - Implemented directory path validation and warning badge (`⚠️ Directory does not exist or is not accessible`) for invalid or non-existent directories.
  - Added localization support for English, Chinese, and Russian.
- **Automatic DSH Workspace Registration (`lib/workspace.js`, `lib/gateway.js`, #159, #160, Refs GH #6):**
  - Implemented `registerSessionInWorkspace` using Cordis `ctx.workspaceRegistry` with automatic fallback to atomic write of `~/.dsh/storages/workspace.json`.
  - Automatically files new messenger gateway sessions (`msgw-*`) into the matching DSH workspace by canonical path.
  - Resolves the issue where all gateway sessions landed in DSH's "Ungrouped" (未分组) bucket in the sidebar.
- **Chat Command `/cwd` (`lib/commands.js`, `lib/gateway-commands.js`, #159, #160, Refs GH #6):**
  - Added `/cwd` command to view current chat session working directory and configuration source.
  - Unified `/files` and `/get` commands to resolve paths via `resolveEffectiveCwd`.
- **Design Contract Alignment (`docs/design/DESIGN.md`, #159, #160):**
  - Updated Section 2 (User Surfaces) and Section 10 (Locked Design Decisions).

## 0.4.19

### Security & Hardening
- **Require Webhook Secret or DSH Peer Session for Settings & Management Routes (`lib/http.js`, `lib/index.js`, #157, #158):**
  - Eliminated unauthorized LAN access vulnerability: RFC 1918 private remote IP alone is no longer treated as authentication.
  - Implemented `getConnection(ctx)` helper detecting Cordis `connection` service from DSH Core.
  - Enforced strict fail-closed authorization across `isTrustedSettingsRequest` and `isAuthorizedMessengerRequest`:
    - Valid Webhook / Bearer secret (`Authorization: Bearer <secret>` or `x-webhook-secret: <secret>`) is required, OR
    - Local host loopback (`127.0.0.1` / `::1`) for host-level tools and CLI, OR
    - Active DSH Web UI browser session verified via `connection.requestRejection(req) === undefined` with same-origin validation.
    - All unauthenticated network requests from LAN and WAN without secret or session are rejected with `403 Forbidden`.
  - Updated all route handlers in `lib/index.js` (`/status`, `/smoke`, `/config`, `/pairing`, `/pairing/approve`, `/pairing/reject`, `/messenger/*`) with context passing.
  - Removed unused import from `lib/updater.js`.
- **Design Contract Alignment (`docs/design/DESIGN.md`, #157, #158):**
  - Updated Section 7 (Route Security Policy) and Section 10 (Locked Design Decisions) to document fail-closed LAN security policies.

## 0.4.18

### Security & Access Control
- **LAN RFC 1918 / ULA Browser Settings Support (`lib/http.js`, #143, #147):**
  - Added dependency-free private address validation (`isPrivateAddress`, `isLoopbackOrLan`) detecting IPv4 RFC 1918 (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local (`169.254.0.0/16`), IPv6 ULA (`fc00::/7`), IPv6 link-local (`fe80::/10`), and IPv4-mapped IPv6 (`::ffff:...`).
  - Allowed browsers originating from private local subnets to manage settings, pairing, and run smoke tests via `isTrustedSettingsRequest` when same-origin checks pass (`Origin`/`Referer` matches `Host`), while strictly maintaining isolation against cross-site CSRF attacks and public WAN clients.
  - Guarded internal messenger dispatch routes (`isAuthorizedMessengerRequest`) to strictly require loopback or a valid Bearer/Webhook secret.
- **Protected Metadata Exposure on Status & Config Endpoints (`lib/index.js`, `lib/client.js`, #143, #147):**
  - Secured `GET /dsh-messenger-gateway/status` and `GET /dsh-messenger-gateway/config` behind `isTrustedSettingsRequest`, eliminating unauthenticated metadata disclosure to external WAN scanners.
  - Added `credentials: 'same-origin'` to status polling in Web UI client (`lib/client.js`).
- **Design Contract Alignment (`docs/design/DESIGN.md`, #143, #147):**
  - Updated Section 7 (Route Security Policy) and Section 10 (Locked Design Decisions) to document LAN RFC 1918 browser trust rules and protected GET routes.

## 0.4.17

### Fixed & Hardening
- **Dependency-Free HTTP/SOCKS5 Proxy Tunnel (`lib/proxy.js`, #145, #146, Refs GH #5):**
  - Replaced `undici.ProxyAgent` dispatcher factory with a lightweight, dependency-free raw TCP/TLS tunneling engine built strictly with native `node:net` and `node:tls`, ensuring reliable proxy connectivity in standard DSH profiles where `undici` is not bundled or resolvable.
  - Added support for environment variable fallbacks (`TELEGRAM_PROXY`, `DSH_MESSENGER_TELEGRAM_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `HTTP_PROXY`) and disable keywords (`off`, `none`, `direct`).
  - Added strict `NO_PROXY` / `no_proxy` compliance with proper fallback when `no_proxy` is an empty string.
  - Added public diagnostic proxy status (`proxyActive`, `proxyLabel`, `proxySource`, `proxyError`) exposed in public configuration.
- **DSH 0.2.0-rc.2 Settings Persistence & Secret Protection (`lib/config.js`, `lib/secret-guard.js`, #145, #146, Refs GH #5):**
  - Declared configurable sections (`telegram`, `agent`, `media`, `tts`, `discord`, `slack`) and `defaultLocale` as `volatile` in `PluginConfig`, resolving DSH settings engine rejection (`Config field "<path>" is not volatile`).
  - Added `lib/secret-guard.js` to snapshot and protect secret credentials (such as `botToken`, `webhookSecret`) from being wiped when saving settings forms from the Web UI card.
- **Telegram Polling Lifecycle & Duplicate Delivery Prevention (`lib/gateway.js`, `lib/adapters/telegram.js`, #145, #146, Refs GH #5):**
  - Fixed race condition where adapters were previously registered only after `await adapter.start()`. Now registered before awaiting startup, with explicit `stopped` flag checks preventing orphaned background polling loops and eliminating `409 Conflict: terminated by other getUpdates request`.
  - Added module-level FIFO update cache (1000 entries) preventing duplicate processing of redelivered Telegram updates.
- **Preserve Command HTML Formatting (`lib/telegram-format.js`, #145, #146, Refs GH #5):**
  - Decoded standard HTML entities prior to escaping and extracted balanced native Telegram HTML tags (`<b>`, `<code>`, `<pre>`, `<i>`, `<a>`, `<blockquote>`, `tg-spoiler`) into slots, ensuring command outputs display formatted rich text instead of literal escaped entities.
- **Comprehensive Test Suite & Isolation:**
  - Added 34 new tests covering mock CONNECT/SOCKS5 proxies, authentication, volatile schema validation, secret guard restoration, and lifecycle stops (301 suite tests passing).

## 0.4.16

### Features
- **Configurable Proxy Support & Custom apiRoot for Telegram (`lib/proxy.js`, `lib/config.js`, `lib/adapters/telegram.js`, `lib/adapters/telegram-inbound.js`, `lib/client.js`, #142, Refs #4):**
  - Added HTTP, HTTPS, SOCKS5, and SOCKS5h proxy support via dynamic `undici.ProxyAgent` dispatcher factory (`createTelegramDispatcher`, `normalizeProxyUrl`) without mutating global fetch or affecting other system network calls.
  - Added configurable `apiRoot` base URL (`normalizeApiRoot`, defaulting to `'https://api.telegram.org'`) supporting local Telegram Bot API server instances and Cloudflare Worker reverse proxies.
  - Attached custom dispatcher and dynamic `apiRoot` to all Telegram adapter network requests (`call`, `callMultipart`, `downloadFile`, and `probeTelegramHealth`).
  - Added `proxyUrl` and `apiRoot` settings fields to Card 7 (Advanced Connection) in DSH Web UI with English and Chinese locale strings.
  - Added comprehensive test coverage in `test/proxy.test.mjs` (13 tests, all 280 suite tests passing).

## 0.4.15

### Security & Events
- **Strict Workspace Containment Helper (`lib/file-manager.js`, #127):** Exported `resolveInside(base, candidate = '.')` helper providing strict lexical and symlink containment checks within workspace root with explicit `ERR_PATH_TRAVERSAL` error code on escape attempts. Added comprehensive test coverage in `test/file-manager.test.mjs`.
- **DSH Core Event Catalog Alignment & Delivery Verification (`lib/gateway.js`, `lib/index.js`, `lib/stream.js`, #140):** Aligned subscriptions with host core event catalog: dynamic skills sync now subscribes to core `tools/change`, `tools/update`, `tools/updated` in addition to `skills/*`; Gateway start listeners now directly subscribe to `tool/call` and `tool/result` with flexible tool name extraction (`extractToolName`) and tolerate direct/wrapped reason objects in `turn/end` and notify bridge. Added end-to-end event sequence delivery tests in `test/host-events.test.mjs`.
- **Audit Clarifications (#113, #114):** Verified that `attachment-helper.js` and `frontend.js` issues belong to `dsh-image-gen` (where they were resolved in #409/PR #421 and #413/PR #424) and that `dsh-messenger-gateway` file operations are safe against path traversal.

## 0.4.14

### Fixed
- **Dynamic internalBaseURL for DSH Desktop (`lib/config.js`, `lib/gateway.js`, `lib/index.js`, #137):** Replaced hardcoded `'http://127.0.0.1:3080'` volatile default with dynamic discovery function `resolveInternalBaseUrl(config, ctx)` which inspects `ctx.webServer.port`, `ctx.webServer.address()?.port`, and `ctx.get('webServer')?.port` with fallback to `http://127.0.0.1:3080`. Enables automated loopback connectivity in DSH Desktop environments running on OS-assigned ports without manual configuration overrides.

## 0.4.13

### Documentation & Standards
- **Mandatory Project Design Contract (`docs/design/DESIGN.md`, #130):** Created comprehensive design contract adhering to `project-design-contract` and `dsh-documentation-standard`, documenting user surfaces (Web UI, DSH slot `settings.plugin.item`, REST API), visual direction, design tokens, component states, user flows, route security policy (Loopback vs Webhook Secret), publishing boundaries, and locked architectural decisions.
- **DEV Project Structure & Deployment Runner (`index.md`, `deploy.sh`, `AGENTS.md`, `docs/index.md`, #131):** Created root project index `index.md`, internal documentation index `docs/index.md`, project-level developer contract `AGENTS.md`, and automated production deployment runner `deploy.sh` (`dsh plugin --profile web add`, restart `dsh-web.service`, verify `/status`). Adjusted `.gitignore` to track DEV documentation in Git/Gitea while isolating npm/GitHub packages.

## 0.4.12

### Configuration, Routing & Client Hardening
- **Add `defaultLocale` to Config Schema (`lib/config.js`, #124):** Added `defaultLocale: z.union([z.const('en'), z.const('zh')]).default('en')` to `PluginConfig`, ensuring the field is recognized, validated, and defaulted properly in schema declarations.
- **Support Direct & Wrapped Host Lifecycle/Skill Events (`lib/gateway.js`, `lib/index.js`, `lib/stream.js`, #125):** Added comprehensive listeners for `session/event`, `turn/end`, `turn/start`, `assistant/message`, `assistant/chunk`, and `skills/*` (`skills/change`, `skills/updated`, `skills/update`), with centralized lifecycle disposal and safe filtering of non-text chunk types (such as `reasoning-delta`).
- **Dynamic Webhook Route Re-registration (`lib/index.js`, #129):** Replaced static startup route registration with dynamic lifecycle-managed route synchronization (`syncWebhookRoute`), unregistering stale endpoints and registering new ones whenever `telegram.webhookPath` changes in runtime settings without requiring DSH restart.
- **Client Fetch Network Timeouts (`lib/client.js`, #132):** Added `AbortSignal` with explicit timeout (10s default) to all browser client HTTP `fetch` calls (`status`, `smoke`, `pairing`, `update`), preventing pending requests from hanging indefinitely on network degradation.

## 0.4.11

### Fixed & Robustness
- **Unwrap Volatile Boxes Before Persisting to Settings Service (`lib/settings-bridge.js`, #111):** Applied `resolveConfig(next)` in `persist` to unwrap Cordis `Volatile` boxes into plain JSON values before handing them to the host settings service, preventing `DataCloneError` or malformed config persistence.
- **Respect Ecosystem Quarantine in Updater (`lib/updater.js`, #112, #126):** Removed `--config.minimumReleaseAge=0` argument from `installExact` in the plugin auto-updater to adhere to ecosystem release quarantine standards.
- **Bounded Document Text Ingestion (`lib/documents.js`, #116):** Replaced unbounded full-file reads with bounded file descriptor reads (`Math.min(st.size, maxBytes)`) and safety caps on binary documents, preventing out-of-memory crashes on oversized files.
- **Validate Tasks Array Structure on Load (`lib/scheduler.js`, #117):** Added strict `Array.isArray` validation on loaded scheduler JSON with loud warnings and fallback to an empty task list, preventing tick loops from throwing or stalling silently.
- **Normalize and Validate File Bytes from JSON Payloads (`lib/messenger-api.js`, #118):** Ensured incoming `file.bytes` is properly validated and converted to a native `Buffer` (supporting byte arrays, Uint8Arrays, and base64), rejecting plain invalid objects with 400 Bad Request to prevent `Blob([file.bytes])` stringification to `"[object Object]"`.
- **Atomic Persona Cache Writes (`lib/storage-atomic.js`, `lib/personas.js`, #121):** Replaced direct `writeFileSync` with `writeJsonAtomicSync` (temporary file and atomic rename) to prevent file corruption during concurrent persona modifications.
- **Safe Options Array Flattening (`lib/ask.js`, #122):** Replaced unbounded argument spread `[].concat(...options)` with `options.flat()` and fallback `reduce`, preventing `RangeError: Maximum call stack size exceeded` on large caller arrays.
- **Fetch Timeout and Body Size Cap for Outbound Images (`lib/outbound.js`, #123):** Added `AbortSignal.timeout(15000)` and 20 MB size limits (via `content-length` check and streaming chunk reader) on internal image fetches in `fetchInternalImage`.

## 0.4.10

### Security
- **Enforce Loopback Address on Trusted Settings Requests (`lib/http.js`, `lib/index.js`, #128):** Prevented LAN clients with forged `Origin`/`Referer` matching `Host` from accessing administrative routes (`/config`, `/smoke`, `/pairing/*`, and messenger API). Remote connections now strictly require valid webhook bearer secret authentication or loopback interface.
- **HTML Injection Mitigation in Telegram Messages (`lib/locales/index.js`, #119):** Added automatic HTML entity escaping (`escapeHtml`) in `t()` parameter substitution so user/model-supplied dynamic strings (prompts, commands, paths, errors) cannot inject malicious tags or trigger Telegram API 400 Bad Request errors.
- **URL Scheme Allowlist for Markdown Links (`lib/telegram-format.js`, #120):** Restricted anchor `href` attributes to safe protocols (`https:`, `http:`, `tg:`). Disallowed URI schemes such as `javascript:`, `file:`, and `data:` are rendered as escaped text.
- **Symlink Traversal Prevention in Workspace File Manager (`lib/file-manager.js`, #115):** Enforced physical canonical path resolution (`realpathSync`) and ancestor verification in `resolveSafePath`, preventing symlinks created inside the workspace from escaping and accessing host files via `/files` and `/get`.

## 0.4.9

### Fixed
- **Normalize Volatile Fields and Prevent DataCloneError (`lib/index.js`, #106):** Unwrapped Cordis `Volatile` boxes using `plainConfig()` before calling `structuredClone(config)` during plugin activation in `apply()`. Normalized raw configuration in `resolveConfig()` before passing to schemastery to avoid `ValidationError` on live volatile box objects.
- **Settings and Volatile Update Subscriptions (`lib/settings-bridge.js`, #106):** Subscribed to Cordis `loader/volatile-update`, `internal/update`, `app-boot/config-reload`, and `settings/document-updated` in `setupSettings()`, ensuring that live settings updates applied via the UI or Loader take effect immediately without requiring a full harness restart.

## 0.4.8

Backfilled (#242): the release shipped without a CHANGELOG entry. Content restored from PR #108 (merge c39cc29).

- **Settings form under the entry id (PR #108):** the settings form is served under the plugin entry id on both DSH 0.1.7-rc.2 and 0.2.0, so the card resolves on either host line.

## 0.4.7

### Fixed
- **Peer gate on DSH 0.2.0-rc.1** (#58): DSH skips a profile bundle whose `peerDependencies` exclude the running version, so this plugin was absent from the profile with no error in the UI. Every `@deepseek-ai/dsh-*` peer now names both the 0.1.7-rc.2 and 0.2.0-rc.1 lines, because semver does not admit a prerelease of the next minor into a range that does not name it.

## 0.4.6

### Security
- **Bounded Request Body Buffering (`lib/http.js`, `lib/index.js`, #103):** Enforced strict payload size limits on `readBody` (default 256 KB, max 10 MB) rejecting oversized requests with HTTP 413, and validated authentication headers before body buffering on webhook routes.
- **Fail-Closed Authorization on Internal Write Routes (`lib/http.js`, `lib/index.js`, #102):** Replaced spoofable IP header heuristics with true loopback socket checking, hardened same-origin validation against host spoofing, and added `isAuthorizedMessengerRequest` requiring local caller or bearer authentication on `/messenger/send`, `/messenger/progress`, and `/messenger/ask`.

### Fixed
- **DSH 0.1.7 Settings Service Contract Migration (`lib/settings-bridge.js`, `lib/index.js`, #101):** Migrated settings lifecycle to the current DSH 0.1.7 contract (`configure`, `describe`, `replace`, `update`, `mutate`) via a dedicated settings bridge, preserving fallback compatibility for legacy `settings.register`.
- **Telegram API Error Logging and Health Tracking (`lib/gateway.js`, `lib/gateway-turn.js`, `lib/stream.js`, `lib/scheduler.js`, #76):** Replaced empty catch handlers across gateway turns, stream schedulers, background alerts, and cron tasks with debug logging and `recordApiFailure` health metric tracking.
- **Package Files Allowlist Includes Localized README Trio (`package.json`, #104):** Added `README.ru.md` and `README.zh.md` to package files allowlist so published npm bundles contain all localized documentation.

## 0.4.5

### Fixed
- **Telegram reply markup resolution (`lib/adapters/telegram.js`, #89):** Resolved `ReferenceError` when sending formatted messages with `quickActions` enabled by importing `buildQuickActionsKeyboard` and `REMOVE_REPLY_KEYBOARD`.
- **Model picker selection callback (`lib/gateway-callbacks.js`, #90):** Resolved `ReferenceError: getStoredModelSelection is not defined` when applying model picker callbacks.
- **Forum mirror context references (`lib/forum-mirror.js`, #91):** Fixed undeclared `ctx` and `gw` references in dynamic skill sync and forum topic mirroring.
- **Gateway commands dependencies (`lib/gateway-commands.js`, #92):** Imported path helpers and `ensureContentArray` preventing `ReferenceError` in `/update` and `/fork` command handlers.
- **Settings API same-origin validation (`lib/http.js`, #93):** Supported `sec-fetch-site: same-origin` and matching `referer` in `isTrustedSettingsRequest` so legitimate browser settings GET requests succeed.
- **Web UI Icon and context fallback (`lib/client.js`, #94):** Safely resolved `PluginCard` context to avoid undeclared global references and dynamically queried host `IconChevronDownOutline14`.
- **Webhook event authentication (`lib/index.js`, #97):** Enforced fail-closed authentication on `POST /dsh-messenger-gateway/events` using `timingSafeCompare`, rejecting unauthenticated requests when webhook secret is unconfigured.

### Performance
- **Gateway thread mapping cleanup (`lib/gateway.js`, #95):** Pruned `sessionToThread` and `threadToSession` mapping entries in `reapIdle` alongside inactive chats to prevent gradual memory leak.
- **Model catalog caching (`lib/models.js`, #96):** Added in-memory TTL caching for provider and model listings to prevent Telegram inline keyboard pagination latency.

## 0.4.4

### Fixed
- **Core session/event listener and homes resolution (`lib/gateway.js`, #88):** Added missing imports for `assistantText`, `collectAssistantParts`, `extractTextDelta`, `extractToolName`, and `listHomes`. Cleaned up dead imports leftover after modular decomposition.
- **Turn lifecycle inbound and outbound helpers (`lib/gateway-turn.js`, #87):** Added missing imports for `attachInboundPhoto`, `photoOnlyHint`, `readFile`, `transcribeVoice`, `stripImageUrls`, and `buildOutboundFiles` preventing runtime `ReferenceError` during photo/voice handling and reply delivery.

## 0.4.3

### Fixed
- Settings no longer wait on the removed settingsScope service. The client uses configForms (#98).

## 0.4.2

### Fixed
- **Settings reachable again on the plugin's own page**: the current DSH core
  (0.1.6-alpha.2) renders a plugin's configuration page only for entries registered
  in the plugin-list seat `plugins.item` — that is how `dsh-agentrouter` and
  `dsh-agent-orchestrator` show their settings. The view-aware card is now registered
  there too (`id: 'dsh-messenger-gateway'`, order 60, static label); the row seat and
  the legacy `settings.plugin.item` card stay as fallbacks.

## 0.4.1

### Added

- **Settings open on the plugin's own page.** The client registers the settings
  surface into the Plugins page row seat, `plugins.row.config`, keyed
  `@goodandready/dsh-messenger-gateway#dsh-messenger-gateway`: the plugin's row
  gains a configure control whose page is the settings form (`view: 'page'`,
  rendered bare — the host page draws the title, icon, crumb and padding), with a
  one-line description under the title (`view: 'summary'`). The legacy
  `settings.plugin.item` seat stays as a fallback, newest first: the current core
  no longer renders that slot at all (#82).

### Changed

- `test/settings-scope-authoring.test.mjs` guards the new seat: row key, seat
  order, bare page render (no card wrapper) and the absence of a duplicate
  `settings.section`.

## 0.4.0

Modular Architecture Decomposition, Webhook Security, Telegram API Health Diagnostics, and DSH Theme Parity (#69, #70, #71, #72, #73, #74, #75, #76, #77).

- **Modular Core Decomposition (`lib/gateway.js`, `lib/adapters/telegram.js`, #73):** Monolithic server modules decomposed to strictly comply with the project limit of < 600 lines per file:
  - `lib/adapters/telegram.js` reduced from 732 to 596 lines; inbound media extraction and API health probing extracted to `lib/adapters/telegram-inbound.js` (141 lines); keyboards and command structures centralized in `lib/commands.js`.
  - `lib/gateway.js` reduced from 1238 to 590 lines; command routing extracted to `lib/gateway-commands.js` (584 lines), callback queries to `lib/gateway-callbacks.js` (187 lines), turn lifecycle execution to `lib/gateway-turn.js` (285 lines), forum topic synchronization to `lib/forum-mirror.js` (105 lines), and interactive ask execution to `lib/ask.js` (203 lines).
  - Recorded browser module loader justification for `lib/client.js` in `docs/design/DESIGN.md`.
- **Telegram Webhook Security Hardening (`lib/adapters/telegram.js`, `lib/index.js`, `lib/client.js`, #69):** Mandatory secret token when `transport === 'webhook'`. Header `x-telegram-bot-api-secret-token` verified in constant time via `timingSafeCompare` (`crypto.timingSafeEqual`). Telegram adapter automatically passes `secret_token` to `setWebhook`. Added status indicator badge in WebUI (`Secret set` / `Secret required`).
- **Telegram API Failure Diagnostics & Health Tracking (`lib/api-health.js`, `lib/gateway.js`, `lib/client.js`, #76):** Introduced `ApiHealthTracker` recording consecutive API errors and last failure details. Replaced all 44 silent `catch` blocks with debug logging or explicit best-effort markers. Exposed `apiHealth` in `/dsh-messenger-gateway/status` and added a degraded API health badge in WebUI.
- **Full DSH Semantic Theme Styling (`lib/client.js`, #74):** Replaced all standalone `rgba(...)` and hex color literals in the WebUI with native DSH theme CSS variables (`--dsw-alias-state-*-bg`, `--dsw-alias-state-*-border`, `--dsw-alias-state-*-primary`). Added regression tests in `test/client-settings.test.mjs`.
- **Package Identity Synchronization (`lib/index.js`, `lib/client.js`, `cordis.patch.yml`, `package.json`, #70):** Synchronized package name strictly across all 4 canonical points (`@goodandready/dsh-messenger-gateway`). Added 4-way equality unit test `test/package-identity.test.mjs`.
- **Manifest Client Dependencies Declaration (`package.json`, #75):** Declared explicit host client injection dependencies (`@deepseek-ai/dsh-client-locale`, `@deepseek-ai/dsh-client-ui-slots`, `@deepseek-ai/dsh-client-ui-settings`) in `dsh.client.inject`.
- **Dead Code Cleanup & Document Limits (`lib/media.js`, `lib/adapters/telegram.js`, #77):** Removed dead `mediaKindOf` export; established `TELEGRAM_MAX_DOC_BYTES` (20 MB) as single source of truth across adapters and command handlers.
- **Repository Sanitization & Package Hygiene (#71, #72):** Untracked internal testing docs and index files from git tracking. Removed obsolete tarball artifacts. Verified clean npm package composition (98.3 kB tarball, 52 files, well below 256 KiB limit).
- **Test Suite Verification:** 209 unit and integration tests passing (`npm test`).


Plugin Self-Updater, Polling Backoff, Fetch Timeouts, Discord/Slack Settings Parity (#67).

- **Plugin Self-Updater (`lib/updater.js`):** In-app self-updater discovering DSH CLI (`@deepseek-ai/dsh`), comparing semver with 5-minute npmjs registry caching. Protected endpoint `/dsh-messenger-gateway/update` (GET status, POST update with loopback, same-origin, and `x-dsh-plugin-update: 1` validation).
- **Telegram Update Command (`lib/gateway.js`, `lib/commands.js`):** Interactive `/update` command (`/update check`, `/update now`) with `allowedUserIds` whitelist gating.
- **WebUI Updater & Messenger Settings Card (`lib/client.js`):** Dedicated Self-Updater section showing version status and one-click update button. Added full settings cards for Discord and Slack with `settingsScope` persistence.
- **Network Polling Backoff (`lib/adapters/telegram.js`):** Wired `computePollBackoffMs` on network errors and a 15-second backoff delay on HTTP 409 conflict to prevent spinning.
- **HTTP Fetch Timeouts & Keep-Alive (`lib/adapters/discord.js`, `lib/adapters/slack.js`):** Added `keepalive: true` and `AbortSignal.timeout(15000/30000)` to all Discord and Slack outbound API calls.
- **Memory Optimization (`lib/index.js`):** Prunes `turnStarts` Map entries older than 2 hours.
- **Unit Testing (`test/updater.test.mjs`):** Full test suite for semver parsing, comparison, request trust verification, and endpoint registration (199 total passing tests).

## 0.3.18

Unified dsh-clinebot visual style, Telegram diagnostics & comprehensive stabilization (#59).

- **Unified Visual Styling (lib/client.js):** Redesigned settings card following the dsh-clinebot / dsh-ui-design standard using native --dsw-alias-* tokens, section cards (.msgw-section-card), action buttons (.msgw-btn, .msgw-btn-primary), telemetry display, and responsive tables.
- **Client Error Boundary (lib/client.js):** Wrapped settings page and plugin card in a self-contained ErrorBoundary with a Retry action to prevent client host crashes.
- **Header Status Badges (lib/client.js):** Added live badges for Telegram bot status (@username and otId), token configuration state, active transport mode, and pending pairing requests.
- **Telegram Smoke & Latency Diagnostics (lib/adapters/telegram.js, lib/gateway.js, lib/index.js, lib/client.js):** Added server method probeHealth(), route POST /dsh-messenger-gateway/smoke, and interactive Smoke/Ping button in settings card measuring Telegram Bot API latency and connectivity.
- **Client Bundle Modernization (package.json):** Cleared legacy dsh.client.inject: [] per current DSH loader standard.
- **Expanded Test Coverage (	est/smoke-endpoint.test.mjs):** Added unit tests for Telegram probe health and smoke endpoint validation.

## 0.3.17

Client Locale Guard & Cordis Context Service Access Robustness (#57).

- **Client Locale Registration Guard (`lib/client.js`):** Wrapped dictionary registration in local `try/catch` with `console.warn` fallback, ensuring that duplicate registration (`already has locale`) on page reload never crashes `apply(ctx)` or unmounts the settings card (`settings.plugin.item`).
- **Context Service Access (`lib/index.js`, `lib/models.js`, `lib/gateway.js`, `lib/client.js`):** Replaced direct property reads on Cordis context with `ctx.get('...')` with fallback, ensuring reliable access across Cordis proxy boundaries for `llm`, `settings`, `tools`, `sessions`, `agents`, `webServer`, `attachments`, `locale`, and `settingsScope`.
- **Authoring Tests (`test/client-locale-guard.test.mjs`):** Added unit tests validating dictionary collision survival and `ctx.get()` proxy resolution.

## 0.3.16

Stability, polling backoff, safe rewind, abort cleanup and ask idempotency (#54).

- **Exponential Polling Backoff (`lib/telegram-errors.js`, `lib/adapters/telegram.js`):** Added capped exponential backoff on Telegram polling network errors.
- **Safe Session Rewind (`lib/session-ops.js`):** Atomic slice for session rewind.
- **Abort Controller Cleanup (`lib/gateway.js`):** Explicit abort of previous turn before new run.
- **Export Memory Optimization (`lib/session-ops.js`):** Raw buffer handling for exported history.
- **Ask Idempotency Guard (`lib/ask.js`):** Single-flight resolution for inline callback tokens.

## 0.3.15

Content Guard Normalization for DSH LLM Pipeline (#51).

- **Content Guard (`lib/content-guard.js`):** Safe array normalization `ensureContentArray` protecting `/fork`, steer, and `runTurn` from string content crash `content.some is not a function`.


Stability, Flood Control, Atomic Persistence and UX Polish (#48).

- **Atomic File Storage (`lib/storage-atomic.js`):** Implemented safe JSON atomic writes via temporary file and rename for `scheduler.js`, `pairing.js`, and `voice-prefs.js`, preventing state file corruption during host restarts or concurrent writes.
- **Telegram Flood Control & Guaranteed Final Delivery (`lib/stream.js`):** Enhanced `createEditScheduler` to parse and respect Telegram `429 Too Many Requests: retry after X` rate-limiting delays and guaranteed final turn message delivery on `flush()`.
- **Memory Leak Protection (`lib/gateway.js`):** Enabled a 24-hour default `idleTimeoutMs = 86400000` to periodically reap abandoned agent sessions and chat memory during long daemon uptimes.
- **Structured Help Command (`lib/gateway.js`):** Reorganized Telegram `/help` command output into clean functional groups (Dialog, Tools & Files, Settings, Access & Channels).
- **Design Contract Alignment (`docs/design/DESIGN.md`):** Updated design contract with locking decisions for atomic storage and stream resilience.

## 0.3.14

Backfilled (#242): the release shipped without a CHANGELOG entry. Content restored from PR #48 (merge bf926ee).

- **Atomic file storage (`lib/storage-atomic.js`):** safe JSON atomic writes via temp file + rename for scheduler, pairing and voice prefs — no state corruption on restarts or concurrent writes.
- **Telegram flood control & guaranteed final delivery (`lib/stream.js`):** the edit scheduler respects Telegram 429 `retry_after` and guarantees final turn message delivery on `flush()`.
- **Memory leak protection (`lib/gateway.js`):** default `idleTimeoutMs = 86400000` (24 h) reaps abandoned agent sessions and chat memory on long daemon uptimes.
- **Structured help command:** `/help` output reorganized into functional groups (Dialog, Tools & Files, Settings, Access & Channels).

## 0.3.13

DSH Plugin Authoring Alignment: Settings via Reactive `settingsScope` and Dedicated Card Slot.

- **Reactive Settings (`lib/client.js`):** Migrated `MessengerSettingsForm` from HTTP REST bridge (`/dsh-messenger-gateway/config`) to native `ctx.settingsScope.bind({ namespace: NS })` with `useSyncExternalStore` snapshot lifecycle gating (`loading`, `unavailable`, `ready`).
- **Error Accumulation on Save:** Saves now persist all keys (`enabled`, `telegram`, `agent`, `media`, `tts`) via `scope.set()`, collecting and reporting any field-level failures rather than aborting prematurely.
- **Dedicated Plugin Settings Slot:** Removed legacy fallback registration into sidebar `settings.section`, mounting strictly in `settings.plugin.item` on the Plugins settings tab.
- **Design Contract (`docs/design/DESIGN.md`):** Added required project design contract documenting surfaces, states, and locked architectural decisions.

## 0.3.12

DSH 0.1.2-rc.1 Compatibility Fix.

- **Client Inject Cleanup (`package.json`):** Removed removed kernel client modules (`dsh-client-runtime`, `dsh-client-ui-slots`) from `dsh.client.inject` to prevent loader fiber failures on DSH 0.1.2-rc.1.

## 0.3.11

Security, Stability, Memory Leak Fixes & SVG Photo Handling.

- **Security (Callback Query Allowlist):** Enforced `isUserAllowed` on Telegram `callback_query` updates to prevent unauthorized users in group chats from triggering model switches or resolving tool ask prompts.
- **Security (Path Traversal Protection):** Hardened `resolveSafePath` against absolute and cross-drive path traversals on Windows and POSIX systems.
- **SVG Diagram Uploads:** Fixed Mermaid SVG diagrams to upload via `sendDocument` (`kind: 'document'`) instead of `sendPhoto`, preventing Telegram Bot API HTTP 400 rejection.
- **Gateway Polish:** Removed stale duplicate `/keyboard` handler; protected active turns (`chat.turnActive`) from premature idle reap in `reapIdle()`.
- **Link Formatting:** Fixed double HTML escaping of URL query parameters (`&` to `&amp;` instead of `&amp;amp;`).
- **Model Picker Robustness:** Supported provider IDs with colons during model pagination; deduplicated stored model tokens in memory.
- **Scheduler Pruning:** Added 7-day retention prune for completed and cancelled tasks in `scheduled.json`.
- **Network Timeouts:** Added explicit timeout signals to Telegram Bot API network requests to prevent hanging sockets.

## 0.3.10

Enforce Removal of Reply Keyboards When Quick Actions Is Disabled.

- **Explicit Keyboard Removal (`lib/adapters/telegram.js`):** Messages now default to sending `reply_markup: { remove_keyboard: true }` whenever `quickActions` is false and no inline keyboard is requested, ensuring stale reply keyboards are closed in client UI.
- **Commands Cleanup (`lib/gateway.js`):** Added explicit `remove_keyboard: true` to `/start` command response.
- **Webhook Events (`lib/index.js`):** Supported forwarding `replyMarkup` from request body in `POST /dsh-messenger-gateway/events`.

## 0.3.9

Interactive 2-Step Model Picker, Voice Summary, Forum Topics, System Resources & Keyboard Fix.

- **Interactive 2-Step Model Picker (`/model`):**
  - Step 1: Inline buttons list connected LLM providers (`ctx.llm.listProviders()`).
  - Step 2: Available models for chosen provider shown with 10 models per screen, pagination (`⬅️`, `➡️`), and `[ 🔙 Назад к провайдерам ]`.
  - One-click model switching saved to `agentDefaultModel` and gateway configuration.
- **Reply Keyboard Fix:**
  - `quickActions` now defaults to `false` (no unsolicited keyboard popups).
  - Removed `is_persistent: true` to prevent keyboard from locking open below input.
  - `/keyboard off` sends `remove_keyboard: true` to clear stale keyboards immediately.
- **Voice Summary Mode (`/voice summary` and `tts.voiceSummary`):**
  - When enabled, spoken audio provides a concise 1-2 sentence TL;DR summary, while full text, code, and markdown output are delivered to the chat.
- **Forum Topics Creation (`/topic <name>`):**
  - Dedicated command for supergroups to create new Telegram forum topics via Bot API and automatically initialize a clean isolated agent session for the task.
- **System Resource Dashboard (`/top`):**
  - Reports live Node.js memory (RSS, Heap), process uptime, active sessions, scheduled reminders, and current model.

## 0.3.8

Multi-transport Adapters: Discord and Slack.

- **Discord Adapter (`lib/adapters/discord.js`):** Multi-transport adapter for Discord via Incoming Webhook and Discord REST API v10 (`/channels/{channel_id}/messages`). Supports text chunking (2000-character Discord limit) and file attachment uploads (`multipart/form-data`).
- **Slack Adapter (`lib/adapters/slack.js`):** Multi-transport adapter for Slack via Incoming Webhook and Slack Web API (`chat.postMessage`). Supports message chunking and thread replies (`thread_ts`).
- **Configuration Schemas (`lib/config.js`):** Added complete `discord` and `slack` configuration blocks (`enabled`, `botToken`, `webhookUrl`).
- **Adapter Factory (`lib/adapters/index.js`):** Wired Discord and Slack adapters into the gateway adapter registry.

## 0.3.7

Scheduled Messages, Reminders & Inbound Webhook Events Dispatcher.

- **Reminders & Scheduler (`lib/scheduler.js`):** Persistent scheduler for timed messages and reminders (`scheduled.json`) with support for relative durations (`10s`, `15m`, `2h`, `1d`).
- **Command `/remind`:** Create reminders (`/remind 15m Call client`), list pending reminders (`/remind list`), and cancel by ID (`/remind cancel <id>`).
- **Inbound Webhook Events (`POST /dsh-messenger-gateway/events`):** HTTP endpoint for pushing messages and files into Telegram from external systems (CI/CD, GitHub/Gitea, cron jobs, alerts) with optional bearer/token authentication.

## 0.3.6

Admin Alert Channel for Errors, Pairing Requests and Gateway Status.

- **Alert Channel (`telegram.alerts`):** Dedicated Telegram channel/chat for immediate administrator alerts.
- **Pairing Alerts:** Instant alert upon unauthorized access attempts with user details and ready-to-run `/pair CODE` command.
- **Error Alerts:** Formatted alerts for agent turn errors, crashes, and background failures with session context.
- **Commands:** `/setalert` to configure the current chat as the alert channel; `/alert` to inspect status and `/alert test` to verify delivery.

## 0.3.5

File Manager in Telegram & Advanced Inbound Document Parsing.

- **/files [dir]:** Workspace file manager in Telegram with safe path resolution, file sizes, and directory tree navigation.
- **/get <path>:** Download and send files from the agent workspace directly to Telegram as documents.
- **Path Traversal Protection:** Strict sandboxing preventing directory traversal outside the configured agent workspace.
- **Advanced Document Parsing:** Inbound documents (PDF, DOCX, CSV/TSV, JSON, code & text files) are parsed and their content is cleanly injected into the agent context with truncation limits (`maxTextInjectBytes`).

## 0.3.4

Agent Superpowers: Roles & Personas, Tools Inspection, Fork, Markdown Export, Rewind.

- **/role / /persona:** Dynamic persona switching in chat (`coder`, `architect`, `reviewer`, `writer`, `translator`, `concise`) with persistent per-chat preference and `@role` tag dispatcher in group chats.
- **/skills / /tools:** Live inspection of active agent tools and descriptions.
- **/export:** Export full session dialogue history into a downloadable Markdown file (`.md`).
- **/rewind [N]:** Undo/rewind the last N conversation turns from the agent session context.
- **/fork:** Branch off the current chat context into a brand new independent DSH session while preserving message history.

## 0.3.3

Telegram UX, Multi-Select Ask Forms and Artifact Previews.

- **Reply Keyboard (Quick Actions):** Persistent/contextual quick actions menu in Telegram (`/new`, `/stop`, `/voice`, `/status`) with `/keyboard on|off` toggle command.
- **Multi-Select Ask Forms:** Support for interactive checkbox forms in `messenger_ask` with instant toggle callbacks without dropping wait state, pagination (`⬅️`, `1/N`, `➡️`), and `[ ✅ Готово ]` / `[ ❌ Отмена ]` actions.
- **Artifact & Diagram Previews:** Extraction and SVG card rendering of Mermaid diagrams (`graph`, `flowchart`, `sequenceDiagram`) as image attachments, and aligned monospace formatting for Markdown tables in Telegram HTML.
- **Web UI Settings:** Quick actions and artifact preview toggles in the plugin settings card.

## 0.3.2 (hotfix)

DSH alpha.2 migration: dropped removed `settingsNamespace` import from `@deepseek-ai/dsh-settings`.

- `lib/index.js`: `SETTINGS_NAMESPACE` is now a plain lowercase-hyphenated string `'dsh-messenger-gateway'`. alpha.2 `ctx.settings.register(ns, schema, opts)` accepts a string ns; `parseSettingsNamespace` validates `^[a-z][a-z0-9-]*$`.
- No other removed alpha.2 exports are used in this plugin (`installSettingsSection`, `deepEqualJson` — none imported).
- peerDependencies aligned to alpha.2: `@deepseek-ai/dsh-* ^0.1.2-alpha.2`, `schemastery ^3.18.2`, `cordis ^4.0.2`.
- No DSH-core changes, no cross-plugin dependency. Migration is local to this plugin.

### Verified on alpha.2 (isolated, nothing foreign touched)
- Module import on alpha.2 (dsh-settings 0.1.2-alpha.2, `settingsNamespace` removed): clean, no SyntaxError.
- Real alpha.2 `SettingsProvider` + cordis `Context`: `register('dsh-messenger-gateway', Config, {base})` accepted; `scope.get / watch / update / replace` resolve our `Config`.
- Tests: 100/100 (incl. `test/alpha2-migration.test.mjs` static smoke).
- Test server (MiniPC rc.2): install + `DSH_TEST_OK` + cleanup clean.
- Production profile updated to 0.3.2; plugin is NOT in the `failed to import` list on `dsh-web`.

### Blocked (separate issue)
Clean alpha.2 profile start is blocked by `goodandready/dsh-messenger-gateway#19`: 9 foreign plugins (better-sidebar, dsh-context, llm-ollama, etc.) still import removed alpha.2 exports. Out of scope here.

## 0.3.1

- Align `peerDependencies` to DSH `0.1.1-rc.2` (manifest accuracy, no behavior change)
- `/whoami` now also reports `chatId` / `threadId` in groups
- `/mute` / `/unmute`: suppress notify-bridge messages for a chat
- `/status` now shows delivery/error counters, polling-conflict flag, uptime
- `/tts on|off|status`: per-chat TTS override (takes precedence over global/user)

## 0.3.0

Telegram delivery hardening (learned from Hermes/OpenClaw/PicoClaw Telegram handling).

- Rich formatting: GFM tables → bullet groups, task lists (☑/☐), `<details>` → summary + body
- Smart network retry: resend-safe errors (connect/pool timeout, ECONNRESET, undici `not sent to telegram`) retried with backoff; ambiguous timeouts and 4xx/5xx not retried (no duplicate delivery)
- Polling conflict detection (409 from getUpdates) logged loudly
- Stale-topic recovery: `messenger_ask` aborts and releases callback keys on deleted thread/topic; progress sends skip silently
- Status indicator (opt-in): bot short description Online/Offline

## 0.2.0

First public feature release (npm / GitHub).

- Telegram long-poll and webhook
- Allowlist and pairing
- `sessionScope` user|chat, forum topics as sessions
- Steer / follow-ups while busy; `/stop` during turns
- Named homes (`/sethome`, `/home`)
- `messenger_ask` inline buttons
- Notify bridge to Telegram home
- Voice UX (`/voice`, `voiceMode`) + TTS path with ffmpeg → OGG/Opus voice notes
- Settings card on Plugins tab

Discord adapter remains unimplemented.

## 0.1.0

Initial npm placeholder / early package registration.