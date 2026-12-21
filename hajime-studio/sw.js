// Service worker do HAJIME GAME STUDIO. Gerado por scripts/build-pages.mjs; não edite à mão.
// Guarda o catálogo para uso offline. Os jogos ficam em outros sites e NÃO funcionam offline.
const VERSION = 'e63b58587d';
const SHELL = 'hgs-shell-' + VERSION;
const IMAGES = 'hgs-img-v1';
const PRECACHE = ["./","index.html","offline.html","manifest.webmanifest","css/tokens.css","css/app.css","js/app.js","js/data.js","js/editor.js","js/i18n.js","js/md.js","js/state.js","js/ui.js","js/util.js","js/views.js","data/studio.json","data/games.json","data/github.json","data/media.json","data/devlog.json","data/en.json","assets/fonts/unbounded-latin.woff2","assets/fonts/inter-latin.woff2","assets/brand/mark.svg","assets/brand/icon-192.png"];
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
