import { getFavorites, setFavorites } from '../scripts/store.js';
import { getArticle, getRelatedArticles } from '../data/articles/index.js';
import { buildMeta } from '../data/seo.js';
import { href, escapeHtml, formatDate } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { breadcrumb, articleCard } from '../components/cards.js';

function favListHtml(articles) {
  if (!articles.length) {
    return `<div class="empty-state favorites-empty">
      <div class="empty-mark">${icon('bookmark')}</div>
      <h2>还没有收藏文章</h2>
      <p>在文章页或文章卡片上点击书签按钮，就能把想反复读的内容保存在这里。收藏记录只存储在当前浏览器，不会上传到服务器。</p>
      <div class="empty-actions">
        <a class="btn btn-primary btn-small" href="${href('articles/')}">去发现文章${icon('arrowRight')}</a>
        <a class="btn btn-secondary btn-small" href="${href('tools/#decision-journal')}">打开决策日志</a>
      </div>
    </div>`;
  }
  return `<div class="favorites-list" id="favorites-list">
    ${articles
      .map(
        (a) => `<article class="favorite-row" data-fav-row="${escapeHtml(a.slug)}">
          <a class="favorite-row-link" href="${href(`articles/${a.slug}/`)}">
            <span class="category-pill" style="--pill:${a.category.color}">${escapeHtml(a.category.name)}</span>
            <h2>${escapeHtml(a.title)}</h2>
            <p>${escapeHtml(a.summary)}</p>
            <span class="favorite-row-meta">${formatDate(a.date)} · ${a.readingMinutes} 分钟阅读</span>
          </a>
          <button type="button" class="btn-utility favorite-remove" data-favorite="${escapeHtml(a.slug)}" aria-label="取消收藏：${escapeHtml(a.title)}">${icon('trash')}<span>移除</span></button>
        </article>`
      )
      .join('')}
  </div>`;
}

function readFavArticles() {
  return getFavorites()
    .map((slug) => getArticle(slug))
    .filter(Boolean);
}

export function render() {
  const articles = readFavArticles();

  const html = `
  <div class="favorites-page">
    <section class="page-hero page-hero-compact">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '我的收藏' }])}
        <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>MY LIBRARY · 我的收藏</p>
        <h1 class="page-title">我的收藏</h1>
        <p class="page-lead">把值得反复读的文章放在一起。收藏保存在当前浏览器的 localStorage 中，换设备或清除浏览器数据后不会同步。</p>
      </div>
    </section>
    <section class="section favorites-body">
      <div class="container">
        <div class="favorites-head">
          <p id="favorites-count" class="favorites-count">${articles.length ? `已收藏 <strong>${articles.length}</strong> 篇文章` : '收藏夹是空的'}</p>
          ${articles.length ? `<button type="button" class="btn-utility" id="favorites-clear">${icon('trash')}<span>清空全部收藏</span></button>` : ''}
        </div>
        <div id="favorites-content">
          ${favListHtml(articles)}
        </div>
        <div id="favorites-suggest" hidden></div>
      </div>
    </section>
  </div>`;

  const meta = buildMeta({
    title: '我的收藏',
    description: '查看你在 MindCraft 收藏的文章。收藏数据仅保存在本地浏览器。',
    path: 'favorites/',
    type: 'website',
    noindex: true
  });

  return {
    html,
    meta,
    mount(root) {
      const content = root.querySelector('#favorites-content');
      const countEl = root.querySelector('#favorites-count');
      const clearBtn = root.querySelector('#favorites-clear');
      const suggestEl = root.querySelector('#favorites-suggest');

      const refresh = () => {
        const list = readFavArticles();
        content.innerHTML = favListHtml(list);
        countEl.innerHTML = list.length ? `已收藏 <strong>${list.length}</strong> 篇文章` : '收藏夹是空的';
        if (clearBtn) clearBtn.hidden = list.length === 0;
        if (!list.length && suggestEl) {
          const picks = getRelatedArticles(getArticle('what-is-cognition') || { slug: '_', tags: [], categoryId: 'cognition' }, 3).filter(Boolean);
          suggestEl.hidden = picks.length === 0;
          suggestEl.innerHTML = picks.length
            ? `<section class="favorites-suggest"><p class="eyebrow">MAYBE YOU WILL LIKE</p><h2>也许你会想读</h2><div class="related-grid">${picks.map((a) => articleCard(a)).join('')}</div></section>`
            : '';
        } else if (suggestEl) {
          suggestEl.hidden = true;
          suggestEl.innerHTML = '';
        }
      };

      const onChange = (e) => {
        if (e.detail && e.detail.added) return;
        refresh();
      };
      window.addEventListener('mindcraft:favorites-changed', onChange);

      const onClick = (e) => {
        if (!e.target.closest('#favorites-clear')) return;
        const list = readFavArticles();
        if (!list.length) return;
        if (!window.confirm(`确定要清空 ${list.length} 篇收藏吗？此操作无法撤销。`)) return;
        setFavorites([]);
        refresh();
      };
      root.addEventListener('click', onClick);

      refresh();

      return () => {
        window.removeEventListener('mindcraft:favorites-changed', onChange);
        root.removeEventListener('click', onClick);
      };
    }
  };
}
