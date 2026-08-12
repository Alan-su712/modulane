# Modulane P3A 实施计划

## 计划状态

- 目标分支：design/p3a-visual-foundation
- 当前状态：未开始实现；本轮只提交本计划与设计合同
- 执行顺序：先完成 Task 0，再按三个 execution checkpoint 分段执行；任何 checkpoint 未获人工批准，不得进入下一个 checkpoint
- 禁止范围：后端、支付、数据库、邮件、订单、认证、接口、价格、内部商品键、SEO 路由、语言路由、产品目录行为和完整三维空间
- 固定内部商品键：all-access-bundle

## 1. 实际结构盘点

### existing files to reuse

| 文件 | 可复用职责 | P3A 约束 |
| --- | --- | --- |
| components/SiteShell.tsx | 当前页头、Products 菜单、移动导航、Footer、CartProvider 挂载、购物车焦点回归 | 保留购物车和 localePath 语义；只改共享导航和主题入口 |
| components/SiteShell.module.css | 当前页头、下拉菜单、移动导航、Footer 的布局边界 | 重写视觉规则时保持稳定菜单几何和可访问焦点样式 |
| components/Storefront.tsx | 首页组合入口 | 保留 SiteShell 与 HomePage；移除首页外置的旧 SpatialEntry 挂条调用 |
| features/live-preview/ProductPreviewFragment.tsx | Metrics、AI、Admin 等真实界面片段 | 作为 Hero、精选产品和空间预告的代码原生视觉素材；不改数据交互合同 |
| features/live-preview/PreviewPanel.module.css | 预览片段共享密度和内边距令牌 | 只迁移首页需要的固定颜色到语义预览令牌，不重做产品详情布局 |
| lib/catalog/products.ts | 产品 slug、价格、类别、名称、摘要和产品清单 | 将英文 Bundle 名称更新为 Modulane All-Access Bundle；仅改 public display copy，保留 key、price、kind 和订单映射 |
| lib/catalog/types.ts | ProductSlug 与 Product 类型 | 不改类型和内部商品键 |
| lib/i18n/locales.ts | en / zh 语言边界 | 不增加语言 |
| lib/i18n/routes.ts | localePath、switchLocalePath | 所有新链接继续使用现有路由函数 |
| lib/i18n/typography.ts | locale class 与字体角色出口 | 调整为无衬线优先的中文角色，不改变 locale 路由 |
| lib/motion/presets.ts | menu、panel、hero、spatialFocus 等现有动效来源 | 复用现有入口；只在 P3A 所需的 preset 范围内压低回弹和位移 |
| features/motion/motion.ts | reduced motion 的时间设置 | 保留 reduced motion 关闭非必要过渡的行为 |
| features/spatial/spatial-products.ts | 六个单品的稳定 slug 和产品信息 | 只读复用三项产品名称或数据；不改空间定位配置 |
| features/spatial/SpatialEntry.tsx | Preview Lab 仍可使用的空间入口 | 不作为首页 P3A Section 5 的最终结构 |

### existing files to modify

| 文件 | 修改目的 | 不可触碰部分 |
| --- | --- | --- |
| styles/tokens.css | 建立 Light/Dark/System 语义令牌、radius、容器、主题过渡令牌 | 不删除全站仍在使用的兼容别名 |
| app/globals.css | 应用主题属性、中文无衬线默认、主题过渡、reduced motion 和基础焦点 | 不改路由、请求或业务状态 |
| app/layout.tsx | 挂载 ThemeProvider、避免主题初始闪烁、保留现有 metadata | 不改 SEO 内容结构或 metadata 语义 |
| app/[locale]/layout.tsx | 调整英文/中文字体角色，保留当前 next/font 加载和 locale class | 不新增字体依赖，不改变语言参数处理 |
| components/SiteShell.tsx | 页头结构、主题入口、Bundle 入口、Demo Admin Footer 资源、Mega Menu 数据和移动 Sheet | 不改 CartProvider、CartDrawer、CartToast、购物车焦点回归或商品 key |
| components/SiteShell.module.css | 页头、Mega Menu、Mobile Sheet、Footer 的新视觉和三种响应式构图 | 不使用全站绿色条、厚玻璃或持续阴影 |
| features/storefront/HomePage.tsx | 从当前五段结构改成七段首页组合 | 不把 ProductCatalog、Cart、订单或完整 Spatial Gallery 逻辑引入首页 |
| features/storefront/HomePage.module.css | 首页容器、密度、七段布局和断点 | 不用 desktop transform scale(.8)，不以固定大留白填充 |
| lib/catalog/products.ts | 只更新需要公开展示的英文 Bundle 文案为 Modulane All-Access Bundle | 不改 all-access-bundle、价格、currency、kind、交易字段或中文计划通 |
| e2e/storefront.spec.ts | 更新公共英文名断言，补充页头、主题、菜单和七段首页的针对性断言 | 不把新视觉验收扩成后端或订单全量测试 |
| e2e/visual.spec.ts | 只在实现完成后补充 P3A 相关真实截图入口 | 截图写到仓库外或 test-results，不提交敏感数据 |
| e2e/responsive.spec.ts | 增加 P3A 首页、Sheet、主题状态的横向溢出检查 | 不改变其他页面的既有回归范围 |
| e2e/accessibility-baseline.spec.ts | 验证 Theme、Mega Menu、Mobile Sheet 的可访问名称与焦点 | 不删除既有语义检查 |

### files to replace

这里的“替换”指替换文件内的首页或共享导航结构，不删除文件：

- features/storefront/HomePage.tsx：替换当前 Hero、四产品 CatalogTiles、Preview Lab、整块 Bundle、四列 philosophy 结构。
- features/storefront/HomePage.module.css：替换当前五段的固定布局、过大的深色 Bundle 面和重复卡片网格规则。
- components/SiteShell.tsx 与 components/SiteShell.module.css：替换当前包含 Home、Demo Admin、两类绿色菜单组和普通移动网格的导航结构。

不替换、不删除以下文件：features/catalog/CatalogTiles.tsx、features/catalog/CatalogTiles.module.css、features/spatial/SpatialShowcase.tsx、features/spatial/SpatialScene.tsx、components/Storefront.module.css。

### new files actually needed

| 文件 | 原因 |
| --- | --- |
| components/theme/ThemeProvider.tsx | 集中管理 System、Light、Dark、localStorage 和 data-theme |
| components/theme/ThemeToggle.tsx | 为桌面页头与移动 Sheet 提供同一主题控制和 aria 状态 |
| features/storefront/HeroSpatialPreview.tsx | 将 Hero 的轻量分层产品预览从首页组合中隔离 |
| features/storefront/HeroSpatialPreview.module.css | 管理 Hero 分层、透明面、深度位移和手机降级 |
| features/storefront/FeaturedProducts.tsx | 首页专用的 1 大 2 小精选产品结构，避免改造 CatalogTiles |
| features/storefront/FeaturedProducts.module.css | 管理精选产品的不等规格布局、预览面和 Explore 动作 |
| features/storefront/SpatialProductStack.tsx | 首页 P3D 预告的三个产品界面堆叠 |
| features/storefront/SpatialProductStack.module.css | 管理正常滚动下的桌面层级和手机横向呈现 |
| scripts/capture-p3a.mjs | 生成设计合同要求的 8–10 张真实截图，输出目录保持在仓库外 |

不新增任何后端文件、数据库迁移、API route、依赖或完整三维组件。

## 2. 执行前不变量

在开始 Task 1 前记录并持续守护：

- git status 只有本计划与设计合同允许的 docs 变更。
- git branch --show-current 为 design/p3a-visual-foundation。
- all-access-bundle、所有价格、订单状态、Stripe / Supabase / Resend / Admin Auth 文件不在修改清单。
- 既有 localePath、switchLocalePath 和现有 SEO 路由不变。
- 完整 Spatial Gallery 只读，不作为 P3A 实现入口。

## 3. Execution checkpoints

### CHECKPOINT A — shared visual foundation

执行 Task 0、Task 1、Task 2、Task 3、Task 4，完成 Theme、Typography、Header、Mega Menu、Mobile Navigation 后立即停止。

必须输出实际截图：Desktop Header Light / Dark、Mega Menu Light / Dark、Mobile Menu Light / Dark，并以 EN / ZH 覆盖关键组合。必须对照 Task 0 的 P2E baseline 做一次 self-critique；最多允许两次局部修正。完成后等待人工批准，未获批准不得进入 Task 5。

### CHECKPOINT B — homepage foundation

只有 CHECKPOINT A 获人工批准后，才执行 Task 5、Task 6。完成 Homepage seven-section architecture 与 Hero spatial preview 后立即停止。

必须输出 Home EN Light 1440、Home ZH Light 1440、Home EN Dark 1440、Home ZH Dark 1440、Home EN Light 390、Home ZH Dark 390，并进行 before / after visual critique；最多允许两次局部 self-correction。完成后等待人工批准，未获批准不得进入 Task 7。

### CHECKPOINT C — final P3A gate

只有 CHECKPOINT B 获人工批准后，才执行 Task 7、Task 8、Task 9，完成 responsive refinement、final screenshot matrix、targeted regression，并交付 P3A final visual Gate。

执行 agent 不得一次性执行 Task 0–9，也不得把截图、自动化通过或自我判断当作人工批准。

## 4. Task 0：Capture P2E Visual Baseline

### Files

scripts/capture-p3a.mjs；仓库外或被 Git 忽略的截图输出目录。

### Purpose

在任何 P3A UI 文件修改前，记录当前 P2E 稳定界面的 before baseline。Baseline 只是后续 before / after critique 的对照证据，不是新的视觉验收 Gate。

### Exact acceptance conditions

1. 在当前实现、当前提交和当前默认主题下捕获 Home EN desktop（1440×900）、Home ZH desktop（1440×900）、Home EN mobile（390×844）、Mega Menu desktop（1440×900）。
2. 每张 baseline 记录 URL、viewport、locale、当时解析主题、滚动位置、控制台错误数、页面级横向溢出状态、Git commit 和捕获时间。
3. 脚本优先读取环境变量 P3A_SCREENSHOT_DIR；没有该变量时，使用由脚本位置推导的仓库外 sibling 目录，例如仓库同级的 modulane-p3a-screenshots，不写死盘符、用户目录或项目绝对路径。
4. baseline 输出不写入仓库，不被 Git track；脚本不能把截图路径硬编码为 F: 或任何特定机器路径。
5. Task 0 不修改 React、CSS、TS、业务逻辑或页面行为；只允许创建截图脚本和仓库外输出。

### Tests / checks

- 使用现有 Playwright 配置或 Browser/IAB，保持项目真实 host。
- 对四张截图执行页面身份、非空页面、无框架错误层、console、broken asset、overflow 检查。
- 用 git status --short 确认 baseline 图片没有进入工作区。

### Visual evidence required

四张 P2E baseline：Home EN desktop、Home ZH desktop、Home EN mobile、Mega Menu desktop；另附 metadata 清单。

### Dependencies

无；必须在 Task 1 之前完成。

### 下一任务 Gate

四张 baseline 可打开、metadata 完整、输出路径可移植且未进入 Git 后，才允许修改任何 P3A UI 文件并进入 Task 1。

## 5. Task 1：theme + visual tokens

### Files

styles/tokens.css、app/globals.css、app/layout.tsx、components/theme/ThemeProvider.tsx。

### Purpose

建立语义颜色、三层表面、有限 radius、容器宽度、主题过渡和 System / Light / Dark 状态，使后续页头和首页只依赖令牌。

### Exact acceptance conditions

1. 无 stored preference 或 stored preference 为 System 时，页面首屏使用系统 prefers-color-scheme。
2. 选择 Light 或 Dark 后，刷新页面仍保持 explicit preference；选择 Follow system 后存储 System 并重新跟随系统。
3. Light 与 Dark 的 canvas、surface、ink、structure、signal、shadow 均来自两套独立值，不能通过简单反转获得。
4. resolved theme 只有 Light 或 Dark；Header shortcut 根据 resolved theme 在 explicit Light 与 explicit Dark 之间切换，不循环到 System。
5. 主题切换只影响 background、border、foreground、shadow，不改变布局尺寸、图片透明度、文字入场或三维挂载。
6. 兼容别名继续解析到语义令牌；页面不存在纯黑大面积底色或实心深绿色品牌 surface。
7. reduced motion 下主题功能和焦点功能仍可用，非必要过渡被关闭。

### Tests / checks

- 用浏览器分别模拟 prefers-color-scheme light / dark，验证首次渲染。
- 在真实浏览器中选择 Light、Dark、System，刷新并再次读取根元素属性和 localStorage。
- 检查页面级横向溢出、控制台错误、Hydration 警告和初始闪烁。
- 只运行与主题和首页相关的类型检查、静态检查和后续针对性浏览器检查。

### Visual evidence required

Home EN Light 1440、Home EN Dark 1440、Mobile Menu Light 390、Mobile Menu Dark 390；至少包含主题切换前后稳定画面各一张。

### Dependencies

Task 0 的 P2E baseline。

### 下一任务 Gate

两套主题令牌在首屏、页头、菜单和预览面可读；System / Light / Dark 持久化通过；无布局跳变和未解释控制台错误，才进入 Task 2。

## 6. Task 2：typography

### Files

app/[locale]/layout.tsx、lib/i18n/typography.ts、app/globals.css、styles/tokens.css。

### Purpose

把中文从全局 Noto Serif SC 展示字改为现代无衬线默认，并建立 Hero、Section、Title、Body、Meta、Editorial 的角色边界。

### Exact acceptance conditions

1. 导航、正文、按钮、价格、产品名、Footer 和元数据均使用 sans 角色。
2. 中文默认字体顺序包含 PingFang SC、Microsoft YaHei、Noto Sans SC 和合理系统无衬线。
3. Noto Serif SC 只在显式 editorial 角色出现；普通 section title 不使用 Serif。
4. EN / ZH 在 1440px 下标题层级、按钮高度和段落宽度属于同一品牌；中文不出现传统出版物式大 tracking。
5. Hero 英文标题不超过三行；390px 中文和英文 CTA 不被裁切或逐字断行。

### Tests / checks

- 使用浏览器 computed style 检查 H1、H2、body、button、price、metadata 的 font-family、font-size、font-weight、line-height。
- 访问 /en 与 /zh，记录 1440×900、390×844 的首屏换行和按钮盒尺寸。
- 运行与 lib/i18n 及首页相关的类型检查和已有字体测试。

### Visual evidence required

Home EN Light 1440、Home ZH Light 1440、Home EN Light 390、Home ZH Dark 390；对照标题行数、中文行高、价格和元数据。

### Dependencies

依赖 Task 1 的主题和类型令牌。

### 下一任务 Gate

四个视口的字体角色与换行稳定；无新增字体依赖；中文不再全局使用 Serif，才进入 Task 3。

## 7. Task 3：Header + theme control

### Files

components/SiteShell.tsx、components/SiteShell.module.css、components/theme/ThemeToggle.tsx、components/Storefront.tsx。

### Purpose

把共享页头收敛到 Modulane、Products、Bundle、License、Preview Lab / Language、Theme、Cart，并将 Demo Admin 降到 Footer 次级资源区。

### Exact acceptance conditions

1. 桌面页头高度为 64–68px，内容最大宽度为 1240–1280px。
2. 主导航不出现 Home 和 Demo Admin；品牌仍能回到当前语言首页，Bundle 使用现有 Bundle 路由。
3. 右侧有 Language、Light/Dark shortcut、Cart；shortcut 根据 resolved theme 切换到另一显式主题，不循环到 System；主题控制与移动 Sheet 共用 ThemeProvider。
4. 滚动前后只改变透明度、hairline 和轻微 blur，不出现绿色导航条、厚玻璃或持续阴影。
5. 购物车开合、焦点回归、购物车数量反馈和 locale 切换保持原有行为。
6. Storefront 不再在 HomePage 外部追加旧 SpatialEntry 横条。

### Tests / checks

- 运行现有首页语言切换和购物车相关针对性用例。
- 浏览器检查页头在 1440、1024、390 的尺寸、焦点环、主题切换和链接目标。
- 键盘 Tab 顺序必须覆盖品牌、主导航、主题、购物车和菜单按钮。

### Visual evidence required

Home EN Light 1440、Home EN Dark 1440、Home ZH Light 1440；同时记录页头滚动前后各一张局部画面。

### Dependencies

Task 1、Task 2。

### 下一任务 Gate

页头结构、路由、购物车行为、locale 行为和主题入口通过，且 Demo Admin 只出现在 Footer 资源区，才进入 Task 4。

## 8. Task 4：Mega Menu + mobile navigation

### Files

components/SiteShell.tsx、components/SiteShell.module.css、components/theme/ThemeToggle.tsx。

### Purpose

重建 Products 菜单和移动导航 Sheet，保留现有可访问性与焦点语义，消除多绿色焦点。

### Exact acceptance conditions

1. Mega Menu 固定外层宽高和锚点；打开、关闭、类别切换不改变 Hero 或页头几何。
2. Featured 只有一个 sage/mint tint 区域，显示 Modulane All-Access Bundle、6 products、$249。
3. Categories 只显示非链接分组标签，并按真实 catalog 数据展示产品链接：Dashboards → Metric Dashboard；AI & Startup → AI Startup Kit、SaaS Launch Kit；Developer Tools → Developer Tool Kit；Productivity → Admin Workspace；Fintech → Fintech Launch。
4. Category heading 不进入路由、不触发假 filter；组内链接进入现有产品详情，View all products 是文本链接并进入现有 /[locale]/products。
5. 菜单支持 click、click-outside、Escape、Enter、Space、Arrow Up / Down / Left / Right、Home、End、Tab 和焦点回归。
6. Mobile Sheet 显示 Products、Bundle、Preview Lab、License；Language、Theme settings（Light、Dark、Follow system）、Demo Admin 位于次级分组。
7. Mobile Sheet 具备遮罩、滚动锁、safe-area、关闭按钮、Escape、焦点循环和关闭后的焦点回归。
8. reduced motion 下菜单和 Sheet 仍立即可用，不遗留隐藏焦点或滚动锁。

### Tests / checks

- 运行既有 Products 下拉、中文产品名、移动导航、Escape 和 reduced-motion 针对性用例。
- 新增针对 Mega Menu 几何稳定、键盘导航、主题下菜单颜色、Mobile Sheet 焦点和滚动锁的浏览器用例。
- 检查 1440、1024、390 的 viewport collision 和页面级横向溢出。

### Visual evidence required

Mega Menu Light 1440、Mega Menu Dark 1440、Mobile Menu Light 390、Mobile Menu Dark 390。

### Dependencies

Task 1、Task 2、Task 3。

### 下一任务 Gate

桌面菜单和手机 Sheet 的交互、键盘、焦点、主题、边界和截图均通过，才进入 Task 5。

## 9. Task 5：Homepage structural redesign

### Files

features/storefront/HomePage.tsx、features/storefront/HomePage.module.css、components/Storefront.tsx、features/storefront/FeaturedProducts.tsx、features/storefront/FeaturedProducts.module.css、features/storefront/SpatialProductStack.tsx、features/storefront/SpatialProductStack.module.css。

### Purpose

把首页从旧五段结构改成设计合同规定的七段叙事，并让产品目录继续使用原有 CatalogTiles。

### Exact acceptance conditions

1. 首页顺序严格为 Hero、Capability Strip、Featured Products、Built as systems、Interactive Product Moment、All-Access Bundle、Final Editorial CTA、Footer。
2. Capability Strip 是 facts row，不是四张卡。
3. Featured Products 只展示 Metric Dashboard、AI Startup Kit、Admin Workspace，桌面为 1 大 2 小，每项有类别、名称、定位、真实预览、价格和 Explore。
4. Built as systems 使用编辑式 split，右侧为 01 Structured、02 Adaptable、03 Commercial，不使用三张 icon card。
5. Interactive Product Moment 只展示三个产品界面预告，正常滚动，不接管滚轮，不调用完整 SpatialScene。
6. Bundle 显示名称、六个产品、商业授权、后续更新、优先支持、$249 和 CTA，但不改变交易逻辑。
7. Final Editorial CTA 之后直接使用现有 Footer；首页不再追加旧 SpatialEntry。
8. 页面中 CatalogTiles 仍只在产品目录承担原有行为，产品筛选、排序和购物车行为不因首页结构改动而变化。

### Tests / checks

- 通过 DOM 顺序检查七段标题、主 CTA、价格、产品名和 Footer 位置。
- 通过浏览器检查 /en 与 /zh 的实际产品预览、Explore 链接和 Bundle 链接。
- 检查首页不渲染完整 Canvas、不出现页面级横向溢出、不产生重复绿色焦点。

### Visual evidence required

Home EN Light 1440、Home ZH Light 1440、Home EN Dark 1440、Home ZH Dark 1440；至少覆盖首屏和整页节奏。

### Dependencies

Task 1、Task 2、Task 3、Task 4。

### 下一任务 Gate

七段顺序、文案、产品 slug、路由、真实预览和密度通过；产品目录未发生结构性变化，才进入 Task 6。

## 10. Task 6：Hero spatial preview

### Files

features/storefront/HeroSpatialPreview.tsx、features/storefront/HeroSpatialPreview.module.css、features/live-preview/PreviewPanel.module.css、lib/motion/presets.ts。

### Purpose

为 Hero 增加轻量分层产品界面，使用已有代码原生预览表达空间，不实现完整三维展廊。

### Exact acceptance conditions

1. 桌面右侧预览由有限数量的 UI planes 组成，层间位移为 2–4px 级别，标题和 CTA 永远不被遮挡。
2. Light 使用银色、半透明白色和低饱和 sage；Dark 使用 graphite、半透明深色和 cold mint 边缘光。
3. Hero 只使用 enter、spatial、scroll 三层动效：opacity + 小幅 Y、慢速浮动 / 微倾斜、轻微视差。
4. 不出现 bounce、overshoot、连续旋转、飞散卡片、大幅缩放或复杂 3D。
5. 390px 使用静态或轻量 CSS 分层降级；不挂载完整 Three.js Canvas。
6. reduced motion 下视觉仍完整，移除浮动、倾斜和视差。
7. ProductPreviewFragment 的固定浅色面只做语义化颜色迁移，现有预览文本、按钮和状态不改变。

### Tests / checks

- 浏览器检查 Hero 在 1440、1024、390 的遮挡、层级、焦点和滚动行为。
- 模拟 prefers-reduced-motion，确认 Hero 仍显示并且没有装饰性运动。
- 记录浏览器控制台、Hydration、broken asset 和横向溢出结果。

### Visual evidence required

Home EN Light 1440、Home EN Dark 1440、Home EN Light 390、Home ZH Dark 390；对照预览面积、绿色面积和标题可读性。

### Dependencies

Task 1、Task 2、Task 5。

### 下一任务 Gate

Hero 在四个主题/语言/视口组合下不遮挡、不溢出、不重置三维、不违反 reduced motion，才进入 Task 7。

## 11. Task 7：responsive refinement

### Files

features/storefront/HomePage.module.css、features/storefront/HeroSpatialPreview.module.css、features/storefront/FeaturedProducts.module.css、features/storefront/SpatialProductStack.module.css、components/SiteShell.module.css。

### Purpose

按 Desktop、Tablet、Mobile 三种构图校准密度、内距、断行、Stack 和 Sheet，而不是缩放桌面页面。

### Exact acceptance conditions

1. 1440px、1024px、768px、390px、360px 均无页面级横向溢出。
2. Desktop Hero 保持双栏；Tablet 不压扁文本和预览；Mobile 按纵向顺序重新构图。
3. Featured 在手机变成有层级的纵向产品面；Stack 使用受控横向呈现或受控堆叠，不出现不可读缩略图。
4. 普通 Section 垂直内距落在设计合同范围；不连续出现两个低内容占比大空白段。
5. 中文标题、价格、CTA、Menu 条目和 Theme 控制不发生逐字换行、裁切或触摸区域过小。
6. Mobile Sheet 不被页面 transform、overflow 或 sticky header 截断；safe-area 生效。

### Tests / checks

- 运行首页响应式横向溢出用例，覆盖 360、390、768、1024、1440、1920。
- 真实浏览器检查 EN / ZH 的首屏、Featured、Stack、Bundle 和 Footer。
- 检查键盘焦点、触摸滚动、主题切换和 reduced motion。

### Visual evidence required

Home EN Light 390、Home ZH Dark 390、至少一张 Tablet 视口截图；补充 Mobile Menu Light / Dark。

### Dependencies

Task 3、Task 4、Task 5、Task 6。

### 下一任务 Gate

三种构图在目标宽度稳定，且所有核心操作仍可触摸、键盘操作和滚动，才进入 Task 8。

## 12. Task 8：visual screenshot gate

### Files

scripts/capture-p3a.mjs；必要时只更新 e2e/visual.spec.ts 的 P3A 截图入口。

### Purpose

以真实浏览器生成设计合同要求的实际截图，形成视觉验收证据，不把自动化通过当作视觉完成。

### Exact acceptance conditions

1. 生成设计合同 N 节的 10 张截图或在有充分信息时保留 8–10 张代表性截图。
2. 运行前设置真实 viewport、locale、theme 和稳定滚动位置；优先读取 P3A_SCREENSHOT_DIR，未设置时使用由脚本位置推导的仓库外 sibling 目录或现有 Git 忽略的 test-results 目录；禁止硬编码盘符和项目绝对路径。
3. 每张截图都通过页面身份、非空页面、无框架错误层、控制台错误为零、无 broken asset、无横向溢出检查。
4. 对照五个以上具体点：文案、布局、字体、颜色/渐变、资源处理、间距/容器、响应式或动效。
5. 对首屏文案执行允许文案差异检查；新增、删除、重排的可见文案必须在合同中有来源。
6. 最多进行两轮有记录的自我修正；两轮后停止并交人工 Gate。

### Tests / checks

- 使用现有 Playwright 配置或 Browser/IAB；不启动第二套浏览器流程。
- 每个状态记录 URL、viewport、locale、theme、滚动位置、console 和 overflow 结果。
- 使用 view_image 检查接受设计与最新实现截图；本 P3A 设计阶段不生成实现截图，因此此项留给实现阶段。

### Visual evidence required

10 张矩阵截图、至少一份五点以上视觉差异账本、首屏 copy diff 结果和两轮自我修正记录。

### Dependencies

Task 1–7 全部通过。

### 下一任务 Gate

截图矩阵、视觉差异账本、copy diff、控制台和溢出检查全部通过，才进入 Task 9。

## 13. Task 9：targeted regression checks

### Files

e2e/storefront.spec.ts、e2e/visual.spec.ts、e2e/responsive.spec.ts、e2e/accessibility-baseline.spec.ts；必要时为 ThemeProvider 增加最小纯函数测试。

### Purpose

只验证 P3A 引入的共享导航、主题、首页结构和响应式回归，不扩展到 P3B、P3C、P3D 或后端。

### Exact acceptance conditions

1. 现有语言切换、Products 菜单、购物车焦点回归、Preview Lab 和产品目录行为仍通过。
2. 旧的 Modulane Pass 英文公共断言更新为 Modulane All-Access Bundle；all-access-bundle 相关内部断言保持原值。
3. ThemeProvider 的 System / Light / Dark 持久化和根属性切换有可重复检查。
4. 首页七段顺序、Hero CTA、Featured 三个 slug、Bundle $249、Footer Demo Admin 和 Mobile Sheet 有明确断言。
5. 1440、390、EN、ZH、Light、Dark 的页面级横向溢出、可访问名称、焦点和 console 均通过。
6. 不运行或修改与本次范围无关的后端 smoke、数据库迁移、真实支付、真实邮件或完整 Spatial Gallery 验收。

### Tests / checks

- 先运行 P3A 相关 Vitest / typecheck / lint，再运行 storefront、responsive、accessibility 和 visual 的针对性 Playwright 用例。
- 以现有项目命令为准：npm run typecheck、npm run lint，以及按文件或标题过滤的 npm run test / npm run test:e2e。
- 只有在针对性检查通过后，才考虑一次项目既有 build；本轮设计阶段不执行。

### Visual evidence required

引用 Task 8 的截图和差异账本；报告未覆盖的浏览器、视口、数据状态和完整三维风险。

### Dependencies

Task 1–8 全部通过。

### 下一任务 Gate

P3A 相关自动化、真实浏览器、截图和 scope 检查全部通过；Git diff 只包含批准的实现文件和截图脚本；不得出现后端或 P3B/P3C/P3D 改动。

## 14. 交付前检查

执行前重新检查：

- 设计合同与本计划没有互相矛盾的主题、字体、段落、断点或文件边界。
- 两份文档没有未完成占位符或未给出验收条件的模糊描述。
- Plan 没有扩大到产品列表、产品详情、Cart、Admin、完整 Spatial Gallery、P3B、P3C 或 P3D。
- all-access-bundle、价格、locale 路由、SEO 路由、API 合同和订单逻辑没有进入修改清单。
- 文档文件自身是本轮唯一允许创建的交付物；实现阶段另行开始。
- CHECKPOINT A 未获人工批准不得执行 Task 5；CHECKPOINT B 未获人工批准不得执行 Task 7。

## 15. 当前停止条件

本轮完成条件：

- docs/design/P3A_VISUAL_FOUNDATION_SPEC.md 已创建。
- docs/design/P3A_IMPLEMENTATION_PLAN.md 已创建。
- 当前分支仍为 design/p3a-visual-foundation。
- 未修改 React、CSS、TS、JS、依赖、配置、测试或业务文件。
- 未运行全量测试，未生成改造后截图，未创建最终实现分支。

达到以上条件后停止，等待人工审核设计合同和实施计划。
