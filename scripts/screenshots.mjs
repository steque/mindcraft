#!/usr/bin/env node
/**
 * 用真实 Chrome/Edge（Playwright）访问 vite preview 构建产物，生成交付截图到 screenshots/。
 * 运行：npm run build && npm run screenshots
 */
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { existsSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
if (!existsSync(resolve(root, 'dist/index.html'))) {
  console.error('未找到 dist/index.html，请先运行 npm run build');
  process.exit(1);
}

const browserCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);
const executablePath = browserCandidates.find((p) => existsSync(p));
if (!executablePath) {
  console.error('未找到可用的 Chrome 或 Edge（可通过 CHROME_PATH 环境变量指定）。');
  process.exit(1);
}

const PORT = Number(process.env.MC_SCREENSHOT_PORT || 4181);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/mindcraft/`;
const outDir = resolve(root, 'screenshots');

const server = await preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: PORT, strictPort: true } });
const browser = await chromium.launch({ executablePath, headless: true });
let count = 0;

async function settle(page) {
  await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 15000 });
  await page
    .evaluate(() => Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]))
    .catch(() => {});
  await page.evaluate(async () => {
    const step = Math.max(320, Math.floor(window.innerHeight * 0.8));
    const height = document.documentElement.scrollHeight;
    for (let y = 0; y < height; y += step) {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 110));
    }
    const pending = [...document.images].filter((img) => !img.complete);
    await Promise.race([
      Promise.all(
        pending.map(
          (img) =>
            new Promise((r) => {
              img.addEventListener('load', r, { once: true });
              img.addEventListener('error', r, { once: true });
            })
        )
      ),
      new Promise((r) => setTimeout(r, 3500))
    ]);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(450);
}

async function shot(page, name, { fullPage = false } = {}) {
  const file = resolve(outDir, name);
  await page.screenshot({ path: file, fullPage, animations: 'disabled', timeout: 30000 });
  const { size } = await stat(file);
  count += 1;
  console.log(`  ✓ ${name}（${Math.round(size / 1024)} KB${fullPage ? '，整页' : ''}）`);
}

async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: 'load' });
  await settle(page);
}

try {
  await mkdir(outDir, { recursive: true });
  console.log('\n【桌面端 1440×900】');

  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await desktop.newPage();

  await open(page, '');
  await shot(page, '01-home-light.png');
  await shot(page, '02-home-full-light.png', { fullPage: true });

  await page.locator('#site-header .theme-btn').click();
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'dark');
  await settle(page);
  await shot(page, '03-home-dark.png');
  await page.locator('#site-header .theme-btn').click();
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light');

  await open(page, 'categories/mental-models/');
  await shot(page, '04-category-mental-models.png');

  await open(page, 'articles/what-is-cognition/');
  await shot(page, '05-article-what-is-cognition.png');
  await shot(page, '06-article-full.png', { fullPage: true });

  await open(page, 'tools/');
  await shot(page, '07-tools-overview.png');
  await page.locator('#model-selector').scrollIntoViewIfNeeded();
  await page.waitForTimeout(320);
  await shot(page, '08-tool-model-selector.png');
  await page.locator('#bias-quiz').scrollIntoViewIfNeeded();
  await page.waitForTimeout(320);
  await shot(page, '09-tool-bias-quiz.png');

  await open(page, 'books/');
  await shot(page, '10-books.png');

  await open(page, 'about/');
  await shot(page, '11-about.png');

  await open(page, 'articles/');
  await shot(page, '12-archive.png');

  await open(page, 'search/?q=' + encodeURIComponent('认知偏差'));
  await shot(page, '13-search.png');

  await page.goto(BASE + 'does-not-exist/', { waitUntil: 'load' });
  await settle(page);
  await shot(page, '14-not-found.png');

  await desktop.close();

  console.log('\n【移动端 390×844】');
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const mp = await mobile.newPage();

  await open(mp, '');
  await shot(mp, '15-mobile-home.png');

  await mp.locator('[data-action="toggle-menu"]').click();
  await mp.waitForSelector('#mobile-drawer:not([hidden])');
  await mp.waitForTimeout(320);
  await shot(mp, '16-mobile-menu.png');

  await open(mp, 'articles/what-is-cognition/');
  await shot(mp, '17-mobile-article.png');

  await open(mp, 'tools/');
  await shot(mp, '18-mobile-tools.png');

  await mobile.close();

  console.log(`\n共生成 ${count} 张截图，保存于 screenshots/`);
} finally {
  await browser.close().catch(() => {});
  await new Promise((r) => server.httpServer.close(r));
  setTimeout(() => process.exit(process.exitCode || 0), 800).unref();
}
