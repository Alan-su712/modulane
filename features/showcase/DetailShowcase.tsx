
import type { Locale } from "../../lib/i18n/locales";
import { SceneBars, SceneCode, SceneIcon, SceneKicker, ScenePill, SceneSparkline, SceneStatus } from "./ShowcasePrimitives";
import { showcaseIdentities, type ShowcaseSlug } from "./showcase-identities";
import styles from "./DetailShowcase.module.css";

type DetailSlug = ShowcaseSlug;

export function DetailShowcase({ locale, slug }: { locale: Locale; slug: DetailSlug }) {
  const zh = locale === "zh";
  const content = detailContent(zh, slug);
  return <section className={styles.surface} data-detail-architecture={showcaseIdentities[slug].detailArchitecture} data-product-identity={slug} data-showcase-surface="detail" data-testid={`detail-showcase-${slug}`}>
    <div className={styles.heading}><SceneKicker>{content.kicker}</SceneKicker><span>{content.index}</span></div>
    {content.render()}
  </section>;
}

function detailContent(zh: boolean, slug: DetailSlug) {
  switch (slug) {
    case "saas-launch-kit": return { kicker: zh ? "发布叙事" : "Launch story", index: "01 / 04", render: () => <LaunchDetail zh={zh} /> };
    case "metric-dashboard": return { kicker: zh ? "分析工作流" : "Analytics workflow", index: "02 / 05", render: () => <MetricDetail zh={zh} /> };
    case "ai-startup-kit": return { kicker: zh ? "生成评估" : "Generation / evaluation", index: "03 / 05", render: () => <AiDetail zh={zh} /> };
    case "developer-tool-kit": return { kicker: zh ? "开发者工作流" : "Developer workflow", index: "04 / 05", render: () => <DeveloperDetail zh={zh} /> };
    case "fintech-launch": return { kicker: zh ? "支付工作流" : "Payment workflow", index: "05 / 05", render: () => <FintechDetail zh={zh} /> };
    case "admin-workspace": return { kicker: zh ? "运营工作流" : "Operations workflow", index: "06 / 06", render: () => <AdminDetail zh={zh} /> };
  }
}

function LaunchDetail({ zh }: { zh: boolean }) {
  return <div className={styles.launchDetail}><div className={styles.launchBrowser}><div className={styles.browserTop}><i /><i /><i /><span>{zh ? "产品发布 / 首页" : "product-launch / home"}</span></div><div className={styles.launchAnnouncement}>{zh ? "新品：将每一次发布变成可复用的系统。" : "New: turn every launch into a reusable system."}</div><div className={styles.launchNav}><strong>MODULANE</strong><span>{zh ? "产品" : "Product"}</span><span>{zh ? "定价" : "Pricing"}</span><span>{zh ? "案例" : "Stories"}</span></div><div className={styles.launchHero}><SceneKicker>{zh ? "发布系统" : "Launch system"}</SceneKicker><h3>{zh ? "让产品故事先于活动开始。" : "Set the product story before the campaign starts."}</h3><p>{zh ? "页面、证明、定价与行动被组织成一个连续的发布体验。" : "Pages, proof, pricing, and action arranged as one launch experience."}</p><div><ScenePill active>{zh ? "开始发布" : "Start launch"}</ScenePill><ScenePill>{zh ? "查看结构" : "View system"}</ScenePill></div></div></div><div className={styles.launchProof}><div><SceneKicker>{zh ? "证明模块" : "Proof modules"}</SceneKicker><SceneBars values={[88, 62, 76]} /></div><div><SceneKicker>{zh ? "响应式状态" : "Responsive states"}</SceneKicker><div className={styles.deviceStates}><span /><span /><span /></div></div><div><SceneKicker>{zh ? "转化路径" : "Conversion path"}</SceneKicker><strong>01 → 02 → 03</strong></div></div></div>;
}

function MetricDetail({ zh }: { zh: boolean }) {
  return <div className={styles.metricDetail}><div className={styles.metricSummary}><div><SceneKicker>{zh ? "分析总览" : "Analytics overview"}</SceneKicker><strong>3,624</strong><span>{zh ? "活跃工作区" : "active workspaces"}</span></div><div><SceneKicker>{zh ? "对比" : "Comparison"}</SceneKicker><strong>+14.2%</strong><SceneStatus>{zh ? "领先" : "Ahead"}</SceneStatus></div><div><SceneKicker>{zh ? "洞察" : "Insight"}</SceneKicker><strong>7</strong><span>{zh ? "待处理信号" : "open signals"}</span></div></div><div className={styles.metricWorkflow}><div className={styles.metricChart}><header><strong>{zh ? "工作流趋势" : "Workflow trend"}</strong><div><ScenePill>{zh ? "7 天" : "7d"}</ScenePill><ScenePill active>{zh ? "30 天" : "30d"}</ScenePill><ScenePill>{zh ? "90 天" : "90d"}</ScenePill></div></header><SceneSparkline points="0,40 12,31 24,36 36,18 48,25 60,12 72,21 84,5 100,14" /></div><div className={styles.metricTable}><SceneKicker>{zh ? "选中行上下文" : "Selected row context"}</SceneKicker><div><strong>{zh ? "核心产品" : "Core product"}</strong><span>+18.6%</span><SceneStatus>{zh ? "稳定" : "Stable"}</SceneStatus></div><div><strong>{zh ? "自助激活" : "Self-serve activation"}</strong><span>+9.4%</span><SceneStatus tone="warning">{zh ? "观察" : "Watch"}</SceneStatus></div></div></div><div className={styles.metricInsight}><SceneIcon>↗</SceneIcon><p>{zh ? "增长主要来自核心产品工作区，建议继续观察自助激活分群。" : "Growth is concentrated in core product workspaces; watch self-serve activation next."}</p></div></div>;
}

function AiDetail({ zh }: { zh: boolean }) {
  return <div className={styles.aiDetail}><aside className={styles.promptLibrary}><SceneKicker>{zh ? "提示词库" : "Prompt library"}</SceneKicker><strong>{zh ? "发布叙事" : "Launch narrative"}</strong><span>{zh ? "产品定位" : "Product positioning"}</span><span>{zh ? "使用场景" : "Use cases"}</span><span>{zh ? "客户证明" : "Customer proof"}</span></aside><div className={styles.generation}><header><div><SceneKicker>{zh ? "生成" : "Generation"}</SceneKicker><strong>{zh ? "精确模式" : "Precise mode"}</strong></div><SceneStatus>{zh ? "就绪" : "Ready"}</SceneStatus></header><p>{zh ? "为产品团队生成一段可以直接进入发布页的叙事。" : "Generate a narrative ready for the product page."}</p><SceneCode lines={["audience = product teams", "tone = precise", "format = launch page"]} /><div className={styles.generationFooter}><ScenePill active>{zh ? "生成输出" : "Generate output"}</ScenePill><span>{zh ? "模型 / stable" : "model / stable"}</span></div></div><div className={styles.aiCompare}><SceneKicker>{zh ? "结果对照" : "Compare outputs"}</SceneKicker><div><strong>A</strong><p>{zh ? "清晰、克制的发布叙事" : "A clear, measured launch narrative"}</p><SceneStatus>{zh ? "88%" : "88% fit"}</SceneStatus></div><div className={styles.compareSelected}><strong>B</strong><p>{zh ? "更偏转化的发布叙事" : "A conversion-led launch narrative"}</p><SceneStatus>{zh ? "92%" : "92% fit"}</SceneStatus></div><div className={styles.evaluation}><SceneKicker>{zh ? "评估" : "Evaluation"}</SceneKicker><SceneBars values={[84, 92, 76]} /></div></div></div>;
}

function DeveloperDetail({ zh }: { zh: boolean }) {
  return <div className={styles.developerDetail}><div className={styles.requestBuilder}><header><div><SceneKicker>{zh ? "请求构建器" : "Request builder"}</SceneKicker><strong>POST /events</strong></div><ScenePill active>200</ScenePill></header><SceneCode lines={["Authorization: Bearer …", "Content-Type: application/json", "{ source: \"app\" }"]} /><div className={styles.requestFooter}><ScenePill>{zh ? "异步" : "Async"}</ScenePill><span>{zh ? "请求已签名" : "Request signed"}</span></div></div><div className={styles.responseInspector}><SceneKicker>{zh ? "响应检查器" : "Response inspector"}</SceneKicker><strong>200 <small>{zh ? "事件已接收" : "event accepted"}</small></strong><SceneCode lines={["event_id: evt_2084", "received_at: 14:28:11Z", "status: processed"]} /></div><div className={styles.developerRail}><div><SceneKicker>{zh ? "文档" : "Docs"}</SceneKicker><span>{zh ? "事件 API" : "Events API"}</span></div><div><SceneKicker>{zh ? "事件日志" : "Event log"}</SceneKicker><span>{zh ? "3 个新事件" : "3 new events"}</span></div><div><SceneKicker>{zh ? "状态" : "API status"}</SceneKicker><SceneStatus>{zh ? "正常" : "Operational"}</SceneStatus></div></div></div>;
}

function FintechDetail({ zh }: { zh: boolean }) {
  return <div className={styles.fintechDetail}><div className={styles.transactionFeed}><header><div><SceneKicker>{zh ? "支付活动" : "Payment activity"}</SceneKicker><strong>{zh ? "最近交易" : "Recent transactions"}</strong></div><ScenePill>{zh ? "全部" : "All"}</ScenePill></header><div><span>INV-2084</span><strong>$2,400</strong><SceneStatus>{zh ? "已确认" : "Confirmed"}</SceneStatus></div><div><span>INV-2081</span><strong>$1,860</strong><SceneStatus tone="warning">{zh ? "审核中" : "Review"}</SceneStatus></div><div><span>INV-2075</span><strong>$930</strong><SceneStatus>{zh ? "已结算" : "Settled"}</SceneStatus></div></div><div className={styles.paymentDetail}><SceneKicker>{zh ? "交易详情" : "Payment detail"}</SceneKicker><strong>$2,400.00</strong><span>INV-2084 · Visa • 4021</span><div className={styles.riskRow}><SceneStatus>{zh ? "低风险" : "Low risk"}</SceneStatus><span>{zh ? "已验证" : "Verified"}</span></div><div className={styles.settlementTimeline}><i /><i /><i /><span>{zh ? "授权" : "Authorized"}</span><span>{zh ? "结算" : "Settled"}</span><span>{zh ? "对账" : "Reconciled"}</span></div></div><div className={styles.fintechControls}><ScenePill active>{zh ? "结算时间线" : "Settlement timeline"}</ScenePill><ScenePill>{zh ? "风控" : "Risk"}</ScenePill><ScenePill>{zh ? "对账" : "Reconciliation"}</ScenePill></div></div>;
}

function AdminDetail({ zh }: { zh: boolean }) {
  return <div className={styles.adminDetail}><aside className={styles.adminNav}><SceneIcon>O</SceneIcon><strong>{zh ? "运营" : "Operations"}</strong><span>{zh ? "订单" : "Orders"}</span><span>{zh ? "队列" : "Queue"}</span><span>{zh ? "权限" : "Roles"}</span></aside><div className={styles.adminQueue}><header><div><SceneKicker>{zh ? "运营队列" : "Operations queue"}</SceneKicker><strong>12 {zh ? "项开放" : "open"}</strong></div><ScenePill active>{zh ? "待处理" : "Open"}</ScenePill></header><div className={styles.adminFilters}><ScenePill>{zh ? "所有角色" : "All roles"}</ScenePill><ScenePill>{zh ? "高优先级" : "Priority"}</ScenePill><ScenePill>{zh ? "今天" : "Today"}</ScenePill></div><div className={styles.adminRows}><div className={styles.adminRowSelected}><strong>{zh ? "访问审核" : "Access review"}</strong><span>R. Chen</span><SceneStatus>{zh ? "就绪" : "Ready"}</SceneStatus></div><div><strong>{zh ? "账单更新" : "Billing update"}</strong><span>A. King</span><SceneStatus tone="warning">{zh ? "审核中" : "Review"}</SceneStatus></div><div><strong>{zh ? "权限变更" : "Role change"}</strong><span>M. Lee</span><SceneStatus>{zh ? "已完成" : "Done"}</SceneStatus></div></div></div><div className={styles.inspector}><SceneKicker>{zh ? "检查器" : "Inspector"}</SceneKicker><strong>{zh ? "访问审核" : "Access review"}</strong><span>{zh ? "负责人" : "Owner"}</span><b>R. Chen</b><span>{zh ? "角色" : "Role"}</span><b>{zh ? "管理员" : "Admin"}</b><ScenePill active>{zh ? "批准" : "Approve"}</ScenePill></div></div>;
}

