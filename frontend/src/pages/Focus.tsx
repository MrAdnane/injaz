import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Pause, Play, RotateCcw, SkipForward, Volume2 } from 'lucide-react';
import { api } from '../lib/api';
import type { TaskItem } from '../lib/api';
import { useApp } from '../context/AppContext';
import { formatMMSS, loadTimer, minutesToMs, newSessionKey, remainingNow, saveTimer } from '../lib/timer';
import type { TimerMode, TimerState } from '../lib/timer';
import { playSound, unlockAudio } from '../lib/sound';
import type { SoundName } from '../lib/sound';
import { Button, Card, GhostButton, Label, Modal } from '../components/ui';
import CelebrationModal from '../components/CelebrationModal';

const MODE_COLORS: Record<TimerMode, string> = { focus: '#FACC15', short_break: '#F472B6', long_break: '#A78BFA' };
const R = 120; // ring radius
const CIRC = 2 * Math.PI * R;

export default function Focus() {
  const { t, settings } = useApp();
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [remaining, setRemaining] = useState(minutesToMs(settings.focus_minutes));
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [taskId, setTaskId] = useState<number | null>(null);
  const [celebration, setCelebration] = useState<{ points: number; unlocked: string[] } | null>(null);
  const [breakDone, setBreakDone] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [audioNotice, setAudioNotice] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const completedRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<TimerState | null>(null);
  timerRef.current = timer;

  const durationFor = useCallback((m: TimerMode) =>
    m === 'focus' ? settings.focus_minutes : m === 'short_break' ? settings.short_break_minutes : settings.long_break_minutes, [settings]);

  // ---- completion: POST once per sessionKey (backend is idempotent too) ----
  const completeSession = useCallback(async (state: TimerState) => {
    if (completedRef.current.has(state.sessionKey)) return;
    completedRef.current.add(state.sessionKey);
    saveTimer(null);
    setTimer(null);
    const durationMin = Math.round(state.totalMs / 60000);
    const isFocus = state.mode === 'focus';
    let points = isFocus ? durationMin : 0;
    let unlocked: string[] = [];
    try {
      const res = await api.completeSession({
        session_key: state.sessionKey, mode: state.mode, task_id: state.taskId,
        started_at: state.startedAt, ended_at: new Date().toISOString(), duration_minutes: durationMin,
      });
      points = res.points_earned;
      unlocked = res.newly_unlocked ?? [];
      setSyncError(false);
    } catch {
      // Backend unreachable (e.g. not running yet): session still counts locally.
      // Points are derived from the rule 1 focus minute = 1 point.
      setSyncError(true);
      unlocked = [];
    }
    if (settings.sound_enabled) {
      const ok = playSound(settings.sound as SoundName, settings.volume, true);
      if (!ok) setAudioNotice(true);
    }
    if (settings.notifications_enabled && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(isFocus ? t('sessionComplete') : t('breakDoneMsg'), { body: isFocus ? `+${points} ${t('pointsEarned')}` : '' });
      } catch { /* notifications are best-effort */ }
    }
    if (isFocus) {
      const nextCount = state.focusCount + 1;
      const isLong = nextCount % settings.long_break_interval === 0;
      setCelebration({ points, unlocked });
      // Auto-transition only if the user enabled it; otherwise sit idle on the break mode.
      const nextMode: TimerMode = isLong ? 'long_break' : 'short_break';
      setMode(nextMode);
      if (settings.auto_transition) {
        const ms = minutesToMs(durationFor(nextMode));
        const next: TimerState = { mode: nextMode, status: 'running', endsAt: Date.now() + ms, remainingMs: ms, totalMs: ms, sessionKey: newSessionKey(), startedAt: new Date().toISOString(), taskId: null, focusCount: nextCount };
        setTimer(next); saveTimer(next); setRemaining(ms);
      } else {
        const ms = minutesToMs(durationFor(nextMode));
        setRemaining(ms);
        // Remember the focus count for the next cycle even while idle.
        const idle: TimerState = { mode: nextMode, status: 'idle', endsAt: null, remainingMs: ms, totalMs: ms, sessionKey: newSessionKey(), startedAt: new Date().toISOString(), taskId: null, focusCount: nextCount };
        setTimer(idle); saveTimer(idle);
      }
    } else {
      setBreakDone(true);
      setMode('focus');
      const ms = minutesToMs(settings.focus_minutes);
      setRemaining(ms);
      const idle: TimerState = { mode: 'focus', status: 'idle', endsAt: null, remainingMs: ms, totalMs: ms, sessionKey: newSessionKey(), startedAt: new Date().toISOString(), taskId: null, focusCount: state.focusCount };
      setTimer(idle); saveTimer(idle);
    }
  }, [settings, durationFor, t]);

  // ---- restore a timer that survived a reload / closed tab ----
  useEffect(() => {
    const saved = loadTimer();
    if (!saved) return;
    if (saved.status === 'running' && saved.endsAt && saved.endsAt <= Date.now()) {
      // Ended while the page was closed: complete it once, silently (no sound).
      void completeSession({ ...saved, remainingMs: 0 });
      return;
    }
    if (saved.status === 'running' || saved.status === 'paused') {
      setTimer(saved);
      setMode(saved.mode);
      setTaskId(saved.taskId);
      setRemaining(remainingNow(saved));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- tick: remaining is always endsAt - Date.now(), never a counter ----
  useEffect(() => {
    if (!timer || timer.status !== 'running') return;
    const id = window.setInterval(() => {
      const cur = timerRef.current;
      if (!cur || cur.status !== 'running') return;
      const left = remainingNow(cur);
      setRemaining(left);
      if (left <= 0) void completeSession(cur);
    }, 250);
    return () => window.clearInterval(id);
  }, [timer?.status, completeSession]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.getTasks().then(setTasks).catch(() => undefined); }, []);

  // When the user switches mode while idle, reset the ring to that mode's duration.
  function switchMode(m: TimerMode) {
    if (timer?.status === 'running') return; // never switch mid-session
    setMode(m);
    const ms = minutesToMs(durationFor(m));
    setRemaining(ms);
    const idle: TimerState = { mode: m, status: 'idle', endsAt: null, remainingMs: ms, totalMs: ms, sessionKey: newSessionKey(), startedAt: new Date().toISOString(), taskId, focusCount: timer?.focusCount ?? 0 };
    setTimer(idle); saveTimer(idle);
  }

  function start() {
    if (!unlockAudio()) setAudioNotice(true);
    const ms = timer?.status === 'paused' ? timer.remainingMs : minutesToMs(durationFor(mode));
    const total = timer?.status === 'paused' ? timer.totalMs : ms;
    const next: TimerState = {
      mode, status: 'running', endsAt: Date.now() + ms, remainingMs: ms, totalMs: total,
      sessionKey: timer?.status === 'paused' ? timer.sessionKey : newSessionKey(),
      startedAt: timer?.status === 'paused' ? timer.startedAt : new Date().toISOString(),
      taskId, focusCount: timer?.focusCount ?? 0,
    };
    setTimer(next); saveTimer(next); setRemaining(ms);
  }
  function pause() {
    if (!timer) return;
    const left = remainingNow(timer);
    const next = { ...timer, status: 'paused' as const, endsAt: null, remainingMs: left };
    setTimer(next); saveTimer(next); setRemaining(left);
  }
  function reset() {
    const ms = minutesToMs(durationFor(mode));
    setRemaining(ms);
    const idle: TimerState = { mode, status: 'idle', endsAt: null, remainingMs: ms, totalMs: ms, sessionKey: newSessionKey(), startedAt: new Date().toISOString(), taskId, focusCount: timer?.focusCount ?? 0 };
    setTimer(idle); saveTimer(idle);
  }
  function endEarly() {
    setConfirmEnd(false);
    saveTimer(null); setTimer(null);
    const ms = minutesToMs(durationFor(mode));
    setRemaining(ms);
  }
  function skipBreak() {
    saveTimer(null); setTimer(null);
    setMode('focus');
    setRemaining(minutesToMs(settings.focus_minutes));
  }

  const color = MODE_COLORS[mode];
  const total = timer?.totalMs ?? minutesToMs(durationFor(mode));
  const progress = total > 0 ? remaining / total : 0;
  const running = timer?.status === 'running';
  const paused = timer?.status === 'paused';
  const focusCount = timer?.focusCount ?? 0;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-extrabold">{t('navFocus')}</h1>

      <div className="flex gap-2" role="tablist" aria-label={t('navFocus')}>
        {(['focus', 'short_break', 'long_break'] as TimerMode[]).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)} disabled={running}
            className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-bold transition disabled:opacity-50 ${mode === m ? 'text-white' : 'bg-zinc-800 text-zinc-400 light:bg-zinc-100 light:text-zinc-600'}`}
            style={mode === m ? { background: MODE_COLORS[m], color: '#121212' } : undefined}>
            {t(m === 'focus' ? 'focus' : m === 'short_break' ? 'shortBreak' : 'longBreak')}
          </button>
        ))}
      </div>

      <Card className="flex flex-col items-center py-8">
        <div className="relative" role="timer" aria-label={formatMMSS(remaining)}>
          <svg width="280" height="280" viewBox="0 0 280 280" className="-rotate-90">
            <circle cx="140" cy="140" r={R} fill="none" stroke="#2A2A2A" strokeWidth="12" />
            <circle cx="140" cy="140" r={R} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
              strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - progress)} style={{ transition: 'stroke-dashoffset 250ms linear' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-extrabold tabular-nums tracking-tight">{formatMMSS(remaining)}</span>
            <span className="mt-1 text-sm font-bold" style={{ color }}>{t(mode === 'focus' ? 'focus' : mode === 'short_break' ? 'shortBreak' : 'longBreak')}</span>
            {mode === 'focus' && <span className="mt-1 text-xs text-zinc-500">{t('focusOf', { a: Math.min(focusCount + 1, settings.long_break_interval), b: settings.long_break_interval })}</span>}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {running ? (
            <Button onClick={pause} className="min-w-32" style={{ background: color, color: '#121212' }}><Pause size={18} />{t('pause')}</Button>
          ) : (
            <Button onClick={start} className="min-w-32" style={{ background: color, color: '#121212' }}><Play size={18} />{paused ? t('resume') : t('start')}</Button>
          )}
          <GhostButton onClick={reset}><RotateCcw size={18} />{t('reset')}</GhostButton>
          {mode !== 'focus' && <GhostButton onClick={skipBreak}><SkipForward size={18} />{t('skipBreak')}</GhostButton>}
          {(running || paused) && <GhostButton onClick={() => setConfirmEnd(true)} className="text-red-400">{t('endEarly')}</GhostButton>}
        </div>

        <div className="mt-6 w-full max-w-sm">
          <Label>{t('linkTask')}</Label>
          <select value={taskId ?? ''} disabled={running} onChange={(e) => setTaskId(e.target.value ? Number(e.target.value) : null)}
            className="w-full rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-400 light:border-zinc-300 light:bg-white light:text-zinc-900">
            <option value="">{t('noTask')}</option>
            {tasks.filter((task) => !task.completed).map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}
          </select>
        </div>

        {audioNotice && <p className="mt-4 flex items-center gap-2 text-sm text-amber-400"><Volume2 size={16} />{t('audioBlocked')}</p>}
        {syncError && <p className="mt-2 text-sm text-amber-400">{t('errorLoading')}</p>}
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-400">{t('notifications')}</p>
        <Button onClick={async () => {
          if (!('Notification' in window)) return;
          const p = await Notification.requestPermission();
          if (p === 'granted') void api.updateSettings({ notifications_enabled: true }).catch(() => undefined);
        }} className="bg-zinc-700 hover:bg-zinc-600"><Bell size={16} />{t('enableNotifications')}</Button>
      </Card>

      <CelebrationModal open={celebration !== null} points={celebration?.points ?? 0} unlockedKeys={celebration?.unlocked ?? []} onClose={() => setCelebration(null)} />

      <Modal open={breakDone} onClose={() => setBreakDone(false)} title={t('breakDoneMsg')}>
        <p className="text-sm text-zinc-400">{t('focusDoneMsg')}</p>
        <Button className="mt-5 w-full" onClick={() => setBreakDone(false)}>{t('continueBtn')}</Button>
      </Modal>

      <Modal open={confirmEnd} onClose={() => setConfirmEnd(false)} title={t('endEarly')}>
        <p className="text-sm text-zinc-400">{t('endEarlyConfirm')}</p>
        <div className="mt-5 flex gap-2">
          <GhostButton className="flex-1" onClick={() => setConfirmEnd(false)}>{t('cancel')}</GhostButton>
          <Button className="flex-1 bg-red-600 hover:bg-red-500" onClick={endEarly}>{t('confirm')}</Button>
        </div>
      </Modal>
    </div>
  );
}
