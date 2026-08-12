import Link from "next/link";

import styles from "../../../../components/StatePage.module.css";

export default function OrderStatusNotFound() {
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyebrow}>Order reference / 订单编号</p><h1 className={styles.title}>Order not found</h1><p className={styles.detail}>未找到与此公开编号对应的订单。</p><Link className={styles.link} href="/en">Back to Modulane / 返回 Modulane</Link></section></main>;
}
