import { BOOKS, READING_STAGES, READING_ORDER_NOTE } from '../data/books.js';
import { RESOURCES } from '../data/resources.js';
import { PHOTOS, photoUrl } from '../data/photos.js';
import { getArticle } from '../data/articles/index.js';
import { buildMeta, absUrl } from '../data/seo.js';
import { asset, href, escapeHtml } from '../scripts/utils.js';
import { icon } from '../components/icons.js';
import { breadcrumb } from '../components/cards.js';

export function render() {
  const photo = PHOTOS.mainHall;
  const bookById = Object.fromEntries(BOOKS.map((b) => [b.id, b]));

  const html = `
  <div class="books-page">
    <section class="page-hero books-hero">
      <div class="container">
        ${breadcrumb([{ label: '首页', href: '' }, { label: '书籍与学习资源' }])}
        <div class="books-hero-grid">
          <div class="books-hero-copy">
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>READING &amp; RESOURCES · 书籍与学习资源</p>
            <h1 class="page-title">读对的书，<br/>也要知道怎样读。</h1>
            <p class="page-lead">18 本值得反复阅读的经典，覆盖思维模型、判断与决策、系统思考、学习科学与批判性思维；另有 7 个可以长期使用的参考网站。我们说明每本书的核心、适合谁、阅读顺序与局限，也写明每个网站该在什么阶段用、不能替代什么。</p>
            <div class="books-hero-actions">
              <a class="btn btn-primary" href="#reading-path">从阅读路径开始${icon('arrowRight')}</a>
              <a class="btn btn-secondary" href="#book-list">浏览 18 本书</a>
            </div>
            <dl class="books-hero-stats">
              <div><dt>经典书目</dt><dd>18 本</dd></div>
              <div><dt>参考网站</dt><dd>7 个</dd></div>
              <div><dt>阅读阶段</dt><dd>3 个</dd></div>
            </dl>
          </div>
          <figure class="books-hero-media">
            <img src="${asset(photoUrl('mainHall'))}" width="1600" height="1000" alt="${escapeHtml(photo.alt)}" fetchpriority="high" decoding="async" />
            <figcaption>${escapeHtml(photo.title)} · ${escapeHtml(photo.author)} · ${escapeHtml(photo.license)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="section reading-path" id="reading-path" aria-labelledby="path-title">
      <div class="container">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">HOW TO START · 阅读路径</p>
            <h2 class="section-title" id="path-title">不必一次读完 18 本，先按阶段选书</h2>
            <p class="section-desc">先建立“人会怎样出错、如何学习、如何表达不确定性”的框架，再进入组织、风险与科学哲学。每个阶段的书都可以独立读。</p>
          </div>
        </div>
        <div class="stage-grid">
          ${READING_STAGES.map(
            (stage, i) => `<article class="stage-card">
              <div class="stage-head"><span class="stage-num">${String(i + 1).padStart(2, '0')}</span><span class="stage-count">${stage.books.length} 本</span></div>
              <h3>${escapeHtml(stage.title)}</h3>
              <p>${escapeHtml(stage.desc)}</p>
              <ul class="stage-books">
                ${stage.books
                  .map((id) => bookById[id])
                  .filter(Boolean)
                  .map((b) => `<li><a href="#book-${b.id}"><span>${String(b.order).padStart(2, '0')}</span>${escapeHtml(shortBookName(b))}</a></li>`)
                  .join('')}
              </ul>
            </article>`
          ).join('')}
        </div>
        <div class="reading-tip">
          ${icon('book')}
          <div><strong>如果只读五本</strong><p>${escapeHtml(READING_ORDER_NOTE)}</p></div>
        </div>
      </div>
    </section>

    <section class="section book-list-section" id="book-list" aria-labelledby="books-list-title">
      <div class="container books-container">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">THE LIST · 十八本经典</p>
            <h2 class="section-title" id="books-list-title">完整书目与阅读说明</h2>
            <p class="section-desc">编号 01–18 是我们的建议阅读顺序，但不必机械照搬。每本书都标注了主题、阶段、核心内容、主要观点、适合读者与关联网站文章，点击封面或索引可跳转。</p>
          </div>
        </div>

        <nav class="book-index" aria-label="书目快速索引">
          ${BOOKS.map((b) => `<a href="#book-${b.id}"><span>${String(b.order).padStart(2, '0')}</span>${escapeHtml(coverName(b))}</a>`).join('')}
        </nav>

        <div class="book-list">
          ${BOOKS.map((b) => {
            const related = (b.related || []).map(getArticle).filter(Boolean);
            return `<article class="book-card" id="book-${b.id}">
              <a class="book-cover" href="#book-${b.id}" aria-label="第 ${b.order} 本：${escapeHtml(b.en)}">
                <img src="${asset(`images/covers/${b.id}.svg`)}" width="600" height="860" loading="lazy" decoding="async" alt="${escapeHtml(b.cn)}（${escapeHtml(b.en)}）原创文字封面" />
              </a>
              <div class="book-info">
                <div class="book-topline">
                  <span class="book-order">NO. ${String(b.order).padStart(2, '0')}</span>
                  <span class="book-meta-tag">${escapeHtml(b.category)}</span>
                  <span class="book-meta-tag">${escapeHtml(b.stage)}阶段</span>
                  <span class="book-meta-tag">${escapeHtml(b.year)}</span>
                </div>
                <h3 class="book-title">${escapeHtml(coverName(b))}${bookSubtitle(b) ? `<small>${escapeHtml(bookSubtitle(b))}</small>` : ''}</h3>
                <p class="book-en">${escapeHtml(b.en)}</p>
                <p class="book-author">${escapeHtml(b.author)}</p>
                <p class="book-core">${escapeHtml(b.core)}</p>
                <div class="book-points">
                  <h4>值得带走的主要观点</h4>
                  <ul>${b.points.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
                </div>
                <dl class="book-facts">
                  <div><dt>适合读者</dt><dd>${escapeHtml(b.audience)}</dd></div>
                  <div><dt>推荐阅读顺序</dt><dd>${escapeHtml(b.orderNote)}</dd></div>
                </dl>
                ${
                  related.length
                    ? `<div class="book-related">
                      <span>关联网站文章</span>
                      ${related.map((a) => `<a class="text-link" href="${href(`articles/${a.slug}/`)}">${escapeHtml(shortArticleTitle(a.title))}${icon('arrowRight')}</a>`).join('')}
                    </div>`
                    : ''
                }
              </div>
            </article>`;
          }).join('')}
        </div>
        <p class="book-note">${icon('info')} 说明：封面均为本项目的原创文字封面，并非出版社原封面；中文书名优先采用有可靠依据的通行译名，暂无通行简体中文版的明确标注“中文暂译”。书目介绍为编辑部基于公开出版信息的整理，不替代原书阅读。</p>
      </div>
    </section>

    <section class="section resources-section" id="resources" aria-labelledby="resources-title">
      <div class="container">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">STAY CURIOUS · 延伸参考网站</p>
            <h2 class="section-title" id="resources-title">七个可以长期使用的参考网站</h2>
            <p class="section-desc">它们不是“关注了就等于学会”的收藏品。我们写明每个网站适合什么阶段、内容特点与局限，方便你在需要时取用，也能判断什么时候该离开它。</p>
          </div>
        </div>
        <div class="resource-grid">
          ${RESOURCES.map(
            (r, i) => `<article class="resource-card">
              <div class="resource-head">
                <span class="resource-num">${String(i + 1).padStart(2, '0')}</span>
                <a class="resource-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(r.name)}（在新窗口打开）">${icon('arrowUpRight')}</a>
              </div>
              <h3><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.name)}</a></h3>
              <p class="resource-tagline">${escapeHtml(r.tagline)}</p>
              <dl class="resource-facts">
                <div><dt>内容特点</dt><dd>${escapeHtml(r.content)}</dd></div>
                <div><dt>适合阶段</dt><dd>${escapeHtml(r.stage)}</dd></div>
                <div class="resource-limit"><dt>局限与提醒</dt><dd>${escapeHtml(r.limits)}</dd></div>
              </dl>
              <a class="resource-url" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}${icon('arrowUpRight')}</a>
            </article>`
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section books-cta">
      <div class="container books-cta-panel">
        <div>
          <p class="eyebrow eyebrow-light">FROM READING TO ACTION</p>
          <h2>读完之后，把一本书变成一个问题。</h2>
          <p>与其设定“今年读完 20 本”，不如选一本正在读的书，用学习计划生成器安排三周，再把书里的一个方法用在一件真实的小事上。</p>
        </div>
        <div class="books-cta-actions">
          <a class="btn btn-light" href="${href('tools/#learning-plan')}">生成我的学习计划${icon('arrowRight')}</a>
          <a class="btn btn-outline-light" href="${href('tools/#weekly-practice')}">查看本周认知练习</a>
        </div>
      </div>
    </section>
  </div>`;

  const meta = buildMeta({
    title: '书籍与学习资源：18 本经典与 7 个参考网站',
    description: 'MindCraft 精选 18 本认知科学、思维模型、决策与系统思考经典书目，附阅读顺序、核心观点、适合读者与局限性；另推荐 7 个高质量参考网站及其使用边界。',
    path: 'books/',
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'MindCraft 经典书目',
      numberOfItems: BOOKS.length,
      itemListElement: BOOKS.map((b) => ({
        '@type': 'ListItem',
        position: b.order,
        item: {
          '@type': 'Book',
          name: b.en,
          alternateName: b.cn,
          author: { '@type': 'Person', name: b.author },
          url: absUrl(`books/#book-${b.id}`)
        }
      }))
    }
  });

  return { html, meta };
}

function cleanCn(cn = '') {
  return cn.replace(/^中文暂译/, '').replace(/[《》]/g, '');
}
function coverName(b) {
  const clean = cleanCn(b.cn);
  return clean.includes('：') ? clean.split('：')[0] : clean;
}
function bookSubtitle(b) {
  const clean = cleanCn(b.cn);
  return clean.includes('：') ? clean.split('：').slice(1).join('：') : '';
}
function shortBookName(b) {
  return coverName(b);
}
function shortArticleTitle(title = '') {
  return title.length > 22 ? `${title.slice(0, 22)}…` : title;
}
