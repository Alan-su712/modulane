import { expect, test } from "@playwright/test";

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`首页在 ${width}px 宽度没有页面级横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("390px 核心页面与交互层没有横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of [
    "/en/products",
    "/en/products/metric-dashboard",
    "/en/preview-lab",
    "/en/license",
    "/en/demo-admin",
    "/en/spatial-showcase",
  ]) {
    await page.goto(path);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }

  await page.goto("/en/products");
  await page.getByRole("combobox", { name: "Sort" }).click();
  await expect(page.getByRole("dialog", { name: "Sort" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Sort" })).toHaveCount(0);

  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await metric.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
