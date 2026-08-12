import type { Locale } from "../../lib/i18n/locales";
import { formatOrderAmount, formatOrderDate, getOrderStatusLabel } from "../../lib/orders/presentation";
import type { CustomerOrderDto } from "../../lib/orders/dto";
import styles from "./OrderStatus.module.css";

export function OrderStatus({ locale, order }: { locale: Locale; order: CustomerOrderDto }) {
  const isZh = locale === "zh";

  return <main className={styles.page}>
    <section className={styles.panel}>
      <header className={styles.header}>
        <p className={styles.eyeline}>{isZh ? "订单状态" : "Order status"}</p>
        <h1>{isZh ? "订单状态" : "Order status"}</h1>
        <p className={styles.reference}>{order.publicReference}</p>
      </header>

      <dl className={styles.summary}>
        <div><dt>{isZh ? "订单编号" : "Order number"}</dt><dd>{order.publicReference}</dd></div>
        <div><dt>{isZh ? "订单状态" : "Status"}</dt><dd><span className={`${styles.status} ${styles[order.status]}`}>{getOrderStatusLabel(order.status, locale)}</span></dd></div>
        <div><dt>{isZh ? "创建时间" : "Created"}</dt><dd>{formatOrderDate(order.createdAt, locale)}</dd></div>
        <div><dt>{isZh ? "总计" : "Total"}</dt><dd>{formatOrderAmount(order.totalAmount, order.currency, locale)}</dd></div>
      </dl>

      <section className={styles.items}>
        <h2>{isZh ? "商品" : "Items"}</h2>
        <div className={styles.itemHeader}><span>{isZh ? "商品" : "Product"}</span><span>{isZh ? "数量" : "Quantity"}</span><span>{isZh ? "金额" : "Amount"}</span></div>
        {order.items.map((item) => <div className={styles.item} key={`${item.displayName}-${item.quantity}-${item.amount}`}><span>{item.displayName}</span><span>{item.quantity}</span><span>{formatOrderAmount(item.amount, order.currency, locale)}</span></div>)}
      </section>

      <div className={styles.total}><span>{isZh ? "总计" : "Total"}</span><strong>{formatOrderAmount(order.totalAmount, order.currency, locale)}</strong></div>
    </section>
  </main>;
}
