let timer = null;

export function toast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast toast-${type}" role="status" aria-live="polite">${message}</div>`;
  const el = root.firstElementChild;
  requestAnimationFrame(() => el && el.classList.add('is-visible'));
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!root.firstElementChild) return;
    root.firstElementChild.classList.remove('is-visible');
    setTimeout(() => {
      if (root.firstElementChild && !root.firstElementChild.classList.contains('is-visible')) root.innerHTML = '';
    }, 220);
  }, 2400);
}
