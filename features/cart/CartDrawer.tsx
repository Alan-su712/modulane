"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { products } from "../../lib/catalog/products";
import { getCopy } from "../../lib/i18n/copy";
import type { Locale } from "../../lib/i18n/locales";
import { getMotionPreset } from "../../lib/motion/presets";
import { useCart } from "./CartProvider";
import styles from "./CartDrawer.module.css";

type CartDrawerProps = {
  locale: Locale;
  open: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
};

export function CartDrawer({ locale, open, onClose, returnFocusRef }: CartDrawerProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const [mobile, setMobile] = useState(false);
  const [customerEmail, setCustomerEmail] = useState("");
  const [checkoutError, setCheckoutError] = useState(false);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const reduceMotion = useReducedMotion();
  const { items, total, remove } = useCart();
  const text = getCopy(locale);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 640px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => dialogRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  const selectedProducts = items.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });
  const drawerTransition = getMotionPreset("drawer", reduceMotion);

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
      const result = await response.json().catch(() => null);

      if (!response.ok || !result || typeof result.url !== "string") throw new Error("Checkout unavailable");
      window.location.assign(result.url);
    } catch {
      setCheckoutPending(false);
      setCheckoutError(true);
    }
  }

  return <AnimatePresence onExitComplete={() => returnFocusRef.current?.focus()}>
    {open && <motion.div animate={{ opacity: 1 }} className={styles.backdrop} exit={{ opacity: 0 }} initial={reduceMotion ? false : { opacity: 0 }} onPointerDown={onClose} transition={drawerTransition}>
      <motion.aside
        animate={{ x: 0, y: 0 }}
        aria-label={text.cart}
        aria-modal="true"
        className={styles.drawer}
        exit={reduceMotion ? { opacity: 0 } : mobile ? { y: "100%" } : { x: "100%" }}
        initial={reduceMotion ? { opacity: 0 } : mobile ? { y: "100%" } : { x: "100%" }}
        onPointerDown={(event) => event.stopPropagation()}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
        transition={drawerTransition}
      >
        <header className={styles.header}><div><p className={styles.eyeline}>{text.cartMode}</p><h2>{text.cart}</h2></div><button aria-label={text.close} className={styles.iconButton} onClick={onClose} type="button"><X aria-hidden="true" size={18} /></button></header>
        <div className={styles.items}>
          <AnimatePresence initial={false} mode="popLayout">
            {selectedProducts.length === 0
              ? <motion.p animate={{ opacity: 1 }} className={styles.empty} exit={{ opacity: 0 }} initial={{ opacity: 0 }} key="empty">{text.emptyCart}</motion.p>
              : selectedProducts.map((product) => <motion.article animate={{ opacity: 1, x: 0 }} className={styles.item} exit={{ opacity: 0, x: 16 }} initial={{ opacity: 0, x: 10 }} key={product.slug} layout transition={getMotionPreset("layout", reduceMotion)}><div><p className={styles.category}>{product.category[locale]}</p><h3>{product.name[locale]}</h3><p className={styles.price}>${product.price}</p></div><button className={styles.remove} onClick={() => remove(product.slug)} type="button">{text.remove}</button></motion.article>)}
          </AnimatePresence>
        </div>
        <footer className={styles.footer}><p>{text.commercialLicense}</p><div className={styles.total}><span>{text.total}</span><AnimatePresence initial={false} mode="popLayout"><motion.strong animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} initial={{ opacity: 0, y: 6 }} key={total} transition={getMotionPreset("micro", reduceMotion)}>${total}</motion.strong></AnimatePresence></div><form onSubmit={startCheckout}><label className={styles.emailLabel} htmlFor="checkout-email">{locale === "zh" ? "订单邮箱" : "Email for your order"}</label><input autoComplete="email" className={styles.email} id="checkout-email" onChange={(event) => setCustomerEmail(event.target.value)} required type="email" value={customerEmail} /><button className={styles.checkout} disabled={!selectedProducts.length || checkoutPending} type="submit">{checkoutPending ? (locale === "zh" ? "正在打开安全结算…" : "Opening secure checkout…") : text.checkout}</button>{checkoutError && <p className={styles.error} role="alert">{locale === "zh" ? "暂时无法创建结算，请稍后重试。" : "Checkout could not start. Please try again."}</p>}</form><p className={styles.checkoutNote}>{locale === "zh" ? "付款由 Stripe 安全处理。" : "Payments are processed securely by Stripe."}</p></footer>
      </motion.aside>
    </motion.div>}
  </AnimatePresence>;
}
