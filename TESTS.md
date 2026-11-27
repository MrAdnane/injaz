# INJAZ — Test Log

Date: 2026-11-27. Built from zero (Laravel 13 API + React frontend).
Nothing deployed. Adnane tests locally first.

## Environment used for verification

- Ubuntu 24.04, PHP 8.3.6 (+ sqlite3, mbstring, xml, curl, zip, intl, bcmath, gd),
  Composer 2.11.3, Node v24.22.1, npm 10.9.4, SQLite (local dev).
- Note: the first `apt-get update` failed on one slow mirror
  (`mirror.cogentco.com`, connection failed) — the install itself then
  succeeded from the cached package lists. PHP/Composer work fine.

## 1. Backend tests — `php artisan test`

**Final result: 26 passed, 0 failed, 134 assertions** (run 2026-11-27, after fixes).

| File | Tests | What it covers |
|---|---|---|
| `tests/Feature/AuthTest.php` | 8 | Register / login / logout, wrong password 401, unauthenticated 401, validation 422, duplicate email 422, **unauthenticated `/me` without `Accept` header returns JSON 401 (regression test)** |
| `tests/Feature/SessionRewardTest.php` | 7 | 25-min focus → 25 pts + unlocks Olive/Lemon/Cucumber/Pepper/Tomato; same `session_key` twice → still 25 pts, 1 session row, no duplicate rewards; 2nd session → 50 pts total, unlocks up to Beetroot (8/9); break → 0 pts; 2nd user sees 0 sessions/rewards/points; another user's `task_id` rejected 422; history range/mode filters |
| `tests/Feature/HabitStreakTest.php` | 6 | 3 consecutive days → streak 3; missed day → streak 1; toggle twice un-completes; weekly habit (Mondays only) two Mondays → streak 2; missed Monday → streak 1; calendar month returns logs |
| `tests/Feature/StatsTest.php` | 3 | Stats returns lifetime `total_sessions`, 7-day `weekly` + 30-day `monthly` series; habit completion rate counts only scheduled days (1/7 = 14%); rate is 0 with no habits |
| Scaffold Example tests | 2 | Laravel default example tests |

Tests use `RefreshDatabase` + SQLite `:memory:`.

## 2. Frontend build — `npm run build`

**Passes** (`tsc -b && vite build`, 2.8s): `dist/index.html` 0.95 kB,
CSS 20.31 kB, JS 830 kB (241 kB gzip). One non-fatal warning: chunk > 500 kB
(Recharts, no code-splitting yet — acceptable for v1).
Two build errors were found and fixed during the build (Arabic-dict literal
typing, one unused variable).

## 3. Live integration (both servers running, then stopped)

- `php artisan serve` (port 8000) + `npm run dev` (port 5173): both returned
  HTTP 200 for `/`, `/focus`, and `/api/health` (`{"status":"ok"}`).
- **CORS preflight** from `http://localhost:5173` → 204 with
  `Access-Control-Allow-Origin: http://localhost:5173`. ✓
- Full curl flow with a test account: register → login → settings defaults
  (25/5/15, interval 4, sound bell, volume 80, goal 120, ar, dark) →
  POST 25-min focus session → **201, 25 points, newly unlocked
  [olive, lemon, cucumber, pepper, tomato]** → re-POST same `session_key` →
  same session id, **total still 25** (no duplicate) →
  `/api/stats`: today 25 min, 1 session, total 25 pts, streak 1, next fruit
  Carrot (30), collected 5/9, weekly 7 entries, monthly 30 entries →
  habit create + toggle 2026-11-27 → stats habit rate 7d = **14%** (1/7) →
  wrong password → 401 → `DELETE /api/account` → token dead.
- Test account + all test data deleted afterwards; database reset with
  `migrate:fresh` — **0 users** in the shipped `database.sqlite`.

## 4. Bugs found and fixed

1. **Habit toggle UNIQUE violation** — `firstOrNew` on the `date` column missed
   because the date cast stores `Y-m-d 00:00:00` in SQLite; fixed with
   explicit `whereDate` lookups.
2. **Sanctum guard caching in tests** — mid-test user switches kept returning
   the first user; fixed in tests with `forgetGuards()` (no app change).
3. **Reward order** — rewards unlocked in the same second came back in
   arbitrary order; added `id` as secondary sort key.
4. **Unauthenticated `/api/me` returned 500 (found in live integration)** —
   without an `Accept` header Laravel tried to redirect to a non-existent web
   `login` route (`Route [login] not defined`). Fixed in
   `bootstrap/app.php` with `redirectGuestsTo(fn () => null)` so the API
   always answers JSON 401; regression test added. Verified live:
   no-`Accept` `/me` → `{"message":"Unauthenticated."}` 401.
5. **Stats gaps (found in review, fixed before delivery)** — the stats
   endpoint had no lifetime session count, no 30-day series, and no habit
   completion rate, so the frontend showed 30-day totals and omitted the rate.
   Added `total_sessions`, `monthly` (30 days), `habit_completion_rate_7d`,
   `habit_completion_rate_30d` to `StatsService`, wired the Stats page to
   them, and made the Habits page prefer the backend's `currentStreak`
   (full history) over the month-calendar estimate. Covered by `StatsTest`.

## 5. What was NOT tested

- **No browser click-through.** No live-browser test of the React UI was done
  here (timer reload-restore / pause-resume, celebration modal, sound,
  notifications, RTL/LTR switch, responsive layouts at 360/768/1280). Timer
  accuracy logic was verified by code review only. **Adnane's local test
  must cover this** — see checklist in §6.
- **MySQL switch not run** — migrations are MySQL-compatible by construction,
  but only SQLite was exercised (no local MySQL server).
- **No load / race test** for simultaneous duplicate session POSTs (transaction
  + unique-key guard is in place, but not load-tested).
- **No deployment test** — nothing deployed, no Vercel/SnapDeploy/Render check.
- Timezone note: platform tzdata (2026e) reports `Africa/Casablanca` as UTC+0
  from 2026-09-20; the app follows platform tzdata consistently.

## 6. Checklist for Adnane's local test

1. `composer install` + `npm install`, then start both servers (see README).
2. Register a new account → Dashboard shows all `0` + empty states.
3. Focus 25 min (or set Focus to 1 min in Settings to test quickly) → points
   +25, 5 fruits unlock, celebration modal, sound plays.
4. Refresh mid-timer → timer resumes with the right remaining time.
5. Habits: create daily + weekly habit, check today, check streak tomorrow.
6. Collection shows 5/9 after one session; History lists the session; Stats
   charts match the numbers by hand.
7. Settings: change language to English (UI flips to LTR), theme to Light,
   sound to Gong, then log out and back in — settings persist.
8. Quotes: favourite one, filter Favourites, copy one.
9. Export CSV/JSON from History/Settings; delete-account flow asks for typing.
