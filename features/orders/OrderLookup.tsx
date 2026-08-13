"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { isPublicOrderReference } from "../../lib/orders/public-reference";
import styles from "./OrderLookup.module.css";

export function OrderLookup({ locale }: { locale: Locale }) {
  const router = useRouter();
  const zh = locale === "zh";
  const [reference, setReference] = useState("");
  const [invalid, setInvalid] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = reference.trim();
    if (!isPublicOrderReference(value)) {
      setInvalid(true);
      return;
    }

    setInvalid(false);
    router.push(localePath(locale, "/orders/" + encodeURIComponent(value)));
  }

  return <main className={styles.page}>
    <header className={styles.header}>
      <p className={styles.eyebrow}>{zh ? "\u8ba2\u5355\u8ffd\u8e2a" : "ORDER TRACKING"}</p>
      <h1>{zh ? "\u67e5\u8be2\u4f60\u7684\u8ba2\u5355" : "Find your order"}</h1>
      <p className={styles.intro}>{zh ? "\u8f93\u5165\u4ed8\u6b3e\u5b8c\u6210\u9875\u6216\u786e\u8ba4\u90ae\u4ef6\u4e2d\u7684\u8ba2\u5355\u516c\u5f00\u7f16\u53f7\uff0c\u5373\u53ef\u67e5\u770b\u4ed8\u6b3e\u548c\u4ea4\u4ed8\u8fdb\u5ea6\u3002" : "Enter the public order reference from your payment success page or confirmation email to view payment and delivery status."}</p>
    </header>

    <div className={styles.layout}>
      <section aria-labelledby="lookup-steps-heading" className={styles.context}>
        <p className={styles.eyebrow}>{zh ? "\u67e5\u8be2\u6b65\u9aa4" : "HOW IT WORKS"}</p>
        <h2 id="lookup-steps-heading">{zh ? "\u4f7f\u7528\u5b8c\u6574\u8ba2\u5355\u516c\u5f00\u7f16\u53f7" : "Use the full public reference"}</h2>
        <ol className={styles.steps}>
          <li><span>01</span><div><strong>{zh ? "\u627e\u5230\u8ba2\u5355\u516c\u5f00\u7f16\u53f7" : "Find your public order reference"}</strong><p>{zh ? "\u5728\u4ed8\u6b3e\u5b8c\u6210\u9875\u6216\u786e\u8ba4\u90ae\u4ef6\u4e2d\u67e5\u627e\u5b83\u3002" : "Find it on the payment success page or confirmation email."}</p></div></li>
          <li><span>02</span><div><strong>{zh ? "\u8f93\u5165\u5b8c\u6574\u7f16\u53f7" : "Enter the full reference"}</strong><p>{zh ? "\u4ec5\u4f7f\u7528\u5b8c\u6574\u7684 ord_ \u516c\u5f00\u7f16\u53f7\u3002" : "Use the complete ord_ public reference only."}</p></div></li>
          <li><span>03</span><div><strong>{zh ? "\u67e5\u770b\u5f53\u524d\u4ed8\u6b3e\u548c\u4ea4\u4ed8\u72b6\u6001" : "View current payment and delivery status"}</strong><p>{zh ? "\u6211\u4eec\u4e0d\u4f1a\u6839\u636e\u90ae\u7bb1\u6216\u90e8\u5206\u7f16\u53f7\u641c\u7d22\u8ba2\u5355\u3002" : "We do not search by email or partial references."}</p></div></li>
        </ol>
      </section>

      <section aria-label={zh ? "\u8ba2\u5355\u67e5\u8be2" : "Order lookup"} className={styles.panel}>
        <p className={styles.eyebrow}>{zh ? "\u8ba2\u5355\u67e5\u8be2" : "ORDER LOOKUP"}</p>
        <form onSubmit={submit}>
          <label htmlFor="order-reference">{zh ? "\u8ba2\u5355\u516c\u5f00\u7f16\u53f7" : "Order reference"}</label>
          <input aria-describedby={invalid ? "lookup-error" : "lookup-helper"} aria-invalid={invalid} autoComplete="off" id="order-reference" onChange={(event) => { setReference(event.target.value); if (invalid) setInvalid(false); }} placeholder="ord_..." spellCheck={false} value={reference} />
          {invalid && <p className={styles.error} id="lookup-error" role="alert">{zh ? "\u8ba2\u5355\u7f16\u53f7\u683c\u5f0f\u4e0d\u6b63\u786e" : "Enter the full public order reference, starting with ord_."}</p>}
          <button type="submit">{zh ? "\u67e5\u8be2\u8ba2\u5355" : "Track order"}<ArrowRight aria-hidden="true" size={15} /></button>
        </form>
        <div className={styles.helper} id="lookup-helper">
          <h2>{zh ? "\u5728\u54ea\u91cc\u53ef\u4ee5\u627e\u5230\uff1f" : "Where can I find this?"}</h2>
          <p>{zh ? "\u8ba2\u5355\u516c\u5f00\u7f16\u53f7\u4f1a\u5728\u7ed3\u7b97\u5b8c\u6210\u540e\u4ee5\u53ca\u8ba2\u5355\u786e\u8ba4\u90ae\u4ef6\u4e2d\u663e\u793a\u3002" : "Your public order reference is shown after checkout and in the order confirmation email."}</p>
        </div>
      </section>
    </div>
  </main>;
}