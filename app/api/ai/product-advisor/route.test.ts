import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAdvisorRateLimit } from "../../../../lib/ai/advisor-rate-limit";

const mocks = vi.hoisted(() => {
  class MockAdvisorUnavailableError extends Error {
    category: string;
    diagnostic?: unknown;

    constructor(category: string, diagnostic?: unknown) {
      super("AI advisor unavailable");
      this.category = category;
      this.diagnostic = diagnostic;
    }
  }

  return {
    runProductAdvisor: vi.fn(),
    AdvisorUnavailableError: MockAdvisorUnavailableError,
  };
});

vi.mock("../../../../lib/ai/product-advisor-server", () => ({
  runProductAdvisor: mocks.runProductAdvisor,
  AdvisorUnavailableError: mocks.AdvisorUnavailableError,
}));

import { POST } from "./route";

const validResult = {
  projectSummary: "A focused analytics setup.",
  recommendedProducts: [{ slug: "metric-dashboard", priority: "primary", reason: "It supports the analytics workflow." }],
  bundleFit: "not_needed",
  bundleReason: "The focused product is enough for now.",
  tradeoffs: [],
};

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://modulane.test/api/ai/product-advisor", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("AI 产品顾问 Route Handler", () => {
  beforeEach(() => {
    mocks.runProductAdvisor.mockReset();
    resetAdvisorRateLimit();
    vi.stubEnv("NODE_ENV", "development");
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it("只把共享契约允许的字段传给 DeepSeek 服务", async () => {
    mocks.runProductAdvisor.mockResolvedValueOnce(validResult);

    const response = await POST(makeRequest({
      locale: "en",
      projectBrief: `  ${"A B2B analytics product with a launch site."}  `,
      priorities: ["analytics", "analytics"],
      secret: "must-not-forward",
    }, { "x-forwarded-for": "route-test-a" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(validResult);
    expect(mocks.runProductAdvisor).toHaveBeenCalledWith({
      locale: "en",
      projectBrief: "A B2B analytics product with a launch site.",
      priorities: ["analytics"],
    });
  });

  it("无效请求和损坏 JSON 返回 400，且不调用模型", async () => {
    const shortResponse = await POST(makeRequest({ locale: "en", projectBrief: "too short", priorities: [] }));
    const invalidJsonResponse = await POST(new Request("https://modulane.test/api/ai/product-advisor", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "route-test-b" },
      body: "not-json",
    }));

    expect(shortResponse.status).toBe(400);
    expect(await shortResponse.json()).toMatchObject({ error: "invalid_request" });
    expect(invalidJsonResponse.status).toBe(400);
    expect(await invalidJsonResponse.json()).toMatchObject({ error: "invalid_request" });
    expect(mocks.runProductAdvisor).not.toHaveBeenCalled();
  });

  it("不向浏览器暴露 DeepSeek 错误细节", async () => {
    mocks.runProductAdvisor.mockRejectedValueOnce(new mocks.AdvisorUnavailableError("insufficient-balance"));

    const response = await POST(makeRequest({ locale: "zh", projectBrief: "一个需要数据分析和运营后台的 B2B 产品。", priorities: ["analytics"] }, { "x-forwarded-for": "route-test-c" }));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({ error: "advisor_unavailable" });
    expect(JSON.stringify(body)).not.toContain("insufficient-balance");
    expect(JSON.stringify(body)).not.toContain("DeepSeek");
  });

  it("只在本地 server console 输出安全诊断字段", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.runProductAdvisor.mockRejectedValueOnce(new mocks.AdvisorUnavailableError("network", {
      provider: "deepseek",
      stage: "request",
      category: "network",
    }));

    const response = await POST(makeRequest({
      locale: "en",
      projectBrief: "A B2B analytics product with a launch site.",
      priorities: ["analytics"],
    }, { "x-forwarded-for": "route-test-diagnostic" }));

    expect(response.status).toBe(503);
    expect(consoleSpy).toHaveBeenCalledWith("[P4A] DeepSeek diagnostic", {
      provider: "deepseek",
      stage: "request",
      category: "network",
    });
    expect(JSON.stringify(consoleSpy.mock.calls)).not.toContain("Authorization");
    expect(JSON.stringify(consoleSpy.mock.calls)).not.toContain("projectBrief");
  });

  it("同一客户端超过五次请求后返回安全限流状态", async () => {
    mocks.runProductAdvisor.mockResolvedValue(validResult);

    const responses = await Promise.all(Array.from({ length: 6 }, () => POST(makeRequest({
      locale: "en",
      projectBrief: "A B2B analytics product with a launch site.",
      priorities: ["analytics"],
    }, { "x-forwarded-for": "route-test-rate" }))));

    expect(responses.slice(0, 5).every((response) => response.status === 200)).toBe(true);
    expect(responses[5].status).toBe(429);
    expect(await responses[5].json()).toEqual({ error: "rate_limited" });
    expect(mocks.runProductAdvisor).toHaveBeenCalledTimes(5);
  });
});
