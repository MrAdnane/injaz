import type { AppData } from './types'
import { dayKey } from './time'
import { isValidMilestones } from './settings'

export const STORAGE_KEY = 'injaz-v1'
export const OWNER_KEY = 'injaz-owner-tab' // sessionStorage: this tab started the session
export const GENERAL_ACTIVITY_ID = 'act_general'

export function defaultData(): AppData {
  const now = new Date()
  return {
    version: 1,
    settings: {
      language: 'en',
      milestones: [60, 120, 180, 240],
      alertSound: 'bell',
      volumeLevel: 4,
      vibration: true,
      tipsPaused: false,
      volumeHintDismissed: false,
      breaksEnabled: true,
      shortBreakMin: 5,
      longBreakMin: 15,
    },
    activities: [{ id: GENERAL_ACTIVITY_ID, name: 'General', createdAt: now.toISOString() }],
    sessions: [],
    runningSession: null,
    meta: { firstUseDate: null, createdAt: now.toISOString() },
  }
}

function normalize(parsed: AppData): AppData {
  const d = defaultData()
  const activities = Array.isArray(parsed.activities) && parsed.activities.length
    ? parsed.activities
    : d.activities
  return {
    ...d,
    ...parsed,
    version: 1,
    settings: {
      ...d.settings,
      ...parsed.settings,
      // Sanitize break settings: old data/exports have none (defaults above),
      // hand-edited values fall back instead of breaking the timer.
      breaksEnabled: typeof parsed.settings?.breaksEnabled === 'boolean' ? parsed.settings.breaksEnabled : true,
      shortBreakMin: [3, 5, 10].includes(parsed.settings?.shortBreakMin ?? 0) ? parsed.settings.shortBreakMin : 5,
      longBreakMin: [10, 15, 20, 30].includes(parsed.settings?.longBreakMin ?? 0) ? parsed.settings.longBreakMin : 15,
    },
    activities: activities.some((a) => a.id === GENERAL_ACTIVITY_ID)
      ? activities
      : [...d.activities, ...activities],
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    runningSession: parsed.runningSession ?? null,
    meta: { ...d.meta, ...parsed.meta },
  }
}

export function loadData(): { data: AppData; corrupt: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { data: defaultData(), corrupt: false }
    const parsed = JSON.parse(raw) as AppData
    if (parsed.version !== 1 || !Array.isArray(parsed.sessions) || !Array.isArray(parsed.activities)) {
      return { data: defaultData(), corrupt: true }
    }
    return { data: normalize(parsed), corrupt: false }
  } catch {
    return { data: defaultData(), corrupt: true }
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage full / unavailable: fail silently, the in-memory state still works.
  }
}

export function todayKey(): string {
  return dayKey(new Date())
}

/** Validate an imported file. Returns normalized data, or null = invalid, change nothing. */
export function validateImportedData(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null
  const p = raw as Partial<AppData>
  if (p.version !== 1) return null
  if (!Array.isArray(p.sessions) || !Array.isArray(p.activities)) return null
  if (!p.settings || !isValidMilestones(p.settings.milestones)) return null
  return normalize(p as AppData)
}

/** Download the whole injaz-v1 object as injaz-export-YYYY-MM-DD.json. */
export function downloadExport(data: AppData): void {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `injaz-export-${dayKey(new Date())}.json`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    // Fail silently.
  }
}

/** Best-effort export of the raw stored string (corrupt-data screen). */
export function downloadRawExport(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? ''
    const blob = new Blob([raw], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `injaz-export-${dayKey(new Date())}.json`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    // ignore
  }
}

/** Clear all data and reload to first-run state (§4). */
export function resetAllData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(OWNER_KEY)
  } catch {
    // ignore
  }
  window.location.reload()
}
