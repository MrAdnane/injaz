import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../lib/api';
import type { RewardItem, Stats } from '../lib/api';
import { useApp } from '../context/AppContext';
import { FRUITS } from '../data/fruits';
import { Card, EmptyState, ErrorState, Skeleton } from '../components/ui';

export default function Collection() {
  const { t, lang } = useApp();
  const [stats, setStats] = useState<Stats | null>(null);
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  function load() {
    setLoading(true); setError(false);
    Promise.all([api.getStats(), api.getRewardHistory()])
      .then(([s, r]) => { setStats(s); setRewards(r); })
      .catch(() => setError(true)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  if (loading) return <div className="grid grid-cols-3 gap-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-36" />)}</div>;
  if (error) return <ErrorState message={t('errorLoading')} onRetry={load} />;

  const unlockedMap = new Map(rewards.map((r) => [r.fruit_key, r]));
  const total = stats?.total_points ?? 0;
  const next = stats?.next_fruit ?? null;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">{t('collection')}</h1>
      <Card>
        <div className="flex items-center justify-between">
          <span className="font-bold">{t('collected')} — {stats?.collected_count ?? 0} / 9</span>
          <span className="text-sm font-bold text-teal-400">{total} {t('points')}</span>
        </div>
        {next && stats && (
          <div className="mt-3">
            <p className="text-sm text-zinc-400">{t('progressToNext')}: {lang === 'ar' ? next.name_ar : next.name_en} — {stats.next_progress.current} / {stats.next_progress.needed}</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-zinc-800 light:bg-zinc-200">
              <div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.min(100, (stats.next_progress.current / Math.max(1, stats.next_progress.needed)) * 100)}%` }} />
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FRUITS.map((f) => {
          const r = unlockedMap.get(f.key);
          const locked = !r;
          return (
            <Card key={f.key} className={`flex flex-col items-center text-center ${locked ? 'opacity-60' : ''}`}>
              <div className={locked ? 'grayscale' : ''}><f.Svg size={72} /></div>
              <p className="font-bold">{lang === 'ar' ? f.name_ar : f.name_en}</p>
              <p className="text-xs text-zinc-500">{f.name_en} · {f.rarity} · {f.cost} {t('points')}</p>
              {locked ? (
                <p className="mt-2 flex items-center gap-1 text-xs font-bold text-zinc-500"><Lock size={12} />{t('pointsNeeded', { n: Math.max(0, f.cost - total) })}</p>
              ) : (
                <p className="mt-2 text-xs text-teal-400">{t('unlockedOn')}: {new Date(r.unlocked_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}</p>
              )}
            </Card>
          );
        })}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">{t('rewardHistory')}</h2>
        {rewards.length === 0 ? <EmptyState title={t('noRewardsYet')} /> : (
          <div className="space-y-2">
            {rewards.map((r) => {
              const f = FRUITS.find((x) => x.key === r.fruit_key);
              return (
                <Card key={r.fruit_key} className="flex items-center gap-3 !py-3">
                  {f && <f.Svg size={40} />}
                  <div className="flex-1">
                    <p className="font-bold">{f ? (lang === 'ar' ? f.name_ar : f.name_en) : r.fruit_key}</p>
                    <p className="text-xs text-zinc-500">{new Date(r.unlocked_at).toLocaleString(lang === 'ar' ? 'ar' : 'en')}</p>
                  </div>
                  <span className="text-sm font-bold text-teal-400">{r.points_at_unlock} {t('points')}</span>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
