import { CATEGORIES, getCategory } from './data/categories.js';
import { ARTICLES, getArticle } from './data/articles/index.js';
import { BOOKS } from './data/books.js';
import { buildMeta } from './data/seo.js';
import * as homePage from './pages/home.js';
import * as articlesPage from './pages/articles.js';
import * as articlePage from './pages/article.js';
import * as categoryPage from './pages/category.js';
import * as toolsPage from './pages/tools.js';
import * as booksPage from './pages/books.js';
import * as aboutPage from './pages/about.js';
import * as searchPage from './pages/search.js';
import * as favoritesPage from './pages/favorites.js';
import * as notFoundPage from './pages/not-found.js';

/** 把“articles/foo/?q=1#sec”拆成 { path, query, hash }，供路由与预渲染共用。 */
export function splitAppPath(input = '') {
  let rest = String(input || '').trim();
  rest = rest.replace(/^[a-z]+:\/\/[^/]+/i, '');
  let hash = '';
  const hashIdx = rest.indexOf('#');
  if (hashIdx >= 0) {
    hash = rest.slice(hashIdx + 1);
    rest = rest.slice(0, hashIdx);
  }
  let query = '';
  const queryIdx = rest.indexOf('?');
  if (queryIdx >= 0) {
    query = rest.slice(queryIdx + 1);
    rest = rest.slice(0, queryIdx);
  }
  return { path: rest.replace(/^\/+|\/+$/g, ''), query, hash };
}

/** 把应用内路径解析为路由对象。 */
export function matchRoute(path = '') {
  const clean = String(path || '').replace(/^\/+|\/+$/g, '');
  const seg = clean ? clean.split('/') : [];

  if (clean === '' || clean === 'index.html') return { name: 'home', key: 'home', path: '', navKey: 'home' };
  if (clean === '404.html') return { name: 'not-found', key: '404', path: '404.html', navKey: '' };
  if (seg.length === 1) {
    const one = seg[0];
    if (one === 'articles') return { name: 'articles', key: 'articles', path: 'articles/', navKey: '' };
    if (one === 'tools') return { name: 'tools', key: 'tools', path: 'tools/', navKey: 'tools' };
    if (one === 'books') return { name: 'books', key: 'books', path: 'books/', navKey: 'books' };
    if (one === 'about') return { name: 'about', key: 'about', path: 'about/', navKey: '' };
    if (one === 'search') return { name: 'search', key: 'search', path: 'search/', navKey: '' };
    if (one === 'favorites') return { name: 'favorites', key: 'favorites', path: 'favorites/', navKey: '' };
    return null;
  }
  if (seg.length === 2) {
    if (seg[0] === 'articles' && getArticle(seg[1])) return { name: 'article', key: 'article', slug: seg[1], path: `articles/${seg[1]}/`, navKey: '' };
    if (seg[0] === 'categories' && getCategory(seg[1])) {
      return { name: 'category', key: 'category', slug: seg[1], path: `categories/${seg[1]}/`, navKey: `category:${seg[1]}` };
    }
  }
  return null;
}

/**
 * 根据应用内路径（可带查询串与 hash）渲染页面数据。
 * 返回 { html, meta, mount, route, path, query, hash }；未知路径返回 404 页面。
 */
export function renderRoute(input = '') {
  const { path, query, hash } = splitAppPath(input);
  const params = new URLSearchParams(query);
  const ctx = { query: params, params, hash };
  let route = matchRoute(path);
  let page = null;

  if (route) {
    switch (route.name) {
      case 'home':
        page = homePage.render();
        break;
      case 'articles':
        page = articlesPage.render(ctx);
        break;
      case 'article':
        page = articlePage.render(route.slug);
        break;
      case 'category':
        page = categoryPage.render(route.slug, ctx);
        break;
      case 'tools':
        page = toolsPage.render(ctx);
        break;
      case 'books':
        page = booksPage.render(ctx);
        break;
      case 'about':
        page = aboutPage.render(ctx);
        break;
      case 'search':
        page = searchPage.render(ctx);
        break;
      case 'favorites':
        page = favoritesPage.render(ctx);
        break;
      case 'not-found':
        page = notFoundPage.render();
        break;
      default:
        page = null;
    }
  }

  if (!route || !page) {
    route = { name: 'not-found', key: '404', path: '404.html', navKey: '' };
    page = notFoundPage.render();
  }

  return {
    route,
    path: route.path,
    query,
    hash,
    html: page.html,
    meta: page.meta,
    mount: page.mount || null
  };
}

/** 预渲染的规范路由清单（不含 404.html 的替代路径）。 */
export function getStaticRoutes() {
  const routes = [{ path: '' }, { path: 'articles/' }];
  for (const c of CATEGORIES) routes.push({ path: `categories/${c.id}/` });
  for (const a of ARTICLES) routes.push({ path: `articles/${a.slug}/` });
  routes.push({ path: 'tools/' }, { path: 'books/' }, { path: 'about/' }, { path: 'search/' }, { path: 'favorites/' });
  return routes;
}

export { CATEGORIES, ARTICLES, BOOKS, buildMeta };
