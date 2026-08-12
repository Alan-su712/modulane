"use client";

import type { Locale } from "../../lib/i18n/locales";
import { SpatialStudio } from "./SpatialStudio";

export function SpatialShowcase({ locale }: { locale: Locale }) {
  return <SpatialStudio locale={locale} variant="spatial-showcase" />;
}
