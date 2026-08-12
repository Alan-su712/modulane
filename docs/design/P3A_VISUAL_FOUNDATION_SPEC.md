# Modulane P3A 视觉基础设计合同

## 文档状态

- 阶段：P3A — Visual Foundation
- 适用范围：双语首页、共享页头、Products Mega Menu、移动导航、主题与字体基础
- 当前阶段：只定义合同，不执行实现
- 代码边界：不改变支付、订单、数据库、邮件、认证、接口、价格、内部商品键、SEO 路由或语言路由
- 固定内部商品键：all-access-bundle

## A. 目标

建立一套可以直接映射到当前 Next.js App Router 结构的视觉基础，使首页和共享导航具备以下可验证结果：

1. Light 与 Dark 都是独立配色方案；首次访问遵循系统偏好，存储偏好为 Light、Dark 或 System，解析主题始终为 Light 或 Dark。
2. 首页从当前五段结构调整为七段叙事：Hero、Capability Strip、Featured Products、Built as systems、Interactive Product Moment、All-Access Bundle、Final Editorial CTA。
3. 页头在桌面端保持 64–68px 高度和约 1240–1280px 内容宽度；Demo Admin 从主导航移至 Footer 的次级资源区域。
4. Products 菜单只有一个主要品牌 tint 区域，分类菜单使用中性悬停状态，不以绿色块制造多个焦点。
5. 英文与中文共享同一信息层级、间距和控件角色；中文默认使用现代无衬线，不把整页变成传统出版物风格。
6. 首页 Hero 使用轻量的分层产品界面预览；P3A 不引入完整三维展廊，移动端不运行复杂三维。
7. 所有重要状态都能在真实浏览器中以 1440px 桌面、390px 手机、EN、ZH、Light、Dark 复核。

## B. 非目标

本阶段明确不做以下事项：

- 不改 Stripe Checkout、Stripe Webhook、Supabase、Resend、Order Status、Admin Auth、Demo Admin 数据或 API 合同。
- 不改数据库结构、订单状态流转、商品价格、购物车替换逻辑或内部商品键 all-access-bundle。
- 不新增 SEO 路由、语言路由或产品分类路由。
- 不重做产品列表、产品详情、Bundle 详情、License、FAQ、Cart、Review Order、Toast 或 Admin。
- 不实现完整 Spatial Gallery，不改 features/spatial 下的完整 Canvas、相机、产品模块和空间交互。
- 不通过全屏遮罩、文字重新入场、图片淡出或三维重初始化完成主题切换。
- 不安装依赖，不引入新的三维方案，不把静态截图当作产品界面。

## C. 视觉原则

### 信息层级

- 采用左对齐的编辑式排版、清晰的标题层级、精确的内容内距和细边线。
- 视觉重点依次为：Hero 标题与主 CTA、Hero 空间预览、精选产品、Bundle。
- 同一视口只允许一个主要品牌 tint 区域；绿色不成为页面第二大色块。
- 大标题旁的区域必须包含实际产品界面、商品信息或有用事实，不用空白制造层次。
- 同一页卡片类结构最多三种；Capability Strip 与 Built as systems 使用开放排版，不使用重复白卡。

### 颜色角色

- Light 使用 off-white 画布、白色提升面、软中性灰、银色和极少量 sage。
- Dark 使用 graphite 画布、charcoal 分组面和少量提升的灰黑面；不使用大面积纯黑。
- Light 品牌色是低饱和 gray-sage，Dark 品牌色是 cold mint。
- 品牌色只用于主 CTA、选中态、少量价格或成功强调、Hero 空间边缘光和 Bundle 的小面积识别。
- 禁止墨绿、纯绿、大面积深绿卡片、荧光绿和黑底霓虹绿组合。Dark 不得使用实心深绿色品牌 surface。

### 内容规则

- 不增加未批准的 Hero 徽章、标签、伪指标、装饰性胶囊或产品承诺。
- 公共英文组合名统一为 Modulane All-Access Bundle；中文为 计划通。
- public display copy 可以更新，all-access-bundle、金额、订单和交易映射保持不变。
- 公共界面中的箭头、展开符号、购物袋和菜单图标使用现有 lucide-react 图标或同等质量的 SVG，不使用文字字符代替图标。

## D. 主题令牌架构

### 状态模型

- ThemeProvider 是唯一状态来源，维护 stored preference 与 resolved theme 两个概念。
- stored preference 的值为 Light、Dark 或 System；没有历史选择时按 System 处理，并由 prefers-color-scheme 决定初始渲染。
- resolved theme 只有 Light 或 Dark：stored preference 为 Light / Dark 时直接解析；为 System 时读取 prefers-color-scheme，并在系统偏好变化时更新。
- stored preference 写入版本化 localStorage 键 modulane-theme-v1；选择 System 等价于恢复跟随系统，不写入任何用户或环境敏感信息。
- 根元素使用 data-theme 属性：resolved Light 为 light，resolved Dark 为 dark；System 不作为 data-theme 值。
- Header 只提供 Light / Dark 二态 shortcut：resolved theme 为 Light 时点击保存 Dark，resolved theme 为 Dark 时点击保存 Light；它不循环到 System。
- Restore system / Follow system 只放在 Mobile Sheet 的 secondary settings；如 Footer 有合适的次级设置，也只能在那里提供。
- 初始脚本只负责在首屏前读取已保存值并设置解析后的属性，不输出环境变量、用户数据或凭据。
- 主题变更只过渡 background-color、border-color、color、box-shadow；时间范围为 180–260ms，不触发布局变化。

### Light 令牌目标

| 语义 | 目标值 | 使用范围 |
| --- | --- | --- |
| canvas | #f4f2ec | Level 0 页面画布 |
| surface-1 | #faf9f5 | Section 软分组 |
| surface-2 | #ebeae3 | 次级软分组或控件悬停 |
| surface-elevated | #fffefa | 互动面、菜单、Toast、Hero 面 |
| ink | #1b211e | 主文字和主要图标 |
| ink-muted | #626b64 | 正文次级文字、元数据 |
| structure | #d4d4ca | hairline 和普通边线 |
| structure-strong | #aeb2a8 | 主要分隔线和焦点边界 |
| signal | #627b6b | 主 CTA、选中态、少量价格强调 |
| signal-hover | #516858 | CTA 悬停和文字强调 |
| signal-soft | #dde6df | 唯一主要 sage tint 及选中软底 |

### Dark 令牌目标

| 语义 | 目标值 | 使用范围 |
| --- | --- | --- |
| canvas | #1d211f | Level 0 页面画布 |
| surface-1 | #252a27 | Section 软分组 |
| surface-2 | #2d322f | 次级软分组或控件悬停 |
| surface-elevated | #363b37 | 互动面、菜单、Toast、Hero 面 |
| ink | #f1f2ed | 主文字和主要图标 |
| ink-muted | #aab2aa | 正文次级文字、元数据 |
| structure | #414842 | hairline 和普通边线 |
| structure-strong | #59625b | 主要分隔线和焦点边界 |
| signal | #a2c2b0 | cold mint CTA、选中态、少量价格强调 |
| signal-hover | #bad6c5 | CTA 悬停和文字强调 |
| signal-soft | rgb(162 194 176 / 12%) | 基于 cold mint 的低透明 tint；底层仍是 graphite，不得成为实心深绿色 surface |

### 兼容与使用规则

- 保留当前被全站使用的语义别名 surface、muted、line、line-strong、success、error，改为指向主题令牌，避免一次性改动业务组件。
- 新增 canvas、surface-1、surface-2、surface-elevated、ink、ink-muted、structure、structure-strong、signal、signal-hover、signal-soft、shadow-elevated 的主题定义；Dark signal-soft 使用低透明 cold mint tint 或 graphite 加 mint 边线，不使用实心深绿色。
- 取消首页和共享预览中的硬编码浅色背景；能被首页看到的 ProductPreviewFragment 颜色改为语义预览令牌。
- 不把完整 Spatial Gallery 的三维背景在 P3A 中重做；features/spatial 的空间画布保持 P3D 风险记录。
- 阴影只用于 Level 2 面、Mega Menu、Hero 分层面、Bundle 和 Toast，且在 Dark 中使用低透明度，不形成持续黑色光晕。

## E. 字体与排版架构

- 90% 以上界面使用现代无衬线；导航、正文、按钮、表单、价格、产品名、Admin 和元数据统一使用无衬线。
- 英文继续使用当前已加载的 Instrument Sans、Sora 角色，但 Sora 只用于品牌或 Hero display，不让所有标题都变成展示字。
- 中文默认使用 PingFang SC、Microsoft YaHei、Noto Sans SC 和合理系统无衬线；Noto Serif SC 不再作为所有中文标题的默认字体。
- Editorial Serif 只允许用于 Hero 的少量 display expression、一个品牌 statement 或 Bundle 内的一处表达；不能出现在每个 section title。
- 英文与中文的标题、正文、元数据共享同一层级和间距。中文单独校准行高、断行、标点、数字和按钮宽度。

### 桌面类型角色

| 角色 | 范围 | 约束 |
| --- | --- | --- |
| Display XL | 72–88px | 只用于 Hero 主标题；英文不超过三行 |
| Display | 52–64px | Hero 次级表达或一个主要 statement |
| Section | 36–48px | Section 标题，默认无衬线 |
| Title | 24–30px | 产品名、Bundle 名、重要局部标题 |
| Body L | 18–20px | Hero 正文或较长说明 |
| Body | 15–17px | 普通正文和产品摘要 |
| Meta | 12–14px | 分类、事实、状态、辅助说明；中文不机械大写 |

### 手机类型规则

- 手机 Hero 主标题单独校准为约 46–56px 的视觉范围，不采用桌面字号乘 0.7。
- 手机 Section 标题控制在约 32–38px，正文保持可读行高，中文不因强制英文 tracking 而变窄。
- 价格和数字使用稳定的拉丁数字或当前等宽角色；不为了装饰引入新的字体依赖。
- 不使用浏览器默认的按钮、输入框、菜单文字尺寸。

## F. Surface 与 Radius 系统

### 三层表面

1. Level 0：canvas，承载页面大背景和开放排版。
2. Level 1：section / soft grouping，只用于区分段落或事实条，不制造层层卡片。
3. Level 2：interactive / product surface，用于产品预览、菜单、Bundle、Toast 和必要的交互面。

### Radius

- Small：8px，细小控制或局部面。
- Control：12px，按钮、输入、菜单条目和控件。
- Card：18px，精选产品面或实际产品预览容器。
- Feature：28px，Hero 空间面或 Bundle 主面，数量受限。
- Pill：只允许 tag、status、compact selector；不用于所有按钮。
- 不使用 section card → card → inner card 的嵌套；能用间距、字重、对齐和 hairline 表达的内容不加边框。

### 容器

- 桌面共享内容宽度为 1240–1280px，建议使用 80rem 作为上限并保留 24–32px 视口内距。
- 普通 Section 垂直内距控制在 96–144px；不连续放置两个有效内容占比低于 40% 且高度超过 600px 的段落。
- 普通桌面内容内距不低于约 20–24px；Hero 与主要产品面使用 comfortable / hero 两档。

## G. Header

### 信息结构

桌面页头只保留以下三列：

- 左：Modulane，点击回到当前语言首页。
- 中：Products、Bundle、License、Preview Lab。
- 右：Language、Theme、Cart。

Bundle 直接进入 /[locale]/products/all-access；License 进入 /[locale]/license；Preview Lab 进入 /[locale]/preview-lab。Demo Admin 只放在 Footer 的次级资源区，不能和 Products 同级。

### 视觉与状态

- 高度 64–68px；内容宽度 1240–1280px；背景保持轻透明，不做厚重胶囊容器。
- 初始状态以画布色和轻透明为主；滚动后仅增加少量不透明度、hairline 和轻微 blur。
- 不使用绿色导航条、持续阴影、大型圆角容器或全宽玻璃面。
- Language、Theme、Cart 均有可见文字或清晰 aria-label；购物袋数量变化只做小范围状态反馈。
- 页头主题控制只显示当前解析主题和可切换的另一主题；System / Follow system 不与 Products、Cart 等主动作竞争，只在移动次级设置或 Footer 次级设置中恢复。

## H. Products Mega Menu

### 结构

Products 打开固定几何的 Level 2 菜单，包含：

1. Featured：Modulane All-Access Bundle、6 products、$249，唯一允许出现明显 sage/mint tint 的区域。
2. Categories：中性分组标签，分组标题本身不是链接，也不伪装成分类路由。根据当前 catalog 的真实产品建立以下产品链接分组：Dashboards → Metric Dashboard；AI & Startup → AI Startup Kit、SaaS Launch Kit；Developer Tools → Developer Tool Kit；Productivity → Admin Workspace；Fintech → Fintech Launch。
3. View all products：文本链接，进入 /[locale]/products，不使用绿色实心大按钮。

由于 SEO 分类路由已冻结，Category heading 不创建新路由、不触发假 filter；组内链接只进入现有 /[locale]/products/[slug] 产品详情，View all products 继续进入 /[locale]/products。

### 交互

- 菜单打开、关闭和类别切换不改变外层页头或 Hero 的几何尺寸。
- 保留当前 menu、submenu、focus 回归和 Escape 关闭语义；补齐 Enter、Space、Arrow Up、Arrow Down、Arrow Left、Arrow Right、Home、End、Tab 和 click-outside 行为。
- 类别 hover 只允许 subtle neutral background、文字强调和小幅箭头移动。
- 菜单开合使用 menu 时长，低位移、可中断、支持 reduced motion；不使用缩放改变面板几何。
- 菜单在窄桌面视口处理边界，不溢出 viewport，不出现系统默认 option 面板。

## I. Mobile Navigation

- 手机页头保持一行：Modulane、Theme、Bag，以及可访问的菜单按钮。
- 导航打开后使用 iOS-inspired navigation sheet：有遮罩、提升面、圆角只用于 sheet 本身，顶部安全区和底部安全区正确处理。
- 主导航顺序：Products、Bundle、Preview Lab、License。
- 次级区域顺序：Language、Theme settings（Light、Dark、Follow system）、Demo Admin。Demo Admin 与 Follow system 必须有分组分隔，不能与 Products 同级竞争；Header 的二态 shortcut 仍不循环到 System。
- 打开后锁定背景滚动，关闭时恢复原滚动位置和菜单按钮焦点；Escape、遮罩点击和关闭按钮都可关闭。
- 键盘 Tab 只在 sheet 内循环；关闭时焦点回到打开按钮。
- Mobile 菜单按纵向层级重新排版，不把桌面双栏菜单压缩为小卡片网格。

## J. Homepage 七段构图

### Section 1：Hero

- 桌面采用约 56–60% / 40–44% 的左右构图；左侧依次为 eyebrow、headline、body、primary CTA、secondary action、compact proof points。
- 右侧使用轻量分层产品界面预览：优先复用 ProductPreviewFragment 的真实界面片段，通过有限层级、透明白面、银色和 sage 环境光表达空间关系。
- Hero 主文案最大宽度约 620px，英文主标题不超过三行；视觉不能遮挡标题。
- 保留现有产品定位语义和以下允许文案，不额外加入伪指标：6 curated products、Commercial license、Bilingual EN / 中文、Built for real workflows。中文采用自然翻译。
- 只保留一个主 CTA；绿色视觉面积控制在约 8–10% 以内。
- 390px 重新构图为纵向：eyebrow → headline → description → CTA → secondary action → spatial visual → facts；不运行复杂三维。

### Section 2：Capability Strip

- 使用一条 editorial facts row，不做四张卡。
- 展示 6 curated products、Commercial license、Bilingual EN / 中文、Built for real workflows 四项事实。
- 通过对齐、数字或短标签、hairline 和横向节奏建立层级；手机端可换行成有序事实列表，但不变成卡片网格。

### Section 3：Featured Products

- 首页只强调三个旗舰产品：Metric Dashboard、AI Startup Kit、Admin Workspace。
- 桌面采用 1 个大产品面 + 2 个小产品面；三个面不能同规格重复。
- 每个产品至少包含 category、name、one-line positioning、actual UI preview、price、Explore。
- 使用首页专用展示组件，不直接改造 CatalogTiles；CatalogTiles 继续服务产品目录。
- View all 6 products → 为文本动作，进入 /[locale]/products，不提供新的筛选或结算逻辑。

### Section 4：Built as systems, not templates

- 使用编辑式左右分栏，不使用三个传统 icon card。
- 左侧为一个主要 statement；右侧以 01 Structured、02 Adaptable、03 Commercial 三行事实建立节奏。
- 依靠字号、数字、对齐和分隔线组织内容；不使用连续白色圆角卡片。

### Section 5：Interactive Product Moment

- 只做 P3D 的预告，不是完整空间展廊。
- 展示 Dashboard、AI Workspace、Developer Kit 三个真实界面片段，使用低幅度的滚动层级或受控堆叠。
- 桌面可以使用错位平面与轻微深度；滚动必须是正常页面滚动，不接管滚轮。
- 手机使用受控堆叠或横向呈现，不把桌面空间压缩为不可读缩略图。
- 不修改 features/spatial 的完整三维实现；不引入新的 Canvas、相机或 WebGL 路径。

### Section 6：All-Access Bundle

- 公开英文名为 Modulane All-Access Bundle，中文为 计划通；内部商品键仍为 all-access-bundle。
- 展示品牌 statement、6 products、commercial license、future updates、priority support、$249 和 CTA。
- Light 使用极淡 sage ambient tint，Dark 使用 graphite + 极淡 mint illumination；禁止整块绿色。
- CTA 进入现有 Bundle 路由，不改变购物车、订单或价格逻辑。

### Section 7：Final Editorial CTA

- 使用两行编辑式结尾：Start with one product. / Or take the whole system.；中文保持同一语义和短句节奏。
- 提供 Explore products 与 View All-Access Bundle 两个动作，之后直接进入现有 Footer。
- 不再在首页 Footer 前额外插入独立的旧 SpatialEntry 横条；空间预告已归入 Section 5。

## K. Motion 语言

### 时长与幅度

- Reveal：opacity + Y 12–20px，400–650ms；只用于 Hero 和需要建立顺序的主要内容。
- Micro：120–220ms，用于箭头、计数、选中反馈。
- Panel：220–360ms，用于 Mega Menu、Mobile Sheet 和局部面。
- Spatial：低幅度、慢速；浮动、轻微 tilt 和 2–4px 层间位移。

### 语义

- Product hover：预览面、边线或箭头响应。
- CTA hover：前景/背景和极小的物理反馈。
- Text link hover：箭头平移。
- Menu hover：中性面和文字响应。
- Spatial hover：深度或边缘光。
- 禁止所有卡片统一 translateY(-4px)，禁止连续旋转、飞散卡片、overshoot、大幅缩放和夸张 spring。

### 减少动效

- prefers-reduced-motion 下保留内容、焦点、菜单和主题功能，只移除非必要位移、视差、浮动、tilt 和镜头动画。
- 主题切换不重新挂载 ProductPreviewFragment，不重置三维，不让文字重新 enter。
- 所有开合必须可中断；快速反向操作不能留下幽灵层、滚动锁或失焦状态。

## L. 响应式行为

按三种构图实现，禁止 desktop transform scale(.8)：

| 构图 | 宽度 | 规则 |
| --- | --- | --- |
| Desktop | >=1180px | Hero 双栏、Featured 1 大 2 小、Facts 横排、Stack 有限深度 |
| Tablet | 768–1179px | 保留信息层级，压缩列宽；必要时 Hero 媒体下移，菜单保持完整 |
| Mobile | <=767px | Hero 纵排、Facts 有序换行、Featured 纵向、Stack 横向或受控堆叠、Mobile Sheet |

所有构图必须满足：

- 1440px、390px、EN、ZH 均无页面级横向溢出。
- 中文标题、产品名、价格和 CTA 不出现逐字换行或被裁切。
- 内容内距按优先级重新组织，不能机械复制桌面间距。
- 首屏主内容和 CTA 可见；下一段有明确预览，不用空白填充。

## M. 视觉回归风险

| 风险 | 当前证据 | P3A 处理 |
| --- | --- | --- |
| 主题只有 Light | styles/tokens.css 与 app/globals.css 只有单一主题变量 | 建立 stored preference、resolved theme、Light/Dark shortcut 和 Follow system 恢复路径 |
| 中文默认展示字偏传统 | app/[locale]/layout.tsx 加载 Noto Serif SC，globals.css 将中文标题指向 display | 中文默认切换为无衬线，Serif 只保留显式 editorial 角色 |
| 页头职责过度集中 | components/SiteShell.tsx 同时包含页头、菜单、移动导航、页脚、购物车挂载 | 保留壳层边界，拆出主题行为；只在共享导航范围内重构 |
| Mega Menu 绿色焦点过多 | components/SiteShell.module.css 的 groupActive、groupDirectRecommended 使用 signal-soft | Bundle 作为唯一 tint，分类改中性悬停；类别标题不作为链接 |
| 首页结构重复 | HomePage 当前使用 CatalogTiles 四列网格、单独 lab、整块深色 bundle 和 philosophy 四列 | 首页使用专用 FeaturedProducts 与 SpatialProductStack，按七段重排 |
| 目录组件与首页耦合 | CatalogTiles 同时被 HomePage 和 ProductCatalog 使用 | 不修改 CatalogTiles 的目录语义，新增首页专用组件 |
| 预览组件有硬编码浅色面 | features/live-preview/PreviewPanel.module.css 含多处固定浅色值 | 只把首页可见预览所需颜色迁移到语义预览令牌，不改产品数据和交互 |
| 完整三维越界 | features/spatial/SpatialShowcase.tsx、SpatialScene.tsx 已有 Canvas、相机和 fallback | P3A 只复用产品预览数据，完整空间实现留给 P3D |
| 商品名与交易数据共享 | lib/catalog/products.ts 的 name 同时被展示、订单和 Checkout 使用 | 只允许 public display copy 变更；实施时单独核对订单快照和支付展示，不改 key、price、状态或接口 |
| 旧孤立样式 | components/Storefront.module.css 未被当前 Storefront.tsx 引用 | 不在 P3A 删除；不把它作为新设计的来源 |

## N. 截图验收矩阵

以下截图在实现阶段必须以真实浏览器、实际 viewport 生成，输出到仓库外。脚本优先读取 P3A_SCREENSHOT_DIR；未提供时从脚本位置推导仓库外 sibling 目录，不写死盘符或项目绝对路径。当前设计阶段不生成改造后截图。

| 编号 | 页面状态 | 视口 | 目的 |
| --- | --- | --- | --- |
| 01 | Home EN Light | 1440×900 | 首屏、七段节奏和英文排版 |
| 02 | Home ZH Light | 1440×900 | 中文字体、断行和 CTA 宽度 |
| 03 | Home EN Dark | 1440×900 | Dark 独立配色和空间层级 |
| 04 | Home ZH Dark | 1440×900 | 中文 Dark 视觉一致性 |
| 05 | Home EN Light | 390×844 | 手机 Hero 纵向构图和事实区 |
| 06 | Home ZH Dark | 390×844 | 手机中文、Dark 和纵向层级 |
| 07 | Mega Menu Light | 1440×900 | 单一 tint、稳定几何、键盘状态 |
| 08 | Mega Menu Dark | 1440×900 | Dark 菜单层级和边线 |
| 09 | Mobile Menu Light | 390×844 | Sheet、遮罩、焦点和安全区 |
| 10 | Mobile Menu Dark | 390×844 | Dark Sheet、次级资源和主题控制 |

每张截图需同时记录：URL、viewport、locale、theme、滚动位置、控制台错误数、页面级横向溢出状态。截图验收必须覆盖首屏、Menu 打开态、Mobile Sheet 打开态和至少一次主题切换后的稳定状态，不要求机械生成全部组合。

## O. 明确禁止模式

- 绿色导航条、厚玻璃、巨大圆角外壳、持续阴影和满屏绿色卡片。
- Dark solid dark-green brand surface；Dark 的品牌识别只能通过 cold mint 的低透明 tint、边线或边缘光叠加在 neutral graphite 上表达。
- 纯黑大面积背景、荧光绿、霓虹发光、赛博朋克、游戏 HUD、旋转立方体、显示器模型。
- 全站所有元素大圆角、所有按钮胶囊化、卡片套卡片和重复白色圆角卡片网格。
- Hero 复杂三维、手机端复杂三维、连续旋转、scroll-jacking、滚轮接管、夸张 spring、飞行卡片。
- 以未批准的 eyebrow、badge、pill、伪指标或新产品承诺填充空间。
- 改写 all-access-bundle、价格、订单逻辑、Stripe、Supabase、Resend、Admin Auth、API、数据库或路由。
- 通过改造完整 Spatial Gallery 来完成 P3A。
- 以 lint、typecheck、测试通过或“看起来高级”替代真实 Light/Dark、EN/ZH、Desktop/Mobile 截图证据。
