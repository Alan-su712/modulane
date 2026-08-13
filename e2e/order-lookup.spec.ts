import { expect, test } from "@playwright/test";

test("Order Lookup only accepts a complete public reference", async ({ page }) => {
  await page.goto("/en/orders");

  const lookup = page.getByRole("region", { name: "Order lookup" });
  await expect(lookup.getByRole("textbox", { name: "Order reference" })).toBeVisible();

  await lookup.getByRole("textbox", { name: "Order reference" }).fill("ord_");
  await lookup.getByRole("button", { name: "Track order" }).click();
  await expect(lookup.getByRole("alert")).toContainText("full public order reference");
  await expect(page).toHaveURL(/\/en\/orders$/);

  await lookup.getByRole("textbox", { name: "Order reference" }).fill("ord_missing_123456");
  await lookup.getByRole("button", { name: "Track order" }).click();
  await expect(page).toHaveURL(/\/en\/orders\/ord_missing_123456$/);
});

test("missing public references keep the existing not-found presentation", async ({ page }) => {
  await page.goto("/en/orders/ord_missing_123456");
  await expect(page.getByRole("heading", { name: "Order not found" })).toBeVisible();
  await expect(page).toHaveURL(/\/en\/orders\/ord_missing_123456$/);
});
test("desktop and mobile primary navigation use the final order", async ({ page }) => {
  await page.goto("/en");
  const primary = page.getByRole("navigation", { name: "Primary navigation" });
  expect(await primary.getByRole("link").evaluateAll((links) => links.map((link) => link.textContent?.trim()))).toEqual(["Home", "Preview Lab", "License", "Order Lookup"]);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobile = page.getByRole("dialog", { name: "Mobile navigation" });
  expect(await mobile.locator("[class*='sheetPrimary']").getByRole("link").evaluateAll((links) => links.map((link) => link.textContent?.trim()))).toEqual(["Home", "Preview Lab", "License", "Order Lookup"]);
});