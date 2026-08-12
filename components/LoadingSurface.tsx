"use client";

import type { Locale } from "../lib/i18n/locales";
import styles from "./LoadingSurface.module.css";

export type LoadingSurfaceKind = "public" | "admin-login" | "demo-admin";

export function LoadingSurface({ kind, locale }: { kind: LoadingSurfaceKind; locale: Locale }) {
  const zh = locale === "zh";

  if (kind === "demo-admin") return <main aria-busy="true" className={`${styles.surface} ${styles.adminSurface}`} data-loading-kind={kind} data-testid="loading-skeleton">
    <aside className={styles.adminRail}><strong>Modulane</strong><span>{zh ? "只读 Sandbox" : "Read-only Sandbox"}</span><i /><i /><i /></aside>
    <section className={styles.adminWorkspace}><header className={styles.adminHeader}><div><span>{zh ? "订单" : "Orders"}</span><strong>{zh ? "订单工作台" : "Read-only workspace"}</strong></div><i /></header><div className={styles.adminFilters}><i /><i /><i /></div><div className={styles.adminContent}><div className={styles.loadingTable}>{[1, 2, 3, 4].map((row) => <div className={styles.loadingRow} data-testid="loading-row" key={row}><i /><i /><i /><i /></div>)}</div><aside className={styles.adminInspector}><i /><i /><i /><i /></aside></div></section>
  </main>;

  if (kind === "admin-login") return <main aria-busy="true" className={`${styles.surface} ${styles.loginSurface}`} data-loading-kind={kind} data-testid="loading-skeleton">
    <section className={styles.loginContext}><i /><strong>{zh ? "准备进入订单工作区" : "Preparing the order workspace"}</strong><span /></section><section className={styles.loginPanel}><i /><strong>{zh ? "登录 Demo Admin" : "Sign in to Demo Admin"}</strong><span /><div className={styles.loginField} /><div className={styles.loginField} /><div className={styles.loginButton} /></section>
  </main>;

  return <main aria-busy="true" className={`${styles.surface} ${styles.publicSurface}`} data-loading-kind={kind} data-testid="loading-skeleton"><section><i className={styles.publicEyebrow} /><strong>{zh ? "订单追踪" : "Order tracking"}</strong><span /><div className={styles.publicProgress}><i /><i /><i /></div><div className={styles.publicLines}><i /><i /><i /></div></section></main>;
}
