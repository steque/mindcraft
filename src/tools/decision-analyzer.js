import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { href, escapeHtml, clamp } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm } from './helpers.js';

const TOOL = 'decision-analyzer';
const LETTERS = 'ABCD';
const REVERSIBLE = [
  { id: 'easy', label: '容易撤回或调整' },
  { id: 'partial', label: '部分可逆，有代价' },
  { id: 'hard', label: '几乎不可逆' }
];

function blankOption(i = 0) {
  return { name: '', benefit: 6, probability: 60, loss: 4, reversible: 'partial', i };
}

function defaultState() {
  return {
    question: '',
    options: [blankOption(0), blankOption(1), blankOption(2)],
    assumptions: ''
  };
}

function normalize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const rawOpts = Array.isArray(raw.options) ? raw.options.slice(0, 4) : [];
  const options = rawOpts.map((o, i) => ({
    name: typeof o.name === 'string' ? o.name.slice(0, 60) : '',
    benefit: clamp(Math.round(Number(o.benefit) || 0), 1, 10),
    probability: clamp(Math.round(Number(o.probability) || 0), 0, 100),
    loss: clamp(Math.round(Number(o.loss) || 0), 1, 10),
    reversible: REVERSIBLE.some((r) => r.id === o.reversible) ? o.reversible : 'partial'
  }));
  while (options.length < 2) options.push(blankOption(options.length));
  return {
    question: typeof raw.question === 'string' ? raw.question.slice(0, 300) : '',
    options: options.map((o, i) => ({ ...o, i })),
    assumptions: typeof raw.assumptions === 'string' ? raw.assumptions.slice(0, 1200) : ''
  };
}

/** 期望值参考分：收益 × 概率 − 损失 × (1 − 概率)，范围约 -10 到 10。 */
export function expectedValue(o) {
  const p = clamp(Number(o.probability) || 0, 0, 100) / 100;
  const b = clamp(Number(o.benefit) || 0, 0, 10);
  const l = clamp(Number(o.loss) || 0, 0, 10);
  return b * p - l * (1 - p);
}

function fmt(n) {
  const v = Math.round(n * 10) / 10;
  return `${v > 0 ? '+' : ''}${v.toFixed(1)}`;
}

function ranking(state) {
  return state.options
    .map((o, i) => ({
      ...o,
      label: (o.name || '').trim() || `选项 ${LETTERS[i]}`,
      ev: expectedValue(o)
    }))
    .sort((a, b) => b.ev - a.ev);
}

function renderVerdict(state) {
  const ranked = ranking(state);
  const [top, second] = ranked;
  const named = state.options.filter((o) => (o.name || '').trim());
  if (named.length < 2) {
    return `<p class="result-empty">先在左侧至少填写两个选项的名称，再来看参考结果。</p>`;
  }
  const gap = top.ev - second.ev;
  const hard = top.reversible === 'hard';
  const close = gap < 0.8;
  return `<div class="da-verdict">
      <p class="eyebrow">REFERENCE ONLY · 参考结果</p>
      <h4>按你填写的数字，期望值最高的是「${escapeHtml(top.label)}」</h4>
      <p>期望值参考分为 <strong>${fmt(top.ev)}</strong>${close ? `，但与前一名「${escapeHtml(second.label)}」（${fmt(second.ev)}）非常接近，排序并不稳定。` : `，比第二名「${escapeHtml(second.label)}」（${fmt(second.ev)}）高 ${gap.toFixed(1)} 分。`}</p>
      ${hard && !close ? `<p class="da-warning">${icon('info')} 得分最高的选项几乎不可逆。在不确定性下，可逆性往往比多出的零点几分更值得考虑：能否先做小规模试验，或保留退路？</p>` : ''}
      ${(top.probability === 0 || top.probability === 100 || second.probability === 0 || second.probability === 100) ? `<p class="da-warning">${icon('info')} 你把某个概率填成了 0% 或 100%。现实中的判断很少如此确定，建议给极端值留一点余地。</p>` : ''}
      <p>这个分数只是把你输入的主观估计做了算术整理，不是自动决策，也没有考虑你没想到的因素。</p>
    </div>`;
}

function renderResult(state) {
  const ranked = ranking(state);
  const leader = ranked[0];
  const maxAbs = Math.max(1, ...ranked.map((r) => Math.abs(r.ev)));
  return `${renderVerdict(state)}
    <ul class="da-ranking">
      ${ranked
        .map(
          (r, idx) => `<li class="da-rank-item">
            <div class="da-rank-head">
              <span class="da-rank-pos">${idx + 1}</span>
              <strong>${escapeHtml(r.label)}</strong>
              <span class="da-rank-ev">${fmt(r.ev)}</span>
            </div>
            <div class="da-rank-bar"><span class="${r.ev < 0 ? 'is-neg' : ''}" style="width:${Math.round((Math.abs(r.ev) / maxAbs) * 100)}%"></span></div>
            <p class="da-rank-meta">收益 ${r.benefit} × ${r.probability}% − 损失 ${r.loss} × ${100 - r.probability}% · ${escapeHtml(REVERSIBLE.find((x) => x.id === r.reversible).label)}</p>
          </li>`
        )
        .join('')}
    </ul>
    <div class="da-next-steps">
      <h4>算完之后，再问自己三件事</h4>
      <ol>
        <li>如果「${escapeHtml(leader.label)}」彻底失败，最坏情况是什么？我能否承受，或提前设好退出条件？</li>
        <li>排序所依赖的最关键假设是什么？什么新信息出现时，我愿意重新排序？</li>
        <li>有没有一个成本更低的试验，可以先用小代价验证「${escapeHtml(leader.label)}」？</li>
      </ol>
    </div>`;
}

function optionRow(o, index) {
  const removable = index >= 2;
  return `<div class="da-option" data-option-index="${index}">
    <div class="da-option-head">
      <span class="da-option-letter">${LETTERS[index]}</span>
      <label class="sr-only" for="da-name-${index}">选项 ${LETTERS[index]} 名称</label>
      <input id="da-name-${index}" class="da-name" type="text" maxlength="60" placeholder="例如：留在现在的岗位 / 接受新 offer" value="${escapeHtml(o.name)}" data-field="name" />
      ${removable ? `<button type="button" class="icon-btn da-remove" data-remove-option="${index}" aria-label="删除选项 ${LETTERS[index]}" title="删除这个选项">${icon('trash')}</button>` : ''}
    </div>
    <div class="da-option-grid">
      <label class="da-slider"><span>潜在收益 <output data-out="benefit">${o.benefit}</output> / 10</span>
        <input type="range" min="1" max="10" step="1" value="${o.benefit}" data-field="benefit" />
      </label>
      <label class="da-slider"><span>达成概率 <output data-out="probability">${o.probability}%</output></span>
        <input type="range" min="0" max="100" step="5" value="${o.probability}" data-field="probability" />
      </label>
      <label class="da-slider"><span>失败时损失 <output data-out="loss">${o.loss}</output> / 10</span>
        <input type="range" min="1" max="10" step="1" value="${o.loss}" data-field="loss" />
      </label>
      <label class="da-select"><span>可逆性</span>
        <select data-field="reversible">
          ${REVERSIBLE.map((r) => `<option value="${r.id}" ${o.reversible === r.id ? 'selected' : ''}>${r.label}</option>`).join('')}
        </select>
      </label>
    </div>
  </div>`;
}

function buildSummary(state) {
  const ranked = ranking(state);
  const lines = [
    '决策分析（参考）',
    state.question.trim() ? `问题：${state.question.trim()}` : '',
    '',
    '选项排序：',
    ...ranked.map((r, i) => `${i + 1}. ${r.label} —— 收益 ${r.benefit}/10，概率 ${r.probability}%，损失 ${r.loss}/10，可逆性：${REVERSIBLE.find((x) => x.id === r.reversible).label}，期望值参考分 ${fmt(r.ev)}`),
    '',
    state.assumptions.trim() ? `关键假设与可能改变判断的信息：\n${state.assumptions.trim()}` : '',
    '',
    '说明：期望值参考分 = 收益 × 概率 − 损失 × (1 − 概率)，仅是对主观估计的算术整理，不是自动决策。'
  ];
  return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n');
}

export function render() {
  const s = defaultState();
  return `<section class="tool-card" id="decision-analyzer" data-tool="decision-analyzer" aria-labelledby="tool-decision-analyzer-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">03</span>
        <div>
          <p class="eyebrow">DECISION ANALYZER</p>
          <h2 id="tool-decision-analyzer-title">决策分析器</h2>
          <p>把几个选项的收益、概率、损失与可逆性摊开写下来，减少“只凭感觉”与“只盯好处”。它帮你整理思路，不替你做决定。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 数据仅保存在本机</span>
    </header>
    <div class="tool-body tool-two-col">
      <form class="tool-form" data-da-form novalidate>
        <label class="field-label" for="da-question">你要决定的问题</label>
        <input id="da-question" type="text" maxlength="300" placeholder="例如：要不要接受一份薪资更高但需要频繁出差的工作？" value="${escapeHtml(s.question)}" data-da-question />
        <div class="da-options" data-da-options>
          ${s.options.map((o, i) => optionRow(o, i)).join('')}
        </div>
        <div class="tool-actions da-options-actions">
          <button type="button" class="btn-utility" data-add-option>${icon('plus')}<span>添加选项（最多 4 个）</span></button>
        </div>
        <label class="field-label" for="da-assumptions">关键假设：哪些信息一旦改变，排序也可能改变？</label>
        <textarea id="da-assumptions" rows="3" maxlength="1200" placeholder="例如：新岗位的行业前景、自己能否适应出差节奏、家庭成员的支持程度……" data-da-assumptions>${escapeHtml(s.assumptions)}</textarea>
        <div class="tool-actions">
          <button type="button" class="btn btn-primary" data-da-copy>${icon('copy')}复制分析摘要</button>
          <button type="button" class="btn-utility" data-da-clear>${icon('trash')}<span>清空重新开始</span></button>
          <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
        </div>
      </form>
      <div class="tool-output" data-da-result aria-live="polite">${renderResult(s)}</div>
    </div>
    <div class="tool-foot">
      <p>想要更完整的决策流程？试试 <a href="${href('tools/#decision-journal')}">决策日志</a>，或阅读 <a href="${href('categories/decision/')}">决策思维栏目</a>。</p>
    </div>
  </section>`;
}

export function mount(root) {
  const form = root.querySelector('[data-da-form]');
  const optionsEl = root.querySelector('[data-da-options]');
  const resultEl = root.querySelector('[data-da-result]');
  const qEl = root.querySelector('[data-da-question]');
  const assumptionsEl = root.querySelector('[data-da-assumptions]');
  const addBtn = root.querySelector('[data-add-option]');
  const flag = root.querySelector('[data-save-flag]');
  const clearBtn = root.querySelector('[data-da-clear]');
  const copyBtn = root.querySelector('[data-da-copy]');
  let state = normalize(loadTool(TOOL, null));

  const paintEditor = () => {
    qEl.value = state.question;
    assumptionsEl.value = state.assumptions;
    optionsEl.innerHTML = state.options.map((o, i) => optionRow(o, i)).join('');
    addBtn.disabled = state.options.length >= 4;
    syncSliders();
  };

  const syncSliders = () => {
    optionsEl.querySelectorAll('.da-option').forEach((row) => {
      const o = state.options[Number(row.getAttribute('data-option-index'))];
      if (!o) return;
      row.querySelectorAll('input[type="range"]').forEach((inp) => {
        const out = row.querySelector(`[data-out="${inp.getAttribute('data-field')}"]`);
        if (out) out.textContent = inp.getAttribute('data-field') === 'probability' ? `${inp.value}%` : inp.value;
        if (inp.getAttribute('data-field') === 'probability') inp.setAttribute('aria-valuetext', `${inp.value}%`);
      });
    });
  };

  const persist = () => {
    saveTool(TOOL, state);
    flashSaved(flag);
  };

  const updateResult = () => {
    resultEl.innerHTML = renderResult(state);
  };

  const paintAll = () => {
    paintEditor();
    updateResult();
  };

  paintAll();

  form.addEventListener('input', (e) => {
    const target = e.target;
    const field = target.getAttribute && target.getAttribute('data-field');
    if (target === qEl) {
      state.question = target.value.slice(0, 300);
      persist();
      return;
    }
    if (target === assumptionsEl) {
      state.assumptions = target.value.slice(0, 1200);
      persist();
      return;
    }
    if (!field) return;
    const row = target.closest('.da-option');
    if (!row) return;
    const o = state.options[Number(row.getAttribute('data-option-index'))];
    if (!o) return;
    if (field === 'name') o.name = target.value.slice(0, 60);
    else if (field === 'benefit') o.benefit = clamp(Number(target.value) || 1, 1, 10);
    else if (field === 'probability') o.probability = clamp(Number(target.value) || 0, 0, 100);
    else if (field === 'loss') o.loss = clamp(Number(target.value) || 1, 1, 10);
    else if (field === 'reversible') o.reversible = target.value;
    syncSliders();
    persist();
    updateResult();
  });

  form.addEventListener('change', (e) => {
    const field = e.target.getAttribute && e.target.getAttribute('data-field');
    if (field === 'reversible') {
      const row = e.target.closest('.da-option');
      const o = state.options[Number(row.getAttribute('data-option-index'))];
      if (o) {
        o.reversible = e.target.value;
        persist();
        updateResult();
      }
    }
  });

  form.addEventListener('click', (e) => {
    const remove = e.target.closest('[data-remove-option]');
    if (!remove) return;
    const idx = Number(remove.getAttribute('data-remove-option'));
    if (state.options.length <= 2 || !state.options[idx]) return;
    state.options.splice(idx, 1);
    state.options = state.options.map((o, i) => ({ ...o, i }));
    persist();
    paintAll();
  });

  addBtn.addEventListener('click', () => {
    if (state.options.length >= 4) return;
    state.options.push(blankOption(state.options.length));
    state.options = state.options.map((o, i) => ({ ...o, i }));
    persist();
    paintAll();
    const rows = optionsEl.querySelectorAll('.da-option');
    const last = rows[rows.length - 1];
    const nameInput = last && last.querySelector('.da-name');
    if (nameInput) nameInput.focus();
  });

  copyBtn.addEventListener('click', () => copyWithToast(buildSummary(state), '分析摘要已复制'));

  clearBtn.addEventListener('click', () => {
    if (!safeConfirm('确定要清空这个分析器里的内容吗？')) return;
    clearTool(TOOL);
    state = defaultState();
    paintAll();
    flashSaved(flag, '已清空');
  });
}
