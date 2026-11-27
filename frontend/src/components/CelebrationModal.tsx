import { fruitByKey } from '../data/fruits';
import { randomQuote } from '../data/quotes';
import { useApp } from '../context/AppContext';
import { Button } from './ui';

// Celebration shown when a focus session completes (and unlocks fruit(s)).
export default function CelebrationModal({ open, points, unlockedKeys, onClose }: {
  open: boolean; points: number; unlockedKeys: string[]; onClose: () => void;
}) {
  const { t, lang } = useApp();
  if (!open) return null;
  const quote = randomQuote();
  const confettiColors = ['#2DD4BF', '#FACC15', '#F472B6', '#A78BFA', '#10B981', '#F97316'];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 animate-fade" role="dialog" aria-modal="true" aria-label={t('sessionComplete')}>
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#2A2A2A] bg-[#1E1E1E] p-6 text-center shadow-xl animate-pop light:border-zinc-200 light:bg-white">
        {/* CSS-only confetti */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="confetti-piece" style={{ left: `${(i * 41) % 100}%`, background: confettiColors[i % confettiColors.length], animationDelay: `${(i % 8) * 0.12}s` }} />
          ))}
        </div>
        <h2 className="text-2xl font-extrabold text-zinc-100 light:text-zinc-900">{t('sessionComplete')}</h2>
        <p className="mt-1 text-teal-400 text-lg font-bold">+{points} {t('pointsEarned')}</p>
        {unlockedKeys.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-bold text-amber-400">{t('unlocked')}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {unlockedKeys.map((k) => {
                const f = fruitByKey(k);
                if (!f) return null;
                return (
                  <div key={k} className="flex flex-col items-center animate-pop">
                    <f.Svg size={72} />
                    <span className="text-sm font-bold">{lang === 'ar' ? f.name_ar : f.name_en}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <blockquote className="mt-5 rounded-xl bg-zinc-800/60 p-3 text-sm text-zinc-300 light:bg-zinc-100 light:text-zinc-700">
          “{quote.text}” <span className="text-zinc-500">— {quote.author}</span>
        </blockquote>
        <p className="mt-3 text-sm text-zinc-400">{t('focusDoneMsg')}</p>
        <Button className="mt-5 w-full" onClick={onClose}>{t('continueBtn')}</Button>
      </div>
    </div>
  );
}
