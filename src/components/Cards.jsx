import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import Picture from './Picture.jsx';
import { money } from '../lib/format.js';
import { useCart } from '../hooks/Providers.jsx';

/* "Adicionar" que vira "− 2 +" depois de tocar: feedback imediato, sem abrir outra página */
export function QtyAdd({ product, big = false }) {
  const { lines, add, setQty } = useCart();
  const qty = lines.find(l => l.id === product.id)?.qty || 0;
  if (product.available === false) return <span className="badge badge-off">Esgotado</span>;
  if (!qty) return <button type="button" className="btn btn-primary add-btn" onClick={() => add(product.id)} aria-label={`Adicionar ${product.name} ao pedido`}><Icon name="plus" size={18} /><span>Adicionar</span></button>;
  return (
    <div className={`qty ${big ? 'big' : ''}`} role="group" aria-label={`Quantidade de ${product.name}`}>
      <button type="button" onClick={() => setQty(product.id, qty - 1)} aria-label={`Diminuir ${product.name}`}><Icon name="minus" size={16} /></button>
      <output aria-live="polite">{qty}</output>
      <button type="button" onClick={() => setQty(product.id, qty + 1)} aria-label={`Aumentar ${product.name}`}><Icon name="plus" size={16} /></button>
    </div>
  );
}
export const AddButton = QtyAdd;

export function ProductCard({ product }) {
  const out = product.available === false;
  return (
    <article className={`card ${out ? 'is-soldout' : ''}`}>
      <Link className="media-link" to={`/prato/${product.id}`} aria-hidden="true" tabIndex={-1}>
        <span style={{ position: 'relative', display: 'block' }}>
          <Picture name={product.image} alt="" />
          {product.tag && <span className="media-tag">{product.tag}</span>}
        </span>
      </Link>
      <div className="card-body">
        <div className="card-title-row">
          <h3 className="t-card"><Link to={`/prato/${product.id}`}>{product.name}</Link></h3>
          <span className="price">{money(product.price)}</span>
        </div>
        <p className="t-small">{product.description}</p>
        <div className="card-actions"><span /><QtyAdd product={product} /></div>
      </div>
    </article>
  );
}

/* linha compacta: 3 pratos cabem num ecrã de telemóvel */
export function ProductRow({ product, categoryLabel }) {
  const out = product.available === false;
  return (
    <article className={`row ${out ? 'is-soldout' : ''}`}>
      <Picture name={product.image} alt="" widths={[480]} sizes="72px" width={72} height={72} />
      <div>
        <h3><Link to={`/prato/${product.id}`}>{product.name}</Link></h3>
        <p>{product.description}</p>
        <span className="price">{money(product.price)}{categoryLabel ? <span className="t-small" style={{ fontWeight: 400 }}> · {categoryLabel}</span> : null}</span>
      </div>
      <div className="row-end"><QtyAdd product={product} /></div>
    </article>
  );
}

export const SERVES = {
  vinhos: { label: 'Só vinhos', icon: 'wine', cls: 'badge-wine' },
  comidas: { label: 'Só comidas', icon: 'utensils', cls: 'badge-food' },
  ambos: { label: 'Comidas e vinhos', icon: 'flame', cls: '' }
};

export function SpaceBadges({ space }) {
  const s = SERVES[space.serves] || SERVES.ambos;
  return (
    <div className="space-meta">
      {space.vip && <span className="badge badge-vip"><Icon name="crown" /> VIP</span>}
      <span className={`badge ${s.cls}`}><Icon name={s.icon} /> {s.label}</span>
    </div>
  );
}

export function SpaceCard({ space }) {
  return (
    <article className={`space-card ${space.vip ? 'is-vip' : ''}`}>
      <Picture name={space.image} alt={`Espaço ${space.name}`} sizes="(min-width: 64em) 33vw, (min-width: 40em) 50vw, 100vw" />
      <div className="space-body">
        <SpaceBadges space={space} />
        <h3 className="t-sub">{space.name}</h3>
        <p className="t-small">{space.description}</p>
        <ul className="space-facts" role="list">
          <li><Icon name="users" /> Até {space.capacity} pessoas</li>
          {space.minSpend > 0 && <li><Icon name="info" /> Consumo mínimo: {money(space.minSpend)}</li>}
          {space.serves === 'vinhos' && <li><Icon name="wine" /> Apenas carta de vinhos</li>}
          {space.serves === 'comidas' && <li><Icon name="utensils" /> Apenas carta de comidas</li>}
        </ul>
        <div className="space-actions">
          <Link className="btn btn-primary btn-sm" to={`/reservas?espaco=${space.id}`}>Reservar aqui</Link>
          {space.serves !== 'comidas' && <Link className="btn btn-ghost btn-sm" to="/menu?area=vinhos">Ver vinhos</Link>}
          {space.serves !== 'vinhos' && <Link className="btn btn-ghost btn-sm" to="/menu?area=comidas">Ver comidas</Link>}
        </div>
      </div>
    </article>
  );
}
