# Modulane Phase 1C：动效、空间展示与中文排版设计

## 目标

在不改变既有商店信息架构、支付边界或产品数据的前提下，将 Modulane 从静态的优质模板商店升级为具有克制反馈与独特空间记忆点的数字产品体验。Phase 1C 不接入 Stripe、Supabase、Resend，不进入 Phase 2，不推送或部署。

## 已确认设计

### 动效系统

全局使用 CSS 自定义属性定义即时、快速、基础和慢速时长，以及标准、强调和退出缓动。页面主内容仅做 4–10px 的短距离淡入；导航、目录 tile、预览切换、FAQ、后台详情与抽屉复用这些 token。`prefers-reduced-motion: reduce` 将常规动效压缩为几乎即时，并保留所有交互。

### 加入购物车反馈

购物车上下文除现有购物项外记录可撤销的最近添加事件与组合包替换数量。所有“加入购物车”按钮显示短暂的“已加入”状态；页面级 toast 以 `aria-live` 告知商品、提供“查看购物车”和“撤销”，hover 或键盘焦点时暂停自动关闭。购物车数字使用短暂缩放，桌面以右上角 toast 呈现、移动端固定于安全底部。组合包加入时明确报告被替换的单品数。

### Spatial Showcase

新增 `/[locale]/spatial-showcase`。页面拥有六个对应产品数据的空间模块，采用暖中性背景、深色结构和 signal green 选中边缘。R3F Canvas 使用 `dynamic()`、`ssr: false` 与客户端组件加载，普通 Home、Products、License、Demo Admin 不导入 three。Canvas 使用 `frameloop="demand"`、受限 DPR、无实时阴影、高度受限的 OrbitControls；桌面支持轻量 hover/选择/相机聚焦，移动端保留 tap 与简化几何。WebGL 不可用时显示与同一产品映射相同的 2.5D DOM Gallery，不会黑屏。

信息 rail 是可访问 DOM，而不是 canvas 文字：选中模块后显示名称、分类、价格、描述、查看产品和加入购物车。Escape 清除 focus。展示页入口放入首页轻量 CTA、Preview Lab 和 Footer Explore，不成为主导航一级项。

### 首页 teaser

首页不加载 Three.js；Hero 的既有软件界面 composition 保持主导，仅增加明确的“Enter Spatial Showcase / 进入空间展示”链接。这样首屏仍直接传达 premium SaaS templates 与 UI kits，而空间体验集中在独立路由。

### 中文字体与排版

英文继续采用现有现代 Sans/Mono 层级；中文通过 `next/font/google` 的 Noto Sans SC 建立合法、可缓存的简体中文 UI 字体。locale layout 将 `lang` 放在页面根元素，`html[lang="zh"]` 独立调整标题字重、行高、负字距、正文行长、按钮高度与 metadata tracking。价格和代码类数值仍可使用 Latin mono。中文不使用 uppercase 或英文式大 tracking。

## 架构边界

- `features/motion/`：motion token、偏好检测与通用 enter state。
- `features/cart/`：cart reducer 的反馈事件、toast 与所有 Add-to-cart 可复用按钮状态。
- `features/spatial/`：产品映射、能力判断、DOM fallback、R3F scene 与信息 rail。
- `app/[locale]/spatial-showcase/`：仅路由、metadata 与 SiteShell 组合。
- 现有产品、Preview Lab、FAQ、Demo Admin：仅接入动效 token 与既有数据，不迁移业务逻辑。

## 性能与可访问性约束

- R3F、drei、three 仅存在于 Spatial Showcase dynamic chunk。
- Canvas 在不可见或静止时不连续 render；移动端 DPR 不超过 1.25，桌面不超过 1.5。
- 不使用 GLTF、大量粒子、bloom、motion blur 或实时阴影。
- 所有关键信息、动作和 fallback 都保留 DOM 语义、键盘可达和本地化文本。
- reduced-motion 下无视差、stagger、ghost 飞行或镜头 flight。

## 验收标准

单元测试覆盖 reducer feedback、Undo、组合包替换、动效偏好、空间产品映射和回退判断；Playwright 覆盖 EN/ZH toast、cart、Preview Lab、Spatial 页面及 390px。最终检查普通页面 bundle 不包含 three 入口、全站无横向溢出、无 console/WebGL/hydration 错误，并输出 9 张真实 Chromium 截图。
