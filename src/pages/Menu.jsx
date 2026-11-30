import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { PageHead } from '../components/PageHero.jsx';
import LongList from '../components/LongList.jsx';
import { ProductCard, ProductRow } from '../components/Cards.jsx';
import { useCategories, useProducts } from '../data/store.js';
import { useDebounce, useSeo } from '../hooks/index.js';

const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const AREAS = [['todos', 'Tudo', 'book'], ['comidas', 'Comidas', 'utensils'], ['vinhos', 'Vinhos', 'wine']];

export default function Menu() {
  useSeo({ title: 'Menu', description: 'Cardápio completo: comidas da brasa, vegetarianos, entradas, sobremesas e carta de vinhos.', path: '/menu' });
  const products = useProducts();
  const categories = useCategories();
  const [params, setParams] = useSearchParams();
  const area = ['comidas', 'vinhos'].includes(params.get('area')) ? params.get('area') : 'todos';
  const cat = params.get('cat') || '';
  const wide = typeof window !== 'undefined' && window.matchMedia?.('(min-width: 48em)').matches;
  const view = params.get('vista') || (area === 'vinhos' || !wide ? 'lista' : 'grade');
  const urlQ = params.get('q') || '';

  const setParam = useCallback((patch) => setParams(prev => {
    const n = new URLSearchParams(prev);
    Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    return n;
  }, { replace: true }), [setParams]);

  /* Item 10 — pesquisa com debounce: filtra 250 ms depois de parares de escrever */
  const [q, setQ] = useState(urlQ);
  const dq = useDebounce(q, 250);
  const dqRef = useRef(dq); dqRef.current = dq;
  useEffect(() => { if (dq !== urlQ) setParam({ q: dq }); /* eslint-disable-next-line */ }, [dq]);
  useEffect(() => { if (urlQ !== dqRef.current) setQ(urlQ); }, [urlQ]);

  const areaCats = useMemo(() => categories.filter(c => area === 'todos' || c.area === area), [categories, area]);
  const catLabel = useMemo(() => new Map(categories.map(c => [c.id, c.label])), [categories]);
  const items = useMemo(() => {
    const needle = norm(dq).trim();
    return products.filter(p => {
      if (area !== 'todos' && p.area !== area) return false;
      if (cat && p.category !== cat) return false;
      if (!needle) return true;
      return norm(`${p.name} ${p.description} ${p.tag} ${catLabel.get(p.category) || ''}`).includes(needle);
    });
  }, [products, area, cat, dq, catLabel]);

  const clear = () => { setQ(''); setParams({}, { replace: true }); };

  return (
    <>
      <PageHead title="Menu">Toca em Adicionar e depois em Ver pedido.</PageHead>
      <section className="compact-section" aria-label="Cardápio">
        <div className="wrap">
          <div className="stick-tools">
            <div className="chips" role="group" aria-label="Área do menu">
              {AREAS.map(([id, label, icon]) => (
                <button key={id} type="button" className="chip" aria-pressed={area === id} onClick={() => setParam({ area: id === 'todos' ? '' : id, cat: '', vista: '' })}><Icon name={icon} /> {label}</button>
              ))}
              {area !== 'todos' && areaCats.map(c => <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setParam({ cat: cat === c.id ? '' : c.id })}>{c.label}</button>)}
            </div>
            <div className="menu-tools-row">
              <label className="search-box"><Icon name="search" /><span className="sr-only">Procurar no menu</span>
                <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Procurar…" autoComplete="off" enterKeyHint="search" />
              </label>
              <div className="view-toggle" role="group" aria-label="Modo de visualização">
                <button type="button" aria-pressed={view !== 'lista'} aria-label="Ver em cartões" onClick={() => setParam({ vista: 'grade' })}><Icon name="grid" /></button>
                <button type="button" aria-pressed={view === 'lista'} aria-label="Ver em lista" onClick={() => setParam({ vista: 'lista' })}><Icon name="list" /></button>
              </div>
            </div>
          </div>
          <p className="results-info" role="status" aria-live="polite" style={{ margin: 'var(--sp-3) 0' }}>{items.length} {items.length === 1 ? 'resultado' : 'resultados'}</p>

          <LongList
            items={items}
            pageSize={view === 'lista' ? 20 : 12}
            noun={area === 'vinhos' ? 'vinhos' : 'itens'}
            className={view === 'lista' ? 'list-rows' : 'grid-cards'}
            renderItem={p => (view === 'lista' ? <ProductRow key={p.id} product={p} categoryLabel={catLabel.get(p.category)} /> : <ProductCard key={p.id} product={p} />)}
            empty={<div className="empty"><h3>Não encontrámos nada com essa pesquisa.</h3><p>Experimenta outra palavra ou <button type="button" className="text-link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={clear}>limpa os filtros</button>.</p></div>}
          />
        </div>
      </section>
    </>
  );
}
