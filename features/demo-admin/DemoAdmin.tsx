"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";

import { CustomSelect, type CustomSelectOption } from "../../components/ui/CustomSelect";
import { AdminSignOutButton } from "../admin/AdminSignOutButton";
import type { Locale } from "../../lib/i18n/locales";
import { getOrderStatusLabel, formatOrderAmount, formatOrderDate } from "../../lib/orders/presentation";
import { orderStatuses, type OrderStatus } from "../../lib/orders/domain";
import { getMotionPreset } from "../../lib/motion/presets";
import { filterOrders, sortOrders, type AdminOrder, type AdminOrderStatus, type AdminOrderSort } from "./orders";
import styles from "./DemoAdmin.module.css";

export type DemoAdminState = "ready" | "empty" | "error" | "unavailable";

const rowTransition = { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const };

function itemCount(order: AdminOrder) {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

function stateCopy(state: DemoAdminState, locale: Locale) {
  const copy = {
    empty: { en: "No orders yet", zh: "暂无订单" },
    error: { en: "Orders are temporarily unavailable", zh: "订单暂时无法加载" },
    unavailable: { en: "Admin access is not configured", zh: "尚未配置 Admin 访问权限" },
  } as const;

  return state === "ready" ? null : copy[state][locale];
}

export function DemoAdmin({ locale, orders, state }: { locale: Locale; orders: AdminOrder[]; state: DemoAdminState }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AdminOrderStatus>("all");
  const [sort, setSort] = useState<AdminOrderSort>("date-desc");
  const [selected, setSelected] = useState<AdminOrder | null>(orders[0] ?? null);
  const [listRevision, setListRevision] = useState(0);
  const [flipOffsets, setFlipOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [settleFlips, setSettleFlips] = useState(false);
  const tableRef = useRef<HTMLTableSectionElement>(null);
  const previousRowRects = useRef(new Map<string, DOMRect>());
  const reduceMotion = useReducedMotion();
  const visibleOrders = useMemo(() => sortOrders(filterOrders(orders, query, status), sort), [orders, query, sort, status]);
  const statusOptions: CustomSelectOption<AdminOrderStatus>[] = [{ value: "all", label: locale === "en" ? "All statuses" : "全部状态" }, ...orderStatuses.map((value) => ({ value, label: getOrderStatusLabel(value, locale) }))];
  const sortOptions: CustomSelectOption<AdminOrderSort>[] = [{ value: "date-desc", label: locale === "en" ? "Latest first" : "最新优先" }, { value: "amount-desc", label: locale === "en" ? "Highest amount" : "金额最高" }];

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

  const cell = (content: React.ReactNode, order: AdminOrder, index: number) => {
    const reposition = flipOffsets[order.publicReference];
    return <motion.div animate={reposition && !settleFlips ? { height: "auto", opacity: 1, x: reposition.x, y: reposition.y } : { height: "auto", opacity: 1, x: 0, y: 0 }} className={styles.rowCell} data-order-row-content={order.publicReference} exit={{ height: 0, opacity: 0, y: -4 }} initial={reduceMotion ? false : { height: 0, opacity: 0, y: 7 }} transition={reposition && !settleFlips || reduceMotion ? { duration: 0 } : { ...rowTransition, delay: index * 0.025 }}>{content}</motion.div>;
  };

  const stateMessage = stateCopy(state, locale);
  const selectedOrder = selected && orders.some((order) => order.publicReference === selected.publicReference) ? selected : orders[0] ?? null;

  if (state !== "ready") return <main className={styles.shell}>
    <aside className={styles.rail}><strong>Modulane</strong><span>{locale === "en" ? "Read-only sandbox" : "Sandbox 只读"}</span><nav aria-label="后台导航"><b>{locale === "en" ? "Orders" : "订单"}</b><span>{locale === "en" ? "Products" : "产品"}</span><span>{locale === "en" ? "Delivery" : "交付"}</span></nav><p>{locale === "en" ? "Real Sandbox data; customer actions are unavailable." : "真实 Sandbox 数据；客户订单操作不可用。"}</p></aside>
    <section className={styles.workspace}><header className={styles.topbar}><div><p>{locale === "en" ? "Orders" : "订单"}</p><h1>{locale === "en" ? "Read-only sandbox" : "Sandbox 只读"}</h1></div><span>{locale === "en" ? "Sandbox dataset" : "Sandbox 数据"}</span></header><div className={styles.state}><p>{locale === "en" ? "Orders" : "订单"}</p><h2>{stateMessage}</h2><span>{locale === "en" ? "No customer records are exposed in this state." : "当前状态不会向浏览器暴露客户记录。"}</span></div></section>
  </main>;

  return <main className={styles.shell}>
    <aside className={styles.rail}><strong>Modulane</strong><span>{locale === "en" ? "Read-only sandbox" : "Sandbox 只读"}</span><nav aria-label="后台导航"><b>{locale === "en" ? "Orders" : "订单"}</b><span>{locale === "en" ? "Products" : "产品"}</span><span>{locale === "en" ? "Delivery" : "交付"}</span></nav><p>{locale === "en" ? "Real Sandbox data; customer actions are unavailable." : "真实 Sandbox 数据；客户订单操作不可用。"}</p></aside>
    <section className={styles.workspace}>
      <header className={styles.topbar}><div><p>{locale === "en" ? "Orders" : "订单"}</p><h1>{locale === "en" ? "Read-only sandbox" : "Sandbox 只读"}</h1></div><div className={styles.topbarActions}><span>{locale === "en" ? "Sandbox dataset" : "Sandbox 数据"}</span><AdminSignOutButton locale={locale} /></div></header>
      <div className={styles.filters}><label><Search aria-hidden="true" size={16} /><span className="srOnly">{locale === "en" ? "Search" : "搜索"}</span><input onChange={(event) => transitionList(() => setQuery(event.target.value))} placeholder={locale === "en" ? "Search orders" : "搜索订单"} value={query} /></label><div className={styles.selectWithIcon}><SlidersHorizontal aria-hidden="true" size={16} /><CustomSelect label={locale === "en" ? "Status" : "状态"} onChange={(value) => transitionList(() => setStatus(value))} options={statusOptions} value={status} /></div><CustomSelect label={locale === "en" ? "Sort orders" : "排序订单"} onChange={(value) => transitionList(() => setSort(value))} options={sortOptions} value={sort} /></div>
      <p className={styles.orderCount}>{locale === "en" ? `${visibleOrders.length} orders` : `${visibleOrders.length} 条订单`}</p>
      <div className={styles.content}>
        <div className={styles.tableWrap}><table><thead><tr><th>{locale === "en" ? "Order" : "订单"}</th><th>{locale === "en" ? "Customer" : "客户"}</th><th>{locale === "en" ? "Items" : "商品"}</th><th>{locale === "en" ? "Status" : "状态"}</th><th>{locale === "en" ? "Amount" : "金额"}</th></tr></thead><tbody ref={tableRef}><AnimatePresence initial={false}>{visibleOrders.map((order, index) => <motion.tr animate={{ opacity: 1 }} className={selectedOrder?.publicReference === order.publicReference ? styles.selected : ""} exit={{ opacity: 0 }} key={order.publicReference} onClick={() => setSelected(order)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(order); } }} tabIndex={0} transition={reduceMotion ? { duration: 0 } : { ...rowTransition, delay: index * 0.025 }} data-order-row={order.publicReference} data-order-status={order.status} data-order-amount={order.totalAmount}><td>{cell(<><strong>{order.publicReference}</strong><span>{formatOrderDate(order.createdAt, locale)}</span></>, order, index)}</td><td>{cell(<>{order.customer}<span>{locale === "en" ? `${itemCount(order)} item${itemCount(order) === 1 ? "" : "s"}` : `${itemCount(order)} 件商品`}</span></>, order, index)}</td><td>{cell(<>{order.items[0]?.displayName ?? (locale === "en" ? "No items" : "无商品")}<span>{order.items.length > 1 ? (locale === "en" ? `+${order.items.length - 1} more` : `另有 ${order.items.length - 1} 项`) : `${order.items[0]?.quantity ?? 0} ×`}</span></>, order, index)}</td><td>{cell(<em className={styles[order.status]}>{getOrderStatusLabel(order.status, locale)}</em>, order, index)}</td><td>{cell(formatOrderAmount(order.totalAmount, order.currency, locale), order, index)}</td></motion.tr>)}</AnimatePresence></tbody></table></div>
        <aside aria-label={locale === "en" ? "Order details" : "订单详情"} className={styles.detail}><AnimatePresence initial={false} mode="popLayout">{selectedOrder && <motion.div animate={{ opacity: 1, x: 0 }} className={styles.detailContent} exit={{ opacity: 0, x: -8 }} initial={reduceMotion ? false : { opacity: 0, x: 10 }} key={selectedOrder.publicReference} transition={getMotionPreset("panel", reduceMotion)}><button aria-label={locale === "en" ? "Clear selected order" : "关闭订单详情"} onClick={() => setSelected(orders[0] ?? null)} type="button"><X aria-hidden="true" size={16} /></button><p>{selectedOrder.publicReference}</p><h2>{selectedOrder.items[0]?.displayName ?? (locale === "en" ? "No items" : "无商品")}</h2><dl><div><dt>{locale === "en" ? "Status" : "状态"}</dt><dd>{getOrderStatusLabel(selectedOrder.status, locale)}</dd></div><div><dt>{locale === "en" ? "Customer" : "客户"}</dt><dd>{selectedOrder.customer}</dd></div><div><dt>{locale === "en" ? "Date" : "日期"}</dt><dd>{formatOrderDate(selectedOrder.createdAt, locale)}</dd></div><div><dt>{locale === "en" ? "Amount" : "金额"}</dt><dd>{formatOrderAmount(selectedOrder.totalAmount, selectedOrder.currency, locale)}</dd></div></dl><div className={styles.detailItems}><strong>{locale === "en" ? "Items" : "商品"}</strong>{selectedOrder.items.map((item) => <span key={`${item.displayName}-${item.quantity}-${item.amount}`}>{item.displayName} · {item.quantity} × {formatOrderAmount(item.amount, selectedOrder.currency, locale)}</span>)}</div><small>{locale === "en" ? "Sandbox data is read-only. Editing, refunds, resend, and downloads are unavailable." : "Sandbox 数据为只读。编辑、退款、重发和下载均不可用。"}</small></motion.div>}</AnimatePresence></aside>
      </div>
    </section>
  </main>;
}
