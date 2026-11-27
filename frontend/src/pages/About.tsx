import { useApp } from '../context/AppContext';
import { FRUITS } from '../data/fruits';
import { Card } from '../components/ui';

export default function About() {
  const { t, lang } = useApp();
  return (
    <div className="space-y-5">
      <div className="text-center">
        <span className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-500 text-3xl font-extrabold text-white">إ</span>
        <h1 className="text-3xl font-extrabold">INJAZ · إنجاز</h1>
        <p className="mt-1 text-zinc-400">{t('tagline')}</p>
        <p className="mt-2 text-sm text-zinc-500">{t('version')}: 1.0.0</p>
      </div>

      <Card>
        <h2 className="mb-2 font-bold">{t('mission')}</h2>
        <p className="text-sm leading-relaxed text-zinc-300 light:text-zinc-700">{t('aboutText')}</p>
      </Card>

      <Card>
        <h2 className="mb-2 font-bold">{t('philosophy')}</h2>
        <blockquote className="text-lg font-bold text-teal-400">“{t('philosophyText')}”</blockquote>
      </Card>

      <Card>
        <h2 className="mb-2 font-bold">{t('howPointsWork')}</h2>
        <p className="mb-3 text-sm leading-relaxed text-zinc-300 light:text-zinc-700">{t('pointsRule')}</p>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#2A2A2A] text-start text-xs text-zinc-500 light:border-zinc-200">
            <th className="py-2 text-start">—</th><th className="py-2 text-start">{t('collection')}</th><th className="py-2 text-start">{t('points')}</th>
          </tr></thead>
          <tbody>
            {FRUITS.map((f) => (
              <tr key={f.key} className="border-b border-[#2A2A2A]/50 last:border-0 light:border-zinc-100">
                <td className="py-1.5"><f.Svg size={32} /></td>
                <td className="py-1.5 font-semibold">{lang === 'ar' ? f.name_ar : f.name_en} <span className="text-xs text-zinc-500">({f.name_en} · {f.rarity})</span></td>
                <td className="py-1.5 font-bold text-teal-400">{f.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <h2 className="mb-2 font-bold">{t('credits')}</h2>
        <p className="text-sm text-zinc-300 light:text-zinc-700">{t('builtWith')}</p>
        <p className="mt-1 text-sm text-zinc-500">INJAZ — {t('tagline')}</p>
      </Card>
    </div>
  );
}
