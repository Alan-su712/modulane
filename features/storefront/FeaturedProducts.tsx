"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getProduct } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./FeaturedProducts.module.css";

// 首页专用：1 大 + 2 小，真实界面为主视觉，产品信息作为 editorial caption
const primary: ProductSlug = "metric-dashboard";
const secondary: ProductSlug[] = ["ai-startup-kit", "admin-workspace"];

export function FeaturedProducts({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const primaryProduct = getProduct(primary);
  if (!primaryProduct) return null;

  return <section className={styles.section}>
    <header className={styles.heading}>
      <div><p>{zh ? "精选产品" : "Featured products"}</p><h2>{zh ? "从真实工作流开始。" : "Start from real workflows."}</h2></div>
      <Link href={localePath(locale, "/products")}>{zh ? "查看全部产品" : "View all products"}<ArrowRight aria-hidden="true" size={15} /></Link>
    </header>
    <div className={styles.layout}>
      <article className={styles.large}>
        <div className={styles.previewLarge}><ProductPreviewFragment locale={locale} slug={primaryProduct.slug} /></div>
        <div className={styles.captionLarge}>
          <span>{primaryProduct.category[locale]}</span>
          <h3>{primaryProduct.name[locale]}</h3>
          <p>{primaryProduct.summary[locale]}</p>
          <div className={styles.meta}><strong>${primaryProduct.price}</strong><Link href={localePath(locale, `/products/${primaryProduct.slug}`)}>{zh ? "探索" : "Explore"}<ArrowRight aria-hidden="true" size={14} /></Link></div>
        </div>
      </article>
      <div className={styles.secondaryCol}>
        {secondary.flatMap((slug) => {
          const product = getProduct(slug);
          if (!product) return [];
          return <article className={styles.small} key={slug}>
            <div className={styles.previewSmall}><ProductPreviewFragment compact locale={locale} slug={product.slug} /></div>
            <div className={styles.captionSmall}>
              <span>{product.category[locale]}</span>
              <h3>{product.name[locale]}</h3>
              <p>{product.summary[locale]}</p>
              <div className={styles.meta}><strong>${product.price}</strong><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "探索" : "Explore"}<ArrowRight aria-hidden="true" size={14} /></Link></div>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
