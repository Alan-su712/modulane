# Modulane 产品视觉身份去重实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在不触碰商业、订单、支付、后端和 AI 集成的前提下，为六个产品建立可区分的展示身份，并将 Home Hero、Products、Bundle、Product Detail 与 Preview Lab 的完整场景去重。

**Architecture:** 低层展示原语集中在 `features/showcase`，目录场景与详情场景分别拥有独立组件；二者只复用状态点、hairline、代码行、微型图表等原语，不复用完整场景。Bundle 使用独立的 System Map，Preview Lab 使用独立的 Metric Sandbox 和 SaaS Sandbox。

**Tech Stack:** Next.js App Router、React 19、TypeScript、CSS Modules、Vitest、Testing Library、Playwright、Motion。

## Global Constraints

- 只修改 Home Hero、Products catalog、All-Access Bundle、六个 Product Detail、Preview Lab 及其直接展示组件、样式、本地确定性数据和测试。
- 禁止修改 Cart、Checkout、Stripe、Webhook、Supabase、Database、Orders、Admin Auth、Resend、pricing、AI Integration。
- 可以复用 implementation primitives；不得复用 complete presentation scenes。
- 不引入外部图片、网络素材、随机数据或新依赖；展示资产使用 React、CSS、SVG 和本地确定性数据。
- 保持 EN/ZH、Light/Dark、桌面与 390px 响应式可读；不产生页面级横向溢出。
- 当前分支保持 `phase-3a-visual-foundation`；不 push、不 merge、不 tag。

---

### Task 1: 产品身份场景与 Home Hero

**Files:**
- Create: `features/showcase/ShowcasePrimitives.tsx`
- Create: `features/showcase/ShowcasePrimitives.module.css`
- Create: `features/showcase/CatalogShowcase.tsx`
- Create: `features/showcase/CatalogShowcase.module.css`
- Create: `features/showcase/DetailShowcase.tsx`
- Create: `features/showcase/DetailShowcase.module.css`
- Modify: `features/storefront/HeroSpatialPreview.tsx`
- Modify: `features/storefront/HeroSpatialPreview.module.css`
- Modify: `features/catalog/ProductCatalog.tsx`
- Modify: `components/ProductDetail.tsx`
- Test: `features/showcase/showcase-identities.test.tsx`
- Test: `features/storefront/HeroSpatialPreview.test.tsx`

**Interfaces:**
- `CatalogShowcase({ locale, slug })` 输出 `data-showcase-surface="catalog"` 和 `data-product-identity={slug}`。
- `DetailShowcase({ locale, slug })` 输出 `data-showcase-surface="detail"` 和产品专属 architecture 标记。
- `ShowcasePrimitives` 只提供标签、状态点、线条、代码行、微型 SVG 图表和数值格式化等低层原语。

- [ ] **Step 1: 写失败测试**

  为六个 slug 断言目录场景的 `data-scene` 分别为 `website`、`cockpit`、`prompt-result`、`request-response`、`settlement`、`operations`；详情场景分别包含 `launch-story`、`analytics-workflow`、`ai-workflow`、`developer-workflow`、`fintech-workflow`、`admin-workflow`。同时断言场景树内没有 `data-preview-fragment`。

  为 Home Hero 断言 `Workflow`、`12 open`、`Ready` 不存在，且存在 `data-home-brand-composite`。

- [ ] **Step 2: 运行失败测试**

  运行：`npx.cmd vitest run features/showcase/showcase-identities.test.tsx features/storefront/HeroSpatialPreview.test.tsx`

  预期：旧实现因模块不存在或仍显示旧 workflow 浮标而失败。

- [ ] **Step 3: 实现最小场景**

  用六个独立 JSX 分支实现目录和详情的 signature scene；共享原语只处理低层视觉结构。将 Home Hero 改成中央品牌组合、系统连接线和六个能力节点，保留轻量 pointer/parallax 与 reduced-motion 静态降级，不再导入 `ProductPreviewFragment`。

- [ ] **Step 4: 运行通过测试**

  运行同一 Vitest 命令，并运行 `npm.cmd run typecheck`。

- [ ] **Step 5: 提交第一块**

  `git add features/showcase features/storefront/HeroSpatialPreview.tsx features/storefront/HeroSpatialPreview.module.css features/storefront/HeroSpatialPreview.test.tsx features/catalog/ProductCatalog.tsx components/ProductDetail.tsx`，提交 `feat: 定义六个产品视觉身份`。

---

### Task 2: Bundle System Map

**Files:**
- Create: `features/catalog/SystemMap.tsx`
- Create: `features/catalog/SystemMap.module.css`
- Modify: `features/catalog/AllAccessPage.tsx`
- Modify: `features/catalog/AllAccessPage.module.css`
- Test: `features/catalog/SystemMap.test.tsx`

**Interfaces:**
- `SystemMap({ locale })` 输出 `data-bundle-system-map`、六个 `data-system-module` 和四个商业覆盖标签。

- [ ] **Step 1: 写失败测试**

  断言六个模块存在、四个覆盖信息可见，并断言 `data-preview-fragment`、六个空 `i` 方块和旧 collection skeleton 不存在。

- [ ] **Step 2: 运行失败测试**

  运行：`npx.cmd vitest run features/catalog/SystemMap.test.tsx`

  预期：旧 Bundle collection fragment 不满足 System Map 语义。

- [ ] **Step 3: 实现最小 System Map**

  使用中央 shared foundation、周围六个带独特符号/微片段的模块、连接线和 release stream；在移动端改为可读的两列/单列关系，不用 2×3 空块。

- [ ] **Step 4: 运行通过测试**

  运行 System Map 测试、All-Access 相关测试和 `npm.cmd run typecheck`。

- [ ] **Step 5: 提交第二块**

  `git add features/catalog/SystemMap.tsx features/catalog/SystemMap.module.css features/catalog/SystemMap.test.tsx features/catalog/AllAccessPage.tsx features/catalog/AllAccessPage.module.css`，提交 `feat: 重建计划通系统地图`。

---

### Task 3: Preview Lab 两个 Live Sandbox

**Files:**
- Create: `features/preview-lab/preview-lab-data.ts`
- Create: `features/preview-lab/PreviewLab.module.css`
- Modify: `features/preview-lab/PreviewLab.tsx`
- Modify: `features/preview-lab/PreviewLab.test.tsx`
- Modify: `e2e/spatial-interaction.spec.ts`

**Interfaces:**
- Metric Sandbox 控制：`7d | 30d | 90d`、segment、workspace、row selection、reset；控制改变 KPI、chart、table 和 detail state。
- SaaS Sandbox 控制：hero style、theme、billing、CTA、announcement；控制实时改变 landing preview。

- [ ] **Step 1: 写失败测试**

  断言 Preview Lab 只有 Metric Dashboard Sandbox 与 SaaS Launch Kit Sandbox，旧产品 rail 不存在；点击时间段、segment、row、reset 和至少四个 SaaS 控件后，真实预览文本/数据状态改变。

- [ ] **Step 2: 运行失败测试**

  运行：`npx.cmd vitest run features/preview-lab/PreviewLab.test.tsx`。

  预期：旧 Spatial Studio 仍出现六产品轨道，且没有两个 Sandbox 控件。

- [ ] **Step 3: 实现确定性 Sandbox**

  删除 Preview Lab 对 `ProductPreviewFragment` 和六产品 rail 的依赖；用专属本地数据实现两个独立交互场景。保留 `/spatial-showcase` 的既有 redirect，不修改真实 Demo Admin。

- [ ] **Step 4: 运行通过测试**

  运行 Preview Lab 单元测试、`e2e/spatial-interaction.spec.ts` 和 `npm.cmd run typecheck`。

- [ ] **Step 5: 提交第三块**

  `git add features/preview-lab features/preview-lab/PreviewLab.tsx e2e/spatial-interaction.spec.ts`，提交 `feat: 重建 Preview Lab 交互沙盒`。

---

### Task 4: 展示层回归、截图与最终验证

**Files:**
- Modify: `e2e/visual.spec.ts`
- Modify: `e2e/responsive.spec.ts` only when new selectors require it
- Modify: relevant presentation tests only
- Create outside repository: screenshot matrix under `P3_SCREENSHOT_DIR`

- [ ] **Step 1: 补齐 presentation regression**

  覆盖 Bundle placeholder absent、Home workflow badge absent、Preview Lab old rail absent、两种 Sandbox 控件可用、六个 identity marker 正确。

- [ ] **Step 2: 运行 targeted browser QA**

  运行主页、目录、Bundle、六个详情页、Preview Lab 的 EN/ZH 桌面与 390px 检查；记录 URL、viewport、theme、overflow、console 和截图路径。

- [ ] **Step 3: 运行截图视觉批评**

  对照矩阵逐项回答：六个身份是否可区分、Bundle 是否仍像 placeholder、目录是否仍像重复卡片、详情是否仍像同一模板、Preview Lab 是否提供独有行为、隐藏标题能否识别产品类型。任一项为否则先修复再继续。

- [ ] **Step 4: 最终回归**

  依次运行：`npm.cmd run typecheck`、`npm.cmd run lint`、`npm.cmd test`、`npm.cmd run build`；检查 `git diff --name-only` 不包含冻结范围文件。

- [ ] **Step 5: 最终状态检查**

  运行：`git status --short; git log --oneline -5`，确认未跟踪用户文件未被暂存，当前分支仍为 `phase-3a-visual-foundation`，不 push、不 merge、不 tag。
