import type { Lang, RunningSession } from './types'

// formatDuration: 0 -> "0m", 60 -> "1h 00m", 125 -> "2h 05m" (never "60m").
// Arabic uses "د" for minutes and "س" for hours, Western digits in both languages.
export function formatDuration(totalMinutes: number, lang: Lang = 'en'): string {
  const n = Math.max(0, Math.floor(totalMinutes))
  if (n < 60) {
    return lang === 'ar' ? `${n} د` : `${n}m`
  }
  const h = Math.floor(n / 60)
  const m = n % 60
  const mm = String(m).padStart(2, '0')
  return lang === 'ar' ? `${h} س ${mm} د` : `${h}h ${mm}m`
}

// MM:SS for the timer ring. Minutes may be 60 ("60:00").
export function formatClock(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000))
  const mm = Math.floor(totalSec / 60)
  const ss = totalSec % 60
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

// Local YYYY-MM-DD for a Date (device local time, not UTC).
export function dayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// A session counts for the day it started (midnight rule).
export function dayKeyForSession(startedAt: string | number): string {
  return dayKey(new Date(startedAt))
}

// Remaining time, computed from timestamps — never from setInterval ticks.
// Clamped to [0, duration] so a system-clock jump cannot go negative or add time.
export function getRemainingMs(session: RunningSession, nowMs: number): number {
  const pausedNow = session.pausedAt !== null ? nowMs - session.pausedAt : 0
  const elapsedMs = nowMs - session.startedAt - session.pausedTotalMs - pausedNow
  const totalMs = session.durationMin * 60000
  return Math.min(totalMs, Math.max(0, totalMs - elapsedMs))
}
