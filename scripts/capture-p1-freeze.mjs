import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.P1_FREEZE_BASE_URL ?? "http://127.0.0.1:3012";
const outputDir = process.env.P1_FREEZE_OUTPUT_DIR ?? "F:\\AI-Web-Studio\\portfolio-screenshots\\modulane-p1-freeze";

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });

async function ready(page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
}

async function audit(page, name, errors) {
  const result = await page.evaluate(() => ({
    brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).length,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
    loading: document.querySelectorAll("[aria-busy='true'], [data-loading='true']").length,
  }));
  if (errors.length || result.brokenImages || result.horizontalOverflow || result.loading) {
    throw new Error(`${name} 验收失败：${JSON.stringify({ errors, ...result })}`);
  }
}

async function capture(name, route, viewport, prepare) {
  const context = await browser.newContext({ deviceScaleFactor: 1, viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${baseURL}${route}`);
  await ready(page);
  if (prepare) await prepare(page);
  await page.waitForTimeout(250);
  await audit(page, name, errors);
  await page.screenshot({ path: path.join(outputDir, name), fullPage: false });
  await context.close();
}

const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

await capture("01-products-plan-zh-1440.png", "/zh/products", desktop);
await capture("02-mega-menu-plan-zh-1440.png", "/zh", desktop, async (page) => {
  await page.getByRole("button", { name: "产品" }).click();
});
await capture("03-mega-menu-templates-zh-1440.png", "/zh", desktop, async (page) => {
  await page.getByRole("button", { name: "产品" }).click();
  await page.getByRole("menuitem", { name: "网站模板" }).hover();
});
await capture("04-demo-admin-mobile-390.png", "/zh/demo-admin", mobile);
await capture("05-demo-admin-status-sheet-390.png", "/zh/demo-admin", mobile, async (page) => {
  await page.getByRole("combobox", { name: "状态" }).click();
  await page.getByRole("dialog", { name: "状态" }).waitFor();
});
await capture("06-products-mobile-plan-390.png", "/zh/products", mobile);
await capture("07-products-sort-sheet-390.png", "/zh/products", mobile, async (page) => {
  await page.getByRole("combobox", { name: "排序" }).click();
  await page.getByRole("dialog", { name: "排序" }).waitFor();
});

await browser.close();
