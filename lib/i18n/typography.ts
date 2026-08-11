import type { Locale } from "./locales";

export function getLocaleTypography(locale: Locale) {
  return locale === "zh"
    ? { className: "locale-zh", displayVariable: "--font-zh-display", bodyVariable: "--font-zh-body", letterSpacing: "0.01em" }
    : { className: "locale-en", displayVariable: "--font-en-display", bodyVariable: "--font-en-body", letterSpacing: "normal" };
}
