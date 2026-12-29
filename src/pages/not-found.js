import { buildMeta } from '../data/seo.js';
import { href } from '../scripts/utils.js';
import { icon } from '../components/icons.js';

export function render() {
  const html = `
  <section class="not-found-page">
    <div class="container not-found-inner">
      <p class="not-found-code" aria-hidden="true">404</p>
      <p class="eyebrow">LOST IN THOUGHT · 页面未找到</p>
      <h1 class="page-title">这条思路，暂时走不通。</h1>
      <p class="page-lead">你访问的页面可能已经移动、被重命名，或者从未存在。不妨回到一个更可靠的起点：</p>
      <div class="not-found-actions">
        <a class="btn btn-primary" href="${href('')}">返回首页${icon('arrowRight')}</a>
        <a class="btn btn-secondary" href="${href('articles/')}">浏览全部文章</a>
      </div>
      <div class="not-found-links">
        <p>或者从这些入口继续：</p>
        <div>
          <a href="${href('categories/cognition/')}">认知基础</a>
          <a href="${href('categories/mental-models/')}">思维模型</a>
          <a href="${href('tools/')}">认知工具实验室</a>
          <a href="${href('books/')}">书籍与资源</a>
        </div>
      </div>
    </div>
  </section>`;

  const meta = buildMeta({
    title: '页面未找到（404）',
    description: '你访问的页面不存在。返回 MindCraft 首页，继续探索认知科学、思维模型与决策工具。',
    path: '404.html',
    type: 'website',
    noindex: true
  });

  return { html, meta };
}
