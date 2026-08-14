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

type EmailError = "empty" | "invalid";

function validateCustomerEmail(value: string): EmailError | null {
  const email = value.trim();
  if (!email) return "empty";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : "invalid";
}

type ReviewOrderProps = {
  locale: Locale;
  showTestPaymentHint?: boolean;
};

export function ReviewOrder({ locale, showTestPaymentHint = false }: ReviewOrderProps) {
  const { items, switchToBundle, total } = useCart();
  const [customerEmail, setCustomerEmail] = useState("");
  const [emailError, setEmailError] = useState<EmailError | null>(null);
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
    const nextEmailError = validateCustomerEmail(customerEmail);
    if (nextEmailError) {
      setEmailError(nextEmailError);
      document.getElementById("review-email")?.focus();
      return;
    }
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
    return <main className={styles.page}><section className={styles.empty}><p className={styles.eyebrow}>{text.secureCheckout}</p><h1>{locale === "zh" ? "\u8fd8\u6ca1\u6709\u8981\u786e\u8ba4\u7684\u8ba2\u5355" : "Nothing to review yet"}</h1><p>{text.emptyCart}</p><Link className={styles.secondaryAction} href={localePath(locale, "/products")}>{text.browseProducts}<ArrowRight aria-hidden="true" size={15} /></Link></section></main>;
  }

  return <main className={styles.page}>
    <header className={styles.header}><Link className={styles.back} href={localePath(locale, "/products")}><ArrowLeft aria-hidden="true" size={15} />{locale === "zh" ? "\u7ee7\u7eed\u6d4f\u89c8\u4ea7\u54c1" : "Continue browsing"}</Link><p className={styles.eyebrow}>{text.secureCheckout}</p><h1>{locale === "zh" ? "\u786e\u8ba4\u8ba2\u5355" : "Review order"}</h1><p className={styles.intro}>{locale === "zh" ? "\u786e\u8ba4\u4ea7\u54c1\u3001\u6388\u6743\u548c\u8ba2\u5355\u90ae\u7bb1\uff0c\u7136\u540e\u8fdb\u5165 Stripe \u6258\u7ba1\u7ed3\u7b97\u3002" : "Confirm the products, license, and order email before continuing to Stripe hosted checkout."}</p></header>
    <div className={styles.layout}>
      <section aria-label={locale === "zh" ? "\u4ea7\u54c1\u4e0e\u6388\u6743" : "Products and license"} className={styles.summary} aria-labelledby="review-items-heading"><div className={styles.sectionHeader}><div><p className={styles.eyebrow}>{locale === "zh" ? "\u8ba2\u5355\u5185\u5bb9" : "Order contents"}</p><h2 id="review-items-heading">{locale === "zh" ? "\u4ea7\u54c1\u4e0e\u6388\u6743" : "Products and license"}</h2></div><span>{selectedProducts.length} {locale === "zh" ? "\u4ef6" : selectedProducts.length === 1 ? "item" : "items"}</span></div>{selectedProducts.map((product) => <article className={styles.item} key={product.slug}><div><p>{product.category[locale]}</p><h3>{product.name[locale]}</h3><span>{text.commercialLicense}</span></div><strong>${product.price}</strong></article>)}<div className={styles.total}><span>{text.total}</span><strong>${total}</strong></div></section>
      <aside aria-label={text.secureCheckout} className={styles.checkoutPanel}><div className={styles.secureNote}><LockKeyhole aria-hidden="true" size={18} /><div><strong>{text.secureCheckout}</strong><p>{text.checkoutNote}</p></div></div><div className={styles.checkoutTotal}><span>{locale === "zh" ? "\u8ba2\u5355\u603b\u989d" : "ORDER TOTAL"}</span><strong>${total}</strong></div><form noValidate onSubmit={startCheckout}><label htmlFor="review-email">{locale === "zh" ? "\u8ba2\u5355\u90ae\u7bb1" : "Email for your order"}</label><input aria-describedby={emailError ? "review-email-error" : undefined} aria-invalid={emailError !== null} autoComplete="email" className={emailError ? styles.inputError : undefined} id="review-email" onChange={(event) => { setCustomerEmail(event.target.value); if (emailError) setEmailError(null); }} type="email" value={customerEmail} />{emailError && <p className={styles.fieldError} id="review-email-error" role="alert">{emailError === "empty" ? (locale === "zh" ? "\u8bf7\u8f93\u5165\u8ba2\u5355\u90ae\u7bb1\u3002" : "Please enter your email address.") : (locale === "zh" ? "\u8bf7\u8f93\u5165\u6709\u6548\u7684\u7535\u5b50\u90ae\u7bb1\u5730\u5740\u3002" : "Enter a valid email address.")}</p>}{recommendation && <BundleRecommendation compact locale={locale} onKeep={() => setRecommendationDismissed(true)} onSwitch={switchToBundle} recommendation={recommendation} />}{showTestPaymentHint && <p className={styles.testPaymentHint} data-testid="test-payment-hint">{locale === "zh" ? <>展示模式：进入 Stripe 测试支付页面后，请输入测试卡号 <strong>4242 4242 4242 4242</strong>。有效期填写未来日期，CVC 和姓名填写测试值，邮箱使用有效格式即可。</> : <>Demo mode: On the Stripe test payment page, use <strong>4242 4242 4242 4242</strong>. Enter any future expiry date, test CVC and name values, and a valid-format email.</>}</p>}<button disabled={checkoutPending} type="submit">{checkoutPending ? (locale === "zh" ? "\u6b63\u5728\u6253\u5f00\u7ed3\u7b97\u2026" : "Opening checkout…") : text.checkout}<ArrowRight aria-hidden="true" size={15} /></button>{checkoutError && <p className={styles.error} role="alert">{locale === "zh" ? "\u6682\u65f6\u65e0\u6cd5\u521b\u5efa\u7ed3\u7b97\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5\u3002" : "Checkout could not start. Please try again."}</p>}</form><p className={styles.noPayment}>{locale === "zh" ? "\u6b64\u9875\u9762\u4e0d\u4f1a\u786e\u8ba4\u5df2\u4ed8\u6b3e\u3002\u8ba2\u5355\u72b6\u6001\u53ea\u4f1a\u7531\u5df2\u9a8c\u8bc1\u7684 Stripe webhook \u66f4\u65b0\u3002" : "This page does not mark an order as paid. Order status is updated only by the verified Stripe webhook."}</p></aside>
    </div>
  </main>;
}
