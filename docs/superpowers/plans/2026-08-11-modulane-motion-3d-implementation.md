# Modulane Motion 3D Typography Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在保留现有 Phase 1B 商店逻辑的前提下交付统一动效、可撤销购物车反馈、中文 Noto Sans SC 排版与独立可访问的 Spatial Showcase。

**Architecture:** CSS token 控制常规界面动效；CartProvider 产出可撤销的反馈事件；空间页面的 DOM shell 动态加载 R3F scene，并由同一 product mapping 驱动 WebGL 与 fallback。普通路由不引用空间 scene。

**Tech Stack:** Next.js 16、React 19、TypeScript、CSS Modules、Vitest、Playwright、three、@react-three/fiber、@react-three/drei、next/font/google。

## Global Constraints

- 不接 Stripe、Supabase、Resend；不进入 Phase 2；不 Push 或部署。
- Three.js 仅通过 Spatial Showcase 客户端 dynamic import 加载。
- 所有动效必须尊重 `prefers-reduced-motion`。
- 所有新增可见内容须提供 EN/ZH 文案。
- 每项行为先写会失败的测试，再写最小实现并运行测试。

---

### Task 1: 动效 token 与本地化排版基础

**Files:**
- Modify: `app/layout.tsx`, `app/[locale]/layout.tsx`, `app/globals.css`
- Create: `features/motion/motion.ts`, `features/motion/motion.test.ts`

**Interfaces:**
- Produces: `prefersReducedMotion(): boolean` 与统一 CSS token。

- [ ] 写入断言 `prefersReducedMotion` 在无 window 与 reduce media query 下的行为。
- [ ] 运行 `npm.cmd test -- features/motion/motion.test.ts`，确认缺少模块而失败。
- [ ] 以 `matchMedia` 的安全检测实现 helper；在 root layout 加载 Noto Sans SC；通过 locale root 设置语言属性与 zh typography rules。
- [ ] 重新运行该单元测试及 `npm.cmd run typecheck`。
- [ ] 提交 `feat: 建立动效与中文排版基础`。

### Task 2: 购物车反馈、Toast 与可撤销操作

**Files:**
- Modify: `features/cart/cart-reducer.ts`, `features/cart/CartProvider.tsx`, `components/SiteShell.tsx`, `features/cart/CartDrawer.tsx`
- Create: `features/cart/CartFeedback.tsx`, `features/cart/CartFeedback.module.css`
- Test: `features/cart/cart-reducer.test.ts`, `e2e/storefront.spec.ts`

**Interfaces:**
- Produces: `feedback` 事件 `{ slug, replacedCount } | null`、`undoLastAdd()` 与 `clearFeedback()`。

- [ ] 为 add、undo、bundle replace 写 reducer 失败断言。
- [ ] 运行 `npm.cmd test -- features/cart/cart-reducer.test.ts`，确认 feature action 不存在而失败。
- [ ] 以快照记录添加前 items，实现 Undo，使用 `aria-live` toast 和每按钮 Added 状态。
- [ ] 运行 unit 测试与 EN/ZH Playwright toast、Undo、View cart 流程。
- [ ] 提交 `feat: 增加购物车反馈与撤销`。

### Task 3: 常规页面动效接入

**Files:**
- Modify: `components/SiteShell.module.css`, `features/catalog/CatalogTiles.module.css`, `features/live-preview/PreviewPanel.module.css`, `features/preview-lab/PreviewLab.tsx`, `features/preview-lab/PreviewLab.module.css`, `features/license/LicensePage.module.css`, `features/demo-admin/DemoAdmin.module.css`, `components/ProductDetail.module.css`
- Test: `e2e/storefront.spec.ts`

**Interfaces:**
- Consumes: 全局 motion token 与 reduced-motion CSS 覆盖。

- [ ] 为 Preview Lab 选择产品后的 transition wrapper 写失败 E2E 断言。
- [ ] 运行对应 Playwright grep，确认当前没有 transition state 而失败。
- [ ] 使用 CSS transform/opacity/grid rows 实现规定的短动效，不新增 scroll reveal。
- [ ] 用 reduced-motion 模拟运行 E2E，确认切换、FAQ、抽屉与后台依然可用。
- [ ] 提交 `feat: 精修全站交互动效`。

### Task 4: Spatial mapping 与 fallback

**Files:**
- Create: `features/spatial/spatial-products.ts`, `features/spatial/spatial-products.test.ts`, `features/spatial/SpatialFallback.tsx`, `features/spatial/SpatialShowcase.tsx`, `features/spatial/SpatialShowcase.module.css`
- Modify: `components/SiteShell.tsx`, `features/storefront/HomePage.tsx`, `features/preview-lab/PreviewLab.tsx`
- Test: `features/spatial/spatial-products.test.ts`, `e2e/storefront.spec.ts`

**Interfaces:**
- Produces: `spatialProducts`（6 个单品）、`shouldUseSpatialFallback()`、`SpatialShowcase`。

- [ ] 为 6 个 mapping、低能力与无 WebGL fallback 判断写失败测试。
- [ ] 运行 `npm.cmd test -- features/spatial/spatial-products.test.ts`，确认缺少模块而失败。
- [ ] 实现无 WebGL 时仍可选中、查看产品、加入购物车的 DOM Gallery 与信息 rail。
- [ ] 添加 Home、Preview Lab、Footer 入口；运行 unit 和 navigation E2E。
- [ ] 提交 `feat: 增加空间展示回退体验`。

### Task 5: R3F scene 与新路由

**Files:**
- Create: `features/spatial/SpatialScene.tsx`, `app/[locale]/spatial-showcase/page.tsx`
- Modify: `app/sitemap.ts`, `e2e/visual.spec.ts`, `e2e/responsive.spec.ts`
- Test: `e2e/storefront.spec.ts`

**Interfaces:**
- Consumes: `spatialProducts` 与 `SpatialShowcase` selected product state。
- Produces: dynamic client-only scene、受限 orbit/hover/select/focus camera、ESC clear focus。

- [ ] 为 `/en/spatial-showcase` 页面、选择模块、查看产品、加入购物车和 reduced-motion 写失败 E2E。
- [ ] 运行 Playwright grep，确认路由不存在而失败。
- [ ] 安装 three、fiber、drei；以 `dynamic({ ssr: false })` 导入 scene，使用 demand frameloop、DPR 上限与 DOM fallback。
- [ ] 运行页面与移动 E2E，检查普通 Products bundle 不包含 `three` 入口。
- [ ] 提交 `feat: 增加交互式空间展示`。

### Task 6: 最终质量与截图

**Files:**
- Modify: `e2e/visual.spec.ts`, `e2e/storefront.spec.ts`
- Create: `F:/AI-Web-Studio/portfolio-screenshots/modulane-phase1c/*.png`（验收产物，不入 Git）

- [ ] 增加 Home、Products、Preview Lab、Spatial、Cart/Toast 的 EN/ZH 和 390 覆盖。
- [ ] 运行 lint、typecheck、Vitest、Playwright、build。
- [ ] 使用真实 Chromium 检查 390、768、1024、1440、1920、控制台、WebGL、链接和横向溢出。
- [ ] 输出 9 张 1440/390 截图，确认 `.gitignore` 不追踪产物。
- [ ] 提交 `test: 完成 Phase 1C 质量验证`。

## 自检

本计划覆盖动效 token、中文字体、toast/Undo、组合包反馈、Spatial 3D/fallback、性能隔离、移动/reduced-motion、浏览器 QA 和截图。产品信息使用现有 catalog 数据，未引入支付、后端或未授权字体二进制文件。
