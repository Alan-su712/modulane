"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { ProductPreviewFragment } from "../live-preview/ProductPreviewFragment";
import styles from "./HeroSpatialPreview.module.css";

// 用已有真实 UI fragments 构成 3–4 层 spatial planes：
// front product surface (Metrics) / secondary angled surface (AI) / metadata rail / floating control (Admin compact)
export function HeroSpatialPreview({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 60, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 60, damping: 18 });
  const frontX = useTransform(rotateY, (v) => v * 16);
  const frontY = useTransform(rotateX, (v) => v * 12);
  const backX = useTransform(rotateY, (v) => v * 30);
  const backY = useTransform(rotateX, (v) => v * 22);

  function bindPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion || compact || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 6);
    rx.set(-py * 6);
  }

  function resetPointer() {
    if (reduceMotion) return;
    rx.set(0);
    ry.set(0);
  }

  return (
    <div className={styles.stage} onPointerMove={bindPointerMove} onPointerLeave={resetPointer} ref={frameRef}>
      <div className={styles.ambient} aria-hidden="true" />
      <motion.div className={styles.frame} style={{ perspective: 1200, rotateX, rotateY }}>
        <motion.div className={styles.planeFront} style={compact ? undefined : { x: frontX, y: frontY }}>
          <ProductPreviewFragment locale={locale} slug="metric-dashboard" />
        </motion.div>
        <motion.div className={styles.planeSecondary} style={compact ? undefined : { x: backX, y: backY }}>
          <ProductPreviewFragment compact locale={locale} slug="ai-startup-kit" />
        </motion.div>
        <div className={styles.planeRail} aria-hidden="true">
          <span>{locale === "zh" ? "工作流" : "Workflow"}</span>
          <span>{locale === "zh" ? "12 项开放" : "12 open"}</span>
          <span>{locale === "zh" ? "就绪" : "Ready"}</span>
        </div>
        <motion.div className={styles.planeControl} style={compact ? undefined : { x: frontX, y: frontY }}>
          <ProductPreviewFragment compact locale={locale} slug="admin-workspace" />
        </motion.div>
      </motion.div>
    </div>
  );
}
