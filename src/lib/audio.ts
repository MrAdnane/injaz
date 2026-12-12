// Web Audio alert sounds + device fallbacks. All feature-detected, fail silently.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let compressor: DynamicsCompressorNode | null = null

export type AlertSoundId = 'bell' | 'digital-alarm' | 'chime' | 'siren' | 'rooster' | 'gong'

export const ALERT_SOUNDS: { id: AlertSoundId; labelKey: string }[] = [
  { id: 'bell', labelKey: 'sound.bell' },
  { id: 'digital-alarm', labelKey: 'sound.digitalAlarm' },
  { id: 'chime', labelKey: 'sound.chime' },
  { id: 'siren', labelKey: 'sound.siren' },
  { id: 'rooster', labelKey: 'sound.rooster' },
  { id: 'gong', labelKey: 'sound.gong' },
]

// Volume levels 1-4 map to master gain 0.4 / 0.6 / 0.8 / 1.0. Never above 1.0.
export function gainForLevel(level: number): number {
  return [0.4, 0.6, 0.8, 1.0][Math.min(4, Math.max(1, level)) - 1]
}

// Create the AudioContext (no scheduling here). Browsers start it
// 'suspended' until a user gesture resumes it — scheduling oscillators
// into a suspended context is exactly why alerts were silent while the
// notification still fired. Always go through unlockAudio() before playing.
export function ensureAudioContext(): AudioContext | null {
  try {
    if (ctx && ctx.state === 'closed') {
      ctx = null
      master = null
      compressor = null
    }
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
      master = ctx.createGain()
      compressor = ctx.createDynamicsCompressor()
      master.connect(compressor)
      compressor.connect(ctx.destination)
    }
    return ctx
  } catch {
    return null
  }
}

// A sound that could not play because the context was still suspended
// (autoplay blocked: reload with no gesture, long background tab). It is
// queued, not dropped, and flushed on the next user gesture via unlockAudio().
interface PendingSound {
  notes: Note[]
  sweep?: Sweep
  volumeLevel: number
}
let pendingSound: PendingSound | null = null

export function hasPendingAlert(): boolean {
  return pendingSound !== null
}

/**
 * Create + AWAIT resume. Returns true only when the context is actually
 * 'running' and safe to schedule notes into. Also flushes a queued alert.
 * Call on every user gesture (App listens globally) — it is idempotent.
 */
export async function unlockAudio(): Promise<boolean> {
  const audio = ensureAudioContext()
  if (!audio) return false
  if (audio.state !== 'running') {
    try {
      // resume() can hang forever when autoplay is blocked, so race it:
      // if it has not settled quickly, report "not unlocked" and let the
      // caller queue the sound for the next gesture instead of losing it.
      await Promise.race([
        audio.resume(),
        new Promise((resolve) => setTimeout(resolve, 400)),
      ])
    } catch {
      // fall through to the state check
    }
  }
  if (audio.state !== 'running') return false
  if (pendingSound) {
    const queued = pendingSound
    pendingSound = null
    scheduleNotes(queued.notes, queued.volumeLevel, queued.sweep)
  }
  return true
}

export function setMasterGain(level: number): void {
  if (ctx && master) master.gain.value = gainForLevel(level)
}

interface Note {
  freq: number
  start: number // seconds from now
  dur: number
  type: OscillatorType
  gain: number
}

interface Sweep { from: number; to: number; start: number; dur: number }

// Schedule notes. ONLY call when the context is running (see unlockAudio).
function scheduleNotes(notes: Note[], volumeLevel: number, sweep?: Sweep): void {
  const audio = ctx
  if (!audio || !master || audio.state !== 'running') return
  setMasterGain(volumeLevel)
  const t0 = audio.currentTime + 0.05
  for (const n of notes) {
    const osc = audio.createOscillator()
    const g = audio.createGain()
    osc.type = n.type
    osc.frequency.setValueAtTime(n.freq, t0 + n.start)
    g.gain.setValueAtTime(0.0001, t0 + n.start)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, n.gain), t0 + n.start + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.start + n.dur)
    osc.connect(g)
    g.connect(master)
    osc.start(t0 + n.start)
    osc.stop(t0 + n.start + n.dur + 0.1)
  }
  if (sweep) {
    const osc = audio.createOscillator()
    const g = audio.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(sweep.from, t0 + sweep.start)
    osc.frequency.exponentialRampToValueAtTime(sweep.to, t0 + sweep.start + sweep.dur / 2)
    osc.frequency.exponentialRampToValueAtTime(sweep.from, t0 + sweep.start + sweep.dur)
    g.gain.setValueAtTime(0.0001, t0 + sweep.start)
    g.gain.exponentialRampToValueAtTime(0.5, t0 + sweep.start + 0.1)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + sweep.start + sweep.dur)
    osc.connect(g)
    g.connect(master)
    osc.start(t0 + sweep.start)
    osc.stop(t0 + sweep.start + sweep.dur + 0.1)
  }
}

/**
 * Resume BEFORE scheduling. If the context is still suspended (autoplay
 * blocked), queue the sound for the next user gesture instead of
 * scheduling it into silence. Returns whether it sounded now.
 */
async function playNotes(notes: Note[], volumeLevel: number, sweep?: Sweep): Promise<boolean> {
  const unlocked = await unlockAudio()
  if (!unlocked) {
    pendingSound = { notes, sweep, volumeLevel }
    return false
  }
  scheduleNotes(notes, volumeLevel, sweep)
  return true
}

// Play the chosen alert ONCE, 4-6 s. No loop, no Stop button.
// Async: awaits AudioContext.resume() before scheduling any oscillator.
export async function playAlert(sound: string, volumeLevel: number): Promise<boolean> {
  try {
    switch (sound as AlertSoundId) {
      case 'bell':
        return await playNotes(
          [0, 1.3, 2.6].flatMap((s) => [
            { freq: 880, start: s, dur: 1.2, type: 'sine' as const, gain: 0.8 },
            { freq: 1320, start: s, dur: 1.0, type: 'sine' as const, gain: 0.3 },
          ]),
          volumeLevel,
        )
        break
      case 'digital-alarm':
        return await playNotes(
          [0, 0.6, 1.2, 1.8, 2.4, 3.0, 3.6].map((s) => ({ freq: 1000, start: s, dur: 0.4, type: 'square' as const, gain: 0.5 })),
          volumeLevel,
        )
        break
      case 'chime':
        return await playNotes(
          [
            { freq: 523, start: 0, dur: 1.4, type: 'sine' as const, gain: 0.7 },
            { freq: 659, start: 1.2, dur: 1.4, type: 'sine' as const, gain: 0.7 },
            { freq: 784, start: 2.4, dur: 1.6, type: 'sine' as const, gain: 0.7 },
          ],
          volumeLevel,
        )
        break
      case 'siren':
        return await playNotes([], volumeLevel, { from: 600, to: 1200, start: 0, dur: 5 })
        break
      case 'rooster':
        return await playNotes(
          [0, 2.2].flatMap((o) => [
            { freq: 1200, start: o, dur: 0.35, type: 'square' as const, gain: 0.5 },
            { freq: 950, start: o + 0.4, dur: 0.35, type: 'square' as const, gain: 0.5 },
            { freq: 700, start: o + 0.8, dur: 1.2, type: 'square' as const, gain: 0.5 },
          ]),
          volumeLevel,
        )
        break
      case 'gong':
      default:
        return await playNotes(
          [
            { freq: 220, start: 0, dur: 5.5, type: 'sine' as const, gain: 0.8 },
            { freq: 330, start: 0, dur: 4.5, type: 'sine' as const, gain: 0.4 },
            { freq: 440, start: 0, dur: 3.5, type: 'sine' as const, gain: 0.25 },
          ],
          volumeLevel,
        )
        break
    }
  } catch {
    // Notification / vibration are the fallbacks.
    return false
  }
}

// Short soft chime on Save when a milestone is crossed. Distinct from the alert.
export async function playMilestoneChime(volumeLevel: number): Promise<boolean> {
  try {
    return await playNotes([{ freq: 880, start: 0, dur: 0.8, type: 'sine', gain: 0.3 }], volumeLevel)
  } catch {
    return false
  }
}

// --- Device fallbacks: Wake Lock, Notification, vibration. All fail silently. ---

let wakeLock: { release: () => Promise<void> } | null = null

export async function requestWakeLock(): Promise<void> {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }
    if (!nav.wakeLock) return
    wakeLock = await nav.wakeLock.request('screen')
  } catch {
    wakeLock = null
  }
}

export async function releaseWakeLock(): Promise<void> {
  try {
    await wakeLock?.release()
  } catch {
    // ignore
  } finally {
    wakeLock = null
  }
}

export async function requestNotificationPermission(): Promise<void> {
  try {
    if (!('Notification' in window)) return
    if (Notification.permission === 'default') await Notification.requestPermission()
  } catch {
    // ignore
  }
}

export function fireFinishedNotification(vegetableName: string): void {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    new Notification('INJAZ', { body: vegetableName })
  } catch {
    // ignore
  }
}

export function vibrate(pattern: number[]): void {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    // iOS does not support vibration — fail silently.
  }
}
