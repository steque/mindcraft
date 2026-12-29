import { ARTICLES, ALL_TAGS, getCategoryCount } from '../data/articles/index.js';
import { CATEGORIES } from '../data/categories.js';
import { buildMeta } from '../data/seo.js';
import { searchArticles, queryTerms } from '../scripts/search.js';
import { href, escapeHtml, formatDate, highlightText, debounce } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { breadcrumb, bookmarkButton, categoryPill } from '../components/cards.js';

const PAGE_SIZE = 9;
const TOP_TAGS = ALL_TAGS.slice(0, 16).map((t) => t.name);
const SORTS = [
  { id: 'date-desc', label: '最新发布' },
  { id: 'time-asc', label: '阅读时间：短 → 长' },
  { id: 'time-desc', label: '阅读时间：长 → 短' },
  { id: 'title', label: '按标题排序' }
];

function archiveCard(a, terms = []) {
  return `<article class="article-card archive-card">
    <a class="article-card-link" href="${href(`articles/${a.slug}/`)}">
      <div class="article-card-top">
        ${categoryPill(a.category)}
        <span class="archive-card-date">${formatDate(a.date)}</span>
      </div>
      <h3 class="article-card-title">${terms.length ? highlightText(a.title, terms) : escapeHtml(a.title)}</h3>
      <p class="article-card-summary">${terms.length ? highlightText(a.summary, terms) : escapeHtml(a.summary)}</p>
      <div class="article-card-meta">
        <span>${a.readingMinutes} 分钟阅读</span><span class="dot-sep" aria-hidden="true">·</span><span>约 ${a.wordCount} 字</span>
      </div>
    </a>
    ${bookmarkButton(a)}
  </article>`;
}

export function render(ctx = {}) {
  const params = ctx.query || new URLSearchParams();
  const initial = {
    q: params.get('q') || '',
    category: CATEGORIES.some((c) => c.id === params.get('category')) ? params.get('category') : '',
    tag: params.get('tag') || '',
    sort: params.get('sort') || '',
    page: Math.max(1, Number(params.get('page')) || 1)
  };

  const html = `
  <div class="archive-page">
    <section class="page-hero page-hero-compact">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '全部文章' }])}
        <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>ALL ARTICLES · 文章总览</p>
        <h1 class="page-title">全部文章</h1>
        <p class="page-lead">${ARTICLES.length} 篇深度文章，覆盖十个知识栏目。按栏目、标签或关键词找到你现在最需要的那一篇；每篇都包含现实案例、适用边界、可执行练习与参考资料。</p>
      </div>
    </section>

    <section class="section archive-body">
      <div class="container">
        <div class="archive-toolbar">
          <div class="archive-search-row">
            <label class="archive-search">
              <span class="sr-only">搜索全部文章</span>
              ${icon('search')}
              <input type="search" id="archive-q" placeholder="搜索标题、摘要、正文、栏目或标签…" value="${escapeHtml(initial.q)}" autocomplete="off" />
            </label>
            <label class="archive-sort">
              <span>排序</span>
              <select id="archive-sort" aria-label="排序方式"></select>
            </label>
          </div>
          <div class="archive-filter-group">
            <span class="archive-filter-label">栏目</span>
            <div class="filter-pills" id="archive-cats" role="group" aria-label="按栏目筛选">
              <button type="button" class="filter-pill" data-cat="">全部栏目 <small>${ARTICLES.length}</small></button>
              ${CATEGORIES.map((c) => `<button type="button" class="filter-pill" data-cat="${c.id}">${escapeHtml(c.name)} <small>${getCategoryCount(c.id)}</small></button>`).join('')}
            </div>
          </div>
          <div class="archive-filter-group">
            <span class="archive-filter-label">标签</span>
            <div class="filter-pills" id="archive-tags" role="group" aria-label="按标签筛选"></div>
          </div>
        </div>

        <div class="archive-result-head">
          <p id="archive-summary" aria-live="polite">正在整理文章…</p>
          <button type="button" class="btn-utility" id="archive-reset" hidden>${icon('refresh')}<span>清除全部筛选</span></button>
        </div>

        <div class="archive-grid" id="archive-grid"></div>

        <div class="empty-state" id="archive-empty" hidden>
          <div class="empty-mark">${icon('search')}</div>
          <h3>没有找到符合条件的文章</h3>
          <p id="archive-empty-text">试试减少关键词、换一个栏目，或清除标签筛选。</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-primary btn-small" id="archive-empty-reset">清除筛选，查看全部文章</button>
            <a class="btn btn-secondary btn-small" href="${href('tools/#weekly-practice')}">换个方式：做一次每周练习</a>
          </div>
        </div>

        <nav class="pagination" id="archive-pagination" aria-label="文章分页"></nav>
      </div>
    </section>
  </div>`;

  const meta = buildMeta({
    title: '全部文章',
    description: `MindCraft 全部 ${ARTICLES.length} 篇认知升级深度文章，覆盖认知基础、思维模型、底层逻辑、心理学、决策、系统思考、学习方法、批判性思维、现实应用与人物经典，可按栏目、标签与关键词筛选。`,
    path: 'articles/',
    type: 'website'
  });

  return {
    html,
    meta,
    mount(root) {
      const state = { ...initial };
      if (!state.sort) state.sort = state.q ? 'relevance' : 'date-desc';
      if (state.sort === 'relevance' && !state.q) state.sort = 'date-desc';

      const qInput = root.querySelector('#archive-q');
      const sortSelect = root.querySelector('#archive-sort');
      const catsEl = root.querySelector('#archive-cats');
      const tagsEl = root.querySelector('#archive-tags');
      const summaryEl = root.querySelector('#archive-summary');
      const gridEl = root.querySelector('#archive-grid');
      const emptyEl = root.querySelector('#archive-empty');
      const emptyText = root.querySelector('#archive-empty-text');
      const pagEl = root.querySelector('#archive-pagination');
      const resetBtn = root.querySelector('#archive-reset');
      const emptyReset = root.querySelector('#archive-empty-reset');

      const syncSortOptions = () => {
        const options = [...(state.q ? [{ id: 'relevance', label: '相关度优先' }] : []), ...SORTS];
        if (!options.some((o) => o.id === state.sort)) state.sort = options[0].id;
        sortSelect.innerHTML = options.map((o) => `<option value="${o.id}" ${state.sort === o.id ? 'selected' : ''}>${o.label}</option>`).join('');
      };

      const renderTags = () => {
        const tags = [...TOP_TAGS];
        if (state.tag && !tags.includes(state.tag)) tags.unshift(state.tag);
        tagsEl.innerHTML = tags
          .map((t) => `<button type="button" class="filter-pill filter-pill-tag ${state.tag === t ? 'is-active' : ''}" data-tag="${escapeHtml(t)}" aria-pressed="${state.tag === t}">${escapeHtml(t)}</button>`)
          .join('');
      };

      const compute = () => {
        let items;
        let terms = [];
        if (state.q.trim()) {
          const res = searchArticles(state.q, { limit: 999 });
          items = res.map((r) => ({ article: r.article, score: r.score }));
          terms = queryTerms(state.q);
        } else {
          items = ARTICLES.map((a) => ({ article: a, score: 0 }));
        }
        if (state.category) items = items.filter((x) => x.article.categoryId === state.category);
        if (state.tag) items = items.filter((x) => (x.article.tags || []).includes(state.tag));

        const byDate = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
        if (state.sort === 'relevance') items.sort((a, b) => b.score - a.score || byDate(b.article, a.article));
        else if (state.sort === 'time-asc') items.sort((a, b) => a.article.readingMinutes - b.article.readingMinutes || byDate(b.article, a.article));
        else if (state.sort === 'time-desc') items.sort((a, b) => b.article.readingMinutes - a.article.readingMinutes || byDate(b.article, a.article));
        else if (state.sort === 'title') items.sort((a, b) => a.article.title.localeCompare(b.article.title, 'zh-CN'));
        else items.sort((a, b) => byDate(a.article, b.article));
        return { items, terms };
      };

      const syncUrl = () => {
        const p = new URLSearchParams();
        if (state.q.trim()) p.set('q', state.q.trim());
        if (state.category) p.set('category', state.category);
        if (state.tag) p.set('tag', state.tag);
        const defaultSort = state.q.trim() ? 'relevance' : 'date-desc';
        if (state.sort !== defaultSort) p.set('sort', state.sort);
        if (state.page > 1) p.set('page', String(state.page));
        const qs = p.toString();
        try {
          history.replaceState(history.state, '', `${href('articles/')}${qs ? `?${qs}` : ''}`);
        } catch (e) {
          /* ignore */
        }
      };

      const renderResults = () => {
        const { items, terms } = compute();
        const total = items.length;
        const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        state.page = Math.min(Math.max(1, state.page), pages);
        const start = (state.page - 1) * PAGE_SIZE;
        const pageItems = items.slice(start, start + PAGE_SIZE);

        catsEl.querySelectorAll('[data-cat]').forEach((btn) => {
          const active = (btn.getAttribute('data-cat') || '') === state.category;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
        renderTags();
        resetBtn.hidden = !(state.q.trim() || state.category || state.tag);

        if (!total) {
          summaryEl.textContent = '共 0 篇文章';
          gridEl.innerHTML = '';
          emptyEl.hidden = false;
          pagEl.innerHTML = '';
          emptyText.textContent = `没有文章同时满足这些条件${state.q.trim() ? `（关键词：“${state.q.trim()}”）` : ''}。试试减少关键词、换一个栏目，或清除部分筛选。`;
          syncUrl();
          return;
        }

        emptyEl.hidden = true;
        summaryEl.innerHTML = `共 <strong>${total}</strong> 篇文章 · 第 ${state.page} / ${pages} 页${state.q.trim() ? ` · 关键词“${escapeHtml(state.q.trim())}”` : ''}`;
        gridEl.innerHTML = pageItems.map(({ article }) => archiveCard(article, terms)).join('');

        if (pages > 1) {
          const nums = [];
          for (let p = 1; p <= pages; p++) nums.push(p);
          pagEl.innerHTML = `<button type="button" class="page-btn page-arrow" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="上一页">${icon('chevronLeft')}</button>
            ${nums.map((n) => `<button type="button" class="page-btn ${n === state.page ? 'is-active' : ''}" data-page="${n}" ${n === state.page ? 'aria-current="page"' : ''}>${n}</button>`).join('')}
            <button type="button" class="page-btn page-arrow" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="下一页">${icon('chevronRight')}</button>`;
        } else {
          pagEl.innerHTML = '';
        }
        syncUrl();
      };

      const scrollToList = () => {
        const y = root.querySelector('.archive-result-head').getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: y, behavior: 'smooth' });
      };

      catsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        state.category = btn.getAttribute('data-cat') || '';
        state.page = 1;
        renderResults();
      });
      tagsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tag]');
        if (!btn) return;
        const t = btn.getAttribute('data-tag') || '';
        state.tag = state.tag === t ? '' : t;
        state.page = 1;
        renderResults();
      });
      const onSearch = debounce(() => {
        state.q = qInput.value;
        state.page = 1;
        if (state.q.trim() && !state.sort.startsWith('time') && state.sort !== 'title') state.sort = 'relevance';
        if (!state.q.trim() && state.sort === 'relevance') state.sort = 'date-desc';
        syncSortOptions();
        renderResults();
      }, 180);
      qInput.addEventListener('input', onSearch);
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        state.page = 1;
        renderResults();
      });

      const resetAll = () => {
        state.q = '';
        state.category = '';
        state.tag = '';
        state.sort = 'date-desc';
        state.page = 1;
        qInput.value = '';
        syncSortOptions();
        renderResults();
      };
      resetBtn.addEventListener('click', resetAll);
      emptyReset.addEventListener('click', resetAll);

      pagEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        const page = Number(btn.getAttribute('data-page'));
        if (!page) return;
        state.page = page;
        renderResults();
        scrollToList();
      });

      syncSortOptions();
      renderResults();

      return () => {
        onSearch.cancel && onSearch.cancel();
      };
    }
  };
}
