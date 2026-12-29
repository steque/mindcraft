#!/usr/bin/env node
/**
 * 内容质量自检：栏目数量、文章数量、正文字数、图表占位符、参考文献 id 等。
 * 运行：npm run check:content
 */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CATEGORIES } from '../src/data/categories.js';
import { ARTICLES, toPlainText, countChinese } from '../src/data/articles/index.js';
import { REFERENCES } from '../src/data/references.js';
import { BOOKS } from '../src/data/books.js';
import { MODELS } from '../src/data/models.js';
import { QUIZ_QUESTIONS, WEEKLY_EXERCISES } from '../src/data/tools-data.js';

const root = resolve(import.meta.dirname, '..');
const errors = [];
const warnings = [];

if (ARTICLES.length < 55) errors.push(`文章总数不足：${ARTICLES.length} < 55`);
if (ARTICLES.length !== 60) warnings.push(`文章总数为 ${ARTICLES.length}（预期 60）`);

for (const cat of CATEGORIES) {
  const list = ARTICLES.filter((a) => a.categoryId === cat.id);
  if (list.length < 5) errors.push(`栏目 ${cat.name} 只有 ${list.length} 篇文章`);
  console.log(`\n【${String(cat.order).padStart(2, '0')} ${cat.name}】${list.length} 篇`);
  for (const a of list) {
    const cn = countChinese(toPlainText(a.body));
    const h2 = (a.body.match(/^##\s+/gm) || []).length;
    const diagrams = [...a.body.matchAll(/\{\{diagram:([a-z0-9-]+)\}\}/g)].map((m) => m[1]);
    const refsOk = (a.refs || []).every((id) => REFERENCES[id]);
    const missingRefs = (a.refs || []).filter((id) => !REFERENCES[id]);
    const flag = [];
    if (cn < 1500) { errors.push(`${a.slug} 正文汉字 ${cn} < 1500`); flag.push('字数不足'); }
    if (cn > 2900) warnings.push(`${a.slug} 正文汉字 ${cn} 偏长`);
    if (h2 < 6) errors.push(`${a.slug} 只有 ${h2} 个二级标题`);
    if (!refsOk) errors.push(`${a.slug} 引用了不存在的参考文献：${missingRefs.join(', ')}`);
    if ((a.refs || []).length < 3) errors.push(`${a.slug} 参考文献少于 3 条`);
    if (!Array.isArray(a.takeaways) || a.takeaways.length !== 3) errors.push(`${a.slug} takeaways 不是 3 条`);
    if (!Array.isArray(a.tags) || a.tags.length < 3) errors.push(`${a.slug} tags 少于 3 个`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) errors.push(`${a.slug} 日期格式错误 ${a.date}`);
    for (const d of diagrams) {
      if (!existsSync(join(root, 'src', 'assets', 'svg', `${d}.svg`))) errors.push(`${a.slug} 图表 ${d}.svg 不存在`);
    }
    if (diagrams.length === 0) warnings.push(`${a.slug} 没有内嵌图表`);
    if (/^#\s+/m.test(a.body)) errors.push(`${a.slug} 正文含一级标题`);
    console.log(`  - ${a.slug.padEnd(36)} ${String(cn).padStart(4)} 字 | ${h2} 节 | ${diagrams.join(',') || '无图'} | refs ${(a.refs || []).length}${flag.length ? ' | ' + flag.join(' ') : ''}`);
  }
}

const slugs = ARTICLES.map((a) => a.slug);
const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
if (dupes.length) errors.push(`重复 slug：${[...new Set(dupes)].join(', ')}`);

console.log(`\n书目：${BOOKS.length} 本；模型：${MODELS.length} 个；自测题：${QUIZ_QUESTIONS.length} 题；每周练习：${WEEKLY_EXERCISES.length} 个`);
for (const b of BOOKS) {
  const missing = (b.related || []).filter((s) => !slugs.includes(s));
  if (missing.length) errors.push(`书目 ${b.id} 关联了不存在的文章：${missing.join(', ')}`);
}
for (const m of MODELS) {
  if (!slugs.includes(m.article)) errors.push(`模型 ${m.id} 关联了不存在的文章：${m.article}`);
}
const totalRefsUsed = new Set(ARTICLES.flatMap((a) => a.refs || []));
console.log(`引用到的不同参考文献：${totalRefsUsed.size} / ${Object.keys(REFERENCES).length}`);

if (warnings.length) {
  console.log(`\n提示（${warnings.length}）：`);
  warnings.forEach((w) => console.log('  ! ' + w));
}
if (errors.length) {
  console.error(`\n发现 ${errors.length} 个错误：`);
  errors.forEach((e) => console.error('  ✗ ' + e));
  process.exit(1);
}
console.log('\n✓ 内容自检全部通过');
