import { renderRoute, getStaticRoutes } from './render-route.js';
import { renderHeader } from './components/header.js';
import { renderFooter } from './components/footer.js';
import { renderMetaHtml } from './data/seo.js';
import { SITE } from './data/site.js';
import { ARTICLES } from './data/articles/index.js';

export { renderHeader, renderFooter, SITE };

/** 返回全部需要在构建期预渲染的页面（含 404）。仅由 scripts/build-static.mjs 通过 Vite SSR 调用。 */
export function getStaticPages() {
  const routes = [...getStaticRoutes(), { path: '404.html' }];
  return routes.map((r) => {
    const page = renderRoute(r.path);
    return {
      path: r.path,
      html: page.html,
      metaHtml: renderMetaHtml(page.meta),
      meta: page.meta
    };
  });
}

export function getSitemapPaths() {
  return getStaticRoutes()
    .map((r) => r.path)
    .filter((p) => p !== 'search/' && p !== 'favorites/' && p !== '404.html');
}

export function getLatestArticleUpdate() {
  return ARTICLES.reduce((max, a) => (a.updated && a.updated > max ? a.updated : max), '');
}
