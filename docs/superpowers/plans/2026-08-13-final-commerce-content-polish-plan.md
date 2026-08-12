# P3 最终商业与内容润色实施计划

> **面向代理执行者：** 按任务逐项执行，使用测试先行；所有步骤都必须保持项目现有双语、CSS Modules、Next.js App Router 和业务冻结边界。

**目标：** 完成最终商业展示润色和用户主动六单品升级计划通，同时通过浏览器和全量回归验收。

**架构：** 使用一个纯函数从稳定商品键和目录价格派生 Bundle Recommendation；使用一个 `switch-to-bundle` reducer action 一次性完成六单品替换。Cart Drawer 与 Review Order 使用共享展示组件，License、Order Status、SiteShell 和路由只做局部 presentation 改动。

**技术栈：** Next.js 16、React 19、TypeScript、CSS Modules、Motion、Vitest、Testing Library、Playwright。

## 全局约束

- 只使用稳定 `ProductSlug`，禁止基于 display name 判断六个单品。
- `individualTotal`、`bundleTotal`、`savings` 必须来自 `lib/catalog/products.ts` 动态计算。
- 只有 `switch-to-bundle` action 可以执行本轮六单品到 Bundle 的升级替换。
- 不修改 Stripe、Webhook、Supabase、数据库、Resend、Auth、订单、支付确认、邮件、价格源和 API 合约。
- 不修改 AI Integration，不删除 Bundle 路由，不加入 SLA、24/7 支持、退款承诺或 DLC 文案。
- 保留 `.reasonix/`、`reasonix.toml`、`scripts/.tmp-tpl.mjs`，不加入提交。

### 任务 1：购物车推荐纯函数与原子 reducer action

**文件：**

- 新建：`features/cart/bundle-recommendation.ts`
- 新建：`features/cart/bundle-recommendation.test.ts`
- 修改：`features/cart/cart-reducer.ts`
- 修改：`features/cart/cart-reducer.test.ts`
- 修改：`features/cart/CartProvider.tsx`
- 修改：`features/cart/CartProvider.test.tsx`

**步骤：**

- [ ] 先写测试：五个单品无推荐；六个单品推荐；已有 Bundle 无推荐；金额为目录动态值；`switch-to-bundle` 一次得到一个 Bundle 和旧单品撤销快照。
- [ ] 运行 `npm.cmd test -- features/cart/bundle-recommendation.test.ts features/cart/cart-reducer.test.ts features/cart/CartProvider.test.tsx`，确认因纯函数和 action 尚不存在而失败。
- [ ] 实现 `getBundleRecommendation(items: readonly ProductSlug[])`，使用 `products.filter(item => item.kind === "single")` 和 `getProduct("all-access-bundle")` 计算结果。
- [ ] 新增 `CartAction` 的 `switch-to-bundle` 分支；无有效完整集合时返回原状态，有效时一次返回 `["all-access-bundle"]`、`bundle-switched` 反馈和旧项目 `undoItems`。
- [ ] 在 `CartProvider` 暴露 `switchToBundle()`，通过单一 dispatch 触发 action；不先 remove 再 add。
- [ ] 重跑上述 targeted tests，确认通过后再进入共享展示组件。

### 任务 2：共享 Bundle Recommendation 展示与 Cart Drawer

**文件：**

- 新建：`features/cart/BundleRecommendation.tsx`
- 新建：`features/cart/BundleRecommendation.module.css`
- 新建：`features/cart/BundleRecommendation.test.tsx`
- 修改：`features/cart/CartDrawer.tsx`
- 修改：`features/cart/CartDrawer.module.css`
- 修改：`features/cart/CartToast.tsx`
- 修改：`features/cart/CartToast.test.tsx`

**步骤：**

- [ ] 先写 EN/ZH、单一推荐槽、Switch 和 Keep 行为测试。
- [ ] 运行测试确认共享组件和新的 Bundle switched 文案失败。
- [ ] 实现紧凑 editorial recommendation：小标签、正文、三行 hairline 金额对比、主按钮和次按钮；不使用 Modal，不阻塞结算。
- [ ] Cart Drawer 根据 `getBundleRecommendation(items)` 显示推荐；Keep 只关闭当前 Drawer 展示，关闭并重新打开后重新可见。
- [ ] Switch 调用 `switchToBundle()`，不执行多个 action；Cart count、subtotal 和单一 Toast 随 reducer 最终状态更新。
- [ ] 更新 Toast 支持 `bundle-switched`，明确显示切换成功并保留 Undo。
- [ ] 运行组件和 reducer targeted tests。

### 任务 3：Review Order 推荐与商业页面一致性

**文件：**

- 修改：`features/checkout/ReviewOrder.tsx`
- 修改：`features/checkout/ReviewOrder.module.css`
- 新建或修改：`features/checkout/ReviewOrder.test.tsx`
- 修改：`features/catalog/AllAccessPage.tsx`
- 修改：`features/catalog/AllAccessPage.test.tsx`（如现有测试存在）

**步骤：**

- [ ] 先补六单品显示推荐、Keep 不改购物车、Switch 后只显示 Bundle 的测试。
- [ ] 运行 targeted tests 确认失败。
- [ ] 在 Review Order 中使用共享推荐组件，采用更克制的 compact 样式，不弹窗、不阻塞表单。
- [ ] 更新 Bundle detail 的未来产品、更新和维护版本文案，使其与 License、Mega Menu 一致。
- [ ] 运行 Review Order 与 Bundle tests。

### 任务 4：Order Status 和 License presentation

**文件：**

- 修改：`features/orders/OrderStatus.tsx`
- 修改：`features/orders/OrderStatus.module.css`
- 修改：`features/orders/OrderStatus.test.tsx`
- 修改：`features/license/LicensePage.tsx`
- 修改：`features/license/LicensePage.module.css`
- 修改：`features/license/LicensePage.test.tsx`

**步骤：**

- [ ] 先补 Order Status 三步统一轨道、圆角 CTA、License 六条 FAQ、授权概览和 Bundle action 的测试。
- [ ] 运行 targeted tests 确认新结构测试失败。
- [ ] Order Status 使用 22–24px 主 surface、16px 统一 progress outer、10–12px 控件；不把三步拆成三张卡。
- [ ] License 使用一个 22–24px summary surface、双栏 FAQ/right rail、hairline rows 和真实授权内容；移除突兀深绿实心 Bundle panel。
- [ ] 运行订单和 License targeted tests。

### 任务 5：导航、Mega Menu 与 Preview legacy route

**文件：**

- 修改：`components/SiteShell.tsx`
- 修改：`components/SiteShell.module.css`
- 修改：`app/[locale]/preview-lab/page.tsx`
- 修改：`app/[locale]/spatial-showcase/page.tsx`
- 修改：`app/sitemap.ts`（如 legacy route 不应继续出现在公开 sitemap）
- 修改：`e2e/storefront.spec.ts`

**步骤：**

- [ ] 先补导航中无独立 Bundle、Mega Menu 权益双语、Preview 无 Spatial CTA 和 Spatial 重定向测试。
- [ ] 运行对应单元或端到端测试确认失败。
- [ ] 删除桌面和移动 Primary Nav 的独立 Bundle link，保留 Featured/catalog/footer 发现路径。
- [ ] 在现有 Mega Menu Featured 区加入轻量 Future releases entitlement，不改变外层组成和 24px 圆角。
- [ ] 从 Preview Lab 页面移除 `SpatialEntry`，将 Spatial legacy route 重定向到 Preview Lab，并更新对应 metadata/sitemap。
- [ ] 运行导航和路由 targeted tests。

### 任务 6：浏览器 QA、全量回归和本地提交

**验证范围：**

- 真实浏览器：1440、1024、390；EN/ZH；light/dark。
- Order Status、License、Mega Menu、六单品 Cart Drawer、Review Order、Preview Lab、移动导航和 Spatial redirect。

**步骤：**

- [ ] 用 Codex Browser/IAB 先检查页面身份、非空、无框架错误层、控制台错误、截图和核心交互。
- [ ] 执行购物车序列：加入 1–5 无推荐，加入第 6 个出现推荐，Keep 保持六项，进入 Review Order 仍有提醒，返回 Cart 后 Switch 变为一个 Bundle。
- [ ] 使用本机浏览器补齐 1440/1024/390 截图，保存到仓库外，并检查 EN/ZH 泄漏、横向溢出、焦点和 reduced motion。
- [ ] 运行 `npm.cmd test`、`npm.cmd run typecheck`、`npm.cmd run lint`、`npm.cmd run build`。
- [ ] 运行 `git diff --check`、`git status --short`，确认三个原有未跟踪文件未被加入。
- [ ] 创建本地提交，不 push、merge 或 tag。
