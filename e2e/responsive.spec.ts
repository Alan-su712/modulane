import { expect, test } from "@playwright/test";

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`首页在 ${width}px 宽度没有页面级横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
