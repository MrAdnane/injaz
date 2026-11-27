# INJAZ Frontend — Notes

## What was built
React + TypeScript (strict) + Vite + Tailwind v3 (`darkMode: 'class'`) + Lucide React + Recharts, in `~/workspace/injaz/frontend/`. No shadcn CLI — small hand-written shadcn-style `Button / Card / Input / Dialog(Modal)` in `src/components/ui/`.

- **Routes (all 11):** `/login`, `/register`, `/` (Dashboard), `/focus`, `/habits`, `/collection`, `/stats`, `/history`, `/quotes`, `/settings`, `/about`. Protected routes redirect to `/login` when no token; a 401 from any API call also redirects (event `injaz:unauthorized`).
- **API client** (`src/lib/api.ts`): base URL from `VITE_API_URL` (default `http://localhost:8000/api`), token in `localStorage` `injaz_token`, all contract endpoints implemented exactly as specified, including token-authenticated CSV/JSON downloads and typed account delete.
- **Timer** (`src/pages/Focus.tsx`, `src/lib/timer.ts`, `src/lib/sound.ts`): modes focus/short/long with colours `#FACC15 / #F472B6 / #A78BFA`, circular SVG ring, MM:SS, "Focus n of 4", Start/Pause/Resume/Reset, Skip break, End early (confirm, 0 points), optional task dropdown. Accuracy: state `{endsAt, mode, sessionKey, startedAt, taskId, remainingMs, status}` in `localStorage` `injaz_timer`; tick every 250 ms but remaining = `endsAt - Date.now()`. On load a running timer is restored; if `endsAt` passed while closed it completes once (guarded by a completed-keys set + backend idempotency on `session_key`). Pause stores `remainingMs`, resume creates a new `endsAt`. On focus completion: POST `/api/sessions`, celebration modal (unlocked fruit SVGs, CSS confetti, points, random quote), Web Audio sound, browser Notification if granted. Sounds: Bell / Chime / Soft Gong via Web Audio only, no audio files; AudioContext unlocked on first Start click; blocked audio shows a non-blocking notice. Notification permission is asked only from a button (Focus page / Settings), never on load.
- **Fruits:** 9 original flat SVGs in `src/assets/fruits/` (same `viewBox 0 0 64 64`), shared data in `src/data/fruits.ts` — Olive 5, Lemon 10, Cucumber 15, Pepper 20, Tomato 25, Carrot 30, Avocado 40, Beetroot 50, Lettuce 60. No other fruits, no emojis anywhere in the UI (verified by grep).
- **Quotes** (`src/data/quotes.ts`): 20 Arabic + 20 English real quotes (authors only where known, otherwise "—"), including all 8 required Arabic quotes. Quote of the Day is picked by day-of-year (same all day); random, favourite (API), copy, share via `navigator.share` with clipboard fallback, AR/EN/All/Favourites filters.
- **i18n** (`src/lib/i18n.ts`): full ar + en dictionaries for all UI strings; default Arabic RTL, English flips `<html>` to LTR. Language in `localStorage` `injaz_lang` + settings; theme in `localStorage` `injaz_theme` + settings (Dark / Light / System). Tailwind has a custom `light:` variant (`html.light &`).
- **Pages:** Dashboard (welcome + first name + date, Quote of the Day, goal progress, streaks, points, n/9, recent unlocks, 7-day Recharts bar chart, Quick-start); Habits & Tasks (CRUD, daily/weekly + weekdays, 8 icon choices, colours, priority/due date/linked habit, today checklist, streaks from calendar data, month calendar with completion dots); Collection (grid of 9, locked greyed + lock + points-to-unlock, unlocked with date, progress to next, reward history); Statistics (today/7d/30d minutes, sessions, points, n/9, streaks, most productive weekday, bar 7d, area 30d, donut by task); History (range + type filters, table, load-more after 20, CSV export); Settings (all timer/sound/notification/appearance/language/goal/account/data fields, export JSON/CSV, delete with typed `DELETE` / `احذف` confirmation, sign out); About (mission, philosophy, points table of 9, credits, version 1.0.0).
- **Design:** dark charcoal `#121212/#1A1A1A/#1E1E1E`, borders `#2A2A2A`, turquoise `#2DD4BF` + emerald `#10B981`; Tajawal/Cairo + Inter via Google Fonts; sidebar desktop (RTL-aware), bottom nav mobile (5 main + More); skeletons + error states with Retry on data pages; `prefers-reduced-motion` respected.

## Build result
- `npm install` — OK.
- `npm run build` (`tsc -b && vite build`) — **passes**. Output: `dist/index.html` 0.95 kB, CSS 20.31 kB, JS 830 kB (241 kB gzip). One non-fatal warning: chunk > 500 kB (Recharts); code-splitting not done — acceptable for v1.
- `npm run dev` — serves on `http://127.0.0.1:5173/`; `curl` returned **200** for `/` and `/focus` (SPA HTML). Dev server stopped after the check.

## What could NOT be tested (backend was built in parallel)
The Laravel backend did not exist when this frontend was built, so **no API call has been tested against a live backend**. Everything below is implemented against the written contract only and must be verified once the backend is up:
- Auth: register / login / logout / `/me`, 422 validation errors, wrong-password message.
- Settings: GET/PUT round-trip and persistence across logout/login.
- Stats: `/api/stats` shape (`next_fruit`, `next_progress`, `weekly[7]`, `recent_rewards`) — Dashboard/Collection/Stats assume exactly this shape.
- Session completion: POST `/api/sessions` response fields (`points_earned`, `newly_unlocked`, `total_points`) and idempotency on `session_key`; if the backend returns different fields, the celebration falls back to locally computed points (1 pt / focus minute) and no unlocks, and shows an error hint.
- Habits/tasks CRUD + toggle + calendar (`GET /api/habits/calendar?month=`); habit streaks are computed from the loaded month calendar only, so a streak spanning earlier months may undercount until the backend returns more history.
- Rewards list/history, quote favourites, CSV/JSON exports, account delete.
- Timer reload-restore and pause/resume logic were checked by code review only (endsAt-based math), not by a live browser test — no browser click-through was done in this task.
- Stats "Total sessions" card counts focus sessions returned by `/api/sessions?range=30d` (30-day window), not lifetime; the 30-day area chart reuses the 7-day `weekly` series shape from `/api/stats` until the backend provides a 30-day series.
- Habit completion rate (7d/30d) is not shown: no endpoint in the contract returns an aggregate rate, so it was omitted rather than faked.

## Run locally
```bash
cd ~/workspace/injaz/frontend
cp .env.example .env   # VITE_API_URL=http://localhost:8000/api
npm install
npm run dev            # http://localhost:5173
npm run build          # production build in dist/
```
No secrets in the repo (`.env` is gitignored; only the default localhost URL is in `.env.example`).
