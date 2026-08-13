"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Plus } from "lucide-react";

import { getCopy } from "../lib/i18n/copy";
import type { Locale } from "../lib/i18n/locales";
import { localePath } from "../lib/i18n/routes";
import type { Product } from "../lib/catalog/types";
import { useCart } from "../features/cart/CartProvider";
import { DetailShowcase } from "../features/showcase/DetailShowcase";
import { DetailNarrative } from "../features/showcase/DetailNarrative";
import type { ShowcaseSlug } from "../features/showcase/showcase-identities";
import styles from "./ProductDetail.module.css";
import { SiteShell } from "./SiteShell";

export function ProductDetail({ locale, product, related }: { locale: Locale; product: Product; related: Product[] }) {
  return <SiteShell locale={locale} pathname={`/products/${product.slug}`}><ProductDetailContent locale={locale} product={product} related={related} /></SiteShell>;
}

function ProductDetailContent({ locale, product, related }: { locale: Locale; product: Product; related: Product[] }) {
  const { add, notice } = useCart();
  const text = getCopy(locale);
  const zh = locale === "zh";

  return <main className={styles.main}>
    <header className={styles.header}><Link href={localePath(locale, "/products")}><ArrowLeft aria-hidden="true" size={16} />{zh ? "全部产品" : "All products"}</Link><span>{product.category[locale]}</span></header>

    {/* Hero */}
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{product.category[locale]}</p>
        <h1>{product.name[locale]}</h1>
        <p className={styles.summary}>{product.summary[locale]}</p>
        <div className={styles.buyRow}><strong>${product.price}</strong><button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={16} />{text.addToCart}</button></div>
        {notice && <p className={styles.notice}>{text.included}</p>}
      </div>
      <div className={styles.preview} data-testid="live-preview-surface" data-product-slug={product.slug}><DetailShowcase locale={locale} slug={product.slug as ShowcaseSlug} /></div>
    </section>

    <DetailNarrative locale={locale} slug={product.slug as ShowcaseSlug} />

    {/* Overview */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "产品概览" : "Overview"}</p><h2>{zh ? "从清晰的产品界面开始" : "Start with a clear product interface"}</h2></div>
      <p className={styles.licenseText}>{product.summary[locale]}</p>
    </section>

    {/* What is included */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{text.included}</p><h2>{zh ? "包含什么" : "What is included"}</h2></div>
      <ul className={styles.included}>{product.included[locale].map((item) => <li key={item}><Check aria-hidden="true" size={15} />{item}</li>)}</ul>
    </section>

    {/* Key workflows */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "工作流" : "Key workflows"}</p><h2>{zh ? "从包含的界面开始构建" : "Build from the included interface surfaces"}</h2></div>
      <div className={styles.facts}>{product.included[locale].map((item) => <div className={styles.fact} key={item}><strong>✓</strong><span>{item}</span></div>)}</div>
    </section>

    {/* Compatibility & technical */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{text.technical}</p><h2>{zh ? "兼容性与格式" : "Compatibility & format"}</h2></div>
      <div className={styles.tech}>{product.technologies.map((item) => <span key={item}>{item}</span>)}</div>
    </section>

    {/* License */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{text.commercialLicense}</p><h2>{zh ? "商业授权" : "Commercial license"}</h2></div>
      <p className={styles.licenseText}>{locale === "en" ? "Use this product for one commercial project. Modify and customize freely; no attribution required." : "此产品可用于一个商业项目。可自由修改与定制,无需署名。"}</p>
    </section>

    {/* Purchase CTA */}
    <section className={styles.purchase}>
      <div><p className={styles.eyebrow}>{zh ? "立即开始" : "Get started"}</p><h2>{product.name[locale]}</h2><span>${product.price}</span></div>
      <button onClick={() => add(product.slug)} type="button"><Plus aria-hidden="true" size={16} />{text.addToCart}</button>
    </section>

    {/* Related */}
    <section className={styles.related}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{text.related}</p><h2>{zh ? "相关构建模块" : "Related building blocks"}</h2></div>
      <div className={styles.relatedGrid}>{related.map((item) => <Link href={localePath(locale, `/products/${item.slug}`)} key={item.slug}><span>{item.category[locale]}</span><strong>{item.name[locale]}</strong><em>${item.price}</em><ArrowRight aria-hidden="true" size={14} /></Link>)}</div>
    </section>
  </main>;
}
