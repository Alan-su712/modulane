import { expect, test } from "@playwright/test";

test("英语和中文首页都可访问，并保留语言切换语义", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Start with a system");
  await page.getByRole("link", { name: "中文" }).click();
  await expect(page).toHaveURL(/\/zh$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("从系统开始");
});

test("实时预览可打开和关闭", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Live preview" }).nth(1).click();
  await expect(page.getByLabel("Live preview")).toContainText("Metric Dashboard");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Live preview")).toHaveCount(0);
});

test("Bundle 替换已加入的单品", async ({ page }) => {
  await page.goto("/en");
  const addButtons = page.getByRole("button", { name: "Add to cart" });
  await addButtons.nth(1).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toContainText("Metric Dashboard");
  await page.getByRole("button", { name: "Close" }).click();
  await addButtons.nth(6).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toContainText("All Access Bundle");
  await expect(page.getByRole("dialog")).not.toContainText("Metric Dashboard");
});

test("商品详情与只读 Demo Admin 可访问", async ({ page }) => {
  await page.goto("/en/products/metric-dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Metric Dashboard");
  await page.goto("/en/demo-admin");
  await page.getByPlaceholder("Search orders").fill("lumen");
  await expect(page.getByRole("table")).toContainText("ORD-1042");
});
