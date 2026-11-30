import { useEffect, useRef, useState, useCallback } from 'react';

/* Item 10 — Debouncing e throttling */
export function useDebounce(value, delay = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}

export function throttle(fn, wait = 100) {
  let last = 0, timer = null;
  const run = (...a) => {
    const rem = wait - (Date.now() - last);
    if (rem <= 0) { last = Date.now(); fn(...a); }
    else if (!timer) timer = setTimeout(() => { last = Date.now(); timer = null; fn(...a); }, rem);
  };
  run.cancel = () => { clearTimeout(timer); timer = null; };
  return run;
}

/** true quando a página já desceu (cabeçalho com sombra). Throttle de 100ms + listener passivo. */
export function useScrolled(threshold = 8, wait = 100) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = throttle(() => setScrolled(window.scrollY > threshold), wait);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); on.cancel(); };
  }, [threshold, wait]);
  return scrolled;
}

/** Observa quando um elemento entra no ecrã. Sem IntersectionObserver (browsers antigos/testes) → considera visível. */
export function useInView(options = { rootMargin: '0px 0px -8% 0px' }, once = true) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); if (once) io.disconnect(); } else if (!once) setInView(false);
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, inView];
}

export function useMinuteTick() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  return now;
}

/** online / ligação lenta (item 20) */
export function useNetwork() {
  const get = () => {
    const c = typeof navigator !== 'undefined' ? navigator.connection : null;
    return { online: typeof navigator === 'undefined' ? true : navigator.onLine, slow: !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) };
  };
  const [state, setState] = useState(get);
  useEffect(() => {
    const on = () => setState(get());
    window.addEventListener('online', on); window.addEventListener('offline', on);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on); };
  }, []);
  return state;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
/** Item 13 — diálogos acessíveis: prende o foco, fecha com Esc e devolve o foco a quem abriu */
export function useFocusTrap(ref, active, onClose) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!active || !ref.current) return;
    const root = ref.current;
    const previous = document.activeElement;
    const first = root.querySelector('[data-autofocus]') || root.querySelector(FOCUSABLE) || root;
    first.focus({ preventScroll: true });
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current?.(); return; }
      if (e.key !== 'Tab') return;
      const items = [...root.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) { e.preventDefault(); return; }
      const a = items[0], z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; previous?.focus?.({ preventScroll: true }); };
  }, [active, ref]);
}

/** Item 16: título + meta (SEO por página, item 19) */
export function useSeo({ title, description, noindex = false, path }) {
  useEffect(() => {
    const base = 'Brasa & Lenha';
    document.title = title ? `${title} | ${base}` : `${base} — Cozinha de fogo`;
    const set = (selector, attrs, content) => {
      let el = document.head.querySelector(selector);
      if (!el) { el = document.createElement(selector.startsWith('link') ? 'link' : 'meta'); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); document.head.appendChild(el); }
      el.setAttribute(selector.startsWith('link') ? 'href' : 'content', content);
    };
    if (description) {
      set('meta[name="description"]', { name: 'description' }, description);
      set('meta[property="og:description"]', { property: 'og:description' }, description);
    }
    set('meta[property="og:title"]', { property: 'og:title' }, document.title);
    set('meta[property="og:type"]', { property: 'og:type' }, 'website');
    set('meta[name="robots"]', { name: 'robots' }, noindex ? 'noindex,nofollow' : 'index,follow');
    const site = (import.meta.env?.VITE_SITE_URL || '').replace(/\/$/, '');
    if (site) set('link[rel="canonical"]', { rel: 'canonical' }, site + (path ?? window.location.pathname));
  }, [title, description, noindex, path]);
}

export const useToggle = (initial = false) => { const [v, setV] = useState(initial); return [v, useCallback(() => setV(x => !x), []), setV]; };
