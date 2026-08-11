import Link from "next/link";
import { ArrowRight, Check, Layers } from "lucide-react";

import { getProduct } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import { CatalogTiles } from "../catalog/CatalogTiles";
import styles from "./HomePage.module.css";

const featured = ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "admin-workspace"] as const;

export function HomePage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const products = featured.flatMap((slug) => { const product = getProduct(slug); return product ? [product] : []; });
  return <main>
    <section className={styles.hero}><div className={styles.heroCopy}><h1>{zh ? <>为现代产品团队打造的<br />可直接投入开发的模板与 UI 套件。</> : <>Production-ready templates and UI kits for modern product teams.</>}</h1><p>{zh ? "用于构建、发布和迭代现代 SaaS 产品的高质量网站模板与界面系统。" : "Purpose-built building blocks for teams designing, shipping, and evolving modern SaaS products."}</p><div><Link className={styles.primary} href={localePath(locale, "/products")}>{zh ? "浏览全部产品" : "Browse all products"}<ArrowRight aria-hidden="true" size={16} /></Link><Link className={styles.secondary} href={localePath(locale, "/preview-lab")}>{zh ? "探索预览实验室" : "Explore Preview Lab"}</Link></div></div><div className={styles.workspace}><div className={styles.workspaceRail}><strong>M</strong><span>{zh ? "概览" : "Overview"}</span><span>{zh ? "报告" : "Reports"}</span><span>{zh ? "队列" : "Queue"}</span></div><div className={styles.workspaceMain}><ProductPreviewFragment locale={locale} slug="metric-dashboard" /><div className={styles.floating}><ProductPreviewFragment compact locale={locale} slug="admin-workspace" /></div></div></div></section>
    <section className={styles.section}><header><div><p>{zh ? "精选产品" : "Featured products"}</p><h2>{zh ? "从一套完整的基础开始。" : "Start from a complete system."}</h2></div><Link href={localePath(locale, "/products")}>{zh ? "查看全部产品" : "View all products"}<ArrowRight aria-hidden="true" size={15} /></Link></header><CatalogTiles locale={locale} products={products} /></section>
    <section className={styles.lab}><div><p>{zh ? "预览实验室" : "Preview Lab"}</p><h2>{zh ? "不是静态截图，而是可实际体验的界面片段。" : "Not static screenshots. A working environment for every product."}</h2><Link href={localePath(locale, "/preview-lab")}>{zh ? "进入预览实验室" : "Enter Preview Lab"}<ArrowRight aria-hidden="true" size={16} /></Link></div><ProductPreviewFragment locale={locale} slug="ai-startup-kit" /></section>
    <section className={styles.bundle}><Layers aria-hidden="true" size={38} /><div><p>{zh ? "完整组合" : "Complete collection"}</p><h2>{zh ? "计划通" : "Modulane Pass"}</h2><span>{zh ? "六个产品、商业授权与后续更新。" : "All six Modulane products with commercial licenses."}</span></div><strong>$249</strong><div className={styles.bundleActions}><span><Check aria-hidden="true" size={14} />{zh ? "全部 6 个产品" : "All 6 products"}</span><Link href={localePath(locale, "/products/all-access")}>{zh ? "查看计划通" : "Explore Modulane Pass"}<ArrowRight aria-hidden="true" size={15} /></Link></div></section>
    <section className={styles.philosophy}>{[["Production-ready", "可直接投入生产"], ["Component-based", "组件化构建"], ["Commercial License", "商业授权"], ["Lifetime access", "长期访问"]].map(([en, cn], index) => <div key={en}><span>0{index + 1}</span><h3>{zh ? cn : en}</h3><p>{zh ? "为真实产品工作流准备的清晰、可扩展的构建模块。" : "Clear building blocks made for real product workflows."}</p></div>)}</section>
  </main>;
}
