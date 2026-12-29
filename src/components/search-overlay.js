import { href, escapeHtml, highlightText, debounce } from '../scripts/utils.js';
import { searchArticles, queryTerms } from '../scripts/search.js';
import { getArticle } from '../data/articles/index.js';
import { icon } from './icons.js';

const SUGGESTED_TAGS = ['确认偏误', '第一性原理', '贝叶斯', '系统思考', '刻意练习', '决策', '认知偏差', '学习'];
const HOT_SLUGS = [
  'what-is-cognition',
  'first-principles-thinking',
  'confirmation-bias',
  'bayesian-thinking',
  'what-is-systems-thinking',
  'spaced-repetition-retrieval'
];

let overlay = null;
let input = null;
let resultsEl = null;
let lastFocus = null;
let isOpen = false;

function defaultHtml() {
  const hot = HOT_SLUGS.map((slug) => getArticle(slug)).filter(Boolean);
  return `<div class="search-default">
    <div class="search-block">
      <p class="search-block-title">试试这些主题</p>
      <div class="search-tags">
        ${SUGGESTED_TAGS.map((t) => `<button type="button" class="search-tag" data-search-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
      </div>
    </div>
    <div class="search-block">
      <p class="search-block-title">编辑精选 · 从这里开始</p>
      <ul class="search-hot-list">
        ${hot
          .map(
            (a) => `<li><a href="${href(`articles/${a.slug}/`)}" class="search-hot-item">
              <span class="search-hot-cat" style="color:${a.category.color}">${escapeHtml(a.category.name)}</span>
              <span class="search-hot-title">${escapeHtml(a.title)}</span>
              ${icon('arrowRight')}
            </a></li>`
          )
          .join('')}
      </ul>
    </div>
  </div>`;
}

function resultsHtml(q) {
  const results = searchArticles(q, { limit: 8 });
  if (!results.length) {
    return `<div class="search-empty">
      <div class="search-empty-icon">${icon('search')}</div>
      <h3>没有找到与“${escapeHtml(q)}”相关的内容</h3>
      <p>可能是关键词太具体，或这个问题还没有对应的文章。可以换一个更短的概念再试，例如：</p>
      <div class="search-tags search-tags-center">
        ${SUGGESTED_TAGS.slice(0, 6).map((t) => `<button type="button" class="search-tag" data-search-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
      </div>
      <p class="search-empty-links"><a href="${href('articles/')}">浏览全部 60 篇文章</a><span>·</span><a href="${href('categories/cognition/')}">从认知基础开始</a></p>
    </div>`;
  }
  const terms = queryTerms(q);
  return `<div class="search-meta-row">
      <p>找到 <strong>${results.length}</strong> 篇与“${escapeHtml(q)}”相关的文章</p>
      <a class="text-link" href="${href(`search/?q=${encodeURIComponent(q)}`)}" data-search-all>查看全部结果${icon('arrowRight')}</a>
    </div>
    <ul class="search-result-list">
      ${results
        .map(
          ({ article: a, snippet }) => `<li><a class="search-result-item" href="${href(`articles/${a.slug}/`)}">
            <div class="search-result-top">
              <span class="search-result-cat" style="color:${a.category.color}">${escapeHtml(a.category.name)}</span>
              <span class="search-result-time">${a.readingMinutes} 分钟阅读</span>
            </div>
            <h3>${highlightText(a.title, terms)}</h3>
            <p>${highlightText(snippet, terms)}</p>
          </a></li>`
        )
        .join('')}
    </ul>`;
}

function renderDefault() {
  if (resultsEl) resultsEl.innerHTML = defaultHtml();
}

function renderForInput() {
  if (!resultsEl || !input) return;
  const q = input.value.trim();
  if (!q) renderDefault();
  else resultsEl.innerHTML = resultsHtml(q);
}

export function openSearch(initialQuery = '') {
  if (!overlay) initSearch();
  if (!overlay) return;
  lastFocus = document.activeElement;
  isOpen = true;
  overlay.hidden = false;
  document.body.classList.add('search-open');
  input.value = initialQuery || '';
  renderForInput();
  requestAnimationFrame(() => {
    overlay.classList.add('is-visible');
    input.focus({ preventScroll: true });
    if (initialQuery) input.select();
  });
}

export function closeSearch() {
  if (!overlay || !isOpen) return;
  isOpen = false;
  overlay.classList.remove('is-visible');
  document.body.classList.remove('search-open');
  setTimeout(() => {
    if (!isOpen) overlay.hidden = true;
  }, 160);
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
}

export function initSearch() {
  if (overlay) return;
  overlay = document.createElement('div');
  overlay.id = 'search-overlay';
  overlay.className = 'search-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `<div class="search-backdrop" data-close-search></div>
    <div class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title">
      <div class="search-head">
        <h2 id="search-dialog-title" class="sr-only">全站搜索</h2>
        <label class="search-field">
          <span class="sr-only">搜索文章、概念、标签或栏目</span>
          ${icon('search')}
          <input id="site-search-input" type="search" placeholder="搜索文章、概念、标签或栏目…" autocomplete="off" spellcheck="false" enterkeyhint="search" />
        </label>
        <button class="icon-btn search-close" type="button" data-close-search aria-label="关闭搜索">${icon('close')}</button>
      </div>
      <div class="search-body" id="search-results" aria-live="polite"></div>
      <div class="search-foot">
        <span><kbd>Esc</kbd> 关闭</span>
        <span><kbd>Enter</kbd> 查看全部结果</span>
        <span><kbd>/</kbd> 或 <kbd>Ctrl</kbd>+<kbd>K</kbd> 随时搜索</span>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  input = overlay.querySelector('#site-search-input');
  resultsEl = overlay.querySelector('#search-results');
  renderDefault();

  const debounced = debounce(renderForInput, 120);
  input.addEventListener('input', debounced);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const q = input.value.trim();
      if (q) {
        closeSearch();
        window.dispatchEvent(new CustomEvent('mindcraft:navigate', { detail: { path: `search/?q=${encodeURIComponent(q)}` } }));
      }
    } else if (e.key === 'ArrowDown') {
      const first = resultsEl.querySelector('a');
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  overlay.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-search]')) {
      closeSearch();
      return;
    }
    const tagBtn = e.target.closest('[data-search-tag]');
    if (tagBtn) {
      input.value = tagBtn.getAttribute('data-search-tag') || '';
      renderForInput();
      input.focus();
      return;
    }
    const link = e.target.closest('a');
    if (link) closeSearch();
  });

  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    }
  });

  window.addEventListener('mindcraft:open-search', (e) => openSearch(e.detail && e.detail.query ? e.detail.query : ''));
  window.addEventListener('mindcraft:route-changed', () => closeSearch());

  document.addEventListener('keydown', (e) => {
    const target = e.target;
    const editable = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) closeSearch();
      else openSearch();
      return;
    }
    if (isOpen) return;
    if (e.key === '/' && !editable && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openSearch();
    }
  });
}
