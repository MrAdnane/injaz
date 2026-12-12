// Pomodoro break suggestion: a long break after every 4 saved focus
// sessions in a day, a short break otherwise. The user can always choose
// either break or skip — this only decides which button is highlighted.
export type BreakKind = 'short' | 'long'

export function suggestedBreak(todaySavedFocusCount: number): BreakKind {
  return todaySavedFocusCount > 0 && todaySavedFocusCount % 4 === 0 ? 'long' : 'short'
}
