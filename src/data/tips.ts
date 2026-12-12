// The 12 original tips from prompt v2 §13.
import type { Lang } from '../lib/types'

export interface Tip {
  en: string
  ar: string
}

export const TIPS: Tip[] = [
  { en: 'Start small. Five minutes still counts.', ar: 'ابدأ بخطوة صغيرة. خمس دقائق تكفي.' },
  { en: 'One vegetable at a time. Finish it, then pick the next.', ar: 'خضار واحد في كل مرة. أكمله، ثم اختر التالي.' },
  { en: 'Put your phone face down while the timer runs.', ar: 'ضع هاتفك مقلوباً أثناء عمل المؤقت.' },
  { en: 'A short focus beats a long plan you never start.', ar: 'تركيز قصير أفضل من خطة طويلة لا تبدأها أبداً.' },
  { en: 'Drink water before you start. Your brain will thank you.', ar: 'اشرب الماء قبل أن تبدأ. عقلك سيشكرك.' },
  { en: 'If you feel stuck, pick the olive. Five minutes is enough to begin.', ar: 'إذا شعرت بالتعثر، اختر الزيتونة. خمس دقائق تكفي للبدء.' },
  { en: 'Close one tab. Just one. Then start.', ar: 'أغلق تبويباً واحداً. واحداً فقط. ثم ابدأ.' },
  { en: 'Your salad grows one vegetable at a time. So does your focus.', ar: 'سلطتك تنمو خضاراً بعد خضار. وتركيزك كذلك.' },
  { en: 'A paused timer is not a failed timer. Resume when you are ready.', ar: 'المؤقت المتوقف ليس مؤقتاً فاشلاً. استأنف عندما تكون جاهزاً.' },
  { en: 'Do the hardest part first, while your mind is fresh.', ar: 'ابدأ بأصعب جزء أولاً، وعقلك ما زال نشيطاً.' },
  { en: 'Sixty minutes today is a full bowl. You do not need more to be proud.', ar: 'ستون دقيقة اليوم تعني وعاءً ممتلئاً. لا تحتاج أكثر لتفخر بنفسك.' },
  { en: 'Come back tomorrow. A streak is built by returning, not by perfection.', ar: 'عُد غداً. السلسلة تُبنى بالعودة، لا بالكمال.' },
]

export function tipText(tip: Tip, lang: Lang): string {
  return lang === 'ar' ? tip.ar : tip.en
}
