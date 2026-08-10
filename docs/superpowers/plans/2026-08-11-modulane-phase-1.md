# Modulane 第一阶段实施计划

> 面向执行代理：按任务逐项实施；每一项都先写失败测试，再写最小实现，并在通过验证后提交。

**目标：** 构建可公开展示的 Modulane 双语数字产品商店第一阶段，含模块化产品展示、真实交互预览、购物车、演示后台、SEO 与自动化测试。

**架构：** 使用 App Router 的 `[locale]` 路由承载英语和中文页面；固定产品目录和本地字典提供全部展示数据；客户端交互集中在购物车、预览和演示后台功能目录。样式以全局设计令牌和局部 CSS Modules 组成，不使用 UI 框架或 Tailwind。

**技术栈：** Next.js、React、TypeScript、CSS Modules、Vitest、React Testing Library、Playwright、Lucide React。

## 全局约束

- 仅修改 `F:\AI-Web-Studio\modulane`，不部署、不推送、不接入 Stripe、Supabase 或 Resend。
- 路由必须提供 `/en/...`、`/zh/...`，根路径重定向到 `/en`。
- 产品资料固定写在源码中；所有金额为 USD；每个产品均为单一商业许可证和一个商业项目授权。
- 视觉采用暖中性色、墨色与少量信号绿；禁止深色渐变、玻璃拟态、伪造数据背书、传统左右 Hero 和千篇一律的卡片墙。
- 交互必须可键盘操作，尊重 `prefers-reduced-motion`，在 360、390、768、1024、1440、1920 宽度可用。
- Bundle 加入购物车时移除单品；已有 Bundle 时单品不可重复加入。
- 结算只展示第一阶段开发状态，不连接真实交易服务。

---

### 任务 1：初始化项目、质量工具与设计令牌

**文件：**
- 创建：`package.json`、`next.config.ts`、`tsconfig.json`、`vitest.config.ts`、`playwright.config.ts`
- 创建：`app/layout.tsx`、`app/globals.css`、`app/page.tsx`、`app/not-found.tsx`
- 创建：`styles/tokens.css`、`tests/setup.ts`

- [ ] 写一个根路由重定向与基础页面渲染测试。
- [ ] 运行测试，确认项目初始化前测试失败。
- [ ] 初始化 Next.js、测试命令、全局字体、令牌、焦点样式和减少动画规则。
- [ ] 运行 `npm run lint`、`npm run typecheck`、`npm run test` 与 `npm run build`。
- [ ] 提交：`chore: initialize modulane foundation`。

### 任务 2：建立语言、产品目录与 URL 工具

**文件：**
- 创建：`lib/i18n/locales.ts`、`lib/i18n/dictionaries.ts`、`lib/i18n/routes.ts`
- 创建：`lib/catalog/types.ts`、`lib/catalog/products.ts`、`lib/catalog/catalog.test.ts`

- [ ] 为语言校验、语言切换 URL、六个单品和一个 Bundle 的价格与 slug 写失败测试。
- [ ] 运行 `npm run test -- catalog`，确认失败。
- [ ] 定义 `Locale`、`ProductSlug`、`Product`，录入全部产品、249 美元 Bundle 与双语文案。
- [ ] 实现同语义页面的 EN/ZH URL 映射和无效语言保护。
- [ ] 运行相关测试和完整类型检查。
- [ ] 提交：`feat: add localized product catalog`。

### 任务 3：首页与产品详情的模块化画布

**文件：**
- 创建：`app/[locale]/layout.tsx`、`app/[locale]/page.tsx`、`app/[locale]/products/[slug]/page.tsx`
- 创建：`features/catalog/ProductCanvas.tsx`、`features/catalog/ProductTile.tsx`、`features/catalog/ProductDetail.tsx`
- 创建：对应 `.module.css` 文件与组件测试。

- [ ] 为商品瓦片、价格、预览操作和详情页路由写失败组件测试。
- [ ] 实现 12 列桌面画布、不同模块尺度、移动端重排、语言切换和语义地标。
- [ ] 每个产品展示名称、类别、定位、价格、预览和加入购物车；详情展示文件、组件、技术信息、许可证和相关推荐。
- [ ] 在 `/en` 和 `/zh` 手动检查首页首屏，确保不存在传统左右 Hero。
- [ ] 提交：`feat: build modular catalog pages`。

### 任务 4：购物车状态、抽屉与 Bundle 规则

**文件：**
- 创建：`features/cart/cart-reducer.ts`、`features/cart/cart-storage.ts`、`features/cart/CartProvider.tsx`
- 创建：`features/cart/CartDrawer.tsx`、`features/cart/cart.test.ts`

- [ ] 为加减商品、总价、Bundle 清除单品、单品受 Bundle 阻止、无效持久化数据恢复写失败测试。
- [ ] 实现版本化 localStorage 解析、SSR 安全初始化和 reducer。
- [ ] 实现桌面右侧抽屉与移动端 Sheet，支持关闭、删除、总价、许可证、测试模式提示和结算开发状态。
- [ ] 实现 Escape 关闭、焦点进入与返回触发按钮。
- [ ] 运行单元测试与键盘手工检查。
- [ ] 提交：`feat: add accessible cart and bundle rules`。

### 任务 5：Modular Live Preview

**文件：**
- 创建：`features/live-preview/LivePreview.tsx`、`features/live-preview/preview-content.tsx`
- 创建：`features/live-preview/live-preview.test.tsx` 与样式文件。

- [ ] 为展开、收起、Escape、焦点返回和各产品预览内容写失败测试。
- [ ] 为 Dashboard、Admin、AI、Developer、Fintech、SaaS 创建真实 HTML/CSS 交互片段。
- [ ] 在当前画布内实现克制的尺寸和透明度过渡，减少动画时禁用过渡。
- [ ] 运行组件测试和浏览器键盘检查。
- [ ] 提交：`feat: add interactive live previews`。

### 任务 6：只读 Demo Admin、SEO 与后台边界

**文件：**
- 创建：`app/[locale]/demo-admin/page.tsx`、`app/admin/login/page.tsx`、`app/admin/orders/page.tsx`
- 创建：`features/demo-admin/orders.ts`、`features/demo-admin/DemoAdmin.tsx`、测试与样式文件。
- 创建：`app/sitemap.ts`、`app/robots.ts`、`app/[locale]/not-found.tsx`

- [ ] 为演示订单的搜索、状态筛选、排序、详情面板和只读限制写失败测试。
- [ ] 实现脱敏、虚构的固定订单数据及表格优先的管理界面。
- [ ] 实现本地化 metadata、canonical、alternates、Open Graph、sitemap、robots、双语 404。
- [ ] 私有后台仅显示未配置提示，不伪造认证。
- [ ] 提交：`feat: add demo admin and localized seo`。

### 任务 7：端到端测试、响应式验收与交付

**文件：**
- 创建：`e2e/storefront.spec.ts`、`e2e/responsive.spec.ts`
- 修改：测试配置和必要的可访问性标签。

- [ ] 为 EN/ZH 首页、语言切换、预览开关、购物车、Bundle 互斥、商品详情、Demo Admin、键盘行为写 Playwright 测试。
- [ ] 在 360、390、768、1024、1440、1920 宽度执行无横向溢出检查。
- [ ] 执行 lint、类型检查、单元测试、Playwright、生产构建和浏览器控制台检查。
- [ ] 检查 `git status`，只暂存本项目变更；初始化本地仓库并提交全部第一阶段工作。
- [ ] 提交：`feat: complete modulane storefront foundation`。

## 自检清单

- 所有七个商品均具有双语内容、准确价格和可达详情路由。
- 购物车、Bundle、预览、Demo Admin 和语言切换均有单元或组件测试及端到端覆盖。
- 结算、认证、下载和真实订单均未伪造为已实现功能。
- 不包含密钥、远程推送或部署配置。
