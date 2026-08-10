"use client";

import { useState } from "react";

import { getPreviewDefinition } from "./preview-data";
import type { ProductSlug } from "../../lib/catalog/types";
import styles from "./PreviewPanel.module.css";

type FragmentProps = {
  slug: ProductSlug;
  compact?: boolean;
};

export function ProductPreviewFragment({ slug, compact = false }: FragmentProps) {
  const definition = getPreviewDefinition(slug);
  const density = compact ? styles.compact : "";

  switch (definition.fragment) {
    case "metrics":
      return <MetricsFragment compact={compact} density={density} />;
    case "ai-workflow":
      return <AiWorkflowFragment compact={compact} density={density} />;
    case "admin":
      return <AdminFragment compact={compact} density={density} />;
    case "developer":
      return <DeveloperFragment density={density} />;
    case "fintech":
      return <FintechFragment density={density} />;
    case "collection":
      return <CollectionFragment density={density} />;
    default:
      return <LaunchFragment density={density} />;
  }
}

function MetricsFragment({ compact, density }: { compact: boolean; density: string }) {
  const [period, setPeriod] = useState("30d");

  return (
    <div className={`${styles.fragment} ${styles.metrics} ${density}`} data-preview-fragment="metrics">
      <div className={styles.fragmentHeader}><strong>Metrics overview</strong>{!compact && <div className={styles.filterGroup}><button className={period === "7d" ? styles.activeFilter : ""} onClick={() => setPeriod("7d")} type="button">7d</button><button className={period === "30d" ? styles.activeFilter : ""} onClick={() => setPeriod("30d")} type="button">30d</button></div>}</div>
      <div className={styles.kpis}><div><span>Active</span><strong>{period === "7d" ? "842" : "3,624"}</strong></div><div><span>Growth</span><strong>+14.2%</strong></div><div><span>Signal</span><strong>Stable</strong></div></div>
      <div className={styles.microChart}><span>Workflow trend</span><svg aria-label="Workflow trend" viewBox="0 0 380 90"><polyline fill="none" points="0,72 36,60 72,68 108,35 144,53 180,40 216,55 252,20 288,35 324,14 380,26" stroke="currentColor" strokeWidth="3" /></svg></div>
      <div className={styles.table}><div><span>Workspace</span><span>Status</span><span>Owner</span></div><div><strong>Core product</strong><span>Review</span><span>Design</span></div>{!compact && <div><strong>Onboarding</strong><span>Ready</span><span>Growth</span></div>}</div>
    </div>
  );
}

function AiWorkflowFragment({ compact, density }: { compact: boolean; density: string }) {
  const [refined, setRefined] = useState(false);

  return (
    <div className={`${styles.fragment} ${styles.aiWorkflow} ${density}`} data-preview-fragment="ai-workflow">
      <div className={styles.fragmentHeader}><strong>Prompt workspace</strong><span>{refined ? "Refined" : "Draft"}</span></div>
      <div className={styles.aiColumns}><div><span>INPUT</span><p>Turn product research into a clear launch narrative.</p><button onClick={() => setRefined((value) => !value)} type="button">{refined ? "Reset" : "Refine"}</button></div><div><span>OUTPUT</span><strong>{refined ? "A calmer launch story, structured around buyer intent." : "A focused launch story for teams shipping with clarity."}</strong>{!compact && <small>Model state / ready</small>}</div></div>
    </div>
  );
}

function AdminFragment({ compact, density }: { compact: boolean; density: string }) {
  return (
    <div className={`${styles.fragment} ${styles.admin} ${density}`} data-preview-fragment="admin">
      <aside><strong>Workspace</strong><span>Queue</span><span>People</span><span>Rules</span></aside>
      <div><div className={styles.fragmentHeader}><strong>Operations queue</strong><span>12 open</span></div><div className={styles.table}><div><span>Request</span><span>Owner</span><span>Status</span></div><div><strong>Access review</strong><span>R. Chen</span><em>Ready</em></div>{!compact && <div><strong>Billing update</strong><span>A. King</span><em>Review</em></div>}</div></div>
    </div>
  );
}

function LaunchFragment({ density }: { density: string }) {
  return <div className={`${styles.fragment} ${styles.launch} ${density}`} data-preview-fragment="launch"><div className={styles.fragmentHeader}><strong>Launch page</strong><span>01 / system</span></div><h3>Set the product narrative before the campaign starts.</h3><div className={styles.launchRows}><i /><i /><i /></div></div>;
}

function DeveloperFragment({ density }: { density: string }) {
  return <div className={`${styles.fragment} ${styles.developer} ${density}`} data-preview-fragment="developer"><div className={styles.fragmentHeader}><strong>API console</strong><span>POST /events</span></div><code><span>200</span>{"  "}event accepted<br />{"{ "}source: &quot;app&quot;{" }"}</code><div className={styles.launchRows}><i /><i /></div></div>;
}

function FintechFragment({ density }: { density: string }) {
  return <div className={`${styles.fragment} ${styles.fintech} ${density}`} data-preview-fragment="fintech"><div className={styles.fragmentHeader}><strong>Payment activity</strong><span>USD</span></div><div><strong>$24,680.00</strong><em>Settled</em></div><div className={styles.ledger}><span>Settlement</span><span>Today</span><span>Confirmed</span></div></div>;
}

function CollectionFragment({ density }: { density: string }) {
  return <div className={`${styles.fragment} ${styles.collection} ${density}`} data-preview-fragment="collection"><div className={styles.fragmentHeader}><strong>All modules</strong><span>06 / 06</span></div><div><i /><i /><i /><i /><i /><i /></div></div>;
}
