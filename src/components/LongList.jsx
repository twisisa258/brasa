import { useEffect, useRef, useState } from 'react';

/* Listas longas: mostra aos poucos (infinite scroll com IntersectionObserver) E tem botão
   "Mostrar mais" — funciona sem scroll, por teclado e leitores de ecrã. Os cartões usam
   content-visibility:auto, por isso o que está fora do ecrã quase não custa a renderizar. */
export default function LongList({ items, renderItem, pageSize = 12, className = 'grid-cards', noun = 'itens', empty }) {
  const [visible, setVisible] = useState(pageSize);
  const sentinel = useRef(null);
  useEffect(() => { setVisible(pageSize); }, [items, pageSize]);

  const more = Math.max(0, items.length - visible);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(v => v + pageSize); }, { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, [more, pageSize, visible]);

  if (!items.length) return empty || null;
  return (
    <>
      <div className={className}>{items.slice(0, visible).map(renderItem)}</div>
      <div className="load-more">
        <p role="status" aria-live="polite">A mostrar {Math.min(visible, items.length)} de {items.length} {noun}</p>
        {more > 0 && <button type="button" ref={sentinel} className="btn btn-ghost" onClick={() => setVisible(v => v + pageSize)}>Mostrar mais ({more})</button>}
      </div>
    </>
  );
}
