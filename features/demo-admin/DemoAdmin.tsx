"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";

import { CustomSelect, type CustomSelectOption } from "../../components/ui/CustomSelect";
import { getProduct } from "../../lib/catalog/products";
import type { Locale } from "../../lib/i18n/locales";
import { getMotionPreset } from "../../lib/motion/presets";
import { filterOrders, orders, type OrderDemo, type OrderStatus } from "./orders";
import styles from "./DemoAdmin.module.css";

const labels: Record<OrderStatus, Record<Locale, string>> = {
  paid: { en: "Paid", zh: "已付款" },
  delivered: { en: "Delivered", zh: "已交付" },
  pending: { en: "Pending", zh: "待处理" },
  "delivery-issue": { en: "Delivery issue", zh: "交付异常" },
};

export function DemoAdmin({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [sort, setSort] = useState<"date-desc" | "amount-desc">("date-desc");
  const [selected, setSelected] = useState<OrderDemo>(orders[0]);
  const reduceMotion = useReducedMotion();
  const visibleOrders = useMemo(() => [...filterOrders(query, status)].sort((first, second) => sort === "amount-desc" ? second.total - first.total : second.date.localeCompare(first.date)), [query, sort, status]);
  const statusOptions: CustomSelectOption<OrderStatus | "all">[] = [{ value: "all", label: locale === "en" ? "All statuses" : "全部状态" }, ...Object.entries(labels).map(([value, label]) => ({ value: value as OrderStatus, label: label[locale] }))];
  const sortOptions: CustomSelectOption<"date-desc" | "amount-desc">[] = [{ value: "date-desc", label: locale === "en" ? "Latest first" : "最新优先" }, { value: "amount-desc", label: locale === "en" ? "Highest amount" : "金额最高" }];
  const chooseOrder = (order: OrderDemo) => setSelected(order);

  return <main className={styles.shell}>
    <aside className={styles.rail}><strong>Modulane</strong><span>{locale === "en" ? "Read-only demo" : "只读演示"}</span><nav aria-label="后台导航"><b>{locale === "en" ? "Orders" : "订单"}</b><span>{locale === "en" ? "Products" : "产品"}</span><span>{locale === "en" ? "Delivery" : "交付"}</span></nav><p>{locale === "en" ? "No customer data or actions are connected." : "未连接真实客户数据或操作。"}</p></aside>
    <section className={styles.workspace}>
      <header className={styles.topbar}><div><p>{locale === "en" ? "Orders" : "订单"}</p><h1>{locale === "en" ? "Read-only demo" : "只读演示"}</h1></div><span>{locale === "en" ? "Portfolio dataset" : "作品集数据集"}</span></header>
      <div className={styles.filters}><label><Search aria-hidden="true" size={16} /><span className="srOnly">{locale === "en" ? "Search" : "搜索"}</span><input onChange={(event) => setQuery(event.target.value)} placeholder={locale === "en" ? "Search orders" : "搜索订单"} value={query} /></label><div className={styles.selectWithIcon}><SlidersHorizontal aria-hidden="true" size={16} /><CustomSelect label={locale === "en" ? "Status" : "状态"} onChange={setStatus} options={statusOptions} value={status} /></div><CustomSelect label={locale === "en" ? "Sort orders" : "排序订单"} onChange={setSort} options={sortOptions} value={sort} /></div>
      <p className={styles.orderCount}>{locale === "en" ? `${visibleOrders.length} demo orders` : `${visibleOrders.length} 条演示订单`}</p>
      <div className={styles.content}>
        <div className={styles.tableWrap}><table><thead><tr><th>{locale === "en" ? "Order" : "订单"}</th><th>{locale === "en" ? "Customer" : "客户"}</th><th>{locale === "en" ? "Product" : "产品"}</th><th>{locale === "en" ? "Status" : "状态"}</th><th>{locale === "en" ? "Amount" : "金额"}</th></tr></thead><tbody><AnimatePresence initial={false}>{visibleOrders.map((order) => <motion.tr animate={{ opacity: 1 }} className={selected.id === order.id ? styles.selected : ""} exit={{ opacity: 0 }} key={order.id} layout onClick={() => chooseOrder(order)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); chooseOrder(order); } }} tabIndex={0} transition={getMotionPreset("layout", reduceMotion)}><td><strong>{order.id}</strong><span>{order.date}</span></td><td>{order.customer}<span>{order.email}</span></td><td>{getProduct(order.product)?.name[locale]}</td><td><em className={styles[order.status]}>{labels[order.status][locale]}</em></td><td>${order.total}</td></motion.tr>)}</AnimatePresence></tbody></table></div>
        <aside aria-label={locale === "en" ? "Order details" : "订单详情"} className={styles.detail}><AnimatePresence initial={false} mode="popLayout"><motion.div animate={{ opacity: 1, x: 0 }} className={styles.detailContent} exit={{ opacity: 0, x: -8 }} initial={reduceMotion ? false : { opacity: 0, x: 10 }} key={selected.id} transition={getMotionPreset("panel", reduceMotion)}><button aria-label={locale === "en" ? "Clear selected order" : "关闭订单详情"} onClick={() => setSelected(orders[0])} type="button"><X aria-hidden="true" size={16} /></button><p>{selected.id}</p><h2>{getProduct(selected.product)?.name[locale]}</h2><dl><div><dt>{locale === "en" ? "Status" : "状态"}</dt><dd>{labels[selected.status][locale]}</dd></div><div><dt>{locale === "en" ? "Customer" : "客户"}</dt><dd>{selected.customer}</dd></div><div><dt>{locale === "en" ? "Email" : "邮箱"}</dt><dd>{selected.email}</dd></div><div><dt>{locale === "en" ? "Amount" : "金额"}</dt><dd>${selected.total}</dd></div></dl><small>{locale === "en" ? "This record is fixed portfolio data. Editing, refunds, resend, and downloads are unavailable." : "此记录为固定作品集数据，不能编辑、退款、重发或下载。"}</small></motion.div></AnimatePresence></aside>
      </div>
    </section>
  </main>;
}
