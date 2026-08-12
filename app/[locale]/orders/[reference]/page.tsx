import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../../components/SiteShell";
import { OrderStatus } from "../../../../features/orders/OrderStatus";
import { getLocale } from "../../../../lib/i18n/locales";
import { toCustomerOrderDto } from "../../../../lib/orders/dto";
import { createOrderRepository } from "../../../../lib/orders/server-repository";
import { pageMetadata } from "../../../../lib/seo/page-metadata";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; reference: string }> }): Promise<Metadata> {
  const { locale: localeParam, reference } = await params;
  const locale = getLocale(localeParam);
  if (!locale) return {};

  return pageMetadata(
    locale,
    `/orders/${encodeURIComponent(reference)}`,
    locale === "zh" ? "订单状态｜Modulane" : "Order status | Modulane",
    locale === "zh" ? "查看 Modulane 订单状态与商品信息。" : "View your Modulane order status and item details.",
  );
}

export default async function OrderStatusPage({ params }: { params: Promise<{ locale: string; reference: string }> }) {
  const { locale: localeParam, reference } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  const record = await createOrderRepository().findCustomerOrderByPublicReference(reference);
  if (!record) notFound();

  return <SiteShell locale={locale} pathname={`/orders/${reference}`}><OrderStatus locale={locale} order={toCustomerOrderDto(record, locale)} /></SiteShell>;
}
