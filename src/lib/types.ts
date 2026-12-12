export type Lang = 'en' | 'ar'

export interface Settings {
  language: Lang
  milestones: [number, number, number, number]
  alertSound: string
  volumeLevel: 1 | 2 | 3 | 4
  vibration: boolean
  tipsPaused: boolean
  volumeHintDismissed?: boolean
  // Pomodoro breaks (optional so old injaz-v1 data / exports still load).
  breaksEnabled?: boolean
  shortBreakMin?: number
  longBreakMin?: number
}

export interface Activity {
  id: string
  name: string
  createdAt: string
}

export interface SavedSession {
  id: string
  vegetableId: string
  activityId: string
  durationMin: number
  startedAt: string // ISO string
  endedAt: string // ISO string
  status: 'saved'
}

export type RunningStatus = 'running' | 'paused' | 'finished-awaiting-save'

export interface RunningSession {
  // Optional so old saved running sessions load as focus sessions.
  kind?: 'focus' | 'break'
  breakKind?: 'short' | 'long'
  id: string
  vegetableId: string
  activityId: string
  durationMin: number
  startedAt: number // ms epoch
  pausedTotalMs: number
  pausedAt: number | null // ms epoch, or null when not paused
  status: RunningStatus
}

export interface AppData {
  version: 1
  settings: Settings
  activities: Activity[]
  sessions: SavedSession[]
  runningSession: RunningSession | null
  meta: { firstUseDate: string | null; createdAt: string }
}

export interface DayTotal {
  day: string // local YYYY-MM-DD
  minutes: number
}
