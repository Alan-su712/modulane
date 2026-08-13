"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getProduct } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { SceneBars, SceneKicker, SceneSparkline, SceneStatus } from "../showcase/ShowcasePrimitives";
import styles from "./FeaturedProducts.module.css";

// 首页专用：1 大 + 2 小，真实界面为主视觉，产品信息作为 editorial caption
const primary: ProductSlug = "metric-dashboard";
const secondary: ProductSlug[] = ["ai-startup-kit", "admin-workspace"];

export function FeaturedProducts({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const primaryProduct = getProduct(primary);
  if (!primaryProduct) return null;

  return <section className={styles.section}>
    <header className={styles.heading}>
      <div><p>{zh ? "精选产品" : "Featured products"}</p><h2>{zh ? "从真实工作流开始。" : "Start from real workflows."}</h2></div>
      <Link href={localePath(locale, "/products")}>{zh ? "查看全部产品" : "View all products"}<ArrowRight aria-hidden="true" size={15} /></Link>
    </header>
    <div className={styles.layout} data-testid="home-featured-cues">
      <article className={styles.large}>
        <IdentityCue locale={locale} slug={primaryProduct.slug} />
        <div className={styles.captionLarge}>
          <span>{primaryProduct.category[locale]}</span>
          <h3>{primaryProduct.name[locale]}</h3>
          <p>{primaryProduct.summary[locale]}</p>
          <div className={styles.meta}><strong>${primaryProduct.price}</strong><Link href={localePath(locale, `/products/${primaryProduct.slug}`)}>{zh ? "探索" : "Explore"}<ArrowRight aria-hidden="true" size={14} /></Link></div>
        </div>
      </article>
      <div className={styles.secondaryCol}>
        {secondary.flatMap((slug) => {
          const product = getProduct(slug);
          if (!product) return [];
          return <article className={styles.small} key={slug}>
            <IdentityCue compact locale={locale} slug={product.slug} />
            <div className={styles.captionSmall}>
              <span>{product.category[locale]}</span>
              <h3>{product.name[locale]}</h3>
              <p>{product.summary[locale]}</p>
              <div className={styles.meta}><strong>${product.price}</strong><Link href={localePath(locale, `/products/${product.slug}`)}>{zh ? "探索" : "Explore"}<ArrowRight aria-hidden="true" size={14} /></Link></div>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}

function IdentityCue({ locale, slug, compact = false }: { locale: Locale; slug: ProductSlug; compact?: boolean }) {
  const zh = locale === "zh";
  const label = slug === "metric-dashboard" ? (zh ? "\u6307\u6807\u8d8b\u52bf" : "Metric trend") : slug === "ai-startup-kit" ? (zh ? "\u63d0\u793a\u8bcd\u8bc4\u4f30" : "Prompt evaluation") : (zh ? "\u8fd0\u8425\u68c0\u67e5\u5668" : "Operations inspector");
  return <div className={`${styles.cue} ${compact ? styles.cueCompact : ""}`} data-product-identity={slug} data-testid="home-identity-cue">
    <div className={styles.cueHeader}><SceneKicker>{label}</SceneKicker><SceneStatus>{zh ? "\u5df2\u8fde\u63a5" : "Connected"}</SceneStatus></div>
    {slug === "metric-dashboard" && <div className={styles.metricCue}><div><strong>3,624</strong><span>{zh ? "\u6d3b\u8dc3\u5de5\u4f5c\u533a" : "active workspaces"}</span></div><SceneSparkline /><SceneBars values={[42, 68, 54, 78, 65, 88]} /></div>}
    {slug === "ai-startup-kit" && <div className={styles.aiCue}><div className={styles.cuePrompt}><span>01</span><p>{zh ? "\u628a\u7814\u7a76\u8f6c\u6210\u53ef\u4ea4\u4ed8\u6545\u4e8b" : "Turn research into a shippable story"}</p></div><div className={styles.cueArrow}>?</div><div className={styles.cueResult}><strong>92%</strong><span>{zh ? "\u5339\u914d\u5ea6" : "fit"}</span></div></div>}
    {slug === "admin-workspace" && <div className={styles.adminCue}><div className={styles.cueRail}><i /><i /><i /></div><div className={styles.cueQueue}><span>{zh ? "\u961f\u5217" : "Queue"}</span><strong>12 {zh ? "\u9879\u5f00\u653e" : "open"}</strong><div><b>{zh ? "\u8bbf\u95ee\u5ba1\u6838" : "Access review"}</b><SceneStatus>{zh ? "\u5c31\u7eea" : "Ready"}</SceneStatus></div><div><b>{zh ? "\u8d26\u5355\u66f4\u65b0" : "Billing update"}</b><SceneStatus tone="warning">{zh ? "\u5ba1\u6838\u4e2d" : "Review"}</SceneStatus></div></div></div>}
  </div>;
}
