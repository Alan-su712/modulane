# Modulane Phase 2C Resend 订单确认邮件设计

## 目标

为已经通过 Stripe Webhook 验证并确认支付成功的订单发送一次交易型确认邮件，支持中文和英文，提供 HTML 与纯文本版本，并在应用数据库中长期保存发送成功状态。

## 范围与约束

- 只处理已验签、已核对订单身份、金额、币种、客户邮箱和 Session 的 `paid` 订单。
- 成功页、浏览器按钮、URL 参数和客户端状态不能触发邮件。
- 订单业务状态保持 `paid`，邮件发送状态独立记录。
- 不引入下载、fulfillment、附件、营销邮件、队列、Redis 或后台认证。
- 不打印、记录、快照化或提交任何服务端 Secret。

## 方案

采用订单表增加两个可空字段的最小方案：

- `confirmation_email_sent_at timestamptz null`：长期判断确认邮件是否成功发送的真值。
- `confirmation_email_id text null`：保存 Resend 返回的 message id。

订单仓储增加读取订单及 `order_items` 快照的方法，以及只在发送成功后写入发送结果的方法。写入操作使用 `confirmation_email_sent_at is null` 条件，避免并发请求覆盖已有成功记录。

## 发送流程

1. `POST /api/stripe/webhook` 读取原始请求体并验证 Stripe 签名。
2. 现有逻辑继续核对事件类型、订单 ID、公开编号、Session ID、金额、币种和客户邮箱。
3. 对成功付款事件，订单从 `checkout_created` 原子推进到 `paid`；重复事件重新读取订单并确认仍为已付款最终状态。
4. 只有在订单状态为 `paid`、`delivery_pending` 或 `delivered` 时，调用 `sendOrderConfirmationIfNeeded`。
5. 发送服务首先读取订单和订单项快照；若 `confirmation_email_sent_at` 已存在，立即返回并绝不调用 Resend。
6. 若发送标记为空，使用快照生成中英文 HTML 与纯文本，并调用 Resend。
7. Resend 成功返回 message id 后，立即调用仓储写入 `confirmation_email_id` 与 `confirmation_email_sent_at`。

## 幂等与发送成功后持久化失败

每个订单使用稳定的 Resend `idempotencyKey`：`order-confirmation/{order_id}`。该键只承担短期重复请求保护，不能作为三天 Stripe Webhook 重试窗口内的长期真值。

数据库中的 `confirmation_email_sent_at` 是长期防重的唯一应用层真值。任何重放事件只要读取到该字段，就跳过 Resend，不受 Stripe event id 或 Resend 幂等窗口影响。

如果 Resend 已返回成功但数据库写入失败，发送服务抛出可重试错误，订单仍保持 `paid`，Webhook 返回服务器错误让 Stripe 重试。重试会重新读取订单；若数据库仍未保存成功标记，则使用相同稳定幂等键和相同快照重新调用 Resend，由 Resend 在短期内返回同一发送结果而不重复投递。若数据库已经保存标记，则完全跳过 Resend。该方案不假设数据库写入永远成功，也不引入大型 outbox 系统。

## 失败策略

- Resend 配置缺失或发送失败时，返回安全的配置/通知层错误，不把 Secret、完整请求载荷或收件人正文写入日志。
- Webhook 失败不回退订单状态，不把 `paid` 改成 `failed`。
- 现有 Webhook 路由返回 500，使 Stripe 能够按其重试策略再次投递；不在应用内创建无限重试循环。

## 邮件内容

- 中文主题：`Modulane 订单已确认 · {public_reference}`。
- 英文主题：`Your Modulane order is confirmed · {public_reference}`。
- 包含品牌、付款成功、公开订单编号、商品名称、数量、单价、总计和币种。
- 金额全部来自数据库快照，使用分为单位格式化，例如 `20700` 与 `USD` 显示为 `US$207.00`。
- 不包含 Stripe Session ID、Supabase UUID、内部商品键、支付方式详情、Secret 或完整 Stripe 载荷。

## 验证

定向测试覆盖付款与非付款状态、重复 Webhook、已发送跳过、稳定幂等键、中英文正文、金额格式、敏感字段排除、Resend 失败保持 `paid`、成功结果持久化、缺少 API Key，以及成功页没有发送依赖。普通 Vitest 使用模拟 Resend，不进行真实邮件发送。

