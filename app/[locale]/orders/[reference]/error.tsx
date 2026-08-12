"use client";

import styles from "../../../../features/orders/OrderStatus.module.css";

export default function OrderStatusError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyeline}>Order status / 订单状态</p><h1>Unable to load / 暂时无法加载</h1><p>Try again later / 请稍后重试。</p><button onClick={() => reset()} type="button">Try again / 重试</button></section></main>;
}
