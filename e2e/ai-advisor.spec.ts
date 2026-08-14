import { expect, test } from "@playwright/test";

import type { AdvisorResult } from "../lib/ai/product-advisor-contract";

const fourProductResult: AdvisorResult = {
  projectSummary: "A launch system with a public product surface, metrics, and a focused internal workspace.",
  recommendedProducts: [
    { slug: "saas-launch-kit", priority: "primary", reason: "Gives the launch story a clear and shippable starting point." },
    { slug: "metric-dashboard", priority: "primary", reason: "Provides a focused surface for product metrics and operational signals." },
    { slug: "ai-startup-kit", priority: "supporting", reason: "Adds a product presentation layer for an AI workflow." },
    { slug: "admin-workspace", priority: "supporting", reason: "Covers the internal operating surface without overbuilding it." },
  ],
  bundleFit: "recommended",
  bundleReason: "The complete system costs less than the selected products and keeps the surfaces consistent.",
  tradeoffs: ["The bundle is the better value if all four surfaces are in scope."],
};

test("英文页面先在客户端拒绝短简介，再通过确定性响应展示结果", async ({ page }) => {
  let requestCount = 0;
  await page.route("**/api/ai/product-advisor", async (route) => {
    requestCount += 1;
    await route.fulfill({
      body: JSON.stringify(fourProductResult),
      contentType: "application/json",
      status: 200,
    });
  });

  await page.goto("/en/ai-advisor");
  const brief = page.getByLabel("What are you building?", { exact: true });
  await brief.fill("Too short");
  await page.getByRole("button", { name: "Recommend my setup", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("20");
  expect(requestCount).toBe(0);

  await brief.fill("A B2B analytics SaaS that needs a launch site and metrics dashboard.");
  await page.getByRole("button", { name: "Recommend my setup", exact: true }).click();
  await expect(page.getByTestId("advisor-result")).toBeVisible();
  await expect(page.getByText("Save $37", { exact: true })).toBeVisible();
  expect(requestCount).toBe(1);

  await page.getByRole("button", { name: "Add recommended products", exact: true }).click();
  await expect(page.getByTestId("cart-toast")).toContainText("Recommended setup");
});

test("中文页面在 390px 深色主题下可完成确定性推荐且没有横向溢出", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("modulane-theme-v1", "dark"));
  await page.route("**/api/ai/product-advisor", async (route) => {
    await route.fulfill({
      body: JSON.stringify(fourProductResult),
      contentType: "application/json",
      status: 200,
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/ai-advisor");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByLabel("你正在构建什么？", { exact: true }).fill("一个需要营销网站、数据分析和运营后台的 B2B 产品项目。");
  await page.getByRole("button", { name: "推荐产品组合", exact: true }).click();
  await expect(page.getByTestId("advisor-result")).toBeVisible();
  await expect(page.getByText("节省 $37", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
