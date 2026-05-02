# SmartDay — AI-Powered Daily Task Planner
> This file is the permanent project context for Claude Code.
> Read this before helping with any task in this project.

---

## What is SmartDay?

SmartDay is an AI-powered daily task planner and habit tracker for Android.
It uses the Claude API to intelligently schedule tasks based on the user's
history, priorities, and focus hours. It works fully offline and syncs to
the cloud when internet is available.

**Tagline:** "Your smartest day starts here."

---

## Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| Language | TypeScript | Strictly typed JS — like Python with mandatory type hints |
| Framework | React Native + Expo | Cross-platform mobile, no Android Studio needed |
| Local DB | SQLite via expo-sqlite | Offline-first storage, works with no internet |
| Cloud DB | Supabase (PostgreSQL) | Cloud sync + Google auth |
| AI brain | Claude API (claude-sonnet-4-20250514) | Smart task scheduling & suggestions |
| HTTP client | fetch() / axios | API calls to Claude + Supabase |
| Notifications | expo-notifications + FCM | Push reminders, streak alerts |
| Background jobs | expo-background-fetch + expo-task-manager | Cron-like jobs when app is closed |
| Preferences | AsyncStorage | User settings, theme, JWT token |
| Build + deploy | Expo EAS (eas build + eas submit) | Cloud build → Google Play Store |
| IDE | VS Code + Claude Code extension | Development environment |

---

## Architecture — 4 layers

```
┌─────────────────────────────────────────────────────┐
│  LAYER 1 — UI SCREENS (React Native + Expo)         │
│  Home · Planner · Progress · Settings               │
└────────────────────┬────────────────────────────────┘
                     │ user actions
┌────────────────────▼────────────────────────────────┐
│  LAYER 2 — APP LOGIC (TypeScript services)          │
│  TaskManager · AIPlanner · NotificationService      │
│  SyncManager                                        │
└────────────┬──────────────────────────┬─────────────┘
             │ reads/writes             │ sync when online
┌────────────▼───────────┐   ┌─────────▼──────────────┐
│  LAYER 3 — LOCAL       │   │  LAYER 4 — CLOUD        │
│  SQLite (tasks,        │   │  Supabase DB + Auth     │
│  streaks, queue)       │   │  Claude API             │
│  AsyncStorage          │   │  FCM · Expo EAS         │
└────────────────────────┘   └─────────────────────────┘
```

---

## App architecture pattern

**MVVM — Model / View / ViewModel**

- Model — SQLite tables + Supabase cloud DB
- View — React Native screen components (`.tsx` files in `/screens`)
- ViewModel — Custom hooks + context (`/hooks`, `/context`)
- Services — Business logic, API calls (`/services`)

---

## Folder structure

```
SmartDay/
├── CLAUDE.md                    ← You are here
├── app.json                     ← Expo config (package name, version, icon)
├── eas.json                     ← EAS build config
├── tsconfig.json
├── app/
│   ├── _layout.tsx              ← Root navigation layout (wraps AuthProvider)
│   ├── (tabs)/
│   │   ├── index.tsx            ← Home screen
│   │   ├── planner.tsx          ← AI Planner screen
│   │   ├── progress.tsx         ← Progress screen (tabbed)
│   │   └── settings.tsx         ← Settings screen
├── components/
│   ├── TaskRow.tsx              ← Reusable task list item
│   ├── AIInsightCard.tsx        ← Purple AI suggestion banner
│   ├── TimeBlock.tsx            ← Planner time block item
│   ├── HabitRow.tsx             ← Habit row with dots
│   └── StreakBar.tsx            ← Horizontal streak progress bar
├── services/
│   ├── taskService.ts           ← CRUD for tasks (SQLite)
│   ├── aiPlanner.ts             ← Claude API integration
│   ├── notificationService.ts   ← FCM + expo-notifications
│   ├── syncManager.ts           ← Offline-first sync queue
│   └── supabaseService.ts       ← Supabase client + auth
├── db/
│   ├── schema.ts                ← SQLite table definitions
│   └── migrations.ts            ← DB version migrations
├── hooks/
│   ├── useTasks.ts              ← Task state + CRUD hook
│   ├── useStreaks.ts            ← Streak tracking hook
│   └── useSync.ts              ← Sync status hook
├── context/
│   └── AuthContext.tsx          ← Supabase auth state
├── constants/
│   ├── Colors.ts                ← Expo default colors (keep for Themed components)
│   └── theme.ts                 ← SmartDay colors, spacing, typography
└── assets/
    ├── images/icon.png          ← 512x512 app icon
    └── images/splash-icon.png   ← Splash screen
```

---

## Screens — 4 screens, 4 nav tabs

### Screen 1 — Home
**Purpose:** Quick task capture + today's overview
**Nav tab:** Home (leftmost)
**Key UI elements:**
- Greeting header ("Good morning") + date + task count
- Quick-add bar at the top (prominent, dashed border, + FAB button)
- AI Insight card (purple, shows Claude's scheduling suggestion)
- Task list grouped by "Due today" — each row shows:
  - Checkbox (filled green when done)
  - Task title + scheduled time below it
  - Priority badge (high = coral, med = amber, done = gray)
- Bottom navigation bar (4 tabs)

**No** planner-style time blocks here. Home = capture + glance.

---

### Screen 2 — Planner
**Purpose:** AI-generated time-blocked schedule for the day
**Nav tab:** Planner
**Key UI elements:**
- Focus hours pill at the top (e.g. "Focus hours: 9am – 12pm · edit")
  → tapping "edit" opens an inline time picker, NOT settings
- Time block list: each block shows time label + colored card
  - Purple = deep work tasks
  - Teal = meetings / calls
  - Amber = review / admin tasks
  - Gray = breaks / buffers
- "Re-plan with AI" button at the bottom
  → calls Claude API, regenerates the schedule

**No** raw task list here. Planner = time-blocked AI schedule only.

---

### Screen 3 — Progress
**Purpose:** Habits tracking + performance stats (merged into one screen)
**Nav tab:** Progress
**Two tabs inside this screen:**

**Habits tab (default):**
- Summary row: best streak badge + active habits count
- Daily habits list — each row:
  - Checkbox + habit name
  - Streak badge (e.g. "14d")
  - 7 dots (Mon–Sun) filled green = completed, gray = missed
- "+ New habit" button at bottom

**Stats tab:**
- 4 metric cards (2x2 grid): Tasks done, Completion rate, Best streak, Avg focus/day
- Streak progress bars: one per habit, labeled, showing relative length

---

### Screen 4 — Settings
**Purpose:** Account, notifications, AI preferences, app settings
**Nav tab:** Settings (rightmost)
**Sections:**
- Account: signed-in email (from Supabase auth)
- Notifications: Daily reminders, Missed task alerts, Streak reminders
- AI planner: AI suggestions toggle, Work hours
- App: Dark mode toggle
- Sign out button (coral/red, bottom)

---

## Database schema — SQLite (local)

### tasks table
```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,           -- UUID
  title TEXT NOT NULL,
  priority TEXT DEFAULT 'med',   -- 'high' | 'med' | 'low'
  status TEXT DEFAULT 'pending', -- 'pending' | 'done' | 'skipped'
  due_date TEXT,                 -- ISO date string
  scheduled_time TEXT,           -- '09:00' format
  recurrence_rule TEXT,          -- 'daily' | 'weekly' | null
  synced INTEGER DEFAULT 0,      -- 0 = not synced, 1 = synced
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
```

### habits table + habit_logs table + sync_queue table — see db/schema.ts

### AsyncStorage keys
```
'user_jwt'      'user_id'      'theme'         'notif_daily'
'notif_missed'  'notif_streak' 'focus_start'   'focus_end'
'work_start'    'work_end'     'ai_suggestions'
```

---

## AI Planner — how it works

**Endpoint:** `POST https://api.anthropic.com/v1/messages`
**Model:** `claude-sonnet-4-20250514`
**Max tokens:** 1000

Claude returns a JSON array of time blocks. See `services/aiPlanner.ts`.

**Rules for the AI:**
- Deep work tasks always go inside focus hours (9am–12pm default)
- Meetings and admin go outside focus hours
- Always leave a 60-min lunch buffer around noon
- If a task was missed yesterday, bump it to high priority today
- Return only JSON, no prose — parse with `JSON.parse()`

---

## Offline-first sync — how it works

**Golden rule: SQLite always writes first. Cloud syncs second.**

Write to SQLite → log to sync_queue → push to Supabase when online.
Conflict resolution: last-write-wins on `updated_at`.
Max 3 retries per record, exponential backoff.

See `services/syncManager.ts`.

---

## Build + deployment

```bash
# Daily development
npx expo start         # starts dev server — like python manage.py runserver
# scan QR in Expo Go app on Android phone

# Production build (Play Store)
eas build --platform android --profile production
eas submit --platform android

# OTA update (minor fixes, no Play Store review)
eas update --branch production --message "fix: sync bug"
```

---

## Build phases

| Phase | Focus | Status |
|---|---|---|
| Phase 1 | Core: SQLite schema, task CRUD, Home + Planner screens | In progress |
| Phase 2 | AI planner: Claude API, time blocks, recurring tasks | Not started |
| Phase 3 | Notifications + streaks: FCM, WorkManager, Progress screen | Not started |
| Phase 4 | Cloud sync + launch: Supabase, EAS build, Play Store | Not started |

---

## Developer context

- Developer background: Python + backend (APIs, databases)
- New to: React Native, TypeScript, mobile development
- TypeScript ≈ Python with mandatory type hints
- `npm install` ≈ `pip install`
- `npx expo start` ≈ `python manage.py runserver`
- `fetch()` ≈ Python `requests` library
- Supabase uses PostgreSQL — same SQL the developer already knows
- Node.js: use v24 via nvm (`source ~/.nvm/nvm.sh && nvm use 24`)

---

## Code style preferences

- TypeScript strict mode ON
- Functional components only (no class components)
- Custom hooks for all stateful logic (no logic in screen files)
- All API calls wrapped in try/catch with meaningful error messages
- SQLite operations always async/await
- No hardcoded strings — constants in `/constants/` files
- Comments in plain English, not technical jargon

---

## Environment variables (never commit these)

```
EXPO_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
ANTHROPIC_API_KEY=your_claude_api_key_here
```

Store in `.env` file. `.env` is already in `.gitignore`.

---

## When helping with this project, Claude Code should:

1. Always follow the 4-screen structure — never suggest adding a 5th screen
2. Write TypeScript, not JavaScript
3. Use expo-sqlite for all local data — not AsyncStorage for structured data
4. Follow offline-first pattern — SQLite first, Supabase second
5. Keep screen files thin — all logic goes in `/services` or `/hooks`
6. Use the color system from `constants/theme.ts`: purple = AI/deep work, teal = meetings, amber = admin/review, gray = breaks/neutral
7. Ask before installing new dependencies — keep the bundle lean
8. When generating components, match the mockup designs described above
9. All Claude API calls use model `claude-sonnet-4-20250514`
10. Never store the Anthropic API key in client-side code without confirming the user understands the security implications
11. Always activate Node v24 before running npm/expo commands: `source ~/.nvm/nvm.sh && nvm use 24`
