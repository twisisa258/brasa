import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Wizard from '../components/Wizard.jsx';
import Picture from '../components/Picture.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { Field } from '../components/PageHero.jsx';
import { useToast } from '../hooks/Providers.jsx';
import { newId, useCategories, useProducts, writeData } from '../data/store.js';
import { IMAGE_CHOICES, isExternal } from '../lib/assets.js';
import { resizeImage } from './imageUpload.js';

const STEPS = ['Item', 'Preço e foto', 'Detalhes'];
const EMPTY = { name: '', area: 'comidas', category: '', price: '', description: '', tag: '', allergens: '', image: 'steak-wide', available: true, featured: false };

/* Criar/editar um prato ou vinho: 3 ecrãs curtos. Só os 2 primeiros são obrigatórios. */
export default function ProductEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const products = useProducts(), categories = useCategories();
  const navigate = useNavigate();
  const toast = useToast();
  const existing = id ? products.find(p => p.id === id) : null;
  const [f, setF] = useState(() => (existing ? { ...EMPTY, ...existing } : { ...EMPTY, area: params.get('area') === 'vinhos' ? 'vinhos' : 'comidas' }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [upErr, setUpErr] = useState('');
  const [del, setDel] = useState(false);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));

  const cats = categories.filter(c => c.area === f.area);
  const category = cats.some(c => c.id === f.category) ? f.category : cats[0]?.id || '';

  if (id && !existing) return <Wizard title="Editar" steps={['x']} step={0} closeTo="/admin/cardapio" footer={<button className="btn btn-primary" onClick={() => navigate('/admin/cardapio')}>Voltar ao cardápio</button>}><div className="empty"><h3>Este item já não existe.</h3></div></Wizard>;

  const check = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Dá um nome ao item.';
    if (!category) e.category = 'Cria primeiro uma categoria para esta área.';
    const price = Number(String(f.price).replace(',', '.'));
    if (f.price === '' || !(price >= 0)) e.price = 'Indica o preço.';
    return { e, price };
  };

  const save = again => {
    const { e, price } = check();
    setErrors(e);
    if (Object.keys(e).length) { setStep(e.name || e.category ? 0 : 1); return; }
    const item = { ...f, id: existing?.id || newId(), name: f.name.trim(), category, price, description: f.description.trim(), tag: f.tag.trim(), allergens: f.allergens.trim() };
    const next = existing ? products.map(p => (p.id === item.id ? item : p)) : [...products, item];
    const r = writeData('products', next);
    if (!r.ok) { toast('Armazenamento cheio: usa uma foto mais pequena.', 'error'); return; }
    toast(existing ? 'Alterações guardadas' : `${item.name} adicionado`);
    if (again) { setF({ ...EMPTY, area: f.area, category }); setStep(0); setErrors({}); window.scrollTo(0, 0); }
    else navigate('/admin/cardapio', { replace: true });
  };

  const upload = async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try { setUpErr(''); setF(s => ({ ...s, image: '' })); const data = await resizeImage(file); setF(s => ({ ...s, image: data })); } catch (x) { setUpErr(x.message); setF(s => ({ ...s, image: 'steak-wide' })); }
  };

  const last = step === STEPS.length - 1;
  const footer = (
    <>
      <div className={`actions ${step > 0 ? 'two' : ''}`}>
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Voltar</button>}
        {last ? <button type="button" className="btn btn-primary" onClick={() => save(false)}><Icon name="save" /> Guardar</button>
          : <button type="button" className="btn btn-primary" onClick={() => { const { e } = check(); const bad = step === 0 ? (e.name || e.category) : e.price; if (bad) { setErrors(e); return; } setErrors({}); setStep(step + 1); }}>Seguinte <Icon name="arrow" /></button>}
      </div>
      {last && !existing && <button type="button" className="reveal-link" style={{ justifySelf: 'center' }} onClick={() => save(true)}>Guardar e adicionar outro</button>}
      {existing && <button type="button" className="reveal-link" style={{ justifySelf: 'center', color: 'var(--c-danger)' }} onClick={() => setDel(true)}><Icon name="trash" size={16} /> Apagar este item</button>}
    </>
  );

  return (
    <>
      <Wizard title={existing ? 'Editar item' : 'Novo item'} steps={STEPS} step={step} onStep={setStep} canJump onBack={step > 0 ? () => setStep(step - 1) : () => navigate('/admin/cardapio')} closeTo="/admin/cardapio" footer={footer}
        stepTitle={['O que vais adicionar?', 'Preço e foto', 'Detalhes (opcional)'][step]}>
        {step === 0 && (
          <>
            <div className="choice-grid" role="radiogroup" aria-label="Área">
              <label className="choice"><input type="radio" name="area" checked={f.area === 'comidas'} onChange={() => setF(s => ({ ...s, area: 'comidas' }))} /><Icon name="utensils" /><strong>Comida</strong></label>
              <label className="choice"><input type="radio" name="area" checked={f.area === 'vinhos'} onChange={() => setF(s => ({ ...s, area: 'vinhos' }))} /><Icon name="wine" /><strong>Vinho</strong></label>
            </div>
            <span className="sub-label" id="cat-label">Categoria</span>
            <div className="pick" role="radiogroup" aria-labelledby="cat-label">
              {cats.map(c => <label key={c.id} className="pick-item"><input type="radio" name="cat" checked={category === c.id} onChange={() => setF(s => ({ ...s, category: c.id }))} />{c.label}</label>)}
            </div>
            {errors.category && <p className="field-error" role="alert">{errors.category}</p>}
            <Field id="pf-name" label="Nome" error={errors.name}><input id="pf-name" value={f.name} onChange={set('name')} placeholder={f.area === 'vinhos' ? 'Ex.: Tinto Reserva (garrafa)' : 'Ex.: Picanha na brasa'} aria-invalid={!!errors.name} autoFocus={!existing} /></Field>
          </>
        )}
        {step === 1 && (
          <>
            <label className="sub-label" htmlFor="pf-price">Preço</label>
            <div className="price-input"><input id="pf-price" inputMode="decimal" placeholder="0" value={f.price} onChange={set('price')} aria-invalid={!!errors.price} aria-describedby={errors.price ? 'pf-price-err' : undefined} /><span>MT</span></div>
            {errors.price && <p className="field-error" id="pf-price-err" role="alert" style={{ marginTop: '-1rem', marginBottom: 'var(--sp-4)' }}>{errors.price}</p>}
            <span className="sub-label">Foto</span>
            <div className="photo-box">{f.image ? <Picture name={f.image} alt="Pré-visualização da foto" widths={[800]} sizes="38rem" width={800} height={600} /> : <span className="spinner" style={{ position: 'absolute', inset: 0, margin: 'auto' }} />}</div>
            <div className="photo-actions">
              <label className="btn btn-ghost" style={{ cursor: 'pointer' }}><Icon name="image" /> Enviar foto<input type="file" accept="image/*" onChange={upload} className="sr-only" /></label>
              <select className="input" aria-label="Ou escolher uma foto do site" value={isExternal(f.image) ? '' : f.image} onChange={e => e.target.value && setF(s => ({ ...s, image: e.target.value }))}>
                {isExternal(f.image) && <option value="">Foto enviada</option>}
                {IMAGE_CHOICES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            {upErr && <p className="field-error" role="alert">{upErr}</p>}
          </>
        )}
        {step === 2 && (
          <>
            <Field id="pf-description" label="Descrição"><textarea id="pf-description" rows={3} value={f.description} onChange={set('description')} placeholder="Uma ou duas frases" /></Field>
            <Field id="pf-tag" label="Etiqueta" hint="Ex.: Favorito, Novo"><input id="pf-tag" value={f.tag} onChange={set('tag')} /></Field>
            <Field id="pf-allergens" label="Alergénios"><input id="pf-allergens" value={f.allergens} onChange={set('allergens')} placeholder="Ex.: glúten, lactose" /></Field>
            <div className="switch-row"><span><strong>Disponível</strong><small>Desliga quando acabar</small></span><button type="button" role="switch" className="switch" aria-checked={f.available} aria-label="Disponível" onClick={() => setF(s => ({ ...s, available: !s.available }))} /></div>
            <div className="switch-row"><span><strong>Destacar no início</strong><small>Aparece em “Escolhas da casa”</small></span><button type="button" role="switch" className="switch" aria-checked={f.featured} aria-label="Destacar no início" onClick={() => setF(s => ({ ...s, featured: !s.featured }))} /></div>
          </>
        )}
      </Wizard>
      <ConfirmDialog open={del} title="Apagar item?" message={`“${f.name}” vai ser removido do cardápio. Se só acabou, desliga “Disponível”.`} confirmLabel="Apagar" onCancel={() => setDel(false)} onConfirm={() => { writeData('products', products.filter(p => p.id !== existing.id)); toast('Item apagado'); navigate('/admin/cardapio', { replace: true }); }} />
    </>
  );
}
