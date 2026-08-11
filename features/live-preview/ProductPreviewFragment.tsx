"use client";

import { useState } from "react";

import { getPreviewDefinition } from "./preview-data";
import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import styles from "./PreviewPanel.module.css";

type FragmentProps = {
  slug: ProductSlug;
  compact?: boolean;
  locale?: Locale;
};

export function ProductPreviewFragment({ slug, compact = false, locale = "en" }: FragmentProps) {
  const definition = getPreviewDefinition(slug);
  const density = compact ? styles.compact : "";

  switch (definition.fragment) {
    case "metrics":
      return <MetricsFragment compact={compact} density={density} locale={locale} />;
    case "ai-workflow":
      return <AiWorkflowFragment compact={compact} density={density} locale={locale} />;
    case "admin":
      return <AdminFragment compact={compact} density={density} locale={locale} />;
    case "developer":
      return <DeveloperFragment density={density} locale={locale} />;
    case "fintech":
      return <FintechFragment density={density} locale={locale} />;
    case "collection":
      return <CollectionFragment density={density} locale={locale} />;
    default:
      return <LaunchFragment density={density} locale={locale} />;
  }
}

function MetricsFragment({ compact, density, locale }: { compact: boolean; density: string; locale: Locale }) {
  const [period, setPeriod] = useState("30d");

  return (
    <div className={`${styles.fragment} ${styles.metrics} ${density}`} data-preview-fragment="metrics">
      <div className={styles.fragmentHeader}><strong>{locale === "zh" ? "指标概览" : "Metrics overview"}</strong>{!compact && <div className={styles.filterGroup}><button className={period === "7d" ? styles.activeFilter : ""} onClick={() => setPeriod("7d")} type="button">{locale === "zh" ? "7天" : "7d"}</button><button className={period === "30d" ? styles.activeFilter : ""} onClick={() => setPeriod("30d")} type="button">{locale === "zh" ? "30天" : "30d"}</button></div>}</div>
      <div className={styles.kpis}><div><span>{locale === "zh" ? "活跃" : "Active"}</span><strong>{period === "7d" ? "842" : "3,624"}</strong></div><div><span>{locale === "zh" ? "增长" : "Growth"}</span><strong>+14.2%</strong></div><div><span>{locale === "zh" ? "状态" : "Signal"}</span><strong>{locale === "zh" ? "稳定" : "Stable"}</strong></div></div>
      <div className={styles.microChart}><span>{locale === "zh" ? "工作流趋势" : "Workflow trend"}</span><svg aria-label={locale === "zh" ? "工作流趋势" : "Workflow trend"} viewBox="0 0 380 90"><polyline fill="none" points="0,72 36,60 72,68 108,35 144,53 180,40 216,55 252,20 288,35 324,14 380,26" stroke="currentColor" strokeWidth="3" /></svg></div>
      <div className={styles.table}><div><span>{locale === "zh" ? "工作区" : "Workspace"}</span><span>{locale === "zh" ? "状态" : "Status"}</span><span>{locale === "zh" ? "负责人" : "Owner"}</span></div><div><strong>{locale === "zh" ? "核心产品" : "Core product"}</strong><span>{locale === "zh" ? "审核中" : "Review"}</span><span>{locale === "zh" ? "设计" : "Design"}</span></div>{!compact && <div><strong>{locale === "zh" ? "新手流程" : "Onboarding"}</strong><span>{locale === "zh" ? "就绪" : "Ready"}</span><span>{locale === "zh" ? "增长" : "Growth"}</span></div>}</div>
    </div>
  );
}

function AiWorkflowFragment({ compact, density, locale }: { compact: boolean; density: string; locale: Locale }) {
  const [refined, setRefined] = useState(false);

  return (
    <div className={`${styles.fragment} ${styles.aiWorkflow} ${density}`} data-preview-fragment="ai-workflow">
      <div className={styles.fragmentHeader}><strong>{locale === "zh" ? "提示词工作区" : "Prompt workspace"}</strong><span>{refined ? (locale === "zh" ? "已优化" : "Refined") : (locale === "zh" ? "草稿" : "Draft")}</span></div>
      <div className={styles.aiColumns}><div><span>{locale === "zh" ? "输入" : "INPUT"}</span><p>{locale === "zh" ? "将产品研究整理为清晰的发布叙事。" : "Turn product research into a clear launch narrative."}</p><button onClick={() => setRefined((value) => !value)} type="button">{refined ? (locale === "zh" ? "重置" : "Reset") : (locale === "zh" ? "优化" : "Refine")}</button></div><div><span>{locale === "zh" ? "输出" : "OUTPUT"}</span><strong>{refined ? (locale === "zh" ? "围绕购买意图组织的更沉稳发布故事。" : "A calmer launch story, structured around buyer intent.") : (locale === "zh" ? "为清晰交付而打造的聚焦发布叙事。" : "A focused launch story for teams shipping with clarity.")}</strong>{!compact && <small>{locale === "zh" ? "模型状态 / 就绪" : "Model state / ready"}</small>}</div></div>
    </div>
  );
}

function AdminFragment({ compact, density, locale }: { compact: boolean; density: string; locale: Locale }) {
  return (
    <div className={`${styles.fragment} ${styles.admin} ${density}`} data-preview-fragment="admin">
      <aside><strong>{locale === "zh" ? "工作区" : "Workspace"}</strong><span>{locale === "zh" ? "队列" : "Queue"}</span><span>{locale === "zh" ? "成员" : "People"}</span><span>{locale === "zh" ? "规则" : "Rules"}</span></aside>
      <div><div className={styles.fragmentHeader}><strong>{locale === "zh" ? "运营队列" : "Operations queue"}</strong><span>{locale === "zh" ? "12 项开放" : "12 open"}</span></div><div className={styles.table}><div><span>{locale === "zh" ? "请求" : "Request"}</span><span>{locale === "zh" ? "负责人" : "Owner"}</span><span>{locale === "zh" ? "状态" : "Status"}</span></div><div><strong>{locale === "zh" ? "访问审核" : "Access review"}</strong><span>R. Chen</span><em>{locale === "zh" ? "就绪" : "Ready"}</em></div>{!compact && <div><strong>{locale === "zh" ? "账单更新" : "Billing update"}</strong><span>A. King</span><em>{locale === "zh" ? "审核中" : "Review"}</em></div>}</div></div>
    </div>
  );
}

function LaunchFragment({ density, locale }: { density: string; locale: Locale }) {
  return <div className={`${styles.fragment} ${styles.launch} ${density}`} data-preview-fragment="launch"><div className={styles.fragmentHeader}><strong>{locale === "zh" ? "发布页面" : "Launch page"}</strong><span>{locale === "zh" ? "01 / 系统" : "01 / system"}</span></div><h3>{locale === "zh" ? "在活动开始前，先确立产品叙事。" : "Set the product narrative before the campaign starts."}</h3><div className={styles.launchRows}><i /><i /><i /></div></div>;
}

function DeveloperFragment({ density, locale }: { density: string; locale: Locale }) {
  return <div className={`${styles.fragment} ${styles.developer} ${density}`} data-preview-fragment="developer"><div className={styles.fragmentHeader}><strong>API console</strong><span>POST /events</span></div><code><span>200</span>{"  "}{locale === "zh" ? "事件已接收" : "event accepted"}<br />{"{ "}source: &quot;app&quot;{" }"}</code><div className={styles.launchRows}><i /><i /></div></div>;
}

function FintechFragment({ density, locale }: { density: string; locale: Locale }) {
  return <div className={`${styles.fragment} ${styles.fintech} ${density}`} data-preview-fragment="fintech"><div className={styles.fragmentHeader}><strong>{locale === "zh" ? "支付活动" : "Payment activity"}</strong><span>USD</span></div><div><strong>$24,680.00</strong><em>{locale === "zh" ? "已结算" : "Settled"}</em></div><div className={styles.ledger}><span>{locale === "zh" ? "结算" : "Settlement"}</span><span>{locale === "zh" ? "今天" : "Today"}</span><span>{locale === "zh" ? "已确认" : "Confirmed"}</span></div></div>;
}

function CollectionFragment({ density, locale }: { density: string; locale: Locale }) {
  return <div className={`${styles.fragment} ${styles.collection} ${density}`} data-preview-fragment="collection"><div className={styles.fragmentHeader}><strong>{locale === "zh" ? "全部模块" : "All modules"}</strong><span>06 / 06</span></div><div><i /><i /><i /><i /><i /><i /></div></div>;
}
