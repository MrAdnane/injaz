import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import type { SessionItem, Stats } from '../lib/api';
import { useApp } from '../context/AppContext';
import { Card, EmptyState, ErrorState, Skeleton } from '../components/ui';

const PIE_COLORS = ['#2DD4BF', '#FACC15', '#F472B6', '#A78BFA', '#F97316', '#38BDF8'];

export default function StatsPage() {
  const { t, lang } = useApp();
  const [stats, setStats] = useState<Stats | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  function load() {
    setLoading(true); setError(false);
    Promise.all([api.getStats(), api.getSessions({ range: '30d', mode: 'focus' })])
      .then(([s, list]) => { setStats(s); setSessions(Array.isArray(list) ? list : list.data ?? []); })
      .catch(() => setError(true)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  const monthMinutes = useMemo(() => sessions.reduce((a, s) => a + s.duration_minutes, 0), [sessions]);
  const byTask = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sessions) map.set(s.task_title ?? t('unassigned'), (map.get(s.task_title ?? t('unassigned')) ?? 0) + s.duration_minutes);
    return [...map.entries()].map(([name, minutes]) => ({ name, minutes }));
  }, [sessions, t]);

  const mostProductive = useMemo(() => {
    const byDay = new Map<number, number>();
    for (const s of sessions) byDay.set(new Date(s.started_at).getDay(), (byDay.get(new Date(s.started_at).getDay()) ?? 0) + s.duration_minutes);
    if (byDay.size === 0) return null;
    const [day] = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0];
    const names = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
    return t(names[day]);
  }, [sessions, t]);

  if (loading) return <div className="space-y-3"><Skeleton className="h-10 w-48" /><Skeleton className="h-56" /></div>;
  if (error) return <ErrorState message={t('errorLoading')} onRetry={load} />;
  if (!stats) return <EmptyState title={t('emptyStats')} />;

  const week7 = stats.weekly.map((d) => ({ ...d, day: new Date(d.date).toLocaleDateString(lang === 'ar' ? 'ar' : 'en', { weekday: 'short' }) }));
  const area30 = stats.monthly ?? stats.weekly; // real 30-day series from /api/stats

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">{t('statistics')}</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Mini label={t('todayMinutes')} value={`${stats.today_minutes}`} />
        <Mini label={t('thisWeek')} value={`${stats.weekly.reduce((a, d) => a + d.minutes, 0)} ${t('minutes')}`} />
        <Mini label={t('thisMonth')} value={`${monthMinutes} ${t('minutes')}`} />
        <Mini label={t('totalPoints')} value={`${stats.total_points}`} />
        <Mini label={t('totalSessions')} value={`${stats.total_sessions}`} />
        <Mini label={t('collected')} value={`${stats.collected_count} / 9`} />
        <Mini label={t('currentStreak')} value={`${stats.current_streak} ${t('days')}`} />
        <Mini label={t('mostProductiveDay')} value={mostProductive ?? '—'} />
        <Mini label={`${t('habitRate')} · 7d`} value={`${stats.habit_completion_rate_7d}%`} />
        <Mini label={`${t('habitRate')} · 30d`} value={`${stats.habit_completion_rate_30d}%`} />
      </div>

      <Card>
        <h2 className="mb-3 font-bold">{t('last7')}</h2>
        {stats.weekly.every((d) => d.minutes === 0) ? <EmptyState title={t('emptyStats')} /> : (
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={week7}>
                <XAxis dataKey="day" stroke="#A0A0A0" fontSize={12} /><YAxis stroke="#A0A0A0" fontSize={12} />
                <Tooltip formatter={(v) => [`${v} ${t('minutes')}`, t('todayMinutes')]} contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', borderRadius: 12 }} />
                <Bar dataKey="minutes" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">{t('last30')}</h2>
        {sessions.length === 0 ? <EmptyState title={t('emptyStats')} /> : (
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={area30}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                <XAxis dataKey="date" stroke="#A0A0A0" fontSize={11} /><YAxis stroke="#A0A0A0" fontSize={12} />
                <Tooltip formatter={(v) => [`${v} ${t('minutes')}`, t('todayMinutes')]} contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', borderRadius: 12 }} />
                <Area type="monotone" dataKey="minutes" stroke="#10B981" fill="#10B981" fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">{t('byTask')}</h2>
        {byTask.length === 0 ? <EmptyState title={t('emptyStats')} /> : (
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <div className="h-52 w-52 shrink-0" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byTask} dataKey="minutes" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                    {byTask.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} ${t('minutes')}`, '']} contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-2">
              {byTask.map((row, i) => (
                <li key={row.name} className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="flex-1">{row.name}</span><span className="font-bold">{row.minutes} {t('minutes')}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <Card className="!p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-lg font-extrabold leading-tight">{value}</p>
    </Card>
  );
}
