export const BASE = import.meta.env.BASE_URL || '/mindcraft/';

/** 给站内资源或路由加上部署子路径（GitHub Pages base）。 */
export const asset = (path = '') => `${BASE}${String(path).replace(/^\/+/, '')}`;

/** 站内链接：传入不带前导斜杠、不带 base 的路径，如 'articles/foo/' 或 'tools/#bias-quiz'。 */
export const href = (path = '') => {
  const clean = String(path).replace(/^\/+/, '');
  return `${BASE}${clean}`;
};

export const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function formatDate(value) {
  if (!value) return '';
  const [y, m, d] = String(value).split('-');
  if (!y || !m || !d) return value;
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`;
}

export function formatDateShort(value) {
  if (!value) return '';
  const [y, m, d] = String(value).split('-');
  if (!y || !m || !d) return value;
  return `${y}.${m}.${d}`;
}

export function debounce(fn, wait = 180) {
  let timer;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  wrapped.cancel = () => clearTimeout(timer);
  return wrapped;
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function splitLines(text = '') {
  return String(text)
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 把文本复制到剪贴板；不支持 Clipboard API 时回退到 execCommand。 */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

export function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function todayISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 简易关键词高亮：先转义，再包裹 <mark>。 */
export function highlightText(text, terms = []) {
  const safe = escapeHtml(text);
  const valid = [...new Set(terms.map((t) => t.trim()).filter((t) => t.length >= 1))].sort((a, b) => b.length - a.length);
  if (!valid.length) return safe;
  const pattern = valid.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  try {
    return safe.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>');
  } catch (e) {
    return safe;
  }
}

/** 触发站内路由跳转（由 router 统一监听处理）。 */
export function go(path, { replace = false, scroll = true } = {}) {
  window.dispatchEvent(new CustomEvent('mindcraft:navigate', { detail: { path, replace, scroll } }));
}

/** 计算文本框自动高度（工具页 textarea 使用）。 */
export function autoGrow(textarea) {
  if (!textarea) return;
  textarea.style.height = 'auto';
  textarea.style.height = `${Math.min(textarea.scrollHeight + 2, 520)}px`;
}
