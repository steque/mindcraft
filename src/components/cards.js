import { href, escapeHtml, formatDate } from '../scripts/utils.js';
import { isFavorite } from '../scripts/store.js';
import { icon } from './icons.js';

export function bookmarkButton(article, { withText = false, extraClass = '' } = {}) {
  const active = isFavorite(article.slug);
  const label = active ? '取消收藏' : '收藏文章';
  return `<button class="bookmark-btn ${active ? 'is-active' : ''} ${extraClass}" type="button"
    data-favorite="${escapeHtml(article.slug)}" aria-pressed="${active}" aria-label="${label}：${escapeHtml(article.title)}" title="${label}">
    ${icon(active ? 'bookmarkFill' : 'bookmark')}${withText ? `<span class="bookmark-text">${active ? '已收藏' : '收藏文章'}</span>` : ''}
  </button>`;
}

export function categoryPill(category) {
  return `<span class="category-pill" style="--pill:${category.color}">${escapeHtml(category.name)}</span>`;
}

export function articleCard(article, { index = null, showCategory = true, compact = false, level = 3 } = {}) {
  const num = index != null ? String(index).padStart(2, '0') : null;
  return `<article class="article-card ${compact ? 'article-card-compact' : ''}">
    <a class="article-card-link" href="${href(`articles/${article.slug}/`)}">
      <div class="article-card-top">
        ${num ? `<span class="card-index">${num}</span>` : ''}
        ${showCategory ? categoryPill(article.category) : ''}
      </div>
      <h${level} class="article-card-title">${escapeHtml(article.title)}</h${level}>
      ${compact ? '' : `<p class="article-card-summary">${escapeHtml(article.summary)}</p>`}
      <div class="article-card-meta">
        <span>${formatDate(article.date)}</span>
        <span class="dot-sep" aria-hidden="true">·</span>
        <span>${article.readingMinutes} 分钟阅读</span>
        ${compact ? '' : `<span class="dot-sep" aria-hidden="true">·</span><span>${escapeHtml((article.tags || [])[0] || '')}</span>`}
      </div>
    </a>
    ${bookmarkButton(article)}
  </article>`;
}

export function categoryCard(category, count, index) {
  return `<a class="category-card" href="${href(`categories/${category.id}/`)}" style="--cat:${category.color};--cat-tint:${category.tint}">
    <span class="category-card-top">
      <span class="category-order">${String(index + 1).padStart(2, '0')}</span>
      <span class="category-count">${count} 篇文章</span>
    </span>
    <span class="category-name">${escapeHtml(category.name)}</span>
    <span class="category-en">${escapeHtml(category.en)}</span>
    <span class="category-desc">${escapeHtml(category.short)}</span>
    <span class="category-topics">${category.topics.slice(0, 3).map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</span>
    <span class="category-more">进入栏目 ${icon('arrowRight')}</span>
  </a>`;
}

/** 面包屑：items = [{label, href?}] */
export function breadcrumb(items = []) {
  return `<nav class="breadcrumb" aria-label="面包屑导航"><ol>${items
    .map((item, i) => {
      const isLast = i === items.length - 1;
      if (isLast || !item.href) {
        return `<li${isLast ? ' aria-current="page"' : ''}><span>${escapeHtml(item.label)}</span></li>`;
      }
      return `<li><a href="${href(item.href)}">${escapeHtml(item.label)}</a></li>`;
    })
    .join('')}</ol></nav>`;
}

export function sectionHeader({ eyebrow, title, desc = '', link = null, linkLabel = '查看全部' }) {
  return `<div class="section-head">
    <div class="section-head-main">
      ${eyebrow ? `<p class="eyebrow">${escapeHtml(eyebrow)}</p>` : ''}
      <h2 class="section-title">${escapeHtml(title)}</h2>
      ${desc ? `<p class="section-desc">${escapeHtml(desc)}</p>` : ''}
    </div>
    ${link ? `<a class="text-link section-link" href="${href(link)}">${escapeHtml(linkLabel)}${icon('arrowRight')}</a>` : ''}
  </div>`;
}
