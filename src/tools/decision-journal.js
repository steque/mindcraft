import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { uid, todayISO, formatDate, href, escapeHtml, downloadText } from '../scripts/utils.js';
import { toast } from '../components/toast.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm } from './helpers.js';

const TOOL = 'decision-journal';
const SCORES = [1, 2, 3, 4, 5];

function normalize(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e) => e && typeof e === 'object' && typeof e.title === 'string')
    .map((e) => ({
      id: typeof e.id === 'string' ? e.id : uid('dj'),
      title: e.title.slice(0, 120),
      date: typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : todayISO(),
      situation: typeof e.situation === 'string' ? e.situation.slice(0, 2000) : '',
      expected: typeof e.expected === 'string' ? e.expected.slice(0, 2000) : '',
      confidence: Number.isFinite(Number(e.confidence)) ? Math.max(0, Math.min(100, Math.round(Number(e.confidence)))) : 60,
      assumptions: typeof e.assumptions === 'string' ? e.assumptions.slice(0, 1200) : '',
      reviewDate: typeof e.reviewDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.reviewDate) ? e.reviewDate : '',
      review: e.review && typeof e.review === 'object'
        ? {
            outcome: typeof e.review.outcome === 'string' ? e.review.outcome.slice(0, 2000) : '',
            outcomeScore: Number(e.review.outcomeScore) || 3,
            processScore: Number(e.review.processScore) || 3,
            lesson: typeof e.review.lesson === 'string' ? e.review.lesson.slice(0, 2000) : '',
            reviewedAt: e.review.reviewedAt || null
          }
        : null,
      createdAt: e.createdAt || Date.now()
    }));
}

function scoreLabel(n) {
  return ['很差', '较差', '一般', '不错', '很好'][n - 1] || '一般';
}

function mismatchNote(r) {
  if (r.outcomeScore >= 4 && r.processScore <= 2) return '结果不错，但过程有漏洞：这次可能运气帮了忙。别急着把做法当成经验。';
  if (r.outcomeScore <= 2 && r.processScore >= 4) return '结果不理想，但决策过程在当时的信息下是合理的。把“坏结果”与“坏决策”分开，复盘哪里可以改进，而不是否定整套方法。';
  if (r.outcomeScore <= 2 && r.processScore <= 2) return '结果与过程都不理想。重点找出当时忽略了哪条信息、哪个假设，以及下次用什么规则提醒自己。';
  if (r.outcomeScore >= 4 && r.processScore >= 4) return '好过程带来好结果，但仍要分清哪些是能力、哪些是时机与运气。';
  return '结果与过程大致相符。继续保持记录，时间会帮你看出自己的判断模式。';
}

function stats(entries) {
  const reviewed = entries.filter((e) => e.review).length;
  return { total: entries.length, reviewed, pending: entries.length - reviewed };
}

function entryHtml(e, reviewingId) {
  const today = todayISO();
  const isReviewing = reviewingId === e.id;
  const due = !e.review && e.reviewDate && e.reviewDate <= today;
  const r = e.review;
  return `<article class="journal-entry ${r ? 'is-reviewed' : 'is-pending'}" data-entry-id="${escapeHtml(e.id)}">
    <header class="journal-entry-head">
      <div>
        <div class="journal-meta">
          <span class="journal-date">${icon('clock')} 决策于 ${formatDate(e.date)}</span>
          <span class="journal-state ${r ? 'is-done' : due ? 'is-due' : ''}">${r ? '已复盘' : due ? '已到复盘日期，待复盘' : '待复盘'}</span>
        </div>
        <h3>${escapeHtml(e.title)}</h3>
      </div>
      <div class="journal-entry-actions">
        <button type="button" class="btn-utility" data-journal-review="${escapeHtml(e.id)}">${icon(r ? 'edit' : 'check')}<span>${r ? '编辑复盘' : '记录复盘'}</span></button>
        <button type="button" class="icon-btn journal-delete" data-journal-delete="${escapeHtml(e.id)}" aria-label="删除决策记录：${escapeHtml(e.title)}" title="删除这条记录">${icon('trash')}</button>
      </div>
    </header>
    <div class="journal-entry-grid">
      <div><h4>情境与选项</h4><p class="journal-text">${e.situation ? escapeHtml(e.situation).replace(/\n/g, '<br/>') : '<em>未填写</em>'}</p></div>
      <div><h4>当时的预期与把握</h4><p class="journal-text">${escapeHtml(e.expected).replace(/\n/g, '<br/>')}</p><p class="journal-confidence">把握程度：<strong>${e.confidence}%</strong></p></div>
      <div><h4>关键假设 / 会改变判断的信息</h4><p class="journal-text">${e.assumptions ? escapeHtml(e.assumptions).replace(/\n/g, '<br/>') : '<em>未填写</em>'}</p></div>
      ${e.reviewDate ? `<div><h4>计划复盘日期</h4><p class="journal-text">${formatDate(e.reviewDate)}</p></div>` : ''}
    </div>
    ${
      r
        ? `<section class="journal-review-result">
            <div class="journal-review-head">
              <h4>复盘记录</h4>
              <div class="journal-scores">
                <span>结果 <strong>${r.outcomeScore}</strong> / 5（${scoreLabel(r.outcomeScore)}）</span>
                <span>决策过程 <strong>${r.processScore}</strong> / 5（${scoreLabel(r.processScore)}）</span>
              </div>
            </div>
            <p class="journal-text">${escapeHtml(r.outcome).replace(/\n/g, '<br/>')}</p>
            ${r.lesson ? `<p class="journal-lesson"><strong>下次可以怎样做：</strong>${escapeHtml(r.lesson).replace(/\n/g, '<br/>')}</p>` : ''}
            <p class="journal-insight">${icon('info')} ${mismatchNote(r)}</p>
          </section>`
        : ''
    }
    ${
      isReviewing
        ? `<form class="journal-review-form" data-journal-form="${escapeHtml(e.id)}" novalidate>
            <h4>${r ? '更新复盘' : '记录复盘'}：把结果与决策质量分开评价</h4>
            <label class="field-label" for="jr-outcome-${escapeHtml(e.id)}">实际发生了什么？</label>
            <textarea id="jr-outcome-${escapeHtml(e.id)}" name="outcome" rows="3" maxlength="2000" placeholder="写下实际结果，以及其中哪些因素在你的预期之内、哪些出乎意料。">${r ? escapeHtml(r.outcome) : ''}</textarea>
            <div class="journal-score-fields">
              <label class="da-select"><span>结果评分：</span>
                <select name="outcomeScore">${SCORES.map((n) => `<option value="${n}" ${r && r.outcomeScore === n ? 'selected' : ''}>${n} · ${scoreLabel(n)}</option>`).join('')}</select>
              </label>
              <label class="da-select"><span>当时决策过程评分：</span>
                <select name="processScore">${SCORES.map((n) => `<option value="${n}" ${r && r.processScore === n ? 'selected' : ''}>${n} · ${scoreLabel(n)}</option>`).join('')}</select>
              </label>
            </div>
            <label class="field-label" for="jr-lesson-${escapeHtml(e.id)}">下次可以怎样做？</label>
            <textarea id="jr-lesson-${escapeHtml(e.id)}" name="lesson" rows="2" maxlength="2000" placeholder="把教训写成一条具体规则或提醒，而不是“下次注意”。">${r ? escapeHtml(r.lesson) : ''}</textarea>
            <p class="field-hint">复盘是评价“在当时可获得的信息下，决策过程是否合理”，而不是用结果好坏给决策打分。</p>
            <div class="tool-actions">
              <button type="submit" class="btn btn-primary btn-small">${icon('save')}保存复盘</button>
              <button type="button" class="btn-utility" data-journal-cancel>取消</button>
            </div>
          </form>`
        : ''
    }
  </article>`;
}

function listHtml(entries, reviewingId) {
  if (!entries.length) {
    return `<div class="empty-state journal-empty">
      <div class="empty-mark">${icon('book')}</div>
      <h3>还没有决策记录</h3>
      <p>从一件正在犹豫的小事开始：写下你当时的选项、预期和把握。等结果出现后再回来复盘，你会更清楚地看到自己的判断模式。</p>
    </div>`;
  }
  const sorted = [...entries].sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : b.createdAt - a.createdAt));
  return sorted.map((e) => entryHtml(e, reviewingId)).join('');
}

function toMarkdown(entries) {
  const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
  const lines = ['# 我的决策日志', '', `导出时间：${todayISO()}`, ''];
  for (const e of sorted) {
    lines.push(`## ${e.title}（${e.date}）`, '');
    if (e.situation) lines.push(`- 情境与选项：${e.situation.replace(/\n+/g, ' / ')}`);
    lines.push(`- 当时的预期（把握 ${e.confidence}%）：${e.expected.replace(/\n+/g, ' / ')}`);
    if (e.assumptions) lines.push(`- 关键假设：${e.assumptions.replace(/\n+/g, ' / ')}`);
    if (e.reviewDate) lines.push(`- 计划复盘日期：${e.reviewDate}`);
    if (e.review) {
      lines.push(`- 复盘：${e.review.outcome.replace(/\n+/g, ' / ')}`);
      lines.push(`- 结果评分：${e.review.outcomeScore}/5；决策过程评分：${e.review.processScore}/5`);
      if (e.review.lesson) lines.push(`- 下次可以怎样做：${e.review.lesson.replace(/\n+/g, ' / ')}`);
    } else {
      lines.push('- 复盘：待完成');
    }
    lines.push('');
  }
  return lines.join('\n');
}

function renderSummary(entries) {
  const st = stats(entries);
  return `共 <strong>${st.total}</strong> 条记录 · 待复盘 <strong>${st.pending}</strong> 条 · 已复盘 <strong>${st.reviewed}</strong> 条`;
}

export function render() {
  const today = todayISO();
  return `<section class="tool-card" id="decision-journal" data-tool="decision-journal" aria-labelledby="tool-decision-journal-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">04</span>
        <div>
          <p class="eyebrow">DECISION JOURNAL</p>
          <h2 id="tool-decision-journal-title">决策日志</h2>
          <p>在结果出现之前，记下你的选项、预期和把握；等结果出来，再分开评价“结果”与“当时的决策过程”。这是训练判断力最朴素也最有效的方法。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 记录仅保存在本机浏览器</span>
    </header>
    <div class="tool-body">
      <div class="tool-note">${icon('info')} 日记保存在当前浏览器的 localStorage 中，不会上传，也不会跨设备同步。重要记录建议用下方的“复制 Markdown”或“导出 JSON”备份。</div>
      <form class="journal-new-form" data-journal-new novalidate>
        <h3>写一条新的决策记录</h3>
        <div class="journal-form-grid">
          <div class="field">
            <label class="field-label" for="dj-title">决策标题 <span class="req">*</span></label>
            <input id="dj-title" name="title" type="text" maxlength="120" required placeholder="例如：是否接受新的工作机会" />
          </div>
          <div class="field">
            <label class="field-label" for="dj-date">做出决定的日期</label>
            <input id="dj-date" name="date" type="date" value="${today}" />
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="dj-situation">情境与选项</label>
          <textarea id="dj-situation" name="situation" rows="3" maxlength="2000" placeholder="当时面对什么情境？有哪些选项？你为什么倾向这个选择？"></textarea>
        </div>
        <div class="journal-form-grid">
          <div class="field">
            <label class="field-label" for="dj-expected">当时的预期与理由 <span class="req">*</span></label>
            <textarea id="dj-expected" name="expected" rows="3" maxlength="2000" required placeholder="你预计会发生什么？依据是什么？"></textarea>
          </div>
          <div class="field">
            <label class="field-label" for="dj-confidence">你对这个预期的把握：<output data-dj-conf-out>60</output>%</label>
            <input id="dj-confidence" name="confidence" type="range" min="0" max="100" step="5" value="60" />
            <label class="field-label" for="dj-assumptions">关键假设 / 什么信息会改变你的判断？</label>
            <textarea id="dj-assumptions" name="assumptions" rows="2" maxlength="1200" placeholder="例如：前提是……；如果出现……，我会重新考虑。"></textarea>
          </div>
        </div>
        <div class="journal-form-grid">
          <div class="field">
            <label class="field-label" for="dj-review-date">计划复盘日期（可选）</label>
            <input id="dj-review-date" name="reviewDate" type="date" />
          </div>
          <div class="field journal-submit-field">
            <span class="field-label">&nbsp;</span>
            <div class="tool-actions">
              <button type="submit" class="btn btn-primary">${icon('save')}保存这条决策</button>
              <span class="field-hint" data-journal-error role="alert"></span>
            </div>
          </div>
        </div>
      </form>

      <div class="journal-list-head">
        <h3>我的记录</h3>
        <p id="journal-summary" aria-live="polite">${renderSummary([])}</p>
        <div class="journal-list-actions">
          <button type="button" class="btn-utility" data-journal-copy>${icon('copy')}<span>复制 Markdown</span></button>
          <button type="button" class="btn-utility" data-journal-export>${icon('save')}<span>导出 JSON</span></button>
          <button type="button" class="btn-utility" data-journal-clear>${icon('trash')}<span>清空全部</span></button>
          <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
        </div>
      </div>
      <div class="journal-list" data-journal-list>${listHtml([], null)}</div>
    </div>
    <div class="tool-foot">
      <p>相关阅读：<a href="${href('articles/decision-journal')}">决策日志：如何用记录提升判断质量</a> · <a href="${href('categories/decision/')}">决策思维栏目</a> · <a href="${href('tools/#decision-analyzer')}">决策分析器</a></p>
    </div>
  </section>`;
}

export function mount(root) {
  const form = root.querySelector('[data-journal-new]');
  const listEl = root.querySelector('[data-journal-list]');
  const summaryEl = root.querySelector('#journal-summary');
  const errorEl = root.querySelector('[data-journal-error]');
  const confInput = form.querySelector('#dj-confidence');
  const confOut = form.querySelector('[data-dj-conf-out]');
  const flag = root.querySelector('[data-save-flag]');
  const newTitle = form.querySelector('#dj-title');
  let entries = normalize(loadTool(TOOL, []));
  let reviewingId = null;

  const persist = () => {
    saveTool(TOOL, entries);
    flashSaved(flag);
  };

  const paint = () => {
    listEl.innerHTML = listHtml(entries, reviewingId);
    summaryEl.innerHTML = renderSummary(entries);
  };

  paint();

  confInput.addEventListener('input', () => {
    confOut.textContent = confInput.value;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const expected = String(fd.get('expected') || '').trim();
    if (!title) {
      errorEl.textContent = '请先填写决策标题。';
      newTitle.focus();
      return;
    }
    if (!expected) {
      errorEl.textContent = '请写下你当时的预期，哪怕只有一句话。';
      form.querySelector('#dj-expected').focus();
      return;
    }
    errorEl.textContent = '';
    const entry = {
      id: uid('dj'),
      title: title.slice(0, 120),
      date: String(fd.get('date') || todayISO()),
      situation: String(fd.get('situation') || '').trim().slice(0, 2000),
      expected: expected.slice(0, 2000),
      confidence: Number(fd.get('confidence')) || 0,
      assumptions: String(fd.get('assumptions') || '').trim().slice(0, 1200),
      reviewDate: String(fd.get('reviewDate') || ''),
      review: null,
      createdAt: Date.now()
    };
    entries = [entry, ...entries];
    persist();
    form.reset();
    confInput.value = '60';
    confOut.textContent = '60';
    form.querySelector('#dj-date').value = todayISO();
    paint();
    toast('决策已保存到本机');
    const first = listEl.querySelector('.journal-entry');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  listEl.addEventListener('click', (e) => {
    const reviewBtn = e.target.closest('[data-journal-review]');
    if (reviewBtn) {
      const id = reviewBtn.getAttribute('data-journal-review');
      reviewingId = reviewingId === id ? null : id;
      paint();
      if (reviewingId) {
        const f = listEl.querySelector(`[data-journal-form="${CSS.escape(reviewingId)}"]`);
        if (f) {
          f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          const ta = f.querySelector('textarea[name="outcome"]');
          if (ta) ta.focus({ preventScroll: true });
        }
      }
      return;
    }
    const delBtn = e.target.closest('[data-journal-delete]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-journal-delete');
      const entry = entries.find((x) => x.id === id);
      if (!entry) return;
      if (!safeConfirm(`确定要删除「${entry.title}」这条决策记录吗？删除后无法恢复。`)) return;
      entries = entries.filter((x) => x.id !== id);
      if (reviewingId === id) reviewingId = null;
      persist();
      paint();
      toast('已删除该记录');
      return;
    }
    const cancelBtn = e.target.closest('[data-journal-cancel]');
    if (cancelBtn) {
      reviewingId = null;
      paint();
    }
  });

  listEl.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-journal-form]');
    if (!f) return;
    e.preventDefault();
    const id = f.getAttribute('data-journal-form');
    const entry = entries.find((x) => x.id === id);
    if (!entry) return;
    const fd = new FormData(f);
    const outcome = String(fd.get('outcome') || '').trim();
    if (!outcome) {
      toast('请先写下实际发生了什么');
      f.querySelector('textarea[name="outcome"]').focus();
      return;
    }
    entry.review = {
      outcome: outcome.slice(0, 2000),
      outcomeScore: Number(fd.get('outcomeScore')) || 3,
      processScore: Number(fd.get('processScore')) || 3,
      lesson: String(fd.get('lesson') || '').trim().slice(0, 2000),
      reviewedAt: Date.now()
    };
    reviewingId = null;
    persist();
    paint();
    toast('复盘已保存');
  });

  const copyBtn = root.querySelector('[data-journal-copy]');
  copyBtn.addEventListener('click', () => {
    if (!entries.length) {
      toast('还没有记录可以复制');
      return;
    }
    copyWithToast(toMarkdown(entries), '决策日志已复制为 Markdown');
  });

  const exportBtn = root.querySelector('[data-journal-export]');
  exportBtn.addEventListener('click', () => {
    if (!entries.length) {
      toast('还没有记录可以导出');
      return;
    }
    downloadText(`mindcraft-decision-journal-${todayISO()}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), entries }, null, 2), 'application/json');
    toast('已开始下载 JSON 备份');
  });

  const clearBtn = root.querySelector('[data-journal-clear]');
  clearBtn.addEventListener('click', () => {
    if (!entries.length) {
      toast('当前没有记录');
      return;
    }
    if (!safeConfirm(`确定要清空全部 ${entries.length} 条决策记录吗？此操作无法撤销，建议先导出备份。`)) return;
    entries = [];
    reviewingId = null;
    clearTool(TOOL);
    paint();
    flashSaved(flag, '已清空全部记录');
  });

}
