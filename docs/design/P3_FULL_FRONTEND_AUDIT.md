# P3 Full Frontend Audit

> 状态:基于真实浏览器截图(18 个路由)+ 动态交互探针 + 代码阅读
> 分支:phase-3a-visual-foundation · 基线:7cab1eb
> 审计截图:仓库外 `modulane-p3-screenshots/audit/`(1440×900,Light,full-page)

---

## 0. 总览

| 页面族 | 当前状态 | 与 P3 设计系统差距 | 优先级 |
| --- | --- | --- | --- |
| Home(七段) | ✅ P3 新版 | 无(本轮基础) | — |
| Header / Mega Menu / Mobile Sheet | ✅ P3 新版 | 无(本轮基础) | — |
| Products 列表 | ⚠️ 旧式六等卡片网格 | 高:generic ecommerce grid | P3-GROUP1 |
| Product Detail | ⚠️ 标题+预览+价格+空白 | 高:缺 story/included/use cases | P3-GROUP1 |
| All-Access Bundle | ⚠️ 内容布局不完整 | 高:右侧/辅助区缺有效信息 | P3-GROUP1 |
| Cart Drawer | ⚠️ 功能原型感 | 中:缺层级/license context | P3-GROUP2 |
| Cart Toast | ⚠️ 右下深色块 | 中:应右上/顶部 safe-area | P3-GROUP2 |
| Review Order | ❌ 不存在(直接 Stripe) | 高:需新增路由 | P3-GROUP2 |
| Order Status | ⚠️ 基础表格 | 中:presentation 重做 | P3-GROUP2 |
| License / FAQ | ⚠️ FAQ 动画有 bug | 高:accordion 跳动确认 | P3-GROUP3 |
| Preview Lab | ⚠️ 旧式双栏 | 中:需 Spatial Gallery 方向 | P3-GROUP4 |
| Spatial Showcase | ⚠️ 旧 3D 视觉 | 中:P3D 范围,保守处理 | P3-GROUP4 |
| Login / Demo Admin | ⚠️ 运营密度但视觉未统一 | 中:theme/typography 统一 | P3-GROUP5 |
| 404 / states | ⚠️ 默认样式 | 低:统一品牌 | P3-GROUP5 |

---

## 1. 逐页审计

### 1.1 `/en` `/zh`(Home)— ✅ PASS
- 七段叙事、Hero spatial composition、facts rail、Featured 1+2、systems、stack、bundle、final CTA。
- console=0,overflow=false,无硬编码浅色面。
- **残留**:无。

### 1.2 `/products`(产品列表)— ❌ FAIL(旧视觉)
- **current visual problems**:六张等尺寸卡片网格(`CatalogTiles` grid),vision 确认"固定宽度高度完全一致、标准化布局、保守字体颜色,属于早期 P1/P2 设计"。
- **old design remnants**:`ProductCatalog.tsx` 的 recommended banner + 六等卡 grid + `CustomSelect` 旧控件。
- **layout problems**:无主次;所有产品同规格;无类别节奏。
- **information density**:卡片堆叠,无 editorial 层次。
- **typography**:h1 用 Sora(display),但卡片标题/正文为旧 Instrument Sans 小字号。
- **theme**:已 token 化(无硬编码色),但卡片大量 `--surface-elevated` 白面。
- **motion**:CatalogTiles 用 spring layout 插值(旧)。
- **responsive**:760px 以下网格压缩(旧,非独立构图)。
- **recommended replacement**:editorial product catalog(1 大 + 混合尺寸、类别节奏、真实 UI 预览、hairline 组织),废弃六等卡。Mobile 独立构图。

### 1.3 `/products/[slug]`(产品详情)— ❌ FAIL(缺内容)
- **current visual problems**:`ProductDetailPage` 为 标题+预览+价格+大空白;vision 确认"缺少 product story、use cases、compatibility、related products;有空白区域"。
- **layout problems**:信息分区少,页面高度大部分空白。
- **recommended replacement**:统一详情模板——Hero、Product interface preview、Overview、What is included、Key workflows/use cases、Compatibility/format、Commercial license、Related products、Purchase CTA;不同产品不同 preview composition。

### 1.4 `/products/all-access`(Bundle)— ❌ FAIL(布局不完整)
- **current visual problems**:`AllAccessPage.tsx` 内容布局不完整,右侧/辅助空间缺乏有效信息(人工审核 E)。
- **recommended replacement**:旗舰商业页——Buy one vs Get all six 关系、$249、included products、license、updates、support、value comparison;禁止虚构 24/7/SLA。

### 1.5 `/license`(License + FAQ)— ❌ FAIL(FAQ 动画 bug)
- **known legacy issue(人工审核 A)**:FAQ accordion 用 `motion.p` + `height: 0 → auto` + `getMotionPreset("control")`(spring)。动态探针实测:相邻按钮 y 坐标打开时跳动 **49.7px**、快速切换后残留 **26px** 跳动——bounce/相邻跳动确认。
- **recommended replacement**:稳定 accordion——trigger/content/parent/siblings 共享可预测 timeline;快速 open-close-open 无 bounce/ghost height;reduced-motion instant。

### 1.6 `/preview-lab`(Preview Lab)— ⚠️ 旧式双栏
- 旧式 aside 产品列表 + 单预览面板;无 spatial 语言。
- **recommended replacement**:Modulane Spatial Gallery(产品界面成为空间对象;Desktop 深度/聚焦;Mobile 轻量 fallback)。

### 1.7 `/spatial-showcase`(旧 3D)— ⚠️ P3D 范围
- 完整 3D(Canvas/CameraControls)存在;本轮允许读取但不全面重构(见 P3A 指令 26 / P3 指令 13)。
- **recommended**:Preview Lab 走新 Spatial Gallery 方向;spatial-showcase 保留为 P3D 记录。

### 1.8 Cart Drawer — ⚠️ 功能原型
- `CartDrawer.tsx` 基础商品列表+总价+邮箱表单;缺商品层级/license context/subtotal 清晰度。
- **recommended replacement**(P3-GROUP2):商品层级、price、license context、remove、subtotal、checkout progression、empty state;不改业务逻辑。

### 1.9 Cart Toast — ⚠️ 位置/视觉不符
- `CartToast.module.css`:固定 `bottom: 1.25rem` 右下 + 深色 `--ink` 大块。
- **required(人工审核 G)**:Desktop 右上;Mobile 顶部 safe-area;内容含 added product/price 简述/view cart/dismiss/live region;不要巨大 toast。

### 1.10 Review Order — ❌ 不存在
- Cart 直接 `POST /api/checkout` → Stripe。
- **required(人工审核 H)**:新增 Review Order 路由——Cart → Review Order → Stripe;展示 email/products/license/subtotal/total/secure checkout 说明;不确认 paid;不改 webhook。

### 1.11 Order Status — ⚠️ presentation 重做
- `OrderStatus.tsx` 基础状态展示;保留 public_reference 安全模型,不暴露 UUID/session/Resend ID。

### 1.12 Login / Demo Admin — ⚠️ 视觉未统一
- 业务/Auth 冻结;`DemoAdmin.tsx` 运营密度 OK 但需 theme/typography/controls/spacing/states 统一到 P3 系统;不能营销站化。

### 1.13 404 / states / 中文 / Dark — ⚠️ 需逐页 QA
- 404 为默认样式;中文已验证 sans(Noto Sans SC);Dark 需逐页 art direction(非反色)。

---

## 2. 已知问题清单(来自人工验收,不得遗漏)

| # | 问题 | 证据 | 处理 |
| --- | --- | --- | --- |
| A | License FAQ bounce/高度不同步/相邻跳动 | 动态探针:相邻按钮 y 跳 49.7px/26px | P3-GROUP3 稳定 accordion |
| B | 旧 Preview Lab/3D 视觉行为问题 | 代码阅读+截图 | P3-GROUP4 新 Spatial Gallery |
| C | Product listing 密度/完成度不足 | vision:六等卡旧网格 | P3-GROUP1 editorial catalog |
| D | Product detail 缺 story/included/use cases | vision 确认 | P3-GROUP1 统一详情模板 |
| E | Bundle 布局不完整(右侧空) | 人工审核+截图 | P3-GROUP1 旗舰商业页 |
| F | Cart 像功能原型 | 代码阅读 | P3-GROUP2 重做 |
| G | Toast 过简单(位置/内容) | 代码:右下深色块 | P3-GROUP2 右上/顶部 |
| H | 无 Review Order | Cart 直接 Stripe | P3-GROUP2 新增路由 |
| I | Order Status presentation | 代码阅读 | P3-GROUP2 重做 |
| J | Login/Demo Admin 视觉未统一 | 代码阅读 | P3-GROUP5 |
| K | 中文全站 QA | 已确认 sans 基础 | 各组内 |
| L | Dark 逐页 art direction | 需逐页 | 各组内 |

---

## 3. 执行分组

- **GROUP 1**:Products + Product Detail + Bundle
- **GROUP 2**:Cart + Review Order + Toast + Order Status
- **GROUP 3**:License + FAQ + content pages
- **GROUP 4**:Preview Lab / Spatial Gallery
- **GROUP 5**:Login + Demo Admin + states/404

每组:implement → browser QA → screenshot → vision critique → fix(≤3 passes)。最终统一人工 Gate。
