import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../components/SiteShell";
import { SpatialShowcase } from "../../../features/spatial/SpatialShowcase";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/spatial-showcase", locale === "zh" ? "空间展示｜Modulane" : "Spatial Showcase | Modulane", locale === "zh" ? "以可交互的空间视图浏览 Modulane 的产品界面。" : "Explore Modulane product interfaces in an interactive spatial view.") : {};
}

export default async function SpatialShowcasePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();
  return <SiteShell locale={locale} pathname="/spatial-showcase"><SpatialShowcase locale={locale} /></SiteShell>;
}
