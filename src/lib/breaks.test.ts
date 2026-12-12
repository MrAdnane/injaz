import { describe, expect, it } from 'vitest'
import { suggestedBreak } from './breaks'

describe('suggestedBreak', () => {
  it('suggests short normally and long every 4th session', () => {
    expect(suggestedBreak(0)).toBe('short')
    expect(suggestedBreak(1)).toBe('short')
    expect(suggestedBreak(3)).toBe('short')
    expect(suggestedBreak(4)).toBe('long')
    expect(suggestedBreak(5)).toBe('short')
    expect(suggestedBreak(8)).toBe('long')
  })
})
