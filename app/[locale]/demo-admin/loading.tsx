import styles from "../../../features/demo-admin/DemoAdmin.module.css";

export default function DemoAdminLoading() {
  return <main aria-busy="true" className={styles.shell}><section className={styles.workspace}><header className={styles.topbar}><div><p>Orders / 订单</p><h1>Loading / 正在加载</h1></div></header></section></main>;
}
