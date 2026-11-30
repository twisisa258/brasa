import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import Picture from './Picture.jsx';

export function Breadcrumbs({ trail }) {
  return (
    <nav className="breadcrumbs" aria-label="Localização">
      <ol>
        <li><Link to="/">Início</Link></li>
        {trail.map(([label, to], i) => (
          <li key={label}><Icon name="chevron" />{to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export default function PageHero({ trail, eyebrow, title, children, bg = 'interior' }) {
  return (
    <section className="page-hero">
      <div className="bg" aria-hidden="true"><Picture name={bg} alt="" fit={false} sizes="100vw" widths={[800, 1200]} /></div>
      <div className="wrap">
        {trail && <Breadcrumbs trail={trail} />}
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}

export function Field({ id, label, error, hint, children, className = '' }) {
  return (
    <div className={`field ${className}`} data-invalid={error ? 'true' : undefined}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <span className="field-hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="field-error" id={`${id}-err`} role="alert"><Icon name="alert" size={16} />{error}</span>}
    </div>
  );
}

/* Cabeçalho curto: título + uma linha. Sem imagem de fundo, para a acção ficar logo no ecrã. */
export function PageHead({ title, children, trail }) {
  return (
    <div className="wrap page-head">
      {trail && <Breadcrumbs trail={trail} />}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
