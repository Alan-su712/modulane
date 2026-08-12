# Modulane Phase 2C Resend 订单确认邮件实施计划

> **面向代理执行者：** 实现本计划时按任务逐项执行，每个任务都使用复选框跟踪；代码必须先有失败测试，再写最小实现。

**目标：** 为已通过 Stripe Webhook 验证的 `paid` 订单发送可重试、长期幂等的中英文 Resend 确认邮件。

**架构：** 在 `orders` 表保存确认邮件的成功发送时间和 Resend message id。已验签 Webhook 在确认订单为付款最终状态后调用独立的邮件服务；服务先检查数据库成功标记，再用稳定的 Resend 幂等键发送订单快照，成功后立即持久化结果。

**技术栈：** Next.js App Router、TypeScript、Supabase PostgreSQL、Stripe Webhook、Resend Node SDK、Vitest。

## 全局约束

- 只有已验签并核对通过的 `paid` 订单可以触发确认邮件。
- `confirmation_email_sent_at` 是超过 Resend 24 小时幂等窗口后的长期防重真值。
- `confirmation_email_id` 保存 Resend message id；不保存正文、Secret 或 Stripe 完整载荷。
- Resend 失败保持订单 `paid`，通过 Webhook 错误响应交给 Stripe 重试。
- 不引入下载、fulfillment、附件、营销邮件、Newsletter、队列、Redis、后台认证、Live Stripe 或视觉改动。
- 普通自动化测试不得真实发送邮件；真实 smoke 仅在安全条件满足时人工决定。

---

### 任务 1：环境读取与邮件模板的失败测试

**文件：**
- 新建：`lib/email/resend-env.test.ts`
- 新建：`lib/email/confirmation.test.ts`

**接口：**
- `readResendEnv(env)` 返回 `{ apiKey, from }`，缺少 API Key 或生产环境缺少发件人时抛出明确错误。
- `buildOrderConfirmationEmail(order)` 返回 `{ to, subject, html, text, idempotencyKey }`。
- `formatOrderAmount(amount, currency, locale)` 返回公开金额字符串。

- [ ] **步骤 1：先写环境读取失败测试**

断言缺少 `RESEND_API_KEY`、生产环境缺少 `RESEND_FROM_EMAIL` 和生产环境使用开发发件人都会失败；断言开发环境可以使用明确的 `Modulane <onboarding@resend.dev>` 默认发件人。

- [ ] **步骤 2：运行测试确认失败**

运行：`npx vitest run lib/email/resend-env.test.ts`

预期：因 `lib/email/resend-env.ts` 尚不存在而失败。

- [ ] **步骤 3：先写邮件内容失败测试**

覆盖中文和英文主题、正文关键字段、`US$207.00` 金额格式、HTML 与纯文本同时存在，并断言输出不包含 Stripe Session ID、Supabase UUID 或内部商品键。

- [ ] **步骤 4：运行测试确认失败**

运行：`npx vitest run lib/email/confirmation.test.ts`

预期：因模板模块尚不存在而失败。

### 任务 2：Resend 客户端和邮件服务的失败测试

**文件：**
- 新建：`lib/email/resend.ts`
- 新建：`lib/email/confirmation-service.ts`
- 新建：`lib/email/confirmation-service.test.ts`

**接口：**
- `createResendClient()` 只在服务端创建 `Resend` 实例。
- `sendOrderConfirmationIfNeeded(orderId, dependencies)` 执行长期数据库防重、Resend 发送和成功结果持久化。
- 依赖接口提供 `findConfirmationOrder(orderId)`、`markConfirmationEmailSent(orderId, messageId, sentAt)` 和 `send(message, idempotencyKey)`。

- [ ] **步骤 1：先写服务失败测试**

覆盖：已存在 `confirmation_email_sent_at` 时不调用 `send`；未发送的 `paid` 订单调用一次并传入 `order-confirmation/order_123`；非付款状态不发送；Resend 错误向上抛出且不调用状态更新；发送成功后保存 message id 和 sent_at；发送成功但持久化失败时向上抛出且下次仍使用相同幂等键；持久化标记已存在时再次调用绝不触碰 Resend。

- [ ] **步骤 2：运行测试确认失败**

运行：`npx vitest run lib/email/confirmation-service.test.ts`

预期：因服务模块尚不存在而失败。

- [ ] **步骤 3：实现最小服务端客户端和发送服务**

使用 `server-only` 保护 Resend 客户端；发送成功后先获得 Resend message id，再用数据库条件更新保存 `confirmation_email_id` 与 `confirmation_email_sent_at`。持久化异常不吞掉，让 Webhook 返回错误以便 Stripe 重试。

- [ ] **步骤 4：运行定向测试确认通过**

运行：`npx vitest run lib/email/resend-env.test.ts lib/email/confirmation.test.ts lib/email/confirmation-service.test.ts`

预期：所有新测试通过，且没有真实网络发送。

### 任务 3：订单仓储与数据库迁移的失败测试

**文件：**
- 新建：`supabase/migrations/20260812120000_add_confirmation_email_delivery.sql`
- 修改：`lib/orders/repository.ts`
- 修改：`lib/supabase/database.ts`
- 修改：`lib/orders/repository.test.ts`

**接口：**
- `OrderRepository.findConfirmationOrder(orderId)` 返回订单行及按创建顺序排列的订单项快照。
- `OrderRepository.markConfirmationEmailSent(orderId, messageId, sentAt)` 只在 `confirmation_email_sent_at is null` 时更新。

- [ ] **步骤 1：先扩展仓储映射测试**

使用模拟 Supabase 客户端断言确认订单读取包含 `orders` 和 `order_items` 快照，发送结果更新同时写入 message id 与 sent_at，并带有空标记条件。

- [ ] **步骤 2：运行测试确认失败**

运行：`npx vitest run lib/orders/repository.test.ts`

预期：因新方法和新字段尚不存在而失败。

- [ ] **步骤 3：创建正式迁移**

迁移只增加两个可空字段和必要注释，不改变订单状态枚举、不重置数据库、不创建公开 API 权限。

- [ ] **步骤 4：运行迁移 dry-run**

运行：`npx supabase db push --dry-run`

预期：只列出本轮确认邮件迁移；若 `npx supabase` 不可用，先使用本地已安装 CLI 或请求允许下载依赖，不猜测迁移结果。

- [ ] **步骤 5：部署迁移并重新生成类型**

运行：`npx supabase db push`，随后运行 `npx supabase gen types typescript --project-id ouopfiisrlxoawbbuhak --schema public > lib/supabase/database.ts`。

预期：远程只应用本轮迁移，生成类型包含两个订单字段；不得运行 `db reset`。

- [ ] **步骤 6：实现仓储并运行测试**

用两个受控查询读取订单和快照，用条件更新保存发送结果；运行 `npx vitest run lib/orders/repository.test.ts`，确认通过。

### 任务 4：Webhook 触发与重复事件的失败测试

**文件：**
- 修改：`lib/checkout/webhook-service.ts`
- 修改：`lib/checkout/webhook-server.ts`
- 修改：`lib/checkout/webhook-service.test.ts`
- 修改：`app/api/stripe/webhook/route.test.ts`

**接口：**
- `processVerifiedStripeEvent` 返回是否需要发送确认邮件的订单 ID，但仍保留现有订单状态结果。
- `processServerStripeWebhook` 只在事件已验证、订单身份核对通过且订单处于付款最终状态时调用 `sendOrderConfirmationIfNeeded`。

- [ ] **步骤 1：先写失败测试**

覆盖 `paid` 事件触发发送、`checkout_created` 未付款不发送、`failed` 和 `cancelled` 不发送、重复 Webhook 在未记录成功时允许重试、已记录 `sent_at` 时跳过，以及发送失败时路由返回 500 但不会写入支付失败。

- [ ] **步骤 2：运行测试确认失败**

运行：`npx vitest run lib/checkout/webhook-service.test.ts app/api/stripe/webhook/route.test.ts`

预期：因 Webhook 尚未返回发送意图或接入邮件服务而失败。

- [ ] **步骤 3：实现最小 Webhook 接入**

保持原始请求体读取、签名验证、金额/币种/metadata/Session 校验和状态条件更新不变；只在成功付款验证完成后调用发送服务。Resend 或数据库错误继续向路由上抛出，路由返回 500。

- [ ] **步骤 4：运行定向测试确认通过**

运行：`npx vitest run lib/checkout/webhook-service.test.ts app/api/stripe/webhook/route.test.ts lib/email`

预期：付款事件发送，非付款事件不发送，失败保持订单状态语义。

### 任务 5：文档、环境示例和安全检查

**文件：**
- 修改：`.env.example`
- 修改：`docs/CODEX_HANDOFF.md`

- [ ] **步骤 1：更新环境示例**

添加非秘密的 `RESEND_FROM_EMAIL=Modulane <onboarding@resend.dev>` 示例，不添加任何真实 API Key。

- [ ] **步骤 2：更新交接文档**

记录 Resend 集成、服务端环境变量、Webhook 触发点、24 小时 provider 幂等键与数据库长期防重的区别、发送结果字段、开发发件人、生产 verified sender 要求、真实 smoke 是否执行和下一阶段入口。

- [ ] **步骤 3：检查 Secret 暴露**

运行：`git status --short`；使用不读取 `.env.local` 内容的文件名和文本检索确认没有 `NEXT_PUBLIC_RESEND_API_KEY`、密钥字面量、测试快照或日志输出。

### 任务 6：最终验证与提交

**文件：**
- 修改：本计划列出的实现、测试、迁移和文档文件。

- [ ] **步骤 1：运行完整测试**

运行：`npm run lint`、`npm run typecheck`、`npm test`、`npm run build`。

预期：四个命令均以退出码 0 完成；不运行全站 Playwright，因为本轮没有前端交互改动。

- [ ] **步骤 2：复核差异和分支**

运行：`git diff --check`、`git status --short --branch`、`git diff --stat`、`git log --oneline -4`。

确认 P2B 历史提交未被改写，未包含 `.env.local`，只包含本轮文件。

- [ ] **步骤 3：创建功能提交**

运行：`git add .env.example docs/CODEX_HANDOFF.md lib/email lib/orders lib/supabase/database.ts lib/checkout app/api/stripe/webhook supabase/migrations/20260812120000_add_confirmation_email_delivery.sql`，随后提交：`git commit -m "feat: send paid order confirmation emails"`。

- [ ] **步骤 4：提交后验证**

运行：`git status --short --branch`、`git show --stat --oneline HEAD`，确认工作区干净、当前分支正确、最新提交信息准确。

