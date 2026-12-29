import { SITE } from '../data/site.js';
import { PHOTOS, photoUrl } from '../data/photos.js';
import { buildMeta } from '../data/seo.js';
import { asset, href, escapeHtml } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { breadcrumb } from '../components/cards.js';

export function render() {
  const photo = PHOTOS.galaxy;
  const photoRows = Object.entries(PHOTOS)
    .map(
      ([key, p]) => `<tr>
        <td><a href="${asset(photoUrl(key))}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.file)}</a></td>
        <td>${escapeHtml(p.title)}</td>
        <td>${escapeHtml(p.author)}</td>
        <td><a href="${escapeHtml(p.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.license)}</a></td>
        <td><a href="${escapeHtml(p.source)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons${icon('arrowUpRight')}</a></td>
      </tr>`
    )
    .join('');

  const html = `
  <div class="about-page">
    <section class="page-hero about-hero">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '关于 MindCraft' }])}
        <div class="about-hero-grid">
          <div class="about-hero-copy">
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>ABOUT MIND CRAFT · 关于我们</p>
            <h1 class="page-title">帮助普通人，<br/>学会更好地思考。</h1>
            <p class="page-lead">MindCraft 是一个面向普通人的认知升级知识平台。我们整理认知科学、思维模型、底层逻辑、批判性思维、决策科学与个人成长中真正经得起追问的内容，并把它们变成可以阅读、可以练习、可以带回现实的工具。</p>
            <p class="about-slogan">Think Clearly. Understand Deeply. Decide Better.<br/><span>看清问题本质，建立自己的思考系统。</span></p>
          </div>
          <figure class="about-hero-media">
            <img src="${asset(photoUrl('galaxy'))}" width="1600" height="1067" alt="${escapeHtml(photo.alt)}" fetchpriority="high" decoding="async" />
            <figcaption>${escapeHtml(photo.title)} · ${escapeHtml(photo.author)} · ${escapeHtml(photo.license)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="section about-story">
      <div class="container about-narrow">
        <p class="eyebrow">WHY MIND CRAFT · 为什么做这个网站</p>
        <h2 class="display-title">信息更多了，<br/>但我们并没有自动变得更清醒。</h2>
        <div class="about-prose">
          <p>我们每天接触的信息比任何一代人都多，却常常更容易被标题、情绪和立场带着走。我们收藏了大量“干货”，却很难在真正需要判断的时候想起并用上。市面上并不缺思维模型清单，缺的是把每个模型的来源、用法、局限讲清楚，并愿意承认“这个模型在这里不适用”的内容。</p>
          <p>MindCraft 想做的是补上这一层：不把复杂思想压成一句适合转发的名言，不把有争议的心理学研究包装成铁律，也不承诺“学会某个模型就能变聪明”。我们希望每一篇文章都能帮助你更准确地理解一个概念、更诚实地看待证据，并带走一个可以马上开始的练习。</p>
          <p>认知升级不是知道更多概念，而是能够用更好的方式理解世界、判断信息、解决问题，并做出更好的选择。这也是整个网站唯一想推动的事。</p>
        </div>
      </div>
    </section>

    <section class="section section-tint about-principles">
      <div class="container">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">PRINCIPLES · 我们的原则</p>
            <h2 class="section-title">编辑与写作的六条底线</h2>
            <p class="section-desc">这些原则不能保证我们永远正确，但能让你知道我们如何工作，以及发现错误时该怎样要求我们修正。</p>
          </div>
        </div>
        <div class="principle-grid">
          <article><span>01</span><h3>区分研究、理论与观点</h3><p>明确标注哪些是经过同行评议的研究发现，哪些是解释性理论或作者判断；对存在重复性争议的结论说明争议，不把实验室效应直接说成现实规律。</p></article>
          <article><span>02</span><h3>不编造研究与引语</h3><p>不虚构实验、统计数据或名人原话。人物文章尽量使用公开原始文本，并区分人物本人的表述、后人整理与我们的解读。</p></article>
          <article><span>03</span><h3>相关不等于因果</h3><p>在谈到某个因素“导致”某个结果之前，先问有没有混杂变量、反向因果与选择偏差；不用单个成功故事证明普遍规律。</p></article>
          <article><span>04</span><h3>写出模型的边界</h3><p>每个思维模型都有适用条件、失效场景与可能被误用的地方。我们反对把第一性原理、系统思考或概率思维当作万能答案。</p></article>
          <article><span>05</span><h3>不提供速成承诺</h3><p>好的判断来自长期练习、反馈与校准，而不是读完一篇文章。网站里的工具只帮助你组织思考，不替你做决定，也不提供心理诊断。</p></article>
          <article><span>06</span><h3>让来源可被访问</h3><p>每篇文章附参考资料，优先引用原始论文、学术专著、大学资源与权威百科，并尽量提供读者可以直接打开阅读的公开链接。</p></article>
        </div>
      </div>
    </section>

    <section class="section about-method">
      <div class="container about-method-grid">
        <div>
          <p class="eyebrow">EDITORIAL PROCESS · 内容如何产生</p>
          <h2 class="display-title">一篇文章的<br/>五道工序</h2>
          <p class="about-method-note">我们使用 AI 辅助整理与编写初稿，但每篇内容都按照同一套编辑标准组织、核对与修订。如果你发现事实错误、失效链接或表述不当，欢迎在 GitHub 提交 issue。</p>
          <a class="btn btn-secondary btn-small" href="${SITE.repo}/issues" target="_blank" rel="noopener noreferrer">在 GitHub 提交勘误${icon('arrowUpRight')}</a>
        </div>
        <ol class="method-steps">
          <li><span>01</span><div><strong>从一个真问题出发</strong><p>先写清这篇文章要回答什么、为什么值得普通人花时间读，而不是从“我要介绍某个名词”开始。</p></div></li>
          <li><span>02</span><div><strong>回到可核对的来源</strong><p>优先查找原始论文、学术专著与大学公开资源；区分研究结论、理论模型与二手转述。</p></div></li>
          <li><span>03</span><div><strong>用通俗语言重写</strong><p>先解释术语，再进入原理；每篇至少包含一个现实案例、一个可执行练习和适用边界说明。</p></div></li>
          <li><span>04</span><div><strong>专门寻找反例与争议</strong><p>检查论证是否把相关写成因果、是否夸大研究效应、是否忽略了失败案例与替代解释。</p></div></li>
          <li><span>05</span><div><strong>保持可修订</strong><p>标注资料性质与局限，欢迎读者指正。知识会更新，文章也应如此。</p></div></li>
        </ol>
      </div>
    </section>

    <section class="section section-tint about-not">
      <div class="container">
        <div class="about-not-grid">
          <div>
            <p class="eyebrow">WHAT WE ARE NOT · 我们不是什么</p>
            <h2 class="display-title">有些事，<br/>MindCraft 刻意不做。</h2>
          </div>
          <ul class="about-not-list">
            <li>${icon('close')}<div><strong>不是名人名言网站</strong><p>名言可以提供启发，但不能代替论证。我们更关心一句话背后的推理、证据与语境。</p></div></li>
            <li>${icon('close')}<div><strong>不是速成成功学</strong><p>没有“三招看透人性”“七个习惯改变命运”。复杂问题很少有这样的解法。</p></div></li>
            <li>${icon('close')}<div><strong>不是心理诊断或临床测评</strong><p>认知偏差自测是教育练习，不是人格测试、心理诊断或治疗建议。</p></div></li>
            <li>${icon('close')}<div><strong>不是替你作决定的机器</strong><p>工具帮助你摊开选项、假设与风险，但不会也不应该替你做价值判断。</p></div></li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section about-howto">
      <div class="container">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">HOW TO USE · 如何使用本站</p>
            <h2 class="section-title">四种用法，任选其一</h2>
            <p class="section-desc">不需要按顺序学完所有内容。最有效的方式，是带着你眼下真实的问题来。</p>
          </div>
        </div>
        <div class="howto-grid">
          <a class="howto-card" href="${href('categories/cognition/')}"><span>01</span><h3>系统入门</h3><p>从「认知基础」开始，按栏目顺序读，每周 2–3 篇，并完成每篇末尾的练习。</p><span class="text-link">进入认知基础${icon('arrowRight')}</span></a>
          <a class="howto-card" href="${href('articles/')}"><span>02</span><h3>带着问题查</h3><p>在全部文章中按栏目、标签或关键词筛选，找到与当前困境相关的概念与工具。</p><span class="text-link">浏览全部文章${icon('arrowRight')}</span></a>
          <a class="howto-card" href="${href('tools/')}"><span>03</span><h3>直接动手</h3><p>打开工具实验室：做一次决策分析、写一条决策日志，或完成本周的认知练习。</p><span class="text-link">进入工具箱${icon('arrowRight')}</span></a>
          <a class="howto-card" href="${href('books/')}"><span>04</span><h3>读原典</h3><p>从 18 本经典书目出发，按阅读路径深入一个领域，再回到网站文章交叉验证。</p><span class="text-link">查看书目${icon('arrowRight')}</span></a>
        </div>
      </div>
    </section>

    <section class="section sources-section" id="sources">
      <div class="container">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">SOURCES &amp; LICENSES · 来源与授权</p>
            <h2 class="section-title">图片来源、原创图表与引用规范</h2>
            <p class="section-desc">本站不使用远程图片外链。所有摄影图片都已下载到本地、压缩为 WebP，并按原作者许可署名；授权信息如下。</p>
          </div>
        </div>

        <div class="about-prose sources-text">
          <h3>摄影图片</h3>
          <p>以下 10 张照片均来自 Wikimedia Commons，属于公共领域、CC0 或 CC BY 系列许可。我们进行了裁切、等比缩放与 WebP 压缩，未移除原许可要求的信息。CC BY 许可要求署名，本站已在页面图片说明或本表中标注作者、许可与来源。</p>
        </div>
        <div class="table-wrap sources-table">
          <table>
            <thead><tr><th scope="col">本地文件</th><th scope="col">原作品</th><th scope="col">作者</th><th scope="col">许可</th><th scope="col">来源</th></tr></thead>
            <tbody>${photoRows}</tbody>
          </table>
        </div>

        <div class="sources-notes">
          <div><h3>原创 SVG 图表（15 张）</h3><p>认知信息处理流程、思维模型知识地图、第一性原理拆解、二阶思维因果链、相关与因果对比、认知偏差分类、贝叶斯更新、决策树、反馈回路、因果回路、知识迁移、学习与记忆曲线、元认知流程、论证结构、认知成长路径——均由本项目以原生 SVG 元素绘制，没有嵌入位图，位于 <code>src/assets/svg/</code>。</p></div>
          <div><h3>原创书籍封面（18 张）</h3><p>书目页的封面是本项目制作的文字封面，不是出版社原封面，位于 <code>public/images/covers/</code>。书籍内容介绍基于公开出版信息整理，不复制原书大段内容。</p></div>
          <div><h3>文章与参考资料</h3><p>除另有注明外，本站文章与原创图表由 MindCraft 编辑部创作，转载或引用请注明“MindCraft 认知升级”及原文链接。文章末尾的参考资料版权归原作者与出版方所有；链接指向公开的 DOI、出版社、百科或机构页面。</p></div>
          <div><h3>技术与隐私</h3><p>本站是使用 Vite 构建的静态站点，没有后端账号系统、广告或第三方统计脚本。收藏、主题偏好与工具数据仅保存在你当前浏览器的 localStorage 中；清除浏览器数据即会丢失。源码开源于 <a href="${SITE.repo}" target="_blank" rel="noopener noreferrer">GitHub</a>。</p></div>
        </div>

        <div class="about-reminder">
          ${icon('quote')}
          <p>${escapeHtml(SITE.reminder)}</p>
        </div>
      </div>
    </section>
  </div>`;

  const meta = buildMeta({
    title: '关于 MindCraft：编辑原则、内容方法与来源授权',
    description: '了解 MindCraft 的使命、编辑底线、内容生产流程、图片授权与原创图表说明。我们致力于把认知科学、思维模型与决策工具讲得准确、清楚、可用。',
    path: 'about/',
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: '关于 MindCraft',
      description: 'MindCraft 是一个面向普通人的认知升级知识平台，提供认知科学、思维模型、底层逻辑、批判性思维与决策科学的中文深度内容与交互工具。',
      url: 'https://steque.github.io/mindcraft/about/',
      inLanguage: 'zh-CN',
      isPartOf: { '@type': 'WebSite', name: 'MindCraft 认知升级', url: SITE.url }
    }
  });

  return { html, meta };
}
