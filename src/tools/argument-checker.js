import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { href, escapeHtml, debounce } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm, escapeLines } from './helpers.js';

const TOOL = 'argument-checker';
const FIELD_MAX = { claim: 300, reasons: 2000, assumptions: 1500, evidence: 2000, objection: 2000 };
const CERTAINTY = /(肯定|一定|必然|绝对|从来|永远|所有人|每个人|毫无例外|完全会|根本不会|100%)/g;
const CAUSAL = /(导致|造成|使得|证明了?|说明)/g;

const FIELDS = [
  { id: 'claim', label: '你的主张（结论）', placeholder: '例如：远程办公一定会降低团队创新能力。', hint: '用一句话说清你想让别人接受的结论。', rows: 2 },
  { id: 'reasons', label: '支持理由（每行一条）', placeholder: '因为远程沟通不如面对面顺畅……', hint: '每条理由写一行，尽量让它直接支撑结论。', rows: 3 },
  { id: 'assumptions', label: '隐含假设 / 前提（每行一条，可选）', placeholder: '创新主要来自跨部门面对面交流……', hint: '从理由到结论，中间必须默认什么？', rows: 2 },
  { id: 'evidence', label: '证据与来源（每行一条，可选）', placeholder: '某调查显示……（注明样本与出处）', hint: '区分“数据/研究/实例”与“个人感觉”。', rows: 3 },
  { id: 'objection', label: '最强的反方论证或反例（可选）', placeholder: '反方最强版本：……；在这个条件下结论不成立：……', hint: '先找出对方最合理的版本，再回应它。', rows: 2 }
];

const SAMPLE = {
  claim: '远程办公一定会降低团队的创新能力。',
  reasons: '远程沟通不如面对面顺畅。\n远程让跨部门交流变少。',
  assumptions: '创新主要来自跨部门的面对面交流。\n沟通效率低就等于创新能力低。',
  evidence: '某调查显示，部分员工远程办公后非正式交流减少（需要注意样本与行业）。',
  objection: '一些分布式团队通过异步协作与定期线下聚会保持了很强的创新产出；沟通方式变化不等于创新必然下降。'
};

function defaultState() {
  return { claim: '', reasons: '', assumptions: '', evidence: '', objection: '' };
}

function normalize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const out = {};
  for (const key of Object.keys(base)) out[key] = typeof raw[key] === 'string' ? raw[key].slice(0, FIELD_MAX[key]) : '';
  return out;
}

function findWords(text, re) {
  const found = new Set();
  String(text || '').replace(re, (m) => {
    found.add(m);
    return m;
  });
  return [...found];
}

export function analyze(state) {
  const claim = state.claim.trim();
  const reasons = escapeLines(state.reasons);
  const assumptions = escapeLines(state.assumptions);
  const evidence = escapeLines(state.evidence);
  const objection = escapeLines(state.objection);
  const checks = [];
  const add = (level, title, text) => checks.push({ level, title, text });

  const certainty = findWords(`${claim}\n${state.reasons}`, CERTAINTY);
  if (certainty.length) {
    add('warn', `出现绝对化措辞：${certainty.map((w) => `「${w}」`).join('、')}`, '绝对化表述很容易被一个反例推翻。试着加入限定范围或概率，例如“在……条件下”“多数情况下”“更可能”。');
  } else if (claim) {
    add('ok', '主张没有明显的绝对化措辞', '如果它本身是一个普遍性断言，仍要检查你是否给出了必要的限定条件。');
  }

  if (claim && claim.length < 8) {
    add('warn', '主张可能不够具体', '太短的主张往往含义模糊。试着写清对象、范围与判断标准，让别人能准确知道你在说什么。');
  }

  if (!reasons.length) add('warn', '还没有支持理由', '没有理由的主张只是断言。至少补充两条相对独立的理由，并说明它们各自怎样支持结论。');
  else if (reasons.length === 1) add('tip', '只有 1 条理由', '一条理由一旦被推翻，整个论证就悬空了。试着再找一条独立的支持，或说明它为什么足以单独成立。');
  else add('ok', `列出了 ${reasons.length} 条理由`, '检查一下这些理由是相互独立的，还是只是同一句话的不同说法。');

  const causal = findWords(state.reasons, CAUSAL);
  if (causal.length) {
    add('tip', `理由中出现因果或证明类表述：${causal.map((w) => `「${w}」`).join('、')}`, '相关性不等于因果，单一案例也不能“证明”普遍结论。问自己：有没有替代解释？有没有对照或机制证据？');
  }

  if (!evidence.length) add('warn', '没有列出证据或来源', '理由只是你的推断。补上数据、研究、实例或权威来源，并注明适用条件；找不到证据时，承认它仍是假设。');
  else if (reasons.length && evidence.length < reasons.length) add('tip', `证据（${evidence.length} 条）少于理由（${reasons.length} 条）`, '看看哪条理由目前只有断言、没有支撑，优先补上它。');
  else add('ok', `列出了 ${evidence.length} 条证据`, '再检查一下证据的来源是否可靠、是否被断章取义，以及它是否直接支持这条理由。');

  if (!assumptions.length) add('warn', '还没有写出隐含假设', '从理由到结论之间，通常默认了一些没明说的前提。把它们写出来，往往能发现论证最脆弱的地方。');
  else add('ok', `写下了 ${assumptions.length} 条隐含假设`, '逐条问：它是可核实的事实、价值判断，还是尚未证实的推测？');

  if (!objection.length) add('warn', '还没有考虑反方或反例', '试着写出“如果这个结论是错的，最可能因为什么”。如果完全找不到反例，可能只是你还没认真找。');
  else add('ok', '考虑了反方论证或反例', '确认你回应的是对方最强的版本，而不是一个容易驳倒的稻草人。');

  const warnCount = checks.filter((c) => c.level === 'warn').length;
  const tipCount = checks.filter((c) => c.level === 'tip').length;
  const structure = [
    { key: '主张', value: claim ? [claim] : [], empty: '（还没有写主张）' },
    { key: '理由', value: reasons, empty: '（还没有列出理由）' },
    { key: '支撑 / 证据', value: evidence, empty: '（还没有列出证据）' },
    { key: '隐含假设', value: assumptions, empty: '（还没有写出隐含假设）' },
    { key: '限定', value: certainty.length ? [`注意：文中含绝对化措辞「${certainty.join('」「')}」，可考虑改成有范围的表述`] : claim ? ['当前没有明显的绝对化措辞；如需更严谨，可补充适用条件或概率'] : [], empty: '' },
    { key: '反驳', value: objection, empty: '（还没有考虑反方）' }
  ];

  return {
    checks,
    structure,
    warnCount,
    tipCount,
    summary: !claim
      ? ''
      : warnCount === 0
        ? '结构上已经比较完整，但请记住：论证形式完整不等于结论正确。'
        : `还有 ${warnCount} 处值得补强${tipCount ? `、${tipCount} 处可以再打磨` : ''}。`
  };
}

const LEVEL_ICON = { ok: 'check', warn: 'info', tip: 'edit' };

function analysisHtml(state) {
  const result = analyze(state);
  if (!state.claim.trim()) {
    return `<div class="result-empty-state">
        <div class="empty-mark">${icon('layers')}</div>
        <h4>写下你的主张与理由，开始检查</h4>
        <p>检查器会用图尔敏论证模型的几个要素——主张、理由、证据、隐含假设、限定与反驳——提示可以补强的地方。</p>
        <p class="field-hint">它使用简单的文字启发式规则，不能判断论证在逻辑上是否有效，也不能替代领域知识与批判性讨论。</p>
      </div>`;
  }
  return `<div class="arg-summary">
      <p class="eyebrow">ARGUMENT CHECK · 论证体检参考</p>
      <h4>${result.warnCount === 0 ? '结构上已经比较完整' : `发现 ${result.warnCount} 处值得补强`}</h4>
      <p>${escapeHtml(result.summary)}</p>
      <p class="result-disclaimer">${icon('info')} 以下提示来自关键词与结构规则的自动检查，只能提醒常见疏漏，不判定你的论证“正确”或“错误”。</p>
    </div>
    <ul class="arg-checks">
      ${result.checks
        .map(
          (c) => `<li class="arg-check arg-check-${c.level}">
            <span class="arg-check-icon">${icon(LEVEL_ICON[c.level])}</span>
            <div><strong>${escapeHtml(c.title)}</strong><p>${escapeHtml(c.text)}</p></div>
          </li>`
        )
        .join('')}
    </ul>
    <div class="arg-structure">
      <h4>用图尔敏模型整理你的论证</h4>
      <dl>
        ${result.structure
          .map(
            (s) => `<div><dt>${escapeHtml(s.key)}</dt><dd>${
              s.value.length ? `<ul class="result-list">${s.value.map((v) => `<li>${escapeHtml(v)}</li>`).join('')}</ul>` : `<span class="result-empty">${escapeHtml(s.empty)}</span>`
            }</dd></div>`
          )
          .join('')}
      </dl>
    </div>
    <div class="arg-next">
      <h4>下一步可以做什么</h4>
      <ol>
        <li>把“隐含假设”逐条标成事实、价值判断或推测，先核实最关键的那条。</li>
        <li>为你的主张写出最强的反方版本，再决定要修正主张、补充限定，还是坚持并回应。</li>
        <li>如果这是一个重要判断，把它记进 <a href="${href('tools/#decision-journal')}">决策日志</a>，等结果出现后再复盘。</li>
      </ol>
    </div>`;
}

function copySummary(state) {
  const result = analyze(state);
  const lines = [
    '论证检查（参考）',
    '',
    ...result.structure.map((s) => `${s.key}：${s.value.length ? s.value.join('；') : '（未填写）'}`),
    '',
    `检查提示（${result.warnCount} 处待补强）：`,
    ...result.checks.map((c) => `- [${c.level === 'ok' ? '通过' : c.level === 'warn' ? '待补强' : '可打磨'}] ${c.title}：${c.text}`),
    '',
    '说明：以上为简单的结构与关键词检查，不判定论证的逻辑有效性。'
  ];
  return lines.join('\n');
}

function fieldHtml(f, value) {
  return `<div class="field">
    <label class="field-label" for="arg-${f.id}">${escapeHtml(f.label)}</label>
    <textarea id="arg-${f.id}" rows="${f.rows}" maxlength="${FIELD_MAX[f.id]}" data-arg-field="${f.id}" placeholder="${escapeHtml(f.placeholder)}" ${f.id === 'claim' ? 'data-arg-claim' : ''}>${escapeHtml(value)}</textarea>
    <p class="field-hint">${escapeHtml(f.hint)}</p>
  </div>`;
}

export function render() {
  const s = defaultState();
  return `<section class="tool-card" id="argument-checker" data-tool="argument-checker" aria-labelledby="tool-argument-checker-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">07</span>
        <div>
          <p class="eyebrow">ARGUMENT CHECKER</p>
          <h2 id="tool-argument-checker-title">逻辑论证检查器</h2>
          <p>把一个论证拆成主张、理由、隐含假设、证据与反驳，检查常见疏漏。它帮你更有条理地审视自己的论证，而不是替你判定对错。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 数据仅保存在本机</span>
    </header>
    <div class="tool-body tool-two-col">
      <form class="tool-form" data-arg-form novalidate>
        ${FIELDS.map((f) => fieldHtml(f, s[f.id])).join('')}
        <div class="tool-actions">
          <button type="submit" class="btn btn-primary">${icon('spark')}检查这个论证</button>
          <button type="button" class="btn-utility" data-arg-sample>${icon('edit')}<span>填入示例</span></button>
          <button type="button" class="btn-utility" data-arg-copy>${icon('copy')}<span>复制检查结果</span></button>
          <button type="button" class="btn-utility" data-arg-clear>${icon('trash')}<span>清空</span></button>
          <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
        </div>
      </form>
      <div class="tool-output" data-arg-result aria-live="polite">${analysisHtml(s)}</div>
    </div>
    <div class="tool-foot">
      <p>延伸阅读：<a href="${href('articles/argument-structure/')}">论证结构</a> · <a href="${href('articles/logical-fallacies/')}">常见逻辑谬误</a> · <a href="${href('articles/what-is-critical-thinking/')}">什么是批判性思维</a></p>
    </div>
  </section>`;
}

export function mount(root) {
  const form = root.querySelector('[data-arg-form]');
  const resultEl = root.querySelector('[data-arg-result]');
  const flag = root.querySelector('[data-save-flag]');
  let state = normalize(loadTool(TOOL, null));

  const paintFields = () => {
    form.querySelectorAll('[data-arg-field]').forEach((el) => {
      el.value = state[el.getAttribute('data-arg-field')] || '';
    });
  };

  const persist = () => {
    saveTool(TOOL, state);
    flashSaved(flag);
  };

  paintFields();
  resultEl.innerHTML = analysisHtml(state);

  const refreshSoon = debounce(() => {
    resultEl.innerHTML = analysisHtml(state);
  }, 220);

  form.addEventListener('input', (e) => {
    const el = e.target.closest('[data-arg-field]');
    if (!el) return;
    const key = el.getAttribute('data-arg-field');
    state[key] = el.value.slice(0, FIELD_MAX[key]);
    persist();
    refreshSoon();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    refreshSoon.cancel && refreshSoon.cancel();
    resultEl.innerHTML = analysisHtml(state);
    if (!state.claim.trim()) {
      const claim = form.querySelector('[data-arg-claim]');
      if (claim) claim.focus();
      return;
    }
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  form.querySelector('[data-arg-sample]').addEventListener('click', () => {
    if ((state.claim || state.reasons) && !safeConfirm('填入示例会覆盖当前内容，确定继续吗？')) return;
    state = { ...SAMPLE };
    paintFields();
    persist();
    resultEl.innerHTML = analysisHtml(state);
  });

  form.querySelector('[data-arg-copy]').addEventListener('click', () => {
    if (!state.claim.trim()) {
      flashSaved(flag, '还没有可复制的内容');
      return;
    }
    copyWithToast(copySummary(state), '检查结果已复制');
  });

  form.querySelector('[data-arg-clear]').addEventListener('click', () => {
    if (!state.claim && !state.reasons && !state.assumptions && !state.evidence && !state.objection) return;
    if (!safeConfirm('确定要清空论证检查器的内容吗？')) return;
    clearTool(TOOL);
    state = defaultState();
    paintFields();
    resultEl.innerHTML = analysisHtml(state);
    flashSaved(flag, '已清空');
  });
}
