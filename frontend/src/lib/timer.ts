// Timer persistence + accuracy logic.
// The timer never trusts setInterval alone: it stores endsAt (a wall-clock
// timestamp) and derives the remaining time as endsAt - Date.now() on each tick.
// That keeps it accurate to ~1s across tab switches, minimise, or reload.

export type TimerMode = 'focus' | 'short_break' | 'long_break';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  /** Wall-clock timestamp (ms) when the session ends; null while paused/idle. */
  endsAt: number | null;
  /** Remaining ms while paused (or the full duration while idle). */
  remainingMs: number;
  /** Total duration of this session in ms (for the ring progress). */
  totalMs: number;
  /** Idempotency key for POST /api/sessions — created once when the timer starts. */
  sessionKey: string;
  startedAt: string;
  taskId: number | null;
  /** How many focus sessions finished in the current cycle (for "Focus 2 of 4"). */
  focusCount: number;
}

const KEY = 'injaz_timer';

export function newSessionKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadTimer(): TimerState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TimerState;
  } catch {
    return null;
  }
}

export function saveTimer(state: TimerState | null): void {
  if (state) localStorage.setItem(KEY, JSON.stringify(state));
  else localStorage.removeItem(KEY);
}

/** Remaining ms right now, from the stored endsAt (or the paused value). */
export function remainingNow(state: TimerState): number {
  if (state.status === 'running' && state.endsAt) return Math.max(0, state.endsAt - Date.now());
  return Math.max(0, state.remainingMs);
}

export function formatMMSS(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function minutesToMs(min: number): number {
  return min * 60 * 1000;
}
