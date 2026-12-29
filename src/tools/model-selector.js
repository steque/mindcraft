import { MODELS, MODEL_MAP, PROBLEM_TYPES, PROBLEM_TYPE_MAP } from '../data/models.js';
import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { href, escapeHtml } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm } from './helpers.js';

const TOOL = 'model-selector';
const DEFAULT_STATE = { type: 'choice', text: '' };

function normalizeState(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    type: PROBLEM_TYPE_MAP[s.type] ? s.type : DEFAULT_STATE.type,
    text: typeof s.text === 'string' ? s.text.slice(0, 600) : ''
  };
}

function keywordMatches(text) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  return MODELS.filter((m) => (m.keywords || []).some((k) => clean.includes(k))).map((m) => m.id);
}

function renderResults(state) {
  const type = PROBLEM_TYPE_MAP[state.type] || PROBLEM_TYPES[0];
  const primary = type.models.map((id) => MODEL_MAP[id]).filter(Boolean);
  const extraIds = keywordMatches(state.text).filter((id) => !type.models.includes(id));
  const extra = extraIds.map((id) => MODEL_MAP[id]).filter(Boolean);

  const card = (m, tag) => `<article class="result-card">
    <div class="result-card-head">
      <span class="model-symbol">${escapeHtml(m.symbol)}</span>
      <div>
        <h3>${escapeHtml(m.name)} <small>${escapeHtml(m.en)}</small></h3>
        <p class="result-tag">${escapeHtml(tag)}</p>
      </div>
    </div>
    <p class="result-oneline">${escapeHtml(m.oneLine)}</p>
    <div class="result-grid">
      <div><h4>为什么可能适用</h4><p>${escapeHtml(m.fit[0])}</p></div>
      <div><h4>建议的第一步</h4><p>${escapeHtml(m.steps[0])}</p></div>
      <div><h4>小心它的局限</h4><p>${escapeHtml(m.limits[0])}</p></div>
    </div>
    <div class="result-card-foot">
      <a class="text-link" href="${href(`articles/${m.article}/`)}">阅读「${escapeHtml(m.name)}」详解${icon('arrowRight')}</a>
      <a class="text-link" href="${href('categories/mental-models/')}">更多思维模型</a>
    </div>
  </article>`;

  return `<div class="result-head">
      <p class="eyebrow">SUGGESTED LENSES · 建议视角</p>
      <h3>面对「${escapeHtml(type.label)}」，可以从这几个模型切入</h3>
      <p>${escapeHtml(type.hint)}</p>
    </div>
    <div class="result-list-cards">
      ${primary.map((m) => card(m, '问题类型推荐')).join('')}
      ${extra.map((m) => card(m, '描述中的关键词匹配')).join('')}
    </div>
    <p class="result-disclaimer">${icon('info')} 以上是根据问题类型与关键词给出的学习建议，不是对问题的诊断或结论。重要决定请结合具体事实、专业意见与自身价值排序。</p>`;
}

function buildCopyText(state) {
  const type = PROBLEM_TYPE_MAP[state.type] || PROBLEM_TYPES[0];
  const models = type.models.map((id) => MODEL_MAP[id]).filter(Boolean);
  const lines = [
    `问题类型：${type.label}`,
    state.text ? `我的描述：${state.text.replace(/\s+/g, ' ').trim()}` : '',
    `提示：${type.hint}`,
    '',
    '建议依次尝试的模型：',
    ...models.flatMap((m, i) => [
      `${i + 1}. ${m.name}（${m.en}）：${m.oneLine}`,
      `   第一步：${m.steps[0]}`,
      `   自问：${m.questions[0]}`,
      `   局限：${m.limits[0]}`
    ])
  ];
  return lines.filter((l) => l !== '').join('\n');
}

export function render() {
  return `<section class="tool-card" id="model-selector" data-tool="model-selector" aria-labelledby="tool-model-selector-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">01</span>
        <div>
          <p class="eyebrow">MODEL SELECTOR</p>
          <h2 id="tool-model-selector-title">思维模型选择器</h2>
          <p>描述你正面对的问题，看看哪几种思维模型适合用来拆解它。选择器只提供视角，不替你做决定。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 数据仅保存在本机</span>
    </header>
    <div class="tool-body tool-two-col">
      <form class="tool-form" data-ms-form novalidate>
        <label class="field-label" for="ms-type">这是一个什么类型的问题？</label>
        <div class="chip-options" id="ms-type" role="radiogroup" aria-label="问题类型">
          ${PROBLEM_TYPES.map(
            (p, i) => `<label class="chip-option">
              <input type="radio" name="ms-type" value="${p.id}" ${i === 0 ? 'checked' : ''} />
              <span><strong>${escapeHtml(p.label)}</strong><small>${escapeHtml(p.desc)}</small></span>
            </label>`
          ).join('')}
        </div>
        <label class="field-label" for="ms-text">具体是什么情况？（可选，写一两句即可）</label>
        <textarea id="ms-text" name="text" rows="3" maxlength="600" placeholder="例如：团队投入增加了，但项目进度总是卡在同一环节，不知道问题出在哪。"></textarea>
        <p class="field-hint">描述里出现模型关键词（如“成本”“反复”“风险”“规则”）时，会额外推荐相关模型。</p>
        <div class="tool-actions">
          <button class="btn btn-primary" type="submit">生成建议${icon('arrowRight')}</button>
          <button class="btn btn-secondary" type="button" data-ms-copy>${icon('copy')}复制分析清单</button>
          <button class="btn-utility" type="button" data-ms-clear>${icon('trash')}<span>清空</span></button>
          <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
        </div>
      </form>
      <div class="tool-output" data-ms-result aria-live="polite">${renderResults(DEFAULT_STATE)}</div>
    </div>
    <div class="tool-foot">
      <p>延伸阅读：<a href="${href('categories/mental-models/')}">思维模型栏目</a> · <a href="${href('tools/#decision-analyzer')}">决策分析器</a> · <a href="${href('tools/#first-principles')}">第一性原理分析器</a></p>
    </div>
  </section>`;
}

export function mount(root) {
  const form = root.querySelector('[data-ms-form]');
  const resultEl = root.querySelector('[data-ms-result]');
  const textEl = form.querySelector('#ms-text');
  const flag = form.querySelector('[data-save-flag]');
  let state = normalizeState(loadTool(TOOL, DEFAULT_STATE));

  const write = () => {
    textEl.value = state.text;
    form.querySelectorAll('input[name="ms-type"]').forEach((r) => {
      r.checked = r.value === state.type;
    });
  };
  const refresh = () => {
    resultEl.innerHTML = renderResults(state);
  };
  const persist = () => {
    saveTool(TOOL, state);
    flashSaved(flag);
  };

  write();
  refresh();

  const onChange = () => {
    const picked = form.querySelector('input[name="ms-type"]:checked');
    state = { type: picked ? picked.value : DEFAULT_STATE.type, text: textEl.value.slice(0, 600) };
    persist();
    refresh();
  };
  form.addEventListener('change', onChange);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    onChange();
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  textEl.addEventListener('input', () => {
    state.text = textEl.value.slice(0, 600);
    persist();
    refresh();
  });

  const copyBtn = form.querySelector('[data-ms-copy]');
  if (copyBtn) copyBtn.addEventListener('click', () => copyWithToast(buildCopyText(state), '分析清单已复制'));

  const clearBtn = form.querySelector('[data-ms-clear]');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!safeConfirm('确定要清空选择器里的内容吗？')) return;
      clearTool(TOOL);
      state = { ...DEFAULT_STATE };
      write();
      refresh();
      flashSaved(flag, '已清空');
    });
  }
}

