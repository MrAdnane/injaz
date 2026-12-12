import { useState } from 'react'
import type { JSX } from 'react'
import { PageHeader } from '../components/PageHeader'
import type { Route } from '../components/SideMenu'
import { VegetableIcon } from '../components/icons'
import { VEGETABLES } from '../data/vegetables'
import { formatChartDay, t } from '../lib/i18n'
import { dayKey, formatDuration } from '../lib/time'
import { dailyAverageSinceFirstUse, last7WorkingDaysAverage, last7Days, favoriteVegetables } from '../lib/stats'
import type { AppData, Lang } from '../lib/types'

// English names only for the A-Z tie-break, in both languages (spec §8.4).
const ENGLISH_NAMES: Record<string, string> = {
  cucumber: 'Cucumber', lemon: 'Lemon', olive: 'Olive', carrot: 'Carrot', tomato: 'Tomato',
  'bell-pepper': 'Bell pepper', cabbage: 'Cabbage', beet: 'Beet', avocado: 'Avocado',
}

export function StatisticsPage({ data, lang, onNavigate, onToggleLang }: {
  data: AppData; lang: Lang
  onNavigate: (r: Route) => void
  onToggleLang: () => void
}): JSX.Element {
  const [showEmpty, setShowEmpty] = useState(true)
  const today = dayKey(new Date())
  const daily = dailyAverageSinceFirstUse(data.sessions, data.meta.firstUseDate, today)
  const working = last7WorkingDaysAverage(data.sessions, today)
  const chart = last7Days(data.sessions, today)
  const shown = showEmpty ? chart : chart.filter((d) => d.minutes > 0)
  const max = Math.max(1, ...chart.map((d) => d.minutes))
  const favorites = favoriteVegetables(
    data.sessions,
    VEGETABLES.map((v) => ({ id: v.id, englishName: ENGLISH_NAMES[v.id] })),
  )

  return (
    <div className="page">
      <PageHeader title={t(lang, 'statistics.title')} lang={lang} current="statistics" onNavigate={onNavigate} onToggleLang={onToggleLang} />
      {data.sessions.length === 0 ? (
        <p className="empty-note">{t(lang, 'statistics.empty')}</p>
      ) : (
        <>
          <section className="stat-card">
            <h2>{t(lang, 'statistics.dailyAverage')}</h2>
            <p className="stat-value">{formatDuration(Math.round(daily.average), lang)}</p>
            <p className="stat-note bidi-text" dir="auto">{t(lang, 'statistics.dailyAverageFormula', {
              total: formatDuration(daily.totalMinutes, lang), days: daily.days,
            })}</p>
          </section>

          <section className="stat-card">
            <h2>{t(lang, 'statistics.workingAverage')}</h2>
            <p className="stat-value">{formatDuration(Math.round(working.average), lang)}</p>
            <p className="stat-note bidi-text" dir="auto">
              {working.workingDays === 0 ? t(lang, 'statistics.noRecent') : t(lang, 'statistics.workingAverageNote')}
            </p>
          </section>

          <section className="stat-card">
            <h2>{t(lang, 'statistics.last7')}</h2>
            <label className="toggle-row">
              <span>{t(lang, 'statistics.showEmptyDays')}</span>
              <input type="checkbox" checked={showEmpty} onChange={(e) => setShowEmpty(e.target.checked)} />
            </label>
            {!showEmpty && <p className="stat-note bidi-text" dir="auto">{t(lang, 'statistics.showingSome', { n: shown.length })}</p>}
            <div className="chart" role="img" aria-label={t(lang, 'statistics.last7')}>
              {shown.map((d) => (
                <div key={d.day} className="chart-col">
                  <span className="chart-value"><bdi>{formatDuration(d.minutes, lang)}</bdi></span>
                  <div className="chart-bar-track">
                    <div
                      className={`chart-bar${d.day === today ? ' chart-bar-today' : ''}`}
                      style={{ height: `${Math.max(d.minutes ? 4 : 0, (d.minutes / max) * 100)}%` }}
                    />
                  </div>
                  <span className="chart-label"><bdi>{formatChartDay(d.day, lang)}</bdi></span>
                </div>
              ))}
            </div>
          </section>

          <section className="stat-card">
            <h2>{t(lang, 'statistics.favorites')}</h2>
            <ol className="row-list fav-list">
              {favorites.map((f, i) => (
                <li key={f.id} className="row-card">
                  <span className="fav-rank">{i + 1}</span>
                  <VegetableIcon id={f.id} size={36} />
                  <div className="row-main">
                    <span className="row-name">{t(lang, `vegetables.${f.id}`)}</span>
                    <span className="row-sub"><bdi>{formatDuration(f.totalMinutes, lang)}</bdi></span>
                  </div>
                  <span className="fav-count"><bdi>{t(lang, 'statistics.count', { n: f.count })}</bdi></span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  )
}
