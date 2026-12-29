#!/usr/bin/env node
/**
 * 生成 18 本推荐书的原创 SVG 文字封面（不是出版社原封面）。
 * 运行：node scripts/make-covers.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BOOKS } from '../src/data/books.js';

const outDir = resolve(import.meta.dirname, '..', 'public', 'images', 'covers');
mkdirSync(outDir, { recursive: true });

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const FONT_SANS = "'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif";
const FONT_SERIF = "'Noto Serif SC','Songti SC','SimSun',serif";
const FONT_EN = "Georgia,'Times New Roman',serif";

function wrapEn(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!line) line = w;
    else if ((line + ' ' + w).length <= maxChars) line += ' ' + w;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  if (lines.length > 3) {
    return [lines.slice(0, 2).join(' '), lines.slice(2).join(' ')];
  }
  return lines;
}

function wrapCn(text, maxChars = 6) {
  if (text.length <= maxChars) return [text];
  if (text.length <= maxChars * 2) {
    const mid = Math.ceil(text.length / 2);
    // 尽量在标点或连词前断开
    const breakChars = ['与', '和', '的', '：', '，'];
    let cut = mid;
    for (let i = 1; i < text.length - 1; i++) {
      if (breakChars.includes(text[i]) && Math.abs(i - mid) <= 2) { cut = i; break; }
    }
    return [text.slice(0, cut), text.slice(cut)];
  }
  const size = Math.ceil(text.length / 3);
  return [text.slice(0, size), text.slice(size, size * 2), text.slice(size * 2)];
}

function coverTitle(cn) {
  let t = cn.replace(/^中文暂译/, '').replace(/[《》]/g, '');
  if (t.includes('：')) t = t.split('：')[0];
  return t;
}

function motif(index, accent, fg, light) {
  const kind = index % 6;
  const cx = 300;
  const cy = 292;
  switch (kind) {
    case 0:
      return `
        <circle cx="${cx}" cy="${cy}" r="150" fill="none" stroke="${accent}" stroke-width="2" opacity="0.85"/>
        <circle cx="${cx}" cy="${cy}" r="116" fill="none" stroke="${accent}" stroke-width="2" opacity="0.65"/>
        <circle cx="${cx}" cy="${cy}" r="82" fill="${accent}" opacity="0.9"/>
        <circle cx="${cx}" cy="${cy}" r="46" fill="${light}" opacity="0.92"/>
        <line x1="60" y1="${cy}" x2="540" y2="${cy}" stroke="${fg}" stroke-width="1.2" opacity="0.35"/>
        <line x1="${cx}" y1="130" x2="${cx}" y2="454" stroke="${fg}" stroke-width="1.2" opacity="0.35"/>`;
    case 1: {
      let out = '';
      for (let i = 0; i < 7; i++) {
        const x = 84 + i * 72;
        out += `<line x1="${x}" y1="128" x2="${x}" y2="452" stroke="${fg}" stroke-width="1" opacity="0.22"/>`;
      }
      for (let j = 0; j < 5; j++) {
        const y = 144 + j * 72;
        out += `<line x1="58" y1="${y}" x2="542" y2="${y}" stroke="${fg}" stroke-width="1" opacity="0.22"/>`;
      }
      const dots = [[156, 216, 26], [372, 216, 14], [444, 360, 30], [228, 360, 16], [300, 288, 44], [108, 432, 10], [516, 144, 12]];
      for (const [x, y, r] of dots) out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${accent}" opacity="0.9"/>`;
      return out;
    }
    case 2: {
      let out = '';
      for (let i = 0; i < 5; i++) {
        const off = i * 52;
        out += `<path d="M 48 ${384 - off} C 170 ${284 - off}, 280 ${464 - off}, 390 ${344 - off} S 520 ${300 - off}, 552 ${330 - off}" fill="none" stroke="${i === 2 ? accent : fg}" stroke-width="${i === 2 ? 3 : 1.4}" opacity="${i === 2 ? 0.95 : 0.35}"/>`;
      }
      out += `<circle cx="424" cy="176" r="54" fill="${accent}" opacity="0.9"/>`;
      return out;
    }
    case 3:
      return `
        <rect x="170" y="140" width="260" height="300" fill="none" stroke="${fg}" stroke-width="1.4" opacity="0.45" transform="rotate(18 300 290)"/>
        <rect x="170" y="140" width="260" height="300" fill="${accent}" opacity="0.82" transform="rotate(38 300 290)"/>
        <rect x="170" y="140" width="260" height="300" fill="none" stroke="${light}" stroke-width="1.6" opacity="0.8" transform="rotate(58 300 290)"/>
        <circle cx="300" cy="290" r="22" fill="${light}"/>`;
    case 4:
      return `
        <circle cx="300" cy="290" r="138" fill="none" stroke="${accent}" stroke-width="2.4"/>
        <ellipse cx="300" cy="290" rx="196" ry="72" fill="none" stroke="${fg}" stroke-width="1.4" opacity="0.5" transform="rotate(-28 300 290)"/>
        <circle cx="300" cy="160" r="30" fill="${accent}"/>
        <circle cx="458" cy="206" r="12" fill="${fg}" opacity="0.8"/>
        <circle cx="122" cy="386" r="18" fill="${accent}" opacity="0.85"/>
        <line x1="300" y1="160" x2="300" y2="428" stroke="${fg}" stroke-width="1.2" opacity="0.3" stroke-dasharray="4 6"/>`;
    default: {
      const pts = [[90, 420], [170, 200], [280, 330], [360, 160], [456, 270], [510, 414], [200, 420], [420, 420]];
      const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 2], [2, 4], [1, 6], [4, 7], [2, 6]];
      let out = '';
      for (const [a, b] of links) {
        out += `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="${fg}" stroke-width="1.3" opacity="0.4"/>`;
      }
      pts.forEach(([x, y], i) => {
        const r = [18, 12, 22, 14, 26, 10, 9, 9][i];
        out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i === 2 || i === 4 ? accent : light}" stroke="${fg}" stroke-width="1" opacity="0.95"/>`;
      });
      return out;
    }
  }
}

for (const book of BOOKS) {
  const [bg, fg, accent] = book.palette;
  // 判断底色明暗，用于图形配色
  const light = bg === '#191919' || bg === '#1F2F45' || bg === '#2D3A3A' || bg === '#223B4A' || bg === '#3B2F2A' || bg === '#5B3A36' || bg === '#7A2E2A' || bg === '#2E3B33' || bg === '#3F3A5E' || bg === '#2F5D62' || bg === '#29483D' ? '#F7F7F3' : bg;
  const ink = fg;
  const cn = wrapCn(coverTitle(book.cn), 6);
  const cnSize = cn.length === 1 ? (cn[0].length <= 5 ? 70 : 60) : cn.length === 2 ? 54 : 44;
  const enLines = wrapEn(book.en.toUpperCase(), 30);
  const enSize = enLines.length >= 3 ? 19 : enLines.length === 2 ? 21 : 24;
  const cnStartY = 592 - (cn.length - 1) * (cnSize + 8) - (enLines.length - 1) * 12;
  // 重新布局：图形区 y 96–436；标题区从 500 开始
  let textSvg = '';
  let y = 506;
  for (const line of cn) {
    textSvg += `<text x="50" y="${y}" font-family="${FONT_SERIF}" font-size="${cnSize}" font-weight="700" fill="${ink}" letter-spacing="1">${esc(line)}</text>`;
    y += cnSize + 8;
  }
  y += 6;
  textSvg += `<line x1="50" y1="${y}" x2="118" y2="${y}" stroke="${accent}" stroke-width="3"/>`;
  y += 30;
  for (const line of enLines) {
    textSvg += `<text x="50" y="${y}" font-family="${FONT_EN}" font-size="${enSize}" font-style="italic" fill="${ink}" opacity="0.88">${esc(line)}</text>`;
    y += enSize + 9;
  }
  // 作者
  const authorShort = book.author.replace(/（[^）]*）/g, '').split('、').slice(0, 2).join(' / ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 860" width="600" height="860" role="img" aria-label="《${esc(book.en)}》原创文字封面">
  <rect width="600" height="860" fill="${bg}"/>
  <rect x="22" y="22" width="556" height="816" fill="none" stroke="${accent}" stroke-width="1" opacity="0.55"/>
  <text x="50" y="62" font-family="${FONT_SANS}" font-size="13" letter-spacing="2.4" fill="${accent}" font-weight="700">MINDCRAFT READING LIST · ${String(book.order).padStart(2, '0')}</text>
  <text x="550" y="62" text-anchor="end" font-family="${FONT_SANS}" font-size="12" letter-spacing="1.2" fill="${ink}" opacity="0.72">${esc(book.category)}</text>
  <g clip-path="url(#clip-${book.id})">
    ${motif(book.order, accent, ink, light)}
    <text x="540" y="430" text-anchor="end" font-family="${FONT_EN}" font-size="168" font-weight="700" fill="${ink}" opacity="0.09">${String(book.order).padStart(2, '0')}</text>
  </g>
  <defs><clipPath id="clip-${book.id}"><rect x="34" y="92" width="532" height="356"/></clipPath></defs>
  ${textSvg}
  <line x1="50" y1="782" x2="550" y2="782" stroke="${ink}" stroke-width="1" opacity="0.22"/>
  <text x="50" y="806" font-family="${FONT_SANS}" font-size="15" fill="${ink}" opacity="0.86">${esc(shorten(authorShort, 28))} · ${esc(book.year.split('（')[0])}</text>
  <text x="550" y="806" text-anchor="end" font-family="${FONT_SANS}" font-size="10.5" fill="${ink}" opacity="0.5">原创文字封面 · 非出版社原封面</text>
</svg>
`;
  writeFileSync(join(outDir, `${book.id}.svg`), svg, 'utf8');
}

function shorten(s, max) {
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

console.log(`已生成 ${BOOKS.length} 张原创 SVG 书籍封面 → public/images/covers/`);
