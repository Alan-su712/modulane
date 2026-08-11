import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "../../../components/SiteShell";
import { ProductCatalog } from "../../../features/catalog/ProductCatalog";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/products", locale === "zh" ? "全部产品｜Modulane" : "All products | Modulane", locale === "zh" ? "浏览为发布、运营与产品构建准备的模板和 UI 套件。" : "Templates and UI kits for every stage of your product.") : {};
}
export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); const zh = locale === "zh"; return <SiteShell locale={locale} pathname="/products"><ProductCatalog initialCategory="all" intro={zh ? "浏览为发布、运营与产品构建准备的模板和 UI 套件。" : "Templates and UI kits for every stage of your product."} locale={locale} title={zh ? "全部产品" : "All products"} /></SiteShell>; }
