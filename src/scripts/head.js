import { renderMetaHtml } from '../data/seo.js';

/**
 * 客户端路由切换时更新独立页面的 title / description / canonical / OG / JSON-LD。
 */
export function updateHead(meta) {
  if (!meta) return;
  document.head.querySelectorAll('[data-mc-head]').forEach((el) => el.remove());
  const html = renderMetaHtml(meta, { includeTitle: true });
  document.head.insertAdjacentHTML('beforeend', html);
  document.title = meta.title;
}
