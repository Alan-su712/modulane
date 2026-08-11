import { expect, test } from "@playwright/test";

test("保存桌面首页视觉验收图", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({ path: "test-results/modulane-desktop.png", fullPage: true });
});

test("保存手机首页视觉验收图", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({ path: "test-results/modulane-mobile.png", fullPage: true });
});

test("保存主要桌面页面视觉验收图", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [path, file] of [["/en/products/metric-dashboard", "detail"], ["/en/preview-lab", "preview-lab"], ["/en/license", "license"], ["/en/demo-admin", "demo-admin"]]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.screenshot({ path: `test-results/modulane-${file}.png`, fullPage: true });
  }
});

test("保存手机购物车视觉验收图", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/products");
  const product = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "指标仪表盘" }) });
  await product.getByRole("button", { name: "加入购物车" }).click();
  await page.getByRole("button", { name: "打开购物车" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForTimeout(200);
  await page.screenshot({ path: "test-results/modulane-mobile-cart.png", fullPage: true });
});

test("主要页面没有浏览器控制台错误", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/en");
  await page.goto("/en/demo-admin");

  expect(errors).toEqual([]);
});
