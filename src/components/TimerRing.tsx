import type { JSX } from 'react'
import { BreakIcon, VegetableIcon } from './icons'
import { formatClock } from '../lib/time'

// Circular ring that depletes clockwise in both languages.
export function TimerRing({
  vegetableId,
  remainingMs,
  totalMs,
  mode = 'focus',
}: {
  vegetableId: string
  remainingMs: number
  totalMs: number
  mode?: 'focus' | 'break'
}): JSX.Element {
  const size = 240
  const r = 104
  const c = 2 * Math.PI * r
  const fraction = totalMs > 0 ? remainingMs / totalMs : 0
  return (
    <div className="timer-ring-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="timer-ring">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#24344f" strokeWidth="10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={mode === 'break' ? '#38bdf8' : '#2dd4bf'}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - fraction)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="timer-ring-centre">
        {mode === 'break' ? <BreakIcon size={64} /> : <VegetableIcon id={vegetableId} size={64} />}
        <span className="timer-clock">{formatClock(remainingMs)}</span>
      </div>
    </div>
  )
}
