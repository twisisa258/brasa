/* Camada de dados. Hoje: localStorage deste navegador. Para ligar a um backend, só este ficheiro muda
   (ver docs/LEIA-ME.md → "Ligar a um backend"). Item 20: todas as operações tratam falhas. */
import { useMemo, useSyncExternalStore } from 'react';
import { defaultSettings, defaultCategories, defaultProducts, defaultSpaces } from './defaults.js';

const PREFIX = 'brasa:v1:';
export const DEFAULTS = {
  settings: defaultSettings,
  categories: defaultCategories,
  products: defaultProducts,
  spaces: defaultSpaces
};

const cache = new Map();
const listeners = new Set();
const notify = () => listeners.forEach(l => l());

function read(key) {
  if (cache.has(key)) return cache.get(key);
  let value = DEFAULTS[key];
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) value = JSON.parse(raw);
  } catch { /* JSON inválido ou storage bloqueado: usa os valores de origem */ }
  cache.set(key, value);
  return value;
}

/** Guarda e avisa os componentes. Devolve { ok, error }. */
export function writeData(key, value) {
  cache.set(key, value);
  let result = { ok: true };
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
  catch (error) { result = { ok: false, error }; }   // ex.: quota cheia (imagens grandes)
  notify();
  return result;
}

export function resetData(key) {
  cache.delete(key);
  try { localStorage.removeItem(PREFIX + key); } catch { /* ignora */ }
  notify();
}

export function exportAll() {
  return { version: 1, exportedAt: new Date().toISOString(), data: Object.fromEntries(Object.keys(DEFAULTS).map(k => [k, read(k)])) };
}

export function importAll(json) {
  if (!json || typeof json !== 'object' || !json.data) throw new Error('Ficheiro inválido.');
  const { settings, categories, products, spaces } = json.data;
  if (!Array.isArray(products) || !Array.isArray(categories) || !Array.isArray(spaces) || typeof settings !== 'object') throw new Error('O ficheiro não tem o formato esperado.');
  const r = [writeData('settings', settings), writeData('categories', categories), writeData('products', products), writeData('spaces', spaces)];
  if (r.some(x => !x.ok)) throw new Error('Não foi possível guardar tudo (armazenamento cheio).');
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key && e.key.startsWith(PREFIX)) { cache.delete(e.key.slice(PREFIX.length)); notify(); }
  });
}

function useData(key) {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => read(key), () => DEFAULTS[key]);
}

export const useSettings = () => {
  const s = useData('settings');
  // fusão rasa com os valores de origem (campos novos nunca ficam undefined); memoizado para referência estável
  return useMemo(() => ({
    ...defaultSettings, ...s,
    orders: { ...defaultSettings.orders, ...s.orders },
    fulfilment: { ...defaultSettings.fulfilment, ...s.fulfilment },
    reservations: { ...defaultSettings.reservations, ...s.reservations },
    social: { ...defaultSettings.social, ...s.social }
  }), [s]);
};
export const useProducts = () => useData('products');
export const useCategories = () => useData('categories');
export const useSpaces = () => useData('spaces');

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
