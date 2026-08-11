"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Plus } from "lucide-react";

import type { Product } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getMotionPreset } from "../../lib/motion/presets";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./CatalogTiles.module.css";

export function CatalogTiles({ locale, products }: { locale: Locale; products: Product[] }) {
  const { add } = useCart();
  const reduceMotion = useReducedMotion();
  const zh = locale === "zh";

  return <motion.div className={styles.grid} layout>
    <AnimatePresence initial={false} mode="popLayout">
      {products.map((product) => <motion.article animate={{ opacity: 1, scale: 1 }} className={`${styles.tile} ${product.kind === "bundle" ? styles.bundle : ""}`} exit={{ opacity: 0, scale: 0.985 }} initial={{ opacity: 0, scale: 0.985 }} key={product.slug} layout transition={getMotionPreset("layout", reduceMotion)}><ProductPreviewFragment compact locale={locale} slug={product.slug} /><p>{product.category[locale]}</p><h2>{product.name[locale]}</h2><span>{product.summary[locale]}</span><strong>${product.price}</strong><div><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看产品" : "View product"}<ArrowRight aria-hidden="true" size={14} /></Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={14} />{zh ? "加入购物车" : "Add to cart"}</button></div></motion.article>)}
    </AnimatePresence>
  </motion.div>;
}
