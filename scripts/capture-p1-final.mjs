import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.P1_FINAL_BASE_URL ?? "http://127.0.0.1:3011";
const outputDir = process.env.P1_FINAL_OUTPUT_DIR ?? "F:\\AI-Web-Studio\\portfolio-screenshots\\modulane-p1-final";
const temporaryVideoDir = path.join(outputDir, "temporary-video");
const desktop = { width: 1440, height: 900 };

await mkdir(outputDir, { recursive: true });
await mkdir(temporaryVideoDir, { recursive: true });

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
    loading: document.querySelectorAll("[aria-busy='true'], [data-loading='true']").length,
  }));
  if (errors.length || result.brokenImages || result.horizontalOverflow || result.loading) {
    throw new Error(`${name} 验收失败：${JSON.stringify({ errors, ...result })}`);
  }
}

async function visit(page, route) {
  await page.goto(`${baseURL}${route}`);
  await ready(page);
}

async function alignStage(page) {
  const stage = page.getByRole("region", { name: /Product spatial showcase|产品空间展示/ });
  await stage.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 70));
  await page.waitForTimeout(350);
  return stage;
}

async function capture(name, route, prepare) {
  const context = await browser.newContext({ deviceScaleFactor: 1, viewport: desktop });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await visit(page, route);
  if (prepare) await prepare(page);
  await page.waitForTimeout(500);
  await audit(page, name, errors);
  await page.screenshot({ path: path.join(outputDir, name), fullPage: false });
  await context.close();
}

await capture("01-menu-zh.png", "/zh", async (page) => {
  await page.getByRole("button", { name: "产品" }).click();
  await page.getByRole("menuitem", { name: "网站模板" }).hover();
  await page.getByRole("menu", { name: "网站模板" }).waitFor();
});
await capture("02-product-detail-metric-en.png", "/en/products/metric-dashboard");
await capture("03-product-detail-metric-zh.png", "/zh/products/metric-dashboard");
await capture("04-product-detail-ai-en.png", "/en/products/ai-startup-kit");
await capture("05-preview-lab-en.png", "/en/preview-lab", async (page) => {
  await page.getByRole("button", { name: "Metric Dashboard" }).click();
});
await capture("06-spatial-overview.png", "/en/spatial-showcase", async (page) => {
  await page.locator("canvas").waitFor();
  await alignStage(page);
});
await capture("07-spatial-metric-focus.png", "/en/spatial-showcase", async (page) => {
  await page.locator("canvas").waitFor();
  await page.getByRole("button", { name: /Metric Dashboard/ }).click();
  await page.getByRole("region", { name: "Product spatial showcase" }).waitFor({ state: "visible" });
  await page.getByRole("region", { name: "Product spatial showcase" }).evaluate(async (element) => {
    await new Promise((resolve) => window.setTimeout(resolve, 850));
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 70);
  });
});
await capture("08-spatial-admin-focus.png", "/en/spatial-showcase", async (page) => {
  await page.locator("canvas").waitFor();
  await page.getByRole("button", { name: /Admin Workspace/ }).click();
  await page.getByRole("region", { name: "Product spatial showcase" }).evaluate(async (element) => {
    await new Promise((resolve) => window.setTimeout(resolve, 850));
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 70);
  });
});

async function recordUiVideo() {
  const context = await browser.newContext({ deviceScaleFactor: 1, recordVideo: { dir: temporaryVideoDir, size: desktop }, viewport: desktop });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  const video = page.video();

  await visit(page, "/en"); await page.waitForTimeout(2200);
  await page.getByRole("button", { name: "Products" }).click(); await page.waitForTimeout(2500);
  await visit(page, "/zh"); await page.getByRole("button", { name: "产品" }).click(); await page.getByRole("menuitem", { name: "UI 套件" }).hover(); await page.waitForTimeout(3000);
  await visit(page, "/en/products/metric-dashboard"); await page.waitForTimeout(3500);
  await visit(page, "/en/products/ai-startup-kit"); await page.waitForTimeout(3500);
  await visit(page, "/en/preview-lab"); await page.getByRole("button", { name: "Metric Dashboard" }).click(); await page.waitForTimeout(3500);
  await audit(page, "UI desktop video", errors);
  await context.close();
  await video.saveAs(path.join(temporaryVideoDir, "p1-final-ui-desktop.webm"));
}

async function recordSpatialVideo() {
  const context = await browser.newContext({ deviceScaleFactor: 1, recordVideo: { dir: temporaryVideoDir, size: desktop }, viewport: desktop });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  const video = page.video();

  await visit(page, "/en/spatial-showcase");
  const canvas = page.locator("canvas");
  await canvas.waitFor();
  await alignStage(page); await page.waitForTimeout(2800);
  const box = await canvas.boundingBox();
  if (!box) throw new Error("空间画布不存在");
  await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.3); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.52, box.y + box.height * 0.3, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(2800);
  await page.getByRole("button", { name: /SaaS Launch Kit/ }).click(); await page.waitForTimeout(4000);
  await page.getByRole("button", { name: /Metric Dashboard/ }).click(); await page.waitForTimeout(4000);
  await page.getByRole("button", { name: /Admin Workspace/ }).click(); await page.waitForTimeout(2600);
  await page.keyboard.press("Escape"); await page.waitForTimeout(3000);
  await page.mouse.move(box.x + box.width * 0.32, box.y + box.height * 0.32); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.48, box.y + box.height * 0.32, { steps: 10 }); await page.mouse.up(); await page.waitForTimeout(2400);
  await page.getByRole("button", { name: /Fintech Launch/ }).click(); await page.waitForTimeout(6500);
  await audit(page, "Spatial desktop video", errors);
  await context.close();
  await video.saveAs(path.join(temporaryVideoDir, "p1-final-spatial-desktop.webm"));
}

await recordUiVideo();
await recordSpatialVideo();
await browser.close();
