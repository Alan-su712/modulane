import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "../../../components/SiteShell";
import { LicensePage } from "../../../features/license/LicensePage";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/license", locale === "zh" ? "商业授权｜Modulane" : "Commercial license | Modulane", locale === "zh" ? "了解 Modulane 数字产品的商业使用范围与授权常见问题。" : "Understand commercial usage and licensing questions for Modulane digital products.") : {};
}
export default async function LicenseRoute({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); return <SiteShell locale={locale} pathname="/license"><LicensePage locale={locale} /></SiteShell>; }
