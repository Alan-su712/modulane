# P4A AI 产品顾问实施记录

## 固定要求

- 从 P3 HEAD `1f99d56` 开始，在 `phase-4-ai-product-advisor` 分支实施。
- `projectBrief.trim()` 后长度为 20–2000；Client 与 Server 共用同一验证规则。
- 运行时供应商为 DeepSeek，默认模型 `deepseek-v4-flash`。
- `DEEPSEEK_API_KEY` 与 `DEEPSEEK_MODEL` 只允许服务端读取；不读取、不打印、不提交本地密钥。
- 使用 DeepSeek JSON Output，服务端执行 JSON 解析和结果结构校验；不依赖供应商严格 Schema API。
- 目录负责稳定产品和价格，AI 没有定价权；不增加多供应商抽象。

## 已完成的实现

1. 新增共享契约 `lib/ai/product-advisor-contract.ts`，统一请求解析、长度边界、枚举和结果校验。
2. 新增 `lib/ai/product-advisor-server.ts`，以原生 `fetch` 调用 DeepSeek，限制提示词边界、请求超时和输出长度，并将内部失败转成安全错误。
3. 新增 `lib/ai/advisor-rate-limit.ts`，实现进程内 60 秒窗口、每客户端 5 次和 1000 个客户端上限。
4. 新增 `app/api/ai/product-advisor/route.ts`，提供统一 400、429、503 边界。
5. 新增双语客户端页面和路由：`features/ai-advisor/AIAdvisorPage.tsx`、`app/[locale]/ai-advisor/page.tsx`。
6. 新增目录定价重算与全套方案比较逻辑，价格来自应用目录而非模型。
7. 将推荐产品批量加入购物车接入一个原子 reducer action，并保留单条反馈和撤销。
8. 更新导航、产品页入口、站点地图和 `.env.example`。

## 验证命令

目标测试覆盖契约、服务端、路由、页面、目录经济性和购物车。确定性浏览器场景使用拦截响应，不调用真实供应商。

交付前执行：

```text
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

没有配置 `DEEPSEEK_API_KEY` 时，真实供应商 smoke 标记为跳过；这不阻止构建和确定性测试。最终检查还包括 `git diff --check`、敏感变量扫描、当前分支和起始提交核对，以及确认没有合并、标签或推送动作。
