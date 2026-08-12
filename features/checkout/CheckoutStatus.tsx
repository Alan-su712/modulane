"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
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
  sessionId?: string;
};

export function CheckoutStatus({ initialStatus, locale, sessionId }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const message = getCheckoutSuccessMessage(status, locale);
  const isZh = locale === "zh";

  useEffect(() => {
    if (!sessionId || isCheckoutTerminalStatus(status)) return;

    let attempts = 0;
    const interval = window.setInterval(async () => {
      attempts += 1;

      try {
        const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
        const payload = await response.json() as { status?: unknown };
        if (isCheckoutDisplayStatus(payload.status)) setStatus(payload.status);
      } finally {
        if (attempts >= maxPollingAttempts) window.clearInterval(interval);
      }
    }, pollingIntervalMs);

    return () => window.clearInterval(interval);
  }, [sessionId, status]);

  return <><p className={styles.eyeline}>{isZh ? "付款确认" : "Payment confirmation"}</p><h1 className={styles.title}>{message.title}</h1><p className={styles.detail}>{message.detail}</p><Link className={styles.link} href={`/${locale}/products`}>{isZh ? "返回产品目录" : "Back to catalog"}</Link></>;
}
