import './styles/base.css';
import './styles/pages.css';
import './styles/tools.css';
import { BASE, prefersReducedMotion } from './scripts/utils.js';
import { renderRoute, splitAppPath } from './render-route.js';
import { updateHead } from './scripts/head.js';
import { initTheme } from './scripts/theme.js';
import { initHeader, setActiveNav } from './components/header.js';
import { initFooter } from './components/footer.js';
import { initSearch } from './components/search-overlay.js';
import { toggleFavorite } from './scripts/store.js';
import { toast } from './components/toast.js';
import { icon } from './components/icons.js';

const app = document.getElementById('app');
let cleanup = null;

/* ---------------- URL 与应用路径互转 ---------------- */

function resolveUrl(raw) {
  const value = String(raw || '');
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//')) return new URL(value, window.location.href);
  if (value.startsWith('/')) return new URL(value, window.location.origin);
  return new URL(value.replace(/^\.\//, ''), window.location.origin + BASE);
}

function appFromUrl(u) {
  if (!u || u.origin !== window.location.origin) return null;
  const baseNoSlash = BASE.replace(/\/$/, '');
  let rel = null;
  if (u.pathname === BASE || u.pathname === baseNoSlash) rel = '';
  else if (u.pathname.startsWith(BASE)) rel = u.pathname.slice(BASE.length);
  else return null;
  return {
    path: rel.replace(/^\/+|\/+$/g, ''),
    query: u.search.replace(/^\?/, ''),
    hash: u.hash.replace(/^#/, '')
  };
}

function appString(a) {
  if (!a) return '';
  return `${a.path}${a.query ? `?${a.query}` : ''}${a.hash ? `#${a.hash}` : ''}`;
}

function currentApp() {
  const a = appFromUrl(new URL(window.location.href));
  if (a) return a;
  return { path: window.location.pathname.replace(/^\/+|\/+$/g, ''), query: window.location.search.replace(/^\?/, ''), hash: window.location.hash.replace(/^#/, '') };
}

/* ---------------- 滚动与锚点 ---------------- */

function scrollToHash(hash, smooth = false) {
  let id = hash;
  try {
    id = decodeURIComponent(hash);
  } catch (e) {
    /* keep raw */
  }
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
  return true;
}

function saveScroll() {
  try {
    history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, '', window.location.href);
  } catch (e) {
    /* ignore */
  }
}

/* ---------------- 渲染 ---------------- */

function targetUrl(result, parsed) {
  const qs = parsed.query ? `?${parsed.query}` : '';
  const hs = parsed.hash ? `#${parsed.hash}` : '';
  if (result.route.name === 'not-found' && parsed.path && parsed.path !== '404.html') {
    return `${BASE}${parsed.path}/${qs}${hs}`;
  }
  return `${BASE}${result.path}${qs}${hs}`;
}

function render(rawApp, { historyMode = 'none', fromPop = false, focus = false, initial = false } = {}) {
  const parsed = splitAppPath(rawApp);
  if (cleanup) {
    try {
      cleanup();
    } catch (err) {
      console.error('[MindCraft] 页面清理失败', err);
    }
    cleanup = null;
  }

  const result = renderRoute(rawApp);
  updateHead(result.meta);
  app.innerHTML = result.html;
  document.body.setAttribute('data-route', result.route.name);
  document.body.classList.toggle('is-home', result.route.name === 'home');
  setActiveNav(result.route.navKey || '');

  const url = targetUrl(result, parsed);
  try {
    if (historyMode === 'push') history.pushState({ scrollY: 0 }, '', url);
    else if (historyMode === 'replace') history.replaceState({ ...(history.state || {}), scrollY: 0 }, '', url);
  } catch (err) {
    /* history 不可用时忽略 */
  }

  window.dispatchEvent(
    new CustomEvent('mindcraft:route-changed', {
      detail: { path: result.path, name: result.route.name, url }
    })
  );

  if (result.mount) {
    try {
      cleanup = result.mount(app) || null;
    } catch (err) {
      console.error('[MindCraft] 页面初始化失败', err);
    }
  }

  if (result.hash) {
    const smooth = !initial && !fromPop && !prefersReducedMotion();
    requestAnimationFrame(() => {
      if (!scrollToHash(result.hash, smooth)) setTimeout(() => scrollToHash(result.hash, false), 120);
    });
  } else if (fromPop) {
    const y = (history.state && history.state.scrollY) || 0;
    requestAnimationFrame(() => window.scrollTo({ top: y, left: 0, behavior: 'instant' }));
  } else if (!initial) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  if (focus) {
    const target = app.querySelector('h1') || app;
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  }
}

function navigate(raw, { replace = false } = {}) {
  const u = resolveUrl(raw);
  const target = appFromUrl(u);
  if (!target) {
    window.location.href = u.href;
    return;
  }
  if (!replace) saveScroll();
  render(appString(target), { historyMode: replace ? 'replace' : 'push', focus: true });
}

/* ---------------- 收藏按钮同步 ---------------- */

function syncFavoriteButtons(slug, added) {
  const label = added ? '取消收藏' : '收藏文章';
  document.querySelectorAll('[data-favorite]').forEach((btn) => {
    if (btn.getAttribute('data-favorite') !== slug) return;
    const currentLabel = btn.getAttribute('aria-label') || '';
    const idx = currentLabel.indexOf('：');
    const titlePart = idx >= 0 ? currentLabel.slice(idx) : '';
    const hasText = Boolean(btn.querySelector('.bookmark-text'));
    btn.classList.toggle('is-active', added);
    btn.setAttribute('aria-pressed', String(added));
    btn.setAttribute('aria-label', `${label}${titlePart}`);
    btn.setAttribute('title', label);
    btn.innerHTML = `${icon(added ? 'bookmarkFill' : 'bookmark')}${hasText ? `<span class="bookmark-text">${added ? '已收藏' : '收藏文章'}</span>` : ''}`;
  });
}

/* ---------------- 全局事件 ---------------- */

function bindGlobalEvents() {
  window.addEventListener('mindcraft:navigate', (e) => {
    const d = e.detail || {};
    navigate(d.path || '', { replace: Boolean(d.replace) });
  });

  window.addEventListener('mindcraft:favorites-changed', (e) => {
    const d = e.detail || {};
    if (d.slug) syncFavoriteButtons(d.slug, Boolean(d.added));
  });

  window.addEventListener('popstate', () => {
    const target = appFromUrl(new URL(window.location.href));
    if (!target) return;
    render(appString(target), { historyMode: 'none', fromPop: true, focus: true });
  });

  document.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-favorite]');
    if (favBtn) {
      e.preventDefault();
      const slug = favBtn.getAttribute('data-favorite');
      if (!slug) return;
      const added = toggleFavorite(slug);
      toast(added ? '已收藏，可在「我的收藏」中查看' : '已取消收藏');
      return;
    }

    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;
    if (link.getAttribute('data-no-router') != null) return;
    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || /^(mailto:|tel:|javascript:)/i.test(rawHref)) return;

    // 同页锚点：只滚动，不重新渲染
    if (rawHref.startsWith('#')) {
      const id = rawHref.slice(1);
      if (!id) return;
      e.preventDefault();
      const smooth = !prefersReducedMotion();
      if (scrollToHash(id, smooth)) {
        try {
          history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}#${encodeURIComponent(id)}`);
        } catch (err) {
          /* ignore */
        }
      }
      return;
    }

    let u;
    try {
      u = new URL(link.href, window.location.href);
    } catch (err) {
      return;
    }
    if (u.origin !== window.location.origin) return;
    const target = appFromUrl(u);
    if (!target) return;
    if (/^(images|assets)\//.test(target.path) || /\.(pdf|png|jpe?g|webp|svg|xml|txt|json|zip)$/i.test(target.path)) return;

    const cur = currentApp();
    if (target.path === cur.path && target.query === cur.query && target.hash) {
      e.preventDefault();
      if (scrollToHash(target.hash, !prefersReducedMotion())) {
        try {
          history.replaceState(history.state, '', `${u.pathname}${u.search}${u.hash}`);
        } catch (err) {
          /* ignore */
        }
      }
      return;
    }

    e.preventDefault();
    navigate(u.pathname + u.search + u.hash);
  });

  // 键盘：Alt+Home 回首页？保持精简。仅处理跳到主内容的焦点；
  const skip = document.querySelector('.skip-link');
  if (skip) {
    skip.addEventListener('click', (e) => {
      e.preventDefault();
      app.focus({ preventScroll: false });
      app.scrollIntoView({ block: 'start' });
    });
  }
}

/* ---------------- 返回顶部 ---------------- */

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const show = window.scrollY > 640;
    btn.hidden = !show;
    btn.classList.toggle('is-visible', show);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    const first = app.querySelector('h1');
    if (first) {
      first.setAttribute('tabindex', '-1');
      first.focus({ preventScroll: true });
    }
  });
  update();
}

/* ---------------- 启动 ---------------- */

function boot() {
  initTheme();
  initHeader();
  initFooter();
  initSearch();
  initBackToTop();
  bindGlobalEvents();
  render(appString(currentApp()), { historyMode: 'none', initial: true });
  document.documentElement.classList.add('is-ready');
}

boot();
