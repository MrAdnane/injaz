import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Download, LogOut, Trash2 } from 'lucide-react';
import { api, setToken } from '../lib/api';
import { useApp } from '../context/AppContext';
import { playSound } from '../lib/sound';
import type { SoundName } from '../lib/sound';
import { Button, Card, GhostButton, Input, Label, Modal } from '../components/ui';

export default function Settings() {
  const { t, lang, theme, setTheme, setLang, settings, updateSettings, user, logout } = useApp();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [displayName, setDisplayName] = useState(user?.display_name ?? user?.name ?? '');
  const [exporting, setExporting] = useState(false);

  function flashSaved() { setSaved(true); window.setTimeout(() => setSaved(false), 2000); }
  async function patch(patch: Parameters<typeof updateSettings>[0]) { await updateSettings(patch); flashSaved(); }

  const num = (key: 'focus_minutes' | 'short_break_minutes' | 'long_break_minutes' | 'long_break_interval' | 'daily_goal_minutes', min: number, max: number) => (
    <input type="number" min={min} max={max} value={settings[key]} aria-label={t(key === 'focus_minutes' ? 'focusMinutes' : key === 'short_break_minutes' ? 'shortBreakMinutes' : key === 'long_break_minutes' ? 'longBreakMinutes' : key === 'long_break_interval' ? 'longBreakInterval' : 'dailyGoalMinutes')}
      onChange={(e) => { const v = Math.max(min, Math.min(max, Number(e.target.value) || min)); void patch({ [key]: v }); }}
      className="w-24 rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 text-sm light:border-zinc-300 light:bg-white" />
  );

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">{t('settings')}</h1>
      {saved && <p role="status" className="rounded-xl bg-emerald-950/50 p-3 text-sm font-bold text-emerald-300">{t('saved')}</p>}

      <Card>
        <h2 className="mb-4 font-bold">{t('timerSettings')}</h2>
        <div className="space-y-3 text-sm">
          <Row label={t('focusMinutes')} control={num('focus_minutes', 5, 120)} hint="5–120" />
          <Row label={t('shortBreakMinutes')} control={num('short_break_minutes', 1, 30)} hint="1–30" />
          <Row label={t('longBreakMinutes')} control={num('long_break_minutes', 5, 60)} hint="5–60" />
          <Row label={t('longBreakInterval')} control={num('long_break_interval', 2, 6)} hint="2–6" />
          <Row label={t('autoTransition')} control={
            <input type="checkbox" checked={settings.auto_transition} onChange={(e) => void patch({ auto_transition: e.target.checked })} className="h-5 w-5 accent-teal-500" aria-label={t('autoTransition')} />} />
          <Row label={t('dailyGoalMinutes')} control={num('daily_goal_minutes', 30, 480)} hint="30–480" />
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">{t('soundSettings')}</h2>
        <div className="space-y-3 text-sm">
          <Row label={t('soundChoice')} control={
            <select value={settings.sound} onChange={(e) => void patch({ sound: e.target.value })} className="rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 light:border-zinc-300 light:bg-white">
              <option value="bell">{t('bell')}</option><option value="chime">{t('chime')}</option><option value="gong">{t('gong')}</option>
            </select>} />
          <Row label={t('volume')} control={
            <input type="range" min={0} max={100} value={settings.volume} onChange={(e) => void patch({ volume: Number(e.target.value) })} aria-label={t('volume')} className="w-40 accent-teal-500" />} hint={`${settings.volume}%`} />
          <Row label={t('mute')} control={
            <input type="checkbox" checked={!settings.sound_enabled} onChange={(e) => void patch({ sound_enabled: !e.target.checked })} className="h-5 w-5 accent-teal-500" aria-label={t('mute')} />} />
          <Button onClick={() => { playSound(settings.sound as SoundName, settings.volume, settings.sound_enabled); }} className="bg-zinc-700 hover:bg-zinc-600">{t('soundChoice')} — {t('bell')}</Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">{t('notifications')}</h2>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={settings.notifications_enabled} onChange={(e) => void patch({ notifications_enabled: e.target.checked })} className="h-5 w-5 accent-teal-500" />
            {t('notificationsEnabled')}
          </label>
          <Button onClick={async () => {
            if (!('Notification' in window)) return;
            const p = await Notification.requestPermission();
            if (p === 'granted') await patch({ notifications_enabled: true });
          }} className="bg-zinc-700 hover:bg-zinc-600"><Bell size={16} />{t('requestPermission')}</Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">{t('appearance')} · {t('language')}</h2>
        <div className="space-y-3 text-sm">
          <Row label={t('theme')} control={
            <select value={theme} onChange={(e) => { setTheme(e.target.value); flashSaved(); }} className="rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 light:border-zinc-300 light:bg-white">
              <option value="dark">{t('dark')}</option><option value="light">{t('light')}</option><option value="system">{t('system')}</option>
            </select>} />
          <Row label={t('language')} control={
            <select value={lang} onChange={(e) => { setLang(e.target.value as 'ar' | 'en'); flashSaved(); }} className="rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 light:border-zinc-300 light:bg-white">
              <option value="ar">{t('arabic')}</option><option value="en">{t('english')}</option>
            </select>} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">{t('account')}</h2>
        <div className="space-y-3">
          <div><Label>{t('displayName')}</Label>
            <div className="flex gap-2">
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              <Button onClick={() => void patch({ display_name: displayName })}>{t('save')}</Button>
            </div>
          </div>
          <p className="text-sm text-zinc-500">{user?.email}</p>
          <Button onClick={() => { logout(); navigate('/login'); }} className="bg-zinc-700 hover:bg-zinc-600"><LogOut size={16} />{t('signOut')}</Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">{t('data')}</h2>
        <div className="flex flex-wrap gap-2">
          <Button onClick={async () => { setExporting(true); try { await api.download('/export/all.json', 'injaz-data.json'); } catch { /* ignore */ } setExporting(false); }} disabled={exporting} className="bg-zinc-700 hover:bg-zinc-600"><Download size={16} />{t('exportJson')}</Button>
          <Button onClick={async () => { setExporting(true); try { await api.download('/export/sessions.csv', 'injaz-sessions.csv'); } catch { /* ignore */ } setExporting(false); }} disabled={exporting} className="bg-zinc-700 hover:bg-zinc-600"><Download size={16} />{t('exportSessions')}</Button>
          <Button onClick={() => setDeleteOpen(true)} className="bg-red-600 hover:bg-red-500"><Trash2 size={16} />{t('deleteData')}</Button>
        </div>
      </Card>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title={t('deleteData')}>
        <p className="text-sm text-red-300">{t('deleteWarning')}</p>
        <div className="mt-4"><Label>{t('typeToConfirm')} — DELETE / احذف</Label>
          <Input value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="DELETE" />
        </div>
        <div className="mt-5 flex gap-2">
          <GhostButton className="flex-1" onClick={() => setDeleteOpen(false)}>{t('cancel')}</GhostButton>
          <Button className="flex-1 bg-red-600 hover:bg-red-500" disabled={deleteText.trim() !== 'DELETE' && deleteText.trim() !== 'احذف'}
            onClick={async () => {
              try { await api.deleteAccount(); } catch { /* proceed locally regardless */ }
              setToken(null); setDeleteOpen(false); navigate('/login');
            }}>{t('delete')}</Button>
        </div>
      </Modal>
    </div>
  );
}

function Row({ label, control, hint }: { label: string; control: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span>{label}{hint ? <span className="ms-2 text-xs text-zinc-500">{hint}</span> : null}</span>
      {control}
    </div>
  );
}
