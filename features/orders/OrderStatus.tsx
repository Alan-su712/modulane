import Link from "next/link";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import type { OrderStatus as OrderStatusValue } from "../../lib/orders/domain";
import type { CustomerOrderDto } from "../../lib/orders/dto";
import { formatOrderAmount, formatOrderDate, getOrderStatusLabel } from "../../lib/orders/presentation";
import styles from "./OrderStatus.module.css";

const statusProgress: Record<OrderStatusValue, number> = {
  pending: 0,
  checkout_created: 1,
  paid: 2,
  delivery_pending: 2,
  delivered: 3,
  failed: 1,
  cancelled: 1,
};

export function OrderStatus({ locale, order }: { locale: Locale; order: CustomerOrderDto }) {
  const isZh = locale === "zh";
  const progress = statusProgress[order.status];
  const isException = order.status === "failed" || order.status === "cancelled";
  const nextAction = order.status === "delivered"
    ? (isZh ? "订单已完成交付。" : "This order has been delivered.")
    : order.status === "paid" || order.status === "delivery_pending"
      ? (isZh ? "支付已确认，接下来会发送交付信息。" : "Payment is confirmed. Delivery information will follow.")
      : order.status === "checkout_created"
        ? (isZh ? "结算已创建，等待支付确认。" : "Checkout is ready and waiting for payment confirmation.")
        : order.status === "pending"
          ? (isZh ? "订单已创建，等待进入结算。" : "Your order has been created and is waiting for checkout.")
          : (isZh ? "如需继续，请联系支持并提供订单公开编号。" : "Contact support with this public reference if you need help.");

  return <main className={styles.page}>
    <section className={styles.panel} aria-labelledby="order-status-title">
      <header className={styles.header}>
        <p className={styles.eyeline}>{isZh ? "订单追踪" : "Order tracking"}</p>
        <h1 id="order-status-title">{isException ? (isZh ? "订单需要处理" : "Your order needs attention") : (isZh ? "订单进度" : "Your order is in progress")}</h1>
        <p className={styles.intro}>{nextAction}</p>
        <p className={styles.reference}><span>{isZh ? "公开编号" : "Public reference"}</span><code>{order.publicReference}</code></p>
      </header>

      <ol className={`${styles.progress} ${isException ? styles.progressException : ""}`} aria-label={isZh ? "订单进度" : "Order progress"}>
        {[isZh ? "订单已创建" : "Order created", isZh ? "结算已创建" : "Checkout ready", isZh ? "支付与交付" : "Payment & delivery"].map((label, index) => <li className={index < progress ? styles.progressDone : index === progress ? styles.progressCurrent : ""} key={label}><span aria-hidden="true">{index + 1}</span><strong>{label}</strong></li>)}
      </ol>

      <dl className={styles.summary}>
        <div><dt>{isZh ? "订单编号" : "Order number"}</dt><dd>{order.publicReference}</dd></div>
        <div><dt>{isZh ? "当前状态" : "Current status"}</dt><dd><span className={`${styles.status} ${styles[order.status]}`}>{getOrderStatusLabel(order.status, locale)}</span></dd></div>
        <div><dt>{isZh ? "创建时间" : "Created"}</dt><dd>{formatOrderDate(order.createdAt, locale)}</dd></div>
        <div><dt>{isZh ? "合计" : "Total"}</dt><dd>{formatOrderAmount(order.totalAmount, order.currency, locale)}</dd></div>
      </dl>

      <section className={styles.items}>
        <div className={styles.sectionHeading}><p>{isZh ? "订单内容" : "Order contents"}</p><h2>{isZh ? "已选择的产品" : "Selected products"}</h2></div>
        <div className={styles.itemHeader}><span>{isZh ? "产品" : "Product"}</span><span>{isZh ? "数量" : "Qty"}</span><span>{isZh ? "金额" : "Amount"}</span></div>
        {order.items.map((item) => <div className={styles.item} key={`${item.displayName}-${item.quantity}-${item.amount}`}><strong>{item.displayName}</strong><span>{item.quantity}</span><span>{formatOrderAmount(item.amount, order.currency, locale)}</span></div>)}
      </section>

      <section className={styles.nextStep}><div><p>{isZh ? "下一步" : "Next step"}</p><strong>{nextAction}</strong></div><span>{isZh ? "订单公开编号可用于支持查询。" : "Keep the public reference for support questions."}</span></section>

      <div className={styles.footer}><div className={styles.total}><span>{isZh ? "合计" : "Total"}</span><strong>{formatOrderAmount(order.totalAmount, order.currency, locale)}</strong></div><Link href={localePath(locale, "/products")}>{isZh ? "继续浏览产品" : "Browse products"}</Link></div>
    </section>
  </main>;
}
