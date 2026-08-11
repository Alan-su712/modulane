import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Storefront } from "../../components/Storefront";
import { getLocale } from "../../lib/i18n/locales";
import { pageMetadata } from "../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  if (!locale) return {};
  return pageMetadata(locale, "", locale === "zh" ? "Modulane｜产品模板与 UI 套件" : "Modulane | Product templates and UI kits", locale === "zh" ? "为现代产品团队准备的高完成度模板与 UI 套件。" : "Production-ready templates and UI kits for modern product teams.");
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  return <Storefront locale={locale} />;
}
