import { describe, expect, it } from 'vitest'
import { dailyAverageSinceFirstUse, last7WorkingDaysAverage, last7Days, favoriteVegetables, activityTotals } from './stats'
import { clampMilestone, isValidMilestones, cleanActivityName } from './settings'
import { validateImportedData, defaultData } from './storage'
import type { SavedSession } from './types'

const s = (day: string, durationMin: number, vegetableId = 'olive', activityId = 'act_general'): SavedSession => ({
  id: `ses_${day}_${durationMin}_${vegetableId}_${Math.random()}`,
  vegetableId, activityId, durationMin,
  startedAt: `${day}T09:00:00`, endedAt: `${day}T09:30:00`, status: 'saved',
})

describe('dailyAverageSinceFirstUse includes zero days', () => {
  it('divides by calendar days inclusive', () => {
    const r = dailyAverageSinceFirstUse([s('2026-12-01', 60), s('2026-12-10', 60)], '2026-12-01', '2026-12-10')
    expect(r).toEqual({ totalMinutes: 120, days: 10, average: 12 })
  })
  it('is zero with no sessions', () => {
    expect(dailyAverageSinceFirstUse([], null, '2026-12-10').average).toBe(0)
  })
})

describe('last7WorkingDaysAverage excludes zero days', () => {
  it('averages only days with sessions in last 7 calendar days', () => {
    // window 2026-12-04..10; working days: 05 (30), 10 (60); 01 is outside
    const r = last7WorkingDaysAverage([s('2026-12-01', 600), s('2026-12-05', 30), s('2026-12-10', 60)], '2026-12-10')
    expect(r).toEqual({ totalMinutes: 90, workingDays: 2, average: 45 })
  })
  it('is zero when no working days in last 7 days', () => {
    expect(last7WorkingDaysAverage([s('2026-11-01', 60)], '2026-12-10')).toEqual({ totalMinutes: 0, workingDays: 0, average: 0 })
  })
})

describe('last7Days chart data', () => {
  it('returns 7 calendar days oldest first with zeros', () => {
    const days = last7Days([s('2026-12-10', 25), s('2026-12-10', 5), s('2026-12-04', 10)], '2026-12-10')
    expect(days).toHaveLength(7)
    expect(days[0]).toEqual({ day: '2026-12-04', minutes: 10 })
    expect(days[1].minutes).toBe(0)
    expect(days[6]).toEqual({ day: '2026-12-10', minutes: 30 })
  })
})

describe('favoriteVegetables', () => {
  it('ranks by count, then minutes, then English name; lists all', () => {
    const veg = [
      { id: 'olive', englishName: 'Olive' }, { id: 'lemon', englishName: 'Lemon' },
      { id: 'beet', englishName: 'Beet' }, { id: 'avocado', englishName: 'Avocado' },
    ]
    const rows = favoriteVegetables([s('2026-12-10', 5, 'olive'), s('2026-12-10', 5, 'olive'), s('2026-12-10', 50, 'beet'), s('2026-12-10', 10, 'lemon')], veg)
    expect(rows.map((r) => r.id)).toEqual(['olive', 'beet', 'lemon', 'avocado'])
    expect(rows[0]).toMatchObject({ count: 2, totalMinutes: 10 })
  })
})

describe('activityTotals', () => {
  it('sums only that activity', () => {
    expect(activityTotals([s('2026-12-10', 30, 'olive', 'a1'), s('2026-12-10', 20, 'olive', 'a2')], 'a1'))
      .toEqual({ totalMinutes: 30, count: 1 })
  })
})

describe('milestone clamping', () => {
  it('clamps to neighbour ±10 and 30-300 step 10', () => {
    expect(clampMilestone([60, 120, 180, 240], 1, 40)).toEqual([60, 70, 180, 240])
    expect(clampMilestone([60, 120, 180, 240], 1, 500)).toEqual([60, 170, 180, 240])
    expect(clampMilestone([60, 120, 180, 240], 0, 5)).toEqual([30, 120, 180, 240])
    expect(clampMilestone([60, 120, 180, 240], 3, 999)).toEqual([60, 120, 180, 300])
    expect(clampMilestone([60, 120, 180, 240], 2, 184)).toEqual([60, 120, 180, 240])
  })
  it('validates strictly increasing milestones', () => {
    expect(isValidMilestones([60, 120, 180, 240])).toBe(true)
    expect(isValidMilestones([60, 60, 180, 240])).toBe(false)
    expect(isValidMilestones([60, 120, 180])).toBe(false)
  })
  it('cleans activity names 1-30 chars trimmed', () => {
    expect(cleanActivityName('  Reading ')).toBe('Reading')
    expect(cleanActivityName('   ')).toBeNull()
    expect(cleanActivityName('x'.repeat(31))).toBeNull()
  })
})

describe('import validation', () => {
  it('accepts a valid export and rejects invalid files', () => {
    expect(validateImportedData(defaultData())).not.toBeNull()
    expect(validateImportedData(null)).toBeNull()
    expect(validateImportedData({ version: 2, sessions: [], activities: [], settings: { milestones: [60, 120, 180, 240] } })).toBeNull()
    expect(validateImportedData({ version: 1, sessions: 'no', activities: [], settings: { milestones: [60, 120, 180, 240] } })).toBeNull()
    expect(validateImportedData({ version: 1, sessions: [], activities: [], settings: { milestones: [240, 120, 180, 60] } })).toBeNull()
  })
})
