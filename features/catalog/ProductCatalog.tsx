"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useState } from "react";

import { CustomSelect, type CustomSelectOption } from "../../components/ui/CustomSelect";
import type { CatalogCategory, CatalogSort } from "../../lib/catalog/categories";
import { getFeaturedProduct, getSortedProducts } from "../../lib/catalog/categories";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { CatalogTiles } from "./CatalogTiles";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import { useCart } from "../cart/CartProvider";
import styles from "./ProductCatalog.module.css";

export function ProductCatalog({ locale, initialCategory = "all", title, intro }: { locale: Locale; initialCategory?: CatalogCategory; title: string; intro: string }) {
  const [category, setCategory] = useState<CatalogCategory>(initialCategory);
  const [sort, setSort] = useState<CatalogSort>("featured");
  const zh = locale === "zh";
  const plan = getFeaturedProduct();
  const { add } = useCart();
  const sortOptions: CustomSelectOption<CatalogSort>[] = [
    { value: "featured", label: zh ? "精选" : "Featured" },
    { value: "price-low", label: zh ? "价格从低到高" : "Price: low to high" },
    { value: "price-high", label: zh ? "价格从高到低" : "Price: high to low" },
  ];

  return <main className={styles.main}>
    <header><p>{zh ? "产品目录" : "Product catalog"}</p><h1>{title}</h1><span>{intro}</span></header>
    {initialCategory === "all" && <article aria-label={zh ? "推荐" : "Recommended"} className={styles.featured}>
      <div><p>{zh ? "推荐" : "Recommended"}</p><h2>{plan.name[locale]}</h2><span>{plan.summary[locale]}</span><div className={styles.featuredMeta}><strong>${plan.price}</strong><span>{zh ? "6 个产品" : "6 products"}</span><span>{zh ? "商业授权" : "Commercial license"}</span></div><div className={styles.featuredActions}><Link href={localePath(locale, "/products/all-access")}>{zh ? "查看计划通" : "Explore Modulane Pass"}<ArrowRight aria-hidden="true" size={14} /></Link><button onClick={() => add(plan.slug)} type="button"><Plus aria-hidden="true" size={14} />{zh ? "加入购物车" : "Add to cart"}</button></div></div>
      <ProductPreviewFragment compact locale={locale} slug={plan.slug} />
    </article>}
    <div className={styles.controls}>
      {initialCategory === "all" && <div aria-label={zh ? "产品分类" : "Product category"} role="group">
        {(["all", "templates", "ui-kits"] as const).map((item) => <button className={category === item ? styles.active : ""} key={item} onClick={() => setCategory(item)} type="button">{item === "all" ? (zh ? "全部" : "All") : item === "templates" ? (zh ? "网站模板" : "Website templates") : (zh ? "UI 套件" : "UI kits")}</button>)}
      </div>}
      <CustomSelect label={zh ? "排序" : "Sort"} onChange={setSort} options={sortOptions} value={sort} />
    </div>
    <CatalogTiles locale={locale} products={getSortedProducts(sort, category)} />
  </main>;
}
