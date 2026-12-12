import type { JSX } from 'react'
import { VegetableIcon } from './icons'
import { progressForMinutes } from '../lib/milestones'
import type { SavedSession } from '../lib/types'

// Original bowl illustration. Fill height = min(today / lastMilestone, 1).
// One small icon per session earned today, in chronological order (max 12, then +n).
export function Bowl({
  todayMinutes,
  lastMilestone,
  todaySessions,
  compact = false,
}: {
  todayMinutes: number
  lastMilestone: number
  todaySessions: SavedSession[]
  // Compact = logo-style bowl only (About page), no earned-icons row.
  compact?: boolean
}): JSX.Element {
  const fillPct = progressForMinutes(todayMinutes, lastMilestone) * 100
  const shown = todaySessions.slice(0, 12)
  const extra = todaySessions.length - shown.length
  return (
    <div className="bowl-wrap">
      <div className="bowl" aria-hidden="true">
        <svg viewBox="0 0 120 64" className="bowl-svg">
          <defs>
            <clipPath id="bowl-clip">
              <path d="M10 8 H110 L100 52 Q98 60 88 60 H32 Q22 60 20 52 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#bowl-clip)">
            <rect x="0" y={64 - (fillPct / 100) * 56} width="120" height="64" fill="#2dd4bf" opacity="0.55" />
          </g>
          <path d="M10 8 H110 L100 52 Q98 60 88 60 H32 Q22 60 20 52 Z" fill="none" stroke="#2dd4bf" strokeWidth="3" strokeLinejoin="round" />
          <line x1="6" y1="8" x2="114" y2="8" stroke="#2dd4bf" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
      <div className="bowl-icons">
        {shown.map((s) => (
          <VegetableIcon key={s.id} id={s.vegetableId} size={28} />
        ))}
        {extra > 0 && <span className="bowl-more">+{extra}</span>}
      </div>
      )}
    </div>
  )
}
