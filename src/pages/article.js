import { getArticle, getAdjacentArticles, getRelatedArticles, getCategoryArticles } from '../data/articles/index.js';
import { getReferences } from '../data/references.js';
import { buildMeta, absUrl } from '../data/seo.js';
import { SITE } from '../data/site.js';
import { renderMarkdown } from '../scripts/markdown.js';
import { href, escapeHtml, formatDate, clamp, copyText, prefersReducedMotion } from '../scripts/utils.js';
import { toast } from '../components/toast.js';
import { icon } from '../components/icons.js';
import { articleCard, breadcrumb, categoryPill, bookmarkButton } from '../components/cards.js';

const REF_KIND_LABEL = { paper: '论文', book: '专著', web: '公开资料' };

export function render(slug) {
  const article = getArticle(slug);
  if (!article) return null;

  const rendered = renderMarkdown(article.body);
  const toc = rendered.toc;
  // 给 h2 目录项加序号
  let n = 0;
  const tocListHtml = `<ol class="toc-list">${toc
    .map((item) => {
      if (item.level === 2) {
        n += 1;
        return `<li class="toc-item toc-level-2"><a href="#${item.id}" data-toc-link="${item.id}"><span class="toc-idx">${String(n).padStart(2, '0')}</span><span>${escapeHtml(item.text)}</span></a></li>`;
      }
      return `<li class="toc-item toc-level-3"><a href="#${item.id}" data-toc-link="${item.id}"><span>${escapeHtml(item.text)}</span></a></li>`;
    })
    .join('')}</ol>`;

  const references = getReferences(article.refs || []);
  const { prev, next } = getAdjacentArticles(article);
  const related = getRelatedArticles(article, 3);
  const siblings = getCategoryArticles(article.categoryId);
  const positionInCat = siblings.findIndex((a) => a.slug === article.slug) + 1;

  const prevCard = prev
    ? `<a class="prev-next-card prev" href="${href(`articles/${prev.slug}/`)}"><span class="pn-label">${icon('chevronLeft')} 上一篇</span><strong>${escapeHtml(prev.title)}</strong></a>`
    : `<a class="prev-next-card prev" href="${href(`categories/${article.categoryId}/`)}"><span class="pn-label">${icon('chevronLeft')} 返回栏目</span><strong>${escapeHtml(article.category.name)}</strong></a>`;
  const nextCard = next
    ? `<a class="prev-next-card next" href="${href(`articles/${next.slug}/`)}"><span class="pn-label">下一篇 ${icon('chevronRight')}</span><strong>${escapeHtml(next.title)}</strong></a>`
    : `<a class="prev-next-card next" href="${href('articles/')}"><span class="pn-label">浏览更多 ${icon('chevronRight')}</span><strong>全部文章</strong></a>`;

  const html = `
  <div class="reading-progress" id="reading-progress" aria-hidden="true"><span data-progress-bar></span></div>
  <article class="article-page" data-article-slug="${escapeHtml(article.slug)}">
    <header class="article-header">
      <div class="container article-head-wrap">
        ${breadcrumb([{ label: '首页', href: '' }, { label: article.category.name, href: `categories/${article.categoryId}/` }, { label: article.title }])}
        <div class="article-head-top">
          ${categoryPill(article.category)}
          <span class="article-position">栏目第 ${positionInCat} / ${siblings.length} 篇</span>
        </div>
        <h1 class="article-title">${escapeHtml(article.title)}</h1>
        <p class="article-summary">${escapeHtml(article.summary)}</p>
        <div class="article-meta-bar">
          <div class="article-byline">
            <span class="byline-avatar" aria-hidden="true">MC</span>
            <div>
              <strong>${SITE.author}</strong>
              <span>${formatDate(article.date)} 发布 · ${article.readingMinutes} 分钟阅读 · 约 ${article.wordCount} 字</span>
            </div>
          </div>
          <div class="article-actions">
            ${bookmarkButton(article, { withText: true })}
            <button type="button" class="btn-utility" data-copy-link>${icon('copy')}<span>复制链接</span></button>
          </div>
        </div>
      </div>
    </header>

    <div class="container article-layout">
      <aside class="article-aside">
        <nav class="toc" aria-label="文章目录">
          <p class="toc-title">本文目录</p>
          ${tocListHtml}
          <div class="toc-foot">
            <span>${article.readingMinutes} 分钟阅读</span>
            <span>${toc.filter((t) => t.level === 2).length} 个章节</span>
          </div>
        </nav>
        <details class="toc-mobile">
          <summary>${icon('layers')}<span>本文目录</span>${icon('chevronDown')}</summary>
          ${tocListHtml}
        </details>
      </aside>

      <div class="article-main">
        <div class="article-prose" data-article-prose>
          ${rendered.html}
        </div>

        <section class="article-takeaways" aria-labelledby="takeaways-title">
          <p class="eyebrow">KEY TAKEAWAYS</p>
          <h2 id="takeaways-title">读完这篇，带走三件事</h2>
          <ul>
            ${article.takeaways.map((t) => `<li>${icon('check')}<span>${escapeHtml(t)}</span></li>`).join('')}
          </ul>
        </section>

        <div class="article-tags" aria-label="文章标签">
          <span class="article-tags-label">标签</span>
          ${(article.tags || []).map((t) => `<a class="tag-chip" href="${href('articles/')}?tag=${encodeURIComponent(t)}"># ${escapeHtml(t)}</a>`).join('')}
        </div>

        <section class="article-references" aria-labelledby="refs-title">
          <div class="refs-head">
            <div>
              <p class="eyebrow">REFERENCES</p>
              <h2 id="refs-title">参考资料与延伸阅读</h2>
            </div>
            <button type="button" class="btn-utility" data-copy-refs>${icon('copy')}<span>复制参考列表</span></button>
          </div>
          <p class="refs-note">以下资料均为公开出版或公开可访问来源。正文是对这些资料的学习性整理，具体观点与可能的疏漏由编辑部负责；引用信息以原出版物为准。</p>
          <ol class="refs-list">
            ${references
              .map(
                (r) => `<li>
                  <span class="ref-kind ref-kind-${r.kind}">${REF_KIND_LABEL[r.kind] || '资料'}</span>
                  <div class="ref-body">
                    <span class="ref-text">${escapeHtml(r.text)}</span>
                    <a class="ref-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(shortUrl(r.url))}${icon('arrowUpRight')}</a>
                  </div>
                </li>`
              )
              .join('')}
          </ol>
        </section>

        <div class="article-disclaimer">
          <p><strong>编辑提醒：</strong>本文是对公开研究与理论的学习性整理，不构成心理诊断、医疗、法律或投资建议。若涉及个人健康或重大决策，请结合专业意见与自身情境判断。</p>
        </div>

        <div class="article-cta">
          <p class="article-cta-title">读完之后，花 10 分钟做一次练习。</p>
          <p>把刚读到的概念用在一个真实问题上，比再读一篇文章更有用。</p>
          <div class="article-cta-actions">
            <a class="btn btn-primary btn-small" href="${href('tools/#weekly-practice')}">去做每周认知练习${icon('arrowRight')}</a>
            <a class="btn btn-secondary btn-small" href="${href('tools/#decision-journal')}">写下一条决策日志${icon('arrowRight')}</a>
          </div>
        </div>
      </div>
    </div>

    <footer class="article-footer container">
      <nav class="article-prevnext" aria-label="上一篇与下一篇">
        ${prevCard}
        ${nextCard}
      </nav>

      ${
        related.length
          ? `<section class="related-section" aria-labelledby="related-title">
        <div class="section-head">
          <div class="section-head-main">
            <p class="eyebrow">KEEP READING</p>
            <h2 class="section-title" id="related-title">相关文章推荐</h2>
          </div>
          <a class="text-link section-link" href="${href(`categories/${article.categoryId}/`)}">更多「${escapeHtml(article.category.name)}」文章${icon('arrowRight')}</a>
        </div>
        <div class="related-grid">${related.map((a) => articleCard(a)).join('')}</div>
      </section>`
          : ''
      }

      <div class="article-back-cat">
        <a class="text-link" href="${href(`categories/${article.categoryId}/`)}">${icon('chevronLeft')} 返回栏目：${escapeHtml(article.category.name)}</a>
        <a class="text-link" href="${href('articles/')}">浏览全部文章${icon('arrowRight')}</a>
      </div>
    </footer>
  </article>`;

  const meta = buildMeta({
    title: article.title,
    description: article.summary,
    path: `articles/${article.slug}/`,
    type: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.summary,
        inLanguage: 'zh-CN',
        datePublished: article.date,
        dateModified: article.updated,
        wordCount: article.wordCount,
        timeRequired: `PT${article.readingMinutes}M`,
        articleSection: article.category.name,
        keywords: (article.tags || []).join(','),
        author: { '@type': 'Organization', name: SITE.author, url: SITE.url },
        publisher: { '@type': 'Organization', name: 'MindCraft 认知升级', url: SITE.url, logo: { '@type': 'ImageObject', url: absUrl('favicon.svg') } },
        mainEntityOfPage: { '@type': 'WebPage', '@id': absUrl(`articles/${article.slug}/`) },
        image: absUrl('images/og-cover.jpg'),
        isPartOf: { '@type': 'WebSite', name: 'MindCraft 认知升级', url: SITE.url }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: absUrl('') },
          { '@type': 'ListItem', position: 2, name: article.category.name, item: absUrl(`categories/${article.categoryId}/`) },
          { '@type': 'ListItem', position: 3, name: article.title, item: absUrl(`articles/${article.slug}/`) }
        ]
      }
    ]
  });

  return {
    html,
    meta,
    mount(root) {
      const prose = root.querySelector('[data-article-prose]');
      const progressBar = root.querySelector('[data-progress-bar]');
      const tocLinks = [...root.querySelectorAll('[data-toc-link]')];
      const headings = tocLinks
        .map((link) => document.getElementById(link.getAttribute('data-toc-link')))
        .filter(Boolean);
      let ticking = false;

      const update = () => {
        ticking = false;
        if (!prose) return;
        const rect = prose.getBoundingClientRect();
        const headerOffset = 110;
        const viewport = window.innerHeight || 800;
        const total = Math.max(1, rect.height - viewport * 0.55);
        const passed = clamp(headerOffset + 40 - rect.top, 0, total);
        const pct = clamp((passed / total) * 100, 0, 100);
        if (progressBar) progressBar.style.width = `${pct}%`;

        let activeId = headings.length ? headings[0].id : '';
        const threshold = 150;
        for (const h of headings) {
          if (h.getBoundingClientRect().top <= threshold) activeId = h.id;
          else break;
        }
        tocLinks.forEach((link) => {
          const active = link.getAttribute('data-toc-link') === activeId;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();

      const onTocClick = (e) => {
        const link = e.target.closest('[data-toc-link]');
        if (!link) return;
        e.preventDefault();
        const id = link.getAttribute('data-toc-link');
        const target = document.getElementById(id);
        if (!target) return;
        const details = root.querySelector('.toc-mobile');
        if (details) details.open = false;
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        try {
          history.replaceState(history.state, '', `#${id}`);
        } catch (err) {
          /* ignore */
        }
        setActiveLink(id);
        function setActiveLink(activeId) {
          tocLinks.forEach((l) => {
            const active = l.getAttribute('data-toc-link') === activeId;
            l.classList.toggle('is-active', active);
            if (active) l.setAttribute('aria-current', 'location');
            else l.removeAttribute('aria-current');
          });
        }
      };
      root.addEventListener('click', onTocClick);

      const copyBtn = root.querySelector('[data-copy-link]');
      const onCopy = async () => {
        const ok = await copyText(meta.canonical);
        toast(ok ? '文章链接已复制' : '复制失败，请手动复制浏览器地址栏链接');
      };
      if (copyBtn) copyBtn.addEventListener('click', onCopy);

      const refsBtn = root.querySelector('[data-copy-refs]');
      const onCopyRefs = async () => {
        const text = references.map((r, i) => `[${i + 1}] ${r.text} ${r.url}`).join('\n');
        const ok = await copyText(text);
        toast(ok ? '参考资料列表已复制' : '复制失败，请手动选择文本复制');
      };
      if (refsBtn) refsBtn.addEventListener('click', onCopyRefs);

      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        root.removeEventListener('click', onTocClick);
        if (progressBar) progressBar.style.width = '0%';
      };
    }
  };
}

function shortUrl(url = '') {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, '')}${u.pathname.length > 1 ? u.pathname.slice(0, 26) : ''}${u.pathname.length > 27 ? '…' : ''}`;
  } catch (e) {
    return url;
  }
}
