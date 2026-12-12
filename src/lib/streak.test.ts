import { describe, expect, it } from 'vitest'
import { computeStreak, dayTotals } from './streak'
import type { SavedSession } from './types'

function session(day: string, minutes: number): SavedSession {
  return {
    id: `s-${day}-${minutes}`,
    vegetableId: 'olive',
    activityId: 'act_general',
    durationMin: minutes,
    startedAt: `${day}T09:00:00.000Z`,
    endedAt: `${day}T09:05:00.000Z`,
    status: 'saved',
  }
}

describe('computeStreak', () => {
  it('counts consecutive qualifying days including today', () => {
    const days = dayTotals([session('2026-12-08', 60), session('2026-12-09', 70), session('2026-12-10', 60)])
    expect(computeStreak(days, 60, '2026-12-10')).toBe(3)
  })
  it('counts back from yesterday when today has not reached the milestone', () => {
    const days = dayTotals([session('2026-12-08', 60), session('2026-12-09', 60), session('2026-12-10', 10)])
    expect(computeStreak(days, 60, '2026-12-10')).toBe(2)
  })
  it('resets to 0 on a break, never negative', () => {
    const days = dayTotals([session('2026-12-08', 60), session('2026-12-10', 60)])
    expect(computeStreak(days, 60, '2026-12-10')).toBe(1)
    expect(computeStreak([], 60, '2026-12-10')).toBe(0)
  })
  it('uses the first milestone as the threshold', () => {
    const days = dayTotals([session('2026-12-09', 30), session('2026-12-10', 30)])
    expect(computeStreak(days, 60, '2026-12-10')).toBe(0)
    expect(computeStreak(days, 30, '2026-12-10')).toBe(2)
  })
})

describe('dayTotals', () => {
  it('groups by the day the session started (midnight rule)', () => {
    const days = dayTotals([session('2026-12-09', 5), session('2026-12-09', 10), session('2026-12-10', 60)])
    expect(days).toEqual([
      { day: '2026-12-09', minutes: 15 },
      { day: '2026-12-10', minutes: 60 },
    ])
  })
})
