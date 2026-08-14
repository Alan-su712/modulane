import { describe, expect, it } from "vitest";

import { isAdvisorResult, parseAdvisorRequest } from "./product-advisor-contract";

const validBrief = "a".repeat(20);

describe("AI 产品顾问共享契约", () => {
  it("trim 后接受 20 到 2000 个字符，并只保留允许的请求字段", () => {
    const result = parseAdvisorRequest({
      locale: "en",
      projectBrief: `  ${validBrief}  `,
      projectType: "saas-product",
      priorities: ["analytics", "analytics"],
      secret: "must-not-forward",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        locale: "en",
        projectBrief: validBrief,
        projectType: "saas-product",
        priorities: ["analytics"],
      },
    });
  });

  it.each([19, 2001])("拒绝 trim 后长度为 %i 的项目描述", (length) => {
    expect(parseAdvisorRequest({ locale: "zh", projectBrief: "x".repeat(length), priorities: [] }).ok).toBe(false);
  });

  it("拒绝未知 locale、projectType 和 priority", () => {
    expect(parseAdvisorRequest({ locale: "fr", projectBrief: validBrief, priorities: [] }).ok).toBe(false);
    expect(parseAdvisorRequest({ locale: "en", projectBrief: validBrief, projectType: "secret-type", priorities: [] }).ok).toBe(false);
    expect(parseAdvisorRequest({ locale: "en", projectBrief: validBrief, priorities: ["secret-priority"] }).ok).toBe(false);
  });

  it("允许省略 projectType，但要求 priorities 是数组", () => {
    expect(parseAdvisorRequest({ locale: "zh", projectBrief: validBrief, priorities: [] })).toEqual({
      ok: true,
      value: { locale: "zh", projectBrief: validBrief, priorities: [] },
    });
    expect(parseAdvisorRequest({ locale: "zh", projectBrief: validBrief }).ok).toBe(false);
  });

  it("只接受一到四个合法产品推荐和严格的结果字段", () => {
    const result = {
      projectSummary: "A focused product setup.",
      recommendedProducts: [
        { slug: "metric-dashboard", priority: "primary", reason: "It supports the analytics workflow." },
      ],
      bundleFit: "optional",
      bundleReason: "The individual products may be enough.",
      tradeoffs: ["The full system is broader than the current scope."],
    };

    expect(isAdvisorResult(result)).toBe(true);
    expect(isAdvisorResult({ ...result, recommendedProducts: [] })).toBe(false);
    expect(isAdvisorResult({ ...result, recommendedProducts: [{ ...result.recommendedProducts[0], slug: "secret-product" }] })).toBe(false);
    expect(isAdvisorResult({ ...result, unexpected: "field" })).toBe(false);
  });
});
