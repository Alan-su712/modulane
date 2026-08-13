import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "../../../../components/SiteShell";
import { AllAccessPage } from "../../../../features/catalog/AllAccessPage";
import { getLocale } from "../../../../lib/i18n/locales";
import { pageMetadata } from "../../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/products/all-access", locale === "zh" ? "计划通｜Modulane" : "Modulane All-Access Bundle | Modulane", locale === "zh" ? "一次获得 Modulane 的全部产品、商业授权，以及未来新增产品与更新。" : "Get every Modulane product, commercial license, future product releases, and updates in one collection.") : {};
}
export default async function AllAccessRoute({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); return <SiteShell locale={locale} pathname="/products/all-access"><AllAccessPage locale={locale} /></SiteShell>; }
