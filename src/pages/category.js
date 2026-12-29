import { CATEGORIES, getCategory } from '../data/categories.js';
import { getCategoryArticles, getCategoryCount } from '../data/articles/index.js';
import { buildMeta, absUrl } from '../data/seo.js';
import { SITE } from '../data/site.js';
import { href, escapeHtml, formatDate } from '../scripts/utils.js';
import { articleCard, breadcrumb, bookmarkButton, categoryPill } from '../components/cards.js';
import { icon } from '../components/icons.js';

export function render(slug, ctx) {
  const cat = getCategory(slug);
  if (!cat) return null;
  const articles = getCategoryArticles(slug);
  const initialTag = ctx && ctx.query ? ctx.query.get('tag') : '';
  const tags = [...new Set(articles.flatMap((a) => a.tags || []))];
  const activeTag = tags.includes(initialTag) ? initialTag : '';
  const totalMins = articles.reduce((sum, a) => sum + a.readingMinutes, 0);
  const idx = CATEGORIES.findIndex((c) => c.id === cat.id);
  const prevCat = CATEGORIES[(idx - 1 + CATEGORIES.length) % CATEGORIES.length];
  const nextCat = CATEGORIES[(idx + 1) % CATEGORIES.length];
  const first = articles[0];

  const continueLabel = first ? `开始阅读第 1 篇：${first.title}` : '浏览全部文章';

  const html = `
  <div class="category-page" style="--cat:${cat.color};--cat-tint:${cat.tint}">
    <section class="page-hero category-hero">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '知识栏目', href: 'articles/' }, { label: cat.name }])}
        <div class="category-hero-grid">
          <div class="category-hero-main">
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>栏目 ${String(idx + 1).padStart(2, '0')} / 10 · ${escapeHtml(cat.en)}</p>
            <h1 class="page-title">${escapeHtml(cat.name)}</h1>
            <p class="page-lead">${escapeHtml(cat.description)}</p>
            <div class="category-hero-actions">
              ${first ? `<a class="btn btn-primary" href="${href(`articles/${first.slug}/`)}">从第一篇开始${icon('arrowRight')}</a>` : ''}
              <a class="btn btn-secondary" href="${href('articles/')}">全部文章</a>
            </div>
          </div>
          <aside class="category-hero-aside">
            <div class="category-question">
              <span class="aside-label">本栏目要回答的问题</span>
              <p>${escapeHtml(cat.question)}</p>
            </div>
            <dl class="category-facts">
              <div><dt>深度文章</dt><dd>${articles.length} 篇</dd></div>
              <div><dt>预计总阅读</dt><dd>约 ${totalMins} 分钟</dd></div>
              <div><dt>核心概念</dt><dd>${cat.topics.length} 个</dd></div>
            </dl>
            <div class="category-topics">
              ${cat.topics.map((t) => `<span class="topic-chip">${escapeHtml(t)}</span>`).join('')}
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section category-body">
      <div class="container category-layout">
        <aside class="category-side" aria-label="栏目导航">
          <div class="side-block">
            <p class="side-title">本栏目导语</p>
            ${cat.intro.map((p) => `<p class="side-text">${escapeHtml(p)}</p>`).join('')}
          </div>
          <div class="side-block">
            <p class="side-title">十个知识栏目</p>
            <nav class="side-cat-list" aria-label="全部栏目">
              ${CATEGORIES.map(
                (c) => `<a href="${href(`categories/${c.id}/`)}" class="${c.id === cat.id ? 'is-active' : ''}" ${c.id === cat.id ? 'aria-current="page"' : ''}>
                  <span class="side-cat-dot" style="background:${c.color}"></span>
                  <span>${escapeHtml(c.name)}</span>
                  <small>${getCategoryCount(c.id)}</small>
                </a>`
              ).join('')}
            </nav>
          </div>
          <div class="side-block side-note">
            <p class="side-title">怎么读这一栏？</p>
            <p class="side-text">建议先读第 1 篇建立整体框架，再按兴趣跳读；每篇末尾都有练习与延伸参考，读完后用 10 分钟动手做一次，比再读一篇更有用。</p>
          </div>
        </aside>

        <div class="category-main">
          <div class="filter-bar" data-filter-bar>
            <div class="filter-bar-head">
              <h2 class="filter-title">本栏目文章 <span class="filter-count" data-filter-count>${articles.length}</span></h2>
              <span class="filter-hint">按标签筛选</span>
            </div>
            <div class="filter-pills" role="group" aria-label="按标签筛选本栏目文章">
              <button type="button" class="filter-pill ${activeTag ? '' : 'is-active'}" data-filter-tag="" aria-pressed="${activeTag ? 'false' : 'true'}">全部</button>
              ${tags.map((t) => `<button type="button" class="filter-pill ${activeTag === t ? 'is-active' : ''}" data-filter-tag="${escapeHtml(t)}" aria-pressed="${activeTag === t ? 'true' : 'false'}">${escapeHtml(t)}</button>`).join('')}
            </div>
          </div>

          <div class="category-articles" data-article-list>
            ${articles
              .map(
                (a, i) => `<div class="filter-item" data-tags="|${(a.tags || []).join('|')}|" ${activeTag && !(a.tags || []).includes(activeTag) ? 'hidden' : ''}>
                  ${articleCard(a, { index: i + 1, showCategory: false })}
                </div>`
              )
              .join('')}
          </div>
          <div class="empty-state" data-filter-empty hidden>
            <div class="empty-mark">${icon('search')}</div>
            <h3>这个标签下暂时没有匹配的文章</h3>
            <p>换一个标签，或查看本栏目全部文章。</p>
            <button type="button" class="btn btn-secondary btn-small" data-filter-reset>显示全部文章</button>
          </div>

          <div class="category-next">
            <a class="prev-next-card prev" href="${href(`categories/${prevCat.id}/`)}">
              <span class="pn-label">${icon('chevronLeft')} 上一个栏目</span>
              <strong>${escapeHtml(prevCat.name)}</strong>
            </a>
            <a class="prev-next-card next" href="${href(`categories/${nextCat.id}/`)}">
              <span class="pn-label">下一个栏目 ${icon('chevronRight')}</span>
              <strong>${escapeHtml(nextCat.name)}</strong>
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>`;

  const meta = buildMeta({
    title: `${cat.name}：${cat.en}`,
    description: cat.description,
    path: `categories/${cat.id}/`,
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: cat.name,
      description: cat.description,
      url: absUrl(`categories/${cat.id}/`),
      inLanguage: 'zh-CN',
      isPartOf: { '@type': 'WebSite', name: 'MindCraft 认知升级', url: SITE.url },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: articles.map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: absUrl(`articles/${a.slug}/`),
          name: a.title
        }))
      }
    }
  });

  return {
    html,
    meta,
    mount(root) {
      const bar = root.querySelector('[data-filter-bar]');
      const list = root.querySelector('[data-article-list]');
      const countEl = root.querySelector('[data-filter-count]');
      const empty = root.querySelector('[data-filter-empty]');
      if (!bar || !list) return;
      const items = [...list.querySelectorAll('.filter-item')];
      const pills = [...bar.querySelectorAll('[data-filter-tag]')];

      const apply = (tag) => {
        let shown = 0;
        items.forEach((item) => {
          const tagsAttr = item.getAttribute('data-tags') || '';
          const match = !tag || tagsAttr.includes(`|${tag}|`);
          item.hidden = !match;
          if (match) shown += 1;
        });
        pills.forEach((p) => {
          const active = (p.getAttribute('data-filter-tag') || '') === tag;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', String(active));
        });
        if (countEl) countEl.textContent = String(shown);
        if (empty) empty.hidden = shown !== 0;
      };

      bar.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-filter-tag]');
        if (pill) apply(pill.getAttribute('data-filter-tag') || '');
      });
      if (empty) {
        empty.addEventListener('click', (e) => {
          if (e.target.closest('[data-filter-reset]')) apply('');
        });
      }
      apply(activeTag);
    }
  };
}
