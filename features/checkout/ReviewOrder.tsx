"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";

import { products } from "../../lib/catalog/products";
import { getCopy } from "../../lib/i18n/copy";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { useCart } from "../cart/CartProvider";
import { BundleRecommendation } from "../cart/BundleRecommendation";
import { getBundleRecommendation } from "../cart/bundle-recommendation";
import styles from "./ReviewOrder.module.css";

export function ReviewOrder({ locale }: { locale: Locale }) {
  const { items, switchToBundle, total } = useCart();
  const [customerEmail, setCustomerEmail] = useState("");
  const [checkoutError, setCheckoutError] = useState(false);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const [recommendationDismissed, setRecommendationDismissed] = useState(false);
  const text = getCopy(locale);
  const recommendation = recommendationDismissed ? null : getBundleRecommendation(items);
  const selectedProducts = items.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });

  async function startCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProducts.length || checkoutPending) return;

    setCheckoutError(false);
    setCheckoutPending(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerEmail,
          items: selectedProducts.map((product) => ({ productKey: product.slug, quantity: 1 })),
          locale,
        }),
      });
      const result = await response.json().catch(() => null) as { url?: unknown } | null;
      if (!response.ok || typeof result?.url !== "string") throw new Error("Checkout unavailable");
      window.location.assign(result.url);
    } catch {
      setCheckoutPending(false);
      setCheckoutError(true);
    }
  }

  if (!selectedProducts.length) {
    return <main className={styles.page}><section className={styles.empty}><p className={styles.eyebrow}>{text.secureCheckout}</p><h1>{locale === "zh" ? "还没有要确认的订单" : "Nothing to review yet"}</h1><p>{text.emptyCart}</p><Link className={styles.secondaryAction} href={localePath(locale, "/products")}>{text.browseProducts}<ArrowRight aria-hidden="true" size={15} /></Link></section></main>;
  }

  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.back} href={localePath(locale, "/products")}><ArrowLeft aria-hidden="true" size={15} />{locale === "zh" ? "继续浏览产品" : "Continue browsing"}</Link><p className={styles.eyebrow}>{text.secureCheckout}</p><h1>{locale === "zh" ? "确认订单" : "Review order"}</h1><p className={styles.intro}>{locale === "zh" ? "确认产品、授权和订单邮箱，然后进入 Stripe 托管结算。" : "Confirm the products, license, and order email before continuing to Stripe hosted checkout."}</p></header>
    <div className={styles.layout}>
      <section aria-label={locale === "zh" ? "\u4ea7\u54c1\u4e0e\u6388\u6743" : "Products and license"} className={styles.summary} aria-labelledby="review-items-heading"><div className={styles.sectionHeader}><div><p className={styles.eyebrow}>{locale === "zh" ? "订单内容" : "Order contents"}</p><h2 id="review-items-heading">{locale === "zh" ? "产品与授权" : "Products and license"}</h2></div><span>{selectedProducts.length} {locale === "zh" ? "件" : selectedProducts.length === 1 ? "item" : "items"}</span></div>{selectedProducts.map((product) => <article className={styles.item} key={product.slug}><div><p>{product.category[locale]}</p><h3>{product.name[locale]}</h3><span>{text.commercialLicense}</span></div><strong>${product.price}</strong></article>)}<div className={styles.total}><span>{text.total}</span><strong>${total}</strong></div></section>
      <aside aria-label={text.secureCheckout} className={styles.checkoutPanel}><div className={styles.secureNote}><LockKeyhole aria-hidden="true" size={18} /><div><strong>{text.secureCheckout}</strong><p>{text.checkoutNote}</p></div></div><div className={styles.checkoutTotal}><span>{locale === "zh" ? "\u8ba2\u5355\u603b\u989d" : "ORDER TOTAL"}</span><strong>${total}</strong></div><form onSubmit={startCheckout}><label htmlFor="review-email">{locale === "zh" ? "订单邮箱" : "Email for your order"}</label><input autoComplete="email" id="review-email" onChange={(event) => setCustomerEmail(event.target.value)} required type="email" value={customerEmail} />{recommendation && <BundleRecommendation compact locale={locale} onKeep={() => setRecommendationDismissed(true)} onSwitch={switchToBundle} recommendation={recommendation} />}<button disabled={checkoutPending} type="submit">{checkoutPending ? (locale === "zh" ? "正在打开结算…" : "Opening checkout…") : text.checkout}<ArrowRight aria-hidden="true" size={15} /></button>{checkoutError && <p className={styles.error} role="alert">{locale === "zh" ? "暂时无法创建结算，请稍后重试。" : "Checkout could not start. Please try again."}</p>}</form><p className={styles.noPayment}>{locale === "zh" ? "此页面不会确认已付款。订单状态只会由已验证的 Stripe webhook 更新。" : "This page does not mark an order as paid. Order status is updated only by the verified Stripe webhook."}</p></aside>
    </div>
  </main>;
}
