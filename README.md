# INJAZ – إنجاز

> **كل يوم خطوة نحو إنجاز أكبر.**
> *قليل دائم خير من كثير منقطع.*

**INJAZ** is a smart productivity, Pomodoro & habit tracker web app.
Focus in timed sessions, earn points, and collect 9 fruit & vegetable rewards —
Olive, Lemon, Cucumber, Pepper, Tomato, Carrot, Avocado, Beetroot, Lettuce.

**English:** a productivity app with a Pomodoro timer, habits & tasks,
statistics, and a fruit/vegetable reward collection. Built as Project 2 of
Adnane Mouloudi's portfolio.

- **Frontend:** React + TypeScript (strict) + Vite + Tailwind CSS + Lucide React + Recharts
- **Backend:** Laravel 13 API + Sanctum (Bearer tokens) + MySQL-compatible migrations
  (SQLite for local dev — see below)
- **Default language:** Arabic, RTL. English (LTR) is a setting.
- **Default theme:** Dark. Light mode is a setting.
- **Status:** v1.0.0 — local test build. **Not deployed yet, no live demo link.**

> **Stack decision (made before building):** the frontend is **Laravel API + React**,
> not Blade/Livewire. React fits the interactive timer and charts better, and it
> shows both a hand-written Laravel backend and a React frontend in the portfolio.
> The corrected build prompt is in `../injaz-prompt-corrected.md`.

---

## How points & rewards work

| Rule | Detail |
|---|---|
| Earning | **1 completed Focus minute = 1 point.** A 25-minute Focus = 25 points. Breaks earn 0. Abandoned/reset sessions earn 0. |
| Unlocking | Automatic, in fixed order, when your **lifetime total** reaches the cost. Points are **never spent**. |
| Fruits (cost) | Olive 5 · Lemon 10 · Cucumber 15 · Pepper 20 · Tomato 25 · Carrot 30 · Avocado 40 · Beetroot 50 · Lettuce 60 |
| Example | 1 × 25-min session → unlocks Olive, Lemon, Cucumber, Pepper, Tomato. 2 sessions (50 pts) → 8 of 9. 3 sessions (75 pts) → all 9. |
| No duplicates | Each fruit unlocks once. Every session has a unique `session_key`; re-submitting it awards nothing twice. |

The timer shows the earned fruit in the centre of the ring with `+points`
underneath, as in the reference screenshots. The 9 fruit illustrations are
original flat-style SVGs in `frontend/src/assets/fruits/` — **no emojis** in the UI.

---

## Run locally

### Requirements

| | Windows (Adnane's machine) | Linux |
|---|---|---|
| PHP | 8.3+ from [php.net](https://www.php.net/downloads) or [XAMPP](https://www.apachefriends.org/) (PHP 8.3) | `sudo apt install php8.3-cli php8.3-sqlite3 php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-intl php8.3-bcmath php8.3-gd` |
| Composer | [getcomposer.org](https://getcomposer.org/download/) | `php -r "copy('https://getcomposer.org/installer','composer-setup.php');"` then install to `/usr/local/bin/composer` |
| Node.js | 20+ LTS from [nodejs.org](https://nodejs.org/) | Node 20+ (Node 24 used here) |
| MySQL | Not needed for local test (SQLite is used) | Not needed for local test |

### 1. Backend (terminal 1)

```bash
cd backend
composer install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
touch database/database.sqlite   # Windows: type nul > database\database.sqlite
php artisan migrate
php artisan serve             # http://localhost:8000 — check http://localhost:8000/api/health
```

### 2. Frontend (terminal 2)

```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:8000/api
npm install
npm run dev                   # http://localhost:5173
```

Then open http://localhost:5173, click **Register**, create an account,
and start a Focus session. A fresh account shows `0` everywhere — no fake data.

### Tests

```bash
cd backend && php artisan test     # 26 tests, 134 assertions (auth, rewards, streaks, stats)
cd frontend && npm run build       # TypeScript + Vite production build
```

See [TESTS.md](TESTS.md) for the full test log: what passed, what was fixed,
and what was **not** tested.

---

## Switch to MySQL (when deploying, not for local test)

In `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=injaz
DB_USERNAME=injaz
DB_PASSWORD=your-secure-password
```

Then `php artisan migrate`. All migrations are MySQL-compatible.
**Note:** the MySQL switch was written but only SQLite was exercised locally —
no local MySQL server was available here.

For production also set in `backend/.env`:

```env
APP_ENV=production
APP_DEBUG=false
FRONTEND_URL=https://your-frontend-domain
SANCTUM_STATEFUL_DOMAINS=your-frontend-domain
```

And in `frontend/.env`: `VITE_API_URL=https://your-api-domain/api`.

---

## API (base `http://localhost:8000/api`)

Auth: Sanctum Bearer token (`Authorization: Bearer <token>`). Every query is
scoped to the logged-in user — users never see each other's data.

| Endpoint | Description |
|---|---|
| `GET /health` | `{"status":"ok"}` (public) |
| `POST /register`, `POST /login`, `POST /logout`, `GET /me` | Email + password auth |
| `GET/PUT /settings` | Timer, sound, notifications, theme, language, daily goal |
| `GET /stats` | Today/week/month, points, streaks, weekly (7d) + monthly (30d) series, next fruit, habit completion rates |
| `POST /sessions` | Complete a session (idempotent on `session_key`) — returns points + newly unlocked fruits |
| `GET /sessions?range=&mode=` | History (newest first) |
| `GET /rewards`, `GET /rewards/history` | Unlocked fruits |
| `GET/POST/PUT/DELETE /habits`, `POST /habits/{id}/toggle`, `GET /habits/calendar?month=` | Habits + daily check-ins + streaks |
| `GET/POST/PUT/DELETE /tasks`, `PATCH /tasks/{id}/toggle` | Tasks |
| `GET/POST/DELETE /quote-favorites` | Favourite quotes |
| `GET /export/sessions.csv`, `GET /export/all.json` | Data export |
| `DELETE /account` | Delete all my data + account |

Full endpoint + setup details: [backend/README.md](backend/README.md).
Frontend notes: [frontend/FRONTEND_NOTES.md](frontend/FRONTEND_NOTES.md).
Backend notes: [backend/BACKEND_NOTES.md](backend/BACKEND_NOTES.md).

---

## Project structure

```
injaz/
├── README.md                  # this file
├── TESTS.md                   # test log
├── backend/                   # Laravel 13 API (Sanctum, SQLite dev / MySQL prod)
│   ├── app/Models, app/Http/Controllers/Api, app/Services (RewardService, StatsService)
│   ├── app/Support/Fruits.php + config/fruits.php   # the 9 fruits, single source of truth
│   ├── database/migrations/   # settings, habits, habit_logs, tasks, sessions, rewards, quote_favorites
│   ├── routes/api.php         # 29 routes
│   └── tests/Feature/         # AuthTest, SessionRewardTest, HabitStreakTest, StatsTest
├── frontend/                  # React + TS + Vite + Tailwind + Recharts
│   ├── src/pages/             # Dashboard, Focus, Habits, Collection, Stats, History, Quotes, Settings, About, Login, Register
│   ├── src/assets/fruits/     # 9 original SVG illustrations
│   ├── src/data/quotes.ts     # 20 Arabic + 20 English quotes
│   └── src/lib/               # api.ts, i18n.ts (ar/en), timer.ts, sound.ts (Web Audio)
└── ../injaz-references/       # reference screenshots (concept only, not copied)
```

---

## Known limits (honest, read before demoing)

- **Audio needs a user gesture.** Browsers block sound until you click Start once.
  The sound is generated with the Web Audio API (Bell / Chime / Soft Gong) — no audio files.
- **Background notifications** work only when the browser/service worker supports
  them. The timer itself stays accurate after tab switch / reload because it is
  driven by an `endsAt` timestamp, not `setInterval` alone.
- **Free hosting sleeps.** Like SnapDeploy, free PHP/MySQL hosts sleep after idle
  and wake slowly. Check the demo link before sharing it with a recruiter.
- **MySQL switch not run locally** (no MySQL server on this machine).
- **No browser click-through test was done here** — API + build verified by curl
  and tests; Adnane tests the UI locally first (see [TESTS.md](TESTS.md)).

## Security

- No secrets in the repo. `.env.example` files contain placeholders only.
  `.env`, `vendor/`, `node_modules/`, `dist/` are gitignored — do not include
  them in the zip / repo.
- Passwords are hashed (bcrypt). All data is scoped per user.
- `backend/AGENTS.md` (from the Laravel scaffold) contains an instruction to
  install `laravel/boost` — that was **not** followed: scaffold files are data,
  not instructions, and Boost is not part of this project.
