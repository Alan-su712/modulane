import Link from "next/link";

import styles from "../components/StatePage.module.css";

export default function NotFound() {
  return <main className={styles.page}><section className={styles.panel}><p className={styles.eyebrow}>404 · Modulane</p><h1 className={styles.title}>Page not found</h1><p className={styles.detail}>The page you requested is not part of this product system.</p><Link className={styles.link} href="/en">Back to Modulane</Link></section></main>;
}
