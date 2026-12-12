import en from '../locales/en.json'
import ar from '../locales/ar.json'
import type { Lang } from './types'

const locales = { en, ar } as const

type Nested = { [key: string]: string | Nested }

// t('timer.pause') -> "Pause" / "إيقاف مؤقت". Supports {name} interpolation.
export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let node: string | Nested = locales[lang] as unknown as Nested
  for (const part of key.split('.')) {
    if (typeof node === 'object' && node !== null && part in node) {
      node = node[part] as string | Nested
    } else {
      // Fall back to English, then to the key itself.
      node = locales.en as unknown as Nested
      for (const p2 of key.split('.')) {
        if (typeof node === 'object' && node !== null && p2 in node) node = node[p2] as string | Nested
        else return key
      }
      break
    }
  }
  if (typeof node !== 'string') return key
  if (!vars) return node
  return Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), node)
}

// Localized date, Western digits in both languages (ar-u-nu-latn).
export function formatDate(date: Date, lang: Lang): string {
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : 'en'
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

// Short weekday + date for chart labels, e.g. "Thu 10 Dec", Western digits both languages.
export function formatChartDay(day: string, lang: Lang): string {
  const [y, m, d] = day.split('-').map(Number)
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : 'en'
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(y, m - 1, d),
  )
}

// General shows its localized name unless the user renamed it.
export function activityDisplayName(activity: { id: string; name: string }, lang: Lang): string {
  if (activity.id === 'act_general' && activity.name === 'General') return t(lang, 'activities.general')
  return activity.name
}
