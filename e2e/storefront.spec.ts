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
  const menu = page.getByRole("menu", { exact: true, name: "Products" });
  await expect(menu).toContainText("Modulane All-Access Bundle");
  await expect(menu).toContainText("View all products");
  await expect(menu.getByRole("menuitem", { name: "Metric Dashboard" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("主导航移除独立 Bundle 但保留 Featured 权益入口", async ({ page }) => {
  await page.goto("/en");
  const primary = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(primary.getByRole("link", { name: "Bundle", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Products" }).click();
  const menu = page.getByRole("menu", { exact: true, name: "Products" });
  await expect(menu.getByTestId("bundle-system-mini-map")).toBeVisible();
  await expect(menu).toContainText("Future releases included");
  await expect(menu.locator("[data-preview-fragment]")).toHaveCount(0);
});

test("Mega Menu 关闭后重开时产品摘要恢复默认", async ({ page }) => {
  await page.goto("/en");
  const trigger = page.getByRole("button", { name: "Products" });
  const focusPanel = () => page.getByTestId("product-focus");
  const defaultText = "Explore a connected toolkit";

  // hover 一个产品后经 toggle 关闭,重开应恢复默认摘要
  await trigger.click();
  await expect(focusPanel()).toContainText(defaultText);
  await page.getByRole("menuitem", { name: /Metric Dashboard/ }).hover();
  await expect(focusPanel()).not.toContainText(defaultText);
  await trigger.click();
  await trigger.click();
  await expect(focusPanel()).toContainText(defaultText);
});

test("Products Mega Menu 在开合和分类切换时保持外层几何稳定", async ({ page }) => {
  await page.goto("/en");
  await page.waitForTimeout(500);
  const trigger = page.getByRole("button", { name: "Products" });
  const hero = page.locator("main > section:first-child");
  const before = await hero.boundingBox();

  await trigger.click();
  const menu = page.getByRole("menu", { exact: true, name: "Products" });
  await expect(menu).toBeVisible();
  const openingWidths = await menu.evaluate(async (element) => {
    const widths: number[] = [];
    for (let index = 0; index < 8; index += 1) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      widths.push(element.getBoundingClientRect().width);
    }
    return widths;
  });
  expect(Math.max(...openingWidths) - Math.min(...openingWidths)).toBeLessThanOrEqual(1);

  for (let index = 0; index < 10; index += 1) {
    await page.getByRole("menuitem", { name: "Metric Dashboard" }).hover();
    await page.getByRole("menuitem", { name: "SaaS Launch Kit" }).hover();
  }
  const after = await hero.boundingBox();
  expect(after?.y).toBeCloseTo(before?.y ?? 0, 1);
  expect(after?.height).toBeCloseTo(before?.height ?? 0, 1);
  await trigger.click();
  await expect(menu).toHaveCount(0);

  for (let index = 0; index < 10; index += 1) {
    await trigger.click();
    await expect(menu).toBeVisible();
    await trigger.click();
    await expect(menu).toHaveCount(0);
  }
});

test("中文 Products 菜单使用本地化产品显示名", async ({ page }) => {
  await page.goto("/zh");
  await page.getByRole("button", { name: "产品" }).click();
  const menu = page.getByRole("menu", { exact: true, name: "产品" });
  await expect(menu).toContainText("计划通");
  await expect(menu.getByRole("menuitem", { name: "指标仪表盘" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "AI 创业套件" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "SaaS 发布套件" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "开发者工具套件" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "后台工作台" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "金融科技发布模板" })).toBeVisible();
});

test("产品菜单按 Featured 与真实分类组织桌面与移动入口", async ({ page }) => {
  await page.goto("/zh");
  await page.getByRole("button", { name: "产品" }).click();
  const menu = page.getByRole("menu", { exact: true, name: "产品" });
  await expect(menu.getByRole("menuitem", { name: "精选" })).toHaveAttribute("href", "/zh/products/all-access");
  await expect(menu.getByRole("menuitem", { name: "查看全部产品" })).toHaveAttribute("href", "/zh/products");
  for (const [slug, label] of [["metric-dashboard", "指标仪表盘"], ["ai-startup-kit", "AI 创业套件"], ["saas-launch-kit", "SaaS 发布套件"], ["developer-tool-kit", "开发者工具套件"], ["admin-workspace", "后台工作台"], ["fintech-launch", "金融科技发布模板"]]) {
    await expect(menu.getByRole("menuitem", { name: label })).toHaveAttribute("href", `/zh/products/${slug}`);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "打开菜单" }).click();
  const mobile = page.getByRole("dialog", { name: "移动导航" });
  await expect(mobile.getByRole("button", { name: /产品/ })).toBeVisible();
  await mobile.getByRole("button", { name: /产品/ }).click();
  await expect(mobile.getByRole("link", { name: /计划通/ })).toHaveAttribute("href", "/zh/products/all-access");
  await expect(mobile.getByRole("link", { name: "查看全部产品" })).toHaveAttribute("href", "/zh/products");
  await expect(mobile.getByRole("link", { name: "SaaS 发布套件" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "指标仪表盘" })).toBeVisible();
});

test("移动主导航删除独立计划通并保留产品子菜单入口", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh");
  await page.getByRole("button", { name: "打开菜单" }).click();
  const mobile = page.getByRole("dialog", { name: "移动导航" });
  await expect(mobile.getByRole("link", { name: /计划通/ })).toHaveCount(0);
  await mobile.getByRole("button", { name: /产品/ }).click();
  await expect(mobile.getByRole("link", { name: /计划通/ })).toHaveAttribute("href", "/zh/products/all-access");
});

test("六个产品详情使用统一演示内边距", async ({ page }) => {
  for (const slug of ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"]) {
    await page.goto(`/en/products/${slug}`);
    const preview = page.getByTestId("live-preview-surface");
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute("data-product-slug", slug);
    const narrative = page.getByTestId("detail-narrative-" + slug);
    await expect(narrative).toBeVisible();
    await expect(narrative).toHaveAttribute("data-product-identity", slug);
    await expect(narrative.locator("[data-narrative-lane]")).toHaveCount(3);
  }
});

test("目录筛选和排序展示真实产品", async ({ page }) => {
  await page.goto("/en/products");
  await page.getByRole("button", { name: "UI kits" }).click();
  await expect(page.getByRole("heading", { name: "Metric Dashboard" })).toBeVisible();
  await expect(page.getByTestId("catalog-showcase-admin-workspace")).toBeVisible();
  await page.getByRole("button", { name: "Price: high to low" }).click();
});

test("推荐计划固定在产品目录顶部且不参与单品排序", async ({ page }) => {
  await page.goto("/en/products");
  const articles = page.getByRole("article");
  await expect(page.locator("[class*=featured]").getByRole("heading", { name: "Modulane All-Access Bundle" })).toBeVisible();
  await page.getByRole("button", { name: "Price: high to low" }).click();
  await expect(page.locator("[class*=featured]").getByRole("heading", { name: "Modulane All-Access Bundle" })).toBeVisible();

  await page.goto("/en/products/templates");
  await expect(page.locator("[class*=featured]")).toHaveCount(0);
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.goto("/en/products/ui-kits");
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Modulane All-Access Bundle" })).toHaveCount(0);
});

test("首页桌面首屏完整显示 CTA 与主 Hero", async ({ page }) => {
  for (const [width, height] of [[1366, 768], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/en");
    const hero = page.locator("main > section:first-child");
    await expect(hero.getByRole("link", { name: "Browse all products" })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Preview Lab" })).toBeVisible();
    const heroBox = await hero.boundingBox();
    expect((heroBox?.y ?? 0) + (heroBox?.height ?? 0)).toBeLessThanOrEqual(height);
  }

  const utility = page.getByTestId("home-final-utility");
  await expect(utility).toContainText("NEXT STEPS / USEFUL LINKS");
  await expect(utility.getByRole("link", { name: /Preview Lab/ })).toHaveAttribute("href", "/en/preview-lab");
  await expect(utility.getByRole("link", { name: /Support/ })).toHaveAttribute("href", "/en/orders");
  await expect(utility.getByRole("link", { name: /Order tracking/ })).toHaveAttribute("href", "/en/orders");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  const mobileHero = page.locator("main > section:first-child");
  await expect(mobileHero.getByRole("link", { name: "Browse all products" })).toBeVisible();
  await expect(mobileHero.getByRole("link", { name: "Preview Lab" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("Modulane All-Access Bundle 是英文公开名称且菜单 Featured 指向 Bundle", async ({ page }) => {
  await page.goto("/en/products");
  await expect(page.getByRole("heading", { name: "Modulane All-Access Bundle" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Modulane All-Access Bundle" })).toBeVisible();
  await page.getByRole("button", { name: "Products" }).click();
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toContainText("Modulane All-Access Bundle");
  await expect(page.getByRole("menuitem", { name: "Featured" })).toHaveAttribute("href", "/en/products/all-access");
});

test("Demo Admin 快速筛选、排序与订单切换不对表格坐标做 layout 插值", async ({ page }) => {
  await page.goto("/en/demo-admin");
  await page.waitForTimeout(500);

  for (const status of ["Paid", "Checkout started", "Delivered", "Pending", "All statuses"]) {
    await page.getByRole("combobox", { name: "Status" }).click();
    await page.getByRole("option", { name: status }).click();
    const transforms = await page.locator("tbody tr").evaluateAll((rows) => rows.map((row) => getComputedStyle(row).transform));
    expect(transforms.every((transform) => transform === "none")).toBe(true);
  }

  for (const sort of ["Highest amount", "Latest first"]) {
    await page.getByRole("combobox", { name: "Sort orders" }).click();
    await page.getByRole("option", { name: sort }).click();
    const transforms = await page.locator("tbody tr").evaluateAll((rows) => rows.map((row) => getComputedStyle(row).transform));
    expect(transforms.every((transform) => transform === "none")).toBe(true);
  }

  const references = await page.locator("[data-order-row]").evaluateAll((rows) => rows.slice(0, 3).map((row) => row.getAttribute("data-order-row")));
  for (const reference of references) {
    if (!reference) continue;
    await page.locator(`[data-order-row='${reference}']`).click();
    await expect(page.getByRole("complementary", { name: "Order details" })).toContainText(reference);
  }
});

test("Preview Lab 与购物车保持交互", async ({ page }) => {
  await page.goto("/en/preview-lab");
  const metric = page.getByTestId("metric-sandbox");
  await page.getByRole("button", { name: "90d" }).click();
  await page.getByRole("combobox", { name: "Segment" }).selectOption("activation");
  await expect(metric).toHaveAttribute("data-range", "90d");
  await expect(metric).toHaveAttribute("data-segment", "activation");
  await metric.getByRole("button", { name: /Self-serve activation/ }).click();
  await expect(metric).toHaveAttribute("data-selected-row", "self-serve-activation");
  await page.getByRole("button", { name: "Reset metric sandbox" }).click();
  await expect(metric).toHaveAttribute("data-range", "30d");
  await expect(metric).toHaveAttribute("data-segment", "all");
});

test("Preview Lab 不再展示已废弃的空间体验 CTA", async ({ page }) => {
  await page.goto("/en/preview-lab");
  await expect(page.getByText("Explore spatial experience", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Spatial Experience", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Spatial Showcase", { exact: true })).toHaveCount(0);
  await page.goto("/en/spatial-showcase");
  await expect(page).toHaveURL(/\/en\/preview-lab$/);
});

test("六个单品在购物车中显示动态计划通推荐并可原子切换", async ({ page }) => {
  await page.goto("/en/products");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  for (const name of ["SaaS Launch Kit", "Metric Dashboard", "AI Startup Kit", "Developer Tool Kit", "Fintech Launch", "Admin Workspace"]) {
    const product = page.getByRole("article").filter({ has: page.getByRole("heading", { name }) });
    await product.getByRole("button", { name: "Add to cart" }).click();
  }
  await page.getByRole("button", { name: "Open cart" }).click();
  const cart = page.getByRole("dialog", { name: "Cart" });
  await expect(cart.getByTestId("bundle-recommendation")).toContainText("$414");
  await expect(cart.getByTestId("bundle-recommendation")).toContainText("$249");
  await expect(cart.getByTestId("bundle-recommendation")).toContainText("$165");
  expect(await cart.getByTestId("bundle-recommendation").evaluate((recommendation) => {
    const firstItem = recommendation.parentElement?.querySelector("article");
    return Boolean(firstItem && (recommendation.compareDocumentPosition(firstItem) & Node.DOCUMENT_POSITION_FOLLOWING));
  })).toBe(true);
  await cart.getByRole("button", { name: "Keep individual products" }).click();
  await expect(cart.getByTestId("bundle-recommendation")).toHaveCount(0);
  await expect(cart).toContainText("$414");
  await cart.getByRole("link", { name: "Review order" }).click();
  await expect(page).toHaveURL(/\/en\/checkout\/review$/);
  await expect(page.getByTestId("bundle-recommendation")).toBeVisible();
  const secureCheckout = page.getByRole("complementary", { name: "Secure checkout" });
  await expect(secureCheckout.getByTestId("bundle-recommendation")).toBeVisible();
  await expect(secureCheckout.locator("[class*=checkoutTotal]")).toContainText("$414");
  await expect(page.getByRole("region", { name: "Products and license" }).getByTestId("bundle-recommendation")).toHaveCount(0);
  await page.getByRole("button", { name: "Switch to All-Access Bundle" }).click();
  await expect(page.getByText("1 item")).toBeVisible();
  await expect(page.getByTestId("bundle-recommendation")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Modulane All-Access Bundle" })).toBeVisible();
});

test("组合包替换单品", async ({ page }) => {
  await page.goto("/en/products");
  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await metric.getByRole("button", { name: "Add to cart" }).click();
  await page.locator("[class*=featured]").getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Open cart" }).click();
  await expect(page.getByRole("dialog")).toContainText("Modulane All-Access Bundle");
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
  const reference = await page.locator("[data-order-row]").first().getAttribute("data-order-row");
  expect(reference).toBeTruthy();
  await page.getByPlaceholder("Search orders").fill(reference!);
  await expect(page.locator(`[data-order-row='${reference}']`)).toBeVisible();
});

test("移动导航、购物车焦点回归与后台详情可用", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/products");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog", { name: "Mobile navigation" }).getByRole("link", { name: "Preview Lab" })).toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  await expect(page.getByRole("dialog", { name: "Mobile navigation" })).toHaveCount(0);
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
  const row = page.locator("[data-order-row]").first();
  const reference = await row.getAttribute("data-order-row");
  expect(reference).toBeTruthy();
  await row.click();
  await expect(page.getByRole("complementary", { name: "Order details" })).toContainText(reference!);
});

test("移动端中文选择器以底部选择面板完成后台筛选、排序和产品排序", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/zh/demo-admin");
  const count = page.getByText(/^\d+ 条订单$/, { exact: true });
  await expect(count).toBeVisible();
  const countBox = await count.boundingBox();
  expect(countBox?.width).toBeGreaterThan(100);
  expect(countBox?.height).toBeLessThan(48);
  const status = page.getByRole("combobox", { name: "状态" });
  await status.click();
  const statusSheet = page.getByRole("dialog", { name: "状态" });
  await expect(statusSheet).toBeVisible();
  await statusSheet.getByRole("option", { name: "已付款" }).click();
  await expect(status).toContainText("已付款");
  await expect(statusSheet).toHaveCount(0);
  await expect(page.locator("[data-order-row][data-order-status='paid']").first()).toBeVisible();

  const sort = page.getByRole("combobox", { name: "排序订单" });
  await sort.click();
  const sortSheet = page.getByRole("dialog", { name: "排序订单" });
  await expect(sortSheet).toBeVisible();
  await sortSheet.getByRole("option", { name: "金额最高" }).click();
  await expect(sort).toContainText("金额最高");
  await expect(page.locator("[data-order-row][data-order-status='paid']").first()).toBeVisible();

  await page.goto("/zh/products");
  const productsSort = page.getByRole("combobox", { name: "排序" });
  await productsSort.click();
  const productsSheet = page.getByRole("dialog", { name: "排序" });
  await expect(productsSheet).toBeVisible();
  await productsSheet.getByRole("option", { name: "价格从高到低" }).click();
  await expect(productsSort).toContainText("价格从高到低");
});

test("减弱动效偏好不阻断交互", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("button", { name: "Products" }).click();
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu", { exact: true, name: "Products" })).toHaveCount(0);
});

test("mobile drawer preserves navigation hierarchy and compact appearance settings", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Open menu" }).click();

  const drawer = page.getByRole("dialog", { name: "Mobile navigation" });
  await expect(drawer.locator("header")).toContainText("Modulane");
  await expect(drawer.getByRole("button", { name: "Close navigation" })).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Support" })).toHaveAttribute("href", "/en/orders");

  await drawer.getByRole("button", { name: /Products/ }).click();
  const productLinks = drawer.locator("[class*=sheetProducts] > a");
  await expect(productLinks).toHaveCount(8);
  await expect(productLinks.nth(0)).toContainText("Modulane All-Access Bundle");
  await expect(productLinks.nth(1)).toContainText("Metric Dashboard");
  await expect(productLinks.nth(6)).toContainText("Admin Workspace");
  await expect(productLinks.nth(7)).toContainText("View all products");

  const appearance = drawer.getByRole("group", { name: "Theme" });
  await expect(appearance).toBeVisible();
  await expect(appearance.getByRole("button")).toHaveCount(3);
});

test("mega menu closes the product list with a contextual product focus panel", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Products" }).click();

  const menu = page.getByRole("menu", { exact: true, name: "Products" });
  const focusPanel = menu.getByTestId("product-focus");
  await expect(focusPanel).toContainText("PRODUCT IN FOCUS");
  await expect(focusPanel).toContainText("Explore a connected toolkit");
  expect(await focusPanel.evaluate((node) => Number.parseFloat(getComputedStyle(node).borderTopLeftRadius))).toBeGreaterThan(0);
  await expect(focusPanel.getByRole("menuitem", { name: "Open product" })).toHaveCount(0);

  const metricRow = menu.getByRole("menuitem", { name: /Metric Dashboard/ });
  await metricRow.hover();
  await expect(focusPanel).toContainText("Metric Dashboard");
  await expect(focusPanel).toContainText("Analytics UI kit");
  await expect(focusPanel.getByRole("menuitem", { name: "Open product" })).toHaveAttribute("href", "/en/products/metric-dashboard");
});

test("metric narrative headline uses the available desktop row", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/en/products/metric-dashboard");

  const title = page.getByTestId("detail-narrative-metric-dashboard").getByRole("heading", { level: 2 });
  await expect(title).toHaveText("Every signal has a range, a segment, and a next action.");
  expect(await title.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getClientRects().length;
  })).toBe(1);
});

test("product detail structured grids use card rounding", async ({ page }) => {
  await page.goto("/en/products/metric-dashboard");

  for (const selector of ["[class*=lanes]", "main > section[class*=section] [class*=facts]"]) {
    const grid = page.locator(selector).first();
    await expect(grid).toBeVisible();
    expect(await grid.evaluate((node) => Number.parseFloat(getComputedStyle(node).borderTopLeftRadius))).toBeGreaterThan(0);
  }
});

test("product detail lower content uses a right editorial column on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/products/metric-dashboard");

  const overview = page.locator("main > section[class*=section]").first();
  const desktopColumns = await overview.evaluate((section) => {
    const heading = section.children[0].getBoundingClientRect();
    const content = section.children[1].getBoundingClientRect();
    return { headingX: heading.x, contentX: content.x };
  });
  expect(desktopColumns.contentX).toBeGreaterThan(desktopColumns.headingX + 1);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const mobileColumns = await overview.evaluate((section) => {
    const heading = section.children[0].getBoundingClientRect();
    const content = section.children[1].getBoundingClientRect();
    return { headingX: heading.x, contentX: content.x, overflow: document.documentElement.scrollWidth > window.innerWidth };
  });
  expect(Math.abs(mobileColumns.contentX - mobileColumns.headingX)).toBeLessThanOrEqual(1);
  expect(mobileColumns.overflow).toBe(false);
});
