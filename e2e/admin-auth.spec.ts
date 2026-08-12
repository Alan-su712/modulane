import { expect, test } from "@playwright/test";

test.describe("Phase 2E Admin Auth", () => {
  test("未配置 Admin 身份时 Demo Admin 页面 fail closed", async ({ page }) => {
    await page.goto("/en/demo-admin");

    await expect(page.getByRole("heading", { name: "Forbidden / 无权访问" })).toBeVisible();
    await expect(page.getByText("Read-only sandbox", { exact: true })).not.toBeVisible();
  });

  test("中文 Demo Admin 同样不暴露订单数据", async ({ page }) => {
    await page.goto("/zh/demo-admin");

    await expect(page.getByRole("heading", { name: "Forbidden / 无权访问" })).toBeVisible();
    await expect(page.locator("[data-order-row]")).toHaveCount(0);
  });

  test("直接请求 Admin 订单接口也被服务端拒绝", async ({ request }) => {
    const response = await request.get("/api/admin/orders");

    expect(response.status()).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "admin_not_configured" });
  });

  test("客户订单状态路由不进入 Admin 登录保护", async ({ page }) => {
    await page.goto("/en/orders/ord_phase_2e_public_regression");

    await expect(page.getByRole("heading", { name: "Order not found / 未找到订单" })).toBeVisible();
    expect(page.url()).not.toContain("/admin/login");
  });
});
