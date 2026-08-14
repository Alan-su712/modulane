import { expect, test } from "@playwright/test";

test("Order Lookup only accepts a complete public reference", async ({ page }) => {
  await page.goto("/en/orders");

  const lookup = page.getByRole("region", { name: "Support" });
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
  expect(await primary.getByRole("link").evaluateAll((links) => links.map((link) => link.textContent?.trim()))).toEqual(["Home", "Preview Lab", "License", "Support"]);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobile = page.getByRole("dialog", { name: "Mobile navigation" });
  expect(await mobile.locator("[class*='sheetPrimary']").getByRole("link").evaluateAll((links) => links.map((link) => link.textContent?.trim()))).toEqual(["Home", "Preview Lab", "License", "Support"]);
});
test("support naming, one-line heading, and all-access benefit placement", async ({ page }) => {
  for (const [locale, supportName] of [["en", "Support"], ["zh", "支持查询"]] as const) {
    await page.goto(`/${locale}/orders`);
    const support = page.getByRole("region", { name: supportName });
    await expect(support).toBeVisible();
    const headingMetrics = await page.locator("#lookup-steps-heading").evaluate((element) => ({
      lineCount: Math.round(element.scrollHeight / parseFloat(getComputedStyle(element).lineHeight)),
      whiteSpace: getComputedStyle(element).whiteSpace,
    }));
    expect(headingMetrics).toEqual({ lineCount: 1, whiteSpace: "nowrap" });
  }

  for (const [locale, benefitName] of [["en", "All-Access benefits"], ["zh", "计划通权益"]] as const) {
    await page.goto(`/${locale}/products/all-access`);
    const benefits = page.getByRole("complementary", { name: benefitName });
    await expect(benefits).toBeVisible();
    const benefitBoxStyle = await benefits.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        borderRadius: style.borderRadius,
        borders: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
      };
    });
    expect(benefitBoxStyle.borderRadius).not.toBe("0px");
    expect(benefitBoxStyle.borders).toEqual(["1px", "1px", "1px", "1px"]);
    const benefitHeading = benefits.locator("h3");
    await expect(benefitHeading).toHaveCSS("white-space", "nowrap");
    const headingMetrics = await benefitHeading.evaluate((element) => ({
      lineCount: Math.round(element.scrollHeight / parseFloat(getComputedStyle(element).lineHeight)),
      fits: element.scrollWidth <= element.clientWidth,
    }));
    expect(headingMetrics).toEqual({ lineCount: 1, fits: true });
    const lastProduct = await page.locator("[class*=includedItem]").nth(5).boundingBox();
    const benefitBox = await benefits.boundingBox();
    expect(lastProduct).not.toBeNull();
    expect(benefitBox).not.toBeNull();
    expect(benefitBox!.x).toBeGreaterThan(lastProduct!.x);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["en", "zh"] as const) {
    await page.goto("/" + locale + "/products/all-access");
    const benefits = page.locator("[class*=benefitsItem]");
    await expect(benefits).toBeVisible();
    const benefitHeading = benefits.locator("h3");
    const headingMetrics = await benefitHeading.evaluate((element) => ({
      lineCount: Math.round(element.scrollHeight / parseFloat(getComputedStyle(element).lineHeight)),
      fits: element.scrollWidth <= element.clientWidth,
    }));
    expect(headingMetrics).toEqual({ lineCount: 1, fits: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  }
});

test("all-access value and release grids use card rounding", async ({ page }) => {
  await page.goto("/en/products/all-access");

  for (const selector of ["main > section[class*=compare]", "main > section[class*=section] [class*=facts]"]) {
    const grid = page.locator(selector).first();
    await expect(grid).toBeVisible();
    expect(await grid.evaluate((element) => Number.parseFloat(getComputedStyle(element).borderTopLeftRadius))).toBeGreaterThan(0);
  }
});

test("all-access bottom section exposes six individual product entry points", async ({ page }) => {
  await page.goto("/en/products/all-access");

  const products = page.getByTestId("all-access-single-products");
  await expect(products).toBeVisible();
  await expect(products.getByRole("link")).toHaveCount(6);
  await expect(products).toContainText("SaaS Launch Kit");
  await expect(products).toContainText("Metric Dashboard");
  await expect(products).toContainText("AI Startup Kit");
  await expect(products).toContainText("Developer Tool Kit");
  await expect(products).toContainText("Fintech Launch");
  await expect(products).toContainText("Admin Workspace");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});
