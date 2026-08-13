# P3 产品视觉身份矩阵

本记录定义 P3「产品视觉身份与展示去重」的实施边界。原则是：可以复用低层实现原语，不复用完整展示场景。

## 共享原语边界

允许复用：品牌颜色令牌、字体角色、间距、hairline、按钮、标签、状态点、进度条、微型 SVG 图表、代码行、格式化函数和本地确定性数据结构。

禁止复用：完整 `ProductPreviewFragment` 场景、同一窗口框架、同一 dashboard shell、同一数据集、同一图表、同一表格、同一文案和同一几何构图。

`ProductPreviewFragment` 保留给未在本轮重构范围内的兼容入口；Home Hero、Products、All-Access、Product Detail 和 Preview Lab 不再把它当作完整展示场景。

## 产品身份

| 产品 | 视觉隐喻 | Signature scene | 信息层级 | 交互母题 |
| --- | --- | --- | --- | --- |
| SaaS Launch Kit | 产品发布现场 | 纵向营销网站切片：announcement、导航、hero、proof、trust、pricing/CTA | 发布叙事 → 产品证明 → 转化 | Hero style、主题、计费、CTA 和 announcement 变化 |
| Metric Dashboard | 分析驾驶舱 | KPI、趋势、segment/filter、数据表、选中行上下文 | 总览 → 比较 → 过滤 → 行详情 → 运营判断 | 时间段、segment、workspace、行选择和 reset |
| AI Startup Kit | AI 产品工作流 | prompt workspace、模型模式、结构化输入、生成结果、A/B 评估 | Prompt 定义 → 生成 → 对照 → 评估 → 发布 | 模式切换、生成状态、结果对照和置信度 |
| Developer Tool Kit | 请求生命周期 | endpoint、method、request body、response、status、logs | 请求 → 响应 → 文档 → 事件日志 | endpoint/method 切换、请求状态和日志筛选 |
| Fintech Launch | 交易与结算系统 | transaction activity、payment detail、settlement timeline、risk/reconciliation | 活动 → 交易 → 结算 → 风险/对账 | 交易选择、状态筛选和结算节点 |
| Admin Workspace | 运营指挥台 | navigation、queue、filters、table、selected inspector、role/status | 队列 → 筛选 → 批量状态 → 检查器 | 队列选择、筛选、角色上下文和检查器 |

## 页面与产品场景矩阵

| 页面 | 产品 | 场景目的 | 独特构图 | 交互 | 复用原语 | 禁止复用的完整场景 |
| --- | --- | --- | --- | --- | --- | --- |
| Home Hero | 品牌系统 | 说明六个产品属于同一系统 | 中央品牌组合、系统线、能力节点和被裁切的品牌层，不展示完整产品界面 | 轻量 pointer/parallax，reduced motion 静态降级 | 令牌、状态点、hairline、圆角 | Metric Sandbox、Catalog scene、Detail scene |
| Products | SaaS Launch Kit | 扫描发布型产品 | 纵向网站切片 | hover/focus 层级 | 标签、按钮、微型状态 | Detail Launch story |
| Products | Metric Dashboard | 扫描分析型产品 | 横向 KPI/趋势驾驶舱 | hover/focus | 微型图表、筛选标签 | Detail Analytics workflow、Metric Sandbox |
| Products | AI Startup Kit | 扫描 AI 工作流 | 左 prompt、右 result 的紧凑分栏 | mode/result 状态 | 标签、状态点、分栏 | Detail AI workflow、SaaS Sandbox |
| Products | Developer Tool Kit | 扫描开发者工具 | 横向 request/response 控制台 | method/status 状态 | 代码行、状态点 | Detail Developer workflow |
| Products | Fintech Launch | 扫描交易产品 | 交易摘要 + 结算片段 | status 状态 | 金额格式化、hairline | Detail Fintech workflow |
| Products | Admin Workspace | 扫描运营系统 | 密集队列 + inspector 缩略构图 | selected row 状态 | 表格行、筛选标签 | Detail Admin workflow、真实 Demo Admin |
| All-Access Bundle | 六产品系统 | 解释组合关系与商业覆盖 | 中央 system spine，周围六个带图标/微片段的 module，release stream | module focus 可选 | 图标、线条、标签、状态点 | 六张 Catalog preview、2×3 skeleton |
| Product Detail | SaaS Launch Kit | 完整发布叙事 | hero、page system、proof、responsive state、conversion | responsive state | CTA、标签、价格块 | Products SaaS scene |
| Product Detail | Metric Dashboard | 完整数据工作流 | overview、comparison、filters、table detail、insight | period/filter/row | 图表原语、表格行 | Products Metric scene、Metric Sandbox |
| Product Detail | AI Startup Kit | 完整生成评估流程 | prompt library、generation、A/B outputs、evaluation、handoff | mode、comparison、evaluation | 状态点、标签 | Products AI scene、SaaS Sandbox |
| Product Detail | Developer Tool Kit | 完整 API 工作流 | request、response、docs、events/logs | request/status/log | 代码行、状态点 | Products Developer scene |
| Product Detail | Fintech Launch | 完整支付工作流 | feed、payment detail、settlement、risk、controls | transaction/status | 金额、时间线、状态 | Products Fintech scene |
| Product Detail | Admin Workspace | 完整运营工作流 | queue、filters、inspector、permissions、dense workspace | row/filter/role | 表格行、检查器、标签 | Products Admin scene、Demo Admin |
| Preview Lab | Metric Dashboard | 提供目录/详情之外的真实交互 | 独立 analytics sandbox，自己的数据、布局和上下文面板 | 7d/30d/90d、segment、workspace、chart、KPI、table、row、reset | 图表、筛选、格式化 | Products Metric、Detail Metric |
| Preview Lab | SaaS Launch Kit | 提供实时 landing preview | 独立营销页面 sandbox，自己的 hero、proof、pricing 和 trust | 至少四个控制项实时改变 landing state | CTA、标签、主题、状态点 | Products SaaS、Detail SaaS |

## 验收判定

- Home、Products、六个 Product Detail、Bundle、Preview Lab 摊开截图后，不得出现同一完整画面再次出现的强烈感觉。
- 六个产品即使隐藏标题，也应能通过场景类型区分：网站、分析、AI、开发者、交易、运营。
- Bundle 不再出现 2×3 空块或 skeleton 视觉；必须能读出 ONE LICENSE、6 PRODUCTS、FUTURE RELEASES、SHARED SYSTEM。
- Preview Lab 只保留两个 live sandbox，不再渲染 six-product rail、static gallery 或完整 `ProductPreviewFragment`。
- 所有场景在 EN/ZH、桌面/390 和 Light/Dark 下保持可读，无页面级横向溢出。
- 购物车、结算、Stripe、Webhook、Supabase、数据库、订单、Admin Auth、Resend、定价和 AI 集成不在修改范围内。
