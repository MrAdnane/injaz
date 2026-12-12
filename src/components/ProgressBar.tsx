import type { JSX } from 'react'
import { progressForMinutes, segmentWidths, tickLabels } from '../lib/milestones'

// Progress bar 0..last milestone, segments proportional to milestone gaps,
// fill from the inline-start side.
export function ProgressBar({
  todayMinutes,
  milestones,
}: {
  todayMinutes: number
  milestones: readonly [number, number, number, number]
}): JSX.Element {
  const last = milestones[3]
  const fillPct = progressForMinutes(todayMinutes, last) * 100
  const widths = segmentWidths(milestones)
  const ticks = tickLabels(milestones)
  const bounds = [0, ...milestones]
  const tickPct = bounds.map((b) => (b / last) * 100)
  return (
    <div className="progress-wrap">
      <div className="progress-bar" role="progressbar" aria-valuenow={todayMinutes} aria-valuemin={0} aria-valuemax={last}>
        <div className="progress-fill" style={{ width: `${fillPct}%` }} />
        {widths.slice(0, 3).map((_, i) => (
          <div key={i} className="progress-divider" style={{ insetInlineStart: `${widths.slice(0, i + 1).reduce((a, b) => a + b, 0)}%` }} />
        ))}
      </div>
      <div className="progress-ticks">
        {ticks.map((tick, i) => (
          <span key={tick} className="progress-tick" style={{ insetInlineStart: `${tickPct[i]}%` }}>
            {tick}
          </span>
        ))}
      </div>
    </div>
  )
}
