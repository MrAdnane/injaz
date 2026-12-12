import { useState } from 'react'
import type { JSX } from 'react'
import { PageHeader } from '../components/PageHeader'
import type { Route } from '../components/SideMenu'
import { activityDisplayName, t } from '../lib/i18n'
import { formatDuration } from '../lib/time'
import { activityTotals, earliestSessionDay } from '../lib/stats'
import { cleanActivityName } from '../lib/settings'
import { GENERAL_ACTIVITY_ID } from '../lib/storage'
import type { Activity, AppData, Lang } from '../lib/types'

export function ActivitiesPage({ data, lang, onUpdate, onNavigate, onToggleLang }: {
  data: AppData; lang: Lang
  onUpdate: (next: AppData) => void
  onNavigate: (r: Route) => void
  onToggleLang: () => void
}): JSX.Element {
  const [newName, setNewName] = useState('')
  const [error, setError] = useState('')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<Activity | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleting, setDeleting] = useState<Activity | null>(null)

  const duplicate = (name: string, exceptId?: string) =>
    data.activities.some((a) => a.id !== exceptId && activityDisplayName(a, lang).toLowerCase() === name.toLowerCase())

  const add = () => {
    const name = cleanActivityName(newName)
    if (!name) { setError(t(lang, 'activities.invalidName')); return }
    setError('')
    setNewName('')
    onUpdate({
      ...data,
      activities: [...data.activities, { id: `act_${Date.now().toString(36)}`, name, createdAt: new Date().toISOString() }],
    })
  }

  const saveRename = () => {
    if (!renaming) return
    const name = cleanActivityName(renameValue)
    if (!name) { setError(t(lang, 'activities.invalidName')); return }
    setError('')
    onUpdate({ ...data, activities: data.activities.map((a) => (a.id === renaming.id ? { ...a, name } : a)) })
    setRenaming(null)
  }

  // Keep: sessions move to General. Delete: sessions removed, totals recompute
  // (Today/stars/streak/stats are all derived from sessions). A running session
  // on the deleted activity moves to General either way, so it is never orphaned.
  const doDelete = (keepSessions: boolean) => {
    if (!deleting || deleting.id === GENERAL_ACTIVITY_ID) return
    const sessions = keepSessions
      ? data.sessions.map((s) => (s.activityId === deleting.id ? { ...s, activityId: GENERAL_ACTIVITY_ID } : s))
      : data.sessions.filter((s) => s.activityId !== deleting.id)
    onUpdate({
      ...data,
      activities: data.activities.filter((a) => a.id !== deleting.id),
      sessions,
      runningSession: data.runningSession?.activityId === deleting.id
        ? { ...data.runningSession, activityId: GENERAL_ACTIVITY_ID }
        : data.runningSession,
      meta: { ...data.meta, firstUseDate: earliestSessionDay(sessions) },
    })
    setDeleting(null)
  }

  return (
    <div className="page">
      <PageHeader title={t(lang, 'activities.title')} lang={lang} current="activities" onNavigate={onNavigate} onToggleLang={onToggleLang} />
      <div className="add-activity">
        <input type="text" value={newName} maxLength={40} placeholder={t(lang, 'activities.name')}
          aria-label={t(lang, 'activities.name')} onChange={(e) => setNewName(e.target.value)} />
        <button type="button" className="btn-primary add-btn" onClick={add} aria-label={t(lang, 'activities.add')}>+</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {newName.trim() && duplicate(newName.trim()) && <p className="form-note">{t(lang, 'activities.duplicateNote')}</p>}

      <ul className="row-list">
        {data.activities.map((a) => {
          const totals = activityTotals(data.sessions, a.id)
          const display = activityDisplayName(a, lang)
          return (
            <li key={a.id} className="row-card">
              <div className="row-main">
                <span className="row-name">{display}</span>
                <span className="row-sub">
                  <bdi>{formatDuration(totals.totalMinutes, lang)}</bdi>
                  {' · '}
                  <bdi>{t(lang, 'activities.sessions', { n: totals.count })}</bdi>
                </span>
              </div>
              <div className="row-menu-wrap">
                <button type="button" className="icon-btn" aria-label={t(lang, 'activities.more', { name: display })}
                  aria-expanded={openMenuId === a.id}
                  onClick={() => setOpenMenuId(openMenuId === a.id ? null : a.id)}>⋮</button>
                {openMenuId === a.id && (
                  <div className="row-menu">
                    <button type="button" onClick={() => { setRenaming(a); setRenameValue(display); setOpenMenuId(null) }}>
                      {t(lang, 'activities.rename')}
                    </button>
                    {a.id !== GENERAL_ACTIVITY_ID && (
                      <button type="button" className="menu-danger" onClick={() => { setDeleting(a); setOpenMenuId(null) }}>
                        {t(lang, 'activities.delete')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {data.activities.length <= 1 && <p className="empty-note">{t(lang, 'activities.empty')}</p>}

      {renaming && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'activities.rename')}>
          <div className="dialog">
            <h2>{t(lang, 'activities.rename')}</h2>
            <input type="text" className="dialog-input" value={renameValue} maxLength={40}
              aria-label={t(lang, 'activities.name')} onChange={(e) => setRenameValue(e.target.value)} />
            {renameValue.trim() && duplicate(renameValue.trim(), renaming.id) && (
              <p className="form-note">{t(lang, 'activities.duplicateNote')}</p>
            )}
            <div className="dialog-actions">
              <button type="button" className="btn-primary" onClick={saveRename}>{t(lang, 'activities.save')}</button>
              <button type="button" className="btn-secondary" onClick={() => setRenaming(null)}>{t(lang, 'activities.cancel')}</button>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <div className="dialog-overlay" role="alertdialog" aria-label={t(lang, 'activities.deleteTitle', { name: activityDisplayName(deleting, lang) })}>
          <div className="dialog">
            <h2>{t(lang, 'activities.deleteTitle', { name: activityDisplayName(deleting, lang) })}</h2>
            <p>{t(lang, 'activities.deleteBody')}</p>
            <div className="dialog-actions">
              <button type="button" className="btn-primary" onClick={() => doDelete(true)}>
                {t(lang, 'activities.keepSessions')} — {t(lang, 'activities.keepSessionsHint')}
              </button>
              <button type="button" className="btn-danger" onClick={() => doDelete(false)}>
                {t(lang, 'activities.deleteSessions')} — {t(lang, 'activities.deleteSessionsHint')}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setDeleting(null)}>{t(lang, 'activities.cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
