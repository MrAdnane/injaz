import { useEffect, useMemo, useState } from 'react';
import { Copy, Heart, RefreshCw, Share2 } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { QUOTES, quoteOfTheDay, randomQuote } from '../data/quotes';
import type { Quote } from '../data/quotes';
import { Button, Card, Input } from '../components/ui';

type Filter = 'all' | 'ar' | 'en' | 'fav';

export default function Quotes() {
  const { t, lang } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<Quote>(() => quoteOfTheDay(lang));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    api.getQuoteFavorites()
      .then((list) => setFavs(new Set((list as unknown[]).map((x) => typeof x === 'string' ? x : (x as { quote_id: string }).quote_id))))
      .catch(() => undefined);
  }, []);

  const list = useMemo(() => QUOTES.filter((q) => {
    if (filter === 'fav' && !favs.has(q.id)) return false;
    if (filter === 'ar' || filter === 'en') return q.lang === filter;
    return true;
  }).filter((q) => q.text.includes(search) || q.author.includes(search)), [filter, favs, search]);

  async function toggleFav(q: Quote) {
    const has = favs.has(q.id);
    setFavs((prev) => { const next = new Set(prev); if (has) next.delete(q.id); else next.add(q.id); return next; });
    try {
      if (has) await api.removeQuoteFavorite(q.id);
      else await api.addQuoteFavorite(q.id);
    } catch { /* revert on failure */ setFavs((prev) => { const next = new Set(prev); if (has) next.add(q.id); else next.delete(q.id); return next; }); }
  }

  async function copyQuote(q: Quote) {
    try { await navigator.clipboard.writeText(`“${q.text}” — ${q.author}`); } catch { /* clipboard unavailable */ }
    setCopiedId(q.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  }
  async function shareQuote(q: Quote) {
    const text = `“${q.text}” — ${q.author}`;
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch { /* user cancelled */ return; }
    }
    void copyQuote(q);
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">{t('quotes')}</h1>

      <Card className="text-center">
        <p className="text-xs font-bold uppercase tracking-wide text-teal-400">{t('quoteOfDay')}</p>
        <blockquote className="mt-2 text-xl font-bold leading-relaxed">“{current.text}”</blockquote>
        <p className="mt-1 text-sm text-zinc-500">— {current.author}</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={() => setCurrent(randomQuote())}><RefreshCw size={16} />{t('newQuote')}</Button>
          <Button onClick={() => void copyQuote(current)} className="bg-zinc-700 hover:bg-zinc-600"><Copy size={16} />{copiedId === current.id ? t('copied') : t('copy')}</Button>
          <Button onClick={() => void shareQuote(current)} className="bg-zinc-700 hover:bg-zinc-600"><Share2 size={16} />{t('share')}</Button>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {(['all', 'ar', 'en', 'fav'] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-xl px-3 py-2 text-sm font-bold ${filter === f ? 'bg-teal-500 text-white' : 'bg-zinc-800 text-zinc-300 light:bg-zinc-100 light:text-zinc-700'}`}>
            {f === 'all' ? t('all') : f === 'fav' ? t('favourites') : f === 'ar' ? 'العربية' : 'English'}
          </button>
        ))}
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchQuotes')} className="max-w-xs" />
      </div>

      {list.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">{t('noQuotes')}</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((q) => (
            <Card key={q.id} className="flex flex-col">
              <blockquote className="flex-1 font-semibold leading-relaxed" dir={q.lang === 'ar' ? 'rtl' : 'ltr'}>“{q.text}”</blockquote>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-zinc-500">— {q.author}</span>
                <span className="flex gap-1">
                  <button onClick={() => void toggleFav(q)} aria-label={t('favourite')} aria-pressed={favs.has(q.id)} className="rounded-lg p-2 hover:bg-zinc-800 light:hover:bg-zinc-100">
                    <Heart size={18} className={favs.has(q.id) ? 'fill-red-500 text-red-500' : 'text-zinc-400'} />
                  </button>
                  <button onClick={() => void copyQuote(q)} aria-label={t('copy')} className="rounded-lg p-2 hover:bg-zinc-800 light:hover:bg-zinc-100">
                    <Copy size={18} className="text-zinc-400" />
                  </button>
                  <button onClick={() => void shareQuote(q)} aria-label={t('share')} className="rounded-lg p-2 hover:bg-zinc-800 light:hover:bg-zinc-100">
                    <Share2 size={18} className="text-zinc-400" />
                  </button>
                </span>
              </div>
              {copiedId === q.id && <p className="mt-1 text-xs text-teal-400">{t('copied')}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
