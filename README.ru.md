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

## ⚡ Обзор

**`dsh-messenger-gateway`** — двусторонний мост между **DeepSeek Harness (DSH)** и внешними мессенджерами. Telegram — полноценный двусторонний транспорт: текст, голос, фото, документы, инлайн-кнопки, форум-топики, steer/follow-up, одобрения действий и Mini App-дашборд. Discord и Slack — **send-only** транспорты для исходящих уведомлений и сообщений.

## Возможности

- Telegram long-poll или webhook (динамическая перерегистрация пути вебхука).
- Прокси для Telegram Bot API: HTTP, HTTPS, SOCKS5 (включая `socks5h://`) и переменные окружения `TELEGRAM_PROXY` / `HTTPS_PROXY` / `ALL_PROXY` / `NO_PROXY`.
- Произвольный `telegram.apiRoot` (для локального Bot API или reverse-proxy; plain `http` только для loopback).
- Allowlist + pairing-коды (по умолчанию `allowlistMode: closed` — fail-closed; код сопряжения 8 символов).
- Переключение сессий `/sessions` и `/resume <n|id>` в пределах текущего чата/пользователя.
- Изоляция сессий: `agent.sessionScope` (`user` или `chat`), форум-топики Telegram, `sessionTitleFromChat`.
- Несколько мессенджеров: Telegram (двусторонний), Discord и Slack (send-only; Discord поддерживает вложения через webhook/Bot API, Slack — только текст, файлы отклоняются).
- Интерактивный `messenger_ask` (одиночный/множественный выбор с пагинацией).
- Artifact-превью Mermaid/диаграмм в SVG/PNG и форматирование таблиц.
- Роли/персоны (`/role`, `/bind`, `/preset`), инструменты и навыки (`/skills`, `/tools`).
- Экспорт истории (`/export`), откат ходов (`/rewind`), ветвление (`/fork`).
- Файловый менеджер (`/files`, `/get`) с защитой от path traversal и скрытых файлов.
- Оповещения администратора (`/setalert`, `/alert`).
- Напоминания и cron-задачи (`/remind`, `/cron`) с персистентным планировщиком.
- Входящие вебхук-события (`POST /dsh-messenger-gateway/events`) с обязательным секретом.
- Outbox с повторными попытками и DLQ, multi-writer lock и восстановлением после перезапуска.
- Подтверждения действий HITL (fail-closed) с инлайн-кнопками Approve / Reject / Steer / Allow Session.
- Telegram Mini App (TMA): дашборд артефактов, статус, повторы outbox; `initData` обменивается на короткоживущий session-токен; артефакты изолированы по чату.
- Уведомления notify bridge (события веб-сессий → Telegram home).
- Голос: входящий STT через `dsh-voice`, фото через `dsh-vision-bridge`, ответы TTS через `dsh-tts` (не-Opus аудио конвертируется в OGG/Opus через `ffmpeg`).
- Память пользователя через `dsh-memory-brain` (`/memory`, `/forget`; все операции ограничены `user:<id>`).
- Учёт токенов и стоимости (`/cost`, `telegram.costFooter`, `telegram.budgetAlertThresholdUsd`).
- `/mute` / `/unmute` — полный стоп исходящей доставки в чат.

## Установка

```bash
dsh plugin --profile web add @goodandready/dsh-messenger-gateway
```

Откройте **Settings → Plugins → Messenger gateway**, включите Telegram и укажите токен BotFather (поле write-only; пустое значение сохраняет текущий токен), затем настройте allowlist или используйте pairing.

### Дополнительные плагины (в том же профиле)

| Плагин | Назначение |
|--------|------------|
| `@goodandready/dsh-voice` | Транскрипция входящих голосовых |
| `@goodandready/dsh-tts` | Синтез голосовых ответов |
| `@goodandready/dsh-vision-bridge` | Описание входящих фото |

Они не являются npm-зависимостями пакета — устанавливаются отдельно при необходимости.

### Голосовые заметки

Для ответов используется Telegram `sendVoice`. Если TTS возвращает MP3 или другое не-Opus аудио, шлюз запускает `ffmpeg` (`libopus`) для получения OGG. При отсутствии `ffmpeg` или ошибке конвертации аудио отправляется обычным файлом.

## Команды (Telegram)

Список команд берётся из единого реестра `COMMAND_REGISTRY` (`lib/commands.js`); `/help` и автодополнение Telegram строятся из него.

| Команда | Описание |
|---------|----------|
| `/help` | Показать справку |
| `/new` | Начать новую сессию |
| `/sessions` | Список недавних сессий текущего чата |
| `/resume <n\|id>` | Переключить чат на сессию этого чата |
| `/stop` | Прервать текущий ответ |
| `/model [list\|<prov> <mod>]` | Выбор модели |
| `/role [name]` | Сменить персону/роль |
| `/bind [role]` | Привязать персону к чату/топику |
| `/preset [name]` | Привязать пресет к чату/топику |
| `/lang [en\|zh]` | Язык сообщений бота |
| `/rewind [N]` | Откатить последние N ходов |
| `/fork` | Ответвить сессию |
| `/export` | Экспорт истории в Markdown |
| `/skills` | Список инструментов и навыков |
| `/tools` | Список активных инструментов |
| `/project` | Привязка рабочей директории к топику (`/project bind <path>`) |
| `/memory [add <fact>]` | Просмотр и добавление фактов памяти |
| `/forget <id\|all>` | Удалить факты памяти пользователя |
| `/outbox [retry\|clear]` | Очередь outbox и DLQ |
| `/cost` | Токены и оценка стоимости сессии |
| `/cwd` | Текущая рабочая директория |
| `/files [dir]` | Файловый менеджер рабочей директории |
| `/get <path>` | Скачать файл из рабочей директории |
| `/remind <time> <text>` | Напоминание (например, `/remind 15m Позвонить`) |
| `/cron` | Периодические автономные задачи |
| `/topic <name>` | Создать форум-топик с отдельной сессией |
| `/status` | Статус шлюза и модели |
| `/top` | Ресурсы процесса, uptime, чаты |
| `/app`, `/dashboard` | Открыть Mini App дашборд |
| `/keyboard on\|off` | Клавиатура быстрых действий |
| `/voice on\|off` | Голосовые ответы для пользователя |
| `/tts on\|off\|status` | Синтез речи в этом чате |
| `/mute` / `/unmute` | Выключить/включить доставку в чат |
| `/update [now]` | Проверить или установить обновление плагина |
| `/start` | Приветствие и подключение |
| `/whoami` | Ваш Telegram user ID |
| `/pair CODE` | Подтвердить код сопряжения |
| `/sethome [name]` | Назначить чат/топик именованным home |
| `/home` | Список home-каналов |
| `/setalert` | Назначить канал алертов |
| `/alert [test]` | Статус/тест канала алертов |

## Multi-Transport (Discord и Slack)

Исходящие сообщения можно отправлять в Discord и Slack через Webhook или Bot API:
- **Discord:** `discord.enabled: true`, `webhookUrl` или `botToken`; канал через `chatId` или `default`/`webhook` для webhook-доставки. Вложения поддерживаются для webhook и Bot API.
- **Slack:** `slack.enabled: true`, `webhookUrl` или `botToken`; канал через `chatId`, тред через `threadId`. Поддерживается только текст: запрос с `files` отклоняется с явной ошибкой.

> **Send-only (#236):** Discord и Slack не имеют входящего пути — интерактивные `messenger_ask` и карточки одобрений на них недоступны; `/status` и дашборд помечают их как `send-only`.

## Agent tools и HTTP

- Инструмент `messenger_ask` — вопрос пользователю с инлайн-кнопками; ответ возвращается в ход агента.
- HTTP (при включённых webhooks): `/messenger/send`, `/messenger/ask`, `/messenger/progress`, `/events`.
- Сервис Cordis: `ctx.messenger`.

## Заметки о конфигурации и безопасности

- `sessionScope`: `user` (по умолчанию) или `chat` — изоляция сессий в группах; `/sessions` и `/resume` ограничены владельцем сессии.
- `allowlistMode`: `closed` (по умолчанию, fail-closed) или `open` (только для публичных ботов-ассистентов при пустом allowlist).
- `security.trustProxy`: `false` по умолчанию; включать только за доверенным локальным reverse-proxy. Loopback-запросы требуют закреплённого Host (`localhost` / `127.0.0.1` / `[::1]`); DNS-rebinding домены вида `127.*.evil` отклоняются, включая `POST /update`.
- `/get` и `/files` требуют allowlist и не отдают скрытые (dot) файлы; `agent.cwd` проверяется с защитой от symlink/path traversal.
- `telegram.proxyUrl`, `discord.webhookUrl`, `slack.webhookUrl`, токены и `webhooks.secret` — секреты: `/status` и `/config` отдают только `*Configured`-флаги и маски; пустое значение при сохранении сохраняет текущий секрет. Ошибки разбора прокси также маскируют credentials.
- Архивы ограничены по размерам (фактическая распаковка, не только заголовок ZIP); docx-инфляция ограничена.
- Mini App: `initData` проверяется по HMAC, обязателен `auth_date`, окно 1 час и одноразовый обмен на session-токен (повторный raw `initData` отклоняется); `initData` в URL не принимается. Артефакты выдаются только владельцу чата (администраторы из allowlist видят общие). Read-API принимает только GET, запросы дашборда имеют таймаут. Страница загружает официальный скрипт `https://telegram.org/js/telegram-web-app.js` (обязательный внешний ресурс Telegram).
- HITL-одобрения fail-closed: при `mutations` подтверждение требуется для всех инструментов, кроме распознаваемого read-only allowlist; без цели чата действие отклоняется.
- Дедупликация обновлений Telegram общая для poll и webhook; offset сохраняется между перезапусками.
- SVG-артефакты санитизируются (скрипты, event-атрибуты, `javascript:`/entity-URL, `foreignObject`/`iframe` удаляются); ID артефактов экранируются в HTML.
- Одновременных `ask` — не более 200, таймаут ограничен 10 минутами.
- Длинные ответы делятся по исходному markdown (с учётом fenced-блоков) так, чтобы каждый отправляемый чанк был ≤ лимита Telegram и содержал закрытые теги.
- `telegram.apiRoot` с plain `http` разрешён только для loopback; webhook URL логируется без секретного пути.
- `webhooks.enabled: false` отключает write-маршруты `/messenger/*` и `/events` (404); `webAppEnabled: false` отключает всю Mini App-поверхность (404) и очищает URL/меню.
- Outbox: все мутации (`enqueue`, `flush`, `retryDlq`, `clearDlq`) берут lock и перечитывают диск; DLQ-алерты идут в обход очереди и ограничены по частоте. Ответы пользователю стримятся напрямую и не входят в гарантию outbox.
- `replyMarkup` из `/messenger/send` валидируется по схеме Telegram inline keyboard.
- Файлы состояния (`pairing`, `session-owners`, `outbox`, `scheduled`, `topic-workspaces`, `voice-prefs`, `personas`, `muted`, `chat-tts`, `telegram-offset`) пишутся атомарно (fsync + rename), с `.bak` предыдущей версии, `schemaVersion` и миграциями; повреждённый файл сохраняется как `.corrupt-*` и восстанавливается из `.bak` (включая случай отсутствия основного файла после сбоя).
- Изменения конфигурации применяются точечно: `pollTimeoutSeconds` и транспортные поля пересоздают gateway; `media`, `mediaGroupDebounceMs`, `webAppUrl`/`webAppEnabled`, `commands` и остальные безопасные опции применяются на работающем gateway (с перерегистрацией `setMyCommands` и меню-кнопки).
- `/mute` останавливает всю исходящую доставку в чат (notify bridge, `messenger.send`, HTTP, cron, forum mirror); интерактивный диалог не затрагивается.
- Карточка настроек построена по схеме: редактируются все top-level секции (`enabled`, `defaultLocale`, `internalBaseURL`, `security`, `telegram`, `discord`, `slack`, `webhooks`, `agent`, `media`, `tts`, `memory`), включая webhooks, `security.trustProxy`, статус-индикатор и языковые опции. Секреты write-only; часть тонких настроек (`alerts`/`notifyBridge` поля, массивы `homes`/`commands`, `memory.tokenEnv`) задаётся профилем или командами (`/setalert`, `/home`, `/memory`).
- `sessionList`: `true` — включает `/sessions` и `/resume`.
- `sessionTitleFromChat`: `false` — именовать новые сессии по чату (`TG · @user`, `TG · Group › topic N`).
- `voiceMode`: `mirror` / `always` / `off`; `tts.enabled` / `tts.maxChars`; `notifyBridge`; `memory`.

## Client UI

- Зарегистрированы слоты `plugins.item`, `plugins.row.config` и legacy `settings.plugin.item`.
- Снимок настроек имеет состояния `loading`, `unavailable`, `ready`; при недоступности форма не рисуется, показывается предупреждение.
- Словари `en`/`zh` регистрируются в `ctx.effect`; повторная регистрация обрабатывается безопасно.

## Требования

- DeepSeek Harness web (или совместимый профиль).
- Node.js из установки Harness.
- `ffmpeg` в `PATH` для голосовых заметок из не-Opus TTS (опционально).

## Лицензия

MIT © GooDAnDReaDY
