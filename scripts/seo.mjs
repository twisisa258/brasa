// Item 19: robots.txt + sitemap.xml com o domínio real (VITE_SITE_URL)
import { writeFile } from 'node:fs/promises';
const site = (process.env.VITE_SITE_URL || 'https://exemplo.co.mz').replace(/\/$/, '');
if (site.includes('exemplo.co.mz')) console.warn('⚠ VITE_SITE_URL não definido: sitemap/robots usam um domínio de exemplo.');
const pages = ['/', '/menu', '/espacos', '/reservas', '/historia', '/contactos'];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
const robots = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /carrinho\nDisallow: /checkout\nDisallow: /pedido-enviado\n\nSitemap: ${site}/sitemap.xml\n`;
await writeFile('dist/sitemap.xml', xml);
await writeFile('dist/robots.txt', robots);
console.log('✔ sitemap.xml e robots.txt');
