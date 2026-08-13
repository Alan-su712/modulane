import { expect, test } from "@playwright/test";

test("Preview Lab exposes two live sandboxes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/preview-lab");

  await expect(page.getByRole("heading", { name: /Turn product identity into something you can operate/i })).toBeVisible();
  await expect(page.getByTestId("metric-sandbox")).toHaveAttribute("data-range", "30d");
  await page.getByRole("button", { name: "90d" }).click();
  await page.getByRole("combobox", { name: "Segment" }).selectOption("activation");
  await expect(page.getByTestId("metric-sandbox")).toHaveAttribute("data-segment", "activation");
  await page.getByRole("button", { name: /Self-serve activation/i }).click();
  await expect(page.getByTestId("metric-sandbox")).toHaveAttribute("data-selected-row", "self-serve-activation");

  await page.getByRole("button", { name: "Hero: Proof" }).click();
  await page.getByRole("button", { name: "Testimonials: On" }).click();
  await expect(page.getByTestId("saas-sandbox")).toHaveAttribute("data-hero", "proof");
  await expect(page.getByTestId("saas-testimonial")).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("中文 Preview Lab keeps both sandbox identities visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/preview-lab");
  await expect(page.getByTestId("metric-sandbox")).toBeVisible();
  await expect(page.getByTestId("saas-sandbox")).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});