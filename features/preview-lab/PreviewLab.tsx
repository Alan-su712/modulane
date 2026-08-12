"use client";

import type { Locale } from "../../lib/i18n/locales";
import { SpatialStudio } from "../spatial/SpatialStudio";

export function PreviewLab({ locale }: { locale: Locale }) {
  return <SpatialStudio locale={locale} variant="preview-lab" />;
}
