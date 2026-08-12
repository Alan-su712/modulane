import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../../components/SiteShell";
import styles from "../../../../features/checkout/CheckoutReturn.module.css";
import { getLocale } from "../../../../lib/i18n/locales";

export default async function CheckoutCancelPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();

  const isZh = locale === "zh";

  return <SiteShell locale={locale} pathname="/checkout/cancel"><main className={styles.page}><section className={styles.panel}><p className={styles.eyeline}>{isZh ? "结算已取消" : "Checkout cancelled"}</p><h1 className={styles.title}>{isZh ? "尚未完成付款" : "Payment was not completed"}</h1><p className={styles.detail}>{isZh ? "订单仍在等待付款；你可以返回目录后重新开始结算。" : "Your order is still awaiting payment. You can return to the catalog and start checkout again."}</p><Link className={styles.link} href={`/${locale}/products`}>{isZh ? "返回产品目录" : "Back to catalog"}</Link></section></main></SiteShell>;
}
