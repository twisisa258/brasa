// Item 4: gera AVIF + WebP responsivos a partir de src-assets/ para public/assets/
// OPCIONAL: se já existirem imagens em public/assets (ou o sharp não funcionar, ex.: Termux), não faz nada.
import { readdir, mkdir } from 'node:fs/promises';
import { extname, basename, join } from 'node:path';

const SRC = 'src-assets';
const OUT = 'public/assets';
await mkdir(OUT, { recursive: true });

if ((await readdir(OUT)).some(f => f.endsWith('.avif'))) { console.log('✔ Imagens já existem em public/assets — nada a fazer.'); process.exit(0); }

let sharp;
try { sharp = (await import('sharp')).default; await sharp({ create: { width: 1, height: 1, channels: 3, background: '#000' } }).png().toBuffer(); }
catch { console.error('⚠ O módulo "sharp" não funciona neste sistema. Usa o script corrigir-brasa.sh (traz as imagens já geradas).'); process.exit(0); }

const WIDTHS = { hero: [640, 1024, 1536] };
const DEFAULT_WIDTHS = [480, 800, 1200];
const files = (await readdir(SRC)).filter(f => /\.(webp|png|jpe?g)$/i.test(f));
for (const file of files) {
  const name = basename(file, extname(file)).replace(/^hero-restaurante$/, 'hero');
  const img = sharp(join(SRC, file));
  const { width } = await img.metadata();
  const widths = (WIDTHS[name] || DEFAULT_WIDTHS).filter(w => w <= width);
  if (!widths.length) widths.push(width);
  for (const w of widths) {
    const base = img.clone().resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 50, effort: 4 }).toFile(join(OUT, `${name}-${w}.avif`));
    await base.clone().webp({ quality: 74 }).toFile(join(OUT, `${name}-${w}.webp`));
  }
  console.log(`✔ ${name}: ${widths.join(', ')}px`);
}
