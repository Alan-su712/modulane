import type { Locale } from "./locales";

export function switchLocalePath(pathname: string, locale: Locale): string {
  const parts = pathname.split("/").filter(Boolean);

  if (parts[0] === "en" || parts[0] === "zh") {
    parts[0] = locale;
  } else {
    parts.unshift(locale);
  }

  return `/${parts.join("/")}`;
}

export function localePath(locale: Locale, path = ""): string {
  return `/${locale}${path}`;
}
