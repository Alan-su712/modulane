import type { Locale } from "../../lib/i18n/locales";
import { SceneKicker, SceneStatus } from "../showcase/ShowcasePrimitives";
import styles from "./HomeWorkflow.module.css";

const nodes = [
  { en: "Input", zh: "\u8f93\u5165", body: { en: "Brief", zh: "\u9700\u6c42" } },
  { en: "Process", zh: "\u5904\u7406", body: { en: "Compose", zh: "\u7ec4\u5408" } },
  { en: "Signal", zh: "\u4fe1\u53f7", body: { en: "Measure", zh: "\u5ea6\u91cf" } },
  { en: "Decision", zh: "\u51b3\u7b56", body: { en: "Review", zh: "\u5ba1\u6838" } },
  { en: "Output", zh: "\u8f93\u51fa", body: { en: "Ship", zh: "\u4ea4\u4ed8" } },
] as const;

export function WorkflowComposition({ locale }: { locale: Locale }) {
  const zh = locale === "zh";

  return <section className={styles.section} data-testid="home-workflow-composition" data-workflow="input-process-signal-decision-output">
    <header className={styles.heading}><div><p>{zh ? "\u5de5\u4f5c\u6d41\u7ec4\u5408" : "Workflow composition"}</p><h2>{zh ? "\u4ece\u8f93\u5165\u5230\u4ea4\u4ed8\uff0c\u6bcf\u4e00\u6b65\u90fd\u80fd\u88ab\u770b\u89c1\u3002" : "From input to output, every step stays visible."}</h2></div><span>{zh ? "\u62bd\u8c61\u7684\u7cfb\u7edf\u9aa8\u67b6" : "An abstract system skeleton"}</span></header>
    <div className={styles.canvas}>
      <div className={styles.axis} aria-hidden="true" />
      <div className={styles.nodes}>{nodes.map((node, index) => <div className={styles.node} data-testid="workflow-node" key={node.en}>
        <div className={styles.nodeTop}><SceneKicker>0{index + 1}</SceneKicker><SceneStatus>{index < 3 ? (zh ? "\u6d3b\u52a8" : "Active") : (zh ? "\u5c31\u7eea" : "Ready")}</SceneStatus></div>
        <strong>{zh ? node.zh : node.en}</strong>
        <span>{zh ? node.body.zh : node.body.en}</span>
      </div>)}</div>
    </div>
  </section>;
}
