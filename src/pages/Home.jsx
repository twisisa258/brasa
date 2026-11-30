import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { ProductCard } from '../components/Cards.jsx';
import { useProducts, useSettings, useSpaces } from '../data/store.js';
import { useMinuteTick, useSeo } from '../hooks/index.js';
import { openStatus, statusText } from '../lib/hours.js';
import { waLink, waReady } from '../lib/whatsapp.js';

/* Início curto: o que fazer (pedir, reservar) está logo no primeiro ecrã */
export default function Home() {
  useSeo({ title: null, description: 'Cozinha de fogo, ingredientes frescos e momentos que ficam. Faz o teu pedido ou reserva mesa.', path: '/' });
  const settings = useSettings();
  const products = useProducts();
  const spaces = useSpaces();
  const now = useMinuteTick();
  const st = openStatus(settings, now);
  const featured = useMemo(() => products.filter(p => p.featured && p.available !== false).slice(0, 4), [products]);
  const hasVip = spaces.some(s => s.active && s.vip);
  const wa = waReady(settings);

  return (
    <>
      <section className="home-hero" aria-labelledby="hero-title">
        <picture className="hero-image">
          <source type="image/avif" srcSet="/assets/hero-640.avif 640w, /assets/hero-1024.avif 1024w, /assets/hero-1536.avif 1536w" sizes="100vw" />
          <source type="image/webp" srcSet="/assets/hero-640.webp 640w, /assets/hero-1024.webp 1024w, /assets/hero-1536.webp 1536w" sizes="100vw" />
          <img src="/assets/hero-1024.webp" width="1536" height="864" alt="Carne grelhada com ervas e acompanhamentos" fetchpriority="high" decoding="sync" />
        </picture>
        <div className="wrap">
          <h1 id="hero-title" className="t-title">Cozinha de fogo.<br /><em>Faz o teu pedido.</em></h1>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/menu"><Icon name="utensils" /> Fazer pedido</Link>
            <Link className="btn btn-ghost" to="/reservas"><Icon name="calendar" /> Reservar mesa</Link>
          </div>
          <p className="status-line"><span className={`status-pill ${st.open ? 'is-open' : ''}`}>{statusText(st)}</span></p>
        </div>
      </section>

      <div className="wrap">
        <div className="quick">
          <Link to="/menu"><Icon name="utensils" />Menu<small>Comidas e vinhos</small></Link>
          <Link to="/reservas"><Icon name="calendar" />Reservar<small>{hasVip ? 'Mesa ou sala VIP' : 'Escolhe dia e hora'}</small></Link>
          <Link to="/espacos"><Icon name="crown" />Espaços<small>VIP, vinhos, comidas</small></Link>
          {wa ? <a href={waLink(settings)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" />WhatsApp<small>Falar connosco</small></a> : <Link to="/contactos"><Icon name="pin" />Contactos<small>Horário e morada</small></Link>}
        </div>

        {featured.length > 0 && (
          <section aria-labelledby="fav-title">
            <div className="block-title"><h2 id="fav-title">Escolhas da casa</h2><Link className="text-link" to="/menu">Ver tudo</Link></div>
            <div className="h-scroll">{featured.map(p => <ProductCard key={p.id} product={p} />)}</div>
          </section>
        )}
      </div>
    </>
  );
}
