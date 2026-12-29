import { getWeekInfo, WEEKLY_EXERCISES } from '../data/tools-data.js';
import { clearTool } from '../scripts/store.js';
import { loadWeeklyState, saveWeeklyState } from '../scripts/weekly.js';
import { href, escapeHtml, debounce } from '../scripts/utils.js';
import { toast } from '../components/toast.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm } from './helpers.js';

const TOOL = 'weekly-practice';

function keyOf(year, week) {
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/** 当前 8 周循环的总览：已过去的周 + 本周 + 未来的周。 */
function cycleOverview(weekInfo, state) {
  const w0 = weekInfo.week - ((weekInfo.week - 1) % WEEKLY_EXERCISES.length);
  return WEEKLY_EXERCISES.map((ex, i) => {
    const weekNo = w0 + i;
    const key = weekNo <= 53 ? keyOf(weekInfo.year, weekNo) : null;
    const isCurrent = i === weekInfo.index;
    const isFuture = weekNo > weekInfo.week;
    const done = key ? Boolean(state.completed[key]) : false;
    const note = key ? state.notes[key] || '' : '';
    return { ex, index: i, key, isCurrent, isFuture, done, note, weekNo };
  });
}

function overviewHtml(weekInfo, state) {
  const items = cycleOverview(weekInfo, state);
  const doneCount = items.filter((i) => i.done).length;
  return `<div class="wp-overview-head">
      <h3>八周练习总览</h3>
      <p>本轮循环已完成 <strong>${doneCount}</strong> / ${items.length} 个练习 · 每完成一个就继续下一个</p>
    </div>
    <ol class="wp-overview-list">
      ${items
        .map(
          (it) => `<li class="wp-overview-item ${it.isCurrent ? 'is-current' : ''} ${it.done ? 'is-done' : ''} ${it.isFuture ? 'is-future' : ''}">
            <span class="wp-overview-num">${String(it.index + 1).padStart(2, '0')}</span>
            <div class="wp-overview-main">
              <p class="wp-overview-meta">${it.ex ? escapeHtml(it.ex.theme) : ''} · ${escapeHtml(it.ex.time)} · ${it.isCurrent ? '本周' : it.isFuture ? '未开始' : it.key || ''}</p>
              <strong>${escapeHtml(it.ex.title)}</strong>
              ${it.note ? `<p class="wp-overview-note">我的笔记：${escapeHtml(it.note.length > 90 ? `${it.note.slice(0, 90)}…` : it.note)}</p>` : ''}
            </div>
            <span class="wp-overview-state">${it.done ? icon('check') + '已完成' : it.isCurrent ? '进行中' : it.isFuture ? '—' : '未完成'}</span>
          </li>`
        )
        .join('')}
    </ol>`;
}

function currentHtml(weekInfo, state) {
  const ex = weekInfo.exercise;
  const stepsState = Array.isArray(state.steps[weekInfo.key]) ? state.steps[weekInfo.key] : [];
  const done = Boolean(state.completed[weekInfo.key]);
  const checked = ex.steps.filter((_, i) => stepsState[i]).length;
  const note = state.notes[weekInfo.key] || '';
  return `<article class="wp-current">
      <header class="wp-current-head">
        <div>
          <p class="eyebrow">THIS WEEK · 本周练习</p>
          <p class="wp-week-label">第 ${weekInfo.week} 周（${weekInfo.key}）· 练习 ${weekInfo.index + 1} / ${WEEKLY_EXERCISES.length}</p>
          <h3>${escapeHtml(ex.title)}</h3>
        </div>
        <span class="wp-status ${done ? 'is-done' : ''}" data-wp-status>${done ? icon('check') + '本周已完成' : '本周待完成'}</span>
      </header>
      <div class="wp-meta-row">
        <span>${icon('target')} 主题：${escapeHtml(ex.theme)}</span>
        <span>${icon('clock')} 建议用时：${escapeHtml(ex.time)}</span>
      </div>
      <div class="wp-why"><strong>为什么要做这个练习？</strong><p>${escapeHtml(ex.why)}</p></div>

      <div class="wp-steps">
        <div class="wp-steps-head"><h4>练习步骤</h4><span>已勾选 ${checked} / ${ex.steps.length} 步</span></div>
        <ul>
          ${ex.steps
            .map(
              (s, i) => `<li><label class="wp-step">
                <input type="checkbox" data-wp-step="${i}" ${stepsState[i] ? 'checked' : ''} />
                <span class="wp-step-box" aria-hidden="true">${icon('check')}</span>
                <span class="wp-step-text">${escapeHtml(s)}</span>
              </label></li>`
            )
            .join('')}
        </ul>
      </div>

      <div class="wp-deliverable">
        <h4>本周产出</h4>
        <p>${escapeHtml(ex.deliverable)}</p>
      </div>

      <div class="wp-prompt">
        <div class="wp-prompt-head"><h4>不知道怎么写？试试这个句式</h4><button type="button" class="btn-utility" data-wp-copy-prompt>${icon('copy')}<span>复制句式</span></button></div>
        <blockquote>${escapeHtml(ex.prompt)}</blockquote>
      </div>

      <div class="wp-note">
        <label class="field-label" for="wp-note-input">我的练习笔记（仅保存在本机，自动保存）</label>
        <textarea id="wp-note-input" rows="5" maxlength="3000" data-wp-note placeholder="写下你的思考、例子或收获。哪怕只有两三句话，也比只读不做更有价值。">${escapeHtml(note)}</textarea>
      </div>

      <div class="tool-actions wp-actions">
        <button type="button" class="btn ${done ? 'btn-secondary' : 'btn-primary'}" data-wp-toggle-done>${icon(done ? 'refresh' : 'check')}${done ? '取消“已完成”标记' : '标记本周已完成'}</button>
        <button type="button" class="btn-utility" data-wp-clear-week>${icon('trash')}<span>清除本周记录</span></button>
        <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
      </div>
    </article>`;
}

export function render() {
  const weekInfo = getWeekInfo();
  const emptyState = { completed: {}, notes: {}, steps: {} };
  return `<section class="tool-card" id="weekly-practice" data-tool="weekly-practice" aria-labelledby="tool-weekly-practice-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">08</span>
        <div>
          <p class="eyebrow">WEEKLY PRACTICE</p>
          <h2 id="tool-weekly-practice-title">每周认知练习</h2>
          <p>八个练习循环轮换，每周一个，每次 15–35 分钟。重点不是读完，而是围绕一个具体的思考动作，做出一份可以拿在手里的产出。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 记录仅保存在本机浏览器</span>
    </header>
    <div class="tool-body">
      <div data-wp-stage>${currentHtml(weekInfo, emptyState)}</div>
      <div class="wp-overview" data-wp-overview>${overviewHtml(weekInfo, emptyState)}</div>
      <div class="wp-foot-actions">
        <button type="button" class="btn-utility" data-wp-clear-all>${icon('trash')}<span>清空全部练习记录</span></button>
        <span class="field-hint">清除浏览器数据也会丢失这些记录。</span>
      </div>
    </div>
    <div class="tool-foot">
      <p>更多练习：<a href="${href('tools/#decision-journal')}">决策日志</a> · <a href="${href('tools/#first-principles')}">第一性原理分析器</a> · <a href="${href('tools/#learning-plan')}">学习计划生成器</a></p>
    </div>
  </section>`;
}

export function mount(root) {
  const stage = root.querySelector('[data-wp-stage]');
  const overviewEl = root.querySelector('[data-wp-overview]');
  const clearAllBtn = root.querySelector('[data-wp-clear-all]');
  const weekInfo = getWeekInfo();
  let state = loadWeeklyState();

  const save = () => {
    saveWeeklyState(state);
    state = loadWeeklyState();
  };

  const paint = () => {
    stage.innerHTML = currentHtml(weekInfo, state);
    overviewEl.innerHTML = overviewHtml(weekInfo, state);
    bind();
  };

  const bind = () => {
    const article = stage.querySelector('.wp-current');
    if (!article) return;
    const flag = article.querySelector('[data-save-flag]');
    const noteEl = article.querySelector('[data-wp-note]');

    article.addEventListener('change', (e) => {
      const step = e.target.closest('[data-wp-step]');
      if (step) {
        const idx = Number(step.getAttribute('data-wp-step'));
        const list = Array.isArray(state.steps[weekInfo.key]) ? [...state.steps[weekInfo.key]] : [];
        list[idx] = step.checked;
        state.steps[weekInfo.key] = list;
        save();
        flashSaved(flag);
        const headCount = article.querySelector('.wp-steps-head span');
        const checked = weekInfo.exercise.steps.filter((_, i) => list[i]).length;
        if (headCount) headCount.textContent = `已勾选 ${checked} / ${weekInfo.exercise.steps.length} 步`;
      }
    });

    const saveNote = debounce(() => {
      const text = noteEl.value.trim();
      if (text) state.notes[weekInfo.key] = text.slice(0, 3000);
      else delete state.notes[weekInfo.key];
      save();
      flashSaved(flag);
    }, 450);
    noteEl.addEventListener('input', saveNote);
    noteEl.addEventListener('blur', () => {
      saveNote.cancel && saveNote.cancel();
      const text = noteEl.value.trim();
      if (text) state.notes[weekInfo.key] = text.slice(0, 3000);
      else delete state.notes[weekInfo.key];
      save();
      overviewEl.innerHTML = overviewHtml(weekInfo, state);
    });

    const copyBtn = article.querySelector('[data-wp-copy-prompt]');
    if (copyBtn) copyBtn.addEventListener('click', () => copyWithToast(weekInfo.exercise.prompt, '句式已复制到剪贴板'));

    const doneBtn = article.querySelector('[data-wp-toggle-done]');
    if (doneBtn) {
      doneBtn.addEventListener('click', () => {
        const wasDone = Boolean(state.completed[weekInfo.key]);
        if (!wasDone) {
          const list = Array.isArray(state.steps[weekInfo.key]) ? state.steps[weekInfo.key] : [];
          const checked = weekInfo.exercise.steps.filter((_, i) => list[i]).length;
          if (checked < weekInfo.exercise.steps.length) {
            const ok = safeConfirm(`还有 ${weekInfo.exercise.steps.length - checked} 步没有勾选，仍要标记本周练习为已完成吗？`);
            if (!ok) return;
          }
          state.completed[weekInfo.key] = true;
        } else {
          delete state.completed[weekInfo.key];
        }
        save();
        paint();
        toast(wasDone ? '已取消完成标记' : '本周练习已标记完成，记得下周继续');
        const status = stage.querySelector('[data-wp-status]');
        if (status) status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    const clearWeekBtn = article.querySelector('[data-wp-clear-week]');
    if (clearWeekBtn) {
      clearWeekBtn.addEventListener('click', () => {
        if (!safeConfirm('确定要清除本周的步骤勾选、笔记与完成标记吗？')) return;
        delete state.steps[weekInfo.key];
        delete state.notes[weekInfo.key];
        delete state.completed[weekInfo.key];
        save();
        paint();
        toast('本周记录已清除');
      });
    }
  };

  paint();

  clearAllBtn.addEventListener('click', () => {
    const hasAny = state.updatedAt || Object.keys(state.completed).length || Object.keys(state.notes).length || Object.keys(state.steps).length;
    if (!hasAny) {
      toast('还没有练习记录可以清除');
      return;
    }
    if (!safeConfirm('确定要清空全部每周练习的勾选、笔记与完成记录吗？此操作无法撤销。')) return;
    clearTool(TOOL);
    state = loadWeeklyState();
    paint();
    toast('全部练习记录已清空');
  });
}
