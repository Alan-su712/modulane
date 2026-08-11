"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Plus, Rotate3D } from "lucide-react";
import { useEffect, useState } from "react";

import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import { useCart } from "../cart/CartProvider";
import { getSpatialFallback, spatialProducts } from "./spatial-products";
import styles from "./SpatialShowcase.module.css";

const SpatialScene = dynamic(() => import("./SpatialScene").then((module) => module.SpatialScene), { ssr: false });

function detectWebgl() {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
}

export function SpatialShowcase({ locale }: { locale: Locale }) {
  const [fallback, setFallback] = useState(true);
  const [selected, setSelected] = useState<ProductSlug | null>("metric-dashboard");
  const { add } = useCart();
  const zh = locale === "zh";
  const product = spatialProducts.find((item) => item.slug === selected) ?? spatialProducts[1];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setFallback(getSpatialFallback({ webgl: detectWebgl(), hardwareConcurrency: navigator.hardwareConcurrency ?? 4 })));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return <main className={styles.main}>
    <header className={styles.intro}><p>{zh ? "空间展示" : "Spatial Showcase"}</p><h1>{zh ? "以空间方式浏览可购买的产品界面。" : "Browse purchasable product interfaces in space."}</h1><span>{zh ? "拖拽浏览，或使用左侧产品导航聚焦。" : "Drag to explore, or use the product rail to focus a module."}</span></header>
    <section className={styles.stage} aria-label={zh ? "产品空间展示" : "Product spatial showcase"}>
      <aside className={styles.rail}><p>{zh ? "产品模块" : "Product modules"}</p>{spatialProducts.map((item) => <button aria-pressed={selected === item.slug} className={selected === item.slug ? styles.active : ""} key={item.slug} onClick={() => setSelected(item.slug)} type="button"><span>{item.category[locale]}</span>{item.name[locale]}</button>)}<button className={styles.clear} onClick={() => setSelected(null)} type="button">{zh ? "清除焦点" : "Clear focus"}</button></aside>
      <div className={styles.canvasArea}>
        {fallback ? <FallbackGallery locale={locale} onSelect={setSelected} selected={selected} /> : <SpatialScene onSelect={setSelected} selected={selected} />}
        <div className={styles.hint}><Rotate3D aria-hidden="true" size={15} />{fallback ? (zh ? "当前设备使用二维展示" : "This device is using the 2D view") : (zh ? "拖拽以轻微环绕浏览" : "Drag for a restrained orbit view")}</div>
      </div>
      <aside className={styles.detail}><p>{product.category[locale]}</p><h2>{product.name[locale]}</h2><strong>${product.price}</strong><span>{product.summary[locale]}</span><ProductPreviewFragment compact locale={locale} slug={product.slug} /><div><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看产品" : "View product"}</Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={15} />{zh ? "加入购物车" : "Add to cart"}</button></div></aside>
    </section>
  </main>;
}

function FallbackGallery({ locale, onSelect, selected }: { locale: Locale; onSelect: (slug: ProductSlug) => void; selected: ProductSlug | null }) {
  return <div className={styles.fallback}>{spatialProducts.map((product) => <button className={selected === product.slug ? styles.fallbackActive : ""} key={product.slug} onClick={() => onSelect(product.slug)} style={{ "--accent": product.accent } as React.CSSProperties} type="button"><span>{product.category[locale]}</span><strong>{product.name[locale]}</strong><i /><i /><i /></button>)}</div>;
}
