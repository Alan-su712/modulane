import { expect, test } from "@playwright/test";

test("购物车提示支持撤销与查看购物车", async ({ page }) => {
  await page.goto("/en/products");
  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await metric.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status")).toContainText("Metric Dashboard added to cart");
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toContainText("Your cart is ready when you are.");
});

test("旧空间展示入口在英文和中文下兼容重定向到预览实验室", async ({ page }) => {
  await page.goto("/en/spatial-showcase");
  await expect(page).toHaveURL(/\/en\/preview-lab$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("arranged as a focused spatial system");
  await page.goto("/zh/spatial-showcase");
  await expect(page).toHaveURL(/\/zh\/preview-lab$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("减少动效与移动端空间降级仍保持可访问", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/preview-lab");
  await page.getByRole("button", { name: "AI Startup Kit" }).first().click();
  await expect(page.getByRole("heading", { name: "AI Startup Kit" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
