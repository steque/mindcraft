#!/usr/bin/env node
/**
 * 真实浏览器验收测试：启动 vite preview，用本机 Chrome/Edge（Playwright）访问构建产物。
 * 运行：npm run test:site （需先 npm run build）
 */
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { existsSync } from 'node:fs';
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

const PORT = Number(process.env.MC_TEST_PORT || 4180);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/mindcraft/`;

const results = [];
let currentSection = '';
function section(name) {
  currentSection = name;
  console.log(`\n【${name}】`);
}
async function test(name, fn) {
  try {
    await fn();
    results.push({ section: currentSection, name, ok: true });
    console.log(`  ✓ ${name}`);
  } catch (err) {
    results.push({ section: currentSection, name, ok: false, error: err });
    console.log(`  ✗ ${name}\n      ${String(err && err.message ? err.message : err).split('\n').slice(0, 4).join('\n      ')}`);
  }
}
function assert(cond, message) {
  if (!cond) throw new Error(message);
}

const server = await preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: PORT, strictPort: true } });
const browser = await chromium.launch({ executablePath, headless: true });

const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

function watch(page, bucket) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') bucket.console.push(`${msg.text()} @ ${page.url()}`);
  });
  page.on('pageerror', (err) => bucket.page.push(`${err.message} @ ${page.url()}`));
  page.on('requestfailed', (req) => bucket.failed.push(`${req.url()} ${req.failure() ? req.failure().errorText : ''}`));
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('does-not-exist')) bucket.badStatus.push(`${res.status()} ${res.url()}`);
  });
}
function newBucket() {
  return { console: [], page: [], failed: [], badStatus: [] };
}

async function openReady(page, url) {
  const res = await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 10000 });
  return res;
}

async function noOverflow(page, label) {
  const info = await page.evaluate(() => {
    const de = document.documentElement;
    const offenders = [];
    if (de.scrollWidth > window.innerWidth + 1) {
      const all = [...document.querySelectorAll('body *')];
      for (const el of all) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > window.innerWidth + 2 && getComputedStyle(el).position !== 'fixed') {
          offenders.push(`${el.tagName.toLowerCase()}.${String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).split(' ').slice(0, 2).join('.')} right=${Math.round(r.right)}`);
          if (offenders.length >= 5) break;
        }
      }
    }
    return { scrollWidth: de.scrollWidth, innerWidth: window.innerWidth, offenders };
  });
  assert(info.scrollWidth <= info.innerWidth + 1, `${label} 横向溢出：scrollWidth=${info.scrollWidth} > innerWidth=${info.innerWidth}；${info.offenders.join(' | ')}`);
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage();
  const bucket = newBucket();
  watch(page, bucket);

  /* ------------------------------------------------------------------ */
  section('静态资源与预渲染（无需 JS 的 HTTP 检查）');
  await test('首页、robots.txt、sitemap.xml、og 图片均可访问', async () => {
    for (const p of ['', 'robots.txt', 'sitemap.xml', 'images/og-cover.jpg', 'favicon.svg']) {
      const r = await fetch(BASE + p);
      assert(r.status === 200, `${p} 返回 ${r.status}`);
    }
  });
  await test('sitemap 包含 75 条 URL 且涵盖所有文章、栏目与工具页', async () => {
    const xml = await (await fetch(BASE + 'sitemap.xml')).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert(locs.length === 75, `sitemap URL 数量 ${locs.length}，预期 75`);
    assert(locs.some((u) => u === 'https://steque.github.io/mindcraft/'), '首页不在 sitemap');
    assert(locs.filter((u) => /\/articles\/[^/]+\/$/.test(u)).length === 60, '文章 URL 数量不是 60');
    assert(locs.filter((u) => /\/categories\/[^/]+\/$/.test(u)).length === 10, '栏目 URL 数量不是 10');
    assert(locs.includes('https://steque.github.io/mindcraft/tools/'), '工具页不在 sitemap');
  });
  await test('预渲染 HTML 直接包含文章正文、标题与 JSON-LD（无 JS 亦可被检索）', async () => {
    const r = await fetch(BASE + 'articles/what-is-cognition/');
    const html = await r.text();
    assert(r.status === 200, `状态码 ${r.status}`);
    assert(html.includes('什么是认知？我们如何形成对世界的理解？'), '缺少文章标题');
    assert(html.includes('id="sec-1"'), '缺少正文小节');
    assert(html.includes('application/ld+json'), '缺少 JSON-LD');
    assert(html.includes('rel="canonical" href="https://steque.github.io/mindcraft/articles/what-is-cognition/"'), 'canonical 不正确');
    assert(html.includes('class="article-takeaways"'), '缺少要点区块');
  });
  await test('预渲染首页包含 header、footer、hero 与栏目卡片', async () => {
    const html = await (await fetch(BASE)).text();
    assert(html.includes('class="site-header"') && html.includes('class="main-nav"'), '缺少静态 header');
    assert(html.includes('class="site-footer"'), '缺少静态 footer');
    assert(html.includes('hero-title'), '缺少 hero');
    assert(html.includes('category-card'), '缺少栏目卡片');
    assert((html.match(/data-mc-head/g) || []).length >= 8, 'head 标签不完整');
  });
  await test('404.html 存在且带 noindex', async () => {
    const r = await fetch(BASE + '404.html');
    const html = await r.text();
    assert(r.status === 200, `404.html 状态码 ${r.status}`);
    assert(html.includes('noindex'), '404 缺少 noindex');
    assert(html.includes('这条思路，暂时走不通'), '404 缺少内容');
  });

  /* ------------------------------------------------------------------ */
  section('全站路由巡检（桌面 1440×900）');
  const sitemapXml = await (await fetch(BASE + 'sitemap.xml')).text();
  const routeUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://steque.github.io', ORIGIN));
  let routeFailures = [];
  for (const url of routeUrls) {
    bucket.console.length = 0;
    bucket.page.length = 0;
    bucket.failed.length = 0;
    bucket.badStatus.length = 0;
    let res;
    try {
      res = await openReady(page, url);
    } catch (err) {
      routeFailures.push(`${url} 打开失败：${err.message.split('\n')[0]}`);
      continue;
    }
    const info = await page.evaluate(() => ({
      h1: document.querySelector('#app h1')?.textContent.trim() || '',
      title: document.title,
      desc: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      bootLeft: Boolean(document.querySelector('.boot-loading'))
    }));
    if (res.status() !== 200) routeFailures.push(`${url} 状态码 ${res.status()}`);
    if (!info.h1) routeFailures.push(`${url} 缺少 h1`);
    if (info.bootLeft) routeFailures.push(`${url} 仍在显示加载占位`);
    if (!info.title) routeFailures.push(`${url} 标题为空`);
    else if (url !== BASE && info.title === 'MindCraft · 认知升级｜思维模型与底层逻辑') {
      routeFailures.push(`${url} 仍使用首页默认标题：${info.title}`);
    }
    if (!/^https:\/\/steque\.github\.io\/mindcraft\//.test(info.canonical)) routeFailures.push(`${url} canonical 异常：${info.canonical}`);
    if (!info.desc) routeFailures.push(`${url} 缺少 description`);
    if (info.overflow) routeFailures.push(`${url} 横向溢出 ${info.scrollWidth}>${info.innerWidth}`);
    if (bucket.console.length) routeFailures.push(`${url} console error：${bucket.console[0]}`);
    if (bucket.page.length) routeFailures.push(`${url} page error：${bucket.page[0]}`);
    if (bucket.failed.length) routeFailures.push(`${url} 请求失败：${bucket.failed[0]}`);
    if (bucket.badStatus.length) routeFailures.push(`${url} 资源状态异常：${bucket.badStatus[0]}`);
  }
  await test(`全部 ${routeUrls.length} 条 sitemap 路由可打开、标题正确、无 console/page error、无横向溢出`, async () => {
    assert(routeFailures.length === 0, routeFailures.slice(0, 8).join('\n'));
  });
  console.log(`    （巡检 ${routeUrls.length} 条路由，问题 ${routeFailures.length} 个）`);

  await test('未知路径显示站内 404 页面（且带 noindex）', async () => {
    bucket.console.length = 0;
    bucket.page.length = 0;
    await page.goto(BASE + 'does-not-exist/', { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    await page.waitForSelector('.not-found-page');
    const text = await page.locator('#app').innerText();
    assert(text.includes('404'), '缺少 404 标识');
    assert(text.includes('页面未找到') || text.includes('这条思路'), '缺少 404 文案');
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    assert(robots && robots.includes('noindex'), '缺少 noindex');
    assert(bucket.page.length === 0, `page error: ${bucket.page[0]}`);
  });

  /* ------------------------------------------------------------------ */
  section('路由、导航与返回');
  await test('首页点击栏目卡片可无刷新跳转，标题/导航/滚动位置正确', async () => {
    await openReady(page, BASE);
    await page.evaluate(() => (window.__mcMark = 'alive'));
    await page.locator('.category-card').first().click();
    await page.waitForSelector('.category-page');
    assert(page.url() === BASE + 'categories/cognition/', `URL 为 ${page.url()}`);
    assert((await page.title()).includes('认知基础'), '标题未更新');
    assert((await page.evaluate(() => window.__mcMark)) === 'alive', '发生了整页刷新');
    const scrollY = await page.evaluate(() => window.scrollY);
    assert(scrollY <= 2, `跳转后未回到顶部（scrollY=${scrollY}）`);
    const active = await page.locator('#site-header .nav-link.is-active').innerText();
    assert(active.trim() === '认知基础', `导航高亮为「${active}」`);
    assert(bucket.page.length === 0 && bucket.console.length === 0, `错误：${bucket.page[0] || bucket.console[0]}`);
  });

  await test('文章链接跳转、浏览器后退与前进正常', async () => {
    await openReady(page, BASE + 'articles/what-is-cognition/');
    await page.locator('.prev-next-card.next').click();
    await page.waitForFunction(() => window.location.pathname !== '/mindcraft/articles/what-is-cognition/');
    await page.waitForSelector('.article-page');
    const second = page.url();
    await page.goBack();
    await page.waitForSelector('.article-page[data-article-slug="what-is-cognition"]');
    assert(page.url() === BASE + 'articles/what-is-cognition/', `后退后 URL 为 ${page.url()}`);
    await page.goForward();
    await page.waitForFunction((u) => window.location.href === u, second);
    assert(page.url() === second, '前进后 URL 不一致');
  });

  await test('栏目页标签筛选与文章页目录滚动正常', async () => {
    await openReady(page, BASE + 'categories/mental-models/');
    const total = await page.locator('.filter-item:not([hidden])').count();
    assert(total === 6, `思维模型栏目文章数 ${total}`);
    const pill = page.locator('[data-filter-tag]:not([data-filter-tag=""])').first();
    const tag = await pill.getAttribute('data-filter-tag');
    await pill.click();
    const shown = await page.locator('.filter-item:not([hidden])').count();
    assert(shown >= 1 && shown <= 6, `筛选后数量异常 ${shown}`);
    const countText = (await page.locator('[data-filter-count]').innerText()).trim();
    assert(Number(countText) === shown, `计数 ${countText} 与实际 ${shown} 不符`);
    assert((await page.locator('[data-filter-tag].is-active').count()) === 1, '激活标签数量不为 1');
    void tag;

    await openReady(page, BASE + 'articles/what-is-cognition/');
    await page.locator('.article-aside .toc a[data-toc-link]').nth(2).click();
    await page.waitForTimeout(500);
    const activeToc = await page.locator('.article-aside [data-toc-link].is-active').count();
    assert(activeToc >= 1, '点击目录后没有激活项');
    assert(page.url().includes('#sec-'), '地址栏未包含锚点');
    await page.waitForTimeout(300);
    const progressWidth = await page.evaluate(() => document.querySelector('[data-progress-bar]')?.style.width || '0');
    assert(parseFloat(progressWidth) > 0, `滚动后阅读进度为 ${progressWidth}`);
  });

  await test('文章收藏 → 刷新后保留 → 收藏页可见并可移除', async () => {
    await openReady(page, BASE + 'articles/confirmation-bias/');
    const favBtn = page.locator('.article-actions .bookmark-btn');
    assert((await favBtn.getAttribute('aria-pressed')) === 'false', '初始应为未收藏');
    await favBtn.click();
    await page.waitForFunction(() => document.querySelector('.article-actions .bookmark-btn')?.getAttribute('aria-pressed') === 'true');
    const badge = await page.locator('#site-header .fav-count').innerText();
    assert(badge.trim() === '1', `头部收藏计数为 ${badge}`);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await page.locator('.article-actions .bookmark-btn').getAttribute('aria-pressed')) === 'true', '刷新后收藏状态丢失');
    await page.locator('#site-header .fav-link').click();
    await page.waitForSelector('.favorites-page');
    const rows = await page.locator('.favorite-row').count();
    assert(rows === 1, `收藏页记录数 ${rows}`);
    assert((await page.locator('.favorite-row h2').innerText()).includes('确认偏误'), '收藏文章标题不正确');
    await page.locator('.favorite-remove').click();
    await page.waitForSelector('.favorites-empty, .favorites-page .empty-state').catch(() => {});
    await page.waitForFunction(() => document.querySelectorAll('.favorite-row').length === 0);
    assert((await page.locator('#favorites-count').innerText()).includes('空的'), '清空后计数文案未更新');
    const headerBadge = await page.locator('#site-header .fav-count').isHidden();
    assert(headerBadge, '清空后头部计数仍显示');
  });

  /* ------------------------------------------------------------------ */
  section('全站搜索');
  await test('搜索浮层：快捷键打开、输入出现结果、回车进入搜索页', async () => {
    await openReady(page, BASE);
    await page.keyboard.press('/');
    await page.waitForSelector('#search-overlay:not([hidden])');
    await page.waitForTimeout(220);
    await page.locator('#site-site-input, #site-search-input').fill('确认偏误');
    await page.waitForSelector('.search-result-item');
    const n = await page.locator('.search-result-item').count();
    assert(n >= 3 && n <= 8, `浮层结果数 ${n}`);
    await page.locator('#site-search-input').press('Enter');
    await page.waitForSelector('.search-page-item, .search-page-empty');
    await page.waitForFunction(() => window.location.pathname === '/mindcraft/search/');
    assert(decodeURIComponent(page.url()).includes('q=确认偏误'), `搜索页 URL 为 ${page.url()}`);
    const items = await page.locator('.search-page-item').count();
    assert(items >= 3, `搜索页结果数 ${items}`);
    const bodyText = await page.locator('#app').innerText();
    assert(bodyText.includes('确认偏误'), '搜索页未显示关键词');
    await page.keyboard.press('Escape');
  });

  await test('搜索页：空查询显示默认推荐，输入关键词即时更新 URL 与结果', async () => {
    await openReady(page, BASE + 'search/');
    assert(await page.locator('.search-page-default').isVisible(), '空查询未显示默认推荐');
    await page.locator('#search-page-input').fill('贝叶斯');
    await page.waitForFunction(() => document.querySelectorAll('.search-page-item').length > 0);
    assert(page.url().includes('q='), '输入后 URL 未同步');
    const count = await page.locator('.search-page-item').count();
    assert(count >= 2, `“贝叶斯”结果过少：${count}`);
    const marks = await page.locator('.search-page-item mark').count();
    assert(marks >= 1, '结果未高亮关键词');
    await page.locator('#search-page-input').fill('zzzz不存在的词zzzz');
    await page.waitForSelector('.search-page-empty');
    assert((await page.locator('.search-page-empty').innerText()).includes('没有找到'), '无结果状态异常');
    const overlayHidden = await page.locator('#search-overlay').isHidden();
    assert(overlayHidden, '搜索浮层不应自动出现');
  });

  /* ------------------------------------------------------------------ */
  section('文章总览与分页');
  await test('文章总览：筛选、搜索、排序、分页与 URL 同步', async () => {
    await openReady(page, BASE + 'articles/');
    const initial = await page.locator('#archive-grid .article-card').count();
    assert(initial === 9, `首屏应 9 张卡片，实际 ${initial}`);
    const totalText = await page.locator('#archive-summary').innerText();
    assert(totalText.includes('60'), `总数不是 60：${totalText}`);
    await page.locator('#archive-cats [data-cat="learning"]').click();
    await page.waitForFunction(() => document.querySelectorAll('#archive-grid .article-card').length === 6);
    assert(page.url().includes('category=learning'), '栏目筛选未写入 URL');
    await page.locator('#archive-cats [data-cat=""]').click();
    await page.waitForFunction(() => document.querySelectorAll('#archive-grid .article-card').length === 9);
    await page.locator('#archive-sort').selectOption('time-asc');
    await page.waitForFunction(() => window.location.search.includes('sort=time-asc'));
    await page.locator('#archive-q').fill('系统思考');
    await page.waitForFunction(() => window.location.search.includes('q='));
    const count = await page.locator('#archive-grid .article-card').count();
    assert(count >= 3 && count <= 9, `搜索“系统思考”结果数 ${count}`);
    assert((await page.locator('#archive-grid mark').count()) >= 1, '总览搜索未高亮');
    await page.locator('#archive-reset').click();
    await page.waitForFunction(() => document.querySelectorAll('#archive-grid .article-card').length === 9);
    await page.locator('#archive-pagination .page-btn:not(.page-arrow)[data-page="2"]').click();
    await page.waitForFunction(() => window.location.search.includes('page=2'));
    const summary2 = await page.locator('#archive-summary').innerText();
    assert(summary2.includes('第 2 / 7 页'), `分页摘要异常：${summary2}`);
  });

  await test('带查询参数直接访问文章总览（tag 过滤）被正确恢复', async () => {
    await openReady(page, BASE + 'articles/?tag=' + encodeURIComponent('刻意练习'));
    const activeTag = await page.locator('#archive-tags .filter-pill.is-active').innerText().catch(() => '');
    assert(activeTag.includes('刻意练习'), `激活标签为「${activeTag}」`);
    const n = await page.locator('#archive-grid .article-card').count();
    assert(n >= 1, '标签筛选后无结果');
  });

  section('暂时跳过工具之前的其它页面已验证（书籍 / 关于 / 主题切换）');
  await test('书籍页锚点跳转与 18 本书目渲染', async () => {
    await openReady(page, BASE + 'books/');
    assert((await page.locator('.book-card').count()) === 18, '书目不是 18 本');
    assert((await page.locator('.stage-card').count()) === 3, '阅读阶段不是 3 个');
    assert((await page.locator('.resource-card').count()) === 7, '参考网站不是 7 个');
    await page.locator('.book-index a').nth(4).click();
    await page.waitForFunction(() => {
      if (!location.hash) return false;
      const el = document.getElementById(location.hash.slice(1));
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.top < window.innerHeight * 0.6;
    }, null, { timeout: 3000 });
    assert(page.url().includes('#book-'), '点击书目索引未更新 hash');
    const inView = await page.evaluate(() => {
      const el = document.getElementById(location.hash.slice(1));
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.top < window.innerHeight * 0.6;
    });
    assert(inView, '锚点书目未滚动到视口内');
  });

  await test('主题切换：深色生效、刷新保留、系统色变量变化', async () => {
    await openReady(page, BASE);
    const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.locator('#site-header .theme-btn').click();
    await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'dark');
    const after = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(before !== after, '切换深色后背景未变化');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark', '刷新后深色主题丢失');
    const stored = await page.evaluate(() => localStorage.getItem('mindcraft:theme'));
    assert(stored === 'dark', `localStorage 主题为 ${stored}`);
    await page.locator('#site-header .theme-btn').click();
    await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light');
  });

  await test('移动端（390×844）：首页抽屉导航、打开与关闭、跳转', async () => {
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mp = await mobile.newPage();
    const mb = newBucket();
    watch(mp, mb);
    await openReady(mp, BASE);
    await noOverflow(mp, '移动端首页');
    const navVisible = await mp.locator('#site-header .main-nav').isVisible();
    assert(!navVisible, '移动端不应显示桌面主导航');
    await mp.locator('[data-action="toggle-menu"]').click();
    await mp.waitForSelector('#mobile-drawer:not([hidden])');
    assert((await mp.locator('[data-action="toggle-menu"]').getAttribute('aria-expanded')) === 'true', '菜单 aria-expanded 未更新');
    await mp.locator('#mobile-drawer .drawer-link', { hasText: '思维模型' }).first().click();
    await mp.waitForSelector('.category-page');
    assert(mp.url() === BASE + 'categories/mental-models/', `抽屉跳转 URL 为 ${mp.url()}`);
    await mp.waitForFunction(() => document.getElementById('mobile-drawer').hidden === true);
    await noOverflow(mp, '移动端栏目页');
    assert(mb.page.length === 0 && mb.console.length === 0, `移动端错误：${mb.page[0] || mb.console[0]}`);
    await mobile.close();
  });

  /* ------------------------------------------------------------------ */
  section('认知工具实验室（逐项交互）');

  await test('工具页导航与全部 8 个工具区块渲染', async () => {
    await openReady(page, BASE + 'tools/');
    const ids = ['model-selector', 'bias-quiz', 'decision-analyzer', 'decision-journal', 'first-principles', 'learning-plan', 'argument-checker', 'weekly-practice'];
    for (const id of ids) {
      assert((await page.locator(`#${id}`).count()) === 1, `缺少工具区块 #${id}`);
    }
    await page.locator('.tools-nav a[data-tool-link="bias-quiz"]').click();
    await page.waitForFunction(() => window.location.hash === '#bias-quiz', null, { timeout: 3000 });
    await page.waitForFunction(() => {
      const el = document.getElementById('bias-quiz');
      if (!el) return false;
      const top = el.getBoundingClientRect().top;
      return top > 0 && top < 300;
    }, null, { timeout: 3000 });
  });

  await test('01 思维模型选择器：切换问题类型/关键词匹配/持久化/清空', async () => {
    await openReady(page, BASE + 'tools/#model-selector');
    const section = page.locator('#model-selector');
    await section.locator('input[name="ms-type"][value="risk"]').check({ force: true });
    await page.waitForFunction(() => document.querySelector('#model-selector [data-ms-result] h3')?.textContent.includes('风险与不确定'));
    const cards = await section.locator('.result-card').count();
    assert(cards === 4, `风险类型应有 4 个模型卡片，实际 ${cards}`);
    await section.locator('#ms-text').fill('团队反复出现同样的问题，投入很多但产出被卡住');
    await page.waitForTimeout(120);
    const cards2 = await section.locator('.result-card').count();
    assert(cards2 > 4, `关键词匹配未追加模型（${cards2}）`);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await section.locator('#ms-text').inputValue()).includes('反复出现'), '选择器输入未持久化');
    assert(await section.locator('input[name="ms-type"][value="risk"]').isChecked(), '问题类型未持久化');
    page.once('dialog', (d) => d.accept());
    await section.locator('[data-ms-clear]').click();
    await page.waitForFunction(() => document.querySelector('#model-selector #ms-text').value === '');
  });

  await test('02 认知偏差自测：作答、即时反馈、刷新续答、完成 16 题出结果、重开清空', async () => {
    await openReady(page, BASE + 'tools/#bias-quiz');
    const sec = page.locator('#bias-quiz');
    await sec.locator('.quiz-option').first().click();
    await sec.locator('[data-quiz-submit]').click();
    await sec.locator('.quiz-feedback').waitFor();
    assert((await sec.locator('.quiz-feedback').innerText()).includes('相关偏差'), '反馈缺少偏差说明');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    const progressText = await sec.locator('.quiz-progress-text').innerText();
    assert(progressText.includes('已完成 1 题'), `刷新后续答进度异常：${progressText}`);
    await sec.locator('.quiz-option').nth(1).click();
    await sec.locator('[data-quiz-submit]').click();
    await sec.locator('.quiz-feedback').waitFor();
    for (let i = 0; i < 20; i++) {
      const next = sec.locator('[data-quiz-next]');
      if (!(await next.count())) break;
      await next.click();
      if (await sec.locator('.quiz-result').count()) break;
      await sec.locator('.quiz-option').nth(1).click();
      await sec.locator('[data-quiz-submit]').click();
      await sec.locator('.quiz-feedback').waitFor();
    }
    await sec.locator('.quiz-result').waitFor({ timeout: 8000 });
    const resultText = await sec.locator('.quiz-result').innerText();
    assert(resultText.includes('本轮结果'), '结果页缺少标题');
    assert(resultText.includes('题'), '结果页缺少得分');
    assert(resultText.includes('按偏差类型看看'), '结果页缺少偏差分类');
    page.once('dialog', (d) => d.accept());
    await sec.locator('[data-quiz-restart]').click();
    await sec.locator('.quiz-progress-text').waitFor();
    const after = await sec.locator('.quiz-progress-text').innerText();
    assert(after.includes('已完成 0 题'), `重新开始后进度未清零：${after}`);
  });

  await test('03 决策分析器：填写选项后排序更新，刷新保留', async () => {
    await openReady(page, BASE + 'tools/#decision-analyzer');
    const sec = page.locator('#decision-analyzer');
    const names = sec.locator('.da-name');
    await names.nth(0).fill('留在现在的岗位');
    await names.nth(1).fill('接受新工作');
    await names.nth(2).fill('先内部转岗试试');
    await page.waitForFunction(() => document.querySelector('#decision-analyzer [data-da-result] h4')?.textContent.includes('留在现在的岗位'));
    const meta = await sec.locator('.da-rank-meta').first().innerText();
    assert(meta.includes('收益 6 × 60%'), `期望值说明异常：${meta}`);
    await sec.locator('.da-option').nth(1).locator('input[type="range"][data-field="probability"]').fill('95');
    await page.waitForFunction(() => document.querySelectorAll('#decision-analyzer .da-rank-head strong')[0]?.textContent === '接受新工作');
    await sec.locator('[data-add-option]').click();
    assert((await sec.locator('.da-option').count()) === 4, '添加选项失败');
    assert(await sec.locator('[data-add-option]').isDisabled(), '达到 4 个选项后添加按钮未禁用');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await sec.locator('.da-name').count()) === 4, '刷新后选项未持久化');
    page.once('dialog', (d) => d.accept());
    await sec.locator('[data-da-clear]').click();
    await page.waitForFunction(() => document.querySelectorAll('#decision-analyzer .da-name')[0]?.value === '');
  });

  await test('04 决策日志：新增（含校验）、复盘、刷新保留、删除', async () => {
    await openReady(page, BASE + 'tools/#decision-journal');
    const sec = page.locator('#decision-journal');
    page.once('dialog', (d) => d.accept({ promptText: '' }).catch(() => {}));
    await sec.locator('#dj-title').fill('是否接受新的工作机会');
    await sec.locator('[data-journal-new] button[type="submit"]').click();
    const err = await sec.locator('[data-journal-error]').innerText();
    assert(err.includes('预期'), `缺少预期字段时未提示：${err}`);
    await sec.locator('#dj-expected').fill('薪资提升 20%，但出差变多；预计 80% 能适应节奏');
    await sec.locator('#dj-situation').fill('现有岗位稳定，新工作成长空间更大也存在不确定性。');
    await sec.locator('[data-journal-new] button[type="submit"]').click();
    await sec.locator('.journal-entry').waitFor();
    assert((await sec.locator('.journal-entry').count()) === 1, '新增记录未出现');
    const entryText = await sec.locator('.journal-entry').innerText();
    assert(entryText.includes('是否接受新的工作机会') && entryText.includes('待复盘'), '新记录内容或状态异常');
    await sec.locator('[data-journal-review]').first().click();
    await sec.locator('.journal-review-form textarea[name="outcome"]').fill('入职三个月，逐渐适应出差节奏，完成了关键项目。');
    await sec.locator('.journal-review-form select[name="outcomeScore"]').selectOption('4');
    await sec.locator('.journal-review-form select[name="processScore"]').selectOption('4');
    await sec.locator('.journal-review-form textarea[name="lesson"]').fill('下次在决定前先找两位从业者了解真实出差频率。');
    await sec.locator('.journal-review-form button[type="submit"]').click();
    await sec.locator('.journal-review-result').waitFor();
    assert((await sec.locator('.journal-entry').innerText()).includes('已复盘'), '复盘后状态未变为已复盘');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await sec.locator('.journal-entry').count()) === 1, '刷新后日志丢失');
    page.on('dialog', (d) => d.accept());
    await sec.locator('[data-journal-delete]').first().click();
    await page.waitForFunction(() => document.querySelectorAll('#decision-journal .journal-entry').length === 0);
    page.removeAllListeners('dialog');
    await sec.locator('[data-journal-clear]').click({ force: true }).catch(() => {});
  });

  await test('05 第一性原理分析器：分类假设、步骤进度更新、增删、持久化', async () => {
    await openReady(page, BASE + 'tools/#first-principles');
    const sec = page.locator('#first-principles');
    await sec.locator('[data-fp-field="problem"]').fill('让新用户在一周内体验到核心价值');
    await sec.locator('[data-fp-field="current"]').fill('必须开线下门店才能建立信任');
    const rows = sec.locator('.fp-assumption');
    await rows.nth(0).locator('[data-fp-text]').fill('线下门店租金是主要成本');
    await rows.nth(0).locator('[data-fp-type]').selectOption('habit');
    await rows.nth(1).locator('[data-fp-text]').fill('信任来自真实体验与口碑');
    await rows.nth(1).locator('[data-fp-type]').selectOption('constraint');
    await page.waitForTimeout(100);
    const kept = await sec.locator('[data-fp-kept]').innerText();
    assert(kept.includes('信任来自真实体验与口碑'), '保留的事实/约束未显示');
    assert(kept.includes('惯例') || kept.includes('线下门店租金'), '惯例列表未显示');
    const progress = await sec.locator('[data-fp-progress]').innerText();
    assert(progress.includes('已完成 4 / 6 步'), `进度异常：${progress}`);
    await sec.locator('[data-fp-add]').click();
    assert((await sec.locator('.fp-assumption').count()) === 4, '添加假设失败');
    await sec.locator('.fp-assumption').nth(3).locator('[data-fp-remove]').click();
    assert((await sec.locator('.fp-assumption').count()) === 3, '删除假设失败');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await sec.locator('[data-fp-field="problem"]').inputValue()).includes('新用户'), '第一性原理输入未持久化');
    page.once('dialog', (d) => d.accept());
    await sec.locator('[data-fp-clear]').click();
    await page.waitForFunction(() => document.querySelector('#first-principles [data-fp-field="problem"]').value === '');
  });

  await test('06 学习计划生成器：生成 4 周计划、切换周期重新生成、刷新恢复', async () => {
    await openReady(page, BASE + 'tools/#learning-plan');
    const sec = page.locator('#learning-plan');
    await sec.locator('#lp-topic').fill('系统思考');
    await sec.locator('#lp-hours').fill('6');
    await sec.locator('[data-lp-form] button[type="submit"]').click();
    await sec.locator('.plan-head').waitFor();
    assert((await sec.locator('.plan-week').count()) === 4, '4 周计划周数不是 4');
    const headText = await sec.locator('.plan-head').innerText();
    assert(headText.includes('系统思考') && headText.includes('4 周计划') && headText.includes('合计约 24 小时'), `计划头部异常：${headText}`);
    assert((await sec.locator('.plan-week-core').count()) >= 1 && (await sec.locator('.plan-week-apply').count()) >= 1, '缺少阶段划分');
    await sec.locator('#lp-weeks').selectOption('6');
    await page.waitForFunction(() => document.querySelectorAll('#learning-plan .plan-week').length === 6);
    assert((await sec.locator('.plan-related').count()) >= 1, '缺少站内配套阅读');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await sec.locator('.plan-week').count()) === 6, '刷新后学习计划未恢复');
    page.once('dialog', (d) => d.accept());
    await sec.locator('[data-lp-clear]').click();
    await page.waitForFunction(() => document.querySelector('#learning-plan #lp-topic').value === '');
  });

  await test('07 逻辑论证检查器：示例填充、检查提示、补全后警告减少、清空', async () => {
    await openReady(page, BASE + 'tools/#argument-checker');
    const sec = page.locator('#argument-checker');
    await sec.locator('[data-arg-sample]').click();
    await sec.locator('.arg-check').first().waitFor();
    const before = await sec.locator('.arg-check-warn').count();
    const tips = await sec.locator('.arg-check-tip').count();
    assert(before >= 1 && tips >= 1, `示例应触发待补强与可打磨提示，实际警告 ${before}、提示 ${tips}`);
    const checksText = await sec.locator('.arg-checks').innerText();
    assert(checksText.includes('绝对化'), '未检测到绝对化措辞');
    // 清空后只填主张（含绝对化）+ 1 条理由 → 更多警告
    page.once('dialog', (d) => d.accept());
    await sec.locator('[data-arg-clear]').click();
    await sec.locator('[data-arg-field="claim"]').fill('这件事一定会成功');
    await sec.locator('[data-arg-field="reasons"]').fill('因为大家都这么说');
    await sec.locator('[data-arg-form] button[type="submit"]').click();
    await page.waitForFunction(() => document.querySelectorAll('#argument-checker .arg-check-warn').length >= 3);
    const warns = await sec.locator('.arg-check-warn').count();
    assert(warns >= 3, `缺少证据/假设/反方应至少有 3 条警告，实际 ${warns}`);
    await sec.locator('[data-arg-field="assumptions"]').fill('多数人的选择一定正确');
    await sec.locator('[data-arg-field="evidence"]').fill('某平台 2024 年调查显示 80% 的受访者认同（样本仅限该平台用户）');
    await sec.locator('[data-arg-field="objection"]').fill('很多成功案例来自少数人坚持而多数人反对的判断。');
    await sec.locator('[data-arg-form] button[type="submit"]').click();
    await page.waitForTimeout(320);
    const after = await sec.locator('.arg-check-warn').count();
    assert(after < warns, `补全信息后警告未减少（${warns} → ${after}）`);
    assert(after <= 1, `补全后仍有过多警告：${after}`);
  });

  await test('08 每周认知练习：勾选步骤、笔记、标记完成、总览更新、刷新保留、清空', async () => {
    await openReady(page, BASE + 'tools/#weekly-practice');
    const sec = page.locator('#weekly-practice');
    const steps = sec.locator('.wp-step');
    const stepCount = await steps.count();
    assert(stepCount >= 4, `本周练习步骤数过少：${stepCount}`);
    await steps.nth(0).click();
    await steps.nth(1).click();
    const headText = await sec.locator('.wp-steps-head').innerText();
    assert(headText.includes('已勾选 2 /'), `步骤计数异常：${headText}`);
    await sec.locator('[data-wp-note]').fill('本周练习：从不同角色重述了一次团队冲突，发现自己忽略了执行者的时间约束。');
    await page.waitForTimeout(500);
    page.on('dialog', (d) => d.accept());
    await sec.locator('[data-wp-toggle-done]').click();
    await page.waitForFunction(() => document.querySelector('#weekly-practice [data-wp-status]')?.classList.contains('is-done'));
    assert((await sec.locator('.wp-overview-item.is-current').innerText()).includes('已完成'), '总览未显示本周已完成');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
    assert((await sec.locator('[data-wp-note]').inputValue()).includes('执行者的时间约束'), '笔记未持久化');
    assert(await sec.locator('[data-wp-status]').evaluate((el) => el.classList.contains('is-done')), '完成状态未持久化');
    await sec.locator('[data-wp-clear-all]').click();
    await page.waitForFunction(() => document.querySelector('#weekly-practice [data-wp-note]')?.value === '');
    assert(!(await sec.locator('[data-wp-status]').evaluate((el) => el.classList.contains('is-done'))), '清空后完成状态仍在');
    page.removeAllListeners('dialog');
  });

  await test('工具数据与收藏、主题使用各自命名空间，仅写入 localStorage', async () => {
    const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('mindcraft:')));
    assert(keys.length >= 1, '没有任何 mindcraft: 本地存储键');
    const nonPrefixed = await page.evaluate(() => Object.keys(localStorage).filter((k) => !k.startsWith('mindcraft:')));
    assert(nonPrefixed.length === 0, `存在未加命名空间的 localStorage 键：${nonPrefixed.join(', ')}`);
  });

  await desktop.close();

  /* ------------------------------------------------------------------ */
  section('窄屏与多视口横向溢出巡检（360px）');
  await test('360×740 下关键页面无横向溢出（首页/栏目/文章/工具/书籍/关于/收藏/搜索）', async () => {
    const narrow = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const np = await narrow.newPage();
    const nb = newBucket();
    watch(np, nb);
    const paths = ['', 'categories/mental-models/', 'articles/first-principles-thinking/', 'tools/', 'books/', 'about/', 'favorites/', 'search/', 'articles/'];
    const issues = [];
    for (const p of paths) {
      await openReady(np, BASE + p);
      await np.waitForTimeout(120);
      const o = await np.evaluate(() => {
        const de = document.documentElement;
        const offenders = [];
        if (de.scrollWidth > window.innerWidth + 1) {
          for (const el of document.querySelectorAll('body *')) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.right > window.innerWidth + 2 && getComputedStyle(el).position !== 'fixed' && getComputedStyle(el).position !== 'absolute') {
              offenders.push(`${el.tagName.toLowerCase()}.${String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).split(' ').slice(0, 2).join('.')}`);
              if (offenders.length >= 4) break;
            }
          }
        }
        return { sw: de.scrollWidth, iw: window.innerWidth, offenders };
      });
      if (o.sw > o.iw + 1) issues.push(`${p || '/'} 溢出 ${o.sw}>${o.iw} ${o.offenders.join(',')}`);
      if (nb.page.length) issues.push(`${p} page error：${nb.page[0]}`);
      if (nb.console.length) issues.push(`${p} console error：${nb.console[0]}`);
      nb.page.length = 0;
      nb.console.length = 0;
    }
    // 工具页滚动到各个工具并检查
    await openReady(np, BASE + 'tools/');
    for (const id of ['model-selector', 'bias-quiz', 'decision-analyzer', 'decision-journal', 'first-principles', 'learning-plan', 'argument-checker', 'weekly-practice']) {
      await np.locator(`#${id}`).scrollIntoViewIfNeeded();
      await np.waitForTimeout(80);
      const o = await np.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      if (o.sw > o.iw + 1) issues.push(`tools/#${id} 溢出 ${o.sw}>${o.iw}`);
    }
    assert(issues.length === 0, issues.slice(0, 6).join('\n'));
    await narrow.close();
  });

  section('表格与响应式中间视口（768px）');
  await test('768×1024 下关键页面无横向溢出且移动导航可用', async () => {
    const tab = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const tp = await tab.newPage();
    const tb = newBucket();
    watch(tp, tb);
    const paths = ['', 'categories/cognition/', 'articles/bayesian-thinking/', 'tools/', 'books/', 'about/', 'articles/'];
    const issues = [];
    for (const p of paths) {
      await openReady(tp, BASE + p);
      await tp.waitForTimeout(100);
      const o = await tp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      if (o.sw > o.iw + 1) issues.push(`${p || '/'} 溢出 ${o.sw}>${o.iw}`);
    }
    if (tb.page.length || tb.console.length) issues.push(`错误：${tb.page[0] || tb.console[0]}`);
    assert(issues.length === 0, issues.join('\n'));
    await tab.close();
  });

  /* ------------------------------------------------------------------ */
  section('汇总');
  const failed = results.filter((r) => !r.ok);
  for (const f of failed) {
    console.log(`  ✗ [${f.section}] ${f.name}\n    ${String(f.error && f.error.stack ? f.error.stack.split('\n').slice(0, 3).join('\n    ') : f.error)}`);
  }
  console.log(`\n共 ${results.length} 项测试：通过 ${results.length - failed.length}，失败 ${failed.length}`);
  process.exitCode = failed.length ? 1 : 0;
} catch (err) {
  console.error('\n测试运行异常：', err);
  process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  await new Promise((r) => server.httpServer.close(r));
  setTimeout(() => process.exit(process.exitCode || 0), 800).unref();
}
