import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../components/SiteShell";
import { OrderLookup } from "../../../features/orders/OrderLookup";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/orders", locale === "zh" ? "\u8ba2\u5355\u67e5\u8be2\uff5cModulane" : "Order Lookup | Modulane", locale === "zh" ? "\u8f93\u5165\u8ba2\u5355\u516c\u5f00\u7f16\u53f7\u67e5\u770b\u4ed8\u6b3e\u548c\u4ea4\u4ed8\u72b6\u6001\u3002" : "Track payment and delivery status with your full public order reference.") : {};
}

export default async function OrderLookupPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();

  return <SiteShell locale={locale} pathname="/orders"><OrderLookup locale={locale} /></SiteShell>;
}