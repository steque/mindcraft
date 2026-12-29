import { NAV_ITEMS } from '../data/site.js';
import { href } from '../scripts/utils.js';
import { getFavorites } from '../scripts/store.js';
import { icon } from './icons.js';

const NAV_KEYS = [
  'home',
  'category:cognition',
  'category:mental-models',
  'category:underlying-logic',
  'category:psychology',
  'category:decision',
  'category:systems-thinking',
  'category:learning',
  'category:application',
  'books',
  'tools'
];

export function brandMark(compact = false) {
  return `<span class="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 40 40" width="36" height="36" fill="none">
      <rect x="2" y="2" width="36" height="36" rx="9" fill="currentColor"/>
      <path d="M11 12.5h7.2c2.1 0 3.3 1 3.3 2.8v12c0-1.5-1.2-2.4-3.3-2.4H11V12.5Z" fill="#F7F7F3"/>
      <path d="M29 12.5h-7.2c-2.1 0-3.3 1-3.3 2.8v12c0-1.5 1.2-2.4 3.3-2.4H29V12.5Z" fill="#F7F7F3" fill-opacity="0.86"/>
      <circle cx="20" cy="9.2" r="1.8" fill="#D58A52"/>
      ${compact ? '' : '<path d="M9 10.5 11 10M31 10.5 29 10" stroke="#C6A66A" stroke-width="1.5" stroke-linecap="round"/>'}
    </svg>
  </span>`;
}

export function renderHeader() {
  const nav = NAV_ITEMS.map(
    (item, i) => `<a class="nav-link" href="${href(item.href)}" data-nav="${NAV_KEYS[i]}">${item.label}</a>`
  ).join('');

  const drawerNav = NAV_ITEMS.map(
    (item, i) => `<a class="drawer-link" href="${href(item.href)}" data-nav="${NAV_KEYS[i]}">
      <span class="drawer-num">${String(i + 1).padStart(2, '0')}</span><span>${item.label}</span>${icon('chevronRight')}
    </a>`
  ).join('');

  return `<div class="header-inner">
    <a class="brand" href="${href('')}" aria-label="MindCraft 认知升级首页">
      ${brandMark()}
      <span class="brand-text">
        <span class="brand-name">MindCraft</span>
        <span class="brand-sub">认知升级 · 思维模型与底层逻辑</span>
      </span>
    </a>
    <nav class="main-nav" aria-label="主导航">${nav}</nav>
    <div class="header-actions">
      <button class="icon-btn" type="button" data-action="open-search" aria-label="搜索全站" title="搜索（按 / 键）">${icon('search')}</button>
      <a class="icon-btn fav-link" href="${href('favorites/')}" aria-label="我的收藏" title="我的收藏">
        ${icon('bookmark')}<span class="fav-count" data-fav-count hidden>0</span>
      </a>
      <button class="icon-btn theme-btn" type="button" data-action="toggle-theme" aria-label="切换深色模式" title="切换深色 / 浅色模式">${icon('moon')}</button>
      <button class="icon-btn menu-btn" type="button" data-action="toggle-menu" aria-label="打开导航菜单" aria-expanded="false" aria-controls="mobile-drawer">${icon('menu')}</button>
    </div>
  </div>
  <div class="mobile-drawer" id="mobile-drawer" hidden>
    <nav class="drawer-nav" aria-label="移动端导航">${drawerNav}</nav>
    <div class="drawer-extra">
      <a href="${href('articles/')}">全部文章</a>
      <a href="${href('favorites/')}">我的收藏</a>
      <a href="${href('about/')}">关于 MindCraft</a>
    </div>
    <button class="drawer-search" type="button" data-action="open-search">${icon('search')}<span>搜索文章、栏目与标签</span></button>
  </div>`;
}

export function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  header.innerHTML = renderHeader();

  const menuBtn = header.querySelector('[data-action="toggle-menu"]');
  const drawer = header.querySelector('#mobile-drawer');

  const setMenu = (open) => {
    drawer.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    menuBtn.innerHTML = icon(open ? 'close' : 'menu');
    header.classList.toggle('is-menu-open', open);
    document.body.classList.toggle('menu-open', open);
  };

  menuBtn.addEventListener('click', () => setMenu(drawer.hidden));
  header.addEventListener('click', (e) => {
    const searchBtn = e.target.closest('[data-action="open-search"]');
    if (searchBtn) {
      setMenu(false);
      window.dispatchEvent(new CustomEvent('mindcraft:open-search'));
    }
    const themeBtn = e.target.closest('[data-action="toggle-theme"]');
    if (themeBtn) {
      import('../scripts/theme.js').then((m) => m.toggleTheme());
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!drawer.hidden && !e.composedPath().includes(header)) setMenu(false);
  });

  window.addEventListener('mindcraft:route-changed', () => setMenu(false));

  window.addEventListener('mindcraft:theme-changed', (e) => {
    const btn = header.querySelector('.theme-btn');
    if (!btn) return;
    const dark = e.detail.theme === 'dark';
    btn.innerHTML = icon(dark ? 'sun' : 'moon');
    btn.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
  });

  updateFavCount();
  syncThemeIcon();
  window.addEventListener('mindcraft:favorites-changed', updateFavCount);
}

function syncThemeIcon() {
  const btn = document.querySelector('#site-header .theme-btn');
  if (!btn) return;
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.innerHTML = icon(dark ? 'sun' : 'moon');
  btn.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
}

export function updateFavCount() {
  const count = getFavorites().length;
  document.querySelectorAll('[data-fav-count]').forEach((el) => {
    if (count > 0) {
      el.hidden = false;
      el.textContent = count > 99 ? '99+' : String(count);
    } else {
      el.hidden = true;
    }
  });
}

export function setActiveNav(key) {
  document.querySelectorAll('#site-header [data-nav]').forEach((el) => {
    const active = el.getAttribute('data-nav') === key;
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}
