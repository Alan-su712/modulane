"use client";

import type { Locale } from "../../lib/i18n/locales";
import { PreviewLabContent } from "./PreviewLabContent";

export function PreviewLab({ locale }: { locale: Locale }) {
  return <PreviewLabContent locale={locale} />;
}
