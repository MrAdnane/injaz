// Curated motivational quotes. Authors are given only where known;
// otherwise author is "—". No invented attributions.
export interface Quote { id: string; text: string; author: string; lang: 'ar' | 'en' }

export const QUOTES: Quote[] = [
  { id: 'ar-1', lang: 'ar', text: 'قليل دائم خير من كثير منقطع.', author: '—' },
  { id: 'ar-2', lang: 'ar', text: 'لا تنتظر الحماس، ابدأ وسيأتي الحماس.', author: '—' },
  { id: 'ar-3', lang: 'ar', text: 'الاستمرارية تصنع النجاح.', author: '—' },
  { id: 'ar-4', lang: 'ar', text: 'كل يوم فرصة جديدة لتكون أفضل.', author: '—' },
  { id: 'ar-5', lang: 'ar', text: 'لا تقارن بدايتك بنهاية الآخرين.', author: '—' },
  { id: 'ar-6', lang: 'ar', text: 'الإنجاز الصغير اليوم أفضل من خطة كبيرة لا تبدأ أبداً.', author: '—' },
  { id: 'ar-7', lang: 'ar', text: 'خطوة واحدة كل يوم تصنع فرقاً كبيراً.', author: '—' },
  { id: 'ar-8', lang: 'ar', text: 'النجاح ليس سباق سرعة، بل رحلة استمرارية.', author: '—' },
  { id: 'ar-9', lang: 'ar', text: 'أفضل وقت لزراعة شجرة كان قبل عشرين عاماً، وثاني أفضل وقت هو الآن.', author: 'مثل صيني' },
  { id: 'ar-10', lang: 'ar', text: 'من جدّ وجد، ومن زرع حصد.', author: '—' },
  { id: 'ar-11', lang: 'ar', text: 'العلم نور يقذفه الله في قلب من يشاء.', author: '—' },
  { id: 'ar-12', lang: 'ar', text: 'لا يؤخر الله أمراً إلا لخير، ولا يحرمنا أمراً إلا لخير.', author: '—' },
  { id: 'ar-13', lang: 'ar', text: 'اطلبوا العلم من المهد إلى اللحد.', author: '—' },
  { id: 'ar-14', lang: 'ar', text: 'الصبر مفتاح الفرج.', author: '—' },
  { id: 'ar-15', lang: 'ar', text: 'من سار على الدرب وصل.', author: '—' },
  { id: 'ar-16', lang: 'ar', text: 'الوقت كالسيف إن لم تقطعه قطعك.', author: '—' },
  { id: 'ar-17', lang: 'ar', text: 'ابدأ من حيث أنت، واستخدم ما لديك، وافعل ما تستطيع.', author: 'آرثر آش' },
  { id: 'ar-18', lang: 'ar', text: 'النجاح هو مجموع جهود صغيرة تتكرر يوماً بعد يوم.', author: 'روبرت كولير' },
  { id: 'ar-19', lang: 'ar', text: 'لا تخف من البطء، بل خف من التوقف.', author: '—' },
  { id: 'ar-20', lang: 'ar', text: 'كل إنجاز عظيم كان يوماً مجرد فكرة صغيرة.', author: '—' },
  { id: 'en-1', lang: 'en', text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { id: 'en-2', lang: 'en', text: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { id: 'en-3', lang: 'en', text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { id: 'en-4', lang: 'en', text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe' },
  { id: 'en-5', lang: 'en', text: 'The best time to plant a tree was twenty years ago. The second best time is now.', author: 'Chinese proverb' },
  { id: 'en-6', lang: 'en', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { id: 'en-7', lang: 'en', text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { id: 'en-8', lang: 'en', text: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu' },
  { id: 'en-9', lang: 'en', text: 'Either you run the day or the day runs you.', author: 'Jim Rohn' },
  { id: 'en-10', lang: 'en', text: 'Focus is a matter of deciding what things you’re not going to do.', author: 'John Carmack' },
  { id: 'en-11', lang: 'en', text: 'Small deeds done are better than great deeds planned.', author: 'Peter Marshall' },
  { id: 'en-12', lang: 'en', text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { id: 'en-13', lang: 'en', text: 'The future depends on what you do today.', author: 'Mahatma Gandhi' },
  { id: 'en-14', lang: 'en', text: 'Do not wait to strike till the iron is hot; but make it hot by striking.', author: 'William Butler Yeats' },
  { id: 'en-15', lang: 'en', text: 'What we achieve inwardly will change outer reality.', author: 'Plutarch' },
  { id: 'en-16', lang: 'en', text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
  { id: 'en-17', lang: 'en', text: 'You don’t have to be great to start, but you have to start to be great.', author: 'Zig Ziglar' },
  { id: 'en-18', lang: 'en', text: 'The harder I work, the luckier I get.', author: 'Samuel Goldwyn' },
  { id: 'en-19', lang: 'en', text: 'Motivation is what gets you started. Habit is what keeps you going.', author: 'Jim Ryun' },
  { id: 'en-20', lang: 'en', text: 'One day or day one. You decide.', author: '—' },
];

/** Quote of the Day: same quote all day — picked by day-of-year. */
export function quoteOfTheDay(lang: 'ar' | 'en'): Quote {
  const list = QUOTES.filter((q) => q.lang === lang);
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return list[dayOfYear % list.length];
}
export function randomQuote(): Quote {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}
