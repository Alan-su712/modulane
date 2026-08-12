"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "../../../../components/StatePage.module.css";

export default function OrderStatusNotFound() {
  const zh = (usePathname() ?? "").startsWith("/zh");
  const locale = zh ? "zh" : "en";
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyebrow}>{zh ? "订单公开编号" : "Order reference"}</p><h1 className={styles.title}>{zh ? "找不到订单" : "Order not found"}</h1><p className={styles.detail}>{zh ? "没有找到与此公开编号对应的订单。" : "We could not find an order for this public reference."}</p><Link className={styles.link} href={`/${locale}`}>{zh ? "返回 Modulane" : "Back to Modulane"}</Link></section></main>;
}
