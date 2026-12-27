import { dateLocale } from '@/shared/utils/dateLocale';

const sameCalendarDay = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString();

const capitalise = (text: string, locale: string): string =>
  text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

/** `14:04` on the same day, `Yesterday` for the day before, otherwise `24 Oct`. */
export const formatAnnotationTimestamp = (
  createdAt: number,
  now: Date,
  language: string,
): string => {
  const locale = dateLocale(language);
  const created = new Date(createdAt);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (sameCalendarDay(created, now)) {
    return created.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  }
  if (sameCalendarDay(created, yesterday)) {
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    return capitalise(relative.format(-1, 'day'), locale);
  }
  return created.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
};
