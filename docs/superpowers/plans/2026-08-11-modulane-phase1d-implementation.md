# Modulane Phase 1D Final Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成 Modulane P1 最终视觉、动效、控件、空间展厅、移动端与交付封版。

**Architecture:** 以语义 token 和共享交互 primitive 为基础，DOM 动效只在需要中断连续性的表面使用 Motion，3D 相机由单一 CameraControls 状态机管理。桌面 WebGL 与移动二维降级共享产品选择、详情和购物车数据。

**Tech Stack:** Next.js 16、React 19、TypeScript、CSS Modules、Motion for React、React Three Fiber、Drei、Vitest、Testing Library、Playwright。

## Global Constraints

- 不进入 Stripe、Supabase、Resend、Push 或部署。
- 保留既有业务逻辑、产品目录、路由与 Warm Neutral + Ink + Signal Green 方向。
- 不修改其他已有项目源码；跨项目只创建质量规范文件。
- 新行为必须先有失败测试，并实际完成桌面、移动、英文、中文和 reduced-motion 浏览器验收。

---

### Task 1: UI quality rules 与设计系统

**Files:**
- Create: `F:\AI-Web-Studio\docs\UI_QUALITY_STANDARD.md`
- Modify: `F:\AI-Web-Studio\AGENTS.md`
- Modify: `styles/tokens.css`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: surface、inset、font 与 motion 语义 token，供后续全部组件使用。

- [ ] 写入跨项目 UI 硬性门槛并检查没有技术栈冲突。
- [ ] 添加 surface、structure、signal、data、inset 与字体角色 token。
- [ ] 运行 `npm.cmd run lint` 和 `npm.cmd run typecheck`。
- [ ] 提交 `feat: 建立 P1 最终设计系统`。

### Task 2: 字体、颜色与 Product Detail 间距

**Files:**
- Modify: `app/[locale]/layout.tsx`
- Modify: `lib/i18n/typography.ts`
- Modify: `lib/i18n/typography.test.ts`
- Modify: `components/ProductDetail.module.css`
- Modify: `features/storefront/HomePage.module.css`

**Interfaces:**
- Produces: `getLocaleTypography(locale)` 的 display/body 角色映射。

- [ ] 先扩展 typography 测试，要求 EN 与 ZH 返回不同 display/body 角色并运行到失败。
- [ ] 接入 Instrument Sans、Sora、Noto Serif SC 与 Noto Sans SC。
- [ ] 使用 inset token 修复详情页、首页和中文 H1。
- [ ] 运行测试、lint、typecheck 并提交 `feat: 完善品牌字体与内容层级`。

### Task 3: Custom Select 与 nested menu

**Files:**
- Create: `components/controls/CustomSelect.tsx`
- Create: `components/controls/CustomSelect.module.css`
- Create: `components/controls/CustomSelect.test.tsx`
- Modify: `features/catalog/ProductCatalog.tsx`
- Modify: `features/demo-admin/DemoAdmin.tsx`
- Modify: `components/SiteShell.tsx`
- Modify: `components/SiteShell.module.css`

**Interfaces:**
- Produces: `CustomSelect<T>({label,value,options,onChange})` 与共享 products menu 内容结构。

- [ ] 先写键盘、Escape、选中与 disabled 测试并运行到失败。
- [ ] 实现 listbox、roving focus、click-outside 和移动表面。
- [ ] 替换 Products 和 Demo Admin 全部可见原生 select。
- [ ] 重建 Products nested menu 并更新端到端定位器。
- [ ] 运行测试、lint、typecheck 并提交 `feat: 建立品牌化菜单与选择器`。

### Task 4: Motion 系统与购物反馈

**Files:**
- Create: `features/motion/presets.ts`
- Modify: `features/motion/motion.test.ts`
- Modify: `components/SiteShell.tsx`
- Modify: `features/cart/CartToast.tsx`
- Modify: `features/cart/CartToast.module.css`
- Modify: `features/cart/CartDrawer.tsx`
- Modify: `features/preview-lab/PreviewLab.tsx`
- Modify: `features/license/LicensePage.tsx`

**Interfaces:**
- Produces: micro、menu、control、panel、drawer、layout、hero、spatialFocus presets。

- [ ] 先扩展 presets 与连续购物反馈测试并运行到失败。
- [ ] 安装 Motion 并实现 interruptible enter/exit/layout transitions。
- [ ] 优化 cart count、toast 更新、drawer、Preview switch 与 FAQ。
- [ ] 完成快速操作与 reduced-motion 自动化测试。
- [ ] 提交 `feat: 建立可中断动效与成熟购物反馈`。

### Task 5: Kinetic Modular Gallery

**Files:**
- Modify: `features/spatial/spatial-products.ts`
- Modify: `features/spatial/spatial-products.test.ts`
- Rewrite: `features/spatial/SpatialScene.tsx`
- Modify: `features/spatial/SpatialShowcase.tsx`
- Modify: `features/spatial/SpatialShowcase.module.css`
- Modify: `features/spatial/SpatialShowcase.test.tsx`

**Interfaces:**
- Produces: `focusProduct(slug | null)`、overview/focus presets 与统一产品专属模块映射。

- [ ] 先测试六个弧线位置、唯一 visual identity、focusPosition/focusTarget 与 overview。
- [ ] 使用 CameraControls 替换 OrbitControls 与手写 camera lerp。
- [ ] 实现 pointer capture、click/drag threshold、软地面、plinth、阴影和六种 UI 模块。
- [ ] 保持 Canvas 单实例并为 rail 内容提供布局过渡。
- [ ] 增加 drag、快速 A-B-C focus、Escape、无闪屏和同 API 测试。
- [ ] 提交 `feat: 重建动力模块化空间展厅`。

### Task 6: 移动端与无障碍收口

**Files:**
- Modify: `features/storefront/HomePage.module.css`
- Modify: `features/spatial/SpatialShowcase.module.css`
- Modify: `features/cart/CartToast.module.css`
- Modify: `features/cart/CartDrawer.module.css`
- Modify: `app/globals.css`
- Modify: `e2e/responsive.spec.ts`

**Interfaces:**
- Produces: 390 专用 hero、toast、cart sheet 与 spatial guided fallback。

- [ ] 先增加 390 overflow、关键 CTA 可见和 fallback 可操作测试并运行到失败。
- [ ] 调整中文 H1、hero composition、toast safe area 与触点。
- [ ] 验证键盘、focus-visible 和 reduced motion 功能完整。
- [ ] 提交 `fix: 收口移动端与无障碍体验`。

### Task 7: 最终 QA、媒体与交接

**Files:**
- Modify: `e2e/storefront.spec.ts`
- Modify: `e2e/phase1c.spec.ts`
- Create: `docs/CODEX_HANDOFF.md`
- Write outside repo: `F:\AI-Web-Studio\portfolio-screenshots\modulane-phase1d\*`

**Interfaces:**
- Produces: 两段验收视频、十四张截图、P1 交接文档和干净工作区。

- [ ] 运行 motion stress、空间 drag/focus、菜单/选择器与购物车端到端测试。
- [ ] 运行 `npm.cmd run lint`、`npm.cmd run typecheck`、`npm.cmd test`、`npm.cmd run test:e2e`、`npm.cmd run build`。
- [ ] 检查 console、hydration、WebGL、broken links 与 horizontal overflow。
- [ ] 录制 desktop/mobile 视频并生成十四张指定截图。
- [ ] 写入 `docs/CODEX_HANDOFF.md`，提交 `docs: 封版 P1 并补充交接资料`。
- [ ] 核验 `git status --short` 为空，停止，不 Push、不部署、不进入 Phase 2。
