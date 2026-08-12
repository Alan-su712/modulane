import type { Locale } from "./locales";

export function getLocaleTypography(locale: Locale) {
  return locale === "zh"
    ? { className: "locale-zh", displayVariable: "--font-zh-body", bodyVariable: "--font-zh-body", editorialVariable: "--font-zh-display", letterSpacing: "0.01em" }
    : { className: "locale-en", displayVariable: "--font-en-display", bodyVariable: "--font-en-body", editorialVariable: "--font-en-display", letterSpacing: "normal" };
}
