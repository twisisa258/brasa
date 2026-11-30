import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Picture from '../components/Picture.jsx';
import { Breadcrumbs } from '../components/PageHero.jsx';
import { QtyAdd } from '../components/Cards.jsx';
import { useCategories, useProducts } from '../data/store.js';
import { useSeo } from '../hooks/index.js';
import { money } from '../lib/format.js';
import NotFound from './NotFound.jsx';

export default function Prato() {
  const { id } = useParams();
  const products = useProducts();
  const categories = useCategories();
  const p = useMemo(() => products.find(x => x.id === id), [products, id]);
  const cat = categories.find(c => c.id === p?.category);
  useSeo({ title: p?.name || 'Prato não encontrado', description: p?.description, noindex: !p, path: `/prato/${id}` });
  if (!p) return <NotFound what="Este prato não existe." />;
  return (
    <section className="compact-section">
      <div className="wrap" style={{ maxWidth: '44rem' }}>
        <Breadcrumbs trail={[['Menu', '/menu'], [p.name]]} />
        <div className="detail-photo"><Picture name={p.image} alt={p.name} priority sizes="(min-width: 48em) 44rem, 100vw" widths={[480, 800, 1200]} width={1200} height={900} /></div>
        <div className="stack" style={{ marginTop: 'var(--sp-4)' }}>
          <h1 className="t-heading">{p.name}</h1>
          <div className="detail-price">{money(p.price)}</div>
          <p className="t-body">{p.description}</p>
          <div className="detail-meta">
            {cat && <span><Icon name={p.area === 'vinhos' ? 'wine' : 'utensils'} /> {cat.label}</span>}
            {p.allergens && <span><Icon name="info" /> Alergénios: {p.allergens}</span>}
          </div>
        </div>
        <div className="detail-bar"><QtyAdd product={p} big /></div>
      </div>
    </section>
  );
}
