import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { useProducts, useSettings } from '../data/store.js';
import { safeGet, safeSet } from '../lib/format.js';

/* ---------- Toast (item 15: feedback visual) ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((message, type = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setItems(l => [...l.slice(-2), { id, message, type }]);
    setTimeout(() => setItems(l => l.filter(i => i.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {items.map(i => (
          <div key={i.id} className={`toast ${i.type === 'error' ? 'is-error' : ''}`}>
            <Icon name={i.type === 'error' ? 'alert' : 'check'} /><span>{i.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Carrinho ---------- */
const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);
const CART_KEY = 'brasa:cart';

export function CartProvider({ children }) {
  const products = useProducts();
  const settings = useSettings();
  const toast = useToast();
  const max = settings.orders.maxQtyPerItem || 20;
  const [lines, setLines] = useState(() => { const c = safeGet(CART_KEY, []); return Array.isArray(c) ? c : []; });
  const [promoCode, setPromoState] = useState(() => safeGet('brasa:promo', '', 'sessionStorage') || '');
  const byId = useMemo(() => new Map(products.map(p => [p.id, p])), [products]);

  // linhas válidas: o prato existe e está disponível (o dono pode ter marcado "esgotado")
  const valid = useMemo(() => lines.filter(l => byId.get(l.id)?.available !== false && byId.has(l.id)).map(l => ({ id: l.id, qty: Math.max(1, Math.min(max, Number(l.qty) || 1)) })), [lines, byId, max]);

  const warned = useRef(false);
  useEffect(() => {
    if (valid.length !== lines.length) {
      const gone = lines.filter(l => !valid.some(v => v.id === l.id)).map(l => byId.get(l.id)?.name).filter(Boolean);
      if (gone.length && !warned.current) { warned.current = true; toast(`${gone.join(', ')} já não está disponível e saiu do pedido.`, 'error'); setTimeout(() => { warned.current = false; }, 1000); }
      setLines(valid);
    }
  }, [valid, lines, byId, toast]);
  useEffect(() => { safeSet(CART_KEY, valid); }, [valid]);
  useEffect(() => {
    const onStorage = e => { if (e.key === CART_KEY) { const c = safeGet(CART_KEY, []); setLines(Array.isArray(c) ? c : []); } };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const add = useCallback((id, qty = 1) => {
    const p = byId.get(id);
    if (!p) return;
    if (p.available === false) { toast(`${p.name} está esgotado de momento.`, 'error'); return; }
    setLines(cur => {
      const found = cur.find(l => l.id === id);
      if (found && found.qty >= max) { toast(`Máximo de ${max} unidades por prato.`, 'error'); return cur; }
      return found ? cur.map(l => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...cur, { id, qty }];
    });
  }, [byId, max, toast]);
  const setQty = useCallback((id, qty) => {
    if (qty > max) { toast(`Máximo de ${max} unidades por prato.`, 'error'); return; }
    setLines(cur => (qty <= 0 ? cur.filter(l => l.id !== id) : cur.map(l => (l.id === id ? { ...l, qty } : l))));
  }, [max, toast]);
  const remove = useCallback(id => { setLines(cur => cur.filter(l => l.id !== id)); }, []);
  const clear = useCallback(() => setLines([]), []);
  const replace = useCallback(l => setLines(Array.isArray(l) ? l : []), []);
  const setPromoCode = useCallback(c => { setPromoState(c); safeSet('brasa:promo', c || undefined, 'sessionStorage'); }, []);

  const count = valid.reduce((s, l) => s + l.qty, 0);
  const value = useMemo(() => ({ lines: valid, byId, count, add, setQty, remove, clear, replace, promoCode, setPromoCode }), [valid, byId, count, add, setQty, remove, clear, replace, promoCode, setPromoCode]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function Providers({ children }) {
  return <ToastProvider><CartProvider>{children}</CartProvider></ToastProvider>;
}
