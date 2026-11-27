import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../lib/api';
import type { SessionItem } from '../lib/api';
import { useApp } from '../context/AppContext';
import { Button, Card, EmptyState, ErrorState, Skeleton } from '../components/ui';

type Range = 'today' | '7d' | '30d' | 'all';
type ModeFilter = 'all' | 'focus' | 'short_break' | 'long_break';
const PAGE_SIZE = 20;

export default function History() {
  const { t, lang } = useApp();
  const [range, setRange] = useState<Range>('7d');
  const [mode, setMode] = useState<ModeFilter>('all');
  const [items, setItems] = useState<SessionItem[]>([]);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [exporting, setExporting] = useState(false);

  function load() {
    setLoading(true); setError(false); setVisible(PAGE_SIZE);
    api.getSessions({ range, mode })
      .then((list) => setItems(Array.isArray(list) ? list : list.data ?? []))
      .catch(() => setError(true)).finally(() => setLoading(false));
  }
  useEffect(load, [range, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const modeLabel = (m: string) => m === 'focus' ? t('focus') : m === 'short_break' ? t('shortBreak') : t('longBreak');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{t('history')}</h1>
        <Button onClick={async () => {
          setExporting(true);
          try { await api.download('/export/sessions.csv', 'injaz-sessions.csv'); } catch { /* ignore */ }
          setExporting(false);
        }} disabled={exporting}><Download size={16} />{t('exportCsv')}</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['today', '7d', '30d', 'all'] as Range[]).map((r) => (
          <button key={r} onClick={() => setRange(r)} className={`rounded-xl px-3 py-2 text-sm font-bold ${range === r ? 'bg-teal-500 text-white' : 'bg-zinc-800 text-zinc-300 light:bg-zinc-100 light:text-zinc-700'}`}>
            {t(r === 'today' ? 'rangeToday' : r === '7d' ? 'range7' : r === '30d' ? 'range30' : 'rangeAll')}
          </button>
        ))}
        <select value={mode} onChange={(e) => setMode(e.target.value as ModeFilter)} aria-label={t('type')}
          className="rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 text-sm light:border-zinc-300 light:bg-white">
          <option value="all">{t('all')}</option>
          <option value="focus">{t('focus')}</option>
          <option value="short_break">{t('shortBreak')}</option>
          <option value="long_break">{t('longBreak')}</option>
        </select>
      </div>

      {loading ? <Skeleton className="h-64" /> : error ? <ErrorState message={t('errorLoading')} onRetry={load} /> : items.length === 0 ? (
        <EmptyState title={t('noHistory')} />
      ) : (
        <>
          <Card className="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-[#2A2A2A] text-start text-xs text-zinc-500 light:border-zinc-200">
                    <th className="p-3 text-start">{t('date')}</th><th className="p-3 text-start">{t('type')}</th>
                    <th className="p-3 text-start">{t('startEnd')}</th><th className="p-3 text-start">{t('duration')}</th>
                    <th className="p-3 text-start">{t('task')}</th><th className="p-3 text-start">{t('points')}</th>
                    <th className="p-3 text-start">{t('reward')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.slice(0, visible).map((s) => (
                    <tr key={s.id} className="border-b border-[#2A2A2A]/60 last:border-0 light:border-zinc-100">
                      <td className="p-3">{new Date(s.started_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}</td>
                      <td className="p-3">{modeLabel(s.mode)}</td>
                      <td className="p-3 tabular-nums">
                        {new Date(s.started_at).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' })}
                        {' – '}
                        {new Date(s.ended_at).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-3">{s.duration_minutes} {t('minutes')}</td>
                      <td className="p-3">{s.task_title ?? t('unassigned')}</td>
                      <td className="p-3 font-bold text-teal-400">{s.points_earned}</td>
                      <td className="p-3">{s.reward ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          {visible < items.length && (
            <div className="text-center"><Button onClick={() => setVisible((v) => v + PAGE_SIZE)}>{t('loadMore')}</Button></div>
          )}
        </>
      )}
    </div>
  );
}
