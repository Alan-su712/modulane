"use client";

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
  const product = feedback.kind === "bundle-replaced" ? undefined : products.find((item) => item.slug === feedback.slug);
  const bundle = products.find((item) => item.slug === "all-access-bundle");
  const zh = locale === "zh";
  const canUndo = feedback.kind === "added" || feedback.kind === "bundle-replaced";
  const message = feedback.kind === "bundle-replaced"
    ? (zh ? `已用计划通替换当前选择 · $${bundle?.price ?? 249}` : `Your selection was replaced with Modulane All-Access Bundle · $${bundle?.price ?? 249}`)
    : feedback.kind === "included-in-all-access"
      ? (zh ? `${product?.name[locale] ?? "该产品"} 已包含在计划通中` : `${product?.name[locale] ?? "This product"} is already included in Modulane All-Access Bundle`)
      : (zh ? `${product?.name[locale] ?? "产品"} 已加入购物车 · $${product?.price ?? ""}` : `${product?.name[locale] ?? "Product"} added to cart · $${product?.price ?? ""}`);

  useEffect(() => {
    if (paused) return;
    const timeout = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timeout);
  }, [onClose, paused, feedback]);

  return <motion.div animate={{ opacity: 1, scale: 1, y: 0 }} aria-live="polite" className={styles.toast} exit={{ opacity: 0, scale: 0.985, y: 10 }} initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 16 }} onBlur={() => setPaused(false)} onFocus={() => setPaused(true)} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} role="status" transition={getMotionPreset("panel", reduceMotion)}>
    <p>{message}</p><div><button onClick={onOpenCart} type="button">{zh ? "查看购物车" : "View cart"}</button>{canUndo && <button className={styles.undo} onClick={onUndo} type="button">{zh ? "撤销" : "Undo"}</button>}<button aria-label={zh ? "关闭提示" : "Dismiss notification"} className={styles.dismiss} onClick={onClose} type="button">{zh ? "关闭" : "Dismiss"}</button></div>
  </motion.div>;
}
