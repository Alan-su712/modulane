import Link from "next/link";
import { ArrowRight, Boxes } from "lucide-react";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import styles from "./SpatialEntry.module.css";

export function SpatialEntry({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const zh = locale === "zh";
  return <section className={`${styles.entry} ${compact ? styles.compact : ""}`}>
    <Boxes aria-hidden="true" size={compact ? 22 : 30} />
    <div><p>{zh ? "空间体验" : "Spatial Experience"}</p><h2>{zh ? "在可聚焦的空间系统中浏览产品界面。" : "Move between focused product interfaces."}</h2></div>
    <Link href={localePath(locale, "/spatial-showcase")}>{zh ? "进入空间体验" : "Explore spatial experience"}<ArrowRight aria-hidden="true" size={15} /></Link>
  </section>;
}
