"use client";

import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { getMotionPreset } from "../../lib/motion/presets";
import type { CartFeedback } from "./cart-reducer";
import styles from "./CartToast.module.css";

type Props = { feedback: Exclude<CartFeedback, null>; locale: Locale; onClose: () => void; onOpenCart: () => void; onUndo: () => void };

export function CartToast({ feedback, locale, onClose, onOpenCart, onUndo }: Props) {
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const product = "slug" in feedback ? products.find((item) => item.slug === feedback.slug) : undefined;
  const recommendedProducts = feedback.kind === "recommended-added" ? feedback.slugs.flatMap((slug) => {
    const item = products.find((productItem) => productItem.slug === slug);
    return item ? [item] : [];
  }) : [];
  const bundle = products.find((item) => item.slug === "all-access-bundle");
  const zh = locale === "zh";
  const canUndo = feedback.kind === "added" || feedback.kind === "recommended-added" || feedback.kind === "bundle-replaced" || feedback.kind === "bundle-switched";
  const productName = product?.name[locale] ?? (zh ? "\u4ea7\u54c1" : "Product");
  const recommendedNames = recommendedProducts.map((item) => item.name[locale]).join(" · ");
  const eyebrow = feedback.kind === "added"
    ? (zh ? "\u5df2\u52a0\u5165\u8d2d\u7269\u8f66" : "Added to cart")
    : feedback.kind === "recommended-added"
      ? (zh ? "\u63a8\u8350\u4ea7\u54c1\u5df2\u52a0\u5165\u8d2d\u7269\u8f66" : "Recommended setup added")
    : feedback.kind === "bundle-switched"
      ? (zh ? "\u5df2\u6539\u7528\u8ba1\u5212\u901a" : "Switched to All-Access Bundle")
    : feedback.kind === "already-in-cart"
      ? (zh ? "\u8d2d\u7269\u8f66\u4e2d\u5df2\u6709" : "Already in your cart")
      : feedback.kind === "included-in-all-access"
        ? (zh ? "\u5df2\u5305\u542b\u5728\u8ba1\u5212\u901a\u4e2d" : "Included in All-Access Bundle")
        : (zh ? "\u8d2d\u7269\u8f66\u72b6\u6001\u5df2\u66f4\u65b0" : "Cart selection updated");
  const supportingCopy = feedback.kind === "bundle-switched"
    ? (zh ? `\u516d\u4e2a\u5355\u54c1\u5df2\u5408\u5e76\u4e3a\u8ba1\u5212\u901a · $${bundle?.price ?? 249}` : `Your six products are now one All-Access Bundle · $${bundle?.price ?? 249}`)
    : feedback.kind === "bundle-replaced"
    ? (zh ? `\u5df2\u9009\u4e2d\u4ea7\u54c1\u5df2\u88ab\u8ba1\u5212\u901a\u66ff\u6362 · $${bundle?.price ?? 249}` : `Your selected products were replaced with the Modulane All-Access Bundle · $${bundle?.price ?? 249}`)
    : feedback.kind === "included-in-all-access"
      ? (zh ? `${productName}\u5df2\u5305\u542b\u5728\u8ba1\u5212\u901a\u4e2d` : `${productName} is already included in the Modulane All-Access Bundle`)
      : feedback.kind === "recommended-added"
        ? recommendedNames
      : product
        ? `$${product.price}`
        : "";

  useEffect(() => {
    if (paused) return;
    const timeout = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timeout);
  }, [onClose, paused, feedback]);

  return <motion.div animate={{ opacity: 1, y: 0 }} aria-live="polite" className={styles.toast} data-testid="cart-toast" exit={{ opacity: 0, y: 8 }} initial={reduceMotion ? false : { opacity: 0, y: 12 }} onBlur={() => setPaused(false)} onFocus={() => setPaused(true)} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} role="status" transition={getMotionPreset("panel", reduceMotion)}>
    <button aria-label={zh ? "\u5173\u95ed\u63d0\u793a" : "Close notification"} className={styles.close} onClick={onClose} type="button"><X aria-hidden="true" size={17} /></button>
    <div className={styles.copy}><p className={styles.eyebrow}>{eyebrow}</p><strong>{feedback.kind === "bundle-replaced" || feedback.kind === "bundle-switched" ? (zh ? "\u8ba1\u5212\u901a" : "Modulane All-Access Bundle") : feedback.kind === "recommended-added" ? (zh ? "\u63a8\u8350\u4ea7\u54c1" : "Recommended setup") : productName}</strong><span>{supportingCopy}</span></div>
    <div className={styles.actions}><button className={styles.primary} onClick={onOpenCart} type="button">{zh ? "\u67e5\u770b\u8d2d\u7269\u8f66" : "View cart"}</button>{canUndo && <button className={styles.secondary} onClick={onUndo} type="button">{zh ? "\u64a4\u9500" : "Undo"}</button>}</div>
  </motion.div>;
}
