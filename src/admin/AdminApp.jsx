import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import './admin.css';
import Icon, { BrandMark } from '../components/Icon.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { Field } from '../components/PageHero.jsx';
import { useSeo } from '../hooks/index.js';
import { safeGet, safeSet } from '../lib/format.js';
import Dashboard from './Dashboard.jsx';
import MenuAdmin from './MenuAdmin.jsx';
import ProductEditor from './ProductEditor.jsx';
import SpacesAdmin from './SpacesAdmin.jsx';
import SpaceEditor from './SpaceEditor.jsx';
import SettingsAdmin, { SettingsSection } from './SettingsAdmin.jsx';

/* ATENÇÃO: este PIN vive no JavaScript do site (qualquer pessoa técnica o vê).
   Serve só para evitar cliques acidentais. Segurança real exige backend (ver docs/LEIA-ME.md). */
const PIN = import.meta.env.VITE_ADMIN_PIN || '1234';

function Login({ onOk }) {
  useEffect(() => { document.body.classList.add('no-tabbar'); return () => document.body.classList.remove('no-tabbar'); }, []);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const submit = e => { e.preventDefault(); if (pin === PIN) { safeSet('brasa:admin', true, 'sessionStorage'); onOk(); } else setErr('PIN incorrecto.'); };
  return (
    <div className="login">
      <form className="panel stack" onSubmit={submit} noValidate>
        <BrandMark /><h1 className="t-heading">Área do dono</h1>
        <Field id="pin" label="PIN de acesso" error={err}><input id="pin" type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={e => { setPin(e.target.value); setErr(''); }} aria-invalid={!!err} autoFocus /></Field>
        <button className="btn btn-primary btn-block" type="submit"><Icon name="lock" /> Entrar</button>
        <Link className="text-link" to="/">← Voltar ao site</Link>
      </form>
    </div>
  );
}

const LINKS = [['painel', 'Painel', 'dashboard'], ['cardapio', 'Cardápio', 'utensils'], ['espacos', 'Espaços', 'crown'], ['definicoes', 'Definições', 'sliders']];

function Shell({ onLogout }) {
  return (
    <>
      <header className="adm-head">
        <div className="wrap adm-bar">
          <Link className="brand" to="/admin/painel"><BrandMark /><span className="brand-name">Brasa &amp; Lenha<small>Área do dono</small></span></Link>
          <nav className="adm-nav" aria-label="Área do dono">{LINKS.map(([to, l, i]) => <NavLink key={to} to={`/admin/${to}`}><Icon name={i} size={18} /> {l}</NavLink>)}</nav>
          <div className="cluster"><Link className="btn btn-ghost btn-sm" to="/">Ver site</Link><button type="button" className="icon-btn" aria-label="Sair" onClick={onLogout}><Icon name="logout" /></button></div>
        </div>
      </header>
      <main className="wrap adm-main" id="main" tabIndex={-1}><ErrorBoundary><Outlet /></ErrorBoundary></main>
      <nav className="tabbar" aria-label="Área do dono">{LINKS.map(([to, l, i]) => <NavLink key={to} to={`/admin/${to}`}><Icon name={i} /><span>{l}</span></NavLink>)}</nav>
    </>
  );
}

export default function AdminApp() {
  useSeo({ title: 'Área do dono', noindex: true });
  const [ok, setOk] = useState(() => safeGet('brasa:admin', false, 'sessionStorage') === true);
  if (!ok) return <Login onOk={() => setOk(true)} />;
  const logout = () => { safeSet('brasa:admin', undefined, 'sessionStorage'); setOk(false); };
  return (
    <Routes>
      {/* criar/editar: ecrã próprio, passo a passo, sem menus */}
      <Route path="cardapio/novo" element={<ProductEditor />} />
      <Route path="cardapio/:id" element={<ProductEditor />} />
      <Route path="espacos/novo" element={<SpaceEditor />} />
      <Route path="espacos/:id" element={<SpaceEditor />} />
      <Route path="definicoes/:section" element={<SettingsSection />} />
      <Route element={<Shell onLogout={logout} />}>
        <Route index element={<Navigate to="painel" replace />} />
        <Route path="painel" element={<Dashboard />} />
        <Route path="cardapio" element={<MenuAdmin />} />
        <Route path="espacos" element={<SpacesAdmin />} />
        <Route path="definicoes" element={<SettingsAdmin />} />
        <Route path="*" element={<Navigate to="painel" replace />} />
      </Route>
    </Routes>
  );
}
