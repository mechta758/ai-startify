# BIRGE · AI Startify

Кликабельный MVP команды **Blue Chips** для кейса AI Startify «Women in Entrepreneurship» (ЦУР 5), кейс-чемпионат SDG Legion AlmaU × AI Startify, 28.11.2026.

BIRGE (каз. «вместе») — это не отдельный сервис. Это набор механик внутри экосистемы AI Startify: Academy → Incubator → xVenture → Founders League / National Founder Cup → Hubble → Ambassadors. Отбор остаётся анонимным, критерии одинаковы для всех. Механики доступны всем, но сильнее всего помогают девушкам.

## Запуск

```bash
npm install                 # если ~/.npm принадлежит root: npm_config_cache=~/.npm-cache-user npm install
npm run web                 # web: http://localhost:8081
npx expo start              # Expo Go: отсканировать QR (телефон в той же Wi-Fi)
npm run api                 # локальный LLM-прокси на :8787 (ключ из .env)
```

`.env` (не коммитится):

```
ANTHROPIC_API_KEY=sk-ant-...      # только сервер (api/llm.ts / server/dev.ts)
ANTHROPIC_MODEL=                  # по умолчанию claude-opus-5-5
EXPO_PUBLIC_DATA_SOURCE=mock      # mock | http
```

`.env.local`: `EXPO_PUBLIC_API_BASE=http://localhost:8787`. Клиент в dev ходит в локальный прокси, на web в продакшене — на тот же домен.

Деплой: `vercel deploy --prod` (см. `vercel.json`). Сборка: `expo export -p web` → `dist/`. Функция `api/llm.ts` — LLM-прокси. Ключ задаётся переменной окружения `ANTHROPIC_API_KEY` в Vercel.

## Сценарий для жюри

Кнопка **«Демо-режим»** в шапке сбрасывает данные и ведёт по 9 шагам: воркшоп на педфаке → регистрация и подруга → ментор за 15 минут → Co-founder Match → авто-заявка на Cup → Pitch Shield → Quality Coach 54 → 81 → зеркальный тест → дашборд. Любой шаг открывается сразу: `/seed?step=N`.

Переключатель **роли** в шапке: Участница / Амбассадорка / Бизнес-ангелица / Админ AI Startify. Языки интерфейса: RU / KZ / EN / UZ. Есть тёмная тема.

## Архитектура

```
src/app/            Expo Router — экраны (web + iOS/Android)
  index             главная участницы (Founder Night)
  onboarding        регистрация, пол — необязательно и с пояснением
  squad             сквад 2–3, QR-приглашение, чек-ины
  mentor            ИИ-ментор: 7 шагов → «Проблема» в паспорт
  passport          Startup Passport, готовность, авто-заявка opt-out, «Моя роль»
  quality           Quality Coach: рубрика Cup, 3 слабых места → 1 действие, версии v1→v3, источники советов
  review            peer review между сквадами по рубрике Cup
  pitch             Pitch Shield (xVenture, стиль Telegram), Promotion Ratio, решение комитета
  match             Co-founder Match + пробный спринт 7 дней
  cup               National Founder Cup: этапы, анонимный отбор, таймер
  angels            Круг бизнес-ангелиц: офис-часы, приз ангелиц, Hubble, трекер 3 мес.
  ambassador        воркшопы на не-IT факультетах, QR с меткой, начисления
  admin/index       гендерный дашборд: воронка, город × пол, A/B opt-in/out, сценарии, бюджет, метрики качества
  admin/mirror      зеркальный тест ИИ (Айгерим / Айдос / нейтрально, gender-blind)
  marketplace, more, seed
src/services/       слой данных (адаптеры)
  types.ts          ProjectsAPI, UsersAPI, CupAPI, LLMService
  mock/             демо-реализация
  http/             заготовка под реальный API AI Startify (при недоступности — fallback в mock)
  llm/              клиент → /api/llm → zod-валидация → кэш → правила (rules.ts)
src/store/          zustand + persist (AsyncStorage/localStorage), quality.ts — рубрика и версии
src/theme/tokens.ts дизайн-токены (светлая и тёмная тема), см. docs/design-research.md
api/llm.ts          Vercel Function — серверный LLM-прокси (Claude, structured outputs)
server/llm-core.ts  промпты, JSON-схемы, вызов Anthropic SDK; server/dev.ts — локальный запуск
```

### Как подключить реальный API AI Startify

1. Установить `EXPO_PUBLIC_DATA_SOURCE=http` и `EXPO_PUBLIC_STARTIFY_API=https://…`.
2. Сопоставить условные эндпоинты в `src/services/http/index.ts` с фактическим API: проекты и паспорт, балл AI-анализа, сквады, ангелицы, воронка `groupBy=city,gender`, рубрика Cup, Hubble.
3. Экраны не меняются: они работают только через интерфейсы из `src/services/types.ts`.
4. Балл AI-анализа: если `ProjectsAPI.aiScore()` возвращает число, шкала готовности использует его. Иначе действует правило «6 разделов × 12,5% + peer review 25%».

### LLM

- Только через серверный прокси. Ключ никогда не попадает в клиентский бандл (нет префикса `EXPO_PUBLIC_`).
- Модель возвращает строгий JSON (`output_config.format` + JSON Schema). Он дополнительно валидируется zod: Pitch Shield `{question_type, answer_type, feedback, rewritten_answer, score}`.
- Включён серверный fallback при отказе модели (`fallbacks: "default"`).
- Нет ключа, сети или ответ невалиден → кэш заранее подготовленных разборов → детерминированные правила по ключевым словам. Демо не падает на Wi-Fi площадки, в интерфейсе видно, откуда ответ: «Claude», «кэш» или «правила».

## Демо-данные

Все люди, проекты, ангелицы, амбассадорки, кандидаты, гранты Hubble, даты Cup — **вымышленные**. В интерфейсе они помечены бейджем «демо-данные». Реальные цифры:

- базовая линия из кейса: доля девушек среди участников — Талдыкорган 31,4%, Уральск 16,7%; среди финалистов — Астана 17,9%, Шымкент 20%;
- финмодель команды: 1 469 → 315 → 95 → 19; бюджет $9 651 из $10 000; $6,6 / $30,6 / $101,6 / $508;
- исследования: He, Kang, Lacetera (PNAS, 2021); Kanze et al. (AMJ, 2018); Healy & Pate (Economic Journal, 2011).

Результаты зеркального теста без ключа — иллюстративный кэш, а не результаты реальных систем AI Startify. Пессимистичный и оптимистичный сценарии — допущение ±30% к базовому.

## Скриншоты

`docs/screenshots/` — ключевые экраны на телефоне (390 px) и десктопе (1440 px).
