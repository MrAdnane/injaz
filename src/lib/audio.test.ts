import { describe, expect, it, vi } from 'vitest'

// Mock AudioContext: starts suspended (autoplay policy). resume() only
// flips it to running after a delay, like a real browser after a gesture.
// The bug was scheduling oscillators before that flip -> silence.
class FakeParam {
  value = 0
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
}
class FakeNode {
  connect() {}
}
class FakeOsc extends FakeNode {
  type = 'sine'
  frequency = new FakeParam()
  startedAt: number | null = null
  start(when: number) {
    this.startedAt = when
    FakeAudioContext.events.push(`osc-start state=${FakeAudioContext.instance?.state}`)
  }
  stop() {}
}
class FakeGain extends FakeNode {
  gain = new FakeParam()
}
class FakeAudioContext {
  static instance: FakeAudioContext | null = null
  static events: string[] = []
  static resumeSucceeds = true
  state: AudioContextState = 'suspended'
  currentTime = 10
  destination = new FakeNode()
  constructor() {
    FakeAudioContext.instance = this
  }
  createGain() {
    return new FakeGain()
  }
  createDynamicsCompressor() {
    return new FakeNode()
  }
  createOscillator() {
    return new FakeOsc()
  }
  resume(): Promise<void> {
    FakeAudioContext.events.push('resume-called')
    return new Promise((resolve) => {
      setTimeout(() => {
        if (FakeAudioContext.resumeSucceeds) {
          this.state = 'running'
          FakeAudioContext.events.push('resume-running')
        }
        resolve()
      }, 10)
    })
  }
}

async function loadAudio() {
  vi.resetModules()
  FakeAudioContext.events = []
  FakeAudioContext.instance = null
  vi.stubGlobal('window', { AudioContext: FakeAudioContext })
  return import('./audio')
}

describe('audio resume-before-schedule', () => {
  it('awaits resume and only then schedules oscillators', async () => {
    FakeAudioContext.resumeSucceeds = true
    const audio = await loadAudio()
    const sounded = await audio.playAlert('bell', 4)
    expect(sounded).toBe(true)
    const events = FakeAudioContext.events
    expect(events[0]).toBe('resume-called')
    expect(events.indexOf('resume-running')).toBeGreaterThan(-1)
    // Every oscillator was scheduled while running, never while suspended.
    expect(events.filter((e) => e.startsWith('osc-start'))).not.toContain(
      'osc-start state=suspended',
    )
    expect(events.some((e) => e === 'osc-start state=running')).toBe(true)
    expect(audio.hasPendingAlert()).toBe(false)
  })

  it('queues instead of dropping when still suspended, flushes on unlock', async () => {
    FakeAudioContext.resumeSucceeds = false
    const audio = await loadAudio()
    const sounded = await audio.playAlert('bell', 4)
    expect(sounded).toBe(false)
    expect(audio.hasPendingAlert()).toBe(true)
    expect(FakeAudioContext.events.some((e) => e.startsWith('osc-start'))).toBe(false)
    // Next user gesture: resume now succeeds, queued alert flushes.
    FakeAudioContext.resumeSucceeds = true
    expect(await audio.unlockAudio()).toBe(true)
    expect(audio.hasPendingAlert()).toBe(false)
    expect(FakeAudioContext.events.some((e) => e === 'osc-start state=running')).toBe(true)
  })
})
