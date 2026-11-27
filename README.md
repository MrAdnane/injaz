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
- **Status:** v1.0.0 — deploy-ready (Dockerfile + `vercel.json` added).
  **Not deployed yet, no live demo link.**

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

## Deploy

Deploy in this order — backend first, then frontend, then point the backend
at the frontend. Nothing here was deployed yet; these are the exact steps.

### A. Backend API — SnapDeploy (or Railway, same Dockerfile)

The backend ships with `backend/Dockerfile` (PHP 8.3 + Apache, multi-stage)
and `backend/.dockerignore`. The image is host-agnostic: it reads `$PORT`,
waits for MySQL, runs `php artisan migrate --force` at container start
(never at build time), caches config/routes/views, then serves the API.

1. **Create the MySQL service/container first** (SnapDeploy: add a MySQL
   container, or Railway: add a MySQL service). Note its host, port,
   database, username, and password. Use a strong, generated password —
   never the simple keyboard-pattern password from local dev.
2. **Create the Laravel container from this repo** — SnapDeploy: new
   container → connect GitHub repo `MrAdnane/injaz` → Dockerfile path
   `backend/Dockerfile`, context `backend/` (or repo root with that
   Dockerfile path, per the host's form). Railway: new service → deploy
   from GitHub repo → set the root directory to `backend/`.
3. **Set these environment variables on the backend container/service**
   (all values are examples — use the real ones from step 1 and your
   `APP_KEY`, generated locally with `php artisan key:generate --show`):

   ```env
   APP_NAME=INJAZ
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=base64:PASTE_YOUR_GENERATED_KEY_HERE
   APP_URL=https://<your-api-domain>
   DB_CONNECTION=mysql
   DB_HOST=<mysql-host>            # SnapDeploy: the MySQL container's internal host
   DB_PORT=3306
   DB_DATABASE=injaz
   DB_USERNAME=<mysql-user>
   DB_PASSWORD=<strong-generated-mysql-password>
   FRONTEND_URL=https://<your-frontend-domain>   # set after step B, then redeploy
   SANCTUM_STATEFUL_DOMAINS=<your-frontend-domain-without-https://>
   ```

   > **⚠️ CORS gotcha (the Vera lesson):** the API only accepts requests
   > from origins listed in `FRONTEND_URL` (`config/cors.php`). If the
   > frontend domain is not in the backend env vars (and the backend
   > redeployed after adding it), the app shows "Failed to fetch"
   > and no data loads — even though the API itself is healthy. Always set
   > `FRONTEND_URL` + `SANCTUM_STATEFUL_DOMAINS` to the real Vercel domain
   > and redeploy/restart the backend after the frontend goes live.
4. **Check it:** open `https://<your-api-domain>/api/health` — it must
   return `{"status":"ok"}`. If it returns 500, check the container logs:
   the entrypoint fails fast with a clear message when `APP_KEY` is missing
   or MySQL never becomes ready.
5. **MySQL note:** all migrations are MySQL-compatible, but the MySQL
   switch was only exercised on SQLite locally — no local MySQL server was
   available here. Watch the first deploy's migration logs.

### B. Frontend — Vercel

1. Vercel → Add New → Project → import `MrAdnane/injaz`.
2. **Root Directory: `frontend`** (the repo root is not the app — the
   React app lives in `frontend/`).
3. Framework Preset: Vite. Build Command: `npm run build`.
   Output Directory: `dist`. (`frontend/vercel.json` already sets these
   plus the SPA rewrites, so the form should match it.)
4. **Environment variable:**

   ```env
   VITE_API_URL=https://<your-api-domain>/api
   ```

   Use the real API domain from step A (with `/api` at the end).
   This is baked in at build time — changing it needs a redeploy.
5. Deploy. Open the Vercel URL — the app must load and show the login page.
   **SPA rewrite gotcha (also from Vera):** without `frontend/vercel.json`,
   refreshing or opening `/products`-style deep links (`/focus`, `/stats`,
   …) returns Vercel's 404. The rewrites send every path to `/index.html`,
   so React Router handles it.
6. **Now go back to step A.3:** set `FRONTEND_URL` and
   `SANCTUM_STATEFUL_DOMAINS` to this Vercel domain and redeploy/restart
   the backend. Then register a fresh account on the live site and complete
   one short Focus session — points and the first fruits must appear.

### Env-var checklist (copy this when deploying)

| Service | Variable | Example / note |
|---|---|---|
| Backend | `APP_ENV` | `production` |
| Backend | `APP_DEBUG` | `false` |
| Backend | `APP_KEY` | `base64:...` — generate, never reuse the local dev key |
| Backend | `APP_URL` | `https://<api-domain>` |
| Backend | `DB_CONNECTION` | `mysql` |
| Backend | `DB_HOST` / `DB_PORT` | MySQL host / `3306` |
| Backend | `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | From the MySQL service; strong generated password |
| Backend | `FRONTEND_URL` | `https://<vercel-domain>` — set after frontend deploy |
| Backend | `SANCTUM_STATEFUL_DOMAINS` | `<vercel-domain>` (no `https://`) |
| Frontend | `VITE_API_URL` | `https://<api-domain>/api` |

### Switch to MySQL locally (not for deploy — deploy uses the Docker env vars above)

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
