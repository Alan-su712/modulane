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
