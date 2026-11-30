import { useEffect, useRef, useState } from 'react';
import { DEFAULT_WIDTHS, fallbackSrc, isExternal, srcSet } from '../lib/assets.js';

/* Itens 1, 4, 5, 16 — AVIF → WebP, srcset/sizes, lazy-loading, skeleton até carregar, dimensões fixas (sem CLS).
   priority = imagem principal (LCP): carrega já, com fetchpriority alto. */
export default function Picture({ name, alt = '', widths = DEFAULT_WIDTHS, sizes = '(min-width: 64em) 33vw, (min-width: 40em) 50vw, 100vw', width = 800, height = 600, priority = false, className = '', fit = true }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const img = useRef(null);
  useEffect(() => { setLoaded(false); setFailed(false); if (img.current?.complete && img.current.naturalWidth) setLoaded(true); }, [name]);

  const common = {
    ref: img, alt, width, height,
    decoding: priority ? 'sync' : 'async',
    loading: priority ? 'eager' : 'lazy',
    fetchpriority: priority ? 'high' : undefined,
    'data-eager': priority ? '' : undefined,
    onLoad: () => setLoaded(true),
    onError: () => { setFailed(true); setLoaded(true); }
  };

  return (
    <span className={`media ${loaded ? 'is-loaded' : ''} ${className}`} style={fit ? undefined : { aspectRatio: 'auto' }}>
      {failed ? (
        <span role="img" aria-label={alt || 'Imagem indisponível'} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--c-faint)', fontSize: 'var(--fs-sm)' }}>Imagem indisponível</span>
      ) : isExternal(name) ? (
        <img src={name} {...common} />
      ) : (
        <picture>
          <source type="image/avif" srcSet={srcSet(name, 'avif', widths)} sizes={sizes} />
          <source type="image/webp" srcSet={srcSet(name, 'webp', widths)} sizes={sizes} />
          <img src={fallbackSrc(name, widths)} {...common} />
        </picture>
      )}
    </span>
  );
}
