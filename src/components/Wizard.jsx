import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

/* Ecrã de fluxo: cabeçalho mínimo + progresso + UM passo + barra fixa em baixo.
   Sem menu, sem rodapé do site, sem texto à volta — só o que a pessoa precisa de fazer. */
export default function Wizard({ title, steps, step, onStep, onBack, closeTo = '/menu', stepTitle, lead, footer, children, canJump = false }) {
  useEffect(() => { document.body.classList.add('no-tabbar'); return () => document.body.classList.remove('no-tabbar'); }, []);
  useEffect(() => { window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }, [step]);
  return (
    <div className="flow">
      <header className="flow-head">
        {onBack ? <button type="button" className="icon-btn" aria-label="Voltar" onClick={onBack}><Icon name="back" /></button> : <span style={{ width: 44 }} />}
        <h1>{title}</h1>
        <Link className="icon-btn" to={closeTo} aria-label="Fechar"><Icon name="close" /></Link>
      </header>
      {steps.length > 1 && <div className="flow-progress" role="progressbar" aria-label={`Passo ${step + 1} de ${steps.length}`} aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
        {steps.map((s, i) => (canJump
          ? <button key={s} type="button" aria-label={`Ir para: ${s}`} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} onClick={() => onStep(i)} />
          : <span key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} />))}
      </div>}
      <main id="main" className="flow-body" tabIndex={-1}>
        {stepTitle && <h2>{stepTitle}</h2>}
        {lead && <p className="lead">{lead}</p>}
        {children}
      </main>
      <footer className="flow-foot">{footer}</footer>
    </div>
  );
}
