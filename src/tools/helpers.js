import { escapeHtml, autoGrow, copyText } from '../scripts/utils.js';
import { toast } from '../components/toast.js';

const timers = new WeakMap();

/** 在工具面板上短暂显示“已保存到本机”。 */
export function flashSaved(el, text = '已自动保存到本机') {
  if (!el) return;
  el.textContent = text;
  el.classList.add('is-visible');
  clearTimeout(timers.get(el));
  timers.set(
    el,
    setTimeout(() => el.classList.remove('is-visible'), 1800)
  );
}

export function escapeLines(text = '') {
  return String(text)
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function toLineItems(text = '') {
  const items = escapeLines(text);
  if (!items.length) return '';
  return `<ul class="result-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

export function toParagraphs(text = '', emptyText = '（尚未填写）') {
  const raw = String(text || '').trim();
  if (!raw) return `<p class="result-empty">${escapeHtml(emptyText)}</p>`;
  return raw
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');
}

export function growAll(root) {
  root.querySelectorAll('textarea').forEach((ta) => {
    autoGrow(ta);
    if (!ta.dataset.growBound) {
      ta.dataset.growBound = '1';
      ta.addEventListener('input', () => autoGrow(ta));
    }
  });
}

export async function copyWithToast(text, okMessage = '已复制到剪贴板') {
  const ok = await copyText(text);
  toast(ok ? okMessage : '复制失败，请手动选择文本复制');
  return ok;
}

export function safeConfirm(message) {
  try {
    return window.confirm(message);
  } catch (e) {
    return false;
  }
}

export function countChars(text = '') {
  return String(text).replace(/\s+/g, '').length;
}
