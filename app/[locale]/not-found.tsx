"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "../../components/StatePage.module.css";

export default function LocaleNotFound() {
  const zh = (usePathname() ?? "").startsWith("/zh");
  const locale = zh ? "zh" : "en";
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyebrow}>404 · Modulane</p><h1 className={styles.title}>{zh ? "页面未找到" : "Page not found"}</h1><p className={styles.detail}>{zh ? "你访问的页面不在当前产品系统中。" : "The page you requested is not part of the current product system."}</p><Link className={styles.link} href={`/${locale}`}>{zh ? "返回 Modulane" : "Back to Modulane"}</Link></section></main>;
}
