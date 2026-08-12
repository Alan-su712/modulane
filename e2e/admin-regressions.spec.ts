import { expect, test, type Page } from "@playwright/test";

const statusLabels: Record<string, string> = {
  cancelled: "Cancelled",
  checkout_created: "Checkout started",
  delivered: "Delivered",
  delivery_pending: "Delivery pending",
  failed: "Failed",
  paid: "Paid",
  pending: "Pending",
};

async function selectOption(page: Page, label: "Status" | "Sort orders", option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).click();
}

async function getRows(page: Page) {
  return page.locator("[data-order-row]").evaluateAll((rows) => rows.map((row) => ({
    amount: row.getAttribute("data-order-amount"),
    id: row.getAttribute("data-order-row"),
    status: row.getAttribute("data-order-status"),
  })));
}

test("Modulane Wordmark keeps the English brand typography in both locales", async ({ page }) => {
  const typography: Array<Record<string, string>> = [];

  for (const locale of ["en", "zh"]) {
    await page.goto(`/${locale}/demo-admin`);
    typography.push(await page.getByRole("banner").getByRole("link", { name: "Modulane" }).evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing,
        lineHeight: style.lineHeight,
      };
    }));
  }

  expect(typography[1]).toEqual(typography[0]);
});

test("Demo Admin keeps row transition for real-order filter, restore, and sort", async ({ page }) => {
  await page.goto("/en/demo-admin");
  await expect(page.locator("[data-order-row]").first()).toBeVisible();

  const before = await getRows(page);
  const first = before[0];
  const differentStatus = before.find((row) => row.status !== first?.status)?.status;
  if (!first?.id || !differentStatus) {
    test.skip(true, "当前 Sandbox 没有足够的不同订单状态用于动效回归");
    return;
  }

  await selectOption(page, "Status", statusLabels[differentStatus]);
  await page.waitForTimeout(70);
  const exitingRow = page.locator(`[data-order-row='${first.id}']`);
  const exitingState = await exitingRow.evaluate((row) => ({
    height: row.getBoundingClientRect().height,
    opacity: Number(getComputedStyle(row).opacity),
  }));
  expect(exitingState.opacity).toBeLessThan(1);
  expect(exitingState.height).toBeLessThan(50);

  await selectOption(page, "Status", "All statuses");
  await page.waitForTimeout(40);
  const enteringOpacities = await page.locator(`[data-order-row='${first.id}'] [data-order-row-content]`).evaluateAll((rows) => rows.map((row) => Number(getComputedStyle(row).opacity)));
  expect(enteringOpacities.some((opacity) => opacity < 1)).toBe(true);

  await page.waitForTimeout(260);
  const amountsDiffer = new Set((await getRows(page)).map((row) => row.amount)).size > 1;
  if (amountsDiffer) {
    await selectOption(page, "Sort orders", "Highest amount");
    await page.waitForTimeout(40);
    const movingCells = page.locator(`[data-order-row='${first.id}'] [data-order-row-content]`);
    expect(await movingCells.count()).toBe(5);
    const rowTransforms = await movingCells.evaluateAll((rows) => rows.map((row) => getComputedStyle(row).transform));
    expect(rowTransforms.some((transform) => transform !== "none")).toBe(true);
  }
});

test("Demo Admin makes real-order filter changes immediately stable with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/demo-admin");
  await expect(page.locator("[data-order-row]").first()).toBeVisible();

  const before = await getRows(page);
  const first = before[0];
  const differentStatus = before.find((row) => row.status !== first?.status)?.status;
  if (!first?.id || !differentStatus) {
    test.skip(true, "当前 Sandbox 没有足够的不同订单状态用于减弱动效回归");
    return;
  }

  await selectOption(page, "Status", statusLabels[differentStatus]);
  const state = await page.locator("[data-order-row-content]").evaluateAll((rows) => ({
    opacities: rows.map((row) => Number(getComputedStyle(row).opacity)),
    transforms: rows.map((row) => getComputedStyle(row).transform),
  }));
  expect(state.opacities.every((opacity) => opacity === 1)).toBe(true);
  expect(state.transforms.every((transform) => transform === "none")).toBe(true);
});
