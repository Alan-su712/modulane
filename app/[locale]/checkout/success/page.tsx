import { notFound } from "next/navigation";

import { SiteShell } from "../../../../components/SiteShell";
import { CheckoutStatus } from "../../../../features/checkout/CheckoutStatus";
import styles from "../../../../features/checkout/CheckoutReturn.module.css";
import { getLocale } from "../../../../lib/i18n/locales";
import { createOrderRepository } from "../../../../lib/orders/server-repository";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ session_id?: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();

  const { session_id: sessionId } = await searchParams;
  const order = sessionId?.startsWith("cs_") ? await createOrderRepository().findByStripeCheckoutSessionId(sessionId) : null;
  const initialStatus = order?.status ?? "not_found";

  return <SiteShell locale={locale} pathname="/checkout/success"><main className={styles.page}><section className={styles.panel}><CheckoutStatus initialStatus={initialStatus} locale={locale} publicReference={order?.public_reference} sessionId={sessionId} /></section></main></SiteShell>;
}
