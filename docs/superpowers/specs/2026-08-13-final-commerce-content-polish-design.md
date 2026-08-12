# P3 最终商业与内容润色设计记录

## 目标

在不扩大普通页面范围、不给 AI Integration 增加前置依赖的前提下，完成 Order Status、License、主导航、Mega Menu、六单品购物车升级和 Preview Lab 信息架构收口。

## 方案

- Order Status 只修改 presentation：统一主 surface、进度轨道、状态色和 CTA 圆角；冻结订单 DTO、状态流转和数据读取。
- License 使用一个统一授权摘要 surface，内部以 hairline、间距和排版区分三部分；FAQ 与新增的 License At A Glance 采用桌面双栏，移动端单列。
- Primary Nav 删除独立 Bundle；Bundle 路由继续从 Mega Menu Featured、产品目录、产品详情、购物车升级提示和现有页脚可发现。
- Mega Menu Featured 区加入轻量 Future releases entitlement，不新增抢夺主视觉的绿色卡片。
- Preview Lab 删除底部 Spatial Experience CTA；`/[locale]/spatial-showcase` 仅作为兼容入口重定向到 `/[locale]/preview-lab`。

## 购物车边界

新增纯函数 `getBundleRecommendation(items)`，只用稳定 `ProductSlug` 身份和 authoritative catalog 价格判断：

- 六个 `kind: "single"` 商品全部存在时返回推荐；缺少任意一个时返回空。
- 已有 `all-access-bundle` 时不返回推荐。
- `individualTotal`、`bundleTotal` 和 `savings` 均从目录动态计算。

新增单一 reducer action `switch-to-bundle`。该 action 在一次 reducer 计算中把六个单品替换为 `["all-access-bundle"]`，同时设置新的反馈和撤销快照。Cart count、subtotal、Review Order 和 localStorage 只接收最终状态，不经历 remove/add 中间状态。

Cart Drawer 与 Review Order 共用同一个推荐展示组件。保留单品只关闭当前推荐展示，不修改购物车；切换计划通才执行原子 action。

## 双语内容

新增权益、推荐、License At A Glance 和 FAQ 均由 `locale` 选择 EN/ZH 文案，不通过 display name、字符串替换或英文回退完成本地化。Bundle detail、License 和 Mega Menu 使用一致的“未来产品、产品更新、维护版本已包含”产品承诺，不引入 SLA、24/7 支持、退款承诺或 DLC。

## 验证

- 纯函数、reducer、Cart Drawer、Review Order、License FAQ、Order Status、导航和 legacy route 均有针对性测试。
- 真实浏览器检查 1440、1024、390，EN/ZH，明暗主题，六单品推荐、保留单品、原子切换、License FAQ、Mega Menu、移动导航和 Spatial 重定向。
- 最终运行 `npm test`、`npm run typecheck`、`npm run lint`、`npm run build`，并保存仓库外截图。

## 冻结范围

本轮不修改 Stripe、Webhook、Supabase、数据库迁移、Resend、Admin Auth、订单状态业务、支付确认、邮件、价格源或 API 合约。除六单品主动切换计划通外，不新增其他购物车业务行为。
