import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import Picture from '../components/Picture.jsx';
import LongList from '../components/LongList.jsx';
import { useToast } from '../hooks/Providers.jsx';
import { useDebounce } from '../hooks/index.js';
import { newId, useCategories, useProducts, writeData } from '../data/store.js';
import { money } from '../lib/format.js';

const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function CategoriesDialog({ open, onClose, categories, products }) {
  const toast = useToast();
  const [label, setLabel] = useState('');
  const [area, setArea] = useState('comidas');
  const add = e => {
    e.preventDefault();
    const l = label.trim(); if (!l) return;
    const id = norm(l).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || newId();
    if (categories.some(c => c.id === id)) { toast('Já existe uma categoria com esse nome.', 'error'); return; }
    writeData('categories', [...categories, { id, label: l, area }]); setLabel(''); toast('Categoria criada');
  };
  const del = c => {
    if (products.some(p => p.category === c.id)) { toast('Há itens nesta categoria. Muda-os primeiro.', 'error'); return; }
    writeData('categories', categories.filter(x => x.id !== c.id));
  };
  return (
    <Modal open={open} onClose={onClose} title="Categorias">
      <ul role="list" className="stack" style={{ marginBottom: 'var(--sp-5)' }}>
        {categories.map(c => <li key={c.id} className="cluster" style={{ justifyContent: 'space-between' }}><span>{c.label} <span className="badge">{c.area}</span></span><button type="button" className="icon-btn" aria-label={`Apagar categoria ${c.label}`} onClick={() => del(c)}><Icon name="trash" size={16} /></button></li>)}
      </ul>
      <form onSubmit={add} className="stack">
        <div className="pick">{['comidas', 'vinhos'].map(a => <button key={a} type="button" className="pick-item" aria-pressed={area === a} onClick={() => setArea(a)}>{a === 'comidas' ? 'Comidas' : 'Vinhos'}</button>)}</div>
        <input className="input" aria-label="Nome da nova categoria" placeholder="Nova categoria" value={label} onChange={e => setLabel(e.target.value)} />
        <button className="btn btn-primary btn-block" type="submit">Adicionar categoria</button>
      </form>
    </Modal>
  );
}

export default function MenuAdmin() {
  const products = useProducts(), categories = useCategories();
  const toast = useToast();
  const [q, setQ] = useState(''); const dq = useDebounce(q, 250);
  const [area, setArea] = useState('');
  const [catsOpen, setCatsOpen] = useState(false);
  const label = useMemo(() => new Map(categories.map(c => [c.id, c.label])), [categories]);
  const list = useMemo(() => {
    const n = norm(dq).trim();
    return products.filter(p => (!area || p.area === area) && (!n || norm(`${p.name} ${p.description} ${p.tag}`).includes(n)));
  }, [products, area, dq]);

  const toggle = p => {
    const r = writeData('products', products.map(x => (x.id === p.id ? { ...x, available: x.available === false } : x)));
    toast(r.ok ? (p.available === false ? `${p.name}: disponível` : `${p.name}: esgotado`) : 'Não foi possível guardar.', r.ok ? 'ok' : 'error');
  };

  return (
    <>
      <div className="adm-title"><h1>Cardápio</h1><button type="button" className="btn btn-ghost btn-sm" onClick={() => setCatsOpen(true)}>Categorias</button></div>
      <div className="stack" style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="chips" role="group" aria-label="Filtrar">
          {[['', 'Tudo', 'list'], ['comidas', 'Comidas', 'utensils'], ['vinhos', 'Vinhos', 'wine']].map(([id, l, i]) => <button key={id} type="button" className="chip" aria-pressed={area === id} onClick={() => setArea(id)}><Icon name={i} /> {l}</button>)}
        </div>
        <label className="search-box" style={{ maxWidth: 'none' }}><Icon name="search" /><span className="sr-only">Procurar no cardápio</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Procurar…" /></label>
      </div>
      <LongList items={list} pageSize={20} noun="itens" className="adm-list" empty={<div className="empty"><h3>Nada aqui ainda.</h3><p>Toca em “Novo item” para começar.</p></div>}
        renderItem={p => (
          <div key={p.id} className={`adm-row ${p.available === false ? 'is-off' : ''}`}>
            <Link className="adm-row-main" to={`/admin/cardapio/${p.id}`} aria-label={`Editar ${p.name}`}>
              <Picture name={p.image} alt="" widths={[480]} sizes="56px" width={56} height={56} />
              <span><strong>{p.name}</strong><small>{money(p.price)} · {label.get(p.category) || p.category}{p.available === false ? ' · esgotado' : ''}</small></span>
              <Icon name="chevron" />
            </Link>
            <button type="button" role="switch" className="switch" aria-checked={p.available !== false} aria-label={`${p.name} disponível`} onClick={() => toggle(p)} />
          </div>
        )} />
      <Link className="btn btn-primary fab" to={`/admin/cardapio/novo${area ? `?area=${area}` : ''}`}><Icon name="plus" /> Novo item</Link>
      <CategoriesDialog open={catsOpen} onClose={() => setCatsOpen(false)} categories={categories} products={products} />
    </>
  );
}
