import { expect, test, type Page } from "@playwright/test";

async function selectOption(page: Page, label: "Status" | "Sort orders", option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).click();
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

test("Demo Admin keeps an explicit row transition for filter, restore, and sort", async ({ page }) => {
  await page.goto("/en/demo-admin");

  await selectOption(page, "Status", "Paid");
  await page.waitForTimeout(70);

  const exitingRows = await page.locator("[data-order-row]").evaluateAll((rows) => rows.map((row) => ({
    height: row.getBoundingClientRect().height,
    id: row.getAttribute("data-order-row"),
    opacity: Number(getComputedStyle(row).opacity),
  })));
  expect(exitingRows.some((row) => row.id === "ORD-1041" && row.opacity < 1 && row.height < 50)).toBe(true);

  await selectOption(page, "Status", "All statuses");
  await page.waitForTimeout(40);
  const enteringOpacities = await page.locator("[data-order-row='ORD-1041'] [data-order-row-content]").evaluateAll((rows) => rows.map((row) => Number(getComputedStyle(row).opacity)));
  expect(enteringOpacities.some((opacity) => opacity < 1)).toBe(true);

  await page.waitForTimeout(260);
  await selectOption(page, "Sort orders", "Highest amount");
  await page.waitForTimeout(40);
  const movingCells = page.locator("[data-order-row='ORD-1040'] [data-order-row-content]");
  expect(await movingCells.count()).toBe(5);
  const rowTransforms = await movingCells.evaluateAll((rows) => rows.map((row) => getComputedStyle(row).transform));
  expect(rowTransforms.every((transform) => transform !== "none")).toBe(true);
});

test("Demo Admin makes reduced-motion filter changes immediately stable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/demo-admin");
  await selectOption(page, "Status", "Paid");

  const state = await page.locator("[data-order-row-content]").evaluateAll((rows) => ({
    opacities: rows.map((row) => Number(getComputedStyle(row).opacity)),
    transforms: rows.map((row) => getComputedStyle(row).transform),
  }));
  expect(state.opacities.every((opacity) => opacity === 1)).toBe(true);
  expect(state.transforms.every((transform) => transform === "none")).toBe(true);
});
