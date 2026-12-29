import { ARTICLES } from '../data/articles/index.js';

function normalize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[\s\u3000]+/g, ' ')
    .trim();
}

/**
 * 全站搜索：覆盖标题、摘要、正文、栏目、标签。
 * 多个关键词默认按“同时出现”匹配；若没有结果再放宽为“任一出现”。
 */
export function searchArticles(query = '', { limit = 60 } = {}) {
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(' ').filter(Boolean);

  const docs = ARTICLES.map((a) => {
    const title = normalize(a.title);
    const summary = normalize(a.summary);
    const tags = normalize((a.tags || []).join(' '));
    const category = normalize(`${a.category.name} ${a.category.en}`);
    const body = normalize(a.plainText);
    return { a, title, summary, tags, category, body };
  });

  const scoreDoc = (doc, termsToUse, requireAll) => {
    let total = 0;
    let hitCount = 0;
    let firstBodyIndex = -1;
    for (const t of termsToUse) {
      let s = 0;
      if (doc.title.includes(t)) s += doc.title.startsWith(t) ? 16 : 12;
      if (doc.tags.includes(t)) s += 7;
      if (doc.summary.includes(t)) s += 5;
      if (doc.category.includes(t)) s += 3;
      const idx = doc.body.indexOf(t);
      if (idx >= 0) {
        s += 2;
        const occurrences = doc.body.split(t).length - 1;
        s += Math.min(3, occurrences * 0.4);
        if (firstBodyIndex < 0) firstBodyIndex = idx;
      }
      if (s > 0) hitCount += 1;
      total += s;
    }
    if (requireAll && hitCount < termsToUse.length) return null;
    if (!requireAll && hitCount === 0) return null;
    return { score: total + hitCount, firstBodyIndex };
  };

  let results = docs
    .map((doc) => ({ doc, hit: scoreDoc(doc, terms, true) }))
    .filter((x) => x.hit);
  if (!results.length && terms.length > 1) {
    results = docs
      .map((doc) => ({ doc, hit: scoreDoc(doc, terms, false) }))
      .filter((x) => x.hit);
  }

  results.sort((x, y) => y.hit.score - x.hit.score || (x.doc.a.date < y.doc.a.date ? 1 : -1));

  return results.slice(0, limit).map(({ doc, hit }) => ({
    article: doc.a,
    score: hit.score,
    snippet: makeSnippet(doc, terms, hit.firstBodyIndex)
  }));
}

function makeSnippet(doc, terms, firstBodyIndex) {
  const { a } = doc;
  if (terms.some((t) => doc.summary.includes(t))) return a.summary;
  if (firstBodyIndex >= 0) {
    const start = Math.max(0, firstBodyIndex - 42);
    const end = Math.min(a.plainText.length, firstBodyIndex + 96);
    return `${start > 0 ? '…' : ''}${a.plainText.slice(start, end)}${end < a.plainText.length ? '…' : ''}`;
  }
  return a.summary;
}

export function queryTerms(query = '') {
  return [...new Set(normalize(query).split(' ').filter(Boolean))];
}
