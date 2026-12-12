import { useRef, useState } from 'react'
import type { JSX } from 'react'
import { PageHeader } from '../components/PageHeader'
import type { Route } from '../components/SideMenu'
import { t } from '../lib/i18n'
import { clampMilestone, type Milestones } from '../lib/settings'
import { ALERT_SOUNDS, playAlert } from '../lib/audio'
import { downloadExport, resetAllData, validateImportedData } from '../lib/storage'
import { earliestSessionDay } from '../lib/stats'
import type { AppData, Lang } from '../lib/types'

export function SettingsPage({ data, lang, onUpdate, onNavigate, onToggleLang, onImported }: {
  data: AppData; lang: Lang
  onUpdate: (next: AppData) => void
  onNavigate: (r: Route) => void
  onToggleLang: () => void
  onImported: (next: AppData) => void
}): JSX.Element {
  const [importError, setImportError] = useState('')
  const [pendingImport, setPendingImport] = useState<AppData | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const s = data.settings
  const milestoneKeys = ['settings.milestoneHalf', 'settings.milestone1', 'settings.milestone2', 'settings.milestone3']
  // One-time hint: first Settings visit after a first session, until dismissed.
  const showHint = !s.volumeHintDismissed && data.sessions.length > 0

  const setSettings = (patch: Partial<AppData['settings']>) =>
    onUpdate({ ...data, settings: { ...s, ...patch } })

  const onImportFile = async (file: File | undefined) => {
    setImportError('')
    if (!file) return
    try {
      const parsed: unknown = JSON.parse(await file.text())
      const valid = validateImportedData(parsed)
      if (!valid) { setImportError(t(lang, 'settings.importInvalid')); return }
      setPendingImport(valid)
    } catch {
      setImportError(t(lang, 'settings.importInvalid'))
    }
  }

  return (
    <div className="page">
      <PageHeader title={t(lang, 'settings.title')} lang={lang} current="settings" onNavigate={onNavigate} onToggleLang={onToggleLang} />

      {showHint && (
        <div className="hint-card" role="note">
          <p>{t(lang, 'settings.volumeHint')}</p>
          <button type="button" className="btn-secondary" onClick={() => setSettings({ volumeHintDismissed: true })}>
            {t(lang, 'settings.dismiss')}
          </button>
        </div>
      )}

      <section className="stat-card">
        <h2>{t(lang, 'settings.milestones')}</h2>
        <p className="stat-note bidi-text" dir="auto">{t(lang, 'settings.milestoneWarning')}</p>
        {s.milestones.map((value, i) => (
          <div key={i} className="slider-row">
            {/* Name and value are separate elements: one mixed Arabic+digits
                sentence in an LTR container reorders (bidi) and reads wrong. */}
            <div className="slider-head">
              <label htmlFor={`milestone-${i}`} dir="auto">{t(lang, milestoneKeys[i])}</label>
              <span className="value-pill"><bdi>{t(lang, 'settings.minutes', { n: value })}</bdi></span>
            </div>
            <input
              id={`milestone-${i}`} type="range" min={30} max={300} step={10} value={value}
              style={{ '--fill': `${((value - 30) / 270) * 100}%` } as React.CSSProperties}
              aria-label={t(lang, milestoneKeys[i])}
              onChange={(e) => setSettings({ milestones: clampMilestone(s.milestones as Milestones, i, Number(e.target.value)) })}
            />
          </div>
        ))}
      </section>

      <section className="stat-card">
        <h2 dir="auto">{t(lang, 'settings.breaks')}</h2>
        <label className="toggle-row">
          <span dir="auto">{t(lang, 'settings.breaksEnabled')}</span>
          <input type="checkbox" checked={s.breaksEnabled !== false}
            onChange={(e) => setSettings({ breaksEnabled: e.target.checked })} />
        </label>
        <div className={s.breaksEnabled === false ? 'break-options break-options-off' : 'break-options'}>
          <h3 dir="auto">{t(lang, 'settings.shortBreak')}</h3>
          <div className="segmented" role="group" aria-label={t(lang, 'settings.shortBreak')}>
            {[3, 5, 10].map((n) => (
              <button key={n} type="button" disabled={s.breaksEnabled === false}
                aria-pressed={(s.shortBreakMin ?? 5) === n}
                className={(s.shortBreakMin ?? 5) === n ? 'segment segment-on' : 'segment'}
                onClick={() => setSettings({ shortBreakMin: n })}>
                <bdi>{t(lang, 'settings.minutes', { n })}</bdi>
              </button>
            ))}
          </div>
          <h3 dir="auto">{t(lang, 'settings.longBreak')}</h3>
          <div className="segmented" role="group" aria-label={t(lang, 'settings.longBreak')}>
            {[10, 15, 20, 30].map((n) => (
              <button key={n} type="button" disabled={s.breaksEnabled === false}
                aria-pressed={(s.longBreakMin ?? 15) === n}
                className={(s.longBreakMin ?? 15) === n ? 'segment segment-on' : 'segment'}
                onClick={() => setSettings({ longBreakMin: n })}>
                <bdi>{t(lang, 'settings.minutes', { n })}</bdi>
              </button>
            ))}
          </div>
          <p className="stat-note bidi-text" dir="auto">{t(lang, 'settings.longBreakRule')}</p>
        </div>
      </section>

      <section className="stat-card">
        <h2>{t(lang, 'settings.alertSound')}</h2>
        {ALERT_SOUNDS.map((sound) => (
          <div key={sound.id} className="sound-row">
            <label className="sound-label">
              <input type="radio" name="alert-sound" value={sound.id} checked={s.alertSound === sound.id}
                onChange={() => setSettings({ alertSound: sound.id })} />
              <span>{t(lang, sound.labelKey)}</span>
            </label>
            <button type="button" className="btn-secondary preview-btn"
              onClick={() => { void playAlert(sound.id, s.volumeLevel) }}>
              {t(lang, 'settings.preview')}
            </button>
          </div>
        ))}
        <h3>{t(lang, 'settings.volume')}</h3>
        <div className="segmented" role="group" aria-label={t(lang, 'settings.volume')}>
          {([1, 2, 3, 4] as const).map((level) => (
            <button key={level} type="button" aria-pressed={s.volumeLevel === level}
              className={s.volumeLevel === level ? 'segment segment-on' : 'segment'}
              onClick={() => setSettings({ volumeLevel: level })}>{level}</button>
          ))}
        </div>
        <label className="toggle-row">
          <span>{t(lang, 'settings.vibration')}</span>
          <input type="checkbox" checked={s.vibration} onChange={(e) => setSettings({ vibration: e.target.checked })} />
        </label>
      </section>

      <section className="stat-card">
        <h2>{t(lang, 'settings.language')}</h2>
        <div className="segmented" role="group" aria-label={t(lang, 'settings.language')}>
          <button type="button" aria-pressed={lang === 'en'} className={lang === 'en' ? 'segment segment-on' : 'segment'}
            onClick={() => { if (lang !== 'en') onToggleLang() }}>{t(lang, 'settings.english')}</button>
          <button type="button" aria-pressed={lang === 'ar'} className={lang === 'ar' ? 'segment segment-on' : 'segment'}
            onClick={() => { if (lang !== 'ar') onToggleLang() }}>{t(lang, 'settings.arabic')}</button>
        </div>
      </section>

      <section className="stat-card">
        <h2>{t(lang, 'settings.data')}</h2>
        <div className="dialog-actions">
          <button type="button" className="btn-secondary" onClick={() => downloadExport(data)}>{t(lang, 'settings.export')}</button>
          <p className="stat-note bidi-text" dir="auto">{t(lang, 'settings.exportNote')}</p>
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>{t(lang, 'settings.import')}</button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="sr-only"
            aria-label={t(lang, 'settings.import')}
            onChange={(e) => { void onImportFile(e.target.files?.[0]); e.target.value = '' }} />
          {importError && <p className="form-error" role="alert">{importError}</p>}
          <button type="button" className="btn-danger-outline" onClick={() => setConfirmReset(true)}>{t(lang, 'settings.reset')}</button>
        </div>
      </section>

      {pendingImport && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'settings.importConfirmTitle')}>
          <div className="dialog">
            <h2>{t(lang, 'settings.importConfirmTitle')}</h2>
            <p>{t(lang, 'settings.importConfirmBody')}</p>
            <div className="dialog-actions">
              <button type="button" className="btn-primary" onClick={() => {
                const next = { ...pendingImport, meta: { ...pendingImport.meta, firstUseDate: pendingImport.meta.firstUseDate ?? earliestSessionDay(pendingImport.sessions) } }
                setPendingImport(null)
                onImported(next)
              }}>{t(lang, 'settings.importConfirm')}</button>
              <button type="button" className="btn-secondary" onClick={() => setPendingImport(null)}>{t(lang, 'settings.cancel')}</button>
            </div>
          </div>
        </div>
      )}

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
