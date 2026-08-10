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

test("六个单品的实时预览与各自目录内容一致", async ({ page }) => {
  const products = [
    ["saas-launch-kit", "SaaS Launch Kit", "Marketing template", "launch"],
    ["metric-dashboard", "Metric Dashboard", "Analytics UI kit", "metrics"],
    ["ai-startup-kit", "AI Startup Kit", "Product template", "ai-workflow"],
    ["developer-tool-kit", "Developer Tool Kit", "Developer template", "developer"],
    ["fintech-launch", "Fintech Launch", "Fintech template", "fintech"],
    ["admin-workspace", "Admin Workspace", "Admin UI kit", "admin"],
  ] as const;

  await page.goto("/en");

  for (const [slug, name, category, fragment] of products) {
    await page.getByTestId(`product-module-${slug}`).getByRole("button", { name: "Live preview" }).click();
    const preview = page.getByTestId("live-preview-surface");
    await expect(preview).toHaveAttribute("data-product-slug", slug);
    await expect(preview).toContainText(name);
    await expect(preview).toContainText(category);
    await expect(preview.locator("[data-preview-fragment]")).toHaveAttribute("data-preview-fragment", fragment);
    await page.keyboard.press("Escape");
  }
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

test("多页面目录、预览实验室与授权页可访问", async ({ page }) => {
  for (const path of ["/en/products", "/en/products/templates", "/en/products/ui-kits", "/en/products/all-access", "/en/preview-lab", "/en/license"]) {
    await page.goto(path);
    await expect(page.getByRole("main")).toBeVisible();
  }
});
