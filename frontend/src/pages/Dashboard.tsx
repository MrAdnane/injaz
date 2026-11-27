import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Flame, Play, Star, Target, Timer as TimerIcon, Trophy } from 'lucide-react';
import { api } from '../lib/api';
import type { Stats } from '../lib/api';
import { useApp } from '../context/AppContext';
import { quoteOfTheDay } from '../data/quotes';
import { fruitByKey } from '../data/fruits';
import { Button, Card, EmptyState, ErrorState, Skeleton } from '../components/ui';

export default function Dashboard() {
  const { t, lang, user, settings } = useApp();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true); setError(false);
    api.getStats().then(setStats).catch(() => setError(true)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  const firstName = (user?.display_name ?? user?.name ?? '').split(' ')[0];
  const today = new Date().toLocaleDateString(lang === 'ar' ? 'ar-MA' : 'en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const quote = quoteOfTheDay(lang);
  const goal = settings.daily_goal_minutes;
  const goalPct = stats ? Math.min(100, Math.round((stats.today_minutes / goal) * 100)) : 0;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold">{t('welcome')}{firstName ? `، ${firstName}` : ''}</h1>
        <p className="text-sm text-zinc-400">{today}</p>
      </header>

      <Card>
        <p className="text-xs font-bold uppercase tracking-wide text-teal-400">{t('quoteOfDay')}</p>
        <blockquote className="mt-1 text-lg font-semibold leading-relaxed">“{quote.text}”</blockquote>
        <p className="mt-1 text-sm text-zinc-500">— {quote.author}</p>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : error ? (
        <ErrorState message={t('errorLoading')} onRetry={load} />
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard icon={<TimerIcon className="text-amber-400" />} label={t('todayMinutes')} value={`${stats.today_minutes}`} />
            <StatCard icon={<Play className="text-teal-400" />} label={t('todaySessions')} value={`${stats.today_sessions}`} />
            <StatCard icon={<Flame className="text-orange-400" />} label={t('currentStreak')} value={`${stats.current_streak} ${t('days')}`} />
            <StatCard icon={<Star className="text-yellow-400" />} label={t('totalPoints')} value={`${stats.total_points}`} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-bold"><Target size={18} className="text-teal-400" />{t('dailyGoal')}</h2>
                <span className="text-sm font-bold">{stats.today_minutes} / {goal} {t('minutes')}</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-zinc-800 light:bg-zinc-200" role="progressbar" aria-valuenow={goalPct} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all" style={{ width: `${goalPct}%` }} />
              </div>
              <p className="mt-2 text-sm text-zinc-400">{goalPct >= 100 ? t('goalReached') : `${goalPct}%`}</p>
              <Button className="mt-4 w-full" onClick={() => navigate('/focus')}><Play size={18} />{t('quickStart')}</Button>
            </Card>

            <Card>
              <h2 className="flex items-center gap-2 font-bold"><Trophy size={18} className="text-amber-400" />{t('collected')} — {stats.collected_count} / 9</h2>
              {stats.next_fruit ? (
                <div className="mt-3">
                  <p className="text-sm text-zinc-400">
                    {t('nextReward')}: {lang === 'ar' ? stats.next_fruit.name_ar : stats.next_fruit.name_en} — {stats.next_progress.current} / {stats.next_progress.needed}
                  </p>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-zinc-800 light:bg-zinc-200">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.min(100, (stats.next_progress.current / Math.max(1, stats.next_progress.needed)) * 100)}%` }} />
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-zinc-400">9 / 9 — {t('collected')}</p>
              )}
              {stats.recent_rewards.length > 0 ? (
                <div className="mt-4">
                  <p className="text-sm font-bold">{t('recentUnlocks')}</p>
                  <div className="mt-2 flex gap-3">
                    {stats.recent_rewards.slice(0, 3).map((r) => {
                      const f = fruitByKey(r.fruit_key);
                      return f ? <div key={r.fruit_key} className="flex flex-col items-center"><f.Svg size={48} /><span className="text-xs">{lang === 'ar' ? f.name_ar : f.name_en}</span></div> : null;
                    })}
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-zinc-500">{t('noUnlocksYet')}</p>
              )}
              <Link to="/collection" className="mt-4 inline-block text-sm font-bold text-teal-400 hover:underline">{t('collection')} →</Link>
            </Card>
          </div>

          <Card>
            <h2 className="mb-3 font-bold">{t('weeklyChart')}</h2>
            {stats.weekly.every((d) => d.minutes === 0) ? (
              <EmptyState title={t('emptyStats')} action={<Button onClick={() => navigate('/focus')}>{t('startFocusNow')}</Button>} />
            ) : (
              <div className="h-56" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.weekly.map((d) => ({ ...d, day: new Date(d.date).toLocaleDateString(lang === 'ar' ? 'ar' : 'en', { weekday: 'short' }) }))}>
                    <XAxis dataKey="day" stroke="#A0A0A0" fontSize={12} />
                    <YAxis stroke="#A0A0A0" fontSize={12} />
                    <Tooltip formatter={(v) => [`${v} ${t('minutes')}`, t('todayMinutes')]} contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', borderRadius: 12 }} />
                    <Bar dataKey="minutes" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-800 light:bg-zinc-100">{icon}</span>
      <span><span className="block text-xl font-extrabold leading-none">{value}</span><span className="text-xs text-zinc-500">{label}</span></span>
    </Card>
  );
}
