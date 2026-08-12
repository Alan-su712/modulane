"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./PreviewLab.module.css";

const singleProducts = products.filter((item) => item.kind === "single");

export function PreviewLab({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState(singleProducts[1].slug);
  const { add } = useCart();
  const product = singleProducts.find((item) => item.slug === selected) ?? singleProducts[0];
  const zh = locale === "zh";

  return <main className={styles.main}>
    <header className={styles.header}><p className={styles.eyebrow}>{zh ? "空间画廊" : "Spatial Gallery"}</p><h1>{zh ? "把每个产品界面当作一个可读的工作平面。" : "Read each product interface as a focused working plane."}</h1><span>{zh ? "选择一个产品，查看真实的界面片段、层级和使用入口。" : "Select a product to inspect its real interface fragment, hierarchy, and entry point."}</span></header>

    <div className={styles.gallery} aria-label={zh ? "产品空间画廊" : "Product spatial gallery"}>
      <nav className={styles.rail} aria-label={zh ? "选择产品" : "Select a product"}>
        <div className={styles.railHeader}><span>{zh ? "产品" : "Products"}</span><small>{singleProducts.length.toString().padStart(2, "0")}</small></div>
        {singleProducts.map((item, index) => <button aria-pressed={selected === item.slug} className={selected === item.slug ? styles.active : ""} key={item.slug} onClick={() => setSelected(item.slug)} type="button"><span>{String(index + 1).padStart(2, "0")} · {item.category[locale]}</span><strong>{item.name[locale]}</strong></button>)}
      </nav>

      <section className={styles.stage} aria-live="polite">
        <div aria-hidden="true" className={`${styles.depthPlane} ${styles.depthBack}`} />
        <div aria-hidden="true" className={`${styles.depthPlane} ${styles.depthFront}`} />
        <div className={styles.focusPlane}>
          <header className={styles.focusHeader}><div><p className={styles.eyebrow}>{product.category[locale]}</p><h2>{product.name[locale]}</h2></div><strong>${product.price}</strong></header>
          <div className={styles.previewFrame}><ProductPreviewFragment locale={locale} slug={product.slug} /></div>
          <footer className={styles.focusFooter}><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "查看完整详情" : "View full details"}<ArrowUpRight aria-hidden="true" size={14} /></Link><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={14} />{zh ? "加入购物车" : "Add to cart"}</button></footer>
        </div>
      </section>

      <aside className={styles.info}><p className={styles.eyebrow}>{zh ? "当前焦点" : "Focused surface"}</p><h2>{zh ? "包含的界面" : "Included surfaces"}</h2><ul>{product.included[locale].map((item) => <li key={item}>{item}</li>)}</ul><div className={styles.tech}><span>{zh ? "格式" : "Format"}</span>{product.technologies.map((item) => <strong key={item}>{item}</strong>)}</div></aside>
    </div>
  </main>;
}
