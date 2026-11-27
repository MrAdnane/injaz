# INJAZ Backend — Notes (2026-11-27)

Laravel 13.44.1 API, Sanctum Bearer-token auth, SQLite for local dev,
MySQL-ready migrations. Base URL: `http://localhost:8000/api`.

## What was built

### Config & support
- `config/app.php` — timezone set to `Africa/Casablanca`.
- `config/fruits.php` — the 9 fruits in fixed unlock order (Olive 5, Lemon 10,
  Cucumber 15, Pepper 20, Tomato 25, Carrot 30, Avocado 40, Beetroot 50,
  Lettuce 60). Single source of truth.
- `app/Support/Fruits.php` — `all()`, `find()`, `nextAfter()`, `unlockedAt()`.
  Controllers/services use this; no costs hardcoded elsewhere.
- `config/cors.php` — allows `http://localhost:5173`,
  `http://127.0.0.1:5173` and `FRONTEND_URL` from `.env` (set to the Vercel
  URL when deployed). Bearer auth, no cookies.
- `config/sanctum.php` — installed by `php artisan install:api`
  (Sanctum 4.5). `SANCTUM_STATEFUL_DOMAINS` set in `.env`.
- `.env` / `.env.example` — added `FRONTEND_URL`, `SANCTUM_STATEFUL_DOMAINS`,
  `SESSION_TABLE=web_sessions`. Placeholders only, no real secrets.
  `.gitignore` already covers `.env`, `vendor`, `node_modules`.

### Migrations (`database/migrations/`)
- `2026_11_27_210000_create_settings_table.php` — `settings` (user unique FK).
- `2026_11_27_210001_create_habits_tables.php` — `habits`, `habit_logs`
  (UNIQUE habit_id+date).
- `2026_11_27_210002_create_tasks_table.php` — `tasks`.
- `2026_11_27_210003_create_sessions_rewards_quote_favorites_tables.php` —
  `sessions` (session_key UUID UNIQUE), `rewards` (UNIQUE user+fruit),
  `quote_favorites` (UNIQUE user+quote).
- Edited scaffold `0001_01_01_000000_create_users_table.php`: the framework
  session-driver table is now `web_sessions`, not `sessions`, because the
  Pomodoro feature owns the `sessions` table (see README).

### Models (`app/Models/`) — relationships + `$fillable`
`User` (HasApiTokens + relations), `Setting` (defaults + `toPublicArray`),
`Habit` (`isScheduledOn`, `completedOn`, `currentStreak`),
`HabitLog`, `Task` (`focusMinutes`), `Session`, `Reward`, `QuoteFavorite`.

### Services (`app/Services/`)
- `RewardService` — `totalPoints()` (SUM over sessions, never stored) and
  `awardForSession()` (unlock every fruit with cost <= total, once only).
- `StatsService` — today/weekly minutes, points, next fruit + progress,
  current/longest streak, recent rewards. All from real tables.

### Controllers (`app/Http/Controllers/Api/`) — thin, validation in Form Requests
`AuthController`, `SettingsController`, `StatsController`,
`SessionController` (transactional + idempotent by `session_key`, race-safe
via re-check inside the transaction + unique-key fallback),
`RewardController`, `HabitController`, `TaskController`,
`QuoteFavoriteController`, `ExportController` (CSV + full JSON),
`AccountController` (deletes all user data, then the user).

### Routes (`routes/api.php`) — 29 routes
Health (public), register/login, then `auth:sanctum` group: logout, me,
settings, stats, sessions, rewards, rewards/history, habits (+ toggle,
calendar), tasks (+ toggle), quote-favorites, export CSV/JSON, account.

## Tests — 22 passed, 0 failed (119 assertions)

`php artisan test` — RefreshDatabase, SQLite `:memory:` (phpunit.xml already
set). Run 2026-11-27 ~20:45 UTC after the final fix.

- `tests/Feature/AuthTest.php` (7 tests): register/login/logout, wrong
  password 401, unauthenticated 401, validation 422, duplicate email 422.
- `tests/Feature/SessionRewardTest.php` (7 tests): 25-min focus -> 25 pts +
  Olive/Lemon/Cucumber/Pepper/Tomato; same `session_key` twice -> 200, still
  25 pts, 1 session row, 5 rewards; second session -> 50 pts total, unlocks
  up to Beetroot (8 of 9); break -> 0 pts; second user sees 0 sessions /
  rewards / 0 pts; another user's task_id rejected 422; history
  range/mode filters.
- `tests/Feature/HabitStreakTest.php` (6 tests): 3 consecutive days ->
  streak 3; missed day -> streak 1; toggle twice uncompletes; weekly habit
  (Mondays only) two Mondays -> streak 2 (unscheduled days don't break it);
  missed Monday -> streak 1; calendar month returns logs.

### Bugs found by the tests and fixed
1. Habit toggle used `firstOrNew(['date' => ...])`, but the `date` cast stores
   `Y-m-d 00:00:00` in SQLite, so the lookup never matched and the second
   toggle hit the UNIQUE constraint. Fixed with an explicit `whereDate`
   lookup in `HabitController@toggle` and `Habit::completedOn`.
2. Sanctum's guard caches the authenticated user inside one test, so
   switching users/tokens mid-test kept returning the first user. Fixed in
   the tests with `$this->app['auth']->forgetGuards()` (app code unchanged).
3. Reward ordering tie-break: several fruits unlocked in the same second
   came back in arbitrary order. Added `id` as secondary sort key in
   `StatsService` and `RewardController`.

## Verification — fresh install, fresh DB, live server

```bash
rm -rf vendor && composer install --no-interaction   # exit 0
rm -f database/database.sqlite && touch database/database.sqlite
php artisan migrate:fresh --force                    # all 8 migrations DONE
php artisan test                                     # 22 passed, 0 failed
php artisan serve --port=8000
```

### Curl flow (2026-11-27 ~20:41 UTC; test user deleted afterwards, DB reset)

```bash
curl -s http://localhost:8000/api/health
# {"status":"ok"}

curl -s -X POST http://localhost:8000/api/register \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"Adnane","email":"adnane@example.com","password":"password123","password_confirmation":"password123"}'
# {"user":{"id":1,"name":"Adnane","email":"adnane@example.com"},"token":"1|..."}

curl -s -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"email":"adnane@example.com","password":"password123"}'
# {"user":{"id":1,"name":"Adnane","email":"adnane@example.com"},"token":"2|..."}

KEY=$(python3 -c 'import uuid;print(uuid.uuid4())')   # e.g. a26eb0fb-7886-4716-a60e-c8c0e7fb9d9f
curl -s -X POST http://localhost:8000/api/sessions \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d "{\"session_key\":\"$KEY\",\"mode\":\"focus\",\"started_at\":\"2026-11-27 20:15:00\",\"ended_at\":\"2026-11-27 20:40:00\",\"duration_minutes\":25}"
# 201 {"session":{"id":1,"mode":"focus","duration_minutes":25,"points_earned":25,
#   "reward_fruit_keys":["olive","lemon","cucumber","pepper","tomato"],...},
#   "points_earned":25,"newly_unlocked":["olive","lemon","cucumber","pepper","tomato"],"total_points":25}

# Same session_key again:
# 200, identical body, still total_points 25 (no duplicate row/rewards)

curl -s http://localhost:8000/api/stats -H "Authorization: Bearer $TOKEN"
# {"today_minutes":25,"today_sessions":1,"total_points":25,"collected_count":5,
#  "next_fruit":{"key":"carrot","name_ar":"جزر","name_en":"Carrot","cost":30},
#  "next_progress":{"current":25,"needed":30},"current_streak":1,"longest_streak":1,
#  "weekly":[{"date":"2026-11-21","minutes":0,"sessions":0},...,{"date":"2026-11-27","minutes":25,"sessions":1}],
#  "recent_rewards":[{"fruit_key":"tomato",...},{"fruit_key":"pepper",...},{"fruit_key":"cucumber",...}]}

curl -s http://localhost:8000/api/settings -H "Authorization: Bearer $TOKEN"
# {"focus_minutes":25,"short_break_minutes":5,"long_break_minutes":15,"long_break_interval":4,
#  "auto_transition":false,"sound":"bell","volume":80,"sound_enabled":true,
#  "notifications_enabled":false,"daily_goal_minutes":120,"language":"ar","theme":"dark","display_name":"Adnane"}
```

### Other endpoints smoke-tested live (same session)
- `POST /api/habits` + `POST /api/habits/1/toggle` -> `{"habit_id":1,"date":"2026-11-27","completed":true}`;
  `GET /api/habits` -> `completed_today:true, current_streak:1`.
- `POST /api/tasks` + `PATCH /api/tasks/1/toggle` -> `completed:true, focus_minutes:0`.
- Quote favourites: POST `{"quote_id":"ar-001"}` -> 201, GET lists it, DELETE
  -> `{"message":"Removed from favourites."}`.
- `PUT /api/settings {"focus_minutes":200}` -> **422**; `{"focus_minutes":50}` -> 200.
- `GET /api/export/sessions.csv` -> header + `2026-11-27,focus,"2026-11-27 20:15:00","2026-11-27 20:40:00",25,,25`.
- `GET /api/export/all.json` -> keys `user, settings, habits, habit_logs,
  tasks, sessions, rewards, quote_favorites` (1 session, 5 rewards, 1 habit).
- `GET /api/sessions` without token -> **401**.
- `DELETE /api/account` -> `{"message":"Account and all data deleted."}`;
  token afterwards -> **401** on `/api/me`.

After verification the database was reset (`migrate:fresh`) — it is empty
(0 users/sessions/rewards) and the dev server was stopped. No live demo,
nothing deployed.

## Not tested / known limits
- **MySQL switch not run** — migrations are written MySQL-compatible, but
  only SQLite was exercised (no local MySQL server here). Run `migrate`
  against MySQL before calling it verified.
- **No browser / frontend test** — the React frontend is built in parallel;
  this backend was verified with curl + PHPUnit only. CORS against a real
  Vite dev server (`http://localhost:5173`) has not been exercised yet.
- **No load/race test** — idempotency is transaction + unique-key guarded,
  but simultaneous duplicate POSTs were not load-tested, only reasoned about.
- **Timezone note:** the platform tzdata (2026e) reports
  `Africa/Casablanca` as UTC+0 from 2026-09-20 (Ramadan-related rule) — the
  app follows the platform tzdata consistently, and the runtime's own
  timestamps for the user agree (+00). If the user's real local offset
  differs, "today" boundaries follow whatever the server's tzdata says.
- **No seed data** (by design) and no demo user.
