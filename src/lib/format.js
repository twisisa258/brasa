export const pad = n => String(n).padStart(2, '0');
export const money = n => `${Number(n || 0).toLocaleString('pt-MZ')} MT`;
export const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** localStorage/sessionStorage seguros (item 20): nunca lançam erro */
export const safeGet = (key, fallback = null, store = 'localStorage') => {
  try { const raw = window[store].getItem(key); return raw == null ? fallback : JSON.parse(raw); } catch { return fallback; }
};
export const safeSet = (key, value, store = 'localStorage') => {
  try { value === undefined ? window[store].removeItem(key) : window[store].setItem(key, JSON.stringify(value)); return true; } catch { return false; }
};
