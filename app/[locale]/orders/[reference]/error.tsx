"use client";

import styles from "../../../../features/orders/OrderStatus.module.css";

export default function OrderStatusError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className={styles.page}><section className={styles.panel} role="alert"><header className={styles.header}><p className={styles.eyeline}>Order tracking / 订单追踪</p><h1>Unable to load / 暂时无法加载</h1><p className={styles.intro}>Try again later / 请稍后重试。</p></header><button className={styles.retry} onClick={() => reset()} type="button">Try again / 重试</button></section></main>;
}
