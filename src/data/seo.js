import { SITE } from './site.js';

export const BASE_PATH = '/mindcraft/';
export const SITE_URL = SITE.url;

export function absUrl(path = '') {
  const clean = String(path).replace(/^\/+/, '');
  return new URL(clean, SITE_URL).href;
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(value = '') {
  return String(value).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * 生成页面 meta 数据，供客户端路由与构建期静态预渲染共用。
 * @param {{title?: string, description?: string, path?: string, type?: string, image?: string, jsonLd?: object}} input
 */
export function buildMeta(input = {}) {
  const isHome = input.path === '' || input.path === '/';
  const title = input.title
    ? `${input.title} | MindCraft 认知升级`
    : 'MindCraft · 认知升级｜思维模型与底层逻辑';
  const description = input.description || SITE.description;
  const canonical = absUrl(input.path || '');
  const image = input.image ? absUrl(input.image) : absUrl('images/og-cover.jpg');
  const type = input.type || (isHome ? 'website' : 'article');

  const defaultJsonLd = isHome
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE.nameZh,
          alternateName: SITE.name,
          url: SITE_URL,
          description: SITE.description,
          inLanguage: 'zh-CN',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}search/?q={search_term_string}`,
            'query-input': 'required name=search_term_string'
          },
          publisher: {
            '@type': 'Organization',
            name: 'MindCraft',
            url: SITE_URL
          }
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'MindCraft 认知升级',
          url: SITE_URL,
          logo: absUrl('favicon.svg'),
          sameAs: [SITE.repo]
        }
      ]
    : undefined;

  const jsonLd = input.jsonLd || defaultJsonLd;

  return {
    title,
    description: stripTags(description),
    canonical,
    image,
    type,
    siteName: `${SITE.name} · 认知升级`,
    locale: 'zh_CN',
    robots: input.noindex ? 'noindex, follow' : null,
    jsonLd
  };
}

/** 生成可插入 <head> 的静态标签（构建期与客户端更新共用）。 */
export function renderMetaHtml(meta, { includeTitle = true } = {}) {
  const tags = [];
  if (includeTitle) {
    tags.push(`<title data-mc-head>${escapeHtml(meta.title)}</title>`);
  }
  tags.push(
    `<meta data-mc-head name="description" content="${escapeHtml(meta.description)}" />`,
    `<link data-mc-head rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta data-mc-head property="og:site_name" content="${escapeHtml(meta.siteName)}" />`,
    `<meta data-mc-head property="og:locale" content="${escapeHtml(meta.locale)}" />`,
    `<meta data-mc-head property="og:type" content="${escapeHtml(meta.type)}" />`,
    `<meta data-mc-head property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta data-mc-head property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta data-mc-head property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta data-mc-head property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta data-mc-head name="twitter:card" content="summary_large_image" />`,
    `<meta data-mc-head name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta data-mc-head name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta data-mc-head name="twitter:image" content="${escapeHtml(meta.image)}" />`
  );
  if (meta.robots) {
    tags.push(`<meta data-mc-head name="robots" content="${escapeHtml(meta.robots)}" />`);
  }

  if (meta.jsonLd) {
    const blocks = Array.isArray(meta.jsonLd) ? meta.jsonLd : [meta.jsonLd];
    for (const block of blocks) {
      tags.push(
        `<script data-mc-head type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`
      );
    }
  }
  return tags.join('\n    ');
}
