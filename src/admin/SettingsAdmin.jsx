import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Wizard from '../components/Wizard.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { Field } from '../components/PageHero.jsx';
import { useToast } from '../hooks/Providers.jsx';
import { DEFAULTS, exportAll, importAll, resetData, useSettings, writeData } from '../data/store.js';
import { DAYS, toMin } from '../lib/hours.js';
import { waReady } from '../lib/whatsapp.js';

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const SECTIONS = {
  contactos: ['WhatsApp e contactos', 'Número que recebe pedidos e reservas, morada, redes', 'whatsapp'],
  horario: ['Horário', 'Dias e horas de abertura', 'clock'],
  entrega: ['Entrega e descontos', 'Pedido mínimo, entrega grátis, códigos', 'truck'],
  dados: ['Cópias de segurança', 'Exportar, importar ou repor os dados', 'download']
};

export default function SettingsAdmin() {
  const settings = useSettings();
  return (
    <>
      <div className="adm-title"><h1>Definições</h1></div>
      <nav className="settings-list" aria-label="Definições">
        {Object.entries(SECTIONS).map(([k, [t, d, i]]) => (
          <Link key={k} to={`/admin/definicoes/${k}`}>
            <Icon name={i} size={26} /><span><strong>{t}</strong><small>{k === 'contactos' && !waReady(settings) ? 'Falta configurar o WhatsApp' : d}</small></span><Icon name="chevron" />
          </Link>
        ))}
      </nav>
    </>
  );
}

function ContactForm({ settings, bind }) {
  const [f, setF] = useState({ whatsapp: /X/i.test(settings.whatsapp) ? '' : settings.whatsapp, phoneDisplay: settings.phoneDisplay, address: settings.address, instagram: settings.social.instagram, facebook: settings.social.facebook, maps: settings.social.maps });
  const [errors, setErrors] = useState({});
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  bind.current = () => {
    const er = {};
    if (f.whatsapp && !/^\d{9,15}$/.test(f.whatsapp)) er.whatsapp = 'Só números, com indicativo do país e sem + (ex.: 258841234567).';
    for (const u of ['instagram', 'facebook', 'maps']) if (f[u] && !/^https?:\/\//i.test(f[u])) er[u] = 'O link deve começar por https://';
    setErrors(er);
    if (Object.keys(er).length) return null;
    return { ...settings, whatsapp: f.whatsapp || '258XXXXXXXXX', phoneDisplay: f.phoneDisplay.trim(), address: f.address.trim(), social: { instagram: f.instagram.trim(), facebook: f.facebook.trim(), maps: f.maps.trim() } };
  };
  return (
    <>
      <Field id="s-wa" label="WhatsApp (recebe os pedidos)" error={errors.whatsapp} hint="Com indicativo, sem +. Ex.: 258841234567"><input id="s-wa" inputMode="numeric" value={f.whatsapp} onChange={set('whatsapp')} autoFocus /></Field>
      <Field id="s-phone" label="Telefone (para ligar)"><input id="s-phone" type="tel" value={f.phoneDisplay} onChange={set('phoneDisplay')} placeholder="+258 84 123 4567" /></Field>
      <Field id="s-address" label="Morada"><input id="s-address" value={f.address} onChange={set('address')} /></Field>
      <Field id="s-maps" label="Link do mapa" error={errors.maps}><input id="s-maps" inputMode="url" value={f.maps} onChange={set('maps')} placeholder="https://" /></Field>
      <Field id="s-ig" label="Instagram" error={errors.instagram}><input id="s-ig" inputMode="url" value={f.instagram} onChange={set('instagram')} placeholder="https://" /></Field>
      <Field id="s-fb" label="Facebook" error={errors.facebook}><input id="s-fb" inputMode="url" value={f.facebook} onChange={set('facebook')} placeholder="https://" /></Field>
    </>
  );
}

function HoursForm({ settings, bind }) {
  const [hours, setHours] = useState(() => Object.fromEntries(ORDER.map(d => [d, (settings.hours[d] || []).map(w => [...w])])));
  const [err, setErr] = useState('');
  const setWin = (d, i, j, v) => setHours(h => ({ ...h, [d]: h[d].map((w, n) => (n === i ? w.map((x, k) => (k === j ? v : x)) : w)) }));
  bind.current = () => {
    for (const d of ORDER) for (const [a, b] of hours[d]) if (!a || !b || toMin(b) <= toMin(a)) { setErr(`${DAYS[d]}: o fecho tem de ser depois da abertura.`); return null; }
    setErr(''); return { ...settings, hours };
  };
  return (
    <>
      {err && <p className="field-error" role="alert"><Icon name="alert" size={16} />{err}</p>}
      {ORDER.map(d => (
        <div className="day-row" key={d}>
          <div className="switch-row" style={{ border: 0, padding: 0 }}>
            <strong style={{ textTransform: 'capitalize' }}>{DAYS[d]}</strong>
            <span className="cluster"><span className="t-small">{hours[d].length ? 'Aberto' : 'Fechado'}</span><button type="button" role="switch" className="switch" aria-checked={hours[d].length > 0} aria-label={`${DAYS[d]} aberto`} onClick={() => setHours(h => ({ ...h, [d]: h[d].length ? [] : [['12:00', '22:00']] }))} /></span>
          </div>
          {hours[d].map(([a, b], i) => (
            <div className="win" key={i}>
              <input className="input" type="time" aria-label={`${DAYS[d]}, abre`} value={a} onChange={e => setWin(d, i, 0, e.target.value)} />
              <span aria-hidden="true">–</span>
              <input className="input" type="time" aria-label={`${DAYS[d]}, fecha`} value={b} onChange={e => setWin(d, i, 1, e.target.value)} />
              {hours[d].length > 1 && <button type="button" className="icon-btn" aria-label="Remover período" onClick={() => setHours(h => ({ ...h, [d]: h[d].filter((_, k) => k !== i) }))}><Icon name="close" size={16} /></button>}
            </div>
          ))}
          {hours[d].length === 1 && <button type="button" className="reveal-link" onClick={() => setHours(h => ({ ...h, [d]: [...h[d], ['18:00', '22:00']] }))}><Icon name="plus" size={16} /> Segundo período (ex.: almoço e jantar)</button>}
        </div>
      ))}
    </>
  );
}

function DeliveryForm({ settings, bind }) {
  const d0 = settings.fulfilment.delivery || {};
  const [f, setF] = useState({ minimum: d0.minimum ?? 0, freeAbove: d0.freeAbove ?? 0 });
  const [promos, setPromos] = useState(() => settings.promos.map(p => ({ ...p })));
  const [err, setErr] = useState('');
  const setPromo = (i, k, v) => setPromos(l => l.map((p, n) => (n === i ? { ...p, [k]: v } : p)));
  bind.current = () => {
    if (promos.some(p => !p.code.trim())) { setErr('Cada código precisa de um nome.'); return null; }
    setErr('');
    return { ...settings, fulfilment: { ...settings.fulfilment, delivery: { ...d0, minimum: Number(f.minimum) || 0, freeAbove: Number(f.freeAbove) || 0 } }, promos: promos.map(p => ({ ...p, code: p.code.trim().toUpperCase(), value: Number(p.value) || 0, min: Number(p.min) || 0 })) };
  };
  return (
    <>
      <Field id="s-min" label="Pedido mínimo para entrega (MT)"><input id="s-min" inputMode="numeric" value={f.minimum} onChange={e => setF(s => ({ ...s, minimum: e.target.value }))} /></Field>
      <Field id="s-free" label="Entrega grátis a partir de (MT, 0 = nunca)"><input id="s-free" inputMode="numeric" value={f.freeAbove} onChange={e => setF(s => ({ ...s, freeAbove: e.target.value }))} /></Field>
      <h2 className="t-card" style={{ margin: 'var(--sp-5) 0 var(--sp-3)' }}>Códigos de desconto</h2>
      {err && <p className="field-error" role="alert">{err}</p>}
      {promos.map((p, i) => (
        <div className="info-card" key={i} style={{ marginBottom: 'var(--sp-3)' }}>
          <div className="cluster">
            <input className="input" style={{ flex: 1, minWidth: '7rem' }} aria-label="Código" placeholder="CÓDIGO" value={p.code} onChange={e => setPromo(i, 'code', e.target.value)} />
            <button type="button" className="icon-btn" aria-label={`Apagar código ${p.code}`} onClick={() => setPromos(l => l.filter((_, n) => n !== i))}><Icon name="trash" size={16} /></button>
          </div>
          <div className="cluster">
            <select className="input" style={{ width: 'auto' }} aria-label="Tipo" value={p.type} onChange={e => setPromo(i, 'type', e.target.value)}><option value="percent">% desconto</option><option value="fixed">MT desconto</option></select>
            <input className="input" style={{ width: '5.5rem' }} inputMode="numeric" aria-label="Valor" value={p.value} onChange={e => setPromo(i, 'value', e.target.value)} />
            <input className="input" style={{ width: '6.5rem' }} inputMode="numeric" aria-label="Pedido mínimo" placeholder="mín. MT" value={p.min} onChange={e => setPromo(i, 'min', e.target.value)} />
          </div>
          <div className="switch-row" style={{ border: 0, padding: 0 }}><strong>Activo</strong><button type="button" role="switch" className="switch" aria-checked={p.active} aria-label="Código activo" onClick={() => setPromo(i, 'active', !p.active)} /></div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPromos(l => [...l, { code: '', type: 'percent', value: 10, min: 0, active: true }])}><Icon name="plus" size={16} /> Novo código</button>
    </>
  );
}

function DataTools() {
  const toast = useToast();
  const file = useRef(null);
  const [reset, setReset] = useState(false);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' }));
    a.download = `brasa-dados-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const upload = async e => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try { importAll(JSON.parse(await f.text())); toast('Dados importados'); } catch (x) { toast(x.message || 'Ficheiro inválido.', 'error'); }
  };
  return (
    <>
      <div className="notice is-warn" style={{ marginBottom: 'var(--sp-4)' }}>Os dados ficam só neste navegador. Se limpares o navegador ou mudares de telemóvel, perdem-se. Faz uma cópia de vez em quando.</div>
      <div className="stack">
        <button type="button" className="btn btn-primary btn-block" onClick={download}><Icon name="download" /> Exportar cópia</button>
        <button type="button" className="btn btn-ghost btn-block" onClick={() => file.current?.click()}><Icon name="upload" /> Importar cópia</button>
        <input ref={file} type="file" accept="application/json" className="sr-only" tabIndex={-1} onChange={upload} aria-label="Ficheiro de cópia" />
        <button type="button" className="btn btn-danger btn-block" onClick={() => setReset(true)}>Repor valores de origem</button>
      </div>
      <ConfirmDialog open={reset} title="Repor valores de origem?" message="Cardápio, espaços, categorias e definições voltam aos exemplos iniciais. Exporta uma cópia antes, se quiseres guardar o que tens." confirmLabel="Repor tudo" onCancel={() => setReset(false)} onConfirm={() => { Object.keys(DEFAULTS).forEach(resetData); setReset(false); toast('Valores repostos'); }} />
    </>
  );
}

const FORMS = { contactos: ContactForm, horario: HoursForm, entrega: DeliveryForm };

export function SettingsSection() {
  const { section } = useParams();
  const settings = useSettings();
  const toast = useToast();
  const navigate = useNavigate();
  const bind = useRef(() => null);
  const meta = SECTIONS[section];
  if (!meta) return <Navigate to="/admin/definicoes" replace />;
  const Form = FORMS[section];
  const save = () => {
    const next = bind.current();
    if (!next) { toast('Corrige os campos assinalados.', 'error'); return; }
    const r = writeData('settings', next);
    toast(r.ok ? 'Guardado' : 'Não foi possível guardar.', r.ok ? 'ok' : 'error');
    if (r.ok) navigate('/admin/definicoes', { replace: true });
  };
  return (
    <Wizard title={meta[0]} steps={['x']} step={0} closeTo="/admin/definicoes" onBack={() => navigate('/admin/definicoes')}
      footer={Form ? <button type="button" className="btn btn-primary" onClick={save}><Icon name="save" /> Guardar</button> : <Link className="btn btn-ghost" to="/admin/definicoes">Voltar</Link>}>
      {Form ? <Form settings={settings} bind={bind} /> : <DataTools />}
    </Wizard>
  );
}
