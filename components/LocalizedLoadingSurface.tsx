"use client";

import { usePathname } from "next/navigation";

import { getLocale, type Locale } from "../lib/i18n/locales";
import { LoadingSurface, type LoadingSurfaceKind } from "./LoadingSurface";

export function LocalizedLoadingSurface({ kind }: { kind: LoadingSurfaceKind }) {
  const pathname = usePathname() ?? "/en";
  const locale: Locale = getLocale(pathname.split("/")[1] ?? "") ?? "en";
  return <LoadingSurface kind={kind} locale={locale} />;
}
