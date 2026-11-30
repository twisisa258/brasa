import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Wizard from '../components/Wizard.jsx';
import { Field } from '../components/PageHero.jsx';
import { SERVES } from '../components/Cards.jsx';
import { useSettings, useSpaces } from '../data/store.js';
import { useMinuteTick, useSeo } from '../hooks/index.js';
import { reservationSlots, windowsFor } from '../lib/hours.js';
import { dateKey, money } from '../lib/format.js';
import { buildReservationMessage, waLink, waReady } from '../lib/whatsapp.js';

const STEPS = ['Espaço', 'Quando', 'Dados'];
const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/* Reserva em 3 passos: 1 onde sentar · 2 dia, hora e pessoas · 3 nome e telefone → WhatsApp */
export default function Reservas() {
  useSeo({ title: 'Reservar mesa', description: 'Reserva uma mesa no salão, na sala VIP, no wine bar ou na mesa do chef.', path: '/reservas' });
  const settings = useSettings();
  const spaces = useSpaces().filter(s => s.active);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const now = useMinuteTick();
  const initial = spaces.some(s => s.id === params.get('espaco')) ? params.get('espaco') : spaces[0]?.id || '';
  const [step, setStep] = useState(params.get('espaco') ? 1 : 0);
  const [spaceId, setSpaceId] = useState(initial);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState(2);
  const [f, setF] = useState({ name: '', phone: '', notes: '' });
  const [showNotes, setShowNotes] = useState(false);
  const [errors, setErrors] = useState({});
  const [sentUrl, setSentUrl] = useState(null);

  const space = spaces.find(s => s.id === spaceId) || spaces[0];
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() + i); d.setHours(12, 0, 0, 0); return d; }), [now]);
  const slotsFor = d => reservationSlots(settings, dateKey(d), now);
  const slots = useMemo(() => (date ? reservationSlots(settings, date, now) : []), [settings, date, now]);
  const maxGuests = Math.min(space?.capacity || 10, 40);
  const g = Math.min(guests, maxGuests);
  const dayLabel = date ? new Date(`${date}T12:00`).toLocaleDateString('pt-MZ', { weekday: 'short', day: 'numeric', month: 'short' }) : '';

  const go = n => { setErrors({}); setStep(n); };
  const next = () => {
    if (step === 0) return go(1);
    if (step === 1) {
      const e = {};
      if (!date) e.date = 'Escolhe o dia.';
      else if (!time || !slots.some(s => s.value === time)) e.time = 'Escolhe a hora.';
      setErrors(e);
      return Object.keys(e).length ? undefined : go(2);
    }
    const e = {};
    if (!f.name.trim()) e.name = 'Indica o teu nome.';
    if (f.phone.replace(/\D/g, '').length < 7) e.phone = 'Indica um telefone válido.';
    setErrors(e);
    if (Object.keys(e).length) { document.getElementById(e.name ? 'r-name' : 'r-phone')?.focus(); return; }
    if (!waReady(settings)) { setErrors({ wa: 'O restaurante ainda não configurou o WhatsApp. Não é possível enviar a reserva.' }); return; }
    const url = waLink(settings, buildReservationMessage(settings.name, {
      name: f.name.trim(), phone: f.phone.trim(), space: space.name, vip: space.vip, minSpend: space.minSpend,
      dayLabel: new Date(`${date}T12:00`).toLocaleDateString('pt-MZ', { weekday: 'long', day: 'numeric', month: 'long' }), time, guests: `${g} ${g === 1 ? 'pessoa' : 'pessoas'}`, notes: f.notes.trim()
    }));
    window.open(url, '_blank', 'noopener,noreferrer');
    setSentUrl(url);
  };

  if (!space) return <Wizard title="Reservar" steps={STEPS} step={0} footer={<Link className="btn btn-primary" to="/contactos">Falar connosco</Link>}><div className="done"><h2 className="t-sub">Sem espaços disponíveis</h2></div></Wizard>;

  if (sentUrl) {
    return (
      <Wizard title="Reservar" steps={['Enviado']} step={0} closeTo="/"
        footer={<><a className="btn btn-primary" href={sentUrl} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> Abrir o WhatsApp</a><Link className="btn btn-ghost" to="/">Concluir</Link></>}>
        <div className="done"><span className="big"><Icon name="done" /></span><h2 className="t-sub">Falta só enviar no WhatsApp</h2>
          <p className="t-body">Carrega em <strong>Enviar</strong> na conversa. A reserva só fica confirmada quando o restaurante responder.</p>
          <p className="t-small">{space.name} · {dayLabel} · {time} · {g} {g === 1 ? 'pessoa' : 'pessoas'}</p></div>
      </Wizard>
    );
  }

  const summary = step === 0 ? null : [space.name, dayLabel, time && time.split('–')[0], `${g} ${g === 1 ? 'pessoa' : 'pessoas'}`].filter(Boolean).join(' · ');
  const footer = (
    <>
      {summary && <div className="sum"><span>{summary}</span></div>}
      <div className={`actions ${step > 0 ? 'two' : ''}`}>
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>Voltar</button>}
        <button type="button" className="btn btn-primary" onClick={next}>{step === 2 ? <><Icon name="whatsapp" /> Enviar pelo WhatsApp</> : <>Continuar <Icon name="arrow" /></>}</button>
      </div>
    </>
  );

  return (
    <Wizard title="Reservar mesa" steps={STEPS} step={step} onStep={n => n < step && go(n)} onBack={step > 0 ? () => go(step - 1) : () => navigate(-1)} closeTo="/" footer={footer}
      stepTitle={['Onde queres sentar-te?', 'Quando?', 'Quase pronto'][step]}>
      {step === 0 && (
        <div className="choice-grid one" role="radiogroup" aria-label="Espaço">
          {spaces.map(s => {
            const sv = SERVES[s.serves] || SERVES.ambos;
            return (
              <label key={s.id} className="choice">
                <input type="radio" name="space" checked={s.id === space.id} onChange={() => setSpaceId(s.id)} />
                <Icon name={s.vip ? 'crown' : sv.icon} />
                <strong>{s.name}</strong>
                <small>{sv.label} · até {s.capacity} pessoas{s.minSpend ? ` · mín. ${money(s.minSpend)}` : ''}</small>
              </label>
            );
          })}
        </div>
      )}

      {step === 1 && (
        <>
          <span className="sub-label" id="day-label">Dia</span>
          <div className="pick scroll" role="group" aria-labelledby="day-label">
            {days.map(d => {
              const key = dateKey(d); const closed = !windowsFor(settings, d).length || !slotsFor(d).length;
              return <button key={key} type="button" className="pick-item" disabled={closed} aria-pressed={date === key} onClick={() => { setDate(key); setTime(''); setErrors({}); }} aria-label={`${d.toLocaleDateString('pt-MZ', { weekday: 'long', day: 'numeric', month: 'long' })}${closed ? ', indisponível' : ''}`}><small>{key === dateKey(now) ? 'hoje' : WD[d.getDay()]}</small>{d.getDate()}</button>;
            })}
          </div>
          {errors.date && <p className="field-error" role="alert"><Icon name="alert" size={16} />{errors.date}</p>}
          <span className="sub-label" id="time-label">Hora</span>
          <div className="pick" role="group" aria-labelledby="time-label">
            {!date ? <p className="t-small">Escolhe primeiro o dia.</p> : slots.map(s => <button key={s.value} type="button" className="pick-item" aria-pressed={time === s.value} onClick={() => { setTime(s.value); setErrors({}); }}>{s.value.split('–')[0]}</button>)}
          </div>
          {errors.time && <p className="field-error" role="alert"><Icon name="alert" size={16} />{errors.time}</p>}
          <span className="sub-label" id="guests-label">Pessoas</span>
          <div className="stepper" role="group" aria-labelledby="guests-label">
            <button type="button" onClick={() => setGuests(Math.max(1, g - 1))} disabled={g <= 1} aria-label="Menos uma pessoa"><Icon name="minus" /></button>
            <output aria-live="polite">{g}</output>
            <button type="button" onClick={() => setGuests(Math.min(maxGuests, g + 1))} disabled={g >= maxGuests} aria-label="Mais uma pessoa"><Icon name="plus" /></button>
          </div>
          <p className="t-small" style={{ marginTop: 'var(--sp-2)' }}>Máximo neste espaço: {maxGuests}</p>
        </>
      )}

      {step === 2 && (
        <>
          {errors.wa && <div className="notice is-error" role="alert" style={{ marginBottom: 'var(--sp-3)' }}>{errors.wa}</div>}
          <Field id="r-name" label="O teu nome" error={errors.name}><input id="r-name" autoComplete="name" value={f.name} onChange={e => setF(s => ({ ...s, name: e.target.value }))} aria-invalid={!!errors.name} /></Field>
          <Field id="r-phone" label="Telefone" error={errors.phone}><input id="r-phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={e => setF(s => ({ ...s, phone: e.target.value }))} aria-invalid={!!errors.phone} /></Field>
          {showNotes ? <Field id="r-notes" label="Algum detalhe?"><textarea id="r-notes" rows={2} placeholder="Aniversário, preferência de mesa…" value={f.notes} onChange={e => setF(s => ({ ...s, notes: e.target.value }))} /></Field>
            : <button type="button" className="reveal-link" onClick={() => setShowNotes(true)}><Icon name="plus" size={16} /> Adicionar detalhe</button>}
          {space.vip && <div className="notice is-warn">Espaço VIP: sujeito a confirmação{space.minSpend ? ` e a consumo mínimo de ${money(space.minSpend)}` : ''}.</div>}
          <p className="t-small" style={{ marginTop: 'var(--sp-3)' }}>É um pedido: a reserva fica confirmada quando o restaurante responder.</p>
        </>
      )}
    </Wizard>
  );
}
