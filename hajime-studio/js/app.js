// Inicialização, rotas, busca global, vitrine, tema e ações globais.
import { esc, icon, norm, toast, $, $$, reduceMotion, store, stem } from './util.js';
import { DB, load, pic, GENRES } from './data.js';
import { lib, onChange } from './state.js';
import * as V from './views.js';
import { editor } from './editor.js';
import { L, EN, setLang, tPlatform } from './i18n.js';

const ROUTES = {
  inicio: V.home, jogos: () => V.catalog('jogos'), jogar: () => V.catalog('jogar'), 'em-desenvolvimento': () => V.catalog('em-desenvolvimento'),
  prototipos: () => V.catalog('prototipos'), prontos: () => V.catalog('prontos'), celular: () => V.catalog('celular'), favoritos: () => V.catalog('favoritos'),
  desenvolvimento: V.dev, devlog: V.devlog, atualizacoes: V.devlog, sobre: V.about, biblioteca: V.library, comparar: V.compare, ebook: V.ebook, editar: editor, 'como-jogar-no-celular': V.mobileHowTo,
};
const NAV_OF = (r) => (DB.byId[r] ? 'jogos' : r.startsWith('genero-') || r.startsWith('colecao-') ? 'jogos' : r === 'atualizacoes' ? 'devlog' : r);
const TITLES = EN
  ? { inicio: '', jogos: 'All games', jogar: 'Play now', prontos: 'Ready to play', 'em-desenvolvimento': 'In development', prototipos: 'Prototypes', desenvolvimento: 'How the games are made', devlog: 'Development diary', sobre: 'About the studio', biblioteca: 'My library', comparar: 'Compare games', favoritos: 'Favorites', celular: 'Mobile games' }
  : { inicio: '', jogos: 'Todos os jogos', jogar: 'Jogar agora', prontos: 'Prontos para jogar', 'em-desenvolvimento': 'Em desenvolvimento', prototipos: 'Protótipos', desenvolvimento: 'Como os jogos são feitos', devlog: 'Diário de desenvolvimento', sobre: 'Sobre o estúdio', biblioteca: 'Minha biblioteca', comparar: 'Comparar jogos', favoritos: 'Favoritos', celular: 'Jogos para celular' };

let lastRoute = null;
let firstRoute = true;
function route() {
  // Filtros na URL (?genre=...) só valem para a página aberta pelo link; ao navegar, saem.
  if (!firstRoute && location.search) try { history.replaceState(null, '', location.pathname + location.hash); } catch {}
  firstRoute = false;
  let r; try { r = decodeURIComponent(location.hash.slice(1)) || 'inicio'; } catch { r = 'inicio'; }
  if (!/^[a-z0-9-]{1,60}$/.test(r)) r = 'inicio';
  const view = DB.byId[r] ? V.game(r) : ROUTES[r] ? ROUTES[r]() : r.startsWith('genero-') || r.startsWith('colecao-') ? V.catalog(r) : V.notFound();
  const app = $('#app');
  app.innerHTML = view.html;
  view.mount?.(app);
  // título, descrição e imagem de compartilhamento
  const name = DB.studio.name || 'HAJIME GAME STUDIO';
  document.title = view.title || (TITLES[r] ? `${TITLES[r]} · ${name}` : `${name} · ${L('Jogos independentes', 'Indie games')}`);
  setMeta('description', view.desc || DB.studio.tagline);
  setMeta('og:title', document.title, true); setMeta('og:description', view.desc || DB.studio.tagline, true);
  if (view.img) setMeta('og:image', new URL(view.img, location.href).href, true);
  // navegação ativa
  const nav = NAV_OF(r);
  $$('[data-nav]').forEach((a) => (a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $$('.dd').forEach((d) => { d.classList.toggle('cur', d.dataset.group.split(' ').includes(nav)); d.open = false; });
  closeDrawer();
  if (lastRoute !== null) {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    const h = app.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  lastRoute = r;
  reveal(app);
}
function setMeta(name, content, og) {
  let m = document.head.querySelector(og ? `meta[property="${name}"]` : `meta[name="${name}"]`);
  if (!m) { m = document.createElement('meta'); m.setAttribute(og ? 'property' : 'name', name); document.head.append(m); }
  m.setAttribute('content', content || '');
}

let io = null;
function reveal(root) {
  const els = root.querySelectorAll('.reveal');
  if (reduceMotion() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  io?.disconnect();
  io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

// ---------- tema e preferências ----------
function applyPrefs() {
  const p = lib.prefs(); const root = document.documentElement;
  // 'auto' respeita o tema do sistema (ou o que o site anfitrião definir); só mexe no atributo se foi o visitante quem escolheu
  if (p.theme === 'claro') { root.dataset.theme = 'light'; root.dataset.themeBy = 'user'; }
  else if (p.theme === 'escuro') { root.dataset.theme = 'dark'; root.dataset.themeBy = 'user'; }
  else if (root.dataset.themeBy === 'user') { delete root.dataset.theme; delete root.dataset.themeBy; }
  // "Automático" segue o sistema apenas se a pessoa escolher; o padrão do estúdio é o escuro.
  document.body.classList.toggle('compact', p.density === 'compacto');
  document.body.classList.toggle('reduce', p.motion === 'reduzido');
  const dark = root.dataset.theme !== 'light';
  const tb = $('#themebtn'); if (tb) { tb.innerHTML = icon(dark ? 'sun' : 'moon'); tb.setAttribute('aria-label', dark ? L('Usar tema claro', 'Use light theme') : L('Usar tema escuro', 'Use dark theme')); }
}

// ---------- busca global (Ctrl+K) ----------
let sel = 0, hits = [];
function openSearch(q = '') {
  const d = $('#search'); if (!d.open) d.showModal();
  const inp = $('#sq'); inp.value = q; drawSearch(); inp.focus();
}
function score(g, q) {
  const words = norm(q).split(/\s+/).filter(Boolean).map(stem); if (!words.length) return 0;
  let s = 0; const t = norm(g.title);
  for (const w of words) { if (!g.haystack.includes(w)) return 0; if (t.startsWith(w)) s += 6; else if (t.includes(w)) s += 4; if (norm(g.genre).includes(w)) s += 2; if (g.tech.some((x) => norm(x).includes(w))) s += 2; s += 1; }
  return s;
}
function hl(text, q) {
  const words = norm(q).split(/\s+/).filter((w) => w.length > 1).map(stem); let out = esc(text);
  if (!words.length) return out;
  const n = norm(text); const marks = [];
  words.forEach((w) => { let i = n.indexOf(w); if (i >= 0) marks.push([i, i + w.length]); });
  if (!marks.length) return out;
  marks.sort((a, b) => a[0] - b[0]); let res = '', p = 0;
  marks.forEach(([a, b]) => { if (a < p) return; res += esc(text.slice(p, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>'; p = b; });
  return res + esc(text.slice(p));
}
function drawSearch() {
  const q = $('#sq').value.trim(); const box = $('#sres');
  if (!q) {
    hits = [];
    const hist = lib.searches();
    const sug = EN ? ['RPG', 'pixel art', 'three.js', 'Godot', 'mobile', 'tennis', 'soccer', 'creatures'] : ['RPG', 'pixel art', 'three.js', 'Godot', 'celular', 'tênis', 'futebol', 'criaturas'];
    box.innerHTML = `${hist.length ? `<div class="grp">${L('Buscas recentes', 'Recent searches')}</div><div class="sug">${hist.map((h) => `<button class="fchip" type="button" data-sq="${esc(h)}">${icon('clock')}${esc(h)}</button>`).join('')}<button class="fchip" type="button" data-sqclear>${icon('x')}${L('Limpar', 'Clear')}</button></div>` : ''}
      <div class="grp">${L('Sugestões', 'Suggestions')}</div><div class="sug">${sug.map((s) => `<button class="fchip" type="button" data-sq="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="grp">${L('Gêneros', 'Genres')}</div><div class="sug">${Object.entries(GENRES).filter(([k]) => DB.games.some((g) => g.genre === k)).map(([k, v]) => `<a class="fchip" href="#genero-${v.key}" data-close>${esc(EN ? v.label : k)}</a>`).join('')}</div>`;
    return;
  }
  hits = DB.games.map((g) => ({ g, s: score(g, q) })).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.g);
  sel = 0;
  box.innerHTML = hits.length ? `<div class="grp">${hits.length} ${hits.length === 1 ? L('jogo', 'game') : L('jogos', 'games')}</div><div role="listbox" id="slist" aria-label="${L('Resultados', 'Results')}">${hits.map((g, i) => `<a class="it" role="option" id="sopt${i}" href="#${esc(g.id)}" aria-selected="${i === 0}" data-close data-sqsave>${pic(g, 'thumb', { alt: '' })}<span><b>${hl(g.title, q)}</b><small>${esc(g.genreLabel)} · ${hl(g.tech.join(', '), q)} · ${esc(g.platforms.map(tPlatform).join(', '))}</small></span></a>`).join('')}</div>`
    : `<div class="empty" style="margin:8px"><h3>${L('Nada encontrado para', 'Nothing found for')} "${esc(q)}"</h3><p>${L('Busque por nome, gênero (RPG, corrida), tecnologia (three.js, Godot) ou plataforma (celular).', 'Search by name, genre (RPG, racing), technology (three.js, Godot) or platform (mobile).')}</p></div>`;
  $('#sq').setAttribute('aria-activedescendant', hits.length ? 'sopt0' : '');
}
function moveSel(n) {
  if (!hits.length) return; sel = (sel + n + hits.length) % hits.length;
  $$('#slist .it').forEach((a, i) => a.setAttribute('aria-selected', i === sel));
  $('#sopt' + sel)?.scrollIntoView({ block: 'nearest' }); $('#sq').setAttribute('aria-activedescendant', 'sopt' + sel);
}

// ---------- vitrine cinematográfica ----------
let showT = null, showI = 0;
function showcase() {
  const list = DB.games.filter((g) => g.media.banner); const d = $('#show');
  const draw = () => {
    const g = list[showI];
    d.innerHTML = `<div class="stage"><div class="frame">${pic(g, 'banner', { alt: '', eager: true })}</div>
      <div class="meta"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><span class="chip">${esc(g.genreLabel)}</span><span class="chip">${esc(g.statusLabel)}</span></div><h2>${esc(g.title)}</h2><p>${esc(g.tagline)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="#${esc(g.id)}" data-close>${icon('info')}${L('Conhecer o jogo', 'About the game')}</a>${g.play ? `<a class="btn primary" href="${esc(g.play)}" target="_blank" rel="noopener">${icon('play', 'fill')}${L('Jogar', 'Play')}</a>` : ''}</div></div></div>
      <button class="ibtn x" type="button" data-close aria-label="${L('Sair da vitrine', 'Leave showcase')}">${icon('x')}</button>
      <button class="ibtn pv" type="button" data-shm="-1" aria-label="${L('Anterior', 'Previous')}">${icon('chev-l')}</button>
      <button class="ibtn nx" type="button" data-shm="1" aria-label="${L('Próximo', 'Next')}">${icon('chev-r')}</button>`;
  };
  d._move = (n) => { showI = (showI + n + list.length) % list.length; draw(); };
  showI = Math.floor(Math.random() * list.length); draw(); d.showModal();
  d.requestFullscreen?.().catch(() => {});
  clearInterval(showT); if (!reduceMotion()) showT = setInterval(() => d.open && d._move(1), 8000);
}

// ---------- compartilhar ----------
async function share(id) {
  const g = DB.byId[id]; if (!g) return;
  const site = DB.studio.siteUrl || location.href.split('#')[0];
  const url = /github\.io$/.test(location.hostname) ? new URL(`jogo/${g.id}/`, site).href : `${location.href.split('#')[0]}#${g.id}`;
  const text = `${g.title}: ${g.tagline}`;
  if (navigator.share) { try { await navigator.share({ title: g.title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const d = $('#sharedlg');
  d.innerHTML = `<div class="sbox" style="padding:20px"><h2 style="font-size:20px;margin-bottom:12px">Compartilhar ${esc(g.title)}</h2>
    <div class="frow"><input class="input" id="shareurl" value="${esc(url)}" readonly style="flex:1" aria-label="Link do jogo"><button class="btn" type="button" data-copy>${icon('copy')}Copiar</button></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}" target="_blank" rel="noopener">${icon('xlogo')}Postar no X</a><button class="btn ghost" type="button" data-close>Fechar</button></div></div>`;
  d.showModal(); $('#shareurl').select();
}

// ---------- menu móvel ----------
function openDrawer() { $('#drawer').classList.add('open'); $('#drawer nav a')?.focus(); $('#menubtn').setAttribute('aria-expanded', 'true'); }
function closeDrawer() { $('#drawer')?.classList.remove('open'); $('#menubtn')?.setAttribute('aria-expanded', 'false'); }

// ---------- cena 3D na página do jogo ----------
// Só carrega a cena (three.js) quando a pessoa pede. O iframe roda isolado (sandbox).
function playScene(full) {
  const box = $('.scene'); if (!box) return;
  let f = box.querySelector('iframe');
  if (!f) {
    f = document.createElement('iframe');
    f.src = box.dataset.scene; f.title = `Cena 3D: ${box.dataset.title}`;
    f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock');
    f.setAttribute('allow', 'fullscreen; autoplay');
    f.allowFullscreen = true;
    box.replaceChildren(f);
    f.focus();
  }
  if (full) f.requestFullscreen?.().catch(() => toast(L('O navegador não deixou abrir em tela cheia', 'The browser did not allow full screen')));
}

// ---------- eventos globais ----------
function bind() {
  // menus do topo: um aberto por vez; fecham ao clicar fora
  $$('.dd').forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('.dd[open]').forEach((o) => o !== d && (o.open = false)); }));
  document.addEventListener('click', (e) => {
    const t = e.target;
    const inDd = t.closest('.dd'); $$('.dd[open]').forEach((o) => o !== inDd && (o.open = false));
    if (t.closest('.ddm a')) t.closest('.dd').open = false;
    if (t.closest('[data-scene-play]') || t.closest('[data-scene-full]')) { playScene(!!t.closest('[data-scene-full]')); return; }
    const fav = t.closest('[data-fav]');
    if (fav) { e.preventDefault(); const on = lib.toggleFav(fav.dataset.fav); $$(`[data-fav="${fav.dataset.fav}"]`).forEach((b) => { b.setAttribute('aria-pressed', on); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }); toast(on ? 'Adicionado aos favoritos' : 'Removido dos favoritos'); return; }
    const tst = t.closest('[data-test]');
    if (tst) { const on = lib.toggleTest(tst.dataset.test); tst.setAttribute('aria-pressed', on); toast(on ? L('Adicionado à lista para testar', 'Added to your test list') : L('Removido da lista para testar', 'Removed from your test list')); return; }
    const op = t.closest('[data-open]'); if (op) lib.markOpened(op.dataset.id, op.dataset.open);
    const sh = t.closest('[data-share]'); if (sh) return share(sh.dataset.share);
    if (t.closest('[data-copy]')) { const v = $('#shareurl').value; navigator.clipboard?.writeText(v).then(() => toast(L('Link copiado', 'Link copied')), () => toast(L('Selecione e copie o link', 'Select and copy the link'))); return; }
    if (t.closest('[data-random]')) { const pool = DB.games; location.hash = pool[Math.floor(Math.random() * pool.length)].id; return; }
    if (t.closest('[data-showcase]')) return showcase();
    if (t.closest('[data-search]')) return openSearch();
    const rl = t.closest('[data-rail]'); if (rl) { const tr = rl.parentElement.querySelector('.track'); tr.scrollBy({ left: +rl.dataset.rail * tr.clientWidth * .85, behavior: reduceMotion() ? 'auto' : 'smooth' }); return; }
    const sq = t.closest('[data-sq]'); if (sq) { $('#sq').value = sq.dataset.sq; drawSearch(); $('#sq').focus(); return; }
    if (t.closest('[data-sqclear]')) { lib.clearSearches(); drawSearch(); return; }
    if (t.closest('[data-sqsave]')) lib.addSearch($('#sq').value);
    const q = t.closest('[data-q]'); if (q) return openSearch(q.dataset.q);
    if (t.closest('[data-clearq]')) { lib.clearSearches(); route(); return; }
    if (t.closest('[data-wipe]')) { lib.clearAll(); applyPrefs(); toast(L('Dados locais apagados', 'Local data cleared')); route(); return; }
    const sm = t.closest('[data-shm]'); if (sm) return $('#show')._move(+sm.dataset.shm);
    const lm = t.closest('[data-lbm]'); if (lm) return V.lbMove(+lm.dataset.lbm);
    if (t.closest('[data-lbx]')) return $('#lb').close();
    if (t.closest('[data-close]')) { t.closest('dialog')?.close(); }
    if (t.closest('[data-lang-switch]')) { setLang(EN ? 'pt' : 'en'); return; }
    if (t.closest('#themebtn')) { const dark = document.documentElement.dataset.theme !== 'light'; lib.setPref('theme', dark ? 'claro' : 'escuro'); return; }
    if (t.closest('#menubtn')) return openDrawer();
    if (t.closest('#drawer .scrim')) return closeDrawer();
    if (t.tagName === 'DIALOG') t.close();
  });
  document.addEventListener('change', (e) => { const p = e.target.closest('[data-pref]'); if (p) { lib.setPref(p.dataset.pref, p.value); toast(L('Preferência salva', 'Preference saved')); } });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); openSearch(); return; }
    if ($('#search').open) {
      if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
      if (e.key === 'Enter' && hits[sel] && document.activeElement === $('#sq')) { e.preventDefault(); lib.addSearch($('#sq').value); $('#search').close(); location.hash = hits[sel].id; }
    }
    if ($('#lb').open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) V.lbMove(e.key === 'ArrowRight' ? 1 : -1);
    if ($('#show').open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) $('#show')._move(e.key === 'ArrowRight' ? 1 : -1);
    if (e.key === 'Escape') { const d = $('.dd[open]'); if (d) { d.open = false; d.querySelector('summary').focus(); } closeDrawer(); }
  });
  $('#sq').addEventListener('input', drawSearch);
  $('#show').addEventListener('close', () => { clearInterval(showT); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); });
  window.addEventListener('hashchange', () => { $$('dialog[open]').forEach((d) => d.close()); route(); });
  onChange((what) => { if (what === 'prefs' || what === 'all') applyPrefs(); });
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyPrefs);
}

// Textos fixos do index.html: cada elemento traz a versão em inglês em data-en (texto), data-en-aria e data-en-ph.
function applyLang() {
  const sw = $$('[data-lang-switch]');
  if (!EN) return;
  document.documentElement.lang = 'en';
  $$('[data-en]').forEach((el) => {
    const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    const tn = nodes[nodes.length - 1];
    if (tn) tn.textContent = el.dataset.en; else el.append(el.dataset.en);
  });
  $$('[data-en-aria]').forEach((el) => el.setAttribute('aria-label', el.dataset.enAria));
  $$('[data-en-ph]').forEach((el) => el.setAttribute('placeholder', el.dataset.enPh));
  // O botão passa a oferecer o português.
  sw.forEach((b) => {
    b.setAttribute('lang', 'pt-BR');
    if (b.id === 'langbtn') { b.textContent = 'PT'; b.setAttribute('aria-label', 'Mudar para português'); b.title = 'Mudar para português'; }
    else { const s = b.querySelector('span'); if (s) s.textContent = 'Versão em português'; }
  });
}

async function start() {
  applyLang();
  applyPrefs();
  try { await load(); } catch (e) { console.error(e); }
  if (!DB.games.length) { $('#app').innerHTML = `<div class="wrap"><div class="empty" style="margin-top:40px"><h3>${L('Não foi possível carregar o catálogo', 'Could not load the catalog')}</h3><p>${L('Verifique a conexão e recarregue a página.', 'Check your connection and reload the page.')}</p></div></div>`; return; }
  bind(); route();
  // PWA: só fora de iframes e em https (GitHub Pages). Não registra em visualizadores embutidos.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window.self) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
start();
