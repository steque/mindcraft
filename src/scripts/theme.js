import { getThemePreference, setThemePreference } from './store.js';

export function getEffectiveTheme() {
  const saved = getThemePreference();
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme, persist = false) {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
  if (persist) setThemePreference(theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#111713' : '#F7F7F3');
  window.dispatchEvent(new CustomEvent('mindcraft:theme-changed', { detail: { theme } }));
}

export function initTheme() {
  applyTheme(getEffectiveTheme());
  // 跟随系统变化（当用户未手动选择时）
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      if (!getThemePreference()) applyTheme(e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', handler);
  }
}

export function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
  return next;
}
