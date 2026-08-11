import type { Locale } from "./locales";

export function getLocaleTypography(locale: Locale) {
  return locale === "zh"
    ? { className: "locale-zh", fontVariable: "--font-zh", letterSpacing: "0.01em" }
    : { className: "locale-en", fontVariable: "--font-sans", letterSpacing: "normal" };
}
