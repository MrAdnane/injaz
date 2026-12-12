import type { RunningSession } from './types'
import { getRemainingMs } from './time'

export function createRunningSession(
  vegetableId: string,
  activityId: string,
  durationMin: number,
  nowMs: number = Date.now(),
): RunningSession {
  return {
    id: `ses_${nowMs}_${Math.random().toString(36).slice(2, 8)}`,
    vegetableId,
    activityId,
    durationMin,
    startedAt: nowMs,
    pausedTotalMs: 0,
    pausedAt: null,
    status: 'running',
  }
}

export function createBreakSession(
  breakKind: 'short' | 'long',
  durationMin: number,
  nowMs: number = Date.now(),
): RunningSession {
  return {
    kind: 'break',
    breakKind,
    id: `brk_${nowMs}_${Math.random().toString(36).slice(2, 8)}`,
    vegetableId: 'break',
    activityId: 'act_general',
    durationMin,
    startedAt: nowMs,
    pausedTotalMs: 0,
    pausedAt: null,
    status: 'running',
  }
}

export function isBreak(session: RunningSession): boolean {
  return session.kind === 'break'
}

// Pause: freeze the clock. Paused time does not count (see getRemainingMs).
export function pauseSession(session: RunningSession, nowMs: number = Date.now()): RunningSession {
  if (session.status !== 'running' || session.pausedAt !== null) return session
  return { ...session, status: 'paused', pausedAt: nowMs }
}

// Resume: add the paused interval to pausedTotalMs and clear pausedAt.
export function resumeSession(session: RunningSession, nowMs: number = Date.now()): RunningSession {
  if (session.status !== 'paused' || session.pausedAt === null) return session
  return {
    ...session,
    status: 'running',
    pausedTotalMs: session.pausedTotalMs + (nowMs - session.pausedAt),
    pausedAt: null,
  }
}

export function finishSession(session: RunningSession): RunningSession {
  return { ...session, status: 'finished-awaiting-save' }
}

export function isFinished(session: RunningSession, nowMs: number): boolean {
  return getRemainingMs(session, nowMs) <= 0
}
