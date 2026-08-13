"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import type { PointerEvent } from "react";

import type { Locale } from "../../lib/i18n/locales";
import styles from "./HeroSpatialPreview.module.css";

export function HeroSpatialPreview({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 60, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 60, damping: 18 });
  const frontX = useTransform(rotateY, (value) => value * 10);
  const frontY = useTransform(rotateX, (value) => value * 8);
  const backX = useTransform(rotateY, (value) => value * 18);
  const backY = useTransform(rotateX, (value) => value * 14);

  function bindPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 5);
    rx.set(-py * 5);
  }

  function resetPointer() {
    if (reduceMotion) return;
    rx.set(0);
    ry.set(0);
  }

  const nodes = [
    ["01", locale === "zh" ? "发布" : "Launch"],
    ["02", locale === "zh" ? "分析" : "Analytics"],
    ["03", locale === "zh" ? "AI 工作流" : "AI workflow"],
    ["04", locale === "zh" ? "开发者" : "Developer"],
    ["05", locale === "zh" ? "交易" : "Fintech"],
    ["06", locale === "zh" ? "运营" : "Operations"],
  ] as const;

  return (
    <div className={styles.stage} data-testid="home-brand-composite" onPointerMove={bindPointerMove} onPointerLeave={resetPointer} ref={frameRef}>
      <div className={styles.ambient} aria-hidden="true" />
      <motion.div className={styles.frame} style={{ perspective: 1200, rotateX, rotateY }}>
        <motion.div className={styles.brandPanel} style={{ x: frontX, y: frontY }}>
          <div className={styles.brandHeader}><span>MODULANE / SYSTEM</span><strong>{locale === "zh" ? "一套产品系统" : "ONE PRODUCT SYSTEM"}</strong></div>
          <div className={styles.brandCore}><span className={styles.coreMark}>M</span><div><span>{locale === "zh" ? "共享基础" : "Shared foundation"}</span><strong>{locale === "zh" ? "从界面到工作流" : "Interfaces to workflows"}</strong></div></div>
          <div className={styles.systemLine} aria-hidden="true" />
          <div className={styles.brandNodes}>{nodes.map(([index, label]) => <div key={index}><i aria-hidden="true" /><span>{index}</span><strong>{label}</strong></div>)}</div>
          <div className={styles.brandFooter}><span>{locale === "zh" ? "一个商业授权" : "ONE COMMERCIAL LICENSE"}</span><span>{locale === "zh" ? "未来产品与更新" : "FUTURE RELEASES"}</span><span>{locale === "zh" ? "六个产品" : "06 PRODUCTS"}</span></div>
        </motion.div>
        <motion.div className={styles.systemCard} style={{ x: backX, y: backY }} aria-hidden="true"><span>RELEASE STREAM</span><div /><div /><div /></motion.div>
      </motion.div>
    </div>
  );
}