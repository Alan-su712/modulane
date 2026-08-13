import { afterEach, describe, expect, it } from "vitest";

import { checkAdvisorRateLimit, resetAdvisorRateLimit } from "./advisor-rate-limit";

describe("AI 产品顾问基础限流", () => {
  afterEach(() => resetAdvisorRateLimit());

  it("同一客户端一分钟内最多允许五次请求", () => {
    const results = Array.from({ length: 6 }, () => checkAdvisorRateLimit("client-a", 1_000));

    expect(results.slice(0, 5).every((result) => result.allowed)).toBe(true);
    expect(results[4].remaining).toBe(0);
    expect(results[5]).toMatchObject({ allowed: false, remaining: 0 });
    expect(results[5].retryAfterSeconds).toBeGreaterThan(0);
  });

  it("不同客户端分别计算配额，并在窗口结束后恢复", () => {
    for (let index = 0; index < 5; index += 1) checkAdvisorRateLimit("client-a", 1_000);

    expect(checkAdvisorRateLimit("client-b", 1_000).allowed).toBe(true);
    expect(checkAdvisorRateLimit("client-a", 61_000)).toMatchObject({ allowed: true, remaining: 4 });
  });
});
