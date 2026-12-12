import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { TimerRing } from '../components/TimerRing'
import { getRemainingMs, formatClock } from '../lib/time'
import { finishSession, isBreak, isFinished, pauseSession, resumeSession } from '../lib/timer'
import { activityDisplayName, t } from '../lib/i18n'
import {
  fireFinishedNotification,
  playAlert,
  releaseWakeLock,
  requestWakeLock,
  unlockAudio,
  vibrate,
} from '../lib/audio'
import { vegetableById } from '../data/vegetables'
import type { AppData, Lang } from '../lib/types'

export function TimerPage({
  data,
  lang,
  readOnly,
  onUpdate,
  onSave,
  onDiscard,
  onGoHome,
  onTakeOver,
}: {
  data: AppData
  lang: Lang
  readOnly: boolean
  onUpdate: (next: AppData) => void
  onSave: () => void
  onDiscard: () => void
  onGoHome: () => void
  onTakeOver: () => void
}): JSX.Element {
  const session = data.runningSession
  const [now, setNow] = useState(Date.now())
  const [confirmExit, setConfirmExit] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [newActivity, setNewActivity] = useState('')
  // "Resumed" only after a reload: a fresh start sets the injaz-fresh flag,
  // which we consume here; on reload the flag is gone.
  const [resumedNote] = useState(() => {
    try {
      if (sessionStorage.getItem('injaz-fresh') === '1') {
        sessionStorage.removeItem('injaz-fresh')
        return false
      }
    } catch {
      // ignore
    }
    return session !== null
  })
  const alertFired = useRef(false)

  // Re-render from timestamps every 250 ms; the value comes from getRemainingMs.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [])

  // Wake Lock while running only; release on pause / finish / exit.
  useEffect(() => {
    if (session?.status === 'running' && !readOnly) {
      void requestWakeLock()
    } else {
      void releaseWakeLock()
    }
    return () => {
      void releaseWakeLock()
    }
  }, [session?.status, readOnly])

  const remaining = session ? getRemainingMs(session, now) : 0
  const finished = session !== null && (session.status === 'finished-awaiting-save' || isFinished(session, now))

  // At 00:00, exactly once: alert, notification, vibration, then finished state.
  useEffect(() => {
    if (!session || readOnly || alertFired.current) return
    if (session.status === 'finished-awaiting-save') {
      alertFired.current = true
      return
    }
    if (isFinished(session, now)) {
      alertFired.current = true
      // Async: resumes the AudioContext BEFORE scheduling, queues for the
      // next gesture if autoplay still blocks it (never silently dropped).
      void playAlert(data.settings.alertSound, data.settings.volumeLevel)
      fireFinishedNotification(
        isBreak(session)
          ? t(lang, 'timer.breakSessionFinished')
          : t(lang, 'timer.sessionFinished', { name: t(lang, `vegetables.${session.vegetableId}`) }),
      )
      if (data.settings.vibration) vibrate([200, 100, 200])
      void releaseWakeLock()
      onUpdate({ ...data, runningSession: finishSession(session) })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, session?.status])

  if (!session) {
    return (
      <div className="page">
        <p>{t(lang, 'home.footerHint')}</p>
        <button type="button" className="btn-primary" onClick={onGoHome}>
          {t(lang, 'nav.home')}
        </button>
      </div>
    )
  }

  const breakMode = isBreak(session)
  const vegetable = vegetableById(session.vegetableId)
  const totalMs = session.durationMin * 60000
  const canChangeActivity = !breakMode && session.status !== 'finished-awaiting-save' && !readOnly
  const title = breakMode
    ? t(lang, session.breakKind === 'long' ? 'timer.longBreak' : 'timer.shortBreak')
    : vegetable
      ? t(lang, `vegetables.${vegetable.id}`)
      : ''

  const addActivity = () => {
    const name = newActivity.trim()
    if (!name || name.length > 30) return
    const id = `act_${Date.now().toString(36)}`
    const activity = { id, name, createdAt: new Date().toISOString() }
    setNewActivity('')
    onUpdate({
      ...data,
      activities: [...data.activities, activity],
      runningSession: { ...session, activityId: id },
    })
  }

  return (
    <div className="page timer-page">
      <header className="timer-header">
        <button type="button" className="icon-btn" onClick={onGoHome} aria-label={t(lang, 'nav.home')}>
          ←
        </button>
        <h1 className="timer-title" dir="auto">{title}</h1>
        <span className="timer-spacer" />
      </header>

      {resumedNote && session.status !== 'finished-awaiting-save' && (
        <p className="resumed-note">{t(lang, 'home.resumed')}</p>
      )}
      {readOnly && (
        <>
          <p className="readonly-note">{t(lang, 'timer.readOnly')}</p>
          <button type="button" className="btn-secondary" onClick={onTakeOver}>
            {t(lang, 'timer.takeOver')}
          </button>
        </>
      )}

      {!breakMode && (
        <>
      <label className="activity-label" htmlFor="activity-select">
        {t(lang, 'timer.activity')}
      </label>
      <select
        id="activity-select"
        className="activity-select"
        value={session.activityId}
        disabled={!canChangeActivity}
        onChange={(e) => onUpdate({ ...data, runningSession: { ...session, activityId: e.target.value } })}
      >
        {data.activities.map((a) => (
          <option key={a.id} value={a.id}>
            {activityDisplayName(a, lang)}
          </option>
        ))}
      </select>
      {canChangeActivity && (
        <div className="add-activity">
          <input
            type="text"
            value={newActivity}
            maxLength={30}
            placeholder={t(lang, 'timer.addActivity')}
            onChange={(e) => setNewActivity(e.target.value)}
            aria-label={t(lang, 'timer.activityName')}
          />
          <button type="button" className="btn-secondary" onClick={addActivity} disabled={!newActivity.trim()}>
            {t(lang, 'timer.add')}
          </button>
        </div>
      )}

        </>
      )}

      <TimerRing
        vegetableId={session.vegetableId}
        remainingMs={finished ? 0 : remaining}
        totalMs={totalMs}
        mode={breakMode ? 'break' : 'focus'}
      />
      {session.status === 'paused' && !finished && <p className="paused-label">{t(lang, 'timer.paused')}</p>}

      {!finished ? (
        <div className="timer-actions">
          <button
            type="button"
            className="btn-primary"
            disabled={readOnly}
            onClick={() => {
              void unlockAudio()
              const next = session.status === 'paused' ? resumeSession(session, Date.now()) : pauseSession(session, Date.now())
              onUpdate({ ...data, runningSession: next })
            }}
          >
            {session.status === 'paused' ? t(lang, 'timer.resume') : t(lang, 'timer.pause')}
          </button>
          {breakMode ? (
            <button type="button" className="btn-secondary" disabled={readOnly} onClick={onDiscard}>
              {t(lang, 'timer.skipBreak')}
            </button>
          ) : (
            <button type="button" className="btn-danger-outline" disabled={readOnly} onClick={() => setConfirmExit(true)}>
              {t(lang, 'timer.exit')}
            </button>
          )}
        </div>
      ) : (
        breakMode ? (
          <div className="timer-actions finish-actions">
            <p className="finished-label" dir="auto">{t(lang, 'timer.breakFinished')}</p>
            <p className="readonly-note" dir="auto">{t(lang, 'timer.breakFinishedBody')}</p>
            <button type="button" className="btn-primary" disabled={readOnly} onClick={onDiscard}>
              {t(lang, 'timer.goHome')}
            </button>
          </div>
        ) : (
        <div className="timer-actions finish-actions">
          <p className="finished-label">{t(lang, 'timer.finished')}</p>
          <button type="button" className="btn-primary" disabled={readOnly} onClick={() => { void unlockAudio(); onSave() }}>
            {t(lang, 'timer.save')}
          </button>
          <button type="button" className="btn-danger" disabled={readOnly} onClick={() => setConfirmDiscard(true)}>
            {t(lang, 'timer.discard')}
          </button>
        </div>
        )
      )}

      <p className="timer-remaining-text">{formatClock(finished ? 0 : remaining)}</p>

      {confirmExit && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'timer.confirmExitTitle')}>
          <div className="dialog">
            <h2>{t(lang, 'timer.confirmExitTitle')}</h2>
            <p>{t(lang, 'timer.confirmExitBody')}</p>
            <div className="dialog-actions">
              <button type="button" className="btn-danger" onClick={onDiscard}>
                {t(lang, 'timer.confirm')}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setConfirmExit(false)}>
                {t(lang, 'timer.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDiscard && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'timer.confirmDiscardTitle')}>
          <div className="dialog">
            <h2>{t(lang, 'timer.confirmDiscardTitle')}</h2>
            <p>{t(lang, 'timer.confirmDiscardBody')}</p>
            <div className="dialog-actions">
              <button type="button" className="btn-danger" onClick={onDiscard}>
                {t(lang, 'timer.confirm')}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setConfirmDiscard(false)}>
                {t(lang, 'timer.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
