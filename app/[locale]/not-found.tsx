import Link from "next/link";

import styles from "../../components/StatePage.module.css";

export default function LocaleNotFound() {
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyebrow}>404 · Modulane</p><h1 className={styles.title}>页面未找到</h1><p className={styles.detail}>你访问的页面不在当前产品系统中。</p><Link className={styles.link} href="/en">返回 Modulane</Link></section></main>;
}
