import { describe, expect, it } from 'vitest'
import { formatDuration, formatClock, getRemainingMs, dayKey } from './time'
import type { RunningSession } from './types'

describe('formatDuration', () => {
  it('formats 0, minutes, and hours in English', () => {
    expect(formatDuration(0, 'en')).toBe('0m')
    expect(formatDuration(5, 'en')).toBe('5m')
    expect(formatDuration(59, 'en')).toBe('59m')
    expect(formatDuration(60, 'en')).toBe('1h 00m') // never "60m"
    expect(formatDuration(65, 'en')).toBe('1h 05m')
    expect(formatDuration(125, 'en')).toBe('2h 05m')
    expect(formatDuration(1090, 'en')).toBe('18h 10m')
  })
  it('formats in Arabic with Western digits', () => {
    expect(formatDuration(0, 'ar')).toBe('0 د')
    expect(formatDuration(60, 'ar')).toBe('1 س 00 د')
    expect(formatDuration(125, 'ar')).toBe('2 س 05 د')
  })
})

describe('formatClock', () => {
  it('formats MM:SS, including 60:00', () => {
    expect(formatClock(60 * 60000)).toBe('60:00')
    expect(formatClock(90 * 1000)).toBe('01:30')
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(-5000)).toBe('00:00')
  })
})

describe('getRemainingMs', () => {
  const base: RunningSession = {
    id: 'ses_1',
    vegetableId: 'olive',
    activityId: 'act_general',
    durationMin: 5,
    startedAt: 1_000_000,
    pausedTotalMs: 0,
    pausedAt: null,
    status: 'running',
  }
  it('counts down from timestamps', () => {
    expect(getRemainingMs(base, 1_000_000)).toBe(300_000)
    expect(getRemainingMs(base, 1_060_000)).toBe(240_000)
    expect(getRemainingMs(base, 1_300_000)).toBe(0)
  })
  it('does not count paused time', () => {
    const paused: RunningSession = { ...base, status: 'paused', pausedAt: 1_060_000 }
    // 60 s elapsed, then paused for 120 s: still 240 s left.
    expect(getRemainingMs(paused, 1_180_000)).toBe(240_000)
    const resumed: RunningSession = { ...base, pausedTotalMs: 120_000, pausedAt: null }
    // Elapsed after removing paused time: 180 s - 120 s = 60 s, so 240 s left.
    expect(getRemainingMs(resumed, 1_180_000)).toBe(240_000)
  })
  it('clamps a clock jump to [0, duration]', () => {
    expect(getRemainingMs(base, 500_000)).toBe(300_000) // clock went backwards
    expect(getRemainingMs(base, 9_999_999)).toBe(0)
  })
})

describe('dayKey', () => {
  it('uses local date, not UTC', () => {
    const d = new Date(2026, 11, 10, 23, 50) // Dec 10, 23:50 local
    expect(dayKey(d)).toBe('2026-12-10')
  })
})
