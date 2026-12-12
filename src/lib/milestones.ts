export type Stars = 0 | 0.5 | 1 | 2 | 3

// Only these values exist — there is no 1.5 or 2.5.
export function starsForMinutes(
  minutes: number,
  milestones: readonly [number, number, number, number],
): Stars {
  const [m1, m2, m3, m4] = milestones
  if (minutes >= m4) return 3
  if (minutes >= m3) return 2
  if (minutes >= m2) return 1
  if (minutes >= m1) return 0.5
  return 0
}

// 0..1, clamped. Above the last milestone the bar stays full.
export function progressForMinutes(minutes: number, lastMilestone: number): number {
  if (lastMilestone <= 0) return 0
  return Math.min(1, Math.max(0, minutes / lastMilestone))
}

// Tick labels: 0 plus each milestone, e.g. [0, 60, 120, 180, 240].
export function tickLabels(milestones: readonly [number, number, number, number]): number[] {
  return [0, ...milestones]
}

// Segment widths as % of the bar, proportional to the milestone gaps.
export function segmentWidths(milestones: readonly [number, number, number, number]): number[] {
  const last = milestones[3]
  const bounds = [0, ...milestones]
  return bounds.slice(0, 4).map((start, i) => ((bounds[i + 1] - start) / last) * 100)
}
