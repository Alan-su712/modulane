"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useState } from "react";

import { getFeaturedProduct, getSortedProducts, type CatalogCategory, type CatalogSort } from "../../lib/catalog/categories";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { CatalogShowcase } from "../showcase/CatalogShowcase";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import type { ShowcaseSlug } from "../showcase/showcase-identities";
import { useCart } from "../cart/CartProvider";
import styles from "./ProductCatalog.module.css";

// Editorial catalog: 1 large featured surface + mixed-size rows, real UI as visual material.
const primarySlug = "metric-dashboard";
const secondarySlugs = ["ai-startup-kit", "admin-workspace", "saas-launch-kit"] as const;

export function ProductCatalog({ locale, initialCategory = "all", title, intro }: { locale: Locale; initialCategory?: CatalogCategory; title: string; intro: string }) {
  const [category, setCategory] = useState<CatalogCategory>(initialCategory);
  const [sort, setSort] = useState<CatalogSort>("featured");
  const zh = locale === "zh";
  const plan = getFeaturedProduct();
  const productList = getSortedProducts(sort, category);
  const { add } = useCart();

  return <main className={styles.main}>
    <header className={styles.pageHeader}><p className={styles.eyebrow}>{zh ? "产品目录" : "Product catalog"}</p><h1>{title}</h1><span className={styles.intro}>{intro}</span></header>

    {/* Featured editorial surface: All-Access Bundle as anchor */}
    {initialCategory === "all" && <section className={styles.featured} aria-label={zh ? "推荐" : "Recommended"}>
      <div className={styles.featuredCopy}>
        <p className={styles.eyebrow}>{zh ? "完整系统" : "The complete system"}</p>
        <h2>{plan.name[locale]}</h2>
        <p className={styles.featuredSummary}>{plan.summary[locale]}</p>
        <div className={styles.featuredMeta}><strong>${plan.price}</strong><span>{zh ? "6 个产品" : "6 products"}</span><span>{zh ? "商业授权" : "Commercial license"}</span></div>
        <div className={styles.featuredActions}>
          <Link href={localePath(locale, "/products/all-access")}>{zh ? "查看计划通" : "Explore Modulane All-Access Bundle"}<ArrowRight aria-hidden="true" size={15} /></Link>
          <button onClick={() => add(plan.slug)} type="button"><Plus aria-hidden="true" size={15} />{zh ? "加入购物车" : "Add to cart"}</button>
        </div>
      </div>
      <div className={styles.featuredPreview}><ProductPreviewFragment locale={locale} slug={plan.slug} /></div>
    </section>}

    {/* Controls */}
    <div className={styles.controls}>
      {initialCategory === "all" && <div className={styles.categoryTabs} aria-label={zh ? "产品分类" : "Product category"} role="group">
        {(["all", "templates", "ui-kits"] as const).map((item) => <button className={category === item ? styles.active : ""} key={item} onClick={() => setCategory(item)} type="button">{item === "all" ? (zh ? "全部" : "All") : item === "templates" ? (zh ? "网站模板" : "Website templates") : (zh ? "UI 套件" : "UI kits")}</button>)}
      </div>}
      <div className={styles.sortTabs} aria-label={zh ? "排序" : "Sort"} role="group">
        {([["featured", zh ? "精选" : "Featured"], ["price-low", zh ? "价格从低到高" : "Price: low to high"], ["price-high", zh ? "价格从高到低" : "Price: high to low"]] as const).map(([value, label]) => <button className={sort === value ? styles.active : ""} key={value} onClick={() => setSort(value)} type="button">{label}</button>)}
      </div>
    </div>

    {/* Editorial product rows */}
    <section className={styles.catalog} aria-label={zh ? "产品" : "Products"}>
      {productList.map((product, index) => {
        const large = product.slug === primarySlug;
        const secondary = secondarySlugs.includes(product.slug as (typeof secondarySlugs)[number]);
        return <article className={`${styles.row} ${large ? styles.large : secondary ? styles.secondary : ""}`} key={product.slug}>
          <div className={styles.rowPreview}>{product.kind === "single" && <CatalogShowcase locale={locale} slug={product.slug as ShowcaseSlug} />}</div>
          <div className={styles.rowCopy}>
            <p className={styles.rowCategory}>{product.category[locale]}</p>
            <h2>{product.name[locale]}</h2>
            <p className={styles.rowSummary}>{product.summary[locale]}</p>
            <div className={styles.rowMeta}><strong>${product.price}</strong><span>{index + 1} / {productList.length}</span></div>
            <div className={styles.rowActions}>
              <Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看产品" : "View product"}<ArrowRight aria-hidden="true" size={14} /></Link>
              <button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={14} />{zh ? "加入购物车" : "Add to cart"}</button>
            </div>
          </div>
        </article>;
      })}
    </section>
  </main>;
}
