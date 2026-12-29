import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { href, escapeHtml } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm } from './helpers.js';

const TOOL = 'first-principles';
const TYPES = [
  { id: 'fact', label: '可验证事实', hint: '能查到数据或文献支持' },
  { id: 'constraint', label: '硬约束', hint: '物理、法律、预算、时间等真实边界' },
  { id: 'habit', label: '惯例 / 未验证假设', hint: '“一直都这样”“别人都这么做”' }
];

function defaultState() {
  return {
    problem: '',
    current: '',
    assumptions: [
      { text: '', type: 'habit' },
      { text: '', type: 'habit' },
      { text: '', type: 'habit' }
    ],
    paths: '',
    experiment: ''
  };
}

function normalize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const list = Array.isArray(raw.assumptions)
    ? raw.assumptions
        .filter((a) => a && typeof a === 'object')
        .slice(0, 10)
        .map((a) => ({
          text: typeof a.text === 'string' ? a.text.slice(0, 300) : '',
          type: TYPES.some((t) => t.id === a.type) ? a.type : 'habit'
        }))
    : [];
  while (list.length < 1) list.push({ text: '', type: 'habit' });
  return {
    problem: typeof raw.problem === 'string' ? raw.problem.slice(0, 1500) : '',
    current: typeof raw.current === 'string' ? raw.current.slice(0, 1500) : '',
    assumptions: list,
    paths: typeof raw.paths === 'string' ? raw.paths.slice(0, 2500) : '',
    experiment: typeof raw.experiment === 'string' ? raw.experiment.slice(0, 1500) : ''
  };
}

function stepsDone(state) {
  const hasKept = state.assumptions.some((a) => a.text.trim() && (a.type === 'fact' || a.type === 'constraint'));
  return [
    { id: 1, label: '写清问题', done: Boolean(state.problem.trim()) },
    { id: 2, label: '现有方案', done: Boolean(state.current.trim()) },
    { id: 3, label: '列假设并分类', done: state.assumptions.some((a) => a.text.trim()) },
    { id: 4, label: '保留事实与约束', done: hasKept },
    { id: 5, label: '重建可能路径', done: Boolean(state.paths.trim()) },
    { id: 6, label: '最小验证实验', done: Boolean(state.experiment.trim()) }
  ];
}

function keptHtml(state) {
  const kept = state.assumptions.filter((a) => a.text.trim() && (a.type === 'fact' || a.type === 'constraint'));
  const habits = state.assumptions.filter((a) => a.text.trim() && a.type === 'habit');
  return `<div class="fp-kept-grid">
      <div>
        <h5>保留下来的基本事实与硬约束</h5>
        ${kept.length ? `<ul class="result-list">${kept.map((a) => `<li><span class="fp-type-dot fp-type-${a.type}"></span>${escapeHtml(a.text.trim())}</li>`).join('')}</ul>` : '<p class="result-empty">还没有标记为“事实”或“硬约束”的条目。注意：很多“不可能”其实只是惯例。</p>'}
      </div>
      <div>
        <h5>被识别为惯例 / 待验证假设（可以质疑）</h5>
        ${habits.length ? `<ul class="result-list result-list-muted">${habits.map((a) => `<li>${escapeHtml(a.text.trim())}</li>`).join('')}</ul>` : '<p class="result-empty">没有标为惯例的条目。如果所有假设都像硬约束，值得再检查一遍是否遗漏了可以改变的前提。</p>'}
      </div>
    </div>`;
}

function progressHtml(state) {
  const steps = stepsDone(state);
  const done = steps.filter((s) => s.done).length;
  return `<div class="fp-progress">
      <div class="quiz-progress-text"><span>拆解进度</span><span>已完成 ${done} / ${steps.length} 步</span></div>
      <ol class="fp-steps">
        ${steps.map((s) => `<li class="${s.done ? 'is-done' : ''}"><span>${s.done ? icon('check') : String(s.id).padStart(2, '0')}</span>${escapeHtml(s.label)}</li>`).join('')}
      </ol>
    </div>`;
}

function assumptionRow(a, i) {
  return `<div class="fp-assumption" data-fp-row="${i}">
    <span class="fp-assumption-num">${String(i + 1).padStart(2, '0')}</span>
    <input type="text" maxlength="300" placeholder="写一条当前方案依赖的假设，例如：必须开线下门店才能建立信任" value="${escapeHtml(a.text)}" data-fp-text aria-label="假设 ${i + 1}" />
    <select data-fp-type aria-label="假设 ${i + 1} 的类型">
      ${TYPES.map((t) => `<option value="${t.id}" ${a.type === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
    </select>
    <button type="button" class="icon-btn fp-remove" data-fp-remove="${i}" aria-label="删除这条假设" title="删除这条假设">${icon('trash')}</button>
  </div>`;
}

function copySummary(state) {
  const steps = stepsDone(state);
  const kept = state.assumptions.filter((a) => a.text.trim() && a.type !== 'habit');
  const habits = state.assumptions.filter((a) => a.text.trim() && a.type === 'habit');
  return [
    '第一性原理拆解',
    '',
    `1. 真正要解决的问题：${state.problem.trim() || '（未填写）'}`,
    `2. 当前方案 / 惯例：${state.current.trim() || '（未填写）'}`,
    `3. 基本事实与硬约束：${kept.length ? kept.map((a) => a.text.trim()).join('；') : '（未分类）'}`,
    `4. 惯例 / 待验证假设：${habits.length ? habits.map((a) => a.text.trim()).join('；') : '（无）'}`,
    `5. 从零重建的可能路径：${state.paths.trim() || '（未填写）'}`,
    `6. 最小验证实验：${state.experiment.trim() || '（未填写）'}`,
    '',
    `完成度：${steps.filter((s) => s.done).length} / ${steps.length} 步。注意：拆解不是否定经验，关键假设与成本结构才值得这样重做。`
  ].join('\n');
}

export function render() {
  const s = defaultState();
  return `<section class="tool-card" id="first-principles" data-tool="first-principles" aria-labelledby="tool-first-principles-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">05</span>
        <div>
          <p class="eyebrow">FIRST PRINCIPLES WORKSHEET</p>
          <h2 id="tool-first-principles-title">第一性原理分析器</h2>
          <p>把一个问题拆到基本事实与硬约束，再自下而上重建解法。它适合用来审视关键假设和成本结构，而不是凡事推倒重来。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 数据仅保存在本机</span>
    </header>
    <div class="tool-body tool-two-col fp-layout">
      <form class="tool-form" data-fp-form novalidate>
        <div class="fp-step" data-fp-step>
          <div class="fp-step-head"><span>01</span><h3>真正要解决的问题是什么？</h3></div>
          <p class="field-hint">用一句话写下真正想改善的结果，而不是表面症状。例如：“让新用户在一周内体验到核心价值”，而不是“优化注册流程”。</p>
          <textarea rows="2" maxlength="1500" data-fp-field="problem" aria-label="真正要解决的问题" placeholder="我们真正要解决的是……">${escapeHtml(s.problem)}</textarea>
        </div>
        <div class="fp-step">
          <div class="fp-step-head"><span>02</span><h3>现在大家通常怎么做？</h3></div>
          <p class="field-hint">写下当前方案或行业惯例，以及人们通常给出的理由。</p>
          <textarea rows="3" maxlength="1500" data-fp-field="current" aria-label="当前方案或惯例" placeholder="当前做法是……；常见的理由是……">${escapeHtml(s.current)}</textarea>
        </div>
        <div class="fp-step">
          <div class="fp-step-head"><span>03</span><h3>这个做法依赖哪些假设？逐条分类</h3></div>
          <p class="field-hint">每条假设后面选择它的性质：<strong>可验证事实</strong>（有数据或研究支持）、<strong>硬约束</strong>（物理、法律、预算、时间等真实边界）、<strong>惯例</strong>（“一直都这样”“别人都这么做”）。</p>
          <div class="fp-assumptions" data-fp-assumptions>
            ${s.assumptions.map((a, i) => assumptionRow(a, i)).join('')}
          </div>
          <div class="tool-actions fp-assumption-actions">
            <button type="button" class="btn-utility" data-fp-add>${icon('plus')}<span>添加一条假设</span></button>
          </div>
        </div>
        <div class="fp-step" data-fp-step>
          <div class="fp-step-head"><span>04</span><h3>从零开始，有哪些新路径？</h3></div>
          <p class="field-hint">先看右侧“保留下来的基本事实与硬约束”，暂时把惯例放在一边，问：如果今天从零设计，至少写出 3 条不同的解决路径。</p>
          <textarea rows="4" maxlength="2500" data-fp-field="paths" aria-label="从零重建的可能路径" placeholder="路径一：……&#10;路径二：……&#10;路径三：……">${escapeHtml(s.paths)}</textarea>
        </div>
        <div class="fp-step">
          <div class="fp-step-head"><span>05</span><h3>设计一个 48 小时内可完成的小实验</h3></div>
          <p class="field-hint">选一条成本最低、最能证伪你猜想的路径：要验证什么？花多少时间或钱？看到什么信号算通过？</p>
          <textarea rows="3" maxlength="1500" data-fp-field="experiment" aria-label="最小验证实验" placeholder="我要验证……；成本不超过……；如果看到……，就说明这条路值得继续。">${escapeHtml(s.experiment)}</textarea>
        </div>
        <div class="tool-actions">
          <button type="button" class="btn btn-primary" data-fp-copy>${icon('copy')}复制完整拆解</button>
          <button type="button" class="btn-utility" data-fp-clear>${icon('trash')}<span>清空重新开始</span></button>
          <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
        </div>
      </form>
      <aside class="tool-output fp-aside" aria-live="polite">
        <div data-fp-progress>${progressHtml(s)}</div>
        <div class="fp-reminder">
          <h4>三条提醒</h4>
          <ul>
            <li>“第一性原理”不是否定一切经验。成熟的系统、时间紧迫或缺乏专业知识的领域，沿用可靠惯例通常更高效。</li>
            <li>基本事实本身也会随技术、制度变化，需要持续校准。</li>
            <li>容易低估隐性知识、执行成本与系统惯性——新路径同样要先做小实验。</li>
          </ul>
        </div>
        <div data-fp-kept>${keptHtml(s)}</div>
      </aside>
    </div>
    <div class="tool-foot">
      <p>延伸阅读：<a href="${href('articles/first-principles-thinking/')}">第一性原理思维</a> · <a href="${href('tools/#weekly-practice')}">每周练习：从今天读到的一条新闻里找隐含假设</a></p>
    </div>
  </section>`;
}

export function mount(root) {
  const form = root.querySelector('[data-fp-form]');
  const assumptionsEl = root.querySelector('[data-fp-assumptions]');
  const progressEl = root.querySelector('[data-fp-progress]');
  const keptEl = root.querySelector('[data-fp-kept]');
  const flag = root.querySelector('[data-save-flag]');
  let state = normalize(loadTool(TOOL, null));

  const paintFields = () => {
    form.querySelectorAll('[data-fp-field]').forEach((el) => {
      const key = el.getAttribute('data-fp-field');
      el.value = state[key] || '';
    });
  };

  const paintAssumptions = () => {
    assumptionsEl.innerHTML = state.assumptions.map((a, i) => assumptionRow(a, i)).join('');
  };

  const paintAside = () => {
    progressEl.innerHTML = progressHtml(state);
    keptEl.innerHTML = keptHtml(state);
  };

  const persist = () => {
    saveTool(TOOL, state);
    flashSaved(flag);
  };

  const paintAll = () => {
    paintFields();
    paintAssumptions();
    paintAside();
  };

  paintAll();

  form.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-fp-field]')) {
      const key = t.getAttribute('data-fp-field');
      state[key] = t.value;
      persist();
      progressEl.innerHTML = progressHtml(state);
      return;
    }
    if (t.matches('[data-fp-text]')) {
      const row = t.closest('[data-fp-row]');
      const idx = Number(row.getAttribute('data-fp-row'));
      if (state.assumptions[idx]) {
        state.assumptions[idx].text = t.value;
        persist();
        keptEl.innerHTML = keptHtml(state);
        progressEl.innerHTML = progressHtml(state);
      }
    }
  });

  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-fp-type]')) {
      const row = t.closest('[data-fp-row]');
      const idx = Number(row.getAttribute('data-fp-row'));
      if (state.assumptions[idx]) {
        state.assumptions[idx].type = t.value;
        persist();
        keptEl.innerHTML = keptHtml(state);
        progressEl.innerHTML = progressHtml(state);
      }
    }
  });

  assumptionsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fp-remove]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-fp-remove'));
    if (state.assumptions.length <= 1) {
      state.assumptions[0] = { text: '', type: 'habit' };
    } else {
      state.assumptions.splice(idx, 1);
    }
    persist();
    paintAssumptions();
    paintAside();
  });

  const addBtn = form.querySelector('[data-fp-add]');
  addBtn.addEventListener('click', () => {
    if (state.assumptions.length >= 10) {
      flashSaved(flag, '最多 10 条假设');
      return;
    }
    state.assumptions.push({ text: '', type: 'habit' });
    persist();
    paintAssumptions();
    paintAside();
    const inputs = assumptionsEl.querySelectorAll('[data-fp-text]');
    const last = inputs[inputs.length - 1];
    if (last) last.focus();
  });

  form.querySelector('[data-fp-copy]').addEventListener('click', () => copyWithToast(copySummary(state), '拆解已复制到剪贴板'));

  form.querySelector('[data-fp-clear]').addEventListener('click', () => {
    if (!safeConfirm('确定要清空这份第一性原理拆解吗？此操作无法撤销。')) return;
    clearTool(TOOL);
    state = defaultState();
    paintAll();
    flashSaved(flag, '已清空');
  });
}
