const PREFIX = 'mindcraft:';
const FAVORITES_KEY = `${PREFIX}favorites:v1`;

function safeGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch (e) {
    return false;
  }
}

function safeRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (e) {
    /* ignore */
  }
}

export function readJSON(key, fallback) {
  const raw = safeGet(key);
  if (raw == null) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (e) {
    return fallback;
  }
}

export function writeJSON(key, value) {
  return safeSet(key, JSON.stringify(value));
}

export function removeKey(key) {
  safeRemove(key);
}

/* ---------------- 收藏 ---------------- */
export function getFavorites() {
  const list = readJSON(FAVORITES_KEY, []);
  return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
}

export function isFavorite(slug) {
  return getFavorites().includes(slug);
}

export function toggleFavorite(slug) {
  const list = getFavorites();
  const exists = list.includes(slug);
  const next = exists ? list.filter((s) => s !== slug) : [slug, ...list];
  writeJSON(FAVORITES_KEY, next);
  window.dispatchEvent(new CustomEvent('mindcraft:favorites-changed', { detail: { slug, added: !exists, count: next.length } }));
  return !exists;
}

export function setFavorites(slugs = []) {
  const next = [...new Set(slugs.filter((s) => typeof s === 'string'))];
  writeJSON(FAVORITES_KEY, next);
  window.dispatchEvent(new CustomEvent('mindcraft:favorites-changed', { detail: { slug: '', added: false, count: next.length } }));
  return next;
}

/* ---------------- 工具数据（带命名空间） ---------------- */
export const toolKey = (name) => `${PREFIX}tool:${name}`;

export function loadTool(name, fallback) {
  return readJSON(toolKey(name), fallback);
}

export function saveTool(name, value) {
  return writeJSON(toolKey(name), value);
}

export function clearTool(name) {
  safeRemove(toolKey(name));
}

export const STORAGE_KEYS = {
  theme: `${PREFIX}theme`,
  favorites: FAVORITES_KEY
};

export function getThemePreference() {
  return safeGet(STORAGE_KEYS.theme);
}

export function setThemePreference(theme) {
  safeSet(STORAGE_KEYS.theme, theme);
}
