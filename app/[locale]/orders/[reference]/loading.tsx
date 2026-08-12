import styles from "../../../../features/orders/OrderStatus.module.css";

export default function OrderStatusLoading() {
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyeline}>Order status / 订单状态</p><h1>Loading / 正在加载</h1></section></main>;
}
