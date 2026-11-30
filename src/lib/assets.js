/* Item 4: gera srcset AVIF/WebP a partir do nome base de uma imagem em /assets */
export const isExternal = src => /^(data:|https?:|blob:)/.test(src || '');
export const DEFAULT_WIDTHS = [480, 800, 1200];
export const srcSet = (name, ext, widths = DEFAULT_WIDTHS) => widths.map(w => `/assets/${name}-${w}.${ext} ${w}w`).join(', ');
export const fallbackSrc = (name, widths = DEFAULT_WIDTHS) => `/assets/${name}-${widths[Math.min(1, widths.length - 1)]}.webp`;
export const IMAGE_CHOICES = [
  ['steak-wide', 'Carne grelhada'], ['burger', 'Hambúrguer'], ['grill', 'Grelhados'], ['pasta', 'Prato quente'],
  ['ingredients', 'Ingredientes frescos'], ['interior', 'Interior do restaurante'], ['guests', 'Mesa com convidados'], ['chef', 'Chef']
];
