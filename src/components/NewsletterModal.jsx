import { useState } from 'react';
import Modal from './Modal.jsx';
import Icon from './Icon.jsx';
import { Field } from './PageHero.jsx';
import { safeGet, safeSet } from '../lib/format.js';

/* Carregado só quando abres (item 11: lazy de componentes).
   ATENÇÃO: guarda o email apenas neste navegador (demonstração). Ver docs/LEIA-ME.md. */
export default function NewsletterModal({ open, onClose, waHref }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, done: null });

  const submit = e => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) next.email = 'Confirma se o endereço de email está correcto.';
    if (!consent) next.consent = 'Assinala a autorização para receber novidades.';
    setErrors(next);
    if (Object.keys(next).length) { document.getElementById(next.email ? 'nl-email' : 'nl-consent')?.focus(); return; }
    setState({ busy: true, done: null });
    setTimeout(() => {
      const list = safeGet('brasa:newsletter-demo', []);
      const exists = list.some(i => i.email === clean);
      if (!exists) list.push({ email: clean, consent: true, consentAt: new Date().toISOString() });
      const ok = safeSet('brasa:newsletter-demo', list);
      setState({ busy: false, done: ok ? (exists ? 'exists' : 'ok') : 'fail' });
      if (ok && !exists) { setEmail(''); setConsent(false); }
    }, 600);
  };

  return (
    <Modal open={open} onClose={onClose} title="Junta-te à nossa mesa.">
      <p className="t-body" style={{ marginBottom: 'var(--sp-5)' }}>Recebe novidades, pratos especiais e pequenas surpresas da Brasa &amp; Lenha.</p>
      <form onSubmit={submit} noValidate>
        <Field id="nl-email" label="O teu endereço de email" error={errors.email}>
          <input id="nl-email" type="email" autoComplete="email" placeholder="nome@exemplo.com" value={email} onChange={e => setEmail(e.target.value)} aria-describedby={errors.email ? 'nl-email-err' : undefined} aria-invalid={!!errors.email} data-autofocus />
        </Field>
        <div className="field" data-invalid={errors.consent ? 'true' : undefined}>
          <label className="check"><input id="nl-consent" type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>Quero receber novidades e comunicações por email. Posso cancelar a qualquer momento.</span></label>
          {errors.consent && <span className="field-error" role="alert"><Icon name="alert" size={16} />{errors.consent}</span>}
        </div>
        <button className={`btn btn-primary btn-block ${state.busy ? 'is-loading' : ''}`} type="submit" disabled={state.busy} aria-busy={state.busy}>
          <span className="btn-label">Quero receber novidades</span>{state.busy && <span className="spinner" aria-hidden="true" />}
        </button>
        <div role="status" aria-live="polite" style={{ marginTop: 'var(--sp-4)' }}>
          {state.done === 'ok' && <div className="notice is-ok">Subscrição de <strong>demonstração</strong> registada neste aparelho. Ainda não é enviada ao restaurante.</div>}
          {state.done === 'exists' && <div className="notice is-ok">Este email já está na lista neste aparelho.</div>}
          {state.done === 'fail' && <div className="notice is-error">Não foi possível guardar neste aparelho. Tenta novamente.</div>}
          {state.done && state.done !== 'fail' && waHref && <a className="text-link" href={waHref} target="_blank" rel="noopener noreferrer">Seguir também pelo WhatsApp</a>}
        </div>
      </form>
    </Modal>
  );
}
