import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Wizard from '../components/Wizard.jsx';
import Picture from '../components/Picture.jsx';
import { Field } from '../components/PageHero.jsx';
import { useCart, useToast } from '../hooks/Providers.jsx';
import { useSettings } from '../data/store.js';
import { useMinuteTick, useSeo } from '../hooks/index.js';
import { money, safeSet } from '../lib/format.js';
import { openStatus, scheduleOptions, statusText } from '../lib/hours.js';
import { feeText, promoFor, quote, subtotalOf } from '../lib/pricing.js';
import { buildOrderMessage, newRef, waLink, waReady } from '../lib/whatsapp.js';

const STEPS = ['Pedido', 'Receber', 'Dados'];

/* Pedido em 3 passos curtos: 1 rever · 2 como e quando receber · 3 nome, telefone, pagamento → WhatsApp */
export default function Pedido() {
  useSeo({ title: 'O teu pedido', noindex: true, path: '/pedido' });
  const settings = useSettings();
  const { lines, byId, setQty, remove, promoCode, setPromoCode, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const now = useMinuteTick();
  const [params, setParams] = useSearchParams();
  const FUL = settings.fulfilment, ORD = settings.orders;
  const payments = settings.payments.filter(p => p.enabled);

  const [mode, setMode] = useState(FUL.pickup?.enabled !== false ? 'pickup' : 'delivery');
  const [f, setF] = useState({ name: '', phone: '', address: '', notes: '', zone: '', when: '', payment: payments[0]?.label || '' });
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState(null);
  const [showPromo, setShowPromo] = useState(!!promoCode);
  const [showNotes, setShowNotes] = useState(false);
  const [errors, setErrors] = useState({});
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));

  const step = Math.min(2, Math.max(0, (Number(params.get('passo')) || 1) - 1));
  const go = n => { setErrors({}); setParams(n === 0 ? {} : { passo: String(n + 1) }, { replace: false }); };

  const delivery = mode === 'delivery';
  const zone = (FUL.delivery?.zones || []).find(z => z.id === f.zone) || null;
  const sub = subtotalOf(lines, byId);
  const q = quote(settings, sub, mode, zone, promoCode);
  const st = openStatus(settings, now);
  const slots = useMemo(() => scheduleOptions(settings, now), [settings, now]);
  const when = slots.some(s => s.value === f.when) ? f.when : slots[0]?.value || '';

  const applyPromo = () => {
    const code = promoInput.trim();
    if (!code) { setPromoCode(''); setPromoMsg(null); return; }
    const r = promoFor(settings, code, sub);
    if (r.ok) { setPromoCode(r.promo.code); setPromoMsg({ ok: true, text: `Código aplicado: −${money(r.discount)}` }); }
    else { setPromoCode(''); setPromoMsg({ ok: false, text: r.why }); }
  };

  const next = () => {
    if (step === 0) {
      if (!lines.length) return;
      return go(1);
    }
    if (step === 1) {
      const e = {};
      if (delivery && !f.zone) e.zone = 'Escolhe a zona de entrega.';
      if (delivery && !f.address.trim()) e.address = 'Indica a morada de entrega.';
      if (!when) e.when = 'Não há horas disponíveis.';
      if (q.belowMin) e.min = `Para ${delivery ? 'entrega' : 'este pedido'} o mínimo é ${money(q.minimum)}. Faltam ${money(q.minimum - q.subtotal)}.`;
      if (!st.open && ORD.acceptWhenClosed === false) e.closed = `${statusText(st)}. Não estamos a aceitar pedidos agora.`;
      setErrors(e);
      if (Object.keys(e).length) return;
      return go(2);
    }
    send();
  };

  const send = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Indica o teu nome.';
    if (f.phone.replace(/\D/g, '').length < 7) e.phone = 'Indica um número de telefone válido.';
    if (!f.payment) e.payment = 'Escolhe a forma de pagamento.';
    setErrors(e);
    if (Object.keys(e).length) { document.getElementById(e.name ? 'c-name' : 'c-phone')?.focus(); return; }
    if (!waReady(settings)) { setErrors({ wa: 'O restaurante ainda não configurou o WhatsApp. Não é possível enviar o pedido.' }); return; }
    const o = {
      ref: newRef(), at: new Date().toISOString(), mode, modeLabel: FUL[mode]?.label || mode,
      name: f.name.trim(), phone: f.phone.trim(), zone: zone?.label || '', address: f.address.trim(), notes: f.notes.trim(),
      whenLabel: slots.find(s => s.value === when)?.label || ORD.asapLabel, payment: f.payment,
      lines: lines.map(l => { const p = byId.get(l.id); return { id: p.id, name: p.name, qty: l.qty, amount: p.price * l.qty }; }),
      subtotal: q.subtotal, discount: q.discount, promoCode: q.promo?.code || '', fee: q.fee, feeUnknown: q.feeUnknown, total: q.total, cart: lines
    };
    o.url = waLink(settings, buildOrderMessage(settings.name, o));
    safeSet('brasa:lastOrder', o);
    window.open(o.url, '_blank', 'noopener,noreferrer');
    clear(); setPromoCode('');
    navigate('/pedido-enviado', { replace: true });
  };

  /* ----- carrinho vazio ----- */
  if (!lines.length) {
    return (
      <Wizard title="O teu pedido" steps={STEPS} step={0} footer={<Link className="btn btn-primary btn-block" to="/menu">Escolher pratos <Icon name="arrow" /></Link>}>
        <div className="done"><span className="big" style={{ background: 'rgb(217 164 65 / .12)', color: 'var(--c-amber)' }}><Icon name="cart" /></span><h2 className="t-sub">Ainda não escolheste nada</h2><p className="t-small">Escolhe os pratos no menu e volta aqui para enviar o pedido.</p></div>
      </Wizard>
    );
  }

  const footer = (
    <>
      <div className="sum"><span>{step === 2 && delivery && q.feeUnknown ? 'Total (+ entrega a confirmar)' : 'Total'}</span><strong>{money(q.total)}</strong></div>
      <div className={`actions ${step > 0 ? 'two' : ''}`}>
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>Voltar</button>}
        <button type="button" className="btn btn-primary" onClick={next}>{step === 2 ? <><Icon name="whatsapp" /> Enviar pelo WhatsApp</> : <>Continuar <Icon name="arrow" /></>}</button>
      </div>
    </>
  );

  return (
    <Wizard title="O teu pedido" steps={STEPS} step={step} onStep={go} onBack={step > 0 ? () => go(step - 1) : () => navigate('/menu')} closeTo="/menu" footer={footer}
      stepTitle={['Confirma o teu pedido', 'Como queres receber?', 'Quase pronto'][step]}>
      {step === 0 && (
        <ul className="order-lines" role="list">
          {lines.map(l => {
            const p = byId.get(l.id);
            return (
              <li key={l.id} className="order-line">
                <strong>{p.name}</strong>
                <span className="price">{money(p.price * l.qty)}</span>
                <div className="qty big" role="group" aria-label={`Quantidade de ${p.name}`}>
                  <button type="button" onClick={() => (l.qty <= 1 ? remove(l.id) : setQty(l.id, l.qty - 1))} aria-label={l.qty <= 1 ? `Remover ${p.name}` : `Diminuir ${p.name}`}><Icon name={l.qty <= 1 ? 'trash' : 'minus'} size={16} /></button>
                  <output aria-live="polite">{l.qty}</output>
                  <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Aumentar ${p.name}`}><Icon name="plus" size={16} /></button>
                </div>
              </li>
            );
          })}
          <li><Link className="reveal-link" to="/menu"><Icon name="plus" size={16} /> Acrescentar mais pratos</Link></li>
        </ul>
      )}

      {step === 1 && (
        <>
          <div className="choice-grid" role="radiogroup" aria-label="Como queres receber">
            {FUL.pickup?.enabled !== false && <label className="choice"><input type="radio" name="fulfilment" checked={mode === 'pickup'} onChange={() => setMode('pickup')} /><Icon name="store" /><strong>Levantar</strong><small>Passas pelo restaurante</small></label>}
            {FUL.delivery?.enabled !== false && <label className="choice"><input type="radio" name="fulfilment" checked={mode === 'delivery'} onChange={() => setMode('delivery')} /><Icon name="truck" /><strong>Entrega</strong><small>Levamos a tua morada</small></label>}
          </div>
          {delivery && <>
            <Field id="c-zone" label="Zona" error={errors.zone}>
              <select id="c-zone" value={f.zone} onChange={set('zone')} aria-invalid={!!errors.zone}>
                <option value="" disabled>Escolher zona</option>
                {(FUL.delivery?.zones || []).map(z => <option key={z.id} value={z.id}>{z.label} — {z.fee == null ? 'a confirmar' : z.fee === 0 ? 'grátis' : money(z.fee)}</option>)}
              </select>
            </Field>
            <Field id="c-address" label="Morada" error={errors.address}><input id="c-address" autoComplete="street-address" placeholder="Bairro, rua, referência" value={f.address} onChange={set('address')} aria-invalid={!!errors.address} /></Field>
          </>}
          <Field id="c-when" label="Quando?" error={errors.when}>
            <select id="c-when" value={when} onChange={set('when')}>{slots.length ? slots.map(s => <option key={s.value} value={s.value}>{s.label}</option>) : <option value="">Sem horas disponíveis</option>}</select>
          </Field>
          {['min', 'closed'].map(k => errors[k] && <div key={k} className="notice is-error" role="alert">{errors[k]}</div>)}
          {!errors.closed && !st.open && ORD.acceptWhenClosed !== false && <div className="notice is-warn">{statusText(st)}. Agenda para quando estivermos abertos.</div>}
        </>
      )}

      {step === 2 && (
        <>
          {errors.wa && <div className="notice is-error" role="alert" style={{ marginBottom: 'var(--sp-3)' }}>{errors.wa}</div>}
          <Field id="c-name" label="O teu nome" error={errors.name}><input id="c-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} /></Field>
          <Field id="c-phone" label="Telefone" error={errors.phone}><input id="c-phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} /></Field>
          <span className="sub-label" id="pay-label">Como vais pagar?</span>
          <div className="pick" role="radiogroup" aria-labelledby="pay-label">
            {payments.map(p => <label key={p.id} className="pick-item"><input type="radio" name="payment" checked={f.payment === p.label} onChange={() => setF(s => ({ ...s, payment: p.label }))} />{p.label}</label>)}
          </div>
          {errors.payment && <p className="field-error" role="alert">{errors.payment}</p>}
          {showPromo ? (
            <div className="field"><label htmlFor="c-promo">Código de desconto</label>
              <div className="promo-row"><input id="c-promo" className="input" autoComplete="off" value={promoInput} onChange={e => setPromoInput(e.target.value)} /><button className="btn btn-ghost" type="button" onClick={applyPromo}>Aplicar</button></div>
              <p role="status" className={promoMsg?.ok ? 'field-hint' : 'field-error'} style={promoMsg?.ok ? { color: 'var(--c-success)' } : undefined}>{promoMsg?.text}</p>
            </div>
          ) : <button type="button" className="reveal-link" onClick={() => setShowPromo(true)}><Icon name="plus" size={16} /> Tenho um código de desconto</button>}
          {showNotes ? (
            <Field id="c-notes" label="Nota para a cozinha"><textarea id="c-notes" rows={2} placeholder="Ex.: sem cebola" value={f.notes} onChange={set('notes')} /></Field>
          ) : <button type="button" className="reveal-link" onClick={() => setShowNotes(true)}><Icon name="plus" size={16} /> Adicionar nota</button>}
          <p className="t-small" style={{ marginTop: 'var(--sp-3)' }}>O WhatsApp abre com o pedido pronto. Só chega ao restaurante quando carregares em Enviar.</p>
          {q.discount > 0 && <p className="t-small" style={{ color: 'var(--c-success)' }}>Desconto {q.promo.code}: −{money(q.discount)}</p>}
          {delivery && <p className="t-small">Entrega: {feeText(q)}</p>}
        </>
      )}
    </Wizard>
  );
}
