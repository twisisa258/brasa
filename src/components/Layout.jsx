import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon, { BrandMark } from './Icon.jsx';
import { PageSkeleton } from './Skeleton.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { useNetwork, useScrolled } from '../hooks/index.js';
import { useCart, useToast } from '../hooks/Providers.jsx';
import { useSettings } from '../data/store.js';
import { money } from '../lib/format.js';
import { subtotalOf } from '../lib/pricing.js';
import { waLink, waReady } from '../lib/whatsapp.js';

const NewsletterModal = lazy(() => import('./NewsletterModal.jsx'));

const NAV = [['/', 'Início', true], ['/menu', 'Menu'], ['/espacos', 'Espaços'], ['/historia', 'A nossa história'], ['/contactos', 'Contactos']];

function NetBanner() {
  const { online, slow } = useNetwork();
  const toast = useToast();
  const was = useRef(online);
  useEffect(() => { if (online && !was.current) toast('Voltaste a ter ligação.'); was.current = online; }, [online, toast]);
  if (online && !slow) return null;
  return <div className="net-banner" role="status">{!online ? 'Sem ligação à internet. O teu pedido fica guardado neste aparelho.' : 'Ligação lenta. Algumas imagens podem demorar a aparecer.'}</div>;
}

function Header() {
  const scrolled = useScrolled();
  const { count } = useCart();
  const settings = useSettings();
  const [bump, setBump] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setBump(true); const t = setTimeout(() => setBump(false), 400); return () => clearTimeout(t);
  }, [count]);
  const wa = waReady(settings);
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="wrap nav">
        <Link className="brand" to="/" aria-label="Brasa & Lenha — página inicial"><BrandMark /><span className="brand-name">Brasa &amp; Lenha<small>Cozinha de fogo</small></span></Link>
        <nav className="nav-links" aria-label="Navegação principal">{NAV.map(([to, label, end]) => <NavLink key={to} to={to} end={!!end}>{label}</NavLink>)}</nav>
        <div className="nav-actions">
          {wa
            ? <a className="btn btn-ghost btn-sm nav-call" href={waLink(settings)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={18} /> Falar connosco</a>
            : <Link className="btn btn-ghost btn-sm nav-call" to="/contactos"><Icon name="phone" size={18} /> Contactos</Link>}
          <Link className="icon-btn cart-nav" to="/pedido" aria-label={`Abrir pedido, ${count} ${count === 1 ? 'artigo' : 'artigos'}`}>
            <Icon name="cart" />{count > 0 && <span className={`badge-count ${bump ? 'bump' : ''}`}>{count}</span>}
          </Link>
          <Link className="btn btn-primary nav-reserve" to="/reservas">Reservar mesa</Link>
        </div>
      </div>
    </header>
  );
}

/* Telemóvel: as 4 acções principais sempre à vista */
function TabBar() {
  const { count } = useCart();
  return (
    <nav className="tabbar" aria-label="Acções principais">
      <NavLink to="/" end><Icon name="home" /><span>Início</span></NavLink>
      <NavLink to="/menu"><Icon name="utensils" /><span>Menu</span></NavLink>
      <NavLink to="/reservas"><Icon name="calendar" /><span>Reservar</span></NavLink>
      <NavLink to="/pedido"><Icon name="cart" /><span>Pedido</span>{count > 0 && <span className="badge-count" aria-hidden="true">{count}</span>}</NavLink>
    </nav>
  );
}

function OrderBar() {
  const { lines, byId, count } = useCart();
  const { pathname } = useLocation();
  const show = count > 0 && (['/', '/menu', '/espacos'].includes(pathname) || pathname.startsWith('/prato/'));
  useEffect(() => { document.body.classList.toggle('has-order-bar', show); return () => document.body.classList.remove('has-order-bar'); }, [show]);
  if (!show) return null;
  return (
    <Link className="order-bar" to="/pedido" aria-label={`Ver pedido: ${count} artigos`}>
      <span><Icon name="cart" /> Ver pedido · {count}</span><span>{money(subtotalOf(lines, byId))}</span>
    </Link>
  );
}

function Footer() {
  const settings = useSettings();
  const s = settings.social;
  const [nl, setNl] = useState(false);
  const wa = waReady(settings) ? waLink(settings, settings.follow.whatsappMessage) : null;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div><Link className="brand" to="/"><BrandMark /><span className="brand-name">Brasa &amp; Lenha<small>Cozinha de fogo</small></span></Link></div>
          <div className="socials">
            {s.instagram && <a className="icon-btn" href={s.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>}
            {s.maps && <a className="icon-btn" href={s.maps} target="_blank" rel="noopener noreferrer" aria-label="Localização no mapa"><Icon name="pin" /></a>}
            <button type="button" className="icon-btn" aria-label="Receber novidades por email" onClick={() => setNl(true)}><Icon name="mail" /></button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Brasa &amp; Lenha. Conceito demonstrativo.</span>
          <nav className="footer-links" aria-label="Rodapé"><Link to="/espacos">Espaços</Link><Link to="/historia">A nossa história</Link><Link to="/contactos">Contactos</Link><Link to="/admin">Área do dono</Link></nav>
        </div>
      </div>
      {nl && <Suspense fallback={null}><NewsletterModal open={nl} onClose={() => setNl(false)} waHref={wa} /></Suspense>}
    </footer>
  );
}

/* Foco no conteúdo e scroll ao topo em cada navegação (item 13) */
export function RouteEffects() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (hash) { document.getElementById(hash.slice(1))?.scrollIntoView(); return; }
    window.scrollTo(0, 0);
    if (first.current) { first.current = false; return; }
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash]);
  return null;
}

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <a className="skip-link" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Saltar para o conteúdo</a>
      <NetBanner />
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary key={pathname}><Suspense fallback={<PageSkeleton />}><Outlet /></Suspense></ErrorBoundary>
      </main>
      <Footer />
      <OrderBar />
      <TabBar />
      <RouteEffects />
    </>
  );
}

/* Fluxos de acção (pedido, reserva): sem cabeçalho, rodapé ou menus do site */
export function FlowLayout() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<div className="flow"><div className="flow-body"><PageSkeleton /></div></div>}><Outlet /></Suspense>
    </ErrorBoundary>
  );
}
