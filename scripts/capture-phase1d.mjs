import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.PHASE1D_BASE_URL ?? "http://127.0.0.1:3011";
const outputDir = process.env.PHASE1D_OUTPUT_DIR ?? "F:\\AI-Web-Studio\\portfolio-screenshots\\modulane-phase1d";
const captureMode = process.env.PHASE1D_CAPTURE_MODE ?? "all";
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
const qa = [];

await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ headless: true });

async function ready(page) {
  await page.waitForLoadState("domcontentloaded");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
}

async function audit(page, name, errors) {
  const result = await page.evaluate(() => ({
    brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).length,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
    loadingFragments: document.querySelectorAll('[aria-busy="true"], [data-loading="true"]').length,
  }));
  qa.push({ name, errors, ...result });
  if (errors.length || result.brokenImages || result.horizontalOverflow || result.loadingFragments) {
    throw new Error(`${name} 验收失败：${JSON.stringify({ errors, ...result })}`);
  }
}

async function capture(name, url, viewport, prepare) {
  const context = await browser.newContext({ deviceScaleFactor: 1, viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${baseURL}${url}`);
  await ready(page);
  if (prepare) await prepare(page);
  await page.waitForTimeout(500);
  await audit(page, name, errors);
  await page.screenshot({ path: path.join(outputDir, name), fullPage: false });
  await context.close();
}

if (captureMode !== "mobile-video") {
await capture("01-home-en-1440.png", "/en", desktop);
await capture("02-products-en-1440.png", "/en/products", desktop);
await capture("03-product-detail-en-1440.png", "/en/products/metric-dashboard", desktop);
await capture("04-custom-menu-en-1440.png", "/en", desktop, async (page) => {
  await page.getByRole("button", { name: "Products" }).click();
  await page.getByRole("menuitem", { name: "UI kits" }).hover();
  await page.getByRole("menu", { name: "UI kits" }).waitFor();
});
await capture("05-preview-lab-en-1440.png", "/en/preview-lab", desktop, async (page) => {
  await page.getByRole("button", { name: "Metric Dashboard" }).click();
});
await capture("06-spatial-overview-en-1440.png", "/en/spatial-showcase", desktop, async (page) => {
  await page.locator("canvas").waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
});
await capture("07-spatial-focus-en-1440.png", "/en/spatial-showcase", desktop, async (page) => {
  await page.locator("canvas").waitFor();
  await page.getByRole("button", { name: /Metric Dashboard/ }).click();
  await page.getByRole("region", { name: "Product spatial showcase" }).evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 70));
});
await capture("08-cart-toast-en-1440.png", "/en/products", desktop, async (page) => {
  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Metric Dashboard" }) });
  await metric.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("status").waitFor();
});
await capture("09-demo-admin-menu-en-1440.png", "/en/demo-admin", desktop, async (page) => {
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("listbox", { name: "Status" }).waitFor();
});
await capture("10-home-zh-1440.png", "/zh", desktop);
await capture("11-product-detail-zh-1440.png", "/zh/products/metric-dashboard", desktop);
await capture("12-spatial-zh-1440.png", "/zh/spatial-showcase", desktop, async (page) => {
  await page.locator("canvas").waitFor();
  await page.getByRole("button", { name: /指标仪表盘/ }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
});
await capture("13-home-zh-390.png", "/zh", mobile);
await capture("14-cart-zh-390.png", "/zh/products", mobile, async (page) => {
  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "指标仪表盘" }) });
  await metric.getByRole("button", { name: "加入购物车" }).click();
  await page.getByRole("status").waitFor({ state: "hidden", timeout: 7000 });
  await page.getByRole("button", { name: "打开购物车" }).click();
  await page.getByRole("dialog").waitFor();
});
}

async function recordDesktop() {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    recordVideo: { dir: outputDir, size: desktop },
    viewport: desktop,
  });
  const page = await context.newPage();
  const video = page.video();

  await page.goto(`${baseURL}/en`); await ready(page); await page.waitForTimeout(3000);
  await page.getByRole("button", { name: "Products" }).click(); await page.waitForTimeout(1800);
  await page.getByRole("menuitem", { name: "UI kits" }).hover(); await page.waitForTimeout(2200);
  await page.goto(`${baseURL}/en/products`); await ready(page); await page.waitForTimeout(2200);
  await page.getByRole("combobox", { name: "Sort" }).click(); await page.waitForTimeout(1500);
  await page.getByRole("option", { name: "Price: high to low" }).click(); await page.waitForTimeout(1800);
  await page.goto(`${baseURL}/en/preview-lab`); await ready(page); await page.waitForTimeout(2200);
  await page.getByRole("button", { name: "Admin Workspace" }).click(); await page.waitForTimeout(2200);
  await page.getByRole("button", { name: "Add to cart" }).click(); await page.waitForTimeout(2200);
  await page.getByRole("button", { name: "Open cart" }).click(); await page.waitForTimeout(2600);
  await page.keyboard.press("Escape"); await page.waitForTimeout(1300);
  await page.goto(`${baseURL}/en/demo-admin`); await ready(page); await page.waitForTimeout(2000);
  await page.getByRole("combobox", { name: "Status" }).click(); await page.waitForTimeout(1200);
  await page.getByRole("option", { name: "Paid" }).click(); await page.waitForTimeout(1500);
  await page.getByRole("row").filter({ hasText: "ORD-1042" }).click(); await page.waitForTimeout(1800);
  await page.goto(`${baseURL}/en/spatial-showcase`); await ready(page); await page.locator("canvas").waitFor(); await page.waitForTimeout(2800);
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.48);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.38, box.y + box.height * 0.48, { steps: 12 });
    await page.mouse.up();
  }
  await page.waitForTimeout(1800);
  await page.getByRole("button", { name: /Metric Dashboard/ }).click(); await page.waitForTimeout(2100);
  await page.getByRole("button", { name: /AI Startup Kit/ }).click(); await page.waitForTimeout(1700);
  await page.getByRole("button", { name: /Admin Workspace/ }).click(); await page.waitForTimeout(2100);
  await page.keyboard.press("Escape"); await page.waitForTimeout(1900);

  await context.close();
  await video.saveAs(path.join(outputDir, "desktop-final-motion.webm"));
}

async function recordMobile() {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    recordVideo: { dir: outputDir, size: mobile },
    viewport: mobile,
  });
  const page = await context.newPage();
  const video = page.video();

  await page.goto(`${baseURL}/zh`); await ready(page); await page.waitForTimeout(2500);
  await page.getByRole("button", { name: "打开菜单" }).click(); await page.waitForTimeout(2400);
  await page.getByRole("button", { name: "关闭菜单" }).click(); await page.waitForTimeout(1300);
  await page.goto(`${baseURL}/zh/products`); await ready(page); await page.waitForTimeout(2000);
  await page.getByRole("combobox", { name: "排序" }).click(); await page.waitForTimeout(1900);
  await page.getByRole("option", { name: "价格从高到低" }).click(); await page.waitForTimeout(1500);
  const metric = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "指标仪表盘" }) });
  await metric.getByRole("button", { name: "加入购物车" }).click(); await page.waitForTimeout(2600);
  await page.getByRole("button", { name: "打开购物车" }).click(); await page.waitForTimeout(2800);
  await page.keyboard.press("Escape"); await page.waitForTimeout(1400);
  await page.goto(`${baseURL}/zh/spatial-showcase`); await ready(page); await page.waitForTimeout(2500);
  await page.getByRole("button", { name: /指标仪表盘/ }).first().click(); await page.waitForTimeout(2400);
  await page.getByRole("button", { name: "清除焦点" }).click(); await page.waitForTimeout(2200);
  await context.close();
  await video.saveAs(path.join(outputDir, "mobile-final-motion.webm"));
}

if (captureMode === "all" || captureMode === "desktop-only") await recordDesktop();
if (captureMode === "all" || captureMode === "mobile-video") {
await recordMobile();
}
await browser.close();

console.log(JSON.stringify({ baseURL, captureMode, outputDir, qa }, null, 2));
