import { useState } from 'react'
import type { JSX } from 'react'
import { PageHeader } from '../components/PageHeader'
import type { Route } from '../components/SideMenu'
import { Bowl } from '../components/Bowl'
import { LogoMark } from '../components/icons'
import { t } from '../lib/i18n'
import { downloadExport, resetAllData } from '../lib/storage'
import type { AppData, Lang } from '../lib/types'

export function AboutPage({ data, lang, onNavigate, onToggleLang }: {
  data: AppData; lang: Lang
  onNavigate: (r: Route) => void
  onToggleLang: () => void
}): JSX.Element {
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <div className="page">
      <PageHeader title={t(lang, 'about.title')} lang={lang} current="about" onNavigate={onNavigate} onToggleLang={onToggleLang} />
      <section className="stat-card about-card">
        <span className="about-logo" aria-hidden="true">
          <LogoMark size={56} />
        </span>
        <h2 className="about-name">{t(lang, 'app.name')}</h2>
        <span className="version-pill"><bdi>{t(lang, 'about.version', { v: '1.0.0' })}</bdi></span>
        <p className="about-tagline">{t(lang, 'app.tagline')}</p>
        <div className="about-bowl" aria-hidden="true">
          <Bowl todayMinutes={0} lastMilestone={data.settings.milestones[3]} todaySessions={[]} compact />
        </div>
        <p className="stat-note about-privacy">{t(lang, 'about.privacy')}</p>
        <div className="dialog-actions">
          <button type="button" className="btn-secondary" onClick={() => downloadExport(data)}>{t(lang, 'about.export')}</button>
          <button type="button" className="btn-danger-outline" onClick={() => setConfirmReset(true)}>{t(lang, 'about.reset')}</button>
        </div>
      </section>
      {confirmReset && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'settings.resetTitle')}>
          <div className="dialog">
            <h2>{t(lang, 'settings.resetTitle')}</h2>
            <p>{t(lang, 'settings.resetBody')}</p>
            <div className="dialog-actions">
              <button type="button" className="btn-danger" onClick={resetAllData}>{t(lang, 'settings.resetConfirm')}</button>
              <button type="button" className="btn-secondary" onClick={() => setConfirmReset(false)}>{t(lang, 'settings.cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
