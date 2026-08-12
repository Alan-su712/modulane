import { expect, test } from "@playwright/test";

test("客户可以从真实 paid 订单打开 EN / ZH Order Status", async ({ page }) => {
  await page.goto("/en/demo-admin");
  const paidRow = page.locator("[data-order-row][data-order-status='paid']").first();
  await expect(paidRow).toBeVisible();

  const reference = await paidRow.getAttribute("data-order-row");
  expect(reference).toBeTruthy();

  await page.goto(`/en/orders/${encodeURIComponent(reference!)}`);
  await expect(page.getByRole("heading", { level: 1, name: "Order status" })).toBeVisible();
  await expect(page.getByText(reference!, { exact: true })).toHaveCount(2);
  await expect(page.getByText("Paid", { exact: true })).toBeVisible();
  await expect(page.locator("main")).toContainText("US$");

  await page.goto(`/zh/orders/${encodeURIComponent(reference!)}`);
  await expect(page.getByRole("heading", { level: 1, name: "订单状态" })).toBeVisible();
  await expect(page.getByText("已付款", { exact: true })).toBeVisible();
});

test("Demo Admin 读取真实 Sandbox 订单且不回退到固定演示数据", async ({ page }) => {
  await page.goto("/en/demo-admin");

  await expect(page.getByText("Sandbox dataset", { exact: true })).toBeVisible();
  await expect(page.locator("[data-order-row][data-order-status='paid'], [data-order-row][data-order-status='checkout_created']").first()).toBeVisible();
  await expect(page.getByText("Portfolio dataset", { exact: true })).toHaveCount(0);
  await expect(page.getByText("ORD-1042", { exact: true })).toHaveCount(0);
});
