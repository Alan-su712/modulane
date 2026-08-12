import styles from "../../../../features/orders/OrderStatus.module.css";

export default function OrderStatusLoading() {
  return <main aria-busy="true" className={styles.page}><section className={styles.panel}><header className={styles.header}><p className={styles.eyeline}>Order tracking / 订单追踪</p><h1>Loading / 正在加载</h1><p className={styles.intro}>Preparing the current order state / 正在准备订单状态。</p></header></section></main>;
}
