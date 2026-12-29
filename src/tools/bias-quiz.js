import { QUIZ_QUESTIONS, QUIZ_BIAS_INFO, QUIZ_BANDS } from '../data/tools-data.js';
import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { href, escapeHtml } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { safeConfirm } from './helpers.js';

const TOOL = 'bias-quiz';
const TOTAL = QUIZ_QUESTIONS.length;

function loadAnswers() {
  const raw = loadTool(TOOL, null);
  const out = {};
  if (raw && typeof raw === 'object' && raw.answers && typeof raw.answers === 'object') {
    for (const q of QUIZ_QUESTIONS) {
      const v = raw.answers[q.id];
      if (Number.isInteger(v) && v >= 0 && v < q.options.length) out[q.id] = v;
    }
  }
  return out;
}

function answeredCount(answers) {
  return QUIZ_QUESTIONS.filter((q) => Number.isInteger(answers[q.id])).length;
}

function scoreOf(answers) {
  return QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.answer).length;
}

function progressHtml(index, answers) {
  const answered = answeredCount(answers);
  const pct = Math.round((answered / TOTAL) * 100);
  return `<div class="quiz-progress" aria-label="答题进度">
      <div class="quiz-progress-text"><span>第 <strong>${index + 1}</strong> / ${TOTAL} 题</span><span>已完成 ${answered} 题</span></div>
      <div class="progress-track"><span style="width:${pct}%"></span></div>
    </div>`;
}

function questionView(q, index, answers) {
  return `${progressHtml(index, answers)}
    <form class="quiz-form" data-quiz-form novalidate>
      <fieldset>
        <legend class="quiz-scene">${escapeHtml(q.scene)}</legend>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, i) => `<label class="quiz-option">
                <input type="radio" name="quiz-opt" value="${i}" />
                <span class="quiz-option-key" aria-hidden="true">${'ABCD'[i]}</span>
                <span class="quiz-option-text">${escapeHtml(opt)}</span>
              </label>`
            )
            .join('')}
        </div>
      </fieldset>
      <div class="tool-actions">
        <button class="btn btn-primary" type="submit" data-quiz-submit disabled>确认答案${icon('arrowRight')}</button>
        <span class="field-hint">先凭第一反应作答，再看解析。答案提交后不可修改。</span>
      </div>
    </form>`;
}

function feedbackView(q, index, chosen) {
  const correct = chosen === q.answer;
  const info = QUIZ_BIAS_INFO[q.bias] || { article: null, label: q.bias };
  const isLast = index === TOTAL - 1;
  return `<div class="quiz-feedback ${correct ? 'is-correct' : 'is-wrong'}" role="status" aria-live="polite">
      <div class="quiz-feedback-head">
        <span class="quiz-verdict">${correct ? icon('check') + '回答正确' : icon('info') + '这次没有选对'}</span>
        <span class="quiz-bias-tag">相关偏差：${escapeHtml(info.label)}</span>
      </div>
      <div class="quiz-correct-answer">
        <strong>更合理的做法：</strong>
        <p>${'ABCD'[q.answer]}. ${escapeHtml(q.options[q.answer])}</p>
      </div>
      <div class="quiz-explain-grid">
        <div><h4>为什么</h4><p>${escapeHtml(q.explain)}</p></div>
        <div><h4>背后的机制</h4><p>${escapeHtml(q.mechanism)}</p></div>
        <div><h4>生活中的例子</h4><p>${escapeHtml(q.example)}</p></div>
        <div><h4>可以怎样提醒自己</h4><p>${escapeHtml(q.tip)}</p></div>
      </div>
      <div class="quiz-feedback-foot">
        ${info.article ? `<a class="text-link" href="${href(`articles/${info.article}/`)}">延伸阅读：${escapeHtml(info.label)}${icon('arrowRight')}</a>` : '<span></span>'}
        <button class="btn btn-primary" type="button" data-quiz-next>${isLast ? '查看我的结果' : '下一题'}${icon('arrowRight')}</button>
      </div>
    </div>`;
}

function resultsView(answers) {
  const score = scoreOf(answers);
  const band = QUIZ_BANDS.find((b) => score >= b.min) || QUIZ_BANDS[QUIZ_BANDS.length - 1];
  const wrong = QUIZ_QUESTIONS.filter((q) => answers[q.id] !== q.answer);
  const groups = {};
  for (const q of QUIZ_QUESTIONS) {
    const key = q.bias;
    if (!groups[key]) groups[key] = { total: 0, correct: 0 };
    groups[key].total += 1;
    if (answers[q.id] === q.answer) groups[key].correct += 1;
  }
  const pct = Math.round((score / TOTAL) * 100);
  return `<div class="quiz-result">
      <div class="quiz-result-hero">
        <p class="eyebrow">YOUR RESULT · 本轮结果</p>
        <p class="quiz-score"><strong>${score}</strong><span>/ ${TOTAL} 题</span></p>
        <div class="progress-track"><span style="width:${pct}%"></span></div>
        <h3>${escapeHtml(band.label)}</h3>
        <p>${escapeHtml(band.text)}</p>
      </div>
      <div class="quiz-result-grid">
        <div class="quiz-breakdown">
          <h4>按偏差类型看看</h4>
          <ul class="quiz-breakdown-list">
            ${Object.entries(groups)
              .map(([bias, g]) => {
                const info = QUIZ_BIAS_INFO[bias];
                const label = info ? info.label : bias;
                return `<li>
                  <span class="quiz-breakdown-name">${escapeHtml(label)}</span>
                  <span class="quiz-breakdown-bar"><span style="width:${Math.round((g.correct / g.total) * 100)}%"></span></span>
                  <span class="quiz-breakdown-num">${g.correct} / ${g.total}</span>
                </li>`;
              })
              .join('')}
          </ul>
        </div>
        <div class="quiz-review">
          <h4>${wrong.length ? `值得回看的 ${wrong.length} 道题` : '全部答对'}</h4>
          ${
            wrong.length
              ? `<ul class="quiz-wrong-list">
                  ${wrong
                    .map((q, i) => {
                      const idx = QUIZ_QUESTIONS.indexOf(q);
                      const info = QUIZ_BIAS_INFO[q.bias] || { label: q.bias, article: null };
                      return `<li>
                        <details>
                          <summary><span>第 ${idx + 1} 题 · ${escapeHtml(info.label)}</span>${icon('chevronDown')}</summary>
                          <div class="quiz-review-body">
                            <p class="quiz-review-scene">${escapeHtml(q.scene)}</p>
                            <p><strong>你选了：</strong>${'ABCD'[answers[q.id]]}. ${escapeHtml(q.options[answers[q.id]] || '')}</p>
                            <p><strong>更合理：</strong>${'ABCD'[q.answer]}. ${escapeHtml(q.options[q.answer])}</p>
                            <p><strong>机制：</strong>${escapeHtml(q.mechanism)}</p>
                            <p><strong>提醒：</strong>${escapeHtml(q.tip)}</p>
                            ${info.article ? `<a class="text-link" href="${href(`articles/${info.article}/`)}">阅读相关文章${icon('arrowRight')}</a>` : ''}
                          </div>
                        </details>
                      </li>`;
                    })
                    .join('')}
                </ul>`
              : `<p>这一轮没有错题。不过别急着下结论：知道答案不等于在真实情境中自动做到。可以过几天再测一次，或者把题目里的情境讲给朋友听。</p>`
          }
        </div>
      </div>
      <div class="tool-actions quiz-result-actions">
        <button class="btn btn-primary" type="button" data-quiz-restart>${icon('refresh')}重新测一次</button>
        <span class="field-hint">重新开始会清空本轮作答记录。</span>
      </div>
    </div>`;
}

function renderDefault() {
  return `<div class="quiz-intro">
      <p class="tool-note">${icon('info')} 这是一组关于常见认知偏差的情境练习，不是心理诊断、人格测试或临床测评。分数只说明你在这 16 道题中的选择，不代表聪明程度，也不预测现实表现。</p>
      <p>共 ${TOTAL} 题，大约需要 8–12 分钟。每道题描述一个具体情境，请选择你认为更合理的做法；提交后会立即看到解析与背后的心理机制。进度会自动保存在本机浏览器中。</p>
    </div>`;
}

export function render() {
  const first = QUIZ_QUESTIONS[0];
  return `<section class="tool-card" id="bias-quiz" data-tool="bias-quiz" aria-labelledby="tool-bias-quiz-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">02</span>
        <div>
          <p class="eyebrow">BIAS SELF-CHECK</p>
          <h2 id="tool-bias-quiz-title">认知偏差自测</h2>
          <p>16 道贴近日常与工作的情境题，帮你认识确认偏误、锚定、损失厌恶、过度自信等常见判断陷阱。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 答题进度仅保存在本机</span>
    </header>
    <div class="tool-body">
      <div class="quiz-stage" data-quiz-stage>${renderDefault()}${questionView(first, 0, {})}</div>
    </div>
    <div class="tool-foot">
      <p>延伸阅读：<a href="${href('categories/psychology/')}">心理学栏目</a> · <a href="${href('articles/common-cognitive-biases/')}">常见认知偏差</a> · <a href="${href('tools/#decision-journal')}">用决策日志记录真实判断</a></p>
    </div>
  </section>`;
}

export function mount(root) {
  const stage = root.querySelector('[data-quiz-stage]');
  let answers = loadAnswers();
  let feedbackFor = null;

  const persist = () => {
    saveTool(TOOL, { answers, updatedAt: Date.now() });
  };

  const currentIndex = () => {
    for (let i = 0; i < TOTAL; i++) {
      const q = QUIZ_QUESTIONS[i];
      if (!Number.isInteger(answers[q.id])) return i;
    }
    return -1;
  };

  const bindQuestion = () => {
    const form = stage.querySelector('[data-quiz-form]');
    if (!form) return;
    const submit = form.querySelector('[data-quiz-submit]');
    form.addEventListener('change', () => {
      submit.disabled = !form.querySelector('input[name="quiz-opt"]:checked');
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const picked = form.querySelector('input[name="quiz-opt"]:checked');
      if (!picked) return;
      const idx = currentIndex();
      const q = QUIZ_QUESTIONS[idx];
      if (!q) return;
      answers[q.id] = Number(picked.value);
      feedbackFor = q.id;
      persist();
      renderStage();
      const fb = stage.querySelector('.quiz-feedback');
      if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const renderStage = () => {
    const fbIdx = feedbackFor ? QUIZ_QUESTIONS.findIndex((q) => q.id === feedbackFor) : -1;
    if (fbIdx >= 0 && Number.isInteger(answers[feedbackFor])) {
      const q = QUIZ_QUESTIONS[fbIdx];
      stage.innerHTML = `${progressHtml(fbIdx, answers)}
        <p class="quiz-scene quiz-scene-answered">${escapeHtml(q.scene)}</p>
        ${feedbackView(q, fbIdx, answers[q.id])}`;
      const next = stage.querySelector('[data-quiz-next]');
      if (next) {
        next.addEventListener('click', () => {
          feedbackFor = null;
          renderStage();
          const top = stage.querySelector('.quiz-progress');
          if (top) top.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      return;
    }
    feedbackFor = null;
    const idx = currentIndex();
    if (idx === -1) {
      stage.innerHTML = resultsView(answers);
      bindResult();
      return;
    }
    const q = QUIZ_QUESTIONS[idx];
    const html = (answeredCount(answers) === 0 ? renderDefault() : '') + questionView(q, idx, answers);
    stage.innerHTML = html;
    bindQuestion();
  };

  const bindResult = () => {
    const restart = stage.querySelector('[data-quiz-restart]');
    if (!restart) return;
    restart.addEventListener('click', () => {
      if (!safeConfirm('确定要清空本轮作答并重新开始吗？')) return;
      clearTool(TOOL);
      answers = {};
      feedbackFor = null;
      renderStage();
    });
  };

  renderStage();
}
