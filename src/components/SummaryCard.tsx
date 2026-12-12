import type { JSX } from 'react'
import { StarRow } from './StarRow'
import { FlameIcon, PlayPauseIcon } from './icons'
import { ProgressBar } from './ProgressBar'
import { Bowl } from './Bowl'
import { formatDuration } from '../lib/time'
import { starsForMinutes } from '../lib/milestones'
import { t } from '../lib/i18n'
import { tipText } from '../data/tips'
import type { AppData, Lang } from '../lib/types'
import type { Tip } from '../data/tips'

export function SummaryCard({
  data,
  lang,
  todayMinutes,
  streak,
  tip,
  tipsPaused,
  onToggleTips,
}: {
  data: AppData
  lang: Lang
  todayMinutes: number
  streak: number
  tip: Tip
  tipsPaused: boolean
  onToggleTips: () => void
}): JSX.Element {
  const stars = starsForMinutes(todayMinutes, data.settings.milestones)
  const todaySessions = data.sessions
    .filter((s) => {
      const d = new Date(s.startedAt)
      const now = new Date()
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
    })
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
  return (
    <section className="summary-card" aria-label={t(lang, 'home.today')}>
      <StarRow stars={stars} />
      <div className="today-row">
        <span className="today-text">
          <bdi>{t(lang, 'home.today')}</bdi>
          <span className="today-value">{formatDuration(todayMinutes, lang)}</span>
        </span>
        <span className="streak-pill">
          <FlameIcon />
          <bdi>{t(lang, 'home.streak', { n: streak })}</bdi>
        </span>
      </div>
      <Bowl todayMinutes={todayMinutes} lastMilestone={data.settings.milestones[3]} todaySessions={todaySessions} />
      <ProgressBar todayMinutes={todayMinutes} milestones={data.settings.milestones} />
      <div className="tip-row">
        <p className="tip-text" dir="auto">{tipText(tip, lang)}</p>
        <button
          type="button"
          className="icon-btn tip-toggle"
          onClick={onToggleTips}
          aria-label={tipsPaused ? t(lang, 'tips.play') : t(lang, 'tips.pause')}
          aria-pressed={tipsPaused}
        >
          <PlayPauseIcon paused={tipsPaused} />
        </button>
      </div>
    </section>
  )
}
