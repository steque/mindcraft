#!/usr/bin/env node
/**
 * 在 `vite build` 之后运行：
 *  1. 通过 Vite SSR 加载 src/static-render.js，逐路由生成独立的 HTML 文件（含正文、meta、JSON-LD、头部与页脚）；
 *  2. 生成 sitemap.xml 与 .nojekyll；
 *  3. 输出预渲染统计。
 */
import { createServer } from 'vite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function removeHeadMarkers(template) {
  return template
    .replace(/^[ \t]*<title[^\n]*data-mc-head[^\n]*<\/title>[ \t]*\r?\n/gm, '')
    .replace(/^[ \t]*<meta[^\n]*data-mc-head[^\n]*>[ \t]*\r?\n/gm, '')
    .replace(/^[ \t]*<link[^\n]*data-mc-head[^\n]*>[ \t]*\r?\n/gm, '');
}

function injectPage(template, page, headerHtml, footerHtml) {
  let html = template;
  html = html.replace('<header class="site-header" id="site-header"></header>', `<header class="site-header" id="site-header">${headerHtml}</header>`);
  html = html.replace('<footer class="site-footer" id="site-footer"></footer>', `<footer class="site-footer" id="site-footer">${footerHtml}</footer>`);
  const mainRe = /<main id="app" tabindex="-1">[\s\S]*?<\/main>/;
  if (!mainRe.test(html)) throw new Error('dist/index.html 中找不到 <main id="app"> 容器');
  html = html.replace(mainRe, () => `<main id="app" tabindex="-1">${page.html}</main>`);
  if (!html.includes('</head>')) throw new Error('dist/index.html 中找不到 </head>');
  html = html.replace('</head>', `    ${page.metaHtml}\n  </head>`);
  html = html.replace('<html lang="zh-CN" data-theme="light">', `<html lang="zh-CN" data-theme="light" data-prerendered="${escapeXml(page.path || 'home')}">`);
  return html;
}

async function main() {
  if (!existsSync(path.join(dist, 'index.html'))) {
    console.error('未找到 dist/index.html，请先执行 vite build。');
    process.exit(1);
  }
  const templateRaw = await readFile(path.join(dist, 'index.html'), 'utf8');
  const template = removeHeadMarkers(templateRaw);

  const server = await createServer({
    root,
    configFile: path.join(root, 'vite.config.js'),
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true }
  });

  let pages;
  let sitemapPaths;
  let latestUpdate;
  let headerHtml;
  let footerHtml;
  let site;
  try {
    const mod = await server.ssrLoadModule('/src/static-render.js');
    pages = mod.getStaticPages();
    sitemapPaths = mod.getSitemapPaths();
    latestUpdate = mod.getLatestArticleUpdate();
    headerHtml = mod.renderHeader();
    footerHtml = mod.renderFooter();
    site = mod.SITE;
    pages.forEach((p) => {
      p.html = p.html;
    });
  } finally {
    await server.close();
  }

  let written = 0;
  let totalBytes = 0;
  for (const page of pages) {
    const html = injectPage(template, page, headerHtml, footerHtml);
    const rel = page.path === '' ? 'index.html' : page.path === '404.html' ? '404.html' : `${page.path.replace(/\/$/, '')}/index.html`;
    const out = path.join(dist, rel);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, html, 'utf8');
    written += 1;
    totalBytes += Buffer.byteLength(html, 'utf8');
  }

  // sitemap.xml
  const baseUrl = site.url.replace(/\/$/, '') + '/';
  const urls = sitemapPaths.map((p) => {
    const isHome = p === '';
    const isArticle = p.startsWith('articles/') && p !== 'articles/';
    const isCategory = p.startsWith('categories/');
    let priority = '0.6';
    let changefreq = 'monthly';
    if (isHome) {
      priority = '1.0';
      changefreq = 'weekly';
    } else if (p === 'articles/') {
      priority = '0.9';
      changefreq = 'weekly';
    } else if (isCategory) {
      priority = '0.8';
    } else if (isArticle) {
      priority = '0.7';
    } else if (p === 'tools/') {
      priority = '0.8';
    }
    const loc = escapeXml(new URL(p, baseUrl).href);
    const lastmod = isArticle && latestUpdate ? `<lastmod>${escapeXml(latestUpdate)}</lastmod>` : '';
    return `  <url><loc>${loc}</loc>${lastmod}<changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
  });
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap, 'utf8');

  // robots.txt 保持与 sitemap 一致（public/robots.txt 已包含 Sitemap 行，这里兜底确保存在）
  const robotsPath = path.join(dist, 'robots.txt');
  let robots = existsSync(robotsPath) ? await readFile(robotsPath, 'utf8') : '';
  if (!/Sitemap:/i.test(robots)) {
    robots = `${robots.trim()}\n\nSitemap: ${baseUrl}sitemap.xml\n`.replace(/^\n+/, '');
    await writeFile(robotsPath, robots, 'utf8');
  }
  await writeFile(path.join(dist, '.nojekyll'), '', 'utf8');

  console.log(`静态预渲染完成：${written} 个 HTML 页面（${(totalBytes / 1024).toFixed(0)} KB 文本），sitemap ${urls.length} 条 URL，.nojekyll 已生成。`);
}

main().catch((err) => {
  console.error('[build-static] 失败：', err);
  process.exit(1);
});
