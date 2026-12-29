import { getArticle, ARTICLES } from '../data/articles/index.js';
import { buildMeta } from '../data/seo.js';
import { searchArticles, queryTerms } from '../scripts/search.js';
import { href, escapeHtml, highlightText, formatDate, debounce } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { breadcrumb } from '../components/cards.js';

const SUGGESTIONS = ['确认偏误', '第一性原理', '贝叶斯', '系统思考', '刻意练习', '决策日志', '损失厌恶', '反馈回路'];

export function render(ctx = {}) {
  const params = ctx.query || new URLSearchParams();
  const q = (params.get('q') || '').trim();

  const html = `
  <div class="search-page">
    <section class="page-hero page-hero-compact">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '全站搜索' }])}
        <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>SITE SEARCH · 全站搜索</p>
        <h1 class="page-title">搜索 MindCraft</h1>
        <p class="page-lead">在 60 篇文章中搜索标题、摘要、正文、栏目与标签。输入一个你正在困惑的概念、问题或场景。</p>
        <form class="search-page-form" id="search-page-form" role="search">
          <label class="search-page-field">
            <span class="sr-only">输入搜索关键词</span>
            ${icon('search')}
            <input type="search" id="search-page-input" value="${escapeHtml(q)}" placeholder="例如：为什么我只愿意看支持自己的证据？" autocomplete="off" />
          </label>
          <button type="submit" class="btn btn-primary">搜索${icon('arrowRight')}</button>
        </form>
        <div class="search-suggest-row">
          <span>试试：</span>
          ${SUGGESTIONS.map((t) => `<button type="button" class="search-tag" data-search-suggest="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
        </div>
      </div>
    </section>

    <section class="section search-page-body">
      <div class="container" id="search-page-results" aria-live="polite"></div>
    </section>
  </div>`;

  const meta = buildMeta({
    title: q ? `搜索：${q}` : '全站搜索',
    description: '搜索 MindCraft 的文章、栏目与标签，找到关于认知科学、思维模型、底层逻辑、心理学、决策与系统思考的深度内容。',
    path: 'search/',
    type: 'website',
    noindex: true
  });

  return {
    html,
    meta,
    mount(root) {
      const form = root.querySelector('#search-page-form');
      const input = root.querySelector('#search-page-input');
      const resultsEl = root.querySelector('#search-page-results');
      let currentQ = q;

      const defaultHtml = () => {
        const picks = ['what-is-cognition', 'first-principles-thinking', 'confirmation-bias', 'bayesian-thinking', 'what-is-systems-thinking', 'make-it-a-habit'].map(getArticle).filter(Boolean);
        return `<div class="search-page-default">
          <div class="search-page-default-head">
            <h2>还没有输入关键词</h2>
            <p>你可以搜索一个概念（如“贝叶斯”）、一个问题（如“为什么越忙越乱”），或一个生活场景（如“拖延”“谈判”）。也可以从下面的高频主题开始。</p>
          </div>
          <div class="search-page-suggest">
            ${SUGGESTIONS.map((t) => `<button type="button" class="search-tag search-tag-lg" data-search-suggest="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
          </div>
          <div class="search-page-featured">
            <h3>编辑精选</h3>
            <div class="search-page-featured-grid">
              ${picks
                .slice(0, 4)
                .map(
                  (a) => `<a class="search-feature-card" href="${href(`articles/${a.slug}/`)}">
                    <span class="search-feature-cat" style="color:${a.category.color}">${escapeHtml(a.category.name)}</span>
                    <strong>${escapeHtml(a.title)}</strong>
                    <span>${a.readingMinutes} 分钟阅读</span>
                  </a>`
                )
                .join('')}
            </div>
          </div>
        </div>`;
      };

      const resultsHtml = (keywords) => {
        const query = keywords.trim();
        if (!query) return defaultHtml();
        const results = searchArticles(query, { limit: 60 });
        if (!results.length) {
          return `<div class="empty-state search-page-empty">
            <div class="empty-mark">${icon('search')}</div>
            <h3>没有找到与“${escapeHtml(query)}”相关的内容</h3>
            <p>试试缩短关键词、换一种说法，或从下面的主题进入。当前站内共有 ${ARTICLES.length} 篇文章。</p>
            <div class="search-page-suggest search-page-suggest-center">
              ${SUGGESTIONS.map((t) => `<button type="button" class="search-tag" data-search-suggest="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
            </div>
            <div class="empty-actions">
              <a class="btn btn-primary btn-small" href="${href('articles/')}">浏览全部文章</a>
              <a class="btn btn-secondary btn-small" href="${href('categories/cognition/')}">从认知基础开始</a>
            </div>
          </div>`;
        }
        const terms = queryTerms(query);
        return `<div class="search-page-count">
            <p>找到 <strong>${results.length}</strong> 篇与“${escapeHtml(query)}”相关的文章</p>
            <span>按相关度排序 · 覆盖标题、摘要、正文、栏目与标签</span>
          </div>
          <ul class="search-page-list">
            ${results
              .map(
                ({ article: a, snippet }) => `<li class="search-page-item">
                  <div class="search-page-item-meta">
                    <a class="category-pill" style="--pill:${a.category.color}" href="${href(`categories/${a.categoryId}/`)}">${escapeHtml(a.category.name)}</a>
                    <span>${formatDate(a.date)} · ${a.readingMinutes} 分钟阅读</span>
                  </div>
                  <h2><a href="${href(`articles/${a.slug}/`)}">${highlightText(a.title, terms)}</a></h2>
                  <p>${highlightText(snippet, terms)}</p>
                  <div class="search-page-item-foot">
                    ${(a.tags || []).map((t) => `<button type="button" class="tag-chip" data-search-suggest="${escapeHtml(t)}"># ${escapeHtml(t)}</button>`).join('')}
                    <a class="text-link" href="${href(`articles/${a.slug}/`)}">阅读全文${icon('arrowRight')}</a>
                  </div>
                </li>`
              )
              .join('')}
          </ul>`;
      };

      const syncUrl = (keywords) => {
        const p = new URLSearchParams();
        if (keywords.trim()) p.set('q', keywords.trim());
        try {
          history.replaceState(history.state, '', `${href('search/')}${p.toString() ? `?${p}` : ''}`);
        } catch (e) {
          /* ignore */
        }
      };

      const show = (keywords, { sync = true } = {}) => {
        currentQ = keywords.trim();
        resultsEl.innerHTML = resultsHtml(currentQ);
        if (sync) syncUrl(currentQ);
      };

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        input.value = input.value.trim();
        show(input.value);
        const y = resultsEl.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      });

      const live = debounce(() => {
        if (input.value.trim().length === 0) show('');
        else if (input.value.trim().length >= 2) show(input.value);
      }, 320);
      input.addEventListener('input', live);

      resultsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-search-suggest]');
        if (!btn) return;
        input.value = btn.getAttribute('data-search-suggest') || '';
        input.focus();
        show(input.value);
      });

      // 标签云等其它位置触发
      const rootClick = (e) => {
        const btn = e.target.closest('[data-search-suggest]');
        if (!btn || resultsEl.contains(btn)) return;
        input.value = btn.getAttribute('data-search-suggest') || '';
        show(input.value);
      };
      root.addEventListener('click', rootClick);

      show(currentQ, { sync: false });

      return () => {
        live.cancel && live.cancel();
        root.removeEventListener('click', rootClick);
      };
    }
  };
}
