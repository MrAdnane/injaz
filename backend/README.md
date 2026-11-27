# INJAZ – إنجاز — Backend API

Laravel 13 API for INJAZ, a smart productivity / Pomodoro / habit tracker with a
fruit & vegetable reward system. JSON only, Sanctum Bearer-token auth.
React frontend lives in `../frontend/` and talks to this API.

Base URL (local dev): `http://localhost:8000/api`

## The reward rule

1 focus minute = 1 point. Breaks earn 0 points. Points are never spent — the
lifetime total only grows. When the total first reaches a fruit's cost, that
fruit unlocks automatically, in fixed order, once only.

| # | Fruit | Arabic | Cost |
|---|---|---|---:|
| 1 | Olive | زيتون | 5 |
| 2 | Lemon | ليمون | 10 |
| 3 | Cucumber | خيار | 15 |
| 4 | Pepper | فلفل | 20 |
| 5 | Tomato | طماطم | 25 |
| 6 | Carrot | جزر | 30 |
| 7 | Avocado | أفوكادو | 40 |
| 8 | Beetroot | شمندر | 50 |
| 9 | Lettuce | خس | 60 |

The list lives in exactly one place — `config/fruits.php`, read through
`App\Support\Fruits`. No cost is hardcoded anywhere else.

Every completed session carries a client-generated UUID `session_key`
(created when the timer starts). Posting the same `session_key` twice returns
the same result with HTTP 200 and creates no second row, no extra points and
no duplicate rewards. The insert + reward award run in one DB transaction.

## Setup (local dev, SQLite)

```bash
composer install
cp .env.example .env        # then set APP_KEY (see below)
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve --port=8000
```

`.env` already uses `DB_CONNECTION=sqlite` for local dev. No seed data for
users — no fake demo user exists in production code.

## Switch to MySQL

In `.env` (never commit real values — `.env.example` has placeholders only):

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=injaz
DB_USERNAME=injaz
DB_PASSWORD=your-secure-password
```

Then `php artisan migrate`. All migrations use MySQL-compatible schema
(no SQLite-only or Postgres-only SQL).

## API endpoints

Auth — `POST /api/register`, `POST /api/login`, `POST /api/logout`,
`GET /api/me`. Everything else needs `Authorization: Bearer <token>`.

| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/health` | Public. `{"status":"ok"}` |
| GET/PUT | `/api/settings` | Defaults when none saved; ranges validated |
| GET | `/api/stats` | Today, points, streaks, weekly, next fruit |
| GET/POST | `/api/sessions` | `?range=today\|7d\|30d\|all&mode=...`; POST is idempotent by `session_key` |
| GET | `/api/rewards`, `/api/rewards/history` | Unlocked only; history newest first |
| GET/POST/PUT/DELETE | `/api/habits` | With `completed_today` + `current_streak` |
| POST | `/api/habits/{id}/toggle` | `{date?}` — flips that day's log |
| GET | `/api/habits/calendar?month=YYYY-MM` | Logs for the month |
| GET/POST/PUT/DELETE | `/api/tasks` | With `focus_minutes` per task |
| PATCH | `/api/tasks/{id}/toggle` | Flips `completed` |
| GET/POST/DELETE | `/api/quote-favorites` | `POST {quote_id}`; `DELETE /{quote_id}` |
| GET | `/api/export/sessions.csv` | CSV download |
| GET | `/api/export/all.json` | Full JSON export |
| DELETE | `/api/account` | Deletes ALL the user's data, then the user |

All day boundaries use the `Africa/Casablanca` timezone
(`config/app.php`). Validation errors return HTTP 422 with
`{message, errors}`. Every query is scoped to `auth()->id()` — a user never
sees another user's rows (covered by tests).

## CORS

`config/cors.php` allows `http://localhost:5173` and `http://127.0.0.1:5173`
plus whatever `FRONTEND_URL` is set to in `.env` (set it to the Vercel URL
when the frontend is deployed). Token auth is Bearer; no cookies are needed.

## Tests

```bash
php artisan test
```

Feature tests in `tests/Feature/` (RefreshDatabase, SQLite `:memory:`):
`AuthTest`, `SessionRewardTest`, `HabitStreakTest`. See `BACKEND_NOTES.md`
for the latest counts and the curl verification log.

## Notes for the curious

- The framework's session-driver table was renamed from `sessions` to
  `web_sessions` (`SESSION_TABLE=web_sessions` in `.env`), because the
  Pomodoro feature owns the `sessions` table. See the comment in
  `database/migrations/0001_01_01_000000_create_users_table.php`.
- `App\Services\RewardService` holds the unlock logic;
  `App\Services\StatsService` computes stats, streaks and the weekly chart —
  all from the `sessions`/`rewards`/`habit_logs` tables, never faked.
