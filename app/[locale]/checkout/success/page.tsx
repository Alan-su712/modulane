import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../../components/SiteShell";
import styles from "../../../../features/checkout/CheckoutReturn.module.css";
import { getCheckoutSuccessMessage } from "../../../../lib/checkout/return-state";
import { getLocale } from "../../../../lib/i18n/locales";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ session_id?: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();

  const { session_id: sessionId } = await searchParams;
  const message = getCheckoutSuccessMessage(sessionId, locale);
  const isZh = locale === "zh";

  return <SiteShell locale={locale} pathname="/checkout/success"><main className={styles.page}><section className={styles.panel}><p className={styles.eyeline}>{isZh ? "付款确认" : "Payment confirmation"}</p><h1 className={styles.title}>{message.title}</h1><p className={styles.detail}>{message.detail}</p><Link className={styles.link} href={`/${locale}/products`}>{isZh ? "返回产品目录" : "Back to catalog"}</Link></section></main></SiteShell>;
}
