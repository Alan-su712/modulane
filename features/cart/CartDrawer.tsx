"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { products } from "../../lib/catalog/products";
import { getCopy } from "../../lib/i18n/copy";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getMotionPreset } from "../../lib/motion/presets";
import { BundleRecommendation } from "./BundleRecommendation";
import { getBundleRecommendation } from "./bundle-recommendation";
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
  const [upgradeDismissed, setUpgradeDismissed] = useState(false);
  const reduceMotion = useReducedMotion();
  const { items, total, remove, switchToBundle } = useCart();
  const text = getCopy(locale);
  const handleClose = useCallback(() => {
    setUpgradeDismissed(false);
    onClose();
  }, [onClose]);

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
        handleClose();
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
  }, [handleClose, open]);

  const selectedProducts = items.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });
  const drawerTransition = getMotionPreset("drawer", reduceMotion);
  const nextHref = selectedProducts.length ? localePath(locale, "/checkout/review") : localePath(locale, "/products");
  const recommendation = upgradeDismissed ? null : getBundleRecommendation(items);

  return <AnimatePresence onExitComplete={() => returnFocusRef.current?.focus()}>
    {open && <motion.div animate={{ opacity: 1 }} className={styles.backdrop} exit={{ opacity: 0 }} initial={reduceMotion ? false : { opacity: 0 }} onPointerDown={handleClose} transition={drawerTransition}>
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
        <header className={styles.header}><div><p className={styles.eyeline}>{text.cartMode}</p><h2>{text.cart}</h2></div><button aria-label={text.close} className={styles.iconButton} onClick={handleClose} type="button"><X aria-hidden="true" size={18} /></button></header>
        <div className={styles.items}>
          {recommendation && <BundleRecommendation compact locale={locale} onKeep={() => setUpgradeDismissed(true)} onSwitch={switchToBundle} recommendation={recommendation} />}
          <AnimatePresence initial={false} mode="popLayout">
            {selectedProducts.length === 0
              ? <motion.div animate={{ opacity: 1 }} className={styles.empty} exit={{ opacity: 0 }} initial={{ opacity: 0 }} key="empty"><p>{text.emptyCart}</p><Link href={localePath(locale, "/products")} onClick={handleClose}>{text.browseProducts}<ArrowRight aria-hidden="true" size={14} /></Link></motion.div>
              : selectedProducts.map((product) => <motion.article animate={{ opacity: 1, x: 0 }} className={styles.item} exit={{ opacity: 0, x: 16 }} initial={{ opacity: 0, x: 10 }} key={product.slug} layout transition={getMotionPreset("layout", reduceMotion)}><div><p className={styles.category}>{product.category[locale]}</p><h3>{product.name[locale]}</h3><p className={styles.price}>${product.price}</p><p className={styles.licenseContext}>{text.commercialLicense}</p></div><button className={styles.remove} onClick={() => remove(product.slug)} type="button">{text.remove}</button></motion.article>)}
          </AnimatePresence>
        </div>
        <footer className={styles.footer}><p>{text.commercialLicense}</p><div className={styles.total}><span>{text.total}</span><AnimatePresence initial={false} mode="popLayout"><motion.strong animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} initial={{ opacity: 0, y: 6 }} key={total} transition={getMotionPreset("micro", reduceMotion)}>${total}</motion.strong></AnimatePresence></div><Link className={styles.checkout} href={nextHref} onClick={handleClose}>{selectedProducts.length ? text.reviewOrder : text.browseProducts}<ArrowRight aria-hidden="true" size={15} /></Link><p className={styles.checkoutNote}>{text.checkoutNote}</p></footer>
      </motion.aside>
    </motion.div>}
  </AnimatePresence>;
}
