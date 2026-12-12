import { describe, expect, it } from 'vitest'
import { createRunningSession, pauseSession, resumeSession, finishSession } from './timer'

describe('timer state machine', () => {
  it('creates, pauses (no time counted), resumes, and finishes', () => {
    const s = createRunningSession('olive', 'act_general', 5, 1_000_000)
    expect(s.status).toBe('running')
    expect(s.pausedTotalMs).toBe(0)
    const paused = pauseSession(s, 1_060_000)
    expect(paused.status).toBe('paused')
    expect(paused.pausedAt).toBe(1_060_000)
    const resumed = resumeSession(paused, 1_180_000)
    expect(resumed.status).toBe('running')
    expect(resumed.pausedTotalMs).toBe(120_000)
    expect(resumed.pausedAt).toBeNull()
    expect(finishSession(resumed).status).toBe('finished-awaiting-save')
  })
  it('pause/resume are no-ops in the wrong state', () => {
    const s = createRunningSession('olive', 'act_general', 5, 1_000_000)
    expect(resumeSession(s, 1_010_000)).toBe(s)
    const paused = pauseSession(s, 1_010_000)
    expect(pauseSession(paused, 1_020_000)).toBe(paused)
  })
})
