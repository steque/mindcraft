import { escapeHtml } from './utils.js';

const RAW_SVGS = import.meta.glob('../assets/svg/*.svg', { query: '?raw', import: 'default', eager: true });

const DIAGRAMS = {};
for (const [path, raw] of Object.entries(RAW_SVGS)) {
  const name = path.split('/').pop().replace(/\.svg$/, '');
  DIAGRAMS[name] = raw;
}

export const DIAGRAM_INFO = {
  'cognitive-pipeline': {
    title: '图 · 人类认知信息处理流程',
    caption: '信息从感觉登记到判断决策，注意与记忆在其中既是通道，也是瓶颈。'
  },
  'mental-models-map': {
    title: '图 · 思维模型知识地图',
    caption: '按五类核心问题组织的模型库。每个模型只照亮现实的一部分，重要判断需要多模型交叉检查。'
  },
  'first-principles': {
    title: '图 · 第一性原理拆解图',
    caption: '把默认问题拆成客观事实、硬约束与可改变的假设，再自下而上重建方案，并用最小成本实验验证。'
  },
  'second-order': {
    title: '图 · 二阶思维因果链',
    caption: '同一个决定，在立即、二阶与长期三个尺度上可能产生完全不同的后果。'
  },
  'correlation-causation': {
    title: '图 · 相关与因果对比图',
    caption: 'X 与 Y 同时变化，可能是 X 导致 Y、Y 导致 X，也可能是第三个变量 Z 同时影响两者。'
  },
  'bias-taxonomy': {
    title: '图 · 认知偏差分类图',
    caption: '按信息进入、信息解释、自我保护与他人影响四个环节整理常见偏差。分类是学习地图，不是诊断标准。'
  },
  'bayesian-update': {
    title: '图 · 贝叶斯更新示意图',
    caption: '示例：先验 30%，看到“核心客户愿意付定金”后，后验更新为 60%。数值仅为教学示意。'
  },
  'decision-tree': {
    title: '图 · 决策树示意图',
    caption: '把选择、机会、结果与期望值从左到右展开，再从右向左评估，并检查下行风险与可逆性。'
  },
  'feedback-loop': {
    title: '图 · 反馈回路：增强回路与调节回路',
    caption: '增强回路放大变化，调节回路把系统拉回目标附近；延迟让二者都更容易产生震荡。'
  },
  'causal-loop': {
    title: '图 · 系统思考因果回路图',
    caption: '以团队加班为例：短期救火回路与“越忙越乱”的增强回路同时运作。图为示意模型，不是完整现实。'
  },
  'knowledge-transfer': {
    title: '图 · 知识迁移图',
    caption: '从原领域抽象出可迁移的结构，再在新领域中调整、练习，并用反馈修正理解。'
  },
  'forgetting-curve': {
    title: '图 · 学习与记忆曲线',
    caption: '无复习与间隔复习的保持率对比，用于理解间隔效应，而不是精确预测每个人的记忆。'
  },
  metacognition: {
    title: '图 · 元认知流程图',
    caption: '任务前计划、任务中监控、任务后反思，并把反思带回下一次计划与策略。'
  },
  'argument-structure': {
    title: '图 · 逻辑论证结构图',
    caption: '以图尔敏模型展示主张、理由、隐含假设、支撑、限定与反驳，帮助检查论证是否站得住。'
  }
};

export function hasDiagram(name) {
  return Boolean(DIAGRAMS[name]);
}

export function renderDiagram(name) {
  const raw = DIAGRAMS[name];
  if (!raw) return '';
  const info = DIAGRAM_INFO[name] || { title: `图 · ${name}`, caption: '' };
  return `<figure class="diagram-figure" id="diagram-${name}">
    <div class="diagram-scroll" tabindex="0" role="group" aria-label="${escapeHtml(info.title)}，可横向滚动查看">${raw}</div>
    <figcaption><span class="diagram-title">${escapeHtml(info.title)}</span><span class="diagram-caption">${escapeHtml(info.caption)}</span></figcaption>
  </figure>`;
}

function inline(text = '') {
  let s = escapeHtml(text);
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, code) => {
    codes.push(`<code>${code}</code>`);
    return `\u0000CODE${codes.length - 1}\u0000`;
  });
  // 外链
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}${'<span class="sr-only">（在新窗口打开）</span>'}</a>`;
  });
  // 加粗
  s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  // 斜体（不与加粗冲突）
  s = s.replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
  // 还原行内代码
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codes[Number(i)] || '');
  return s;
}

function plainInline(text = '') {
  return String(text)
    .replace(/\*\*([^*]+?)\*\*/g, '$1')
    .replace(/\*([^*]+?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

function joinParagraphLines(lines) {
  let out = '';
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (!out) {
      out = t;
      continue;
    }
    const last = out[out.length - 1];
    const first = t[0];
    const cjk = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/;
    out += cjk.test(last) || cjk.test(first) ? '' : ' ';
  }
  return out;
}

function isBlockStart(line) {
  const t = line.trim();
  return (
    !t ||
    /^##\s+/.test(t) ||
    /^###\s+/.test(t) ||
    /^\{\{diagram:[a-z0-9-]+\}\}$/.test(t) ||
    /^>/.test(t) ||
    /^[-*+]\s+/.test(t) ||
    /^\d+\.\s+/.test(t) ||
    /^\|.+\|/.test(t)
  );
}

function renderTable(rows) {
  const cells = (row) =>
    row
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
  if (rows.length < 2) return '';
  const head = cells(rows[0]);
  const bodyRows = rows.slice(2).map(cells);
  return `<div class="table-wrap"><table>
    <thead><tr>${head.map((h) => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead>
    <tbody>${bodyRows
      .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
      .join('')}</tbody>
  </table></div>`;
}

/**
 * 把文章 Markdown 渲染为 HTML，并生成目录与图表列表。
 * 支持：## / ### 标题、段落、引用、无序/有序列表、表格、加粗、斜体、行内代码、外链、{{diagram:name}}。
 * @returns {{html: string, toc: Array<{id:string,text:string,level:number}>, diagrams: string[]}}
 */
export function renderMarkdown(markdown = '') {
  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const toc = [];
  const diagrams = [];
  let h2 = 0;
  let h3 = 0;
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const t = raw.trim();

    if (!t) {
      i += 1;
      continue;
    }

    const diagramMatch = t.match(/^\{\{diagram:([a-z0-9-]+)\}\}$/);
    if (diagramMatch) {
      const name = diagramMatch[1];
      if (hasDiagram(name)) {
        diagrams.push(name);
        html.push(renderDiagram(name));
      }
      i += 1;
      continue;
    }

    const h2Match = t.match(/^##\s+(.+)$/);
    if (h2Match) {
      h2 += 1;
      h3 = 0;
      const id = `sec-${h2}`;
      const text = plainInline(h2Match[1]);
      toc.push({ id, text, level: 2 });
      html.push(`<h2 id="${id}">${inline(h2Match[1])}</h2>`);
      i += 1;
      continue;
    }

    const h3Match = t.match(/^###\s+(.+)$/);
    if (h3Match) {
      h3 += 1;
      const id = `sec-${h2 || 1}-${h3}`;
      const text = plainInline(h3Match[1]);
      toc.push({ id, text, level: 3 });
      html.push(`<h3 id="${id}">${inline(h3Match[1])}</h3>`);
      i += 1;
      continue;
    }

    // 引用（连续 > 行）
    if (/^>/.test(t)) {
      const quote = [];
      while (i < lines.length && /^>/.test(lines[i].trim())) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      html.push(`<blockquote><p>${inline(joinParagraphLines(quote))}</p></blockquote>`);
      continue;
    }

    // 无序列表
    if (/^[-*+]\s+/.test(t)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i += 1;
      }
      html.push(`<ul>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`);
      continue;
    }

    // 有序列表
    if (/^\d+\.\s+/.test(t)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      html.push(`<ol>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</ol>`);
      continue;
    }

    // 表格
    if (/^\|.+\|/.test(t) && i + 1 < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
      const rows = [];
      while (i < lines.length && /^\|.+\|/.test(lines[i].trim())) {
        rows.push(lines[i].trim());
        i += 1;
      }
      html.push(renderTable(rows));
      continue;
    }

    // 段落：收集直到空行或下一个块开始
    const para = [raw];
    i += 1;
    while (i < lines.length && !isBlockStart(lines[i])) {
      para.push(lines[i]);
      i += 1;
    }
    html.push(`<p>${inline(joinParagraphLines(para))}</p>`);
  }

  return { html: html.join('\n'), toc, diagrams };
}
