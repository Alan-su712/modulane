"use client";

import { useState } from "react";

import { getProduct } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import styles from "./PreviewPanel.module.css";

export function PreviewPanel({ locale, slug }: { locale: Locale; slug: ProductSlug }) {
  const [period, setPeriod] = useState("30d");
  const product = getProduct(slug);

  if (!product) return null;

  if (slug === "metric-dashboard" || slug === "admin-workspace") {
    return (
      <div className={styles.dashboard}>
        <nav aria-label="预览导航" className={styles.rail}><strong>{product.name[locale]}</strong><span>Overview</span><span>Reports</span><span>Segments</span><span>Settings</span></nav>
        <div className={styles.dashboardContent}>
          <div className={styles.previewHeader}><strong>{slug === "metric-dashboard" ? "Metrics overview" : "Workspace queue"}</strong><div><button className={period === "7d" ? styles.activeFilter : ""} onClick={() => setPeriod("7d")} type="button">7d</button><button className={period === "30d" ? styles.activeFilter : ""} onClick={() => setPeriod("30d")} type="button">30d</button></div></div>
          <div className={styles.kpis}><div><span>Active</span><strong>{period === "7d" ? "842" : "3,624"}</strong></div><div><span>Growth</span><strong>+14.2%</strong></div><div><span>Signal</span><strong>Stable</strong></div></div>
          <div className={styles.chart}><span>Workflow trend</span><svg aria-label="趋势图" viewBox="0 0 380 90"><polyline fill="none" points="0,72 36,60 72,68 108,35 144,53 180,40 216,55 252,20 288,35 324,14 380,26" stroke="currentColor" strokeWidth="3" /></svg></div>
          <div className={styles.table}><div><span>Workspace</span><span>Status</span><span>Owner</span></div><div><strong>Core product</strong><span>Review</span><span>Design</span></div><div><strong>Onboarding</strong><span>Ready</span><span>Growth</span></div></div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.productPreview}>
      <div className={styles.previewNav}><strong>{product.name[locale]}</strong><span>Product</span><span>System</span><span>Pricing</span></div>
      <div className={styles.previewBody}><div><p>Designed to ship</p><h3>{product.summary[locale]}</h3><button type="button">Explore system</button></div><aside><span>01 / product block</span><strong>{product.category[locale]}</strong><div className={styles.previewLines}><i /><i /><i /></div></aside></div>
    </div>
  );
}
