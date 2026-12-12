import { t } from './i18n'
import { formatClock, getRemainingMs } from './time'
import type { Lang, RunningSession } from './types'

export const DEFAULT_TITLE = 'INJAZ — إنجاز'

// Pure browser-tab title for a session. Western digits in both languages;
// Arabic is translated text in the same (LTR) layout as English.
export function titleForSession(
  session: RunningSession | null,
  nowMs: number,
  lang: Lang,
  vegetableName: string,
): string {
  if (!session) return DEFAULT_TITLE
  const remaining = getRemainingMs(session, nowMs)
  const clock = formatClock(remaining)
  const isBreak = session.kind === 'break'
  const finished = session.status === 'finished-awaiting-save' || remaining <= 0
  if (finished) {
    return isBreak
      ? `${t(lang, 'title.breakFinished')} — INJAZ`
      : `${t(lang, 'title.finished')} — INJAZ`
  }
  if (session.status === 'paused') return `${t(lang, 'title.paused')} ${clock} — INJAZ`
  if (isBreak) return `${t(lang, 'title.break')} ${clock} — INJAZ`
  return `${clock} ${vegetableName} — INJAZ`
}
