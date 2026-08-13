import type { Locale } from "../../lib/i18n/locales";
import { showcaseIdentities, type ShowcaseSlug } from "./showcase-identities";
import styles from "./DetailNarrative.module.css";

type Narrative = { en: { eyebrow: string; title: string; lanes: Array<[string, string]> }; zh: { eyebrow: string; title: string; lanes: Array<[string, string]> } };

const narratives: Record<ShowcaseSlug, Narrative> = {
  "saas-launch-kit": { en: { eyebrow: "Launch architecture", title: "A launch story that moves from proof to action.", lanes: [["01 / Story", "Hero, announcement, and positioning establish the product narrative."], ["02 / Proof", "Customer proof, metrics, and responsive states keep the story credible."], ["03 / Conversion", "Pricing and CTA modules close the path without breaking the visual rhythm."]] }, zh: { eyebrow: "发布架构", title: "从证明到行动，发布故事清晰可见。", lanes: [["01 / 故事", "Hero、公告与定位先建立产品叙事。"], ["02 / 证明", "客户案例、指标与响应状态让故事可信。"], ["03 / 转化", "价格与 CTA 模块收束路径，同时保持视觉节奏。"]] } },
  "metric-dashboard": { en: { eyebrow: "Analytics architecture", title: "Every signal has a range, a segment, and a next action.", lanes: [["01 / Compare", "KPI cards frame the change before the chart explains it."], ["02 / Filter", "Segments and time ranges keep the same dataset decision-ready."], ["03 / Inspect", "Table rows open context so a signal can become a workflow."]] }, zh: { eyebrow: "分析架构", title: "每个信号都有范围、分群与下一步动作。", lanes: [["01 / 比较", "KPI 卡片先定义变化，再由图表解释原因。"], ["02 / 筛选", "分群与时间范围让同一组数据始终可以支持决策。"], ["03 / 检查", "表格行展开上下文，让信号转化为工作流。"]] } },
  "ai-startup-kit": { en: { eyebrow: "AI workflow architecture", title: "Prompt, generation, evaluation, and handoff in one loop.", lanes: [["01 / Prompt", "A focused prompt workspace keeps intent explicit."], ["02 / Generate", "Multiple outputs sit side by side for direct comparison."], ["03 / Evaluate", "Fit scores and handoff states make the result shippable."]] }, zh: { eyebrow: "AI 工作流架构", title: "提示词、生成、评估与交付处在同一循环。", lanes: [["01 / 提示", "集中的提示词工作区让意图始终明确。"], ["02 / 生成", "多个输出并排展示，便于直接比较。"], ["03 / 评估", "适配度与交付状态让结果可以落地。"]] } },
  "developer-tool-kit": { en: { eyebrow: "Developer architecture", title: "Requests, responses, events, and logs stay on one technical plane.", lanes: [["01 / Build", "API docs and request builders make the first call concrete."], ["02 / Inspect", "Response details surface status, payload, and timing."], ["03 / Observe", "Event logs and API health close the operational loop."]] }, zh: { eyebrow: "开发者架构", title: "请求、响应、事件与日志保持在同一技术平面。", lanes: [["01 / 构建", "API 文档与请求构建器让第一次调用变得具体。"], ["02 / 检查", "响应详情展示状态、负载与耗时。"], ["03 / 观测", "事件日志与 API 健康共同完成运营闭环。"]] } },
  "fintech-launch": { en: { eyebrow: "Fintech architecture", title: "Transaction confidence is shown as a sequence, not a single status.", lanes: [["01 / Transact", "Payment activity makes every amount and state legible."], ["02 / Risk", "Risk checks and verification add confidence before settlement."], ["03 / Reconcile", "Settlement and reconciliation complete the money movement."]] }, zh: { eyebrow: "金融架构", title: "交易信心通过完整序列呈现，而不是单一状态。", lanes: [["01 / 交易", "支付活动让每个金额与状态都清晰可读。"], ["02 / 风控", "风险检查与验证在结算前增加信心。"], ["03 / 对账", "结算与对账完成资金流动的全部闭环。"]] } },
  "admin-workspace": { en: { eyebrow: "Operations architecture", title: "Queue, filters, table, inspector, and roles form one control surface.", lanes: [["01 / Queue", "Open work is prioritized before it reaches an owner."], ["02 / Inspect", "A selected row exposes the detail needed to act."], ["03 / Govern", "Roles and approval states keep the operation accountable."]] }, zh: { eyebrow: "运营架构", title: "队列、筛选、表格、检查器与角色组成一个控制面。", lanes: [["01 / 队列", "开放工作先被排序，然后才分配给负责人。"], ["02 / 检查", "选中行展开执行动作所需的详情。"], ["03 / 治理", "角色与审批状态让每个运营动作可追踪。"]] } },
};

export function DetailNarrative({ locale, slug }: { locale: Locale; slug: ShowcaseSlug }) {
  const copy = narratives[slug][locale];
  return <section className={styles.narrative} data-detail-alignment="editorial-grid" data-detail-narrative={showcaseIdentities[slug].detailArchitecture} data-product-identity={slug} data-testid={"detail-narrative-" + slug}>
    <header><p>{copy.eyebrow}</p><h2>{copy.title}</h2></header>
    <div className={styles.lanes}>{copy.lanes.map(([label, body]) => <article data-narrative-lane="true" key={label}><span>{label}</span><p>{body}</p></article>)}</div>
  </section>;
}
