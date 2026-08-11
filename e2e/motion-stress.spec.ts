import { expect, test } from "@playwright/test";

test("快速重复输入不会留下菜单、购物车或错误预览状态", async ({ page }) => {
  await page.goto("/en");

  const products = page.getByRole("button", { name: "Products" });
  for (let index = 0; index < 5; index += 1) {
    await products.click();
    await products.click();
  }
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toHaveCount(0);

  const cart = page.getByRole("button", { name: "Open cart" });
  for (let index = 0; index < 3; index += 1) {
    await cart.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.goto("/en/preview-lab");
  await page.getByRole("button", { name: "Admin Workspace" }).click();
  await page.getByRole("button", { name: "SaaS Launch Kit" }).click();
  await page.getByRole("button", { name: "AI Startup Kit" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "AI Startup Kit" })).toBeVisible();
});
