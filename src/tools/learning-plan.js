import { loadTool, saveTool, clearTool } from '../scripts/store.js';
import { searchArticles } from '../scripts/search.js';
import { href, escapeHtml, clamp } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { copyWithToast, flashSaved, safeConfirm } from './helpers.js';

const TOOL = 'learning-plan';

const LEVELS = [
  { id: 'zero', label: '完全零基础' },
  { id: 'some', label: '有一些了解，但不成体系' },
  { id: 'apply', label: '已能基本应用，想更进一步' }
];
const GOALS = [
  { id: 'framework', label: '建立整体理解框架' },
  { id: 'problem', label: '解决一个具体问题' },
  { id: 'output', label: '产出作品或向他人讲解' },
  { id: 'habit', label: '养成持续学习的节奏' }
];
const WEEK_OPTIONS = [3, 4, 6, 8];

function defaultState() {
  return { topic: '', level: 'some', goal: 'framework', hours: 5, weeks: 4 };
}

function normalize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    topic: typeof raw.topic === 'string' ? raw.topic.slice(0, 80) : '',
    level: LEVELS.some((l) => l.id === raw.level) ? raw.level : base.level,
    goal: GOALS.some((g) => g.id === raw.goal) ? raw.goal : base.goal,
    hours: clamp(Math.round(Number(raw.hours) || base.hours), 1, 40),
    weeks: WEEK_OPTIONS.includes(Number(raw.weeks)) ? Number(raw.weeks) : base.weeks
  };
}

function splitWeeks(total) {
  const p1 = Math.max(1, Math.round(total * 0.25));
  const p3 = Math.max(1, Math.round(total * 0.3));
  let p2 = total - p1 - p3;
  if (p2 < 1) {
    p2 = 1;
    if (p1 > 1) p1 -= 1;
    else p3 -= 1;
  }
  return [p1, p2, p3];
}

const PHASE_META = [
  { id: 'map', name: '建立地图', label: 'MAP' },
  { id: 'core', name: '核心理解与刻意练习', label: 'DRILL' },
  { id: 'apply', name: '应用、输出与迁移', label: 'APPLY' }
];

function mapPhase(state) {
  const focus = {
    zero: '先看清全貌：知道这个领域在解决什么问题、由哪些部分组成，不急着记住所有细节。',
    some: '快速扫一遍目录、综述与入门材料，把已有认识标成“已懂 / 似懂非懂 / 完全陌生”三类。',
    apply: '直接围绕一个真实任务列出所需子技能，再对照自己的掌握情况，优先补齐最影响结果的缺口。'
  }[state.level];
  const actions = {
    zero: [
      '输入：选一本评价可靠的入门书、课程或综述，通读目录与导论章节，了解整体结构。',
      '练习：用 5–8 条短句写下这个领域的核心问题，以及每个部分大致回答什么。',
      '检验：合上资料，向自己复述“这个领域主要研究什么、分成哪几块”，并标出说不清的地方。'
    ],
    some: [
      '输入：读 1–2 篇高质量综述或入门文章，对照自己的经验列出“已懂 / 模糊 / 陌生”清单。',
      '练习：围绕本周子主题，写下 5 个核心概念的一句话解释，各配一个生活或工作例子。',
      '检验：做一次 10 分钟的自测：先凭记忆画框架，再回看资料补漏。'
    ],
    apply: [
      '输入：选一个你真正想完成的任务，倒推它需要哪些知识模块，列成子技能清单。',
      '练习：为每个子技能写一句“做到什么程度算够用”，避免在非关键处过度学习。',
      '检验：试着用现有知识先做一遍任务的前 1/3，记录卡住的位置，作为后续重点。'
    ]
  }[state.level];
  return { focus, actions, deliverable: '一张本领域的知识地图（或子技能清单）+ 一份“已懂 / 待补”标记' };
}

function corePhase(state, weekInPhase, totalInPhase) {
  const focus = state.level === 'zero'
    ? '每次只攻 1–2 个核心概念：读解释 → 做小题 → 合上资料复述。'
    : '逐个攻克最容易混淆的概念与常见误区，用主动回忆和练习代替重读。';
  const actions = [
    state.level === 'zero'
      ? '输入：精读本周子主题对应的 1–2 个章节，边读边把“定义、条件、例子”分开记。'
      : state.level === 'some'
        ? '输入：针对本周 2–3 个核心概念读教材/文章，整理成一张对比表（相似处、关键差别、各自适用条件）。'
        : '输入：选一个综合案例或难题，用本周概念拆解它，并主动找反例与边界条件。',
    '练习：先合上资料做 5 道自测题或复述一遍，再回看查漏——先回忆，后查书。',
    '检验：把错题或混淆点写成“错因 + 下次如何识别”的提醒卡。'
  ];
  const extra = totalInPhase > 1 && weekInPhase === totalInPhase
    ? '阶段小测：不看笔记，用 20 分钟做一次阶段自测，并统计哪类错误最多。'
    : '间隔复习：开始前先花 10 分钟回忆上周内容，再进入本周新主题。';
  return {
    focus,
    actions: [...actions, extra],
    deliverable: `本周自测题与答案 + 错题/混淆概念提醒卡（第 ${weekInPhase}/${totalInPhase} 个核心周）`
  };
}

function applyPhase(state, weekInPhase, totalInPhase) {
  const isLast = weekInPhase === totalInPhase;
  const goalAction = {
    framework: '产出一张完整的知识地图，并准备一次 10 分钟的口头讲解：不看稿讲清核心概念之间的关系。',
    problem: '把前面学到的方法用在一个真实问题上：记录你考虑过的方案、选择依据与结果复盘。',
    output: '做一个小作品或公开分享（文章、教程、演示、笔记皆可），重点写清“它解决什么问题、怎样用、何时不适用”。',
    habit: '把学习固定进日程：约定每周固定的学习时段与一个可验证的小产出，形成不依赖意志力的节奏。'
  }[state.goal];
  const focus = state.level === 'zero'
    ? '在有示例可参考的情况下完成一个小任务，并试着用大白话讲给别人听。'
    : '把知识用到一个真实问题上，通过输出检验自己是否真的理解。';
  const actions = [
    '输入：只查完成这项任务所需的资料，以问题带阅读，避免无限扩展。',
    `练习：动手完成并记录过程；尝试费曼式讲解——假设对面是完全外行的人。${isLast ? '' : '把卡住的地方留到下一周继续打磨。'}`,
    `检验：${isLast ? goalAction : '对照本周目标复盘：哪些是真掌握，哪些只是“眼熟”，写下下周要重点练的一个点。'}`
  ];
  return {
    focus,
    actions,
    deliverable: isLast
      ? `阶段产出：${goalAction.replace(/^产出一个?/, '').replace(/^把/, '').replace(/^做/, '')}`
      : '一份小练习或讲解草稿 + 一条下周改进点'
  };
}

function buildPlan(state) {
  if (!state.topic.trim()) return null;
  const [p1, p2, p3] = splitWeeks(state.weeks);
  const counts = { map: p1, core: p2, apply: p3 };
  const seen = { map: 0, core: 0, apply: 0 };
  const topic = state.topic.trim();
  const weeks = [];
  for (let w = 1; w <= state.weeks; w++) {
    let phase = 'map';
    if (w > counts.map) phase = w > counts.map + counts.core ? 'apply' : 'core';
    seen[phase] += 1;
    const body = phase === 'map'
      ? mapPhase(state)
      : phase === 'core'
        ? corePhase(state, seen[phase], counts.core)
        : applyPhase(state, seen[phase], counts.apply);
    const meta = PHASE_META.find((p) => p.id === phase);
    weeks.push({
      week: w,
      phase,
      phaseName: meta.name,
      phaseLabel: meta.label,
      topic,
      focus: body.focus,
      actions: body.actions,
      deliverable: body.deliverable
    });
  }
  const related = searchArticles(topic, { limit: 3 }).map((r) => r.article);
  return { state, weeks, related, counts };
}

function planHtml(plan) {
  if (!plan) {
    return `<div class="result-empty-state">
        <div class="empty-mark">${icon('compass')}</div>
        <h4>填写学习主题，生成你的分阶段计划</h4>
        <p>计划会按“建立地图 → 核心理解与刻意练习 → 应用、输出与迁移”三个阶段分配周次，并结合你的基础、目标与每周可用时间给出每周动作和可验证产出。</p>
        <p class="field-hint">计划是通用模板，不是课程表；请根据实际进度、资料难度和反馈随时调整。</p>
      </div>`;
  }
  const { state, weeks, related } = plan;
  const totalHours = state.hours * state.weeks;
  const level = LEVELS.find((l) => l.id === state.level);
  const goal = GOALS.find((g) => g.id === state.goal);
  const phases = [
    { id: 'map', name: '建立地图' },
    { id: 'core', name: '核心理解与练习' },
    { id: 'apply', name: '应用与输出' }
  ];
  return `<div class="plan-head">
      <p class="eyebrow">YOUR PLAN · 你的学习计划</p>
      <h3>${escapeHtml(state.topic.trim())} · ${state.weeks} 周计划</h3>
      <div class="plan-badges">
        <span>${escapeHtml(level.label)}</span><span>${escapeHtml(goal.label)}</span><span>每周约 ${state.hours} 小时</span><span>合计约 ${totalHours} 小时</span>
      </div>
    </div>
    <div class="plan-rhythm">
      <h4>每周节奏建议</h4>
      <p>把每周 ${state.hours} 小时拆成 3–4 个时段，而不是一次学完：约 ${Math.max(1, Math.round(state.hours * 0.4))} 小时输入阅读、${Math.max(1, Math.round(state.hours * 0.35))} 小时主动练习、${Math.max(1, Math.round(state.hours * 0.25))} 小时复盘或输出。每次开始前先花 5 分钟回忆上次内容。</p>
    </div>
    <div class="plan-weeks">
      ${weeks
        .map(
          (w) => `<article class="plan-week plan-week-${w.phase}">
            <div class="plan-week-head">
              <span class="plan-week-num">W${String(w.week).padStart(2, '0')}</span>
              <div><h4>第 ${w.week} 周 · ${escapeHtml(w.phaseName)}</h4><p>${escapeHtml(w.focus)}</p></div>
            </div>
            <ul class="plan-actions">${w.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
            <p class="plan-deliverable"><strong>本周可验证产出：</strong>${escapeHtml(w.deliverable)}</p>
          </article>`
        )
        .join('')}
    </div>
    ${
      related.length
        ? `<div class="plan-related">
            <h4>站内配套阅读</h4>
            <ul>${related.map((a) => `<li><a href="${href(`articles/${a.slug}/`)}">${escapeHtml(a.title)}</a><span>${a.readingMinutes} 分钟</span></li>`).join('')}</ul>
          </div>`
        : ''
    }
    <p class="result-disclaimer">${icon('info')} 这是按常见学习规律生成的模板化建议，不是个性化教学方案。三阶段比例约为 25% / 45% / 30%，你可以按实际基础和反馈调整周次与产出。</p>`;
}

function planToText(plan) {
  if (!plan) return '';
  const { state, weeks } = plan;
  const lines = [
    `学习计划：${state.topic.trim()}（${state.weeks} 周，每周约 ${state.hours} 小时）`,
    `基础：${LEVELS.find((l) => l.id === state.level).label}；目标：${GOALS.find((g) => g.id === state.goal).label}`,
    ''
  ];
  for (const w of weeks) {
    lines.push(`第 ${w.week} 周 · ${w.phaseName}`);
    lines.push(`重点：${w.focus}`);
    w.actions.forEach((a, i) => lines.push(`${i + 1}. ${a}`));
    lines.push(`产出：${w.deliverable}`, '');
  }
  lines.push('说明：这是模板化学习建议，请根据实际进度调整。');
  return lines.join('\n');
}

function planControlsHtml(state) {
  return `<div class="tool-actions">
      <button type="button" class="btn btn-primary" data-lp-copy>${icon('copy')}复制学习计划</button>
      <button type="button" class="btn-utility" data-lp-clear>${icon('trash')}<span>清空</span></button>
      <span class="save-flag" data-save-flag role="status" aria-live="polite"></span>
    </div>`;
}

export function render() {
  const s = defaultState();
  return `<section class="tool-card" id="learning-plan" data-tool="learning-plan" aria-labelledby="tool-learning-plan-title">
    <header class="tool-head">
      <div class="tool-head-main">
        <span class="tool-num">06</span>
        <div>
          <p class="eyebrow">LEARNING PLAN GENERATOR</p>
          <h2 id="tool-learning-plan-title">学习计划生成器</h2>
          <p>输入一个学习主题、你的基础与每周可投入的时间，生成一份带阶段、每周动作与可验证产出的学习计划。</p>
        </div>
      </div>
      <span class="tool-local-badge">${icon('save')} 数据仅保存在本机</span>
    </header>
    <div class="tool-body tool-two-col">
      <form class="tool-form" data-lp-form novalidate>
        <label class="field-label" for="lp-topic">你想学什么？</label>
        <input id="lp-topic" name="topic" type="text" maxlength="80" placeholder="例如：系统思考 / 概率判断 / 批判性思维 / 基础统计学" value="${escapeHtml(s.topic)}" autocomplete="off" />
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="lp-level">你目前的基础</label>
            <select id="lp-level" name="level">
              ${LEVELS.map((l) => `<option value="${l.id}" ${s.level === l.id ? 'selected' : ''}>${l.label}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="lp-goal">你最想达成的目标</label>
            <select id="lp-goal" name="goal">
              ${GOALS.map((g) => `<option value="${g.id}" ${s.goal === g.id ? 'selected' : ''}>${g.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="lp-hours">每周可投入时间（小时）</label>
            <input id="lp-hours" name="hours" type="number" min="1" max="40" step="1" value="${s.hours}" inputmode="numeric" />
          </div>
          <div class="field">
            <label class="field-label" for="lp-weeks">计划周期</label>
            <select id="lp-weeks" name="weeks">
              ${WEEK_OPTIONS.map((w) => `<option value="${w}" ${s.weeks === w ? 'selected' : ''}>${w} 周</option>`).join('')}
            </select>
          </div>
        </div>
        <p class="field-hint">建议从 4 周开始。少于每周 2 小时时，适当把周期拉长或缩小主题范围，比勉强赶进度更有效。</p>
        <div class="tool-actions">
          <button class="btn btn-primary" type="submit">${icon('spark')}生成学习计划</button>
          <span class="field-hint" data-lp-error role="alert"></span>
        </div>
      </form>
      <div class="tool-output" data-lp-result aria-live="polite">${planHtml(null)}${planControlsHtml(s)}</div>
    </div>
    <div class="tool-foot">
      <p>设计学习计划时，可以配合 <a href="${href('articles/spaced-repetition-retrieval/')}">间隔重复与提取练习</a>，以及 <a href="${href('books/')}">经典书目</a> 选择资料。</p>
    </div>
  </section>`;
}

export function mount(root) {
  const form = root.querySelector('[data-lp-form]');
  const resultEl = root.querySelector('[data-lp-result]');
  const errorEl = root.querySelector('[data-lp-error]');
  const topicEl = form.querySelector('#lp-topic');
  let state = normalize(loadTool(TOOL, null));
  let plan = null;

  const readForm = () => ({
    topic: topicEl.value.trim().slice(0, 80),
    level: form.querySelector('#lp-level').value,
    goal: form.querySelector('#lp-goal').value,
    hours: clamp(Math.round(Number(form.querySelector('#lp-hours').value) || 5), 1, 40),
    weeks: WEEK_OPTIONS.includes(Number(form.querySelector('#lp-weeks').value)) ? Number(form.querySelector('#lp-weeks').value) : 4
  });

  const generate = ({ save = true, notify = false } = {}) => {
    state = readForm();
    plan = buildPlan(state);
    if (save && state.topic) saveTool(TOOL, state);
    else if (save && !state.topic) clearTool(TOOL);
    resultEl.innerHTML = `${planHtml(plan)}${planControlsHtml(state)}`;
    if (notify) {
      const flag = resultEl.querySelector('[data-save-flag]');
      flashSaved(flag, '已自动保存到本机');
    }
  };

  // 恢复上次输入
  topicEl.value = state.topic;
  form.querySelector('#lp-level').value = state.level;
  form.querySelector('#lp-goal').value = state.goal;
  form.querySelector('#lp-hours').value = String(state.hours);
  form.querySelector('#lp-weeks').value = String(state.weeks);
  if (state.topic) generate({ save: false });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const next = readForm();
    if (!next.topic) {
      errorEl.textContent = '请先填写你想学的主题。';
      topicEl.focus();
      return;
    }
    errorEl.textContent = '';
    generate({ save: true });
    flashSaved(resultEl.querySelector('[data-save-flag]'));
    const head = resultEl.querySelector('.plan-head');
    if (head) head.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  ['#lp-level', '#lp-goal', '#lp-hours', '#lp-weeks'].forEach((sel) => {
    form.querySelector(sel).addEventListener('change', () => {
      if (topicEl.value.trim()) generate({ save: true, notify: true });
    });
  });

  resultEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-lp-copy]')) {
      if (!plan) {
        flashSaved(resultEl.querySelector('[data-save-flag]'), '还没有生成计划');
        return;
      }
      copyWithToast(planToText(plan), '学习计划已复制');
      return;
    }
    if (e.target.closest('[data-lp-clear]')) {
      if (!state.topic && !plan) return;
      if (!safeConfirm('确定要清空学习计划与输入内容吗？')) return;
      clearTool(TOOL);
      state = defaultState();
      plan = null;
      topicEl.value = '';
      form.querySelector('#lp-level').value = state.level;
      form.querySelector('#lp-goal').value = state.goal;
      form.querySelector('#lp-hours').value = String(state.hours);
      form.querySelector('#lp-weeks').value = String(state.weeks);
      resultEl.innerHTML = `${planHtml(null)}${planControlsHtml(state)}`;
    }
  });

}
