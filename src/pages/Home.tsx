import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import { VegetableCard } from '../components/VegetableCard'
import { SummaryCard } from '../components/SummaryCard'
import { SideMenu, type Route } from '../components/SideMenu'
import { StarRow } from '../components/StarRow'
import { VEGETABLES, type Vegetable } from '../data/vegetables'
import { TIPS } from '../data/tips'
import { formatDate, t } from '../lib/i18n'
import { dayKey, formatClock, getRemainingMs } from '../lib/time'
import { dayTotals } from '../lib/streak'
import { computeStreak } from '../lib/streak'
import { isBreak } from '../lib/timer'
import type { AppData, Lang } from '../lib/types'

export function Home({
  data,
  lang,
  celebration,
  onStart,
  onToggleLang,
  onToggleTips,
  onGoTimer,
  onClearCelebration,
  onNavigate,
}: {
  data: AppData
  lang: Lang
  celebration: number | null
  onStart: (v: Vegetable) => void
  onToggleLang: () => void
  onToggleTips: () => void
  onGoTimer: () => void
  onClearCelebration: () => void
  onNavigate: (r: Route) => void
}): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false)
  const [tipIndex, setTipIndex] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [startBlocked, setStartBlocked] = useState(false)
  const tipsPaused = data.settings.tipsPaused

  // Tip rotation every 12 s, paused by the toggle (not the timer).
  useEffect(() => {
    if (tipsPaused) return
    const id = window.setInterval(() => setTipIndex((i) => (i + 1) % TIPS.length), 12000)
    return () => window.clearInterval(id)
  }, [tipsPaused])

  // Tick for the running-session banner.
  useEffect(() => {
    if (!data.runningSession) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [data.runningSession])

  // Celebration overlay auto-dismisses.
  useEffect(() => {
    if (celebration === null) return
    const id = window.setTimeout(onClearCelebration, 3000)
    return () => window.clearTimeout(id)
  }, [celebration, onClearCelebration])

  const today = dayKey(new Date())
  const todaySessions = data.sessions.filter((s) => dayKey(new Date(s.startedAt)) === today)
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.durationMin, 0)
  const counts = new Map<string, number>()
  for (const s of todaySessions) counts.set(s.vegetableId, (counts.get(s.vegetableId) ?? 0) + 1)
  const streak = computeStreak(dayTotals(data.sessions), data.settings.milestones[0], today)
  const running = data.runningSession
  const runningRemaining = running ? getRemainingMs(running, now) : 0

  return (
    <div className="page">
      <header className="home-header">
        <h1 className="home-date" dir="auto">{formatDate(new Date(), lang)}</h1>
        <div className="header-actions">
          <button type="button" className="lang-toggle" onClick={onToggleLang} aria-label={t(lang, 'home.language')}>
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>
          <button type="button" className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label={t(lang, 'nav.menu')}>
            <span className="hamburger" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <SideMenu open={menuOpen} lang={lang} current="home" onClose={() => setMenuOpen(false)} onNavigate={onNavigate} />

      {running && (
        <button type="button" className="running-banner" onClick={onGoTimer}>
          <bdi>
            {runningRemaining <= 0 || running.status === 'finished-awaiting-save'
              ? t(lang, isBreak(running) ? 'home.breakFinishedBanner' : 'timer.finished')
              : isBreak(running)
                ? t(lang, 'home.breakRunning', { time: formatClock(runningRemaining) })
                : t(lang, 'home.sessionRunning', {
                    name: t(lang, `vegetables.${running.vegetableId}`),
                    time: formatClock(runningRemaining),
                  })}{' '}
            — {t(lang, 'home.returnToTimer')}
          </bdi>
        </button>
      )}
      {startBlocked && <p className="readonly-note">{t(lang, 'home.finishCurrentFirst')}</p>}

      <main>
        <div className="veg-grid">
          {VEGETABLES.map((v) => (
            <VegetableCard
              key={v.id}
              vegetable={v}
              count={counts.get(v.id) ?? 0}
              lang={lang}
              onStart={(v) => {
                if (data.runningSession) {
                  setStartBlocked(true)
                  return
                }
                setStartBlocked(false)
                onStart(v)
              }}
              disabled={false}
            />
          ))}
        </div>

        <SummaryCard
          data={data}
          lang={lang}
          todayMinutes={todayMinutes}
          streak={streak}
          tip={TIPS[tipIndex]}
          tipsPaused={tipsPaused}
          onToggleTips={onToggleTips}
        />
      </main>

      <footer className="home-footer" dir="auto">{t(lang, 'home.footerHint')}</footer>

      {celebration !== null && (
        <div className="celebration" role="status">
          <StarRow stars={celebration as 0.5 | 1 | 2 | 3} />
          <p>{t(lang, 'home.celebration')}</p>
        </div>
      )}
    </div>
  )
}
