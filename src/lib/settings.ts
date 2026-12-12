export type Milestones = [number, number, number, number]

/** Clamp one milestone slider to 30-300, step 10, strictly between neighbours (±10). */
export function clampMilestone(milestones: Milestones, index: number, value: number): Milestones {
  const stepped = Math.round(value / 10) * 10
  const low = index === 0 ? 30 : milestones[index - 1] + 10
  const high = index === 3 ? 300 : milestones[index + 1] - 10
  const next = [...milestones] as Milestones
  next[index] = Math.min(high, Math.max(low, stepped))
  return next
}

export function isValidMilestones(v: unknown): v is Milestones {
  return (
    Array.isArray(v) && v.length === 4 &&
    v.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 30 && n <= 300) &&
    v[0] < v[1] && v[1] < v[2] && v[2] < v[3]
  )
}

export function cleanActivityName(name: string): string | null {
  const trimmed = name.trim()
  return trimmed.length >= 1 && trimmed.length <= 30 ? trimmed : null
}
