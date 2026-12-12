import type { DayTotal, SavedSession } from './types'
import { dayKey, dayKeyForSession } from './time'

// Group saved sessions by the day they started (midnight rule).
export function dayTotals(sessions: SavedSession[]): DayTotal[] {
  const map = new Map<string, number>()
  for (const s of sessions) {
    const day = dayKeyForSession(s.startedAt)
    map.set(day, (map.get(day) ?? 0) + s.durationMin)
  }
  return [...map.entries()]
    .map(([day, minutes]) => ({ day, minutes }))
    .sort((a, b) => (a.day < b.day ? -1 : 1))
}

function addDays(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number)
  const date = new Date(y, m - 1, d + delta)
  return dayKey(date)
}

// Consecutive calendar days with at least `firstMilestone` minutes.
// If today already reached it, today counts; otherwise count back from yesterday.
// A missing / short day breaks the streak. Never negative.
export function computeStreak(
  days: DayTotal[],
  firstMilestone: number,
  today: string = dayKey(new Date()),
): number {
  const byDay = new Map(days.map((d) => [d.day, d.minutes]))
  let anchor = today
  if ((byDay.get(today) ?? 0) < firstMilestone) {
    anchor = addDays(today, -1)
  }
  let streak = 0
  let cursor = anchor
  while ((byDay.get(cursor) ?? 0) >= firstMilestone) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}
