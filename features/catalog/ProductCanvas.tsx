"use client";

import Link from "next/link";
import { ArrowRight, Eye, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { products } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import { getCopy } from "../../lib/i18n/copy";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import { PreviewPanel } from "../live-preview/PreviewPanel";
import styles from "./ProductCanvas.module.css";

const featuredPreviewSlugs: ProductSlug[] = ["metric-dashboard", "ai-startup-kit", "admin-workspace"];

export function ProductCanvas({ locale }: { locale: Locale }) {
  const [preview, setPreview] = useState<ProductSlug | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { add, notice, clearNotice } = useCart();
  const text = getCopy(locale);

  const openPreview = (slug: ProductSlug, button: HTMLButtonElement) => {
    triggerRef.current = button;
    clearNotice();
    setPreview(slug);
  };

  const closePreview = useCallback(() => {
    setPreview(null);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!preview) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePreview();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closePreview, preview]);

  return (
    <main className={styles.main} id="catalog">
      <section aria-labelledby="canvas-title" className={styles.canvas}>
        <div className={styles.gridNumbers} aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <span key={index}>{index + 1}</span>)}</div>
        <div className={styles.hero}>
          <p className={styles.index}>Modulane / 01</p>
          <h1 id="canvas-title">{locale === "en" ? <>Start with a system,<br />not a blank screen.</> : <>从系统开始，<br />而不是从空白开始。</>}</h1>
          <p>{locale === "en" ? "Production-minded templates and UI kits for teams shipping modern SaaS products." : "为正在打造现代 SaaS 产品的团队提供可直接起步的网站模板与 UI 套件。"}</p>
          <a href="#products">{text.catalog} <ArrowRight aria-hidden="true" size={16} /></a>
        </div>
        <div className={styles.productGrid} id="products">
          {products.map((product, index) => (
            <article className={`${styles.product} ${styles[`product${index + 1}`] ?? ""}`} data-testid={`product-module-${product.slug}`} key={product.slug}>
              <p>{product.category[locale]}</p>
              <h2>{product.name[locale]}</h2>
              <span>{product.summary[locale]}</span>
              {featuredPreviewSlugs.includes(product.slug) && <ProductPreviewFragment compact locale={locale} slug={product.slug} />}
              <strong>${product.price}</strong>
              <div className={styles.actions}>
                <button onClick={(event) => openPreview(product.slug, event.currentTarget)} type="button"><Eye aria-hidden="true" size={15} />{text.livePreview}</button>
                <button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={15} />{text.addToCart}</button>
              </div>
              <Link href={localePath(locale, `/products/${product.slug}`)}>{text.viewProduct} <ArrowRight aria-hidden="true" size={14} /></Link>
            </article>
          ))}
        </div>
        {notice === "included-in-all-access" && <p className={styles.notice} role="status">{text.included}</p>}
      </section>
      {preview && <section aria-label={text.previewTitle} className={styles.preview} id="preview"><div className={styles.previewHeading}><p>{text.previewTitle} / {products.find((product) => product.slug === preview)?.name[locale]}</p><button onClick={closePreview} type="button"><X aria-hidden="true" size={16} />{text.closePreview}</button></div><PreviewPanel locale={locale} slug={preview} /></section>}
    </main>
  );
}
