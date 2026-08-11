import { expect, test } from "@playwright/test";

test("首页语言切换保留当前语义路径", async ({ page }) => {
  await page.goto("/en/products/templates");
  await page.getByRole("link", { name: "中文" }).click();
  await expect(page).toHaveURL(/\/zh\/products\/templates$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("网站模板");
});

test("Products 下拉菜单支持打开和 Escape 关闭", async ({ page }) => {
  await page.goto("/en");
  const trigger = page.getByRole("button", { name: "Products" });
  await trigger.click();
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toContainText("All products");
  await page.getByRole("menuitem", { name: "UI kits" }).hover();
  await expect(page.getByRole("menu", { name: "UI kits" })).toContainText("Metric Dashboard");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toHaveCount(0);
});

test("中文 Products 子菜单使用本地化产品显示名", async ({ page }) => {
  await page.goto("/zh");
  await page.getByRole("button", { name: "产品" }).click();
  await page.getByRole("menuitem", { name: "网站模板" }).hover();
  await expect(page.getByRole("menu", { name: "网站模板" })).toContainText("SaaS 发布套件");
  await expect(page.getByRole("menu", { name: "网站模板" })).toContainText("AI 创业套件");
  await expect(page.getByRole("menu", { name: "网站模板" })).toContainText("开发者工具套件");
  await expect(page.getByRole("menu", { name: "网站模板" })).toContainText("金融科技发布模板");
  await page.getByRole("menuitem", { name: "UI 套件" }).hover();
  await expect(page.getByRole("menu", { name: "UI 套件" })).toContainText("指标仪表盘");
  await expect(page.getByRole("menu", { name: "UI 套件" })).toContainText("后台工作台");
});

test("六个产品详情使用统一演示内边距", async ({ page }) => {
  for (const slug of ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"]) {
    await page.goto(`/en/products/${slug}`);
    const preview = page.getByTestId("live-preview-surface");
    await expect(preview).toBeVisible();
    const inset = await preview.evaluate((surface) => {
      const root = getComputedStyle(document.documentElement);
      const header = surface.querySelector("[data-preview-fragment] [class*='fragmentHeader']");
      if (!header) return { headerLeft: 0, headerRight: 0, xs: "", sm: "", md: "", lg: "" };
      const styles = getComputedStyle(header);
      return {
        headerLeft: Number.parseFloat(styles.paddingLeft),
        headerRight: Number.parseFloat(styles.paddingRight),
        xs: root.getPropertyValue("--demo-inset-xs").trim(),
        sm: root.getPropertyValue("--demo-inset-sm").trim(),
        md: root.getPropertyValue("--demo-inset-md").trim(),
        lg: root.getPropertyValue("--demo-inset-lg").trim(),
      };
    });
    expect(inset).toMatchObject({ xs: expect.any(String), sm: expect.any(String), md: expect.any(String), lg: expect.any(String) });
    expect(inset.headerLeft).toBeGreaterThanOrEqual(14);
    expect(inset.headerRight).toBeGreaterThanOrEqual(14);
  }
});

test("目录筛选和排序展示真实产品", async ({ page }) => {
  await page.goto("/en/products");
  await page.getByRole("button", { name: "UI kits" }).click();
  await expect(page.getByRole("heading", { name: "Metric Dashboard" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Admin Workspace" })).toBeVisible();
  await page.getByRole("combobox", { name: "Sort" }).click();
  await page.getByRole("option", { name: "Price: high to low" }).click();
});

test("Preview Lab 与购物车保持交互", async ({ page }) => {
  await page.goto("/en/preview-lab");
  await page.getByRole("button", { name: "Admin Workspace" }).click();
  await expect(page.getByRole("heading", { name: "Admin Workspace" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toHaveCount(1);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toContainText("Admin Workspace");
});

test("组合包替换单品", async ({ page }) => {
  await page.goto("/en/products");
  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await metric.getByRole("button", { name: "Add to cart" }).click();
  const bundle = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "All Access Bundle" }) });
  await bundle.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toContainText("All Access Bundle");
  await expect(page.getByRole("dialog")).not.toContainText("Metric Dashboard");
});

test("授权 FAQ、详情页和演示后台可访问", async ({ page }) => {
  await page.goto("/en/license");
  const question = page.getByRole("button", { name: "Is this a one-time payment?" });
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await page.goto("/en/products/metric-dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Metric Dashboard");
  await page.goto("/en/demo-admin");
  await page.getByPlaceholder("Search orders").fill("lumen");
  await expect(page.getByRole("table")).toContainText("ORD-1042");
});

test("移动导航、购物车焦点回归与后台详情可用", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/products");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Preview Lab" })).toBeVisible();
  await page.getByRole("button", { name: "Close menu" }).click();
  const product = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await product.getByRole("button", { name: "Add to cart" }).click();
  const cart = page.getByRole("button", { name: "Open cart" });
  await cart.click();
  await expect(page.getByRole("dialog")).toContainText("Metric Dashboard");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(cart).toBeFocused();
  await page.goto("/en/demo-admin");
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Paid" }).click();
  await page.getByRole("combobox", { name: "Sort orders" }).click();
  await page.getByRole("option", { name: "Highest amount" }).click();
  const row = page.getByRole("row").filter({ hasText: "ORD-1042" });
  await row.click();
  await expect(page.getByRole("complementary", { name: "Order details" })).toContainText("ORD-1042");
});

test("减弱动效偏好不阻断交互", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("button", { name: "Products" }).click();
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toHaveCount(0);
});
