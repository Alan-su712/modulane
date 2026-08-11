import { expect, test, type Page } from "@playwright/test";

const stage = (page: Page) => page.getByRole("region", { name: "Product spatial showcase" });

test("桌面空间展廊保持单一画布并支持拖拽与确定性聚焦", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/spatial-showcase");

  const gallery = stage(page);
  const canvas = gallery.locator("canvas");
  await expect(canvas).toHaveCount(1);
  await expect(gallery).toHaveAttribute("data-focused-product", "overview");

  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  if (!box) return;

  await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.48);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.38, box.y + box.height * 0.48, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => Number(await gallery.getAttribute("data-orbit-revision"))).toBeGreaterThan(0);
  await expect(gallery).toHaveAttribute("data-focused-product", "overview");
  await expect(canvas).toHaveCount(1);

  await page.reload();
  const resetCanvas = stage(page).locator("canvas");
  await expect(resetCanvas).toHaveCount(1);
  const resetBox = await resetCanvas.boundingBox();
  expect(resetBox).not.toBeNull();
  if (!resetBox) return;

  await page.mouse.click(resetBox.x + resetBox.width * 0.59, resetBox.y + resetBox.height * 0.46);
  await expect(stage(page)).toHaveAttribute("data-focused-product", "developer-tool-kit");
  await expect(resetCanvas).toHaveCount(1);

  const developer = page.getByRole("button", { name: /Developer Tool Kit/ });
  const firstRevision = Number(await stage(page).getAttribute("data-focus-revision"));
  await developer.click();
  await expect.poll(async () => Number(await stage(page).getAttribute("data-focus-revision"))).toBeGreaterThan(firstRevision);

  await page.getByRole("button", { name: /Metric Dashboard/ }).click();
  await page.getByRole("button", { name: /AI Startup Kit/ }).click();
  const admin = page.getByRole("button", { name: /Admin Workspace/ });
  await admin.click();
  await expect(stage(page)).toHaveAttribute("data-focused-product", "admin-workspace");
  await expect(admin).toHaveAttribute("aria-pressed", "true");
  await expect(resetCanvas).toHaveCount(1);

  await page.keyboard.press("Escape");
  await expect(stage(page)).toHaveAttribute("data-focused-product", "overview");
});

test("移动端与减少动态模式使用可操作的二维降级", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/spatial-showcase");

  const gallery = stage(page);
  await expect(gallery.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: /Metric Dashboard/ }).first().click();
  await expect(gallery).toHaveAttribute("data-focused-product", "metric-dashboard");
  await expect(page.getByRole("heading", { name: "Metric Dashboard" })).toBeVisible();
  await page.getByRole("button", { name: "Clear focus" }).click();
  await expect(gallery).toHaveAttribute("data-focused-product", "overview");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
