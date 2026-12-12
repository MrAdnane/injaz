import type { SavedSession } from './types'
import { dayKey, dayKeyForSession } from './time'
import { dayTotals } from './streak'

export interface DailyAverage { totalMinutes: number; days: number; average: number }
export interface WorkingDaysAverage { totalMinutes: number; workingDays: number; average: number }
export interface ChartDay { day: string; minutes: number }
export interface FavoriteVegetable { id: string; englishName: string; count: number; totalMinutes: number }

function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function addDays(day: string, delta: number): string {
  const date = parseDay(day)
  date.setDate(date.getDate() + delta)
  return dayKey(date)
}
function daysBetweenInclusive(from: string, to: string): number {
  const ms = parseDay(to).getTime() - parseDay(from).getTime()
  return Math.max(1, Math.round(ms / 86400000) + 1)
}

/** Daily average since first use, INCLUDING zero days in the denominator. */
export function dailyAverageSinceFirstUse(
  sessions: SavedSession[],
  firstUseDate: string | null,
  today: string = dayKey(new Date()),
): DailyAverage {
  const totalMinutes = sessions.reduce((s, x) => s + x.durationMin, 0)
  if (!firstUseDate || sessions.length === 0) return { totalMinutes, days: 0, average: 0 }
  const days = daysBetweenInclusive(firstUseDate, today)
  return { totalMinutes, days, average: totalMinutes / days }
}

/**
 * Average over working days in the last 7 calendar days (today included),
 * EXCLUDING zero days from the denominator.
 */
export function last7WorkingDaysAverage(
  sessions: SavedSession[],
  today: string = dayKey(new Date()),
): WorkingDaysAverage {
  const window = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)))
  const totals = dayTotals(sessions).filter((d) => window.has(d.day) && d.minutes > 0)
  const totalMinutes = totals.reduce((s, d) => s + d.minutes, 0)
  const workingDays = totals.length
  return { totalMinutes, workingDays, average: workingDays ? totalMinutes / workingDays : 0 }
}

/** Last 7 calendar days, oldest first, zero days included as 0. */
export function last7Days(sessions: SavedSession[], today: string = dayKey(new Date())): ChartDay[] {
  const byDay = new Map(dayTotals(sessions).map((d) => [d.day, d.minutes]))
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6)
    return { day, minutes: byDay.get(day) ?? 0 }
  })
}

/** All-time ranking by completed count; ties: total minutes, then English name A-Z. All vegetables listed. */
export function favoriteVegetables(
  sessions: SavedSession[],
  vegetables: { id: string; englishName: string }[],
): FavoriteVegetable[] {
  const rows = vegetables.map((v) => {
    const mine = sessions.filter((s) => s.vegetableId === v.id)
    return {
      id: v.id,
      englishName: v.englishName,
      count: mine.length,
      totalMinutes: mine.reduce((s, x) => s + x.durationMin, 0),
    }
  })
  return rows.sort((a, b) =>
    b.count - a.count || b.totalMinutes - a.totalMinutes || a.englishName.localeCompare(b.englishName),
  )
}

export function activityTotals(sessions: SavedSession[], activityId: string): { totalMinutes: number; count: number } {
  const mine = sessions.filter((s) => s.activityId === activityId)
  return { totalMinutes: mine.reduce((s, x) => s + x.durationMin, 0), count: mine.length }
}

/** Earliest session start day (midnight rule), or null when there are no sessions. */
export function earliestSessionDay(sessions: SavedSession[]): string | null {
  if (!sessions.length) return null
  return sessions.map((s) => dayKeyForSession(s.startedAt)).sort()[0]
}
