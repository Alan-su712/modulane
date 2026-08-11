# Modulane Phase 1D Final Experience 设计说明

## 目标

在不进入支付、数据库、邮件与部署工作的前提下，完成 P1 最后一轮视觉、动效、中文排版、复杂控件、购物反馈和空间展厅封版。既有业务逻辑、产品目录、路由和 Warm Neutral + Ink + Signal Green 方向保持不变。

## 浏览器复现与根因

- Canvas 在选中切换时保持单实例，没有因 React key 或 selected state 重挂载。
- `CameraFocus` 直接修改 camera position/lookAt，而 `OrbitControls` 维护独立 target；两套状态没有统一控制器，drag 后再 focus 会产生不确定视线和空间连续性不足。
- 当前六个模块采用两行三列位置，内部几何完全相同，差异主要来自颜色；默认构图因此像矩形展板演示而不是产品展厅。
- 产品 mesh 直接使用 click，没有显式 click/drag threshold 与 pointer capture 状态，拖拽结束可能与选择竞争。
- 能力检测从 SSR 二维 fallback 切换到 Canvas，初次绘制可能产生内容替换；详情 rail 在选中时同步替换全部内容，没有过渡层。
- overview 缺失：页面默认聚焦 Metric Dashboard，Clear Focus 后右栏仍回退显示 Metric Dashboard。
- Products 与 Demo Admin 仍包含裸 `<select>`；菜单只实现基础开合，没有完整键盘 roving focus、嵌套方向关系和 viewport collision。

## 设计方向

空间页重建为 Kinetic Modular Gallery：六个独立产品实体沿浅建筑弧线排列，保留整体关系；暖色参考地面、石墨结构、柔和象牙产品 slab、方向光和克制软阴影建立深度。无镜面、Bloom、霓虹或高成本模型。

每个产品模块由外壳、plinth、嵌入式 UI surface 和产品专属数据构成。区别来自比例、内部界面、信息密度和构图：营销页面、指标图表、AI 输入输出、开发控制台、金融账本和后台表格必须一眼可辨。

## 相机与交互

使用单一 `focusProduct(slug | null)` 状态入口，产品 rail、3D mesh、Escape 与 Clear Focus 均调用它。每个产品定义固定 `focusPosition` 与 `focusTarget`，overview 也有固定预设。

CameraControls 作为唯一相机控制器。聚焦从当前相机状态过渡，不先 reset；连续选择直接中断并接管当前运动。桌面 drag 使用控制器 damping 和角度/距离限制。mesh 交互记录 pointerdown 坐标、使用 pointer capture，并以阈值区分 click 与 drag。

Canvas 始终保持挂载。首屏以与最终画布相同背景的稳定 stage 承接动态加载；选择、语言和 rail 更新不改变 Canvas key。减少动效时相机立即定位且关闭惯性飞行。

## Motion 系统

引入 Motion for React，但只用于需要 spring、布局协调、enter/exit 或中断连续性的组件。CSS hover 保留。统一 presets：micro、menu、control、panel、drawer、layout、hero、spatialFocus。

优先升级 Products 菜单、Custom Select、移动导航、Preview Lab 切换、购物车计数与 toast、Cart Drawer、FAQ、Demo Admin detail 和 Spatial rail。不增加 section scroll reveal。

## 自定义控件

建立共享 `CustomSelect` primitive，采用 button + listbox，支持 Arrow Up/Down、Home/End、Enter、Space、Escape、Tab、click-outside、focus-visible、disabled 和选中指示。桌面为锚定式 branded menu，390 为安全区域内的 branded surface。

Products 菜单重建为带一级分类与关联子项的品牌化 nested menu；子菜单从父项边缘出现，处理 viewport collision，并与移动导航使用同一内容结构。

## 字体、颜色与间距

英文 Display 使用 Instrument Sans；Body/UI 使用 Sora；Mono 保持代码与数字角色。中文 Display 使用少量 Noto Serif SC，Body/UI 使用 Noto Sans SC。全部通过 `next/font` 自托管。

建立 surface 与 inset 语义 token。Product Detail 主内容采用 comfortable/hero inset，密集 UI fragment 保持 compact。中文标题单独控制宽度、行高、字重和断行；中文 metadata 不做机械 uppercase。

## 移动端

390 首页降低 H1 密度并重排 hero product composition；toast 使用 safe area、两层信息结构和大触点；空间页使用 guided 2D gallery，不加载 WebGL，相同产品选择与加购逻辑继续可用。

## 测试与验收

单元测试覆盖 Custom Select 键盘行为、motion preference/presets、cart 连续反馈、spatial presets 与 focus reducer。Playwright 覆盖菜单压力、选择器、Preview 快速切换、购物车、FAQ、Demo Admin、空间 drag/focus/switch/Escape、reduced motion 和 390 fallback。

最终使用真实 Chromium 完成 1440、390、EN、ZH 检查，录制两段视频并生成十四张指定截图。Lint、Typecheck、Vitest、Playwright、Build、console、WebGL、broken links 与 overflow 必须通过，随后生成 `docs/CODEX_HANDOFF.md`。
