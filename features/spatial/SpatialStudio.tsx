"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getMotionPreset } from "../../lib/motion/presets";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import { spatialProducts } from "./spatial-products";
import styles from "./SpatialStudio.module.css";

type Props = { locale: Locale; variant?: "preview-lab" | "spatial-showcase" };

export function SpatialStudio({ locale, variant = "preview-lab" }: Props) {
  const [selected, setSelected] = useState<ProductSlug | null>(null);
  const reduceMotion = useReducedMotion();
  const { add } = useCart();
  const zh = locale === "zh";
  const product = spatialProducts.find((item) => item.slug === selected);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return <main className={styles.main}>
    <header className={styles.intro}><p>{zh ? "空间体验" : "Spatial Studio"}</p><h1>{zh ? "把产品界面放入一个可聚焦的空间系统。" : "Product interfaces, arranged as a focused spatial system."}</h1><span>{zh ? "选择一个产品，在稳定的主舞台、辅助层和上下文面板之间查看真实界面片段。" : "Select a product to move between a primary stage, supporting planes, and a contextual surface."}</span></header>

    <section aria-label={zh ? "产品空间体验" : "Product spatial experience"} className={styles.experience} data-testid="spatial-stage" data-focused-product={selected ?? "overview"}>
      <div className={styles.stageBackdrop} aria-hidden="true"><span /><span /><span /></div>
      <article className={styles.primaryPlane}>
        <div className={styles.planeHeader}><p>{product?.category[locale] ?? (zh ? "产品界面" : "Product interfaces")}</p>{product && <button aria-label={zh ? "清除焦点" : "Clear focus"} className={styles.close} onClick={() => setSelected(null)} type="button"><X aria-hidden="true" size={16} /></button>}</div>
        <AnimatePresence initial={false} mode="popLayout">
          {product ? <motion.div animate={{ opacity: 1, y: 0 }} className={styles.focusContent} data-spatial-plane="primary" exit={{ opacity: 0, y: 6 }} initial={reduceMotion ? false : { opacity: 0, y: 8 }} key={product.slug} transition={getMotionPreset("panel", reduceMotion)}>
            <div className={styles.productHeading}><div><h2>{product.name[locale]}</h2><span>{product.summary[locale]}</span></div><strong>${product.price}</strong></div>
            <div className={styles.previewFrame}><ProductPreviewFragment locale={locale} slug={product.slug} /></div>
            <div className={styles.primaryActions}><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看产品" : "View product"}<ArrowUpRight aria-hidden="true" size={14} /></Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={14} />{zh ? "加入购物车" : "Add to cart"}</button></div>
          </motion.div> : <motion.div animate={{ opacity: 1 }} className={styles.overviewContent} data-spatial-plane="primary" exit={{ opacity: 0 }} initial={reduceMotion ? false : { opacity: 0 }} key="overview" transition={getMotionPreset("panel", reduceMotion)}><span className={styles.overviewMark} aria-hidden="true" /><p>{zh ? "主舞台" : "Primary stage"}</p><h2>{zh ? "六个产品界面，共享同一套空间秩序。" : "Six product interfaces, held in one spatial order."}</h2><span>{zh ? "从下方选择产品，主舞台会切换到对应的真实界面片段。" : "Choose a product below to bring its real interface fragment into focus."}</span></motion.div>}
        </AnimatePresence>
      </article>

      <aside className={styles.contextPlane} data-testid="spatial-context-plane" data-spatial-plane="context"><p>{zh ? "上下文层" : "Context plane"}</p><AnimatePresence initial={false} mode="popLayout"><motion.div animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 6 }} initial={reduceMotion ? false : { opacity: 0, x: 8 }} key={product?.slug ?? "context-overview"} transition={getMotionPreset("panel", reduceMotion)}><h2>{product?.name[locale] ?? (zh ? "产品接口" : "Product interfaces")}</h2><p>{product ? (zh ? "当前焦点" : "Focused product") : (zh ? "选择一个产品开始探索" : "Select a product to begin")}</p>{product ? <ul>{product.included[locale].map((item) => <li key={item}>{item}</li>)}</ul> : <ul><li>{zh ? "主舞台" : "Primary plane"}</li><li>{zh ? "辅助层" : "Supporting planes"}</li><li>{zh ? "可访问的产品轨道" : "Accessible product rail"}</li></ul>}</motion.div></AnimatePresence></aside>
    </section>

    <nav aria-label={zh ? "选择产品" : "Select a product"} className={styles.rail} data-spatial-plane="rail"><div className={styles.railHeader}><span>{variant === "spatial-showcase" ? (zh ? "空间产品" : "Spatial products") : (zh ? "产品轨道" : "Product rail")}</span><small>{String(spatialProducts.length).padStart(2, "0")}</small></div>{spatialProducts.map((item, index) => <button aria-pressed={selected === item.slug} className={selected === item.slug ? styles.active : ""} key={item.slug} onClick={() => setSelected(item.slug)} style={{ "--product-accent": item.accent } as React.CSSProperties} type="button"><span>{String(index + 1).padStart(2, "0")} · {item.category[locale]}</span><strong>{item.name[locale]}</strong></button>)}</nav>
  </main>;
}
