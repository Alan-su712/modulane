"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { getCopy } from "../../lib/i18n/copy";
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
  const { items, total, remove } = useCart();
  const text = getCopy(locale);

  useEffect(() => {
    if (!open) return;

    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (!open) returnFocusRef.current?.focus();
  }, [open, returnFocusRef]);

  if (!open) return null;

  const selectedProducts = items.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });

  return (
    <div className={styles.backdrop} onMouseDown={onClose}>
      <aside
        aria-label={text.cart}
        aria-modal="true"
        className={styles.drawer}
        onMouseDown={(event) => event.stopPropagation()}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <header className={styles.header}>
          <div>
            <p className={styles.eyeline}>{text.cartMode}</p>
            <h2>{text.cart}</h2>
          </div>
          <button aria-label={text.close} className={styles.iconButton} onClick={onClose} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        <div className={styles.items}>
          {selectedProducts.length === 0 ? <p className={styles.empty}>{text.emptyCart}</p> : selectedProducts.map((product) => (
            <article className={styles.item} key={product.slug}>
              <div>
                <p className={styles.category}>{product.category[locale]}</p>
                <h3>{product.name[locale]}</h3>
                <p className={styles.price}>${product.price}</p>
              </div>
              <button className={styles.remove} onClick={() => remove(product.slug)} type="button">{text.remove}</button>
            </article>
          ))}
        </div>
        <footer className={styles.footer}>
          <p>{text.commercialLicense}</p>
          <div className={styles.total}><span>{text.total}</span><strong>${total}</strong></div>
          <button className={styles.checkout} type="button">{text.checkout}</button>
          <p className={styles.checkoutNote}>{text.checkoutNote}</p>
        </footer>
      </aside>
    </div>
  );
}
