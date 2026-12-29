import { CATEGORIES, CATEGORY_MAP } from '../categories.js';
import cognitionArticles from './cognition.js';
import mentalModelsArticles from './mental-models.js';
import underlyingLogicArticles from './underlying-logic.js';
import psychologyArticles from './psychology.js';
import decisionArticles from './decision.js';
import systemsThinkingArticles from './systems-thinking.js';
import learningArticles from './learning.js';
import philosophyArticles from './philosophy.js';
import applicationArticles from './application.js';
import peopleArticles from './people.js';

const RAW = {
  cognition: cognitionArticles,
  'mental-models': mentalModelsArticles,
  'underlying-logic': underlyingLogicArticles,
  psychology: psychologyArticles,
  decision: decisionArticles,
  'systems-thinking': systemsThinkingArticles,
  learning: learningArticles,
  philosophy: philosophyArticles,
  application: applicationArticles,
  people: peopleArticles
};

/** 去掉 Markdown 与图表占位符，得到纯文本，用于字数、摘要与搜索。 */
export function toPlainText(md = '') {
  return md
    .replace(/\{\{diagram:[^}]+\}\}/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/[*_`~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countChinese(text = '') {
  return (text.match(/[\u3400-\u9fff]/g) || []).length;
}

export function estimateReadingMinutes(body = '') {
  const plain = toPlainText(body);
  const cn = countChinese(plain);
  const words = (plain.match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(3, Math.ceil((cn + words * 1.2) / 400));
}

function buildAll() {
  const list = [];
  for (const cat of CATEGORIES) {
    const items = RAW[cat.id] || [];
    items.forEach((raw, index) => {
      const plain = toPlainText(raw.body);
      const wordCount = countChinese(plain) + Math.round((plain.match(/[A-Za-z0-9]+/g) || []).length * 0.6);
      const diagramMatch = [...raw.body.matchAll(/\{\{diagram:([a-z0-9-]+)\}\}/g)].map((m) => m[1]);
      list.push({
        ...raw,
        categoryId: cat.id,
        category: cat,
        indexInCategory: index,
        readingMinutes: estimateReadingMinutes(raw.body),
        wordCount,
        plainText: plain,
        diagrams: [...new Set([...(raw.diagrams || []), ...diagramMatch])],
        updated: raw.updated || raw.date
      });
    });
  }
  return list;
}

export const ARTICLES = buildAll();
export const ARTICLE_MAP = Object.fromEntries(ARTICLES.map((a) => [a.slug, a]));

export const getArticle = (slug) => ARTICLE_MAP[slug] || null;
export const getCategoryArticles = (categoryId) => ARTICLES.filter((a) => a.categoryId === categoryId);
export const getCategoryById = (id) => CATEGORY_MAP[id] || null;

export function getCategoryCount(id) {
  return ARTICLES.filter((a) => a.categoryId === id).length;
}

export const ALL_TAGS = (() => {
  const map = new Map();
  for (const a of ARTICLES) {
    for (const tag of a.tags || []) map.set(tag, (map.get(tag) || 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
})();

/** 同栏目内的上一篇 / 下一篇（按栏目顺序）。 */
export function getAdjacentArticles(article) {
  const list = getCategoryArticles(article.categoryId);
  const i = list.findIndex((a) => a.slug === article.slug);
  return {
    prev: i > 0 ? list[i - 1] : null,
    next: i >= 0 && i < list.length - 1 ? list[i + 1] : null
  };
}

/** 相关文章：优先显式指定，其次同标签，再次同栏目。 */
export function getRelatedArticles(article, limit = 3) {
  const pool = ARTICLES.filter((a) => a.slug !== article.slug);
  const explicit = (article.related || []).map((slug) => pool.find((a) => a.slug === slug)).filter(Boolean);
  const scored = pool
    .filter((a) => !explicit.some((e) => e.slug === a.slug))
    .map((a) => {
      const shared = (a.tags || []).filter((t) => (article.tags || []).includes(t)).length;
      const sameCat = a.categoryId === article.categoryId ? 1.2 : 0;
      return { a, score: shared * 2 + sameCat };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score || (x.a.date < y.a.date ? 1 : -1));
  return [...explicit, ...scored.map((x) => x.a)].slice(0, limit);
}

/** 所有标签按使用频次排序，并可限制数量。 */
export function getTopTags(limit = 20) {
  return ALL_TAGS.slice(0, limit);
}

/** 首页深度文章：跨栏目选取，兼顾主题分布。 */
export const FEATURED_SLUGS = [
  'first-principles-thinking',
  'confirmation-bias',
  'bayesian-thinking',
  'what-is-systems-thinking',
  'spaced-repetition-retrieval',
  'julia-galef-scout-mindset'
];

export const HISTORY_ERA = [
  { year: '1763', text: '贝叶斯定理在作者身后发表，最初用于反推原因的概率。' },
  { year: '1885', text: '艾宾浩斯用无意义音节研究遗忘，开启实验记忆研究。' },
  { year: '1955', text: '西蒙提出“有限理性”，挑战完全理性的经济人假设。' },
  { year: '1974', text: '特沃斯基与卡尼曼在《科学》发表启发式与偏差研究。' },
  { year: '1979', text: '前景理论发表，解释人们如何按参照点感受得失。' },
  { year: '1990', text: '圣吉《第五项修炼》把系统思考带入组织学习。' },
  { year: '2002', text: '卡尼曼因将心理学研究引入经济学获得诺贝尔经济学奖。' },
  { year: '2008', text: '梅多斯遗著《系统之美》出版，成为系统思考经典入门。' }
];
