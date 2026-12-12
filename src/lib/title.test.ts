import { describe, expect, it } from 'vitest'
import { DEFAULT_TITLE, titleForSession } from './title'
import { createBreakSession, createRunningSession, finishSession, pauseSession } from './timer'

const start = 1_000_000

describe('titleForSession', () => {
  it('restores the default title with no session', () => {
    expect(titleForSession(null, start, 'en', 'Olive')).toBe(DEFAULT_TITLE)
  })
  it('shows running focus countdown with vegetable name', () => {
    const s = createRunningSession('olive', 'act_general', 5, start)
    // 1 second in: 04:59 left (ceil), Western digits.
    expect(titleForSession(s, start + 1000, 'en', 'Olive')).toBe('04:59 Olive — INJAZ')
    expect(titleForSession(s, start + 1000, 'ar', 'زيتون')).toBe('04:59 زيتون — INJAZ')
  })
  it('shows paused and finished focus states', () => {
    const s = createRunningSession('olive', 'act_general', 5, start)
    expect(titleForSession(pauseSession(s, start + 1000), start + 60_000, 'en', 'Olive'))
      .toBe('Paused 04:59 — INJAZ')
    expect(titleForSession(finishSession(s), start + 1000, 'en', 'Olive'))
      .toBe('Time is up! — INJAZ')
    expect(titleForSession(s, start + 5 * 60_000, 'ar', 'زيتون')).toBe('انتهى الوقت! — INJAZ')
  })
  it('shows break running and finished states', () => {
    const b = createBreakSession('short', 5, start)
    expect(titleForSession(b, start + 1000, 'en', '')).toBe('Break 04:59 — INJAZ')
    expect(titleForSession(b, start + 1000, 'ar', '')).toBe('استراحة 04:59 — INJAZ')
    expect(titleForSession(finishSession(b), start + 1000, 'en', '')).toBe('Break finished — INJAZ')
  })
})
