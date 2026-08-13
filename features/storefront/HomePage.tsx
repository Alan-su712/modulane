import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { getProduct } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { FeaturedProducts } from "./FeaturedProducts";
import { HeroSpatialPreview } from "./HeroSpatialPreview";
import { WorkflowComposition } from "./HomeWorkflow";
import styles from "./HomePage.module.css";

export function HomePage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const bundle = getProduct("all-access-bundle");

  return <main>
    {/* 1 · Hero */}
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{zh ? "为现代产品团队打造的构建系统" : "A building system for modern product teams"}</p>
        <h1>{zh ? <>可直接投入开发的<br />界面与系统。</> : <>Production-grade interfaces,<br />built as one system.</>}</h1>
        <p className={styles.heroBody}>{zh ? "从可运行的界面片段到完整产品基础，Modulane 为真实工作流而设计。" : "From working interface fragments to a complete product foundation, built for real workflows."}</p>
        <div className={styles.heroActions}>
          <Link className={styles.primary} href={localePath(locale, "/products")}>{zh ? "浏览全部产品" : "Browse all products"}<ArrowRight aria-hidden="true" size={16} /></Link>
          <Link className={styles.secondary} href={localePath(locale, "/preview-lab")}>{zh ? "预览实验室" : "Preview Lab"}</Link>
        </div>
        <div className={styles.proof}>
          <span><strong>{zh ? "6 个产品" : "6 products"}</strong>{zh ? "一个系统" : "one system"}</span>
          <span><strong>{zh ? "商业授权" : "Commercial"}</strong>{zh ? "单个项目" : "license · one project"}</span>
          <span><strong>{zh ? "可直接运行" : "Working"}</strong>{zh ? "界面片段" : "UI fragments"}</span>
        </div>
      </div>
      <div className={styles.heroVisual}><HeroSpatialPreview locale={locale} /></div>
    </section>

    {/* 2 · Capability Strip */}
    <section className={styles.strip} aria-label={zh ? "产品事实" : "Product facts"}>
      {[["6", zh ? "精选产品" : "curated products"], ["1", zh ? "商业授权" : "commercial license"], ["EN", zh ? "中英双语" : "/ 中文 bilingual"], ["✓", zh ? "为真实工作流打造" : "built for real workflows"]].map(([num, label]) => <div className={styles.fact} key={label}><strong>{num}</strong><span>{label}</span></div>)}
    </section>

    {/* 3 · Featured Products */}
    <FeaturedProducts locale={locale} />

    {/* 4 · Built as systems */}
    <section className={styles.systems}>
      <div className={styles.systemsStatement}>
        <p className={styles.sectionEyebrow}>{zh ? "系统而非模板" : "Systems, not templates"}</p>
        <h2>{zh ? "不是下载即用的模板商店，而是一套可组合的产品系统。" : "Not a template shop. A composable product system."}</h2>
      </div>
      <div className={styles.systemsList}>
        {[
          { num: "01", en: "Structured", zh: "结构化", enBody: "Every interface is organized around real data and states.", zhBody: "每个界面基于真实数据与状态组织。" },
          { num: "02", en: "Adaptable", zh: "可适配", enBody: "Components evolve the way product teams actually work.", zhBody: "组件按产品团队的实际需求演进。" },
          { num: "03", en: "Commercial", zh: "可商用", enBody: "One license covers every product in a single project.", zhBody: "一份授权覆盖一个项目的所有产品。" },
        ].map((row) => <div className={styles.systemRow} key={row.num}><span>{row.num}</span><h3>{zh ? row.zh : row.en}</h3><p>{zh ? row.zhBody : row.enBody}</p></div>)}
      </div>
    </section>

    {/* 5 · Interactive Product Moment */}
    <WorkflowComposition locale={locale} />

    {/* 6 · All-Access Bundle */}
    <section className={styles.bundle}>
      <div className={styles.bundleCopy}>
        <p className={styles.sectionEyebrow}>{zh ? "完整系统" : "The complete system"}</p>
        <h2>{zh ? "计划通" : "Modulane All-Access Bundle"}</h2>
        <p className={styles.bundleBody}>{zh ? "全部六个产品、一份商业授权，以及未来新增产品与更新。" : "All six products, one commercial license, with future product releases and updates included."}</p>
        <div className={styles.bundleFacts}>
          {bundle?.included[locale].map((item) => <span key={item}><Check aria-hidden="true" size={13} />{item}</span>)}
        </div>
      </div>
      <div className={styles.bundlePrice}>
        <strong>${bundle?.price ?? 249}</strong>
        <Link href={localePath(locale, "/products/all-access")}>{zh ? "查看计划通" : "Explore the bundle"}<ArrowRight aria-hidden="true" size={15} /></Link>
      </div>
    </section>

    {/* 7 · Final Editorial CTA */}
    <section className={styles.finalCta}>
      <h2>{zh ? <>从一件产品开始。<br />或直接带走整个系统。</> : <>Start with one product.<br />Or take the whole system.</>}</h2>
      <div className={styles.finalActions}>
        <Link href={localePath(locale, "/products")}>{zh ? "浏览全部产品" : "Explore products"}<ArrowRight aria-hidden="true" size={15} /></Link>
        <Link href={localePath(locale, "/products/all-access")}>{zh ? "查看计划通" : "View All-Access Bundle"}<ArrowRight aria-hidden="true" size={15} /></Link>
      </div>
      <div className={styles.finalUtility} data-testid="home-final-utility">
        <p className={styles.finalUtilityEyebrow}>{zh ? "\u6709\u7528\u94fe\u63a5" : "NEXT STEPS / USEFUL LINKS"}</p>
        <div className={styles.finalUtilityLinks}>
          <Link href={localePath(locale, "/preview-lab")}><span><strong>{zh ? "\u9884\u89c8\u5b9e\u9a8c\u5ba4" : "Preview Lab"}</strong><small>{zh ? "\u4f53\u9a8c\u4e24\u4e2a\u53ef\u64cd\u4f5c\u7684\u4ea7\u54c1\u6c99\u76d2\u3002" : "Try two working product sandboxes."}</small></span><ArrowRight aria-hidden="true" size={14} /></Link>
          <Link href={localePath(locale, "/orders")}><span><strong>{zh ? "\u652f\u6301" : "Support"}</strong><small>{zh ? "\u83b7\u53d6\u8d2d\u4e70\u524d\u540e\u7684\u5e2e\u52a9\u3002" : "Get help before or after purchase."}</small></span><ArrowRight aria-hidden="true" size={14} /></Link>
          <Link href={localePath(locale, "/orders")}><span><strong>{zh ? "\u8ba2\u5355\u67e5\u8be2" : "Order tracking"}</strong><small>{zh ? "\u4f7f\u7528\u516c\u5f00\u8ba2\u5355\u7f16\u53f7\u67e5\u8be2\u73b0\u6709\u8ba2\u5355\u3002" : "Check an existing order with its public reference."}</small></span><ArrowRight aria-hidden="true" size={14} /></Link>
        </div>
      </div>
    </section>
  </main>;
}
