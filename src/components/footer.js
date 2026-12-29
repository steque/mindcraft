import { CATEGORIES } from '../data/categories.js';
import { FOOTER_LINKS, SITE } from '../data/site.js';
import { href, escapeHtml } from '../scripts/utils.js';
import { icon } from './icons.js';
import { brandMark } from './header.js';

export function renderFooter() {
  const catLinks = CATEGORIES.map(
    (c) => `<a href="${href(`categories/${c.id}/`)}">${escapeHtml(c.name)}</a>`
  ).join('');
  const explore = FOOTER_LINKS.explore
    .map((l) => `<li><a href="${href(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join('');
  const practice = FOOTER_LINKS.practice
    .map((l) => `<li><a href="${href(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join('');

  return `<div class="container footer-main">
    <div class="footer-brand-col">
      <a class="brand footer-brand" href="${href('')}" aria-label="MindCraft 首页">
        ${brandMark()}
        <span class="brand-text"><span class="brand-name">MindCraft</span><span class="brand-sub">认知升级 · 思维模型与底层逻辑</span></span>
      </a>
      <p class="footer-desc">${escapeHtml(SITE.description)}</p>
      <p class="footer-en">${escapeHtml(SITE.taglineEn)}</p>
    </div>
    <div class="footer-col footer-col-cats">
      <h2 class="footer-title">知识栏目</h2>
      <div class="footer-cat-grid">${catLinks}</div>
    </div>
    <div class="footer-col">
      <h2 class="footer-title">探索</h2>
      <ul class="footer-list">${explore}</ul>
    </div>
    <div class="footer-col">
      <h2 class="footer-title">练习</h2>
      <ul class="footer-list">${practice}</ul>
    </div>
  </div>
  <div class="container">
    <div class="footer-reminder">
      ${icon('quote', 'footer-quote-icon')}
      <p>${escapeHtml(SITE.reminder)}</p>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>© ${SITE.since} MindCraft · 为独立思考者整理的知识与工具</p>
    <div class="footer-legal">
      <a href="${href('about/')}">关于与编辑原则</a>
      <a href="${href('about/#sources')}">图片与引用来源</a>
      <a href="${SITE.repo}" target="_blank" rel="noopener noreferrer">GitHub${icon('arrowUpRight')}</a>
    </div>
  </div>`;
}

export function initFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = renderFooter();
}
