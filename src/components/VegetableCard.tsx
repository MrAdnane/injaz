import type { JSX } from 'react'
import { VegetableIcon } from './icons'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'
import type { Vegetable } from '../data/vegetables'

export function VegetableCard({
  vegetable,
  count,
  lang,
  onStart,
  disabled,
}: {
  vegetable: Vegetable
  count: number
  lang: Lang
  onStart: (v: Vegetable) => void
  disabled: boolean
}): JSX.Element {
  return (
    <button
      type="button"
      className={`veg-card${count > 0 ? ' veg-card-earned' : ''}`}
      onClick={() => onStart(vegetable)}
      disabled={disabled}
      aria-label={`${t(lang, `vegetables.${vegetable.id}`)} — ${vegetable.minutes} min`}
    >
      <span className={`veg-badge${count > 0 ? ' veg-badge-earned' : ''}`} aria-label={`${count} today`}>
        {count}
      </span>
      <VegetableIcon id={vegetable.id} size={52} />
      <span className="veg-minutes">{t(lang, 'vegetables.minutes', { n: vegetable.minutes })}</span>
      <span className="veg-name">{t(lang, `vegetables.${vegetable.id}`)}</span>
    </button>
  )
}
