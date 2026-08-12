import Link from "next/link";

import styles from "../components/StatePage.module.css";

export default function Forbidden() {
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyebrow}>403 · Admin</p><h1 className={styles.title}>Forbidden</h1><p className={styles.detail}>当前 Supabase Auth 用户没有 Demo Admin 权限。</p><Link className={styles.link} href="/en">返回首页</Link></section></main>;
}
