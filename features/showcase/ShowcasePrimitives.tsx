import type { ReactNode } from "react";

import styles from "./ShowcasePrimitives.module.css";

export function SceneKicker({ children }: { children: ReactNode }) {
  return <span className={styles.kicker}>{children}</span>;
}

export function SceneStatus({ children, tone = "signal" }: { children: ReactNode; tone?: "signal" | "neutral" | "warning" }) {
  return <span className={`${styles.status} ${styles[tone]}`}><i aria-hidden="true" />{children}</span>;
}

export function ScenePill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return <span className={`${styles.pill} ${active ? styles.pillActive : ""}`}>{children}</span>;
}

export function SceneBars({ values = [72, 48, 84, 58] }: { values?: number[] }) {
  return <div className={styles.bars} aria-hidden="true">{values.map((value, index) => <i key={`${value}-${index}`} style={{ "--bar-size": `${value}%` } as React.CSSProperties} />)}</div>;
}

export function SceneSparkline({ points = "0,28 12,24 24,26 36,12 48,18 60,10 72,20 84,6 100,12" }: { points?: string }) {
  return <svg aria-hidden="true" className={styles.sparkline} preserveAspectRatio="none" viewBox="0 0 100 32"><polyline fill="none" points={points} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>;
}

export function SceneCode({ lines }: { lines: string[] }) {
  return <div className={styles.code}>{lines.map((line, index) => <code key={`${line}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span>{line}</code>)}</div>;
}

export function SceneIcon({ children }: { children: ReactNode }) {
  return <span className={styles.icon} aria-hidden="true">{children}</span>;
}

