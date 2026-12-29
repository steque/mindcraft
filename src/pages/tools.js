import { buildMeta, absUrl } from '../data/seo.js';
import { SITE } from '../data/site.js';
import { href } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { breadcrumb } from '../components/cards.js';
import * as modelSelector from '../tools/model-selector.js';
import * as biasQuiz from '../tools/bias-quiz.js';
import * as decisionAnalyzer from '../tools/decision-analyzer.js';
import * as decisionJournal from '../tools/decision-journal.js';
import * as firstPrinciples from '../tools/first-principles.js';
import * as learningPlan from '../tools/learning-plan.js';
import * as argumentChecker from '../tools/argument-checker.js';
import * as weeklyPractice from '../tools/weekly-practice.js';

const TOOLS = [
  { id: 'model-selector', name: '思维模型选择器', short: '按问题类型挑选分析框架', mod: modelSelector },
  { id: 'bias-quiz', name: '认知偏差自测', short: '16 道情境题认识判断盲区', mod: biasQuiz },
  { id: 'decision-analyzer', name: '决策分析器', short: '把选项、概率与风险摊开比较', mod: decisionAnalyzer },
  { id: 'decision-journal', name: '决策日志', short: '记录判断，用结果复盘过程', mod: decisionJournal },
  { id: 'first-principles', name: '第一性原理分析器', short: '拆解假设，重建可能路径', mod: firstPrinciples },
  { id: 'learning-plan', name: '学习计划生成器', short: '按目标与时间生成分阶段计划', mod: learningPlan },
  { id: 'argument-checker', name: '逻辑论证检查器', short: '检查主张、理由与隐含假设', mod: argumentChecker },
  { id: 'weekly-practice', name: '每周认知练习', short: '八周循环，把思考变成行动', mod: weeklyPractice }
];

export function render() {
  const html = `
  <div class="tools-page">
    <section class="page-hero page-hero-compact tools-hero">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '认知工具实验室' }])}
        <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>COGNITIVE TOOL LAB · 认知工具实验室</p>
        <h1 class="page-title">把思考，变成可以练习的动作。</h1>
        <p class="page-lead">这里有 8 个可以直接使用的思考工具：从挑选思维模型、拆解一个论证，到记录决策、生成学习计划与每周练习。它们不是替你思考的“答案生成器”，而是帮助你放慢判断、把问题写清楚的脚手架。</p>
        <div class="tools-hero-points">
          <span>${icon('check')} 无需注册，打开即用</span>
          <span>${icon('check')} 所有输入只保存在本机浏览器</span>
          <span>${icon('check')} 不上传服务器，不用于诊断或自动决策</span>
        </div>
      </div>
    </section>

    <div class="tools-nav-wrap">
      <nav class="container tools-nav" aria-label="工具快速导航">
        ${TOOLS.map(
          (t, i) => `<a href="#${t.id}" data-tool-link="${t.id}"><span>${String(i + 1).padStart(2, '0')}</span><strong>${t.name}</strong><small>${t.short}</small></a>`
        ).join('')}
      </nav>
    </div>

    <div class="section tools-body">
      <div class="container tools-stack">
        ${TOOLS.map((t) => t.mod.render()).join('')}
        <section class="tool-privacy">
          <div>
            <p class="eyebrow eyebrow-light">PRIVACY &amp; LIMITS · 隐私与边界</p>
            <h2>你的数据留在你的浏览器里。</h2>
            <p>以上工具的全部输入与记录（收藏、自测作答、决策日志、学习计划、练习笔记）都只保存在你当前浏览器的 localStorage 中，键名以 <code>mindcraft:</code> 开头，不会发送到任何服务器。清除浏览器数据、更换设备或使用无痕窗口都会导致记录丢失。</p>
          </div>
          <ul>
            <li>自测与检查工具只提供认知教育提示，不构成心理诊断、人格测评或专业建议。</li>
            <li>分析器给出的分数与建议只是对你输入信息的整理，不替代事实核查、专业意见与你的价值判断。</li>
            <li>涉及健康、法律、财务等重大决定，请咨询有资质的专业人士。</li>
          </ul>
        </section>
      </div>
    </div>
  </div>`;

  const meta = buildMeta({
    title: '认知工具实验室：8 个可交互的思考工具',
    description: 'MindCraft 认知工具实验室提供 8 个免费交互工具：思维模型选择器、认知偏差自测、决策分析器、决策日志、第一性原理分析器、学习计划生成器、逻辑论证检查器与每周认知练习。数据仅保存在本机浏览器。',
    path: 'tools/',
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '认知工具实验室',
      description: '八个可交互的思考与决策工具，所有数据仅保存在本机浏览器。',
      url: absUrl('tools/'),
      inLanguage: 'zh-CN',
      isPartOf: { '@type': 'WebSite', name: 'MindCraft 认知升级', url: SITE.url },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: TOOLS.length,
        itemListElement: TOOLS.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t.name,
          description: t.short,
          url: absUrl(`tools/#${t.id}`)
        }))
      }
    }
  });

  return {
    html,
    meta,
    mount(root) {
      TOOLS.forEach((t) => {
        const section = root.querySelector(`#${t.id}`);
        if (section) t.mod.mount(section);
      });
      // 高亮当前正在查看的工具
      const links = [...root.querySelectorAll('[data-tool-link]')];
      const sections = TOOLS.map((t) => root.querySelector(`#${t.id}`)).filter(Boolean);
      if ('IntersectionObserver' in window && sections.length) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const id = entry.target.id;
              links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('data-tool-link') === id));
            });
          },
          { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
        );
        sections.forEach((s) => io.observe(s));
        return () => io.disconnect();
      }
    }
  };
}
