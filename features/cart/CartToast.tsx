"use client";

import { useEffect, useState } from "react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import type { CartFeedback } from "./cart-reducer";
import styles from "./CartToast.module.css";

type Props = {
  feedback: Exclude<CartFeedback, null>;
  locale: Locale;
  onClose: () => void;
  onOpenCart: () => void;
  onUndo: () => void;
};

export function CartToast({ feedback, locale, onClose, onOpenCart, onUndo }: Props) {
  const [paused, setPaused] = useState(false);
  const product = feedback.kind === "bundle-replaced" ? undefined : products.find((item) => item.slug === feedback.slug);
  const zh = locale === "zh";
  const canUndo = feedback.kind === "added" || feedback.kind === "bundle-replaced";
  const message = feedback.kind === "bundle-replaced"
    ? (zh ? "已用全套组合替换当前选择" : "Your selection was replaced with All Access Bundle")
    : feedback.kind === "included-in-all-access"
      ? (zh ? `${product?.name[locale] ?? "该产品"} 已包含在全套组合中` : `${product?.name[locale] ?? "This product"} is already included in All Access Bundle`)
      : (zh ? `${product?.name[locale] ?? "产品"} 已加入购物车` : `${product?.name[locale] ?? "Product"} added to cart`);

  useEffect(() => {
    if (paused) return;
    const timeout = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timeout);
  }, [onClose, paused, feedback]);

  return (
    <div
      aria-live="polite"
      className={styles.toast}
      onBlur={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="status"
    >
      <p>{message}</p>
      <div>
        <button onClick={onOpenCart} type="button">{zh ? "查看购物车" : "View cart"}</button>
        {canUndo && <button className={styles.undo} onClick={onUndo} type="button">{zh ? "撤销" : "Undo"}</button>}
      </div>
    </div>
  );
}
