import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../../components/SiteShell";
import { ReviewOrder } from "../../../../features/checkout/ReviewOrder";
import { getLocale } from "../../../../lib/i18n/locales";
import { pageMetadata } from "../../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/checkout/review", locale === "zh" ? "确认订单｜Modulane" : "Review order | Modulane", locale === "zh" ? "确认产品、授权和订单邮箱，然后进入安全结算。" : "Review your products and license before secure checkout.") : {};
}

export default async function ReviewOrderRoute({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();
  const showTestPaymentHint = process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_") === true;
  return <SiteShell locale={locale} pathname="/checkout/review"><ReviewOrder locale={locale} showTestPaymentHint={showTestPaymentHint} /></SiteShell>;
}
