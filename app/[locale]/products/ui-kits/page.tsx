import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "../../../../components/SiteShell";
import { ProductCatalog } from "../../../../features/catalog/ProductCatalog";
import { getLocale } from "../../../../lib/i18n/locales";
import { pageMetadata } from "../../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/products/ui-kits", locale === "zh" ? "UI 套件｜Modulane" : "UI kits | Modulane", locale === "zh" ? "用于数据、运营和管理工作流的精细界面系统。" : "Focused interface systems for analytics and operations.") : {};
}
export default async function UiKitsPage({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); const zh = locale === "zh"; return <SiteShell locale={locale} pathname="/products/ui-kits"><ProductCatalog initialCategory="ui-kits" intro={zh ? "用于数据、运营和管理工作流的精细界面系统。" : "Focused interface systems for analytics and operations."} locale={locale} title={zh ? "UI 套件" : "UI kits"} /></SiteShell>; }
