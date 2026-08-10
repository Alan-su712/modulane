"use client";

import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";

import { getCopy } from "../lib/i18n/copy";
import type { Locale } from "../lib/i18n/locales";
import { localePath } from "../lib/i18n/routes";
import type { Product } from "../lib/catalog/types";
import { useCart } from "../features/cart/CartProvider";
import { PreviewPanel } from "../features/live-preview/PreviewPanel";
import styles from "./ProductDetail.module.css";
import { SiteShell } from "./SiteShell";

export function ProductDetail({ locale, product, related }: { locale: Locale; product: Product; related: Product[] }) {
  return <SiteShell locale={locale} pathname={`/products/${product.slug}`}><ProductDetailContent locale={locale} product={product} related={related} /></SiteShell>;
}

function ProductDetailContent({ locale, product, related }: { locale: Locale; product: Product; related: Product[] }) {
  const { add, notice } = useCart();
  const text = getCopy(locale);

  return <main className={styles.main}>
    <header className={styles.header}><Link href={localePath(locale)}><ArrowLeft aria-hidden="true" size={16} />Modulane</Link><span>{product.category[locale]}</span></header>
    <section className={styles.intro}><div><p>{product.category[locale]}</p><h1>{product.name[locale]}</h1><p className={styles.summary}>{product.summary[locale]}</p><div className={styles.buy}><strong>${product.price}</strong><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={16} />{text.addToCart}</button></div>{notice && <p className={styles.notice}>{text.included}</p>}</div><div className={styles.preview}><PreviewPanel locale={locale} slug={product.slug} /></div></section>
    <section className={styles.info}><div><p>{text.files}</p><ul>{product.included[locale].map((item) => <li key={item}>{item}</li>)}</ul></div><div><p>{text.technical}</p><ul>{product.technologies.map((item) => <li key={item}>{item}</li>)}</ul></div><div><p>{text.commercialLicense}</p><span>{locale === "en" ? "Use this product for one commercial project." : "此产品可用于一个商业项目。"}</span></div></section>
    <section className={styles.related}><h2>{text.related}</h2><div>{related.map((item) => <Link href={localePath(locale, `/products/${item.slug}`)} key={item.slug}><span>{item.category[locale]}</span><strong>{item.name[locale]}</strong><em>${item.price}</em></Link>)}</div></section>
  </main>;
}
