# Modulane Phase 2D 真实订单实现计划

> **给代理执行者：**按任务逐项执行；每个任务都先写失败测试、确认失败，再写最小实现并重新验证。

**目标：**把客户订单状态页和 Demo Admin 连接到真实 Supabase Sandbox 订单，同时保持现有 Admin 筛选、排序、检视器和动效不变。

**架构：**订单仓储继续是唯一的 `server-only` 数据入口。客户查询只按 `public_reference` 读取必要字段；Admin 只在非生产环境服务端读取受限字段并映射为去敏 DTO，生产环境默认关闭。页面和客户端组件之间只传 DTO，不传 Supabase UUID、客户完整邮箱、Stripe Session、Resend message id 或任何 Secret。

**技术栈：**Next.js App Router、React Server Components、TypeScript、Supabase 服务端客户端、Vitest、Playwright、CSS Modules、现有 `motion` 动效。

## 全局约束

- 保留现有 Demo Admin 的 `filter`、`sort`、`row inspector`、`row transition`、`mobile layout`。
- 不创建 `GET /orders` 全量公开接口；客户页面只使用精确的 `public_reference` 查询。
- 不在客户端直接使用 `SUPABASE_SECRET_KEY`；生产环境 Demo Admin 必须 fail closed 或接入明确的 Admin access control。
- 状态只集中支持 `pending`、`checkout_created`、`paid`、`delivery_pending`、`delivered`、`failed`、`cancelled`，并提供 EN / ZH 映射。
- 不做 Stripe Live、Vercel 部署、正式域名、Resend 域名验证、下载 fulfillment、复杂身份系统或 P1 视觉重构。
- 不创建新的付款，不删除已有真实 smoke 记录；真实验证只读取当前 Sandbox 数据。

---

### 任务 1：建立订单展示契约、状态映射和访问边界

**文件：**
- 新建：`lib/orders/presentation.ts`
- 新建：`lib/orders/presentation.test.ts`
- 新建：`lib/orders/dto.ts`
- 新建：`lib/orders/dto.test.ts`
- 新建：`lib/orders/admin-access.ts`
- 新建：`lib/orders/admin-access.test.ts`

**接口：**
- `getOrderStatusLabel(status: OrderStatus, locale: Locale): string`
- `formatOrderAmount(amount: number, currency: string, locale: Locale): string`
- `formatOrderDate(value: string, locale: Locale): string`
- `toCustomerOrderDto(record): CustomerOrderDto`
- `toAdminOrderDto(record): AdminOrderDto`
- `canReadDemoAdminOrders(env): boolean`

- [ ] 写失败测试：断言七个状态均有 EN / ZH 自然语言映射；客户 DTO 只有公开编号、状态、币种、商品快照、数量、金额、总计、创建时间；Admin DTO 不含 `id`、`customer_email`、`stripe_checkout_session_id`、`confirmation_email_id` 或 Secret；生产环境访问边界返回 `false`。
- [ ] 运行 `npx vitest run lib/orders/presentation.test.ts lib/orders/dto.test.ts lib/orders/admin-access.test.ts`，确认因新模块不存在而按预期失败。
- [ ] 写最小实现，使用订单商品快照，不从商品目录重新推断名称；Admin 客户字段只保留掩码邮箱。
- [ ] 重新运行上述定向测试并确认通过。

### 任务 2：扩展 `OrderRepository` 的受限客户和 Admin 查询

**文件：**
- 修改：`lib/orders/repository.ts`
- 修改：`lib/orders/repository.test.ts`
- 修改：`lib/orders/server-repository.ts`

**接口：**
- `findCustomerOrderByPublicReference(publicReference: string)`：只选择客户 DTO 所需订单字段和商品快照字段。
- `findAllForAdmin()`：只在服务端选择 Admin 所需字段，按创建时间倒序，并按订单关联商品快照。
- `createOrderRepository()`：保持 `server-only`，不新增浏览器端入口。

- [ ] 写失败测试：验证客户查询按 `public_reference` 精确过滤且选择字段不包含邮箱、内部支付或邮件字段；验证 Admin 查询使用订单和商品表，并为每个订单返回商品列表；验证空订单列表不触发无效的 `in([])` 查询。
- [ ] 运行 `npx vitest run lib/orders/repository.test.ts`，确认新方法测试先失败。
- [ ] 实现两个最小查询方法，内部可以使用 UUID 关联商品，但不得把 UUID 放进 DTO。
- [ ] 重新运行仓储定向测试并确认通过。

### 任务 3：建立正式客户 Order Status 页面

**文件：**
- 新建：`features/orders/OrderStatus.tsx`
- 新建：`features/orders/OrderStatus.module.css`
- 新建：`app/[locale]/orders/[reference]/page.tsx`
- 新建：`app/[locale]/orders/[reference]/loading.tsx`
- 新建：`app/[locale]/orders/[reference]/not-found.tsx`
- 新建：`app/[locale]/orders/[reference]/error.tsx`
- 新建或修改：`app/[locale]/orders/[reference]/page.test.tsx`

**页面契约：**
- 路由为 `/en/orders/[reference]` 和 `/zh/orders/[reference]`。
- 页面服务端 `await params`，调用客户专用仓储方法，未知订单调用 `notFound()`。
- UI 至少显示订单编号、状态、商品、数量、金额、总计、创建时间；金额使用 `formatOrderAmount`，日期按页面语言显示。
- 页面复用现有 `SiteShell` 和轻量订单返回页视觉语言，不重做 P1 视觉系统。

- [ ] 写失败测试：已知订单渲染公开编号和必要字段；未知编号走 `notFound()`；页面不接收或渲染客户邮箱、内部 UUID、Stripe Session 或 Resend id。
- [ ] 运行 `npx vitest run app/[locale]/orders/[reference]/page.test.tsx`，确认按预期失败。
- [ ] 实现服务端页面、轻量 loading、双语 not-found 和不泄露内部错误的 error 状态。
- [ ] 重新运行页面测试并确认通过。

### 任务 4：把 Demo Admin 的数据源替换为真实服务端 DTO

**文件：**
- 修改：`features/demo-admin/orders.ts`
- 修改：`features/demo-admin/DemoAdmin.tsx`
- 修改：`features/demo-admin/DemoAdmin.module.css`
- 修改：`app/[locale]/demo-admin/page.tsx`
- 新建：`app/[locale]/demo-admin/loading.tsx`
- 新建：`features/demo-admin/DemoAdmin.test.tsx`

**接口：**
- `AdminOrderDto` 使用 `publicReference`、`status`、`createdAt`、掩码 `customer`、`totalAmount`、`currency`、`items`。
- `filterOrders(orders, query, status)` 和 `sortOrders(orders, sort)` 只处理真实 DTO，不再导入固定演示数组。
- `DemoAdmin` 接收 `{ locale, orders, state }`，其中 `state` 为 `ready | empty | error | unavailable`。

- [ ] 写失败测试：真实订单结构可按公开编号、掩码客户和商品筛选；日期/金额排序使用真实字段；空、错误、生产关闭状态显示对应反馈；首个订单为空时不访问 `orders[0]`。
- [ ] 运行 `npx vitest run features/demo-admin/DemoAdmin.test.tsx features/demo-admin/orders.test.ts`，确认先失败。
- [ ] 实现页面服务端访问边界：非生产环境调用 `findAllForAdmin()` 并映射 DTO，生产环境不查询数据库而显示不可用状态；客户端保留现有 Motion 和控件结构。
- [ ] 重新运行 Admin 定向测试并确认通过。

### 任务 5：把付款成功页链接到 Order Status

**文件：**
- 修改：`app/api/checkout/status/route.ts`
- 修改：`app/api/checkout/status/route.test.ts`
- 修改：`app/[locale]/checkout/success/page.tsx`
- 修改：`app/[locale]/checkout/success/page.test.tsx`
- 修改：`features/checkout/CheckoutStatus.tsx`
- 修改：`features/checkout/CheckoutStatus.test.tsx`

- [ ] 写失败测试：状态查询响应在找到订单时包含 `public_reference`；成功页初始订单和轮询返回的公开编号都能生成 `/{locale}/orders/{reference}` 链接；未知订单不生成链接；成功页不写订单状态、不发送邮件。
- [ ] 运行 `npx vitest run app/api/checkout/status/route.test.ts app/[locale]/checkout/success/page.test.tsx features/checkout/CheckoutStatus.test.tsx`，确认新断言失败。
- [ ] 实现只读链接和公开编号透传，不改变 Webhook 或成功页的订单状态职责。
- [ ] 重新运行结算定向测试并确认通过。

### 任务 6：更新受影响的 Playwright 验收并执行真实 Sandbox 只读验证

**文件：**
- 新建：`e2e/order-status.spec.ts`
- 修改：`e2e/admin-regressions.spec.ts`
- 修改：`e2e/storefront.spec.ts`

- [ ] 用真实订单公开编号编写 Order Status 场景：从 Admin 取一笔 `paid` 订单编号，打开 EN / ZH 状态页，验证状态、商品和总计；验证 Admin 过滤、排序、检视器和已有行过渡。
- [ ] 运行 `npx playwright test e2e/order-status.spec.ts e2e/admin-regressions.spec.ts`，确认定向浏览器测试通过；若当前 Sandbox 没有必需记录，只报告真实阻塞，不创建付款或假数据。
- [ ] 用当前 Sandbox 已有数据执行只读 smoke，至少确认一笔 `paid` 订单可读、Admin 可展示 `paid` 或 `checkout_created`。
- [ ] 检查客户端构建产物只包含 DTO 和 UI 模块，不包含 `SUPABASE_SECRET_KEY`、Stripe Session、Resend message id 或 UUID。

### 任务 7：完成文档、全量工程验证并提交

**文件：**
- 修改：`docs/CODEX_HANDOFF.md`

- [ ] 在交接文档补充 Phase 2C Real Resend Smoke：Stripe Checkout 成功、Webhook `checkout.session.completed → 200`、订单更新为 `paid`、Resend `POST /emails → 200`、确认邮件已收到。
- [ ] 记录 Phase 2D 路由、客户查询边界、客户 DTO、Admin 真实数据源、当前开发环境限制、生产 Admin auth/access control 要求。
- [ ] 依次运行 `npm run lint`、`npm run typecheck`、`npm test`、`npm run build`，每项都读取退出码和失败数；再运行受影响 Playwright 子集。
- [ ] 确认 `git diff` 只包含本轮任务、`git status` 清楚除提交前暂存内容，提交信息为 `feat: connect real order status and admin data`。
- [ ] 提交后再次核对分支、最新提交、工作区和关键文件差异。

## 计划自检

- 客户路由、DTO 脱敏、未知订单、状态映射、Admin 查询、真实数据筛选/排序、空/错误状态、成功页链接、客户端 Secret 检查、Admin 动效回归、真实 Sandbox 只读 smoke、文档、完整验证和提交均有对应任务。
- 本轮不修改 Stripe Live、部署、正式域名、Resend 域名验证、下载 fulfillment、复杂 Auth 或 P1 视觉结构。
- 所有生产代码均按“测试先失败，再写最小实现”的循环推进。
