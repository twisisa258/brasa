/* Item 5 — placeholders com a forma do conteúdo final (evitam saltos de layout) */
export const Sk = ({ className = '', style }) => <div className={`skeleton ${className}`} style={style} aria-hidden="true" />;

export function CardSkeleton() {
  return (
    <div className="card" aria-hidden="true">
      <Sk style={{ aspectRatio: '4 / 3', borderRadius: 0 }} />
      <div className="card-body"><Sk className="sk-line w-80" /><Sk className="sk-line" /><Sk className="sk-line w-60" /></div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">A carregar…</span>
      <div className="page-hero"><div className="wrap"><Sk className="sk-line w-40" /><Sk className="sk-title" /><Sk className="sk-line w-80" /></div></div>
      <div className="section"><div className="wrap grid-cards">{[0, 1, 2].map(i => <CardSkeleton key={i} />)}</div></div>
    </div>
  );
}
