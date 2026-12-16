<p align="center"><img src="public/logo.svg" alt="INJAZ logo" width="140"></p>

# INJAZ (إنجاز)

INJAZ is a focus timer I built for myself. You pick a vegetable, count
down its minutes while you work, and add it to today's salad when the
timer finishes. Small sessions, visible progress, no account.

It runs entirely on your device. There is no backend and no sign-up —
your sessions, activities and settings stay in your browser, and you can
export or import them as a JSON file whenever you want.

**Live demo:** https://injaz-focus.vercel.app

## What it does

- 9 vegetables, each with its own session length (Olive is 5 minutes,
  Cabbage is 60)
- A countdown that stays correct if you pause it, reload the page, or
  leave the tab in the background, with the remaining time also shown
  in the browser tab title
- Optional Pomodoro breaks: after saving a session, INJAZ offers a
  short break or a long break (a long break is suggested every
  4 sessions). Breaks never count toward your salad or statistics,
  and you can change the durations or turn breaks off in Settings
- Daily milestones with stars, a streak, and a salad bowl that fills up
  as you earn vegetables
- Activities, so sessions can belong to studying, work, or whatever you
  name them
- Statistics: daily averages, a 7-day chart, and your favorite
  vegetables
- 6 alert sounds generated in code with the Web Audio API — no audio
  files — with volume and vibration settings, plus a notification when
  a session finishes
- English and Arabic. Arabic keeps the same layout as English, with
  only the text translated
- Installable as an app (PWA) and works offline after the first load

## How I built it

React, TypeScript and Vite. The parts that have to be right — timer
math, milestones, streak, statistics, breaks, tab title, storage —
live in pure functions in `src/lib/`, separate from the components,
and are covered by unit tests (35 tests, Vitest).

A few decisions worth mentioning:

- The countdown is computed from timestamps, not by counting timer
  ticks, so pausing, reloading or a sleeping tab cannot drift it.
- A finished session that you have not saved yet survives a reload.
  If the tab that started a session was closed, the next tab can take
  the session over instead of getting stuck.
- Alert playback waits for the browser to unlock audio before
  scheduling any sound. Scheduling into a suspended AudioContext was
  the reason an early version showed a notification but played no
  sound.
- Data is stored in `localStorage` under a versioned key (`injaz-v1`),
  and imports are validated before anything is overwritten.
- The service worker is hand-written instead of adding a PWA plugin,
  which kept the dependency list to React alone.

## Run it locally

```bash
npm install
npm run dev              # http://localhost:5173
npm run dev -- --host    # also open it on your phone, same Wi-Fi,
                         # using the "Network:" address Vite prints
npm test                 # unit tests
npm run build            # production build into dist/
npm run preview          # serve the build (needed to test offline/PWA)
```

## Deploy

No backend, no environment variables, no API URL to configure.
Any static host works. On Vercel: import the repo, framework preset
Vite, root directory `./`, build command `npm run build`, output
directory `dist`.

## Notes

- Fonts use the system font stack; no fonts are loaded from the network.
- Because data lives in the browser, clearing site data clears your
  history — use Export in Settings to keep a backup.
