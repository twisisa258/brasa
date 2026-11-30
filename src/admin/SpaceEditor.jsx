import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Wizard from '../components/Wizard.jsx';
import Picture from '../components/Picture.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { Field } from '../components/PageHero.jsx';
import { useToast } from '../hooks/Providers.jsx';
import { newId, useSpaces, writeData } from '../data/store.js';
import { IMAGE_CHOICES } from '../lib/assets.js';

const STEPS = ['Espaço', 'Detalhes'];
const EMPTY = { name: '', description: '', serves: 'ambos', vip: false, capacity: 8, minSpend: 0, image: 'interior', active: true };
const SERVES = [['ambos', 'Comidas e vinhos', 'flame'], ['comidas', 'Só comidas', 'utensils'], ['vinhos', 'Só vinhos', 'wine']];

export default function SpaceEditor() {
  const { id } = useParams();
  const spaces = useSpaces();
  const navigate = useNavigate();
  const toast = useToast();
  const existing = id ? spaces.find(s => s.id === id) : null;
  const [f, setF] = useState(() => (existing ? { ...EMPTY, ...existing } : EMPTY));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [del, setDel] = useState(false);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));

  if (id && !existing) return <Wizard title="Editar" steps={['x']} step={0} closeTo="/admin/espacos" footer={<button className="btn btn-primary" onClick={() => navigate('/admin/espacos')}>Voltar</button>}><div className="empty"><h3>Este espaço já não existe.</h3></div></Wizard>;

  const save = () => {
    const e = {}; const min = Number(String(f.minSpend || 0).replace(',', '.'));
    if (!f.name.trim()) e.name = 'Dá um nome ao espaço.';
    if (!(min >= 0)) e.minSpend = 'Valor inválido.';
    setErrors(e);
    if (Object.keys(e).length) { setStep(e.name ? 0 : 1); return; }
    const item = { ...f, id: existing?.id || newId(), name: f.name.trim(), description: f.description.trim(), capacity: Math.max(1, Math.round(Number(f.capacity) || 1)), minSpend: min };
    const r = writeData('spaces', existing ? spaces.map(s => (s.id === item.id ? item : s)) : [...spaces, item]);
    toast(r.ok ? 'Espaço guardado' : 'Não foi possível guardar.', r.ok ? 'ok' : 'error');
    if (r.ok) navigate('/admin/espacos', { replace: true });
  };
  const last = step === STEPS.length - 1;
  const footer = (
    <>
      <div className={`actions ${step > 0 ? 'two' : ''}`}>
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Voltar</button>}
        {last ? <button type="button" className="btn btn-primary" onClick={save}><Icon name="save" /> Guardar</button>
          : <button type="button" className="btn btn-primary" onClick={() => { if (!f.name.trim()) { setErrors({ name: 'Dá um nome ao espaço.' }); return; } setErrors({}); setStep(1); }}>Seguinte <Icon name="arrow" /></button>}
      </div>
      {existing && <button type="button" className="reveal-link" style={{ justifySelf: 'center', color: 'var(--c-danger)' }} onClick={() => setDel(true)}><Icon name="trash" size={16} /> Apagar este espaço</button>}
    </>
  );

  return (
    <>
      <Wizard title={existing ? 'Editar espaço' : 'Novo espaço'} steps={STEPS} step={step} onStep={setStep} canJump onBack={step > 0 ? () => setStep(0) : () => navigate('/admin/espacos')} closeTo="/admin/espacos" footer={footer}
        stepTitle={['Que espaço é este?', 'Lugares e detalhes'][step]}>
        {step === 0 && (
          <>
            <Field id="sf-name" label="Nome" error={errors.name}><input id="sf-name" value={f.name} onChange={set('name')} placeholder="Ex.: Sala VIP" autoFocus={!existing} aria-invalid={!!errors.name} /></Field>
            <span className="sub-label" id="srv-label">O que serve?</span>
            <div className="pick" role="radiogroup" aria-labelledby="srv-label">
              {SERVES.map(([k, l]) => <label key={k} className="pick-item"><input type="radio" name="serves" checked={f.serves === k} onChange={() => setF(s => ({ ...s, serves: k }))} />{l}</label>)}
            </div>
            <div className="switch-row"><span><strong>Espaço VIP</strong><small>Reservado, com confirmação</small></span><button type="button" role="switch" className="switch" aria-checked={f.vip} aria-label="Espaço VIP" onClick={() => setF(s => ({ ...s, vip: !s.vip }))} /></div>
          </>
        )}
        {step === 1 && (
          <>
            <span className="sub-label" id="cap-label">Quantas pessoas cabem?</span>
            <div className="stepper" role="group" aria-labelledby="cap-label" style={{ marginBottom: 'var(--sp-5)' }}>
              <button type="button" aria-label="Menos" disabled={f.capacity <= 1} onClick={() => setF(s => ({ ...s, capacity: Math.max(1, Number(s.capacity) - 1) }))}><Icon name="minus" /></button>
              <output aria-live="polite">{f.capacity}</output>
              <button type="button" aria-label="Mais" onClick={() => setF(s => ({ ...s, capacity: Number(s.capacity) + 1 }))}><Icon name="plus" /></button>
            </div>
            <Field id="sf-min" label="Consumo mínimo (MT) — 0 se não houver" error={errors.minSpend}><input id="sf-min" inputMode="numeric" value={f.minSpend} onChange={set('minSpend')} /></Field>
            <Field id="sf-desc" label="Descrição"><textarea id="sf-desc" rows={3} value={f.description} onChange={set('description')} /></Field>
            <div className="photo-box" style={{ aspectRatio: '16 / 9' }}><Picture name={f.image} alt="Pré-visualização" widths={[800]} sizes="38rem" width={800} height={450} /></div>
            <select className="input" aria-label="Foto do espaço" value={f.image} onChange={set('image')}>{IMAGE_CHOICES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <div className="switch-row" style={{ marginTop: 'var(--sp-4)' }}><span><strong>Visível no site</strong><small>Desliga para esconder</small></span><button type="button" role="switch" className="switch" aria-checked={f.active} aria-label="Visível no site" onClick={() => setF(s => ({ ...s, active: !s.active }))} /></div>
          </>
        )}
      </Wizard>
      <ConfirmDialog open={del} title="Apagar espaço?" message={`“${f.name}” deixa de aparecer no site e nas reservas.`} confirmLabel="Apagar" onCancel={() => setDel(false)} onConfirm={() => { writeData('spaces', spaces.filter(s => s.id !== existing.id)); toast('Espaço apagado'); navigate('/admin/espacos', { replace: true }); }} />
    </>
  );
}
