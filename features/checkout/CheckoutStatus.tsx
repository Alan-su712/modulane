"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getCheckoutSuccessMessage, isCheckoutTerminalStatus, type CheckoutDisplayStatus } from "../../lib/checkout/return-state";
import styles from "./CheckoutReturn.module.css";

const maxPollingAttempts = 10;
const pollingIntervalMs = 1500;

function isCheckoutDisplayStatus(value: unknown): value is CheckoutDisplayStatus {
  return value === "pending" || value === "checkout_created" || value === "paid" || value === "delivery_pending" || value === "delivered" || value === "failed" || value === "cancelled" || value === "not_found";
}

type Props = {
  initialStatus: CheckoutDisplayStatus;
  locale: Locale;
  publicReference?: string;
  sessionId?: string;
};

export function CheckoutStatus({ initialStatus, locale, publicReference: initialPublicReference, sessionId }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [publicReference, setPublicReference] = useState(initialPublicReference);
  const message = getCheckoutSuccessMessage(status, locale);
  const isZh = locale === "zh";

  useEffect(() => {
    if (!sessionId || isCheckoutTerminalStatus(status)) return;

    let attempts = 0;
    const interval = window.setInterval(async () => {
      attempts += 1;

      try {
        const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
        const payload = await response.json() as { public_reference?: unknown; status?: unknown };
        if (isCheckoutDisplayStatus(payload.status)) setStatus(payload.status);
        if (typeof payload.public_reference === "string") setPublicReference(payload.public_reference);
      } finally {
        if (attempts >= maxPollingAttempts) window.clearInterval(interval);
      }
    }, pollingIntervalMs);

    return () => window.clearInterval(interval);
  }, [sessionId, status]);

  return <>
    <span aria-hidden="true" className={styles.statusMark}>✓</span>
    <p className={styles.eyeline}>{isZh ? "付款确认" : "Payment confirmation"}</p>
    <h1 className={styles.title}>{message.title}</h1>
    <p className={styles.detail}>{message.detail}</p>
    <div className={styles.actions}>
      {publicReference && <Link className={styles.primaryLink} href={localePath(locale, `/orders/${encodeURIComponent(publicReference)}`)}>{isZh ? "查看订单" : "View order"}</Link>}
      <Link className={publicReference ? styles.secondaryLink : styles.primaryLink} href={localePath(locale, "/products")}>{isZh ? "浏览产品" : "Browse products"}</Link>
    </div>
  </>;
}
