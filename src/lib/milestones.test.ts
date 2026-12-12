import { describe, expect, it } from 'vitest'
import { starsForMinutes, progressForMinutes, segmentWidths, tickLabels } from './milestones'

const M: [number, number, number, number] = [60, 120, 180, 240]

describe('starsForMinutes', () => {
  it('maps 0 / 0.5 / 1 / 2 / 3 with no 1.5 or 2.5', () => {
    expect(starsForMinutes(0, M)).toBe(0)
    expect(starsForMinutes(59, M)).toBe(0)
    expect(starsForMinutes(60, M)).toBe(0.5)
    expect(starsForMinutes(119, M)).toBe(0.5)
    expect(starsForMinutes(120, M)).toBe(1)
    expect(starsForMinutes(179, M)).toBe(1)
    expect(starsForMinutes(180, M)).toBe(2)
    expect(starsForMinutes(239, M)).toBe(2)
    expect(starsForMinutes(240, M)).toBe(3)
    expect(starsForMinutes(999, M)).toBe(3)
  })
})

describe('progressForMinutes', () => {
  it('clamps to 0..1', () => {
    expect(progressForMinutes(0, 240)).toBe(0)
    expect(progressForMinutes(120, 240)).toBe(0.5)
    expect(progressForMinutes(300, 240)).toBe(1)
  })
})

describe('segmentWidths / tickLabels', () => {
  it('is proportional to milestone gaps', () => {
    const widths = segmentWidths([30, 100, 200, 300])
    expect(widths[0]).toBeCloseTo(10)
    expect(widths[1]).toBeCloseTo(70 / 3)
    expect(widths[2]).toBeCloseTo(100 / 3)
    expect(widths[3]).toBeCloseTo(100 / 3)
    expect(segmentWidths(M)).toEqual([25, 25, 25, 25])
    expect(tickLabels(M)).toEqual([0, 60, 120, 180, 240])
  })
})
