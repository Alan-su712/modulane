import { HomePage } from "../features/storefront/HomePage";
import { SpatialEntry } from "../features/spatial/SpatialEntry";
import type { Locale } from "../lib/i18n/locales";
import { SiteShell } from "./SiteShell";

export function Storefront({ locale }: { locale: Locale }) {
  return <SiteShell locale={locale}><HomePage locale={locale} /><SpatialEntry locale={locale} /></SiteShell>;
}
