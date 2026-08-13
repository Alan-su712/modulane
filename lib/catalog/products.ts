import type { Product, ProductSlug } from "./types";

export const products: Product[] = [
  {
    slug: "saas-launch-kit",
    kind: "single",
    price: 59,
    currency: "USD",
    category: { en: "Marketing template", zh: "营销官网模板" },
    name: { en: "SaaS Launch Kit", zh: "SaaS 发布套件" },
    summary: {
      en: "A clear starting point for product-led SaaS launches.",
      zh: "为产品驱动型 SaaS 发布提供清晰的起点。",
    },
    included: { en: ["Landing pages", "Pricing blocks", "Product sections"], zh: ["落地页面", "定价区块", "产品区块"] },
    technologies: ["Next.js", "React", "CSS"],
  },
  {
    slug: "metric-dashboard",
    kind: "single",
    price: 79,
    currency: "USD",
    category: { en: "Analytics UI kit", zh: "数据分析 UI 套件" },
    name: { en: "Metric Dashboard", zh: "指标仪表盘" },
    summary: {
      en: "A focused workspace for product metrics and operational signals.",
      zh: "用于产品指标与运营信号的专注工作区。",
    },
    included: { en: ["KPI views", "Data table", "Filter states"], zh: ["KPI 视图", "数据表格", "筛选状态"] },
    technologies: ["React", "Charts", "CSS"],
  },
  {
    slug: "ai-startup-kit",
    kind: "single",
    price: 69,
    currency: "USD",
    category: { en: "Product template", zh: "产品官网模板" },
    name: { en: "AI Startup Kit", zh: "AI 创业套件" },
    summary: {
      en: "A composed product site for teams bringing AI workflows to market.",
      zh: "面向将 AI 工作流推向市场的团队打造的产品网站。",
    },
    included: { en: ["Product pages", "Use-case layouts", "Pricing pages"], zh: ["产品页面", "使用场景布局", "定价页面"] },
    technologies: ["Next.js", "React", "CSS"],
  },
  {
    slug: "developer-tool-kit",
    kind: "single",
    price: 59,
    currency: "USD",
    category: { en: "Developer template", zh: "开发者模板" },
    name: { en: "Developer Tool Kit", zh: "开发者工具套件" },
    summary: {
      en: "A practical site system for tools made by and for developers.",
      zh: "为开发者打造、服务开发者的实用网站系统。",
    },
    included: { en: ["Documentation layouts", "API sections", "Changelog pages"], zh: ["文档布局", "API 区块", "更新日志页面"] },
    technologies: ["Next.js", "MDX-ready", "CSS"],
  },
  {
    slug: "fintech-launch",
    kind: "single",
    price: 69,
    currency: "USD",
    category: { en: "Fintech template", zh: "金融科技模板" },
    name: { en: "Fintech Launch", zh: "金融科技发布模板" },
    summary: {
      en: "A measured product presence for financial technology teams.",
      zh: "为金融科技团队提供克制、可信的产品展示。",
    },
    included: { en: ["Trust pages", "Product flows", "Pricing layouts"], zh: ["信任页面", "产品流程", "定价布局"] },
    technologies: ["Next.js", "React", "CSS"],
  },
  {
    slug: "admin-workspace",
    kind: "single",
    price: 79,
    currency: "USD",
    category: { en: "Admin UI kit", zh: "后台管理 UI 套件" },
    name: { en: "Admin Workspace", zh: "后台工作台" },
    summary: {
      en: "A dense but readable system for operational administration.",
      zh: "为运营管理打造的高密度、易读系统。",
    },
    included: { en: ["Navigation rails", "Tables", "Detail panels"], zh: ["导航栏", "表格", "详情面板"] },
    technologies: ["React", "Data tables", "CSS"],
  },
  {
    slug: "all-access-bundle",
    kind: "bundle",
    price: 249,
    currency: "USD",
    category: { en: "Complete collection", zh: "完整组合" },
    name: { en: "Modulane All-Access Bundle", zh: "计划通" },
    summary: {
      en: "Every Modulane product in one commercial license collection, with future product releases and updates included.",
      zh: "一次获得全部 Modulane 产品、商业授权，以及未来新增产品与更新。",
    },
    included: { en: ["All six products", "Commercial license", "Future product releases and updates"], zh: ["全部六个产品", "商业授权", "未来产品与更新"] },
    technologies: ["All products"],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === (slug as ProductSlug));
}
