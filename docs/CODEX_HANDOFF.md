# Modulane Phase 2E 交接

## 当前稳定状态

- Phase 2C 已接入 Resend Node SDK `resend`，服务端客户端位于 `lib/email/resend.ts`，只读取 `RESEND_API_KEY` 与 `RESEND_FROM_EMAIL`。
- 确认邮件只由已验签、已核对并确认付款的 Stripe Webhook 触发；成功页不发送，未付款、失败或取消订单不发送。
- 邮件使用 `orders` 与 `order_items` 快照，提供中英文 HTML 和纯文本版本；不包含 Stripe Session ID、Supabase UUID、内部商品键、支付详情或 Secret。
- Resend 使用稳定键 `order-confirmation/{order_id}`，仅作为 24 小时短期防重；`orders.confirmation_email_sent_at` 是长期防重真值，`confirmation_email_id` 保存 Resend message id。
- 发送成功后立即以最多 3 次的有限重试持久化 message id 与 sent_at；持久化持续失败时保持订单 `paid` 并让 Webhook 返回错误，由 Stripe 重试，不在本地无限循环。
- 本轮迁移为 `20260812080029_add_confirmation_email_delivery.sql`，`lib/supabase/database.ts` 已从远程 `public` schema 重新生成；未 reset 数据库。
- 开发环境允许 `Modulane <onboarding@resend.dev>`；生产环境禁止 fallback，必须配置 verified-domain sender。
- Phase 2C 已完成一次受控真实 Sandbox smoke：Stripe Checkout 成功，`checkout.session.completed` Webhook 返回 `200`，Supabase 订单更新为 `paid`，Resend `POST /emails` 返回 `200`，并已收到真实订单确认邮件。
- 本次 smoke 未使用 Stripe Live、未创建生产域名配置，也未向随机或其他客户邮箱发送邮件；数字产品 fulfillment 仍不在本轮范围内。

## Phase 2D 真实订单状态与 Demo Admin

- 客户订单状态路由为 `/[locale]/orders/[reference]`，使用公开订单号 `public_reference`，不暴露 Supabase UUID。
- 英文与中文均展示订单号、状态、商品、数量、金额、总计和创建时间；七种状态统一映射为自然语言：`pending`、`checkout_created`、`paid`、`delivery_pending`、`delivered`、`failed`、`cancelled`。
- 客户 DTO 只返回公开订单信息与商品快照，不返回客户邮箱、内部 UUID、Stripe Session ID、Resend message ID 或任何 Secret；没有公开读取全部订单的接口。
- `/[locale]/demo-admin` 已改为服务端读取真实 Sandbox `orders` / `order_items`，前端只接收脱敏后的只读 DTO；保留原有筛选、排序、Inspector、动效和移动端布局，并提供加载、空数据、错误与不可用状态。
- Demo Admin 在 Phase 2E 已接入 Supabase Auth SSR 管理员保护；只有服务端验证通过且用户 UUID 等于 `ADMIN_USER_ID` 时，才会读取真实 Sandbox 订单。
- 成功页只提供指向订单状态页的查看链接，不修改订单状态；订单状态仍由已验签的 Stripe Webhook 推进。

## Phase 2E Production-safe Admin Authentication

- Auth 使用 `@supabase/ssr@0.12.4` 与 `@supabase/supabase-js`，通过 `createBrowserClient`、服务端 `createServerClient` 和 Next.js 16 `proxy.ts` 维护 cookie-based session。
- 服务端和 Proxy 使用 `supabase.auth.getClaims()` 验证 cookie 中的 JWT；不使用未经验证的 `getSession()` 用户对象做授权，不使用旧式 Auth Helpers、自签 token、明文 Admin cookie 或 `localStorage admin=true`。
- 浏览器公开环境变量为 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`；`SUPABASE_SECRET_KEY` 继续只供现有服务端订单仓储使用，绝不进入 Auth 浏览器客户端。
- 管理员授权只接受服务端 `ADMIN_USER_ID` 对应的 Supabase Auth 用户 UUID；认证用户不自动等于管理员。缺少或非法 `ADMIN_USER_ID`、缺少 publishable key、无效/过期/篡改 session 均 fail closed。
- 登录路由为 `/[locale]/admin/login`，支持 `/en/admin/login` 与 `/zh/admin/login`；成功后进入对应语言的 `/[locale]/demo-admin`。旧 `/admin/login` 兼容重定向到英文登录页。
- Demo Admin 页面先完成服务端 Admin 授权，再调用 `OrderRepository`；`GET /api/admin/orders` 同样服务端保护：未认证返回 `401`，非管理员返回 `403`，配置缺失或读取失败返回 `503`。接口只返回脱敏 Admin DTO。
- Demo Admin 保留原有筛选、排序、row motion、Inspector 和移动端行为，仅增加当前顶栏的退出操作；客户 `/[locale]/orders/[reference]` 继续公开可访问，不受 Admin Auth 影响。
- 本轮未完成真实 Auth user 配置和真实登录 smoke：当前本地环境尚未提供 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 与 `ADMIN_USER_ID`。没有伪造用户 UUID，也没有修改真实 Auth 用户。
- 最少人工配置步骤：获取 Supabase publishable key；写入 `.env.local` 的两个 `NEXT_PUBLIC_` 变量；在 Supabase Auth 创建或确认一个管理员用户；获取该用户 UUID；写入服务端 `ADMIN_USER_ID`；重启开发服务器；执行一次真实登录、退出和非管理员拒绝 smoke。

## Phase 2B-2 Stripe Webhook Payment Confirmation

- Webhook 路由为 `POST /api/stripe/webhook`；使用未解析的原始请求体、`Stripe-Signature` 和服务器端 `STRIPE_WEBHOOK_SECRET` 通过 Stripe SDK 验证。成功跳转页仍只显示确认提示，绝不写入 `paid`。
- 仅处理 `checkout.session.completed`、`checkout.session.async_payment_succeeded` 与 `checkout.session.async_payment_failed`；前两者仅在 `payment_status=paid` 时推进订单，失败异步事件仅将仍处于 `checkout_created` 的订单推进为 `failed`。
- 每个 Checkout Session 在创建后写入 `orders.stripe_checkout_session_id`；该字段可空、具唯一部分索引。Webhook 还必须核对订单 ID、public reference、Session ID、金额、币种与已提供的客户邮箱，随后经由 OrderRepository 的条件状态更新推进状态。重复、并发与已付款/交付事件不会回退或产生额外状态副作用。
- 本轮正式 migration：`20260812055345_add_stripe_checkout_session_identity.sql`；远程 `public` schema 已生成到 `lib/supabase/database.ts`。
- 本地人工 Sandbox Webhook smoke：运行 `stripe login`，再运行 `stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed --forward-to localhost:3000/api/stripe/webhook`；将 CLI 输出的 `whsec_...` 写入未跟踪的 `.env.local` 的 `STRIPE_WEBHOOK_SECRET`，重启开发服务器后再完成一次 Sandbox payment。

## Phase 2B-1 Stripe Checkout

- Phase 2B 分支：`phase-2b-stripe-checkout`；仅接入 Stripe 托管 Checkout Session，不包含 Webhook、付款确认、发货、部署或 Phase 2B-2。
- `STRIPE_SECRET_KEY` 是仅服务端的 Stripe Secret Key；不使用 `NEXT_PUBLIC_` 前缀，不进入浏览器、测试快照、日志或 Git。Supabase 仍仅使用 `SUPABASE_URL` 与 `SUPABASE_SECRET_KEY`。
- 服务端只接受商品键、数量、语言和订单邮箱，并始终由目录重建货币、金额与公开名称。稳定商品键仍为 `all-access-bundle`，中文公开名称为“计划通”，英文公开名称为 `Modulane Pass`；客户端金额会被忽略。
- Checkout 使用 `mode: payment` 和目录内联 `price_data`，没有手工 Stripe 产品或价格映射。metadata 仅含 `order_id` 与 `public_order_reference`。
- 创建流程：先建立 `pending` Supabase 订单，再创建 Stripe Checkout，随后更新为 `checkout_created`。成功返回页只显示确认提示，绝不将订单写为 `paid`；`paid` 只能在下一阶段由受控 Webhook 写入。
- 服务端实现位于 `lib/stripe/` 与 `lib/checkout/`；真实 Sandbox smoke 测试位于 `lib/checkout/stripe.smoke.test.ts`，会创建未付款会话、验证后过期会话并删除测试订单，需 `STRIPE_CHECKOUT_SMOKE_TEST=1` 和一次允许外部服务连接的环境执行。

## Phase 2A 订单基础

- Phase 2A 分支：`phase-2a-supabase-orders`；仅建立 Supabase PostgreSQL 订单基础，不含 Stripe、支付、邮件、部署或真实后台认证。
- 内部商品键固定为 `all-access-bundle`；中文公开名称为“计划通”，英文公开名称为 `Modulane Pass`。`order_items.product_key`、目录映射以及未来 Stripe metadata / price mapping 均继续使用该稳定键，绝不改为 `all-access`。
- 真实 Supabase 项目 `ouopfiisrlxoawbbuhak` 已链接；已通过 CLI 部署 `20260812010000_create_orders.sql` 与 `20260812030546_secure_order_timestamp_function.sql`，后者固定更新时间函数的 `search_path`，安全顾问无警告。
- 正式迁移位于 `supabase/migrations/`：`orders`、`order_items`、状态枚举、金额与快照约束、索引、更新时间触发器，以及原子创建订单函数。
- Supabase 客户端仅在 `lib/supabase/server.ts` 创建并由 `server-only` 保护；订单仓储通过 `lib/orders/server-repository.ts` 提供，浏览器端没有写订单、更新状态或读取全部订单的能力。
- 本阶段不创建浏览器端 Supabase 客户端，也不需要 publishable key。`SUPABASE_URL` 与新式 `SUPABASE_SECRET_KEY`（`sb_secret_...`）均仅限服务端；未配置时仓储创建会抛出明确错误，不使用演示值。
- 两张订单表均已启用 RLS，当前不设 anon / authenticated policy；仅 service role 可执行原子创建函数。后续 Phase 2B 的 Stripe 入口应从服务端订单仓储与受控 webhook 路由接入。
- `lib/supabase/database.ts` 由真实远程 `public` schema 生成，是唯一数据库类型源；真实仓储 smoke 已验证创建、查询、合法/非法状态流转、计划通快照与自动清理测试数据。下一阶段入口为 Phase 2B Stripe，仍不得从浏览器访问订单仓储。

## 当前状态

- 分支：以 `git branch --show-current` 为准；Phase 2E 工作分支为 `phase-2e-admin-auth`。
- Phase 2E 里程碑：Supabase SSR session、Admin UUID 授权、登录/退出、Demo Admin 页面和订单接口的服务端保护。
- 最新提交：以本文件所在提交及 `git log -1 --oneline` 为准。
- 边界：不包含下载链接、数字商品 fulfillment、附件、营销邮件、Newsletter、部署、普通客户账号系统或 Stripe Live mode。

## P1 最终验收修复

- 空间展廊的六个产品改用统一的 `focus` 取景配置；rail、3D 模块、清除与 Escape 继续共用 `focusProduct(slug | null)`。
- 场景在镜头完成聚焦后回传产品与目标坐标，浏览器测试同时断言选中产品、相机状态、检视器和单一 Canvas；指针移动超过 8px 时不会作为点击聚焦。
- 演示界面统一使用 `--demo-inset-xs/sm/md/lg`，覆盖六种产品详情和 Preview Lab 共享片段。
- 中文 Products 二级菜单读取 catalog 的中文显示名，slug 与英文显示名保持不变。
- 最终截图、连续视频和捕获脚本：`scripts/capture-p1-final.mjs`；输出目录为 `F:\AI-Web-Studio\portfolio-screenshots\modulane-p1-final`。

## P1 最终 Acceptance Patch

- 中文 All Access 的显示名统一为“计划通”；英文仍为 `All Access Bundle`，内部 `all-access-bundle` 标识、路由与购物车语义不变。
- `/[locale]/products` 将计划通作为独立推荐商品置顶；筛选与排序只处理六个单品，模板与 UI 套件分类目录不展示计划通。
- 产品菜单顺序为计划、全部产品、网站模板、UI 套件；前两项为直接入口，后两项打开对应产品面板，移动端沿用相同信息架构。
- `CustomSelect` 在移动端通过文档根部的底部选择面板渲染，避免页面进入动画的 transform 改变 fixed 定位上下文；面板含遮罩、关闭按钮、安全区和滚动恢复。
- Demo Admin 在移动端将订单数量移至筛选工具栏之后的单行元信息，避免中文数量文本逐字换行。

## P1 最终热修

- 推荐产品的公开英文名称统一为 `Modulane Pass`；中文仍为“计划通”，内部 `all-access-bundle` 标识、路由与后续交易映射保持不变。
- Mega Menu 移除会改变 surface 几何的缩放与二级面板 layout 退出；overlay 的宽高固定，只保留轻量透明度和纵向过渡。
- Demo Admin 的订单行不再使用 Motion layout 插值；筛选、排序与 inspector 切换保持表格壳层坐标稳定。
- 首页 Hero 重新平衡桌面列比例、标题尺寸、间距与首屏高度；1366×768、1440×900、1920×1080 均可完整显示主内容和 CTA。
- POST-P2 OPTIONAL POLISH：Spatial Showcase visual redesign / CSS spatial replacement。本轮不修改空间展示。

## 架构与路由

- Next.js App Router、React、TypeScript、CSS Modules。
- 双语入口：`/[locale]`，支持 `en` 与 `zh`，切换语言时保留当前语义路径。
- 商店路由：`/[locale]/products`、分类目录、`/[locale]/products/[slug]`、All Access Bundle。
- 体验路由：`/[locale]/preview-lab`、`/[locale]/spatial-showcase`、`/[locale]/license`、`/[locale]/demo-admin`。
- 订单状态路由：`/[locale]/orders/[reference]`；公开参数为 `public_reference`。
- Admin 路由：`/[locale]/admin/login`、`/[locale]/demo-admin`、`/api/admin/orders`；旧 `/admin/login` 与 `/admin/orders` 保留重定向兼容。

## 商品与购物车

- 六个单品：SaaS Launch Kit、Metric Dashboard、AI Startup Kit、Developer Tool Kit、Fintech Launch、Admin Workspace。
- 一个组合：All Access Bundle；加入组合时会替换单品，避免重复结算语义。
- 购物车由 `CartProvider`、reducer 与 `localStorage` 驱动，仅用于前端演示。
- Drawer 支持焦点约束、ESC 关闭、关闭后焦点归还；手机端为底部面板。
- Toast 支持查看购物车、撤销和自动退出。

## Phase 1D 设计系统

- 英文：Sora 展示字、Instrument Sans 正文与界面字。
- 中文：Noto Serif SC 展示字、Noto Sans SC 正文与界面字。
- 颜色：Warm Neutral 画布、Ink 主色、Signal Green 状态色，辅以克制的数据青色与警告/错误色。
- 布局：继续使用严格网格、边线和开放画布，不引入渐变、玻璃拟态、发光或装饰性大动画。
- 自定义控件：目录排序与演示后台均使用 `CustomSelect`，桌面为定位列表，手机为品牌化底部选择面板。
- 产品菜单：桌面二级导航支持指针与键盘，移动端折叠到主导航。

## 动效与空间展廊

- Motion 预设集中在 `lib/motion/presets.ts`，覆盖 micro、menu、control、panel、drawer、layout、hero、spatialFocus。
- AnimatePresence 用于菜单、Preview、商品展开、FAQ、Cart Drawer 与 Toast；快速反向操作可中断，不依赖手写延时状态机。
- 空间展廊保留一个稳定 Canvas、一个 CameraControls 控制器和一条 `setLookAt` 聚焦路径。
- 六个商品拥有不同的 3D UI 几何片段、弧形空间位置与确定性镜头焦点。
- 支持拖拽环绕、Canvas 本体点击、产品栏聚焦、重复聚焦与 ESC 返回总览。
- 390px、低核心设备或无 WebGL 时自动使用可操作的二维展廊；`prefers-reduced-motion` 下取消非必要运动。

## 视觉对照账本

1. 保留参考稿的 Warm Neutral、Ink、Signal Green 和细边框基调；没有转成通用 SaaS 卡片站。
2. 保留模块化画布与严格栅格；产品视觉直接嵌入模块，不额外套统一图片卡。
3. 首页左侧大型文字保持主导，右侧升级为真实 Metrics/Workspace 组合界面，首屏可直接感知 UI Kit 品质。
4. 商品目录通过不同密度的真实界面片段建立层级，All Access 仍是深色高权重模块但不变成促销横幅。
5. 中文展示字使用独立 Serif 体系，英文使用几何 Sans；导航与元数据保持克制但不再过轻。
6. 3D 展廊延续平面产品的构成语言，用实体模块、边框与工作台几何表现，不使用发光、粒子或夸张景深。
7. 手机端保持相同品牌结构，复杂 3D 降级为二维模块选择，不挤压成桌面画布缩略图。

## QA 与交付物

- 自动截图与录像入口：`node scripts/capture-phase1d.mjs`。
- 默认生产地址：`http://127.0.0.1:3011`，可用 `PHASE1D_BASE_URL` 覆盖。
- 默认输出：`F:\AI-Web-Studio\portfolio-screenshots\modulane-phase1d`。
- 模式：`PHASE1D_CAPTURE_MODE=all|screenshots-only|desktop-only|mobile-video`。
- 自动截图前检查控制台错误、破损图片、加载占位和页面级横向溢出。
- 回归命令：`npm run lint`、`npm run typecheck`、`npm test`、`npm run test:e2e`、`npm run build`。

## Phase 2 边界与已知限制

- 当前价格、授权和下载仍有作品集演示限制；Stripe Sandbox、Supabase Orders、Webhook 付款确认和 Resend 交易型确认邮件已接入。
- Demo Admin 是只读作品集数据，不提供真实客户或管理操作；当前页面与订单接口均要求服务端 Admin Auth，生产环境缺少 `ADMIN_USER_ID` 时 fail closed。
- Resend provider 的幂等记录只保留 24 小时；应用数据库发送成功字段负责长期防重。发送成功而数据库持续不可用时，服务以相同幂等键重试并交由 Stripe 重试，无法在不增加 outbox/队列的前提下保证跨 provider 窗口的未知状态自动判定。
- 生产环境必须配置 verified sender；本轮不要求购买域名、不启用 Stripe Live、不部署。
- 生产构建需要联网下载 `next/font` 配置的 Google 字体；离线环境会在字体获取阶段失败。

## P3 FINAL COMMERCE 本地支付确认

电脑重启后，Stripe CLI listener 不会由 Next.js 自动恢复。付款成功页只会查询当前订单状态；paid 仍然只能由已验证的 Stripe webhook 推进。

本地验证使用两个终端：

1. 终端 A：npm run dev
2. 终端 B：首次使用先执行 stripe login，然后执行 npm run stripe:listen
3. 如果 listener 生成了新的 signing secret，只把它写入未跟踪的 .env.local 中的 STRIPE_WEBHOOK_SECRET，随后重启终端 A；不要打印、提交或复制 secret。
4. 再完成一次 Stripe Sandbox payment，确认 webhook 返回成功、订单查询页显示公开编号并最终变为 paid。

成功 URL、轮询、localStorage 和浏览器状态都不能直接写入 paid。如果超过 10 秒，成功页显示“付款确认仍在处理中”；超过 30 秒，显示延迟说明并保留“查询订单状态”“查询其他订单”和“浏览产品”动作，同时继续等待服务器确认。
