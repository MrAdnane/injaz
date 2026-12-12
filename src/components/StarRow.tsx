import type { JSX } from 'react'
import { StarIcon } from './icons'
import type { Stars } from '../lib/milestones'

// 3-star row with half-star support. Same left-to-right layout in English
// and Arabic — Arabic is translated text only, layout does not mirror.
export function StarRow({ stars }: { stars: Stars }): JSX.Element {
  const fills: (0 | 0.5 | 1)[] = [0, 0, 0]
  if (stars === 0.5) fills[0] = 0.5
  else if (stars === 1) fills[0] = 1
  else if (stars === 2) {
    fills[0] = 1
    fills[1] = 1
  } else if (stars === 3) {
    fills[0] = 1
    fills[1] = 1
    fills[2] = 1
  }
  return (
    <div className="star-row" dir="ltr" role="img" aria-label={`${stars} / 3 stars`}>
      {fills.map((f, i) => (
        <StarIcon key={i} fill={f} />
      ))}
    </div>
  )
}
