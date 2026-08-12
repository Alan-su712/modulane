// Modulane P3A capture script
// Modes:
//   baseline     -> Task 0 P2E visual baseline (Home EN desktop, Home ZH desktop, Home EN mobile, Mega Menu desktop)
//   checkpoint-a -> Checkpoint A screenshot matrix (Desktop Header L/D, Mega Menu L/D, Mobile Menu L/D, ZH states)
//
// Output directory resolution (portable, never hard-coded):
//   1. P3A_SCREENSHOT_DIR environment variable
//   2. Repository-outside sibling directory derived from this script's location
//      (e.g. <repo-parent>/modulane-p3a-screenshots)
//
// Base URL:
//   P3A_BASE_URL environment variable, otherwise http://127.0.0.1:3000

import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const defaultOutput = path.resolve(repoRoot, "..", "modulane-p3a-screenshots");
const outputDir = process.env.P3A_SCREENSHOT_DIR || defaultOutput;
const baseURL = process.env.P3A_BASE_URL || "http://127.0.0.1:3000";

const mode = process.argv[2] ?? "baseline";

async function currentCommit() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: repoRoot, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

const metadata = {
  mode,
  capturedAt: new Date().toISOString(),
  baseURL,
  outputDir,
  commit: await currentCommit(),
  shots: [],
};

async function audit(page, name, errors) {
  const result = await page.evaluate(() => ({
    brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).length,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
    loading: document.querySelectorAll("[aria-busy='true'], [data-loading='true']").length,
    scrollY: window.scrollY,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  const entry = { errors: [...errors], ...result };
  metadata.shots.push({ name, ...entry });
  if (errors.length || result.brokenImages || result.horizontalOverflow || result.loading) {
    throw new Error(`${name} 验收失败：${JSON.stringify(entry)}`);
  }
  return result;
}

async function ready(page) {
  await page.waitForLoadState("domcontentloaded");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function visit(page, route, theme = null) {
  if (theme) {
    await page.addInitScript((value) => {
      try {
        localStorage.setItem("modulane-theme-v1", value);
      } catch { /* ignore */ }
    }, theme);
  }
  await page.goto(`${baseURL}${route}`);
  await ready(page);
  if (theme) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value === "dark" ? "dark" : "light";
    }, theme);
  }
}

async function capture(name, { route, viewport, locale, theme = null, prepare = null, fullPage = false }) {
  const context = await browser.newContext({ deviceScaleFactor: 1, viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await visit(page, route, theme);
  if (prepare) await prepare(page);
  await page.waitForTimeout(500);
  const result = await audit(page, name, errors);
  metadata.shots[metadata.shots.length - 1] = {
    name,
    url: `${baseURL}${route}`,
    viewport: `${viewport.width}x${viewport.height}`,
    locale,
    theme: theme ?? "light",
    scrollPosition: result.scrollY,
    consoleErrors: errors.length,
    horizontalOverflow: result.horizontalOverflow,
    commit: await currentCommit(),
    capturedAt: new Date().toISOString(),
  };
  await page.screenshot({ path: path.join(outputDir, name), fullPage });
  await context.close();
}

const browser = await chromium.launch({ headless: true });
await mkdir(outputDir, { recursive: true });

if (mode === "baseline") {
  // Task 0 — P2E baseline, current default theme (Light)
  await capture("p2e-home-en-desktop.png", { route: "/en", viewport: { width: 1440, height: 900 }, locale: "en" });
  await capture("p2e-home-zh-desktop.png", { route: "/zh", viewport: { width: 1440, height: 900 }, locale: "zh" });
  await capture("p2e-home-en-mobile.png", { route: "/en", viewport: { width: 390, height: 844 }, locale: "en" });
  await capture("p2e-mega-menu-desktop.png", { route: "/en", viewport: { width: 1440, height: 900 }, locale: "en", prepare: async (page) => {
    await page.getByRole("button", { name: "Products" }).click();
    await page.getByRole("menu", { exact: true, name: "Products" }).waitFor();
  } });
} else if (mode === "checkpoint-a") {
  const desktop = { width: 1440, height: 900 };
  const mobile = { width: 390, height: 844 };

  // 01 Desktop Header — EN Light
  await capture("cp-a-01-header-en-light.png", { route: "/en", viewport: desktop, locale: "en", theme: "light" });
  // 02 Desktop Header — EN Dark
  await capture("cp-a-02-header-en-dark.png", { route: "/en", viewport: desktop, locale: "en", theme: "dark" });
  // 03 Desktop Header — ZH Light
  await capture("cp-a-03-header-zh-light.png", { route: "/zh", viewport: desktop, locale: "zh", theme: "light" });
  // 04 Mega Menu — EN Light
  await capture("cp-a-04-mega-menu-en-light.png", { route: "/en", viewport: desktop, locale: "en", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "Products" }).click();
    await page.getByRole("menu", { exact: true, name: "Products" }).waitFor();
  } });
  // 05 Mega Menu — EN Dark
  await capture("cp-a-05-mega-menu-en-dark.png", { route: "/en", viewport: desktop, locale: "en", theme: "dark", prepare: async (page) => {
    await page.getByRole("button", { name: "Products" }).click();
    await page.getByRole("menu", { exact: true, name: "Products" }).waitFor();
  } });
  // 06 Mega Menu — ZH key state
  await capture("cp-a-06-mega-menu-zh-light.png", { route: "/zh", viewport: desktop, locale: "zh", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "产品" }).click();
    await page.getByRole("menu", { exact: true, name: "产品" }).waitFor();
  } });
  // 07 Mobile Menu — EN Light
  await capture("cp-a-07-mobile-menu-en-light.png", { route: "/en", viewport: mobile, locale: "en", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Mobile navigation" }).waitFor();
  } });
  // 08 Mobile Menu — EN Dark
  await capture("cp-a-08-mobile-menu-en-dark.png", { route: "/en", viewport: mobile, locale: "en", theme: "dark", prepare: async (page) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Mobile navigation" }).waitFor();
  } });
  // 09 Mobile Menu — ZH Light
  await capture("cp-a-09-mobile-menu-zh-light.png", { route: "/zh", viewport: mobile, locale: "zh", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "打开菜单" }).click();
    await page.getByRole("dialog", { name: "移动导航" }).waitFor();
  } });
} else if (mode === "reset") {
  // P3A VISUAL RESET — instruction §29 screenshot matrix
  const desktop = { width: 1440, height: 900 };
  const mobile = { width: 390, height: 844 };

  // Home viewport states
  await capture("reset-home-en-light.png", { route: "/en", viewport: desktop, locale: "en", theme: "light" });
  await capture("reset-home-en-dark.png", { route: "/en", viewport: desktop, locale: "en", theme: "dark" });
  await capture("reset-home-zh-light.png", { route: "/zh", viewport: desktop, locale: "zh", theme: "light" });
  await capture("reset-home-zh-dark.png", { route: "/zh", viewport: desktop, locale: "zh", theme: "dark" });
  await capture("reset-home-en-mobile.png", { route: "/en", viewport: mobile, locale: "en", theme: "light" });
  await capture("reset-home-en-mobile-dark.png", { route: "/en", viewport: mobile, locale: "en", theme: "dark" });
  await capture("reset-home-zh-mobile.png", { route: "/zh", viewport: mobile, locale: "zh", theme: "light" });
  // Mega Menu
  await capture("reset-menu-en-light.png", { route: "/en", viewport: desktop, locale: "en", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "Products" }).click();
    await page.getByRole("menu", { exact: true, name: "Products" }).waitFor();
  } });
  await capture("reset-menu-en-dark.png", { route: "/en", viewport: desktop, locale: "en", theme: "dark", prepare: async (page) => {
    await page.getByRole("button", { name: "Products" }).click();
    await page.getByRole("menu", { exact: true, name: "Products" }).waitFor();
  } });
  await capture("reset-menu-zh-light.png", { route: "/zh", viewport: desktop, locale: "zh", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "产品" }).click();
    await page.getByRole("menu", { exact: true, name: "产品" }).waitFor();
  } });
  // Mobile Navigation
  await capture("reset-sheet-en-light.png", { route: "/en", viewport: mobile, locale: "en", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Mobile navigation" }).waitFor();
  } });
  await capture("reset-sheet-en-dark.png", { route: "/en", viewport: mobile, locale: "en", theme: "dark", prepare: async (page) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Mobile navigation" }).waitFor();
  } });
  await capture("reset-sheet-zh-light.png", { route: "/zh", viewport: mobile, locale: "zh", theme: "light", prepare: async (page) => {
    await page.getByRole("button", { name: "打开菜单" }).click();
    await page.getByRole("dialog", { name: "移动导航" }).waitFor();
  } });
  // Full-page narrative
  await capture("reset-full-en-light.png", { route: "/en", viewport: desktop, locale: "en", theme: "light", fullPage: true });
  await capture("reset-full-en-dark.png", { route: "/en", viewport: desktop, locale: "en", theme: "dark", fullPage: true });
  await capture("reset-full-zh-light.png", { route: "/zh", viewport: desktop, locale: "zh", theme: "light", fullPage: true });
} else {
  throw new Error(`未知模式：${mode}`);
}

await browser.close();
await writeFile(path.join(outputDir, `metadata-${mode}.json`), JSON.stringify(metadata, null, 2), "utf8");
console.log(`capture-p3a ${mode} 完成：${outputDir}`);
