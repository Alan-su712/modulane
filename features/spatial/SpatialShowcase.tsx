"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus, Rotate3D, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { getMotionPreset } from "../../lib/motion/presets";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import { getSpatialFallback, spatialOverview, spatialProducts, type SpatialFocusProfile } from "./spatial-products";
import styles from "./SpatialShowcase.module.css";

const SpatialScene = dynamic(() => import("./SpatialScene").then((module) => module.SpatialScene), { loading: () => <SceneBackdrop />, ssr: false });

function detectWebgl() {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
}

export function SpatialShowcase({ locale }: { locale: Locale }) {
  const [fallback, setFallback] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<ProductSlug | null>(null);
  const [focusRevision, setFocusRevision] = useState(0);
  const [orbitRevision, setOrbitRevision] = useState(0);
  const [cameraState, setCameraState] = useState<{ product: ProductSlug | "overview"; target: SpatialFocusProfile["target"] }>({ product: "overview", target: spatialOverview.target });
  const reduceMotion = useReducedMotion();
  const { add } = useCart();
  const zh = locale === "zh";
  const product = spatialProducts.find((item) => item.slug === selected);

  const focusProduct = useCallback((slug: ProductSlug | null) => {
    setSelected(slug);
    setFocusRevision((revision) => revision + 1);
  }, []);
  const reportCameraState = useCallback((product: ProductSlug | "overview", target: SpatialFocusProfile["target"]) => setCameraState({ product, target }), []);

  useEffect(() => {
    const update = () => setFallback(getSpatialFallback({ webgl: detectWebgl(), hardwareConcurrency: navigator.hardwareConcurrency ?? 4, viewportWidth: window.innerWidth }));
    const frame = window.requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("resize", update); };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") focusProduct(null); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusProduct]);

  return <main className={styles.main}>
    <header className={styles.intro}><p>{zh ? "空间展示" : "Spatial Showcase"}</p><h1>{zh ? "在动态模块展廊中检视产品界面。" : "Inspect product interfaces in a kinetic modular gallery."}</h1><span>{zh ? "拖拽浏览有序弧形展廊，或从产品导航精准聚焦。" : "Drag through the ordered arc, or use the product rail for a deterministic focus."}</span></header>
    <section aria-label={zh ? "产品空间展示" : "Product spatial showcase"} className={styles.stage} data-camera-product={cameraState.product} data-camera-target={cameraState.target.join(":")} data-focus-revision={focusRevision} data-focused-product={selected ?? "overview"} data-orbit-revision={orbitRevision}>
      <aside className={styles.rail}><p>{zh ? "产品模块" : "Product modules"}</p>{spatialProducts.map((item) => <button aria-pressed={selected === item.slug} className={selected === item.slug ? styles.active : ""} key={item.slug} onClick={() => focusProduct(item.slug)} type="button"><span>{item.category[locale]}</span>{item.name[locale]}</button>)}<button className={styles.clear} onClick={() => focusProduct(null)} type="button">{zh ? "返回总览" : "Return to overview"}</button></aside>
      <div className={styles.canvasArea}>
        {fallback === null ? <SceneBackdrop /> : fallback ? <FallbackGallery locale={locale} onFocus={focusProduct} selected={selected} /> : <SpatialScene focusRevision={focusRevision} onCameraState={reportCameraState} onFocus={focusProduct} onOrbit={() => setOrbitRevision((revision) => revision + 1)} reduceMotion={Boolean(reduceMotion)} selected={selected} />}
        <div className={styles.hint}><Rotate3D aria-hidden="true" size={15} />{fallback ? (zh ? "当前设备使用轻量二维展廊" : "Lightweight guided gallery on this device") : (zh ? "拖拽旋转 · 点击聚焦 · ESC 返回" : "Drag to orbit · Click to focus · ESC to return")}</div>
      </div>
      <aside aria-label={zh ? "空间检视信息" : "Spatial inspect information"} className={styles.detail}>
        <AnimatePresence initial={false} mode="popLayout">
          {product ? <motion.div animate={{ opacity: 1, x: 0 }} className={styles.detailContent} exit={{ opacity: 0, x: -10 }} initial={reduceMotion ? false : { opacity: 0, x: 14 }} key={product.slug} transition={getMotionPreset("panel", reduceMotion)}>
            <div className={styles.detailTop}><p>{product.category[locale]}</p><button aria-label={zh ? "清除焦点" : "Clear focus"} onClick={() => focusProduct(null)} type="button"><X aria-hidden="true" size={15} /></button></div><h2>{product.name[locale]}</h2><strong>${product.price}</strong><span>{product.summary[locale]}</span><div className={styles.detailPreview}><ProductPreviewFragment compact locale={locale} slug={product.slug} /></div><div className={styles.detailActions}><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看产品" : "View product"}</Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={15} />{zh ? "加入购物车" : "Add to cart"}</button></div>
          </motion.div> : <motion.div animate={{ opacity: 1 }} className={styles.overview} exit={{ opacity: 0 }} initial={reduceMotion ? false : { opacity: 0 }} key="overview" transition={getMotionPreset("panel", reduceMotion)}><Rotate3D aria-hidden="true" size={22} /><p>{zh ? "展廊总览" : "Gallery overview"}</p><h2>{zh ? "六个模块保持在同一空间关系中。" : "Six modules, held in one continuous spatial system."}</h2><span>{zh ? "选择任一产品，镜头将吸附到预设视觉中心；再次选择同一产品也会重新对焦。" : "Choose a product to pull the camera to its visual centre. Re-selecting the same product refocuses it."}</span></motion.div>}
        </AnimatePresence>
      </aside>
    </section>
  </main>;
}

function SceneBackdrop() {
  return <div aria-hidden="true" className={styles.sceneBackdrop}><i /><i /><i /></div>;
}

function FallbackGallery({ locale, onFocus, selected }: { locale: Locale; onFocus: (slug: ProductSlug) => void; selected: ProductSlug | null }) {
  return <div className={styles.fallback}>{spatialProducts.map((product) => <button aria-pressed={selected === product.slug} className={selected === product.slug ? styles.fallbackActive : ""} key={product.slug} onClick={() => onFocus(product.slug)} style={{ "--accent": product.accent } as React.CSSProperties} type="button"><span>{product.category[locale]}</span><strong>{product.name[locale]}</strong><div><i /><i /><i /></div></button>)}</div>;
}
