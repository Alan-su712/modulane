"use client";

import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { useCart } from "../cart/CartProvider";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./AllAccessPage.module.css";

export function AllAccessPage({ locale }: { locale: Locale }) {
  const { add } = useCart();
  const bundle = products.find((item) => item.slug === "all-access-bundle")!;
  const singles = products.filter((item) => item.kind === "single");
  const total = singles.reduce((sum, item) => sum + item.price, 0);
  const zh = locale === "zh";

  return <main className={styles.main}>
    {/* Hero */}
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{zh ? "完整系统" : "The complete system"}</p>
        <h1>{bundle.name[locale]}</h1>
        <p className={styles.heroSummary}>{zh ? "一次获得全部六个产品。一份商业授权,包含后续更新。" : "Every Modulane product in one place. One commercial license, future updates included."}</p>
        <div className={styles.heroPrice}><strong>${bundle.price}</strong><span>{zh ? "一次付费" : "one-time payment"}</span></div>
        <button onClick={() => add(bundle.slug)} type="button"><Plus aria-hidden="true" size={16} />{zh ? "加入购物车" : "Add to cart"}</button>
      </div>
      <div className={styles.heroPreview}><ProductPreviewFragment locale={locale} slug={bundle.slug} /></div>
    </section>

    {/* Value comparison: buy one vs get all six */}
    <section className={styles.compare}>
      <div className={styles.compareItem}>
        <p className={styles.eyebrow}>{zh ? "单独购买" : "Buying individually"}</p>
        <strong>${total}</strong>
        <span>{zh ? "六个单独许可,分散购买" : "six separate licenses, bought piecemeal"}</span>
      </div>
      <div className={`${styles.compareItem} ${styles.compareActive}`}>
        <p className={styles.eyebrow}>{zh ? "组合价格" : "Bundle price"}</p>
        <strong>${bundle.price}</strong>
        <span>{zh ? "一份授权,一次付费" : "one license, one payment"}</span>
      </div>
      <div className={styles.compareItem}>
        <p className={styles.eyebrow}>{zh ? "节省" : "You save"}</p>
        <strong>${total - bundle.price}</strong>
        <span>{zh ? "相比单独购买" : "vs. buying separately"}</span>
      </div>
    </section>

    {/* Included products */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "包含的产品" : "Included products"}</p><h2>{zh ? "六个产品,一个系统" : "Six products, one system"}</h2></div>
      <div className={styles.includedGrid}>{singles.map((item) => <Link className={styles.includedItem} href={localePath(locale, `/products/${item.slug}`)} key={item.slug}>
        <div className={styles.includedPreview}><ProductPreviewFragment compact locale={locale} slug={item.slug} /></div>
        <p className={styles.eyebrow}>{item.category[locale]}</p>
        <h3>{item.name[locale]}</h3>
        <span>{item.summary[locale]}</span>
        <em>${item.price}</em>
      </Link>)}</div>
    </section>

    {/* What the bundle covers */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "组合覆盖" : "Bundle coverage"}</p><h2>{zh ? "包含的权益" : "What is included"}</h2></div>
      <ul className={styles.cover}>{bundle.included[locale].map((item) => <li key={item}><Check aria-hidden="true" size={15} />{item}</li>)}</ul>
    </section>

    {/* Updates & support */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "更新与支持" : "Updates & support"}</p><h2>{zh ? "长期可用" : "Built to last"}</h2></div>
      <div className={styles.facts}>{[
        [zh ? "后续更新" : "Future updates", zh ? "授权期间获得后续改进与更新。" : "Ongoing improvements and updates during your license."],
        [zh ? "优先邮件支持" : "Priority email support", zh ? "通过电子邮件获得优先支持。" : "Priority help via email."],
        [zh ? "商业授权" : "Commercial license", zh ? "一个项目的完整商业使用授权。" : "Full commercial coverage for one project."],
        [zh ? "版本与发布" : "Version / release context", zh ? "按当前产品版本组织，并保留后续发布的上下文。" : "Organized around the current product versions and their release context."],
      ].map(([title, body]) => <div className={styles.fact} key={title}><strong>{title}</strong><span>{body}</span></div>)}</div>
    </section>

    {/* Purchase CTA */}
    <section className={styles.purchase}>
      <div><p className={styles.eyebrow}>{zh ? "立即开始" : "Get started"}</p><h2>{bundle.name[locale]}</h2><span>${bundle.price}</span></div>
      <button onClick={() => add(bundle.slug)} type="button"><Plus aria-hidden="true" size={16} />{zh ? "加入购物车" : "Add to cart"}</button>
    </section>

    {/* Per-product alternative */}
    <section className={styles.alt}>
      <p className={styles.eyebrow}>{zh ? "只想买一件" : "Just one product?"}</p>
      <Link href={localePath(locale, "/products")}>{zh ? "浏览全部产品" : "Browse individual products"}<ArrowRight aria-hidden="true" size={15} /></Link>
    </section>
  </main>;
}
