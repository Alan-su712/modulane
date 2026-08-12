"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./SpatialProductStack.module.css";

// Interactive Product Moment：三个真实界面片段构成受控堆叠，滚动关联轻微深度，不接管滚轮
export function SpatialProductStack({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const midY = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const backY = useTransform(scrollYProgress, [0, 1], [8, -8]);
  const zh = locale === "zh";

  return <section className={styles.section} ref={ref}>
    <header className={styles.heading}><p>{zh ? "产品时刻" : "Interactive moment"}</p><h2>{zh ? "不是截图。是能用的界面。" : "Not screenshots. Working interfaces."}</h2></header>
    <div className={styles.stage}>
      <motion.div className={`${styles.card} ${styles.back}`} style={reduceMotion ? undefined : { y: backY }}>
        <ProductPreviewFragment locale={locale} slug="developer-tool-kit" />
      </motion.div>
      <motion.div className={`${styles.card} ${styles.mid}`} style={reduceMotion ? undefined : { y: midY }}>
        <ProductPreviewFragment locale={locale} slug="ai-startup-kit" />
      </motion.div>
      <motion.div className={`${styles.card} ${styles.front}`} style={reduceMotion ? undefined : { y: midY }}>
        <ProductPreviewFragment locale={locale} slug="metric-dashboard" />
      </motion.div>
    </div>
  </section>;
}
