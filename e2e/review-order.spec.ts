import { expect, test } from "@playwright/test";

test("购物车可以进入 Review Order 并展示结算摘要", async ({ page }) => {
  await page.goto("/en/products");
  const product = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await product.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Open cart" }).click();

  const reviewLink = page.getByRole("link", { name: "Review order" });
  await expect(reviewLink).toHaveAttribute("href", "/en/checkout/review");
  await reviewLink.click();

  await expect(page).toHaveURL(/\/en\/checkout\/review$/);
  await expect(page.getByRole("heading", { name: "Review order" })).toBeVisible();
  await expect(page.getByText("Metric Dashboard", { exact: true })).toBeVisible();
  await expect(page.getByText("Secure checkout", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Email for your order")).toBeVisible();
});
