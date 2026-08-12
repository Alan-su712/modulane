import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DemoAdmin } from "../../../features/demo-admin/DemoAdmin";
import type { DemoAdminState } from "../../../features/demo-admin/DemoAdmin";
import { SiteShell } from "../../../components/SiteShell";
import { getLocale } from "../../../lib/i18n/locales";
import { requireAdmin } from "../../../lib/admin/server-access";
import { toAdminOrderDto, type AdminOrderDto } from "../../../lib/orders/dto";
import { createOrderRepository } from "../../../lib/orders/server-repository";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/demo-admin", locale === "zh" ? "演示后台｜Modulane" : "Demo admin | Modulane", locale === "zh" ? "查看 Modulane Sandbox 订单数据的只读后台界面。" : "Inspect read-only Sandbox order data in the Modulane portfolio interface.") : {};
}

export default async function DemoAdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  await requireAdmin(locale);

  let orders: AdminOrderDto[] = [];
  let state: DemoAdminState = "error";

  try {
    const records = await createOrderRepository().findAllForAdmin();
    orders = records.map((record) => toAdminOrderDto(record, locale));
    state = orders.length ? "ready" : "empty";
  } catch {
    state = "error";
  }

  return <SiteShell locale={locale} pathname="/demo-admin"><DemoAdmin locale={locale} orders={orders} state={state} /></SiteShell>;
}
