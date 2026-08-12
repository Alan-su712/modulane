import styles from "../../../../features/admin/AdminLogin.module.css";

export default function AdminLoginLoading() {
  return <main aria-busy="true" className={styles.main}><section className={styles.panel}><p className={styles.eyebrow}>Admin / 登录</p><h1>Loading / 正在加载</h1><p className={styles.intro}>正在准备登录界面。</p></section></main>;
}
