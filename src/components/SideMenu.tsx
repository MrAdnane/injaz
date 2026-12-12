import { useEffect } from 'react'
import type { JSX } from 'react'
import { LogoMark, NavIcon, type NavIconName } from './icons'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

export type Route = 'home' | 'timer' | 'activities' | 'statistics' | 'settings' | 'about'

// Side menu drawer.
//
// The drawer opens from the right — the same side as the hamburger button —
// in English and Arabic. Arabic keeps the English layout, only the text is
// translated (2026-12-12), so there is no RTL mirroring. The side is handled
// in CSS (.menu-overlay { justify-content: flex-end }); this component only
// renders the content.
export function SideMenu({
  open, lang, current, onClose, onNavigate,
}: {
  open: boolean
  lang: Lang
  current: Route
  onClose: () => void
  onNavigate: (route: Route) => void
}): JSX.Element {
  // Escape closes the drawer, like tapping the backdrop.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return <></>
  const items: { route: Route; key: string; icon: NavIconName }[] = [
    { route: 'home', key: 'nav.home', icon: 'home' },
    { route: 'activities', key: 'nav.activities', icon: 'activities' },
    { route: 'statistics', key: 'nav.statistics', icon: 'statistics' },
    { route: 'settings', key: 'nav.settings', icon: 'settings' },
    { route: 'about', key: 'nav.about', icon: 'about' },
  ]
  return (
    <div className="menu-overlay" onClick={onClose}>
      <nav className="menu-drawer" onClick={(e) => e.stopPropagation()} aria-label={t(lang, 'nav.menu')}>
        <div className="menu-head">
          <span className="menu-brand">
            <span className="menu-logo"><LogoMark size={34} /></span>
            <span className="menu-brand-text">
              <strong>{t(lang, 'app.name')}</strong>
              <small>{t(lang, 'app.tagline')}</small>
            </span>
          </span>
          <button type="button" className="icon-btn menu-close" onClick={onClose} aria-label={t(lang, 'nav.close')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="menu-items">
          {items.map((item) => (
            <button
              key={item.route}
              type="button"
              className={`menu-item${current === item.route ? ' menu-item-current' : ''}`}
              aria-current={current === item.route ? 'page' : undefined}
              onClick={() => { onNavigate(item.route); onClose() }}
            >
              <span className="menu-item-icon"><NavIcon name={item.icon} /></span>
              <span className="menu-item-label">{t(lang, item.key)}</span>
              <span className="menu-chevron" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </span>
            </button>
          ))}
        </div>

        <footer className="menu-foot">
          <span>{t(lang, 'about.version', { v: '1.0.0' })}</span>
        </footer>
      </nav>
    </div>
  )
}
