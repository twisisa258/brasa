// jsdom não tem estas APIs
window.scrollTo = () => {};
if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

// Armazenamento em memória próprio: no Node recente o localStorage global (experimental) pode ficar
// undefined e esconder o do jsdom. Substituímos sempre, para os testes serem iguais em qualquer Node.
function memoryStorage() {
  let data = new Map();
  return {
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
    getItem: k => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (k, v) => { data.set(String(k), String(v)); },
    removeItem: k => { data.delete(String(k)); },
    clear: () => { data = new Map(); }
  };
}
for (const name of ['localStorage', 'sessionStorage']) {
  const store = memoryStorage();
  Object.defineProperty(globalThis, name, { value: store, configurable: true, writable: true });
  Object.defineProperty(window, name, { value: store, configurable: true, writable: true });
}

// Máquinas lentas: o primeiro carregamento de cada página (lazy) pode passar de 1 s
import { configure } from '@testing-library/react';
configure({ asyncUtilTimeout: 15000 });
