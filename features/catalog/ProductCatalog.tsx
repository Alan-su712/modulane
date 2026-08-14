"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useState } from "react";

import { getFeaturedProduct, getSortedProducts, type CatalogCategory, type CatalogSort } from "../../lib/catalog/categories";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { useCart } from "../cart/CartProvider";
import { CatalogShowcase } from "../showcase/CatalogShowcase";
import { showcaseIdentities, type ShowcaseSlug } from "../showcase/showcase-identities";
import { SystemMap } from "./SystemMap";
import styles from "./ProductCatalog.module.css";

export function ProductCatalog({ locale, initialCategory = "all", title, intro }: { locale: Locale; initialCategory?: CatalogCategory; title: string; intro: string }) {
  const [category, setCategory] = useState<CatalogCategory>(initialCategory);
  const [sort, setSort] = useState<CatalogSort>("featured");
  const zh = locale === "zh";
  const plan = getFeaturedProduct();
  const productList = getSortedProducts(sort, category);
  const { add } = useCart();

  return <main className={styles.main}>
    <header className={styles.pageHeader}><p className={styles.eyebrow}>{zh ? "\u4ea7\u54c1\u76ee\u5f55" : "Product catalog"}</p><h1>{title}</h1><span className={styles.intro}>{intro}</span>{initialCategory === "all" && <Link className={styles.advisorLink} href={localePath(locale, "/ai-advisor")}>{zh ? "不确定哪套产品适合？咨询 AI 产品顾问" : "Not sure what fits? Ask AI Product Advisor"}<ArrowRight aria-hidden="true" size={14} /></Link>}</header>

    {initialCategory === "all" && <section className={styles.featured} aria-label={zh ? "\u63a8\u8350" : "Recommended"}>
      <div className={styles.featuredCopy}>
        <p className={styles.eyebrow}>{zh ? "\u5b8c\u6574\u7cfb\u7edf" : "The complete system"}</p>
        <h2>{plan.name[locale]}</h2>
        <p className={styles.featuredSummary}>{plan.summary[locale]}</p>
        <div className={styles.featuredMeta}><strong>${plan.price}</strong><span>{zh ? "6 \u4e2a\u4ea7\u54c1" : "6 products"}</span><span>{zh ? "\u5546\u4e1a\u6388\u6743" : "Commercial license"}</span></div>
        <div className={styles.featuredActions}>
          <Link href={localePath(locale, "/products/all-access")}>{zh ? "\u67e5\u770b\u8ba1\u5212\u901a" : "Explore Modulane All-Access Bundle"}<ArrowRight aria-hidden="true" size={15} /></Link>
          <button onClick={() => add(plan.slug)} type="button"><Plus aria-hidden="true" size={15} />{zh ? "\u52a0\u5165\u8d2d\u7269\u8f66" : "Add to cart"}</button>
        </div>
      </div>
      <div className={styles.featuredPreview}><SystemMap compact locale={locale} /></div>
    </section>}

    <div className={styles.controls}>
      {initialCategory === "all" && <div className={styles.categoryTabs} aria-label={zh ? "\u4ea7\u54c1\u5206\u7c7b" : "Product category"} role="group">
        {["all", "templates", "ui-kits"].map((item) => <button className={category === item ? styles.active : ""} key={item} onClick={() => setCategory(item as CatalogCategory)} type="button">{item === "all" ? (zh ? "\u5168\u90e8" : "All") : item === "templates" ? (zh ? "\u7f51\u7ad9\u6a21\u677f" : "Website templates") : (zh ? "UI \u5957\u4ef6" : "UI kits")}</button>)}
      </div>}
      <div className={styles.sortTabs} aria-label={zh ? "\u6392\u5e8f" : "Sort"} role="group">
        {([["featured", zh ? "\u7cbe\u9009" : "Featured"], ["price-low", zh ? "\u4ef7\u683c\u4ece\u4f4e\u5230\u9ad8" : "Price: low to high"], ["price-high", zh ? "\u4ef7\u683c\u4ece\u9ad8\u5230\u4f4e" : "Price: high to low"]] as const).map(([value, label]) => <button className={sort === value ? styles.active : ""} key={value} onClick={() => setSort(value)} type="button">{label}</button>)}
      </div>
    </div>

    <section className={styles.catalog} aria-label={zh ? "\u4ea7\u54c1" : "Products"}>
      {productList.map((product, index) => {
        const scene = showcaseIdentities[product.slug as ShowcaseSlug].catalogScene;
        const archetype = scene === "website" || scene === "settlement" ? "editorial" : scene === "cockpit" || scene === "operations" ? "dashboard" : "workflow";
        const copy = <div className={styles.rowCopy}><p className={styles.rowCategory}>{product.category[locale]}</p><h2>{product.name[locale]}</h2><p className={styles.rowSummary}>{product.summary[locale]}</p><div className={styles.rowMeta}><strong>${product.price}</strong><span>{index + 1} / {productList.length}</span></div><div className={styles.rowActions}><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "\u67e5\u770b\u4ea7\u54c1" : "View product"}<ArrowRight aria-hidden="true" size={14} /></Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={14} />{zh ? "\u52a0\u5165\u8d2d\u7269\u8f66" : "Add to cart"}</button></div></div>;
        const preview = <div className={styles.rowPreview}><CatalogShowcase locale={locale} slug={product.slug as ShowcaseSlug} /></div>;
        return <article className={`${styles.row} ${styles[archetype]}`} data-catalog-archetype={archetype} data-product-identity={product.slug} key={product.slug}>
          {archetype === "dashboard" ? <><div className={styles.dashboardCopy}>{copy}</div><div className={styles.dashboardPreview}>{preview}</div></> : archetype === "workflow" ? <><div className={styles.workflowPreview}>{preview}</div><div className={styles.workflowCopy}>{copy}</div></> : <><div className={styles.editorialPreview}>{preview}</div><div className={styles.editorialCopy}>{copy}</div></>}
        </article>;
      })}
    </section>
  </main>;
}
