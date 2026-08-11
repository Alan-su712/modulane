"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { useState } from "react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getMotionPreset } from "../../lib/motion/presets";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./PreviewLab.module.css";

export function PreviewLab({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState(products[1].slug);
  const reduceMotion = useReducedMotion();
  const { add } = useCart();
  const product = products.find((item) => item.slug === selected) ?? products[0];
  const zh = locale === "zh";

  return <main className={styles.main}>
    <header><p>{zh ? "预览实验室" : "Preview Lab"}</p><h1>{zh ? "在可交互环境中探索每个 Modulane 产品。" : "Explore every Modulane product in an interactive environment."}</h1></header>
    <div className={styles.lab}>
      <aside>{products.filter((item) => item.kind === "single").map((item) => <button aria-pressed={selected === item.slug} className={selected === item.slug ? styles.active : ""} key={item.slug} onClick={() => setSelected(item.slug)} type="button"><span>{item.category[locale]}</span>{item.name[locale]}</button>)}</aside>
      <section className={styles.stage}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div animate={{ opacity: 1, x: 0 }} className={styles.previewContent} exit={{ opacity: 0, x: -12 }} initial={reduceMotion ? false : { opacity: 0, x: 16 }} key={product.slug} layout transition={getMotionPreset("panel", reduceMotion)}>
            <header><div><p>{product.category[locale]}</p><h2>{product.name[locale]}</h2></div><strong>${product.price}</strong></header>
            <ProductPreviewFragment locale={locale} slug={product.slug} />
            <footer><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看产品" : "View product"}</Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={15} />{zh ? "加入购物车" : "Add to cart"}</button></footer>
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  </main>;
}
