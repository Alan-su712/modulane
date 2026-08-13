"use client";

import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";

import { products } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { useCart } from "../cart/CartProvider";
import { SystemMap, SystemMapModule } from "./SystemMap";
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
        <p className={styles.heroSummary}>{zh ? "一次获得全部六个产品。一份商业授权覆盖全部六个产品，并包含未来产品与更新。" : "Every Modulane product in one place. One commercial license covers all six products, with future releases and updates included."}</p>
        <div className={styles.heroPrice}><strong>${bundle.price}</strong><span>{zh ? "一次付费" : "one-time payment"}</span></div>
        <button onClick={() => add(bundle.slug)} type="button"><Plus aria-hidden="true" size={16} />{zh ? "加入购物车" : "Add to cart"}</button>
      </div>
      <div className={styles.heroPreview}><SystemMap locale={locale} /></div>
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
        <div className={styles.includedPreview}><SystemMapModule locale={locale} product={item} /></div>
        <p className={styles.eyebrow}>{item.category[locale]}</p>
        <h3>{item.name[locale]}</h3>
        <span>{item.summary[locale]}</span>
        <em>${item.price}</em>
      </Link>)}<aside aria-label={zh ? "\u8ba1\u5212\u901a\u6743\u76ca" : "All-Access benefits"} className={styles.benefitsItem}>
        <p className={styles.eyebrow}>{zh ? "\u8ba1\u5212\u901a\u6743\u76ca" : "ALL-ACCESS BENEFITS"}</p>
        <h3>{zh ? "\u672a\u6765\u4ea7\u54c1\u4e0e\u66f4\u65b0\uff0c\u5747\u5df2\u5305\u542b" : "Future releases included"}</h3>
        <span>{zh ? "\u8ba1\u5212\u901a\u7528\u6237\u53ef\u6301\u7eed\u83b7\u53d6 Modulane \u540e\u7eed\u65b0\u589e\u4ea7\u54c1\u3001\u4ea7\u54c1\u66f4\u65b0\u4e0e\u7ef4\u62a4\u7248\u672c\uff0c\u65e0\u9700\u989d\u5916\u4ed8\u8d39\u3002" : "All future Modulane products, product updates, and maintenance releases are included at no additional charge."}</span>
        <div className={styles.benefitRows}><span>{zh ? "\u672a\u6765\u65b0\u589e\u4ea7\u54c1" : "Future products"}</span><span>{zh ? "\u4ea7\u54c1\u529f\u80fd\u66f4\u65b0" : "Product updates"}</span><span>{zh ? "\u7ef4\u62a4\u4e0e\u4fee\u590d\u7248\u672c" : "Maintenance releases"}</span></div>
      </aside></div>
    </section>

    {/* What the bundle covers */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "组合覆盖" : "Bundle coverage"}</p><h2>{zh ? "包含的权益" : "What is included"}</h2></div>
      <ul className={styles.cover}>{bundle.included[locale].map((item) => <li key={item}><Check aria-hidden="true" size={15} />{item}</li>)}</ul>
    </section>

    {/* Updates and license facts */}
    <section className={styles.section}>
      <div className={styles.sectionHeading}><p className={styles.eyebrow}>{zh ? "后续权益" : "Future releases"}</p><h2>{zh ? "持续获得产品与更新" : "Keep the system current"}</h2></div>
      <div className={styles.facts}>{[
        [zh ? "未来产品与更新，均已包含" : "Future releases included", zh ? "计划通用户可持续获取 Modulane 后续新增产品、产品更新与维护版本，无需额外付费。" : "All future Modulane product releases, product updates, and maintenance releases are included at no additional charge."],
        [zh ? "商业授权" : "Commercial license", zh ? "一份商业授权覆盖全部六个产品。" : "Commercial license coverage for all six products."],
        [zh ? "产品文件" : "Product files", zh ? "购买后可下载已购买的产品文件。" : "Download the purchased product files after purchase."],
      ].map(([title, body]) => <div className={styles.fact} key={title}><strong>{title}</strong><span>{body}</span></div>)}</div>
    </section>

    {/* Purchase CTA */}
    <section className={styles.purchase}>
      <div><p className={styles.eyebrow}>{zh ? "立即开始" : "Get started"}</p><h2>{bundle.name[locale]}</h2><span>${bundle.price}</span></div>
      <button onClick={() => add(bundle.slug)} type="button"><Plus aria-hidden="true" size={16} />{zh ? "加入购物车" : "Add to cart"}</button>
    </section>

    {/* Per-product alternative */}
    <section className={styles.alt}>
      <div className={styles.altHeader}>
        <div><p className={styles.eyebrow}>{zh ? "只想买一件？" : "Just one product?"}</p><h2>{zh ? "选择一个单品开始" : "Choose one module to start"}</h2></div>
        <Link href={localePath(locale, "/products")}>{zh ? "浏览全部产品" : "Browse individual products"}<ArrowRight aria-hidden="true" size={15} /></Link>
      </div>
      <div aria-label={zh ? "单品入口" : "Individual products"} className={styles.altGrid} data-testid="all-access-single-products">
        {singles.map((item) => <Link data-product-identity={item.slug} href={localePath(locale, `/products/${item.slug}`)} key={item.slug}>
          <div><p className={styles.eyebrow}>{item.category[locale]}</p><strong>{item.name[locale]}</strong><span>${item.price}</span></div><ArrowRight aria-hidden="true" size={16} />
        </Link>)}
      </div>
    </section>
  </main>;
}
