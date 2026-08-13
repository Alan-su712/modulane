"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getCheckoutSuccessMessage, isCheckoutTerminalStatus, type CheckoutDisplayStatus } from "../../lib/checkout/return-state";
import styles from "./CheckoutReturn.module.css";

const maxPollingAttempts = 40;
const pollingIntervalMs = 1500;
type ConfirmationPhase = "confirming" | "processing" | "delayed";

function isCheckoutDisplayStatus(value: unknown): value is CheckoutDisplayStatus {
  return value === "pending" || value === "checkout_created" || value === "paid" || value === "delivery_pending" || value === "delivered" || value === "failed" || value === "cancelled" || value === "not_found" || value === "payment_processing" || value === "confirmation_delayed";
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
  const [confirmationPhase, setConfirmationPhase] = useState<ConfirmationPhase>(() => initialStatus === "payment_processing" ? "processing" : initialStatus === "confirmation_delayed" ? "delayed" : "confirming");
  const displayStatus: CheckoutDisplayStatus = !isCheckoutTerminalStatus(status)
    ? confirmationPhase === "processing"
      ? "payment_processing"
      : confirmationPhase === "delayed"
        ? "confirmation_delayed"
        : status
    : status;
  const message = getCheckoutSuccessMessage(displayStatus, locale);
  const isZh = locale === "zh";

  useEffect(() => {
    if (!sessionId || isCheckoutTerminalStatus(status)) return;

    let attempts = 0;
    const processingTimer = window.setTimeout(() => setConfirmationPhase("processing"), 10000);
    const delayedTimer = window.setTimeout(() => setConfirmationPhase("delayed"), 30000);
    const interval = window.setInterval(async () => {
      attempts += 1;

      try {
        const response = await fetch("/api/checkout/status?session_id=" + encodeURIComponent(sessionId), { cache: "no-store" });
        const payload = await response.json() as { public_reference?: unknown; status?: unknown };
        if (isCheckoutDisplayStatus(payload.status)) {
          if (payload.status === "payment_processing") setConfirmationPhase("processing");
          else if (payload.status === "confirmation_delayed") setConfirmationPhase("delayed");
          else setStatus(payload.status);
        }
        if (typeof payload.public_reference === "string") setPublicReference(payload.public_reference);
      } finally {
        if (attempts >= maxPollingAttempts) window.clearInterval(interval);
      }
    }, pollingIntervalMs);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(processingTimer);
      window.clearTimeout(delayedTimer);
    };
  }, [sessionId, status]);

  return <>
    <span aria-hidden="true" className={styles.statusMark}>✓</span>
    <p className={styles.eyeline}>{isZh ? "付款确认" : "Payment confirmation"}</p>
    <h1 className={styles.title}>{message.title}</h1>
    <p className={styles.detail}>{message.detail}</p>
    <div className={styles.actions}>
      {publicReference && <Link className={styles.primaryLink} href={localePath(locale, "/orders/" + encodeURIComponent(publicReference))}>{displayStatus === "confirmation_delayed" ? (isZh ? "\u67e5\u8be2\u8ba2\u5355\u72b6\u6001" : "Check order status") : (isZh ? "\u67e5\u770b\u8ba2\u5355" : "View order")}</Link>}
      <Link className={publicReference ? styles.secondaryLink : styles.primaryLink} href={localePath(locale, "/products")}>{isZh ? "\u6d4f\u89c8\u4ea7\u54c1" : "Browse products"}</Link>
      <Link className={styles.tertiaryLink} href={localePath(locale, "/orders")}>{isZh ? "\u67e5\u8be2\u5176\u4ed6\u8ba2\u5355 \u2192" : "Track another order \u2192"}</Link>
    </div>
  </>;
}
