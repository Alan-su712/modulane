"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";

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

const rowTransition = { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const };

export function DemoAdmin({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [sort, setSort] = useState<"date-desc" | "amount-desc">("date-desc");
  const [selected, setSelected] = useState<OrderDemo>(orders[0]);
  const [listRevision, setListRevision] = useState(0);
  const [flipOffsets, setFlipOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [settleFlips, setSettleFlips] = useState(false);
  const tableRef = useRef<HTMLTableSectionElement>(null);
  const previousRowRects = useRef(new Map<string, DOMRect>());
  const reduceMotion = useReducedMotion();
  const visibleOrders = useMemo(() => [...filterOrders(query, status)].sort((first, second) => sort === "amount-desc" ? second.total - first.total || first.customer.localeCompare(second.customer) : second.date.localeCompare(first.date)), [query, sort, status]);
  const statusOptions: CustomSelectOption<OrderStatus | "all">[] = [{ value: "all", label: locale === "en" ? "All statuses" : "全部状态" }, ...Object.entries(labels).map(([value, label]) => ({ value: value as OrderStatus, label: label[locale] }))];
  const sortOptions: CustomSelectOption<"date-desc" | "amount-desc">[] = [{ value: "date-desc", label: locale === "en" ? "Latest first" : "最新优先" }, { value: "amount-desc", label: locale === "en" ? "Highest amount" : "金额最高" }];

  const transitionList = (update: () => void) => {
    if (!reduceMotion) {
      previousRowRects.current = new Map([...tableRef.current?.querySelectorAll<HTMLElement>("[data-order-row]") ?? []].map((row) => [row.dataset.orderRow!, row.getBoundingClientRect()]));
    }
    update();
    setListRevision((revision) => revision + 1);
  };

  useLayoutEffect(() => {
    if (reduceMotion || listRevision === 0) return;

    const offsets: Record<string, { x: number; y: number }> = {};
    tableRef.current?.querySelectorAll<HTMLElement>("[data-order-row]").forEach((row) => {
      const before = previousRowRects.current.get(row.dataset.orderRow!);
      const after = row.getBoundingClientRect();
      if (!before) return;
      const x = before.left - after.left;
      const y = before.top - after.top;
      if (x || y) offsets[row.dataset.orderRow!] = { x, y };
    });
    setFlipOffsets(offsets);
    setSettleFlips(false);
    const frame = requestAnimationFrame(() => setSettleFlips(true));
    const cleanup = window.setTimeout(() => { setFlipOffsets({}); setSettleFlips(false); }, 220);
    return () => { cancelAnimationFrame(frame); window.clearTimeout(cleanup); };
  }, [listRevision, reduceMotion, visibleOrders]);

  const cell = (content: React.ReactNode, order: OrderDemo, index: number) => {
    const reposition = flipOffsets[order.id];
    return <motion.div animate={reposition && !settleFlips ? { height: "auto", opacity: 1, x: reposition.x, y: reposition.y } : { height: "auto", opacity: 1, x: 0, y: 0 }} className={styles.rowCell} data-order-row-content={order.id} exit={{ height: 0, opacity: 0, y: -4 }} initial={reduceMotion ? false : { height: 0, opacity: 0, y: 7 }} transition={reposition && !settleFlips || reduceMotion ? { duration: 0 } : { ...rowTransition, delay: index * 0.025 }}>{content}</motion.div>;
  };

  return <main className={styles.shell}>
    <aside className={styles.rail}><strong>Modulane</strong><span>{locale === "en" ? "Read-only demo" : "只读演示"}</span><nav aria-label="后台导航"><b>{locale === "en" ? "Orders" : "订单"}</b><span>{locale === "en" ? "Products" : "产品"}</span><span>{locale === "en" ? "Delivery" : "交付"}</span></nav><p>{locale === "en" ? "No customer data or actions are connected." : "未连接真实客户数据或操作。"}</p></aside>
    <section className={styles.workspace}>
      <header className={styles.topbar}><div><p>{locale === "en" ? "Orders" : "订单"}</p><h1>{locale === "en" ? "Read-only demo" : "只读演示"}</h1></div><span>{locale === "en" ? "Portfolio dataset" : "作品集数据集"}</span></header>
      <div className={styles.filters}><label><Search aria-hidden="true" size={16} /><span className="srOnly">{locale === "en" ? "Search" : "搜索"}</span><input onChange={(event) => transitionList(() => setQuery(event.target.value))} placeholder={locale === "en" ? "Search orders" : "搜索订单"} value={query} /></label><div className={styles.selectWithIcon}><SlidersHorizontal aria-hidden="true" size={16} /><CustomSelect label={locale === "en" ? "Status" : "状态"} onChange={(value) => transitionList(() => setStatus(value))} options={statusOptions} value={status} /></div><CustomSelect label={locale === "en" ? "Sort orders" : "排序订单"} onChange={(value) => transitionList(() => setSort(value))} options={sortOptions} value={sort} /></div>
      <p className={styles.orderCount}>{locale === "en" ? `${visibleOrders.length} demo orders` : `${visibleOrders.length} 条演示订单`}</p>
      <div className={styles.content}>
        <div className={styles.tableWrap}><table><thead><tr><th>{locale === "en" ? "Order" : "订单"}</th><th>{locale === "en" ? "Customer" : "客户"}</th><th>{locale === "en" ? "Product" : "产品"}</th><th>{locale === "en" ? "Status" : "状态"}</th><th>{locale === "en" ? "Amount" : "金额"}</th></tr></thead><tbody ref={tableRef}><AnimatePresence initial={false}>{visibleOrders.map((order, index) => <motion.tr animate={{ opacity: 1 }} className={selected.id === order.id ? styles.selected : ""} exit={{ opacity: 0 }} key={order.id} onClick={() => setSelected(order)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(order); } }} tabIndex={0} transition={reduceMotion ? { duration: 0 } : { ...rowTransition, delay: index * 0.025 }} data-order-row={order.id}><td>{cell(<><strong>{order.id}</strong><span>{order.date}</span></>, order, index)}</td><td>{cell(<>{order.customer}<span>{order.email}</span></>, order, index)}</td><td>{cell(getProduct(order.product)?.name[locale], order, index)}</td><td>{cell(<em className={styles[order.status]}>{labels[order.status][locale]}</em>, order, index)}</td><td>{cell(`$${order.total}`, order, index)}</td></motion.tr>)}</AnimatePresence></tbody></table></div>
        <aside aria-label={locale === "en" ? "Order details" : "订单详情"} className={styles.detail}><AnimatePresence initial={false} mode="popLayout"><motion.div animate={{ opacity: 1, x: 0 }} className={styles.detailContent} exit={{ opacity: 0, x: -8 }} initial={reduceMotion ? false : { opacity: 0, x: 10 }} key={selected.id} transition={getMotionPreset("panel", reduceMotion)}><button aria-label={locale === "en" ? "Clear selected order" : "关闭订单详情"} onClick={() => setSelected(orders[0])} type="button"><X aria-hidden="true" size={16} /></button><p>{selected.id}</p><h2>{getProduct(selected.product)?.name[locale]}</h2><dl><div><dt>{locale === "en" ? "Status" : "状态"}</dt><dd>{labels[selected.status][locale]}</dd></div><div><dt>{locale === "en" ? "Customer" : "客户"}</dt><dd>{selected.customer}</dd></div><div><dt>{locale === "en" ? "Email" : "邮箱"}</dt><dd>{selected.email}</dd></div><div><dt>{locale === "en" ? "Amount" : "金额"}</dt><dd>${selected.total}</dd></div></dl><small>{locale === "en" ? "This record is fixed portfolio data. Editing, refunds, resend, and downloads are unavailable." : "此记录为固定作品集数据，不能编辑、退款、重发或下载。"}</small></motion.div></AnimatePresence></aside>
      </div>
    </section>
  </main>;
}
