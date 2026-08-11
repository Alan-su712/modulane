import { expect, test } from "@playwright/test";

const paths = [
  "/en",
  "/en/products",
  "/en/products/metric-dashboard",
  "/en/preview-lab",
  "/en/license",
  "/en/demo-admin",
  "/en/spatial-showcase",
];

for (const path of paths) {
  test(`${path} 保持基础语义与可访问名称`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("select:visible")).toHaveCount(0);

    const unnamedControls = await page.locator("button:visible, a:visible").evaluateAll((elements) => elements.filter((element) => {
      const label = element.getAttribute("aria-label")?.trim();
      const labelledBy = element.getAttribute("aria-labelledby")?.trim();
      const text = element.textContent?.trim();
      const imageAlt = element.querySelector("img")?.getAttribute("alt")?.trim();
      return !label && !labelledBy && !text && !imageAlt;
    }).length);

    expect(unnamedControls).toBe(0);
  });
}
