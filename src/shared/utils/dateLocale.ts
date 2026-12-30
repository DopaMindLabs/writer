/**
 * Bare `en` resolves to US conventions in `Intl` ("March 12, 2026"), but this app
 * writes British English throughout. i18next carries the language as `en`, so pin
 * the region here rather than letting the formatter guess it.
 */
export const dateLocale = (language: string): string =>
  language === 'en' ? 'en-GB' : language;
