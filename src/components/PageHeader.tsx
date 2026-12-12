import { useState } from 'react'
import type { JSX } from 'react'
import { SideMenu, type Route } from './SideMenu'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

// Shared header for Phase 2 pages: title, language toggle, hamburger + side menu.
export function PageHeader({
  title,
  lang,
  current,
  onNavigate,
  onToggleLang,
}: {
  title: string
  lang: Lang
  current: Route
  onNavigate: (route: Route) => void
  onToggleLang: () => void
}): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <>
      <header className="home-header">
        <h1 className="home-date" dir="auto">{title}</h1>
        <div className="header-actions">
          <button type="button" className="lang-toggle" onClick={onToggleLang} aria-label={t(lang, 'home.language')}>
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>
          <button type="button" className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label={t(lang, 'nav.menu')}>
            <span className="hamburger" aria-hidden="true"><span /><span /><span /></span>
          </button>
        </div>
      </header>
      <SideMenu open={menuOpen} lang={lang} current={current} onClose={() => setMenuOpen(false)} onNavigate={onNavigate} />
    </>
  )
}
