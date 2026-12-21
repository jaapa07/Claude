#!/usr/bin/env node
// Gera as páginas estáticas para SEO e compartilhamento, sem servidor:
//   jogo/<id>/index.html  meta própria (Open Graph, Twitter, canonical, Schema.org VideoGame),
//                         conteúdo legível sem JavaScript e redirecionamento para a página do app (../../#id)
//   sitemap.xml, robots.txt
//   sw.js                 service worker com a lista do app e versão pelo conteúdo
//   index.html            preenche os blocos <!--PRELOAD-->, <!--LDJSON--> e <!--NOSCRIPT-->
// Uso: node scripts/build-pages.mjs   (rode de novo sempre que data/*.json mudar)
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const studio = rd('data/studio.json');
const games = rd('data/games.json');
const gh = existsSync(join(root, 'data/github.json')) ? rd('data/github.json') : {};
const media = existsSync(join(root, 'data/media.json')) ? rd('data/media.json') : {};
const SITE = studio.siteUrl.replace(/\/?$/, '/');
// Link Jogar absoluto (protótipos publicados no próprio site usam caminho relativo).
const absPlay = (p) => (p && !/^https:\/\//.test(p) ? SITE + p : p);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// JSON dentro de <script>: impede que "</script>" feche a tag.
const ld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const repoUrl = (g) => `https://github.com/${g.repo.owner}/${g.repo.name}${g.repo.branch ? `/tree/${g.repo.branch}${g.repo.path ? '/' + g.repo.path : ''}` : ''}`;
const ghOf = (g) => gh.games?.[g.id] || gh[g.id] || {};

function fill(html, key, content) {
  const re = new RegExp(`<!--${key}-->[\\s\\S]*?<!--/${key}-->`);
  if (!re.test(html)) throw new Error(`Marcador ${key} não encontrado em index.html`);
  return html.replace(re, `<!--${key}-->${content}<!--/${key}-->`);
}

function gamePage(g) {
  const url = `${SITE}jogo/${g.id}/`;
  const img = `${SITE}assets/games/${g.id}/og.jpg`;
  const title = `${g.title} · ${studio.name}`;
  const desc = `${g.tagline}. ${g.description}`.slice(0, 300);
  const first = ghOf(g).firstCommit;
  const schema = {
    '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, url, image: img, description: g.description,
    genre: g.genre, gamePlatform: g.platforms, applicationCategory: 'Game', inLanguage: 'pt-BR',
    author: { '@type': 'Person', name: studio.creator, url: studio.github },
    publisher: { '@type': 'Organization', name: studio.name, url: SITE },
    ...(g.repoHidden ? {} : { codeRepository: repoUrl(g) }), ...(g.play && !g.playHidden ? { gameLocation: absPlay(g.play) } : {}),
    ...(first ? { dateCreated: first.slice(0, 10) } : {}), dateModified: g.updated, ...(g.version ? { version: g.version } : {}),
    creativeWorkStatus: g.status,
  };
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#07070c">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(studio.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="${esc(studio.xHandle || '')}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="icon" href="../../assets/brand/mark.svg" type="image/svg+xml">
<script type="application/ld+json">${ld(schema)}</script>
<script>location.replace('../../#${g.id}');</script>
<style>body{font:16px/1.6 system-ui,sans-serif;background:#07070c;color:#eee;max-width:760px;margin:40px auto;padding:0 20px}a{color:#ffc34d}img{max-width:100%;height:auto;border-radius:12px}</style>
</head>
<body>
<p><a href="../../#${g.id}">Abrir ${esc(g.title)} no ${esc(studio.name)}</a></p>
<img src="../../assets/games/${g.id}/thumb.webp" width="640" height="360" alt="${esc(media[g.id]?.banner?.cap || g.title)}">
<h1>${esc(g.title)}</h1>
<p><strong>${esc(g.tagline)}</strong></p>
<p>${esc(g.description)}</p>
<ul><li>Gênero: ${esc(g.genre)}</li><li>Status: ${esc(g.status)}</li><li>Plataformas: ${esc(g.platforms.join(', '))}</li><li>Tecnologias: ${esc(g.tech.join(', '))}</li></ul>
<p>${[g.play && !g.playHidden ? `<a href="${esc(absPlay(g.play))}">Jogar</a>` : '', g.repoHidden ? '' : `<a href="${esc(repoUrl(g))}">Código no GitHub</a>`].filter(Boolean).join(' · ')}</p>
</body>
</html>
`;
}

// páginas por jogo (recria a pasta para não sobrar jogo removido)
rmSync(join(root, 'jogo'), { recursive: true, force: true });
for (const g of games) {
  const dir = join(root, 'jogo', g.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), gamePage(g));
}

// sitemap e robots
const urls = [{ loc: SITE, lastmod: games.map((g) => g.updated).sort().at(-1) }, ...games.map((g) => ({ loc: `${SITE}jogo/${g.id}/`, lastmod: g.updated }))];
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// index.html: imagem do primeiro destaque, dados estruturados e lista sem JavaScript
const main = games.filter((g) => g.kind === 'jogo' && media[g.id]?.banner);
const first = [...main].sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'pt'))[0];
let html = readFileSync(join(root, 'index.html'), 'utf8');
const b = `assets/games/${first.id}/`;
html = fill(html, 'PRELOAD', `\n<link rel="preload" as="image" type="image/avif" imagesrcset="${b}banner-960.avif 960w, ${b}banner.avif ${media[first.id].banner.w}w" imagesizes="100vw" fetchpriority="high">\n${media[first.id].logo ? `<link rel="preload" as="image" href="${b}logo.webp" fetchpriority="high">\n` : ''}`);
html = fill(html, 'LDJSON', `\n<script type="application/ld+json">${ld({
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', name: studio.name, url: SITE, logo: `${SITE}assets/brand/icon-512.png`, founder: { '@type': 'Person', name: studio.creator }, sameAs: [studio.github, studio.x].filter(Boolean) },
    ...(studio.ebook?.title ? [{ '@type': 'Book', name: studio.ebook.title, bookFormat: 'https://schema.org/EBookFormat', inLanguage: 'pt-BR', description: studio.ebook.description, author: { '@type': 'Person', name: studio.creator }, url: /^https:\/\/([a-z0-9-]+\.)*(hotmart\.com|hotm\.art|hotm\.io)\//.test(studio.ebook.url || '') ? studio.ebook.url : `${SITE}#ebook` }] : []),
    { '@type': 'ItemList', name: 'Jogos do estúdio', itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: `${SITE}jogo/${g.id}/` })) },
  ],
})}</script>\n`);
html = fill(html, 'NOSCRIPT', `<ul>${games.map((g) => `<li><a href="jogo/${g.id}/">${esc(g.title)}</a>: ${esc(g.tagline)}</li>`).join('')}</ul>`);
writeFileSync(join(root, 'index.html'), html);

console.log(`${games.length} páginas em jogo/, sitemap.xml (${urls.length} URLs), robots.txt e index.html atualizados. Destaque inicial: ${first.title}.`);

// service worker: a versão muda quando qualquer arquivo do app muda
const shell = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'css/tokens.css', 'css/app.css',
  ...readdirSync(join(root, 'js')).sort().map((f) => 'js/' + f),
  ...['studio', 'games', 'github', 'media', 'devlog', 'en'].map((f) => `data/${f}.json`),
  'assets/fonts/unbounded-latin.woff2', 'assets/fonts/inter-latin.woff2', 'assets/brand/mark.svg', 'assets/brand/icon-192.png'];
const hash = createHash('sha1'); for (const f of shell.slice(1)) hash.update(readFileSync(join(root, f)));
const VERSION = hash.digest('hex').slice(0, 10);
writeFileSync(join(root, 'sw.js'), `// Service worker do HAJIME GAME STUDIO. Gerado por scripts/build-pages.mjs; não edite à mão.
// Guarda o catálogo para uso offline. Os jogos ficam em outros sites e NÃO funcionam offline.
const VERSION = '${VERSION}';
const SHELL = 'hgs-shell-' + VERSION;
const IMAGES = 'hgs-img-v1';
const PRECACHE = ${JSON.stringify(shell)};
const MAX_IMAGES = 220;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('hgs-shell-') && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name); const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // jogos, GitHub e outros sites passam direto

  // Navegação: rede primeiro; sem rede, a cópia guardada; senão, a página offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(async () => {
      const hit = await caches.match(req, { ignoreSearch: true }); if (hit) return hit;
      const home = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'); // a casca do app só para o endereço do site
      return (home && (await caches.match('index.html'))) || caches.match('offline.html');
    }));
    return;
  }
  // Dados: rede primeiro, para jogo novo ou mudado aparecer na hora. A cópia guardada só entra
  // sem rede ou se a rede demorar mais de 6 segundos.
  if (url.pathname.includes('/data/')) {
    e.respondWith(caches.open(SHELL).then(async (c) => {
      const net = fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; });
      const late = new Promise((ok) => setTimeout(ok, 6000));
      try {
        const r = await Promise.race([net, late.then(() => c.match(req)).then((hit) => hit || net)]);
        return r.ok ? r : (await c.match(req)) || r;
      } catch { return (await c.match(req)) || Response.error(); }
    }));
    return;
  }
  // Imagens dos jogos: cache primeiro, com limite de quantidade.
  if (url.pathname.includes('/assets/games/')) {
    e.respondWith(caches.open(IMAGES).then(async (c) => {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok) { c.put(req, r.clone()); trim(IMAGES, MAX_IMAGES); } return r;
    }));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
`);
console.log(`sw.js versão ${VERSION} (${shell.length} arquivos guardados).`);
