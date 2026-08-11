import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DemoAdmin } from "../../../features/demo-admin/DemoAdmin";
import { SiteShell } from "../../../components/SiteShell";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/demo-admin", locale === "zh" ? "演示后台｜Modulane" : "Demo admin | Modulane", locale === "zh" ? "查看 Modulane 固定演示订单数据的后台界面。" : "Inspect the fixed demo order data used in the Modulane portfolio interface.") : {};
}

export default async function DemoAdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  return <SiteShell locale={locale} pathname="/demo-admin"><DemoAdmin locale={locale} /></SiteShell>;
}
