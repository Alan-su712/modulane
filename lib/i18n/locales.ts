export const locales = ["en", "zh"] as const;

export type Locale = (typeof locales)[number];

export function getLocale(value: string): Locale | null {
  return locales.includes(value as Locale) ? (value as Locale) : null;
}
