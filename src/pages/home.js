import growthSvg from '../assets/svg/growth-path.svg?raw';
import { CATEGORIES } from '../data/categories.js';
import { MODELS } from '../data/models.js';
import { BOOKS, READING_ORDER_NOTE } from '../data/books.js';
import { PHOTOS, photoUrl } from '../data/photos.js';
import { SITE } from '../data/site.js';
import { buildMeta } from '../data/seo.js';
import { getArticle, getCategoryArticles, getCategoryCount } from '../data/articles/index.js';
import { getWeekInfo, WEEKLY_EXERCISES } from '../data/tools-data.js';
import { asset, href, escapeHtml, formatDate } from '../scripts/utils.js';
import { isWeekDone, loadWeeklyState } from '../scripts/weekly.js';
import { icon } from '../components/icons.js';
import { articleCard, categoryCard, categoryPill, sectionHeader, bookmarkButton } from '../components/cards.js';

const PATH_STEPS = [
  { num: '01', title: '认识自己的思维方式', desc: '元认知、注意力与记忆的边界', route: 'categories/cognition/' },
  { num: '02', title: '发现认知偏差', desc: '确认偏误、锚定与损失厌恶', route: 'articles/confirmation-bias/' },
  { num: '03', title: '学习基础逻辑', desc: '论证、证据与常见谬误', route: 'articles/logical-fallacies/' },
  { num: '04', title: '建立思维模型', desc: '第一性原理、二阶思维与逆向思考', route: 'categories/mental-models/' },
  { num: '05', title: '理解底层机制', desc: '因果、激励、约束与反馈', route: 'categories/underlying-logic/' },
  { num: '06', title: '训练概率判断', desc: '基准率、校准与贝叶斯更新', route: 'articles/probabilistic-thinking/' },
  { num: '07', title: '学会系统思考', desc: '存量流量、回路与杠杆点', route: 'categories/systems-thinking/' },
  { num: '08', title: '提升决策能力', desc: '期望价值、可逆性与决策日志', route: 'categories/decision/' },
  { num: '09', title: '实践并持续更新认知', desc: '每周练习，把方法变成习惯', route: 'tools/#weekly-practice' }
];

const MODEL_IDS = ['first-principles', 'second-order', 'inversion', 'probabilistic', 'opportunity-cost', 'systems'];
const FEATURED_MAIN = 'first-principles-thinking';
const FEATURED_LIST = ['confirmation-bias', 'bayesian-thinking', 'what-is-systems-thinking', 'spaced-repetition-retrieval', 'julia-galef-scout-mindset'];
const TOOL_PREVIEW = [
  ['model-selector', '思维模型选择器', '描述问题，选择合适的分析框架'],
  ['bias-quiz', '认知偏差自测', '16 道情境题，认识自己的判断盲区'],
  ['decision-analyzer', '决策分析器', '把选项、约束与风险摊开比较'],
  ['decision-journal', '决策日志', '记录判断，用时间与反馈学习'],
  ['first-principles', '第一性原理分析器', '七步拆解假设，找到新路径'],
  ['learning-plan', '学习计划生成器', '按目标与时间生成分阶段计划'],
  ['argument-checker', '逻辑论证检查器', '检查主张、理由与隐含假设'],
  ['weekly-practice', '每周认知练习', '八周循环，把思考变成行动']
];

const THINKERS = [
  { slug: 'charlie-munger-mental-models', name: 'Charlie Munger', years: '1924–2023', role: '投资家 · 多元思维模型', focus: '跨学科模型格栅、逆向思考与激励机制' },
  { slug: 'daniel-kahneman-judgment', name: 'Daniel Kahneman', years: '1934–2024', role: '心理学家 · 诺贝尔经济学奖得主', focus: '启发式与偏差、前景理论、判断噪声' },
  { slug: 'richard-feynman-scientific-thinking', name: 'Richard Feynman', years: '1918–1988', role: '物理学家 · 科学传播者', focus: '不欺骗自己的科学诚实与费曼学习法' },
  { slug: 'nassim-taleb-uncertainty', name: 'Nassim Taleb', years: '1960–', role: '风险研究者 · 作家', focus: '黑天鹅、随机性与反脆弱' },
  { slug: 'donella-meadows-systems-thinking', name: 'Donella Meadows', years: '1941–2001', role: '系统科学家 · 《系统之美》作者', focus: '存量流量、反馈回路与杠杆点' },
  { slug: 'julia-galef-scout-mindset', name: 'Julia Galef', years: '当代', role: '作家 · Rationally Speaking 主持人', focus: '士兵心态与探索者心态，如何更诚实地看待现实' }
];

function renderPathMobile() {
  return `<ol class="path-mobile" aria-label="认知成长路径（列表版）">
    ${PATH_STEPS.map(
      (s) => `<li><a class="path-step" href="${href(s.route)}">
        <span class="path-step-num">${s.num}</span>
        <span class="path-step-text"><strong>${escapeHtml(s.title)}</strong><small>${escapeHtml(s.desc)}</small></span>
        ${icon('arrowRight')}
      </a></li>`
    ).join('')}
  </ol>`;
}

function renderModels() {
  return MODEL_IDS.map((id) => MODELS.find((m) => m.id === id))
    .filter(Boolean)
    .map(
      (m) => `<article class="model-card">
        <div class="model-card-head"><span class="model-symbol">${m.symbol}</span><span class="model-en">${escapeHtml(m.en)}</span></div>
        <h3><a href="${href(`articles/${m.article}/`)}">${escapeHtml(m.name)}</a></h3>
        <p>${escapeHtml(m.oneLine)}</p>
        <a class="text-link" href="${href(`articles/${m.article}/`)}">阅读模型${icon('arrowRight')}</a>
      </article>`
    )
    .join('');
}

export function render() {
  const hero = PHOTOS.heroLibrary;
  const telescope = PHOTOS.telescope;
  const readingPhoto = PHOTOS.readingVintage;
  const featuredMain = getArticle(FEATURED_MAIN);
  const featuredList = FEATURED_LIST.map(getArticle).filter(Boolean);
  const week = getWeekInfo();
  const weekDone = isWeekDone(week.key, loadWeeklyState());
  const starterBooks = ['make-it-stick', 'thinking-fast-and-slow', 'scout-mindset', 'thinking-in-systems', 'superforecasting']
    .map((id) => BOOKS.find((b) => b.id === id))
    .filter(Boolean);
  const totalReadMins = 0;

  const html = `
  <section class="hero" aria-labelledby="hero-title">
    <div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow hero-eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>MIND CRAFT · 认知升级知识平台</p>
        <h1 class="hero-title" id="hero-title">真正的认知升级，<br/><em>是学会重新理解世界。</em></h1>
        <p class="hero-lead">从思维模型到第一性原理，从认知偏差到系统思考，从知识积累到独立判断。建立一套属于自己的思考系统，让复杂世界变得更清晰。</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${href('articles/what-is-cognition/')}">开始认知升级${icon('arrowRight')}</a>
          <a class="btn btn-secondary" href="${href('categories/mental-models/')}">探索思维模型</a>
        </div>
        <p class="hero-slogan-en">Think Clearly. Understand Deeply. Decide Better.</p>
      </div>
      <div class="hero-visual">
        <figure class="hero-photo">
          <img src="${asset(photoUrl('heroLibrary'))}" width="1200" height="1500" alt="${escapeHtml(hero.alt)}" fetchpriority="high" decoding="async" />
          <figcaption class="hero-credit">Photo · Michael D Beckwith · CC0</figcaption>
        </figure>
        <div class="hero-note">
          <span class="hero-note-label">本期主题 · VOL. 01</span>
          <p>在信息过载的时代，<br/>如何保有独立判断？</p>
          <span class="hero-note-meta">64 篇阅读计划 · 2026</span>
        </div>
        <div class="hero-seal" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="112" height="112">
            <defs><path id="seal-circle" d="M 60,60 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"/></defs>
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="1"/>
            <circle cx="60" cy="60" r="30" fill="none" stroke="currentColor" stroke-width="0.8"/>
            <text font-size="9.4" letter-spacing="2.3" fill="currentColor"><textPath href="#seal-circle" startOffset="0">THINK CLEARLY · UNDERSTAND DEEPLY · DECIDE BETTER · </textPath></text>
            <path d="M60 46 L64 56 L74 60 L64 64 L60 74 L56 64 L46 60 L56 56 Z" fill="currentColor"/>
          </svg>
        </div>
      </div>
    </div>
    <div class="container">
      <dl class="hero-stats" aria-label="网站内容概览">
        <div><dt>知识栏目</dt><dd><strong>10</strong><span>个</span></dd></div>
        <div><dt>深度文章</dt><dd><strong>60</strong><span>篇</span></dd></div>
        <div><dt>认知工具</dt><dd><strong>8</strong><span>个</span></dd></div>
        <div><dt>经典书目</dt><dd><strong>18</strong><span>本</span></dd></div>
        <div><dt>原创图表</dt><dd><strong>15</strong><span>张</span></dd></div>
      </dl>
    </div>
  </section>

  <section class="manifesto section" id="manifesto" aria-labelledby="manifesto-title">
    <div class="container manifesto-grid">
      <div class="manifesto-aside">
        <p class="eyebrow">MANIFESTO · 网站宣言</p>
        <span class="manifesto-num" aria-hidden="true">01</span>
      </div>
      <div class="manifesto-main">
        <h2 class="display-title" id="manifesto-title">为什么我们需要<br/>升级自己的认知？</h2>
        <div class="manifesto-text">
          <p class="manifesto-lead">我们每天接触大量信息，却不一定更接近真相。</p>
          <p>我们拥有越来越多工具，却不一定更擅长解决问题。</p>
          <p>真正重要的不是记住多少知识，而是能否发现问题、理解关系、识别偏差、更新观点，并把知识转化为行动。</p>
          <p class="manifesto-em">认知升级，就是不断改进自己理解世界的方式。</p>
        </div>
        <a class="text-link" href="${href('about/')}">了解 MindCraft 的编辑原则${icon('arrowRight')}</a>
      </div>
    </div>
  </section>

  <section class="section section-tint path-section" id="path" aria-labelledby="path-title">
    <div class="container">
      ${sectionHeader({
        eyebrow: 'LEARNING PATH · 认知成长路径',
        title: '把认知升级，当作一条可以反复走的路线',
        desc: '九个相互关联的站点，从认识自己的思维开始，走到持续实践与更新。不必按顺序“通关”——遇到真实问题时，可以从任何一站重新出发。'
      })}
      <div class="growth-path-wrap" aria-label="认知成长路径交互图">
        ${growthSvg}
      </div>
      ${renderPathMobile()}
    </div>
  </section>

  <section class="section categories-section" id="categories" aria-labelledby="categories-title">
    <div class="container">
      ${sectionHeader({
        eyebrow: 'TEN PILLARS · 知识地图',
        title: '十个栏目，搭起一套完整的思考系统',
        desc: '从大脑如何理解世界，到如何在现实工作中做出更好的选择。每个栏目六篇长文，既能按顺序读，也能带着问题查。',
        link: 'articles/',
        linkLabel: '浏览全部文章'
      })}
      <div class="category-grid">
        ${CATEGORIES.map((c, i) => categoryCard(c, getCategoryCount(c.id), i)).join('')}
      </div>
    </div>
  </section>

  <section class="section models-section" id="models" aria-labelledby="models-title">
    <div class="container">
      ${sectionHeader({
        eyebrow: 'MENTAL MODELS · 精选思维模型',
        title: '不背名词，先学会问更好的问题',
        desc: '每个模型都是一种看世界的视角。我们只选了六个最常用的作为起点，但请记住：模型是工具，不是现实本身。',
        link: 'categories/mental-models/',
        linkLabel: '进入思维模型栏目'
      })}
      <div class="model-grid">${renderModels()}</div>
      <div class="section-foot-note">
        <p>${icon('info')} 想根据具体问题挑选模型？试试 <a href="${href('tools/#model-selector')}">思维模型选择器</a>。</p>
      </div>
    </div>
  </section>

  <section class="science-feature" aria-labelledby="science-title">
    <div class="container">
      <div class="feature-panel">
        <figure class="feature-media">
          <img src="${asset(photoUrl('telescope'))}" width="1600" height="1067" loading="lazy" decoding="async" alt="${escapeHtml(telescope.alt)}" />
          <figcaption>${escapeHtml(telescope.title)} · ${escapeHtml(telescope.author)} · ${escapeHtml(telescope.license)}</figcaption>
        </figure>
        <div class="feature-copy">
          <p class="eyebrow eyebrow-light">COGNITIVE SCIENCE · 认知科学与心理学</p>
          <h2 id="science-title">人不是理性的计算器，<br/>但可以设计更好的判断过程。</h2>
          <p>从特沃斯基与卡尼曼的启发式与偏差研究，到前景理论、情绪与群体影响——我们既介绍经典发现，也标明哪些结论存在争议、哪些流行说法被过度简化。</p>
          <ol class="feature-topics">
            <li><a href="${href('articles/common-cognitive-biases/')}"><span>01</span>常见认知偏差：为什么我们经常欺骗自己？${icon('arrowRight')}</a></li>
            <li><a href="${href('articles/confirmation-bias/')}"><span>02</span>确认偏误：为什么只愿意看到支持自己的证据？${icon('arrowRight')}</a></li>
            <li><a href="${href('articles/loss-aversion/')}"><span>03</span>损失厌恶：失去为什么比获得更难受？${icon('arrowRight')}</a></li>
            <li><a href="${href('articles/emotions-and-decisions/')}"><span>04</span>情绪如何影响判断、关系和决策？${icon('arrowRight')}</a></li>
          </ol>
          <a class="btn btn-light" href="${href('categories/psychology/')}">进入心理学栏目${icon('arrowRight')}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section featured-section" id="featured" aria-labelledby="featured-title">
    <div class="container">
      ${sectionHeader({
        eyebrow: 'DEEP READING · 深度文章',
        title: '值得花十分钟，慢慢读完的文章',
        desc: '不是速读卡片，也不是名言合集。每一篇都从问题出发，讲清概念、证据、用法与边界，并留给你一个可以动手的练习。',
        link: 'articles/',
        linkLabel: '全部 60 篇文章'
      })}
      <div class="featured-grid">
        <article class="featured-main">
          <a class="featured-main-media" href="${href(`articles/${featuredMain.slug}/`)}" aria-hidden="true" tabindex="-1">
            <img src="${asset(photoUrl('readingVintage'))}" width="1400" height="933" loading="lazy" decoding="async" alt="${escapeHtml(PHOTOS.readingVintage.alt)}" />
          </a>
          <div class="featured-main-body">
            <div class="featured-main-meta">${categoryPill(featuredMain.category)}<span>${formatDate(featuredMain.date)}</span><span>${featuredMain.readingMinutes} 分钟阅读</span></div>
            <h3><a href="${href(`articles/${featuredMain.slug}/`)}">${escapeHtml(featuredMain.title)}</a></h3>
            <p>${escapeHtml(featuredMain.summary)}</p>
            <div class="featured-main-actions">
              <a class="btn btn-primary btn-small" href="${href(`articles/${featuredMain.slug}/`)}">阅读全文${icon('arrowRight')}</a>
              ${bookmarkButton(featuredMain, { withText: true, extraClass: 'bookmark-btn-light' })}
            </div>
          </div>
        </article>
        <ol class="featured-list">
          ${featuredList
            .map((a, i) => {
              const item = getArticle(a.slug);
              return `<li class="featured-item">
                <a class="featured-item-link" href="${href(`articles/${item.slug}/`)}">
                  <span class="featured-item-num">${String(i + 2).padStart(2, '0')}</span>
                  <span class="featured-item-main">
                    <span class="featured-item-cat">${escapeHtml(item.category.name)} · ${item.readingMinutes} 分钟</span>
                    <strong>${escapeHtml(item.title)}</strong>
                    <span class="featured-item-summary">${escapeHtml(item.summary)}</span>
                  </span>
                  ${icon('arrowUpRight')}
                </a>
              </li>`;
            })
            .join('')}
        </ol>
      </div>
    </div>
  </section>

  <section class="section thinkers-section" id="thinkers" aria-labelledby="thinkers-title">
    <div class="container">
      ${sectionHeader({
        eyebrow: 'THINKERS · 真实人物思想',
        title: '回到思想家的原始语境，而不是只记住一句名言',
        desc: '我们区分人物原话、作者解读与后续评论，也说明他们的时代背景、贡献与局限。',
        link: 'categories/people/',
        linkLabel: '人物与经典栏目'
      })}
      <div class="thinker-grid">
        ${THINKERS.map((t, i) => {
          const a = getArticle(t.slug);
          return `<article class="thinker-card">
            <div class="thinker-top"><span class="thinker-index">${String(i + 1).padStart(2, '0')}</span><span class="thinker-years">${escapeHtml(t.years)}</span></div>
            <h3 class="thinker-name">${escapeHtml(t.name)}</h3>
            <p class="thinker-role">${escapeHtml(t.role)}</p>
            <p class="thinker-focus">${escapeHtml(t.focus)}</p>
            <a class="text-link" href="${href(`articles/${t.slug}/`)}">阅读人物研究${icon('arrowRight')}</a>
            <span class="thinker-watermark" aria-hidden="true">${escapeHtml(t.name.split(' ').pop().slice(0, 1))}</span>
          </article>`;
        }).join('')}
      </div>
    </div>
  </section>

  <section class="section books-preview" id="books" aria-labelledby="books-title">
    <div class="container books-preview-grid">
      <div class="books-preview-copy">
        <p class="eyebrow">READING LIST · 经典书目</p>
        <h2 class="display-title" id="books-title">如果不知道从哪里读起，<br/>先读这五本。</h2>
        <p class="books-preview-lead">${escapeHtml(READING_ORDER_NOTE)}</p>
        <ul class="starter-list">
          ${starterBooks.map((b, i) => `<li><span>${i + 1}</span><div><strong>${escapeHtml(b.cn)}</strong><small>${escapeHtml(b.en)} · ${escapeHtml(b.author.split('、')[0].replace(/（.*?）/g, ''))}</small></div></li>`).join('')}
        </ul>
        <a class="btn btn-primary" href="${href('books/')}">查看 18 本经典书目与阅读顺序${icon('arrowRight')}</a>
      </div>
      <div class="books-preview-shelf">
        ${starterBooks
          .map(
            (b, i) => `<a class="shelf-book shelf-book-${i + 1}" href="${href(`books/#book-${b.id}`)}" aria-label="${escapeHtml(b.cn)} ${escapeHtml(b.en)}">
              <img src="${asset(`images/covers/${b.id}.svg`)}" width="600" height="860" loading="lazy" decoding="async" alt="${escapeHtml(b.cn)}（${escapeHtml(b.en)}）原创文字封面" />
            </a>`
          )
          .join('')}
        <div class="shelf-caption">图为项目原创文字封面，非出版社原封面</div>
      </div>
    </div>
  </section>

  <section class="section lab-section" id="lab" aria-labelledby="lab-title">
    <div class="container lab-panel">
      <div class="lab-intro">
        <p class="eyebrow eyebrow-light">COGNITIVE TOOL LAB · 认知工具实验室</p>
        <h2 class="display-title" id="lab-title">把思考，变成<br/>可以练习的动作。</h2>
        <p>八个真正能用的交互工具：从挑选思维模型、做一次决策分析，到记录决策日志、生成学习计划。所有数据只保存在你的浏览器里，不上传服务器。</p>
        <a class="btn btn-light" href="${href('tools/')}">进入认知工具实验室${icon('arrowRight')}</a>
      </div>
      <ol class="lab-tool-list">
        ${TOOL_PREVIEW.map(
          ([id, name, desc], i) => `<li><a href="${href(`tools/#${id}`)}">
            <span class="lab-tool-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="lab-tool-text"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(desc)}</small></span>
            ${icon('arrowUpRight')}
          </a></li>`
        ).join('')}
      </ol>
    </div>
  </section>

  <section class="section weekly-section" id="weekly" aria-labelledby="weekly-title">
    <div class="container weekly-grid">
      <div class="weekly-intro">
        <p class="eyebrow">WEEKLY PRACTICE · 每周认知练习</p>
        <h2 class="display-title" id="weekly-title">每周一个小练习，<br/>把思考带回现实。</h2>
        <p>不是读更多，而是做一次。八周循环，每周 20–30 分钟，围绕一个具体的思考动作：换视角、找假设、画回路、做预测、写反方论证。</p>
        <a class="text-link" href="${href('tools/#weekly-practice')}">查看八周练习与历史记录${icon('arrowRight')}</a>
      </div>
      <article class="weekly-card">
        <div class="weekly-card-top">
          <span class="weekly-week">第 ${week.week} 周 · ${week.key}</span>
          <span class="weekly-status ${weekDone ? 'is-done' : ''}" data-home-week-status>${weekDone ? icon('check') + '本周已完成' : '本周练习 · 待完成'}</span>
        </div>
        <p class="weekly-theme">${escapeHtml(week.exercise.theme)} · ${escapeHtml(week.exercise.time)}</p>
        <h3>${escapeHtml(week.exercise.title)}</h3>
        <p class="weekly-why">${escapeHtml(week.exercise.why)}</p>
        <div class="weekly-card-actions">
          <a class="btn btn-primary btn-small" href="${href('tools/#weekly-practice')}">去做本周练习${icon('arrowRight')}</a>
          <span class="weekly-count">八周循环 · 本周为第 ${week.index + 1}/${WEEKLY_EXERCISES.length} 个练习</span>
        </div>
      </article>
    </div>
  </section>

  <section class="philosophy-section" id="philosophy" aria-labelledby="philosophy-title">
    <div class="container philosophy-inner">
      <p class="eyebrow">OUR PHILOSOPHY · 我们的立场</p>
      <div class="philosophy-quote-mark" aria-hidden="true">${icon('quote')}</div>
      <h2 class="philosophy-quote" id="philosophy-title">${escapeHtml(SITE.reminder)}</h2>
      <div class="philosophy-principles">
        <div><span>01</span><h3>区分证据与观点</h3><p>把研究结论、理论模型与个人判断分开说明，不编造研究，不把相关性说成因果。</p></div>
        <div><span>02</span><h3>标明模型的边界</h3><p>每个思维模型都有适用条件与失效场景。我们反对把任何模型包装成万能答案。</p></div>
        <div><span>03</span><h3>练习重于记住</h3><p>真正的认知升级，是能提出更好的问题、修正自己的判断，并在现实中做出更清醒的选择。</p></div>
      </div>
      <a class="btn btn-secondary" href="${href('about/')}">关于 MindCraft${icon('arrowRight')}</a>
    </div>
  </section>
  `;

  const meta = buildMeta({
    path: '',
    description: `${SITE.taglineZh}${SITE.description}`
  });

  return {
    html,
    meta,
    mount(root) {
      const svg = root.querySelector('.growth-path-wrap svg');
      if (svg) {
        const activate = (node) => {
          const route = node.getAttribute('data-route');
          if (route) window.dispatchEvent(new CustomEvent('mindcraft:navigate', { detail: { path: route } }));
        };
        svg.querySelectorAll('.gp-node').forEach((node) => {
          node.addEventListener('click', () => activate(node));
          node.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activate(node);
            }
          });
        });
      }
    }
  };
}
