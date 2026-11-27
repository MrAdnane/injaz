// Sounds generated with the Web Audio API — no audio files.
// The AudioContext must be unlocked by a user gesture (first Start click);
// if it is blocked we return false and the UI shows a small notice, never a crash.

export type SoundName = 'bell' | 'chime' | 'gong';

let ctx: AudioContext | null = null;
let unlocked = false;

export function unlockAudio(): boolean {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    unlocked = ctx.state === 'running';
    return unlocked;
  } catch {
    return false;
  }
}

function tone(freq: number, startAt: number, duration: number, volume: number, type: OscillatorType = 'sine'): void {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

/** Play the chosen sound once. Returns false when audio is unavailable/blocked. */
export function playSound(name: SoundName, volumePct: number, enabled: boolean): boolean {
  if (!enabled) return false;
  if (!unlockAudio() || !ctx) return false;
  const volume = Math.max(0, Math.min(1, volumePct / 100)) * 0.5;
  const now = ctx.currentTime + 0.05;
  try {
    if (name === 'bell') {
      // Single clear bell: fundamental + harmonic, long decay.
      tone(880, now, 1.6, volume);
      tone(1318.5, now, 1.2, volume * 0.4);
    } else if (name === 'chime') {
      // Three ascending notes.
      tone(659.25, now, 0.7, volume);
      tone(830.61, now + 0.18, 0.7, volume);
      tone(987.77, now + 0.36, 1.2, volume);
    } else {
      // Soft gong: low fundamental with a slow swell.
      tone(196, now, 2.4, volume, 'triangle');
      tone(294, now + 0.05, 2.0, volume * 0.5, 'sine');
      tone(392, now + 0.1, 1.4, volume * 0.25, 'sine');
    }
    return true;
  } catch {
    return false;
  }
}
