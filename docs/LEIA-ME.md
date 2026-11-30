# Brasa & Lenha — React + Vite

## Como usar
```bash
npm install
npm run images      # gera AVIF/WebP responsivos a partir de src-assets/
npm run dev         # desenvolvimento
npm run build       # produção (dist/ com .gz e .br, sitemap.xml, robots.txt)
npm test
```
Copia `.env.example` para `.env` e define `VITE_SITE_URL` (domínio real) e `VITE_ADMIN_PIN`.

## Rotas
Públicas (com separadores em baixo no telemóvel): `/`, `/menu` (`?area=comidas|vinhos&cat=&q=&vista=lista`), `/prato/:id`, `/espacos`, `/contactos`, `/historia`.
Ecrãs de acção, sem menus nem rodapé, um passo de cada vez: `/pedido` (Pedido → Receber → Dados), `/reservas` (Espaço → Quando → Dados), `/pedido-enviado`. `/carrinho` e `/checkout` redireccionam para `/pedido`.
Dono (`/admin`): Painel, Cardápio, Espaços, Definições. Criar/editar abre noutro ecrã, passo a passo: `/admin/cardapio/novo`, `/admin/cardapio/:id`, `/admin/espacos/novo|:id`, `/admin/definicoes/contactos|horario|entrega|dados`.

## Como funciona agora (v2)
- **Pedir**: no menu toca-se em "+" (vira − n +); a barra "Ver pedido" fica sempre visível; o pedido tem 3 passos curtos e termina no WhatsApp.
- **Reservar**: escolhe-se o espaço (salão, VIP, só vinhos, só comidas), o dia (só aparecem dias com horário), a hora e as pessoas, depois nome e telefone.
- **Admin**: lista com interruptor "disponível", botão "+ Novo item", editor em 3 ecrãs (Item → Preço e foto → Detalhes), "Guardar e adicionar outro". Definições separadas por secção.
- **Ícones**: conjunto Lucide (licença ISC, https://lucide.dev), embutido em `components/Icon.jsx`.

## Os 20 pontos
| # | Onde |
|---|------|
| 1, 11 Lazy loading | `App.jsx` (páginas e admin em chunks), `Home.jsx` (NewsletterModal), `Picture.jsx` (loading="lazy") |
| 2 Ícones SVG | `components/Icon.jsx` (Lucide) |
| 3 Mobile-first | `styles/*.css` só com `min-width` |
| 4 WebP/AVIF | `Picture.jsx` + `scripts/images.mjs` (srcset 480/800/1200) |
| 5 Skeleton | `Skeleton.jsx`, shimmer em `.media` até a imagem carregar |
| 6 Tokens | `styles/tokens.css` |
| 7 Grid/Flex | `pages.css` (`grid-cards` com auto-fill) |
| 8, 9 Micro/animações | `components.css` (só transform/opacity, `prefers-reduced-motion`) |
| 10 Debounce/throttle | `hooks/index.js` (`useDebounce`, `throttle`, `useScrolled`) |
| 12, 13 Semântica/WCAG | skip-link, foco gerido, `aria-*`, modais com foco preso, formulários com erros ligados aos campos |
| 14 Tipografia | escala `--fs-*` + classes `.t-*` |
| 15 Feedback | toasts, botões com loading, erros inline |
| 16 Core Web Vitals | fontes locais (@fontsource), preload da imagem principal, dimensões fixas, chunks separados |
| 17 Cache/compressão | `vite-plugin-compression2`, `public/_headers`, `deploy/nginx.conf.example` |
| 18 CSS reutilizável | `components.css` |
| 19 SEO | `useSeo` (título/descrição/canonical/robots por página), JSON-LD, sitemap, robots, manifest |
| 20 Erros | `ErrorBoundary`, falha de chunk offline, storage seguro, banner sem rede, 404 |

## O QUE FALTA / LIMITES (leia antes de publicar)
1. **Sem backend, o admin só afecta o navegador do dono.** Os dados ficam em `localStorage`; os clientes continuam a ver os exemplos de `src/data/defaults.js`. Para o dono publicar de verdade é preciso uma API (ver abaixo). Até lá: exportar a cópia e colar o conteúdo em `defaults.js` + novo deploy.
2. **O PIN do admin não é segurança.** Está no JavaScript público. Com backend, usar login real (sessão/JWT) no servidor.
3. **Pedidos e reservas** continuam a ser mensagens de WhatsApp (como antes). Não há histórico de pedidos no admin.
4. **Newsletter**: emails guardados só no navegador (demonstração).
5. **SEO**: a página é renderizada no navegador (SPA). Google executa JS, mas para melhor resultado usar pré-renderização/SSR (ex.: `vite-plugin-ssg` ou Next/Astro).
6. **Não editáveis no admin** (ficam em `defaults.js`): zonas e taxas de entrega, formas de pagamento, regras de agendamento, texto das páginas História/Home.
7. Pratos de vinho, preços e espaços são **exemplos**. As imagens dos pratos mantêm as do projecto original (algumas não correspondem ao prato).
8. Testes automáticos cobrem lógica e renderização das rotas (jsdom). **Não foi feito teste em browser real nem medição Lighthouse.**
9. Upload de fotos no admin vai para `localStorage` (limite ~5 MB no total).

## Ligar a um backend
Só `src/data/store.js` lê/escreve dados: substituir `read`/`writeData` por chamadas `fetch` a uma API (`GET/PUT /api/products`, `/api/spaces`, `/api/settings`, `/api/categories`) e proteger o PUT com autenticação.
