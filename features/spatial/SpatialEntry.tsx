import Link from "next/link";
import { ArrowRight, Boxes } from "lucide-react";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import styles from "./SpatialEntry.module.css";

export function SpatialEntry({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const zh = locale === "zh";
  return <section className={`${styles.entry} ${compact ? styles.compact : ""}`}>
    <Boxes aria-hidden="true" size={compact ? 22 : 30} />
    <div><p>{zh ? "空间展示" : "Spatial Showcase"}</p><h2>{zh ? "在空间中比较产品界面。" : "Compare product interfaces in space."}</h2></div>
    <Link href={localePath(locale, "/spatial-showcase")}>{zh ? "进入空间展示" : "Enter Spatial Showcase"}<ArrowRight aria-hidden="true" size={15} /></Link>
  </section>;
}
