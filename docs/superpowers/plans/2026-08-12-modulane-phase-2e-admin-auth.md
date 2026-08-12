# Phase 2E 管理员认证实施计划

> **给代理执行者：** 必须按任务逐项执行本计划。每个生产行为都先写会失败的测试，再写最小实现；完成前必须重新读取需求并执行完整验证。

**目标：** 使用 Supabase Auth 的 cookie 会话和服务端用户验证，为 Modulane Demo Admin 增加生产安全的管理员登录、退出、授权和数据访问保护。

**架构：** 浏览器只使用 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 创建 `@supabase/ssr` 浏览器客户端；服务端与 Next.js 16 `proxy.ts` 使用同一组公开 Supabase Auth 配置维护 cookie 会话。订单全量读取继续使用现有 `SUPABASE_SECRET_KEY` 服务端仓储，并且只有经过 `getClaims()` 验证且用户 UUID 等于 `ADMIN_USER_ID` 时才能调用。

**技术栈：** Next.js 16 App Router、Next.js 16 `proxy.ts`、`@supabase/ssr@0.12.4`、`@supabase/supabase-js`、React、TypeScript、Vitest、Testing Library、Playwright。

## 全局约束

- 本轮只实现 Supabase Auth、SSR session、Admin sign-in、Admin sign-out、session verification、admin authorization 和 Demo Admin 保护。
- 不做 Stripe Live、Vercel deployment、下载 fulfillment、产品视觉重构、Spatial polish、Admin UI redesign 或普通客户账号系统。
- `SUPABASE_SECRET_KEY` 只允许现有服务端订单客户端读取；浏览器和 Auth SSR 客户端只能读取 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`。
- `ADMIN_USER_ID` 必须是服务端环境变量中的 Supabase Auth 用户 UUID；缺少或格式非法时 fail closed。
- 不信任 `getSession()` 返回的 cookie 用户对象，不使用 email、localStorage、隐藏 URL、query 参数或前端布尔值做授权。
- 客户公开订单状态路由 `/{locale}/orders/{reference}` 不需要登录，继续使用 Phase 2D DTO。
- 不读取、打印、提交或展示 `.env.local` 中的真实凭据；`.env.example` 只能使用占位符。

---

### 任务 1：公开 Supabase 环境变量与 SSR 客户端

**文件：**

- 修改：`package.json`、`package-lock.json`、`.env.example`
- 创建：`lib/supabase/public-env.ts`、`lib/supabase/public-env.test.ts`
- 创建：`lib/supabase/client.ts`
- 创建：`lib/supabase/server-auth.ts`
- 创建：`lib/supabase/proxy.ts`
- 创建：`proxy.ts`

**接口：**

- `readPublicSupabaseEnv(env): { url: string; publishableKey: string }`
- `createBrowserSupabaseClient()`：只在 Client Component 中创建 Auth 浏览器客户端。
- `createServerAuthClient()`：只在服务端读取 Next cookies，创建 Auth SSR 客户端。
- `updateSession(request: NextRequest): Promise<NextResponse>`：使用 `getClaims()` 刷新并回写 Supabase cookie。

- [ ] **步骤 1：写环境变量失败测试**

  覆盖缺少 URL、缺少 publishable key、拒绝 `NEXT_PUBLIC_SUPABASE_SECRET_KEY`、完整公开配置可读取。

- [ ] **步骤 2：运行测试确认失败**

  运行：`npm.cmd exec -- vitest run lib/supabase/public-env.test.ts`

  预期：因为模块不存在而失败。

- [ ] **步骤 3：安装并锁定 `@supabase/ssr@0.12.4`，实现环境解析和三个客户端边界**

  服务端 Auth 客户端使用 `cookies()` 的 `getAll` / `setAll`；Proxy 使用请求和响应 cookie 双向同步；Proxy matcher 只覆盖 `/en/admin/:path*`、`/zh/admin/:path*`、`/en/demo-admin`、`/zh/demo-admin` 与 `/api/admin/:path*`，不拦截商店和客户订单状态。

- [ ] **步骤 4：运行测试确认通过**

  运行：`npm.cmd exec -- vitest run lib/supabase/public-env.test.ts`

- [ ] **步骤 5：检查依赖和客户端密钥边界**

  运行：`rg -n "SUPABASE_SECRET_KEY|NEXT_PUBLIC_SUPABASE_SECRET_KEY|ADMIN_USER_ID" lib/supabase proxy.ts`

  预期：Auth 客户端和 Proxy 不读取服务端 Secret 或 Admin UUID。

### 任务 2：管理员授权和服务端访问判定

**文件：**

- 创建：`lib/admin/access.ts`、`lib/admin/access.test.ts`
- 创建：`lib/admin/server-access.ts`、`lib/admin/server-access.test.ts`

**接口：**

- `authorizeAdminUser(userId, env): "authorized" | "unauthenticated" | "forbidden" | "missing_admin_config"`
- `getAdminAuthState(): Promise<{ kind: ...; userId?: string }>`
- `requireAdmin(locale): Promise<{ userId: string }>`

- [ ] **步骤 1：写纯授权失败测试**

  覆盖有效管理员 UUID、非管理员 UUID、缺少 `ADMIN_USER_ID`、非法 UUID、缺少用户和大小写不改变 UUID 比较结果。

- [ ] **步骤 2：运行测试确认失败**

  运行：`npm.cmd exec -- vitest run lib/admin/access.test.ts`

- [ ] **步骤 3：实现 fail-closed 纯授权判定**

  先校验 `ADMIN_USER_ID` 为非空 UUID，再做严格用户 ID 比较；配置缺失或非法不得返回 authorized。

- [ ] **步骤 4：写服务端认证状态失败测试**

  Mock `createServerAuthClient`，覆盖 `getClaims()` 返回有效 sub、无 claims、过期/无效 claims 错误、非管理员、缺少公开 Supabase 配置。

- [ ] **步骤 5：运行测试确认服务端访问层失败**

  运行：`npm.cmd exec -- vitest run lib/admin/server-access.test.ts`

- [ ] **步骤 6：实现服务端认证状态和页面保护动作**

  使用 `supabase.auth.getClaims()` 验证 cookie 中的 JWT；未认证时 `redirect(/${locale}/admin/login)`，非管理员或配置错误时调用 `forbidden()`，绝不调用订单仓储。

- [ ] **步骤 7：运行两个授权测试文件确认通过**

  运行：`npm.cmd exec -- vitest run lib/admin/access.test.ts lib/admin/server-access.test.ts`

### 任务 3：管理员登录、退出和最小双语界面

**文件：**

- 创建：`features/admin/AdminLoginForm.tsx`、`features/admin/AdminLogin.module.css`、`features/admin/AdminLoginForm.test.tsx`
- 创建：`features/admin/AdminSignOutButton.tsx`、`features/admin/AdminSignOutButton.test.tsx`
- 创建：`app/[locale]/admin/login/page.tsx`、`app/[locale]/admin/login/loading.tsx`
- 创建：`app/forbidden.tsx`
- 修改：`app/admin/login/page.tsx`、`app/admin/orders/page.tsx`

**接口：**

- 登录表单调用 `createBrowserSupabaseClient().auth.signInWithPassword({ email, password })`，成功固定跳转到当前 locale 的 Demo Admin，失败显示本地化通用错误。
- 退出按钮调用 `createBrowserSupabaseClient().auth.signOut()`，成功跳转到当前 locale 的 Admin login；错误显示反馈并保持当前页面。

- [ ] **步骤 1：写登录表单失败测试**

  覆盖 Email、Password、双语 Sign in 文案、无效凭据错误反馈、成功后跳转 Demo Admin、提交期间按钮禁用。

- [ ] **步骤 2：运行测试确认失败**

  运行：`npm.cmd exec -- vitest run features/admin/AdminLoginForm.test.tsx`

- [ ] **步骤 3：实现最小登录表单和品牌化样式**

  只复用当前字体、画布、边框和 signal 色；不改 Header、Demo Admin 数据布局或既有动效。

- [ ] **步骤 4：写退出按钮失败测试并实现**

  覆盖成功 sign out 后跳转和失败提示；按钮提供英文/中文可见文案。

- [ ] **步骤 5：实现 locale 登录页、403 页面和旧路径重定向**

  登录页先读取服务端认证状态；管理员重定向 Demo Admin，非管理员或缺失配置显示 403，未登录才显示表单。旧 `/admin/login` 重定向 `/en/admin/login`，旧 `/admin/orders` 重定向 `/en/demo-admin`。

- [ ] **步骤 6：运行登录/退出测试确认通过**

  运行：`npm.cmd exec -- vitest run features/admin/AdminLoginForm.test.tsx features/admin/AdminSignOutButton.test.tsx`

### 任务 4：保护 Demo Admin 页面和管理员订单接口

**文件：**

- 修改：`app/[locale]/demo-admin/page.tsx`
- 修改：`features/demo-admin/DemoAdmin.tsx`、`features/demo-admin/DemoAdmin.module.css`
- 创建：`app/api/admin/orders/route.ts`、`app/api/admin/orders/route.test.ts`
- 创建：`app/[locale]/demo-admin/page.test.tsx`

**接口：**

- Demo Admin 页面先调用 `requireAdmin(locale)`，通过后才调用 `createOrderRepository().findAllForAdmin()`。
- `GET /api/admin/orders` 返回脱敏 Admin DTO；未登录 `401`，非管理员 `403`，认证配置缺失 `503`，仓储错误 `503`。

- [ ] **步骤 1：写页面和 API 失败测试**

  覆盖未登录重定向、非管理员 403、有效管理员才调用仓储、无认证 API 401、管理员 API 返回 DTO、客户订单状态路由不调用 Admin auth。

- [ ] **步骤 2：运行测试确认失败**

  运行：`npm.cmd exec -- vitest run app/[locale]/demo-admin/page.test.tsx app/api/admin/orders/route.test.ts app/[locale]/orders/[reference]/page.test.tsx`

- [ ] **步骤 3：实现页面保护和 API 服务端授权**

  删除旧的开发环境默认允许逻辑；页面和 API 均在订单仓储之前完成认证授权。API 不返回内部 UUID、客户明文邮箱、Stripe Session ID、Resend message ID 或 Secret。

- [ ] **步骤 4：将退出按钮放入现有 Demo Admin 顶栏**

  只增加一个双语退出操作和必要间距，不改 filter、sort、row motion、inspector 或移动端结构。

- [ ] **步骤 5：运行页面、API、订单状态与既有 Demo Admin 单元测试**

  运行：`npm.cmd exec -- vitest run app/[locale]/demo-admin/page.test.tsx app/api/admin/orders/route.test.ts app/[locale]/orders/[reference]/page.test.tsx features/demo-admin/DemoAdmin.test.tsx features/demo-admin/orders.test.ts`

### 任务 5：路由和安全回归验证

**文件：**

- 创建：`e2e/admin-auth.spec.ts`
- 修改：`docs/CODEX_HANDOFF.md`

- [ ] **步骤 1：写定向浏览器用例**

  在没有真实管理员配置时验证 `/en/demo-admin` 和 `/zh/demo-admin` 不显示订单且进入登录/403 保护；验证客户订单状态路由仍可公开访问；若配置真实 Auth 用户，则额外验证登录、退出、管理员页面和既有筛选/排序交互。

- [ ] **步骤 2：运行定向浏览器用例**

  运行：`npm.cmd exec -- playwright test e2e/admin-auth.spec.ts e2e/admin-regressions.spec.ts`

  若 Chromium 进程受沙箱限制，按权限要求重新运行同一命令；若没有真实 Auth 用户，不伪造 UUID，记录真实登录 smoke 未执行。

- [ ] **步骤 3：更新交接文档**

  记录 SSR 客户端、`@supabase/ssr`、公开环境变量、`ADMIN_USER_ID`、服务端授权、Secret 边界、fail-closed、真实 Auth user 和真实登录 smoke 状态，以及用户必须完成的最小配置操作。

### 任务 6：最终验证与提交

- [ ] **步骤 1：重新检查需求、差异和敏感字段**

  运行 `git diff --check`、`git status --short --branch`、`git diff --stat`，并搜索 `NEXT_PUBLIC_SUPABASE_SECRET_KEY`、`SUPABASE_SECRET_KEY`、`ADMIN_USER_ID` 的客户端泄漏。

- [ ] **步骤 2：运行完整验证**

  运行 `npm.cmd run lint`、`npm.cmd run typecheck`、`npm.cmd test`、`npm.cmd run build`。

- [ ] **步骤 3：创建提交**

  使用提交信息：`feat: protect admin with Supabase auth`

- [ ] **步骤 4：提交后再次确认工作树和提交号**

  运行 `git status --short --branch` 与 `git log -1 --oneline`，然后停止，不执行部署或推送。
