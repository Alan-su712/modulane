"use client";

import { useState } from "react";

import { CustomSelect, type CustomSelectOption } from "../../components/ui/CustomSelect";
import type { CatalogCategory, CatalogSort } from "../../lib/catalog/categories";
import { getSortedProducts } from "../../lib/catalog/categories";
import type { Locale } from "../../lib/i18n/locales";
import { CatalogTiles } from "./CatalogTiles";
import styles from "./ProductCatalog.module.css";

export function ProductCatalog({ locale, initialCategory = "all", title, intro }: { locale: Locale; initialCategory?: CatalogCategory; title: string; intro: string }) {
  const [category, setCategory] = useState<CatalogCategory>(initialCategory);
  const [sort, setSort] = useState<CatalogSort>("featured");
  const zh = locale === "zh";
  const sortOptions: CustomSelectOption<CatalogSort>[] = [
    { value: "featured", label: zh ? "精选" : "Featured" },
    { value: "price-low", label: zh ? "价格从低到高" : "Price: low to high" },
    { value: "price-high", label: zh ? "价格从高到低" : "Price: high to low" },
  ];

  return <main className={styles.main}>
    <header><p>{zh ? "产品目录" : "Product catalog"}</p><h1>{title}</h1><span>{intro}</span></header>
    <div className={styles.controls}>
      <div aria-label={zh ? "产品分类" : "Product category"} role="group">
        {(["all", "templates", "ui-kits"] as const).map((item) => <button className={category === item ? styles.active : ""} key={item} onClick={() => setCategory(item)} type="button">{item === "all" ? (zh ? "全部" : "All") : item === "templates" ? (zh ? "网站模板" : "Website templates") : (zh ? "UI 套件" : "UI kits")}</button>)}
      </div>
      <CustomSelect label={zh ? "排序" : "Sort"} onChange={setSort} options={sortOptions} value={sort} />
    </div>
    <CatalogTiles locale={locale} products={getSortedProducts(sort, category)} />
  </main>;
}
