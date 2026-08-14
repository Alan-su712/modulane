# P4A AI Advisor 匹配视角实施计划

> **For agentic workers:** 本计划在当前会话内按步骤执行；每个步骤都必须先验证再进入下一步。

**目标：** 为 P4A AI Advisor 空状态指导面板增加双语“匹配视角”内容，消除下半部分空白，同时保持现有 AI 和购物车数据流不变。

**架构：** 在 `AIAdvisorPage.tsx` 的现有 `copy` 中增加静态双语条目，由 `GuidancePanel` 渲染；在同一模块 CSS 中增加编辑部风格的区块和响应式布局。使用页面级回归测试验证两种语言的内容存在，再用 Browser 检查实际布局。

**技术栈：** Next.js、React、TypeScript、CSS Modules、Vitest、Testing Library、Codex Browser。

## 全局约束

- 仅处理 P4A AI Advisor 指导面板；不触碰 P3 页面或 P3 dirty 文件。
- 不修改 DeepSeek 请求、JSON Output、schema validation、catalog mapping、bundle economics、cart reducer、rate limiter 或 API key 架构。
- 公开界面不得增加 DeepSeek/provider branding。
- 不读取、打印、提交或输出 `.env.local` 及真实密钥。
- 当前 Git index 受限；不得用绕过方式暂存或提交。

## 任务 1：为匹配视角增加回归测试

**文件：**

- 修改：`features/ai-advisor/AIAdvisorPage.test.tsx`
- 依赖：现有 `AIAdvisorPage`、Testing Library 渲染环境

- [x] 增加英文测试，断言指导面板显示 `MATCHING LENS`、三个维度标题和辅助说明。
- [x] 增加中文测试，断言指导面板显示 `匹配视角`、三个中文维度标题。
- [x] 运行 `npm.cmd test -- --run features/ai-advisor/AIAdvisorPage.test.tsx`，确认新断言因生产界面尚未添加而失败。

## 任务 2：实现静态匹配视角区块

**文件：**

- 修改：`features/ai-advisor/AIAdvisorPage.tsx`
- 修改：`features/ai-advisor/AIAdvisorPage.module.css`

- [x] 在英文和中文 `copy` 中增加 `lensTitle` 和三个 `lensItems`，保持产品语义为发布入口、产品洞察、运营工作区。
- [x] 在 `GuidancePanel` 的事实统计后渲染 `section[data-testid="advisor-matching-lens"]`，每项包含编号、标题和辅助说明。
- [x] 增加细分隔线、mint 标题、等宽编号和响应式网格；桌面三列，窄屏单列。
- [x] 不引入新状态、请求、目录查询或购物车动作。
- [x] 重新运行顾问页面测试，确认全部通过。

## 任务 3：完成回归验证

**验证命令：**

- [x] `npm.cmd test -- --run lib/ai app/api/ai features/ai-advisor`
- [x] `npm.cmd test -- --run components/ui/CustomSelect.test.tsx features/preview-lab/PreviewLab.test.tsx`
- [x] `npm.cmd test -- --run features/cart`
- [x] `npm.cmd run typecheck`
- [x] `npm.cmd run lint`
- [x] `npm.cmd test`
- [x] `npm.cmd run build`

## 任务 4：Browser QA 与收口

- [x] 以 `http://127.0.0.1:3000/zh/ai-advisor` 检查桌面和 390px 移动端。
- [x] 验证页面身份、匹配视角内容、无横向溢出、无框架错误和无控制台错误。
- [x] 截取桌面和移动端画面，完成后恢复临时视口并关闭临时标签页。
- [x] 运行 `git diff --check`、`git status --short`、敏感信息审计和 index.lock 检查。
- [x] 不 push、不 merge、不部署；如果 index 仍不可写，不创建 commit 并在最终报告中说明。

## 任务 5：将 AI 产品顾问作为右上角特色入口

**文件：**

- 新增：`components/SiteShell.test.tsx`
- 修改：`components/SiteShell.tsx`
- 修改：`components/SiteShell.module.css`

- [x] 从桌面中间导航移除 AI 产品顾问，避免与主导航项目挤在一起。
- [x] 在购物车左侧增加 `BrainCircuit` 图标与文字并列的 AI 入口。
- [x] 保留移动端菜单中的 AI 产品顾问入口；移动端顶部工具区隐藏重复入口。
- [x] 运行导航回归测试，确认链接顺序、路径和图标存在。
