import { useCallback, useEffect, useState } from 'react'
import { Home } from './pages/Home'
import { TimerPage } from './pages/Timer'
import { ActivitiesPage } from './pages/Activities'
import { StatisticsPage } from './pages/Statistics'
import { SettingsPage } from './pages/Settings'
import { AboutPage } from './pages/About'
import type { Route } from './components/SideMenu'
import { loadData, saveData, downloadRawExport, STORAGE_KEY, OWNER_KEY } from './lib/storage'
import { createBreakSession, createRunningSession, isBreak } from './lib/timer'
import { suggestedBreak, type BreakKind } from './lib/breaks'
import { DEFAULT_TITLE, titleForSession } from './lib/title'
import { dayKey } from './lib/time'
import { starsForMinutes } from './lib/milestones'
import { playMilestoneChime, requestNotificationPermission, unlockAudio } from './lib/audio'
import { t } from './lib/i18n'
import type { AppData, Lang } from './lib/types'
import type { Stars } from './lib/milestones'
import type { Vegetable } from './data/vegetables'


export default function App() {
  const [data, setData] = useState<AppData>(() => loadData().data)
  const [corrupt, setCorrupt] = useState<boolean>(() => loadData().corrupt)
  const [route, setRoute] = useState<Route>(() => (loadData().data.runningSession ? 'timer' : 'home'))
  const [celebration, setCelebration] = useState<Stars | null>(null)
  // Pomodoro break offer after Save (suggested kind highlighted).
  const [breakOffer, setBreakOffer] = useState<BreakKind | null>(null)
  const [pendingBreakOffer, setPendingBreakOffer] = useState<BreakKind | null>(null)
  const [, setOwnerTick] = useState(0)

  const lang: Lang = data.settings.language

  // Arabic keeps the SAME layout as English — only the text is translated
  // (Adnane's decision, 2026-12-12). So dir is always 'ltr': the menu button
  // and drawer stay on the right, the grid/progress/stars do not mirror.
  // lang still switches, so Arabic text and dates render correctly.
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = 'ltr'
  }, [lang])

  // Unlock audio on ANY user gesture (idempotent). This is what makes the
  // alert actually sound: a context created/resumed only at finish time is
  // suspended under autoplay policy, so notes scheduled into it are silent.
  // unlockAudio() also flushes an alert queued while suspended.
  useEffect(() => {
    const unlock = () => { void unlockAudio() }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // Countdown in the browser tab title, globally (any page), once a second.
  const runningForTitle = data.runningSession
  useEffect(() => {
    const update = () => {
      document.title = titleForSession(
        runningForTitle,
        Date.now(),
        lang,
        runningForTitle && !isBreak(runningForTitle)
          ? t(lang, `vegetables.${runningForTitle.vegetableId}`)
          : '',
      )
    }
    update()
    if (!runningForTitle) return
    const id = window.setInterval(update, 1000)
    return () => window.clearInterval(id)
  }, [runningForTitle, lang])
  useEffect(() => () => { document.title = DEFAULT_TITLE }, [])

  // Multi-tab sync: another tab saving data reloads this tab's view.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const loaded = loadData()
        setData(loaded.data)
        setCorrupt(loaded.corrupt)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const updateData = useCallback((next: AppData) => {
    setData(next)
    saveData(next)
  }, [])

  const isOwnerTab = () => {
    try {
      return sessionStorage.getItem(OWNER_KEY) === '1'
    } catch {
      return false
    }
  }
  const readOnly = Boolean(data.runningSession) && !isOwnerTab()

  // The tab that started a session owns it. If that tab was closed, a reopened
  // tab would otherwise be read-only forever with no way to save/discard the
  // pending session, so let the user explicitly take the session over here.
  const takeOverSession = useCallback(() => {
    void unlockAudio()
    try {
      sessionStorage.setItem(OWNER_KEY, '1')
    } catch {
      // ignore
    }
    setOwnerTick((n) => n + 1)
  }, [])

  const startSession = useCallback(
    (vegetable: Vegetable) => {
      if (data.runningSession) return // only one running / pending session
      // Create + resume the AudioContext on this tap (autoplay policy).
      void unlockAudio()
      const session = createRunningSession(vegetable.id, 'act_general', vegetable.minutes)
      const next: AppData = { ...data, runningSession: session }
      try {
        sessionStorage.setItem(OWNER_KEY, '1')
        sessionStorage.setItem('injaz-fresh', '1')
      } catch {
        // ignore
      }
      updateData(next)
      setRoute('timer')
      // Ask for Notification permission after the first session starts.
      void requestNotificationPermission()
    },
    [data, updateData],
  )

  const saveSession = useCallback(() => {
    const session = data.runningSession
    if (!session) return
    // Stars are for the day the session started (midnight rule), not today.
    const startDay = dayKey(new Date(session.startedAt))
    const dayBefore = data.sessions
      .filter((s) => dayKey(new Date(s.startedAt)) === startDay)
      .reduce((sum, s) => sum + s.durationMin, 0)
    const starsBefore = starsForMinutes(dayBefore, data.settings.milestones)
    const saved = {
      id: session.id,
      vegetableId: session.vegetableId,
      activityId: session.activityId,
      durationMin: session.durationMin,
      startedAt: new Date(session.startedAt).toISOString(),
      endedAt: new Date().toISOString(),
      status: 'saved' as const,
    }
    const next: AppData = {
      ...data,
      sessions: [...data.sessions, saved],
      runningSession: null,
      meta: {
        ...data.meta,
        firstUseDate: data.meta.firstUseDate ?? dayKey(new Date(session.startedAt)),
      },
    }
    try {
      sessionStorage.removeItem(OWNER_KEY)
    } catch {
      // ignore
    }
    updateData(next)
    const starsAfter = starsForMinutes(dayBefore + session.durationMin, data.settings.milestones)
    // Pomodoro break offer: suggested long every 4th saved session that day.
    const offer: BreakKind | null =
      data.settings.breaksEnabled === false
        ? null
        : suggestedBreak(
            data.sessions.filter((s) => dayKey(new Date(s.startedAt)) === startDay).length + 1,
          )
    if (starsAfter > starsBefore) {
      void playMilestoneChime(data.settings.volumeLevel)
      setCelebration(starsAfter)
      // Offer the break after the celebration dismisses, not on top of it.
      setPendingBreakOffer(offer)
    } else {
      setBreakOffer(offer)
    }
    setRoute('home')
  }, [data, updateData])

  const startBreak = useCallback(
    (breakKind: BreakKind) => {
      if (data.runningSession) return
      void unlockAudio()
      const minutes =
        breakKind === 'long'
          ? (data.settings.longBreakMin ?? 15)
          : (data.settings.shortBreakMin ?? 5)
      const session = createBreakSession(breakKind, minutes)
      try {
        sessionStorage.setItem(OWNER_KEY, '1')
        sessionStorage.setItem('injaz-fresh', '1')
      } catch {
        // ignore
      }
      setBreakOffer(null)
      updateData({ ...data, runningSession: session })
      setRoute('timer')
      void requestNotificationPermission()
    },
    [data, updateData],
  )

  const discardSession = useCallback(() => {
    setBreakOffer(null)
    setPendingBreakOffer(null)
    if (!data.runningSession) return
    try {
      sessionStorage.removeItem(OWNER_KEY)
    } catch {
      // ignore
    }
    updateData({ ...data, runningSession: null })
    setRoute('home')
  }, [data, updateData])

  const toggleLang = useCallback(() => {
    const nextLang: Lang = lang === 'en' ? 'ar' : 'en'
    updateData({ ...data, settings: { ...data.settings, language: nextLang } })
  }, [data, lang, updateData])

  const toggleTips = useCallback(() => {
    updateData({ ...data, settings: { ...data.settings, tipsPaused: !data.settings.tipsPaused } })
  }, [data, updateData])

  if (corrupt) {
    return (
      <div className="page corrupt-page">
        <p>{t(lang, 'data.corrupt')}</p>
        <button type="button" className="btn-secondary" onClick={downloadRawExport}>
          {t(lang, 'data.export')}
        </button>
        <button
          type="button"
          className="btn-danger"
          onClick={() => {
            try {
              localStorage.removeItem(STORAGE_KEY)
            } catch {
              // ignore
            }
            window.location.reload()
          }}
        >
          {t(lang, 'data.reset')}
        </button>
      </div>
    )
  }

  return (
    <div className="app">
      {route === 'home' && (
        <Home
          data={data}
          lang={lang}
          celebration={celebration}
          onStart={startSession}
          onToggleLang={toggleLang}
          onToggleTips={toggleTips}
          onGoTimer={() => setRoute('timer')}
          onClearCelebration={() => {
            setCelebration(null)
            if (pendingBreakOffer) {
              setBreakOffer(pendingBreakOffer)
              setPendingBreakOffer(null)
            }
          }}
          onNavigate={setRoute}
        />
      )}
      {route === 'timer' && (
        <TimerPage
          data={data}
          lang={lang}
          readOnly={readOnly}
          onUpdate={updateData}
          onSave={saveSession}
          onDiscard={discardSession}
          onGoHome={() => setRoute('home')}
          onTakeOver={takeOverSession}
        />
      )}
      {route === 'activities' && (
        <ActivitiesPage data={data} lang={lang} onUpdate={updateData} onNavigate={setRoute} onToggleLang={toggleLang} />
      )}
      {route === 'statistics' && (
        <StatisticsPage data={data} lang={lang} onNavigate={setRoute} onToggleLang={toggleLang} />
      )}
      {route === 'settings' && (
        <SettingsPage
          data={data} lang={lang} onUpdate={updateData} onNavigate={setRoute} onToggleLang={toggleLang}
          onImported={(next) => { updateData(next); setRoute('home') }}
        />
      )}
      {route === 'about' && (
        <AboutPage data={data} lang={lang} onNavigate={setRoute} onToggleLang={toggleLang} />
      )}

      {breakOffer && !data.runningSession && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'timer.breakOfferTitle')}>
          <div className="dialog break-offer">
            <h2 dir="auto">{t(lang, 'timer.breakOfferTitle')}</h2>
            <p dir="auto">{t(lang, 'timer.breakOfferBody')}</p>
            <div className="dialog-actions">
              {(['short', 'long'] as BreakKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={breakOffer === kind ? 'btn-primary break-choice' : 'btn-secondary break-choice'}
                  onClick={() => startBreak(kind)}
                >
                  <span dir="auto">
                    {t(lang, kind === 'short' ? 'timer.startShortBreak' : 'timer.startLongBreak')}
                  </span>
                  <span className="value-pill">
                    {t(lang, 'settings.minutes', {
                      n: kind === 'short'
                        ? (data.settings.shortBreakMin ?? 5)
                        : (data.settings.longBreakMin ?? 15),
                    })}
                  </span>
                  {breakOffer === kind && (
                    <span className="suggested-badge">{t(lang, 'timer.suggested')}</span>
                  )}
                </button>
              ))}
              <button type="button" className="btn-danger-outline" onClick={() => setBreakOffer(null)}>
                {t(lang, 'timer.skipBreak')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
