// Telas do site. Cada função devolve HTML (com dados escapados) e, quando precisa, um "mount" para ligar eventos.
import { esc, icon, fdate, fdateLong, norm, plural, today, daysBetween, pdate, store, stem } from './util.js';
import { DB, GENRES, COLLECTIONS, pic, shotSrc, KIND_LABEL, liveRepo } from './data.js';
import { lib } from './state.js';
import { card, rail, tile, spot, genreChip, statusChip, liveChip, missingLine, statusLegend, favBtn, playBtn, ghBtn, miniRow, commitsLabel } from './ui.js';
import { md } from './md.js';

const main = () => DB.games.filter((g) => g.kind === 'jogo');
const protos = () => DB.games.filter((g) => g.kind === 'prototipo');
const byUpdated = (a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'pt');
const allCommits = () => DB.games.reduce((n, g) => n + g.gh.commitCount, 0);

// =============== INÍCIO ===============
export function home() {
  const feat = [...main()].filter((g) => g.media.banner).sort(byUpdated).slice(0, 6);
  const slides = feat.map((g, i) => `
    <div class="slide ${i === 0 ? 'on' : ''}" role="group" aria-roledescription="destaque" aria-label="${i + 1} de ${feat.length}: ${esc(g.title)}" data-accent="${esc(g.theme.accent || '#ff5a3c')}" ${i ? 'aria-hidden="true"' : ''}>
      ${pic(g, 'banner', { alt: '', eager: i === 0 })}
      <div class="info"><div class="wrap"><div>
        <div class="kicker">${genreChip(g)}${statusChip(g)}${g.platforms.map((p) => `<span class="chip">${esc(p)}</span>`).join('')}</div>
        ${g.media.logo ? `${pic(g, 'logo', { cls: 'logoimg', alt: g.title, eager: i === 0 })}<h2 class="sr">${esc(g.title)}</h2>` : `<h2>${esc(g.title)}</h2>`}
        <p>${esc(g.tagline)}. ${esc(g.mood)}.</p>
        <div class="acts">${playBtn(g)}<a class="btn" href="#${esc(g.id)}" ${i ? 'tabindex="-1"' : ''}>${icon('info')}Conhecer o jogo</a></div>
      </div></div></div>
      <span class="cred">${esc(KIND_LABEL[g.media.banner.kind] || '')}: ${esc(g.media.banner.cap)}</span>
    </div>`).join('');
  const hero = `<section class="hero" id="hero" aria-label="Jogos em destaque" style="--hero-accent:${esc(feat[0]?.theme.accent || '#ff5a3c')}">
    ${slides}<div class="glow"></div>
    <div class="ctl"><div class="dots" role="tablist" aria-label="Escolher destaque">${feat.map((g, i) => `<button type="button" role="tab" data-slide="${i}" aria-current="${i === 0}" aria-label="${esc(g.title)}"></button>`).join('')}</div>
      <button class="ibtn" type="button" data-hero="-1" aria-label="Destaque anterior">${icon('chev-l')}</button>
      <button class="ibtn" type="button" data-hero="pause" aria-label="Pausar rotação automática">${icon('pause')}</button>
      <button class="ibtn" type="button" data-hero="1" aria-label="Próximo destaque">${icon('chev-r')}</button></div></section>`;

  const playable = DB.games.filter((g) => g.play).sort(byUpdated);
  const recent = [...DB.games].sort(byUpdated).slice(0, 10);
  const g = (name) => main().filter((x) => x.genre === name).sort(byUpdated);
  const rpg = [...g('RPG'), ...g('Plataforma'), ...g('Party')];
  const mobile = main().filter((x) => x.platforms.includes('Celular')).sort(byUpdated);
  const estr = g('Estratégia')[0];
  const cols = Object.entries(COLLECTIONS).map(([k, c]) => {
    const list = DB.games.filter((x) => x.collections.includes(k));
    return list.length ? `<a class="tile" href="#colecao-${k}">${pic(list[0], 'banner', { sizes: '(max-width:700px) 100vw, 420px' })}<div class="cap"><b>${esc(c.title)}</b><small>${plural(list.length, 'jogo', 'jogos')} · ${esc(c.text)}</small></div></a>` : '';
  }).join('');
  const posts = timeline().slice(0, 4);
  const studio = DB.studio;
  return { html: `<div class="view"><h1 class="sr">${esc(studio.name || 'HAJIME GAME STUDIO')}: jogos independentes</h1>${hero}
    ${ebookBand()}
    ${rail('Jogue agora, de graça', 'Versões para jogar no navegador. Abrem em nova aba.', playable.map((x) => card(x)), { more: '#jogar', moreLabel: 'Todos os jogáveis' })}
    ${rail('Atualizados recentemente', 'Pela data da última alteração registrada no catálogo.', recent.map((x) => card(x)), { more: '#jogos', moreLabel: 'Ver catálogo' })}
    <section class="sec band reveal"><div class="wrap">
      <div class="sec-h"><div><h2>Descubra um jogo</h2><p>Sorteie um jogo do catálogo ou abra a vitrine em tela cheia.</p></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" type="button" data-random>${icon('shuffle')}Descubra um jogo aleatório</button><button class="btn" type="button" data-showcase>${icon('film')}Modo vitrine</button><a class="btn" href="#comparar">${icon('compare')}Comparar jogos</a></div>
    </div></section>
    ${rail('RPG e aventura', 'Mundos para explorar, criaturas e histórias.', rpg.map((x) => card(x)), { more: '#genero-rpg', moreLabel: 'Ver RPGs' })}
    ${rail('Ação', 'Combate, reflexo e táticas.', g('Ação').map((x) => tile(x)), { wide: true, more: '#genero-acao', moreLabel: 'Ver ação' })}
    ${rail('Esportes', 'Tênis, tênis de mesa e futebol de praia.', g('Esporte').map((x) => card(x)), { more: '#genero-esporte', moreLabel: 'Ver esportes' })}
    ${rail('Corrida', 'Karts e pranchas na neve.', g('Corrida').map((x) => tile(x)), { wide: true })}
    ${estr ? `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>Estratégia</h2><p>Decisões no lugar dos reflexos.</p></div></div>${spot(estr)}</div></section>` : ''}
    ${rail('Jogos para celular', 'Têm controles de toque segundo a documentação de cada jogo.', mobile.map((x) => card(x)), { more: '#como-jogar-no-celular', moreLabel: 'Como jogar no celular' })}
    <section class="sec reveal"><div class="wrap"><div class="sec-h"><div><h2>Coleções</h2><p>Agrupadas pelo que os jogos têm em comum.</p></div></div><div class="tiles">${cols}</div></div></section>
    <section class="sec band reveal"><div class="wrap"><div class="sec-h"><div><h2>Experiências e protótipos</h2><p>Testes técnicos que ficaram nas branches do repositório.</p></div><a class="more" href="#prototipos">Ver protótipos${icon('chev-r')}</a></div><div class="tiles">${protos().map((x) => tile(x, x.tagline)).join('')}</div></div></section>
    <section class="sec reveal"><div class="wrap"><div class="sec-h"><div><h2>Diário de desenvolvimento</h2><p>O que mudou nos jogos, tirado do histórico real dos repositórios.</p></div><a class="more" href="#devlog">Abrir o devlog${icon('chev-r')}</a></div>
      <div class="feed">${posts.map(postHtml).join('')}</div></div></section>
    <section class="sec band reveal"><div class="wrap about-h">
      <div><h2 style="font-size:var(--t-2xl)">Conheça o criador</h2><p style="color:var(--ink-2);margin-top:12px;max-width:60ch">${esc(studio.creator || '')} cria jogos independentes e projetos digitais. São ${main().length} jogos e ${protos().length} protótipos, com ${allCommits().toLocaleString('pt-BR')} commits registrados, todos com código aberto no GitHub.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn" href="#sobre">${icon('info')}Sobre o estúdio</a><a class="btn" href="#desenvolvimento">${icon('code')}Como os jogos são feitos</a></div></div>
      <div class="mosaic" aria-hidden="true">${main().slice(0, 6).map((x) => pic(x, 'cover', { sizes: '160px' })).join('')}</div>
    </div></section></div>`, mount: mountHero };
}

let heroTimer = null;
function mountHero(root) {
  const hero = root.querySelector('#hero'); if (!hero) return;
  const slides = [...hero.querySelectorAll('.slide')]; const dots = [...hero.querySelectorAll('[data-slide]')];
  const pauseBtn = hero.querySelector('[data-hero=pause]');
  let i = 0; let paused = !lib.prefs().autoplay || document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.toggleAttribute('aria-hidden', k !== i); s.querySelectorAll('a,button').forEach((a) => k === i ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')); });
    dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    hero.style.setProperty('--hero-accent', slides[i].dataset.accent);
  };
  const setPaused = (p) => { paused = p; pauseBtn.innerHTML = icon(p ? 'play' : 'pause', p ? 'fill' : ''); pauseBtn.setAttribute('aria-label', p ? 'Retomar rotação automática' : 'Pausar rotação automática'); };
  setPaused(paused);
  clearInterval(heroTimer);
  heroTimer = setInterval(() => { if (!paused && !hover && document.visibilityState === 'visible' && document.body.contains(hero)) go(i + 1); else if (!document.body.contains(hero)) clearInterval(heroTimer); }, 7000);
  let hover = false;
  hero.addEventListener('mouseenter', () => (hover = true)); hero.addEventListener('mouseleave', () => (hover = false));
  hero.addEventListener('focusin', () => (hover = true)); hero.addEventListener('focusout', () => (hover = false));
  hero.addEventListener('click', (e) => {
    const d = e.target.closest('[data-slide]'); if (d) return go(+d.dataset.slide);
    const h = e.target.closest('[data-hero]'); if (!h) return;
    if (h.dataset.hero === 'pause') { setPaused(!paused); lib.setPref('autoplay', !paused); } else go(i + +h.dataset.hero);
  });
  let x0 = null;
  hero.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  hero.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
}

// =============== CATÁLOGO ===============
const PRESETS = {
  jogos: { title: 'Todos os jogos', text: 'Jogos e protótipos do estúdio. Combine os filtros à vontade.' },
  jogar: { title: 'Jogar agora', text: 'Jogos com versão para jogar no navegador. Os que não estão finalizados podem mudar ou ter falhas.', f: { online: true } },
  'em-desenvolvimento': { title: 'Em desenvolvimento', text: 'Jogos com status em andamento (amarelo).', f: { color: 'amarelo' } },
  prototipos: { title: 'Protótipos', text: 'Experimentos técnicos que deram origem a outros projetos ou testaram ideias.', f: { kind: 'prototipo' } },
  celular: { title: 'Jogos para celular', text: 'Segundo os READMEs, estes jogos têm controles de toque.', f: { plat: ['Celular'] } },
  favoritos: { title: 'Favoritos', text: 'Os jogos que você marcou com o coração. Ficam salvos só neste navegador.', f: { fav: true } },
};

function defaultFilters() { return { q: '', genre: [], plat: [], tech: [], status: [], kind: '', online: false, fav: false, recent: 0, sort: 'recentes' }; }
let F = defaultFilters();

export function catalog(route) {
  let preset = PRESETS[route];
  F = defaultFilters();
  if (route.startsWith('genero-')) {
    const gname = Object.keys(GENRES).find((k) => GENRES[k].key === route.slice(7));
    preset = { title: GENRES[gname]?.label || 'Gênero', text: `Jogos do gênero ${gname || ''}.`, f: { genre: gname ? [gname] : [] } };
  } else if (route.startsWith('colecao-')) {
    const k = route.slice(8); const c = COLLECTIONS[k];
    preset = { title: c?.title || 'Coleção', text: c?.text || '', f: { col: k } };
  }
  preset = preset || PRESETS.jogos;
  if (preset === PRESETS.jogos) preset = { ...preset, text: `${plural(main().length, 'jogo', 'jogos')} e ${plural(protos().length, 'protótipo', 'protótipos')} do estúdio. Combine os filtros à vontade.` };
  Object.assign(F, preset.f || {});
  // filtros vindos da URL (?g=RPG&p=Celular...) quando o site roda no GitHub Pages
  try {
    const u = new URLSearchParams(location.search);
    if (u.get('q')) F.q = u.get('q').slice(0, 60);
    ['genre', 'plat', 'tech', 'status'].forEach((k) => { const v = u.getAll(k); if (v.length) F[k] = v.slice(0, 10); });
    if (u.get('online') === '1') F.online = true;
  } catch {}
  return { html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>${esc(preset.title)}</h1><p>${esc(preset.text)}</p>${statusLegend()}${route === 'celular' ? `<p><a class="btn sm" href="#como-jogar-no-celular">${icon('phone')}Como jogar no celular</a></p>` : ''}</header>
    <div class="filters" id="filters"></div>
    <div class="ctrls"><div class="l"><span class="count" id="count" aria-live="polite"></span><button class="btn sm ghost" type="button" id="clearf">${icon('x')}Limpar filtros</button><button class="btn sm ghost" type="button" id="sharef">${icon('share')}Copiar link dos filtros</button></div>
      <div class="l"><label class="sr" for="sort">Ordenar</label><select id="sort"><option value="recentes">Atualizados recentemente</option><option value="az">Nome (A a Z)</option><option value="genero">Gênero</option><option value="commits">Mais commits</option></select>
      <div class="seg" role="group" aria-label="Visualização"><button type="button" data-view="grade" aria-label="Grade">${icon('grid')}</button><button type="button" data-view="lista" aria-label="Lista">${icon('list')}</button></div></div></div>
    <div id="results" style="margin-top:18px"></div></div></div>`, mount: (root) => mountCatalog(root, preset) };
}

function facet(name, values, key, counts) {
  return `<div class="frow" role="group" aria-label="${esc(name)}"><b>${esc(name)}</b>${values.map((v) => `<button class="fchip" type="button" data-f="${key}" data-v="${esc(v)}" aria-pressed="${F[key].includes(v)}">${esc(v)} <span class="n">${counts[v] || 0}</span></button>`).join('')}</div>`;
}
function applyFilters(list) {
  const q = norm(F.q).trim(); const favs = lib.favs(); const now = today();
  return list.filter((g) =>
    (!F.genre.length || F.genre.includes(g.genre)) &&
    (!F.plat.length || F.plat.every((p) => g.platforms.includes(p))) &&
    (!F.tech.length || F.tech.every((t) => g.tech.includes(t))) &&
    (!F.status.length || F.status.includes(g.status)) &&
    (!F.kind || g.kind === F.kind) && (!F.online || g.play) && (!F.fav || favs.includes(g.id)) &&
    (!F.col || g.collections.includes(F.col)) && (!F.color || g.statusColor === F.color) &&
    (!F.recent || daysBetween(g.updated, now) <= F.recent) &&
    (!q || q.split(/\s+/).map(stem).every((w) => g.haystack.includes(w))));
}
function mountCatalog(root, preset) {
  const box = root.querySelector('#filters'); const res = root.querySelector('#results');
  const count = (k) => DB.games.reduce((m, g) => { [].concat(k === 'genre' ? g.genre : k === 'status' ? g.status : g[k === 'plat' ? 'platforms' : 'tech']).forEach((v) => (m[v] = (m[v] || 0) + 1)); return m; }, {});
  const techs = Object.entries(count('tech')).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const drawFilters = () => {
    box.innerHTML = `<div class="frow"><label class="sr" for="fq">Buscar no catálogo</label><input class="input" id="fq" type="search" placeholder="Filtrar por nome, tecnologia ou descrição" value="${esc(F.q)}" style="flex:1 1 260px">
      <button class="fchip" type="button" data-t="online" aria-pressed="${F.online}">${icon('play', 'fill')}Teste online</button>
      <button class="fchip" type="button" data-t="fav" aria-pressed="${F.fav}">${icon('heart')}Favoritos</button>
      <select id="frecent" aria-label="Atualização"><option value="0">Qualquer data</option><option value="7" ${F.recent === 7 ? 'selected' : ''}>Atualizados em 7 dias</option><option value="30" ${F.recent === 30 ? 'selected' : ''}>Atualizados em 30 dias</option></select>
      <select id="fkind" aria-label="Tipo"><option value="">Jogos e protótipos</option><option value="jogo" ${F.kind === 'jogo' ? 'selected' : ''}>Só jogos</option><option value="prototipo" ${F.kind === 'prototipo' ? 'selected' : ''}>Só protótipos</option></select></div>
      ${facet('Gênero', Object.keys(GENRES).filter((k) => DB.games.some((g) => g.genre === k)), 'genre', count('genre'))}
      ${facet('Plataforma', ['Navegador', 'Celular', 'PC'], 'plat', count('plat'))}
      ${facet('Status', [...new Set(DB.games.map((g) => g.status))], 'status', count('status'))}
      <details ${F.tech.length ? 'open' : ''}><summary class="fchip" style="display:inline-flex">Tecnologia${F.tech.length ? ` (${F.tech.length})` : ''}</summary><div style="margin-top:10px">${facet('', techs, 'tech', count('tech'))}</div></details>`;
  };
  const draw = () => {
    const list = applyFilters(DB.games).sort(F.sort === 'az' ? (a, b) => a.title.localeCompare(b.title, 'pt') : F.sort === 'genero' ? (a, b) => a.genre.localeCompare(b.genre, 'pt') || a.title.localeCompare(b.title, 'pt') : F.sort === 'commits' ? (a, b) => b.gh.commitCount - a.gh.commitCount : byUpdated);
    root.querySelector('#count').textContent = `${plural(list.length, 'resultado', 'resultados')} de ${DB.games.length}`;
    const view = lib.prefs().view;
    root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
    if (!list.length) {
      const sug = ['RPG', 'three.js', 'Celular', 'Godot', 'pixel'].map((s) => `<button class="fchip" type="button" data-sug="${s}">${s}</button>`).join(' ');
      res.innerHTML = `<div class="empty"><h3>Nenhum jogo com esses filtros</h3><p>${F.fav ? 'Você ainda não favoritou nenhum jogo deste recorte. Toque no coração de um card para guardar.' : 'Tente tirar um filtro ou buscar por outro termo.'}</p><p><button class="btn sm" type="button" data-clear>${icon('x')}Limpar filtros</button></p><p style="margin-top:12px">Sugestões: ${sug}</p></div>`;
    } else res.innerHTML = `<div class="${view === 'lista' ? 'list' : 'grid'}">${list.map((g, i) => card(g, { eager: i < 4 })).join('')}</div>`;
    syncUrl();
  };
  const syncUrl = () => {
    try {
      const u = new URLSearchParams();
      if (F.q) u.set('q', F.q); ['genre', 'plat', 'tech', 'status'].forEach((k) => F[k].forEach((v) => u.append(k, v))); if (F.online) u.set('online', '1');
      const s = u.toString(); history.replaceState(null, '', (s ? '?' + s : location.pathname) + location.hash);
    } catch {}
  };
  drawFilters(); draw();
  root.querySelector('#sort').value = F.sort;
  root.addEventListener('input', (e) => { if (e.target.id === 'fq') { F.q = e.target.value; draw(); } });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'sort') F.sort = e.target.value;
    if (e.target.id === 'frecent') F.recent = +e.target.value;
    if (e.target.id === 'fkind') F.kind = e.target.value;
    draw();
  });
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-f]');
    if (c) { const k = c.dataset.f, v = c.dataset.v; F[k] = F[k].includes(v) ? F[k].filter((x) => x !== v) : [...F[k], v]; c.setAttribute('aria-pressed', F[k].includes(v)); return draw(); }
    const t = e.target.closest('[data-t]');
    if (t) { F[t.dataset.t] = !F[t.dataset.t]; t.setAttribute('aria-pressed', F[t.dataset.t]); return draw(); }
    const v = e.target.closest('[data-view]'); if (v) { lib.setPref('view', v.dataset.view); return draw(); }
    if (e.target.closest('#clearf,[data-clear]')) { F = { ...defaultFilters(), ...(preset.f || {}) }; drawFilters(); return draw(); }
    const s = e.target.closest('[data-sug]'); if (s) { F = defaultFilters(); F.q = s.dataset.sug; drawFilters(); return draw(); }
    if (e.target.closest('#sharef')) {
      const url = location.href;
      navigator.clipboard?.writeText(url).then(() => import('./util.js').then((u) => u.toast('Link com os filtros copiado'))).catch(() => import('./util.js').then((u) => u.toast('Copie o endereço da barra do navegador')));
    }
  });
}

// =============== PÁGINA DO JOGO ===============
export function game(id) {
  const g = DB.byId[id];
  if (!g) return notFound();
  lib.markSeen(g.id);
  const m = g.media; const h = g.gh;
  const secs = h.sections || [];
  const pick = (kind) => secs.filter((s) => s.kind === kind);
  const intro = secs.find((s) => s.title === 'Resumo');
  const story = g.story ? [{ title: g.storyTitle, md: g.story }] : pick('História'); const mech = pick('Mecânicas'); const ctrl = pick('Controles'); const how = pick('Como jogar'); const state = pick('Estado do projeto');
  const sec = (arr) => arr.map((s) => `<h3>${esc(s.title)}</h3>${md(s.md)}`).join('');
  const related = DB.games.filter((x) => x.id !== g.id && (x.genre === g.genre || x.collections.some((c) => g.collections.includes(c)))).sort(byUpdated).slice(0, 8);
  const gal = (m.gallery || []).map((s, i) => `<figure><button type="button" data-lb="${i}" aria-label="Ampliar: ${esc(s.cap)}"><img src="${shotSrc(g, s, true)}" width="640" height="${Math.round(640 * s.h / s.w)}" loading="lazy" decoding="async" alt="${esc(s.cap)}"></button><figcaption><span class="kind ${esc(s.kind)}">${esc(KIND_LABEL[s.kind])}</span>${esc(s.cap)}</figcaption></figure>`).join('');
  const evo = (m.evolution || []).length ? `<h3 style="margin-top:22px;font-size:17px">Evolução visual</h3><p class="src">Folhas de teste das versões, guardadas no repositório. Mostram o mesmo jogo em fases diferentes do desenvolvimento.</p><div class="evo">${m.evolution.map((s) => `<figure><img src="${shotSrc(g, s)}" width="${s.w}" height="${s.h}" loading="lazy" alt="${esc(s.cap)}"><figcaption>${esc(s.cap)}</figcaption></figure>`).join('')}</div>` : '';
  const shareUrl = (DB.studio.siteUrl || '') + `jogo/${g.id}/`;
  const tabs = [['sobre', 'Sobre'], g.scene && ['cena', 'Cena 3D'], gal && ['galeria', 'Galeria'], (story.length || mech.length) && ['jogo', story.length ? `${g.storyTitle || 'História'} e mecânicas` : 'Mecânicas'], (ctrl.length || how.length) && ['controles', 'Como jogar'], ['dev', 'Desenvolvimento'], related.length && ['relacionados', 'Relacionados']].filter(Boolean);
  const tags = h.tags.length ? h.tags.join(', ') : null;
  const versionTxt = g.version || (tags ? h.tags.at(-1) : 'Sem versão publicada');
  const html = `<div class="view">
  <header class="ghero" style="--accent:${esc(g.theme.accent || '#ff5a3c')}">
    ${pic(g, 'banner', { alt: '', eager: true })}
    <span class="cred">${esc(KIND_LABEL[m.banner?.kind] || '')}: ${esc(m.banner?.cap || '')}</span>
    <div class="wrap">
      <nav class="crumbs" aria-label="Trilha"><a href="#jogos">Jogos</a> › <a href="#genero-${esc(g.gmeta.key)}">${esc(g.genre)}</a></nav>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${genreChip(g)}${statusChip(g)}${liveChip(g)}</div>
      ${m.logo ? `${pic(g, 'logo', { cls: 'logoimg', alt: g.title, eager: true })}<h1 class="sr">${esc(g.title)}</h1>` : `<h1>${esc(g.title)}</h1>`}
      <p class="tag">${esc(g.tagline)}</p>
      <div class="acts"${g.consultOnly ? ' hidden' : ''}>${playBtn(g)}${ghBtn(g)}${favBtn(g)}
        ${g.playHidden ? '' : `<button class="ibtn" type="button" data-test="${esc(g.id)}" aria-pressed="${lib.isTest(g.id)}" aria-label="${lib.isTest(g.id) ? 'Tirar da' : 'Pôr na'} lista para testar">${icon('bookmark')}</button>`}
        <button class="ibtn" type="button" data-share="${esc(g.id)}" aria-label="Compartilhar">${icon('share')}</button></div>
    </div>
  </header>
  <nav class="gtabs" aria-label="Seções do jogo"><div class="wrap">${tabs.map(([k, l]) => `<a href="#${esc(g.id)}" data-jump="${k}">${esc(l)}</a>`).join('')}</div></nav>
  <div class="wrap gbody">
    <div>
      <section id="s-sobre"><h2>Sobre o jogo</h2>${missingLine(g)}<div class="prose"><p style="font-size:18px;color:var(--ink)">${esc(g.description)}</p>${intro ? md(intro.md) : ''}</div>
        ${g.play ? `<p class="src">${icon('info')} ${g.statusColor === 'verde' ? 'O botão Jogar abre a versão publicada pelo estúdio.' : 'Este jogo ainda não está finalizado: o botão Jogar abre uma versão de teste, que pode mudar ou ter falhas.'} O catálogo funciona offline; os jogos dependem de cada site.</p>` : `<p class="src">Este jogo não tem versão para jogar disponível no momento.${g.hideCode ? '' : ' O código está no GitHub.'}</p>`}</section>
      ${g.scene ? `<section id="s-cena"><h2>Assista à cena</h2>
        <div class="scene" data-scene="${esc(g.scene)}" data-title="${esc(g.title)}">${pic(g, 'banner', { alt: '' })}
          <button class="btn primary" type="button" data-scene-play>${icon('play', 'fill')}Assistir à cena 3D</button></div>
        <p class="src">${icon('info')} Cena em three.js rodando no navegador. Precisa de internet e de uma placa de vídeo com WebGL; use o som e mova o mouse para olhar em volta. <button class="linkbtn" type="button" data-scene-full>Tela cheia</button></p></section>` : ''}
      ${gal ? `<section id="s-galeria"><h2>Galeria</h2><div class="gal">${gal}</div>${evo}<p class="src">Imagens tiradas dos repositórios ou capturadas rodando o próprio jogo. Cada uma indica se é captura de gameplay, tela do jogo ou arte.</p></section>` : ''}
      ${story.length || mech.length ? `<section id="s-jogo"><h2>${story.length ? `${esc(g.storyTitle || 'História')} e mecânicas` : 'Mecânicas'}</h2><div class="prose">${sec(story)}${sec(mech)}</div>${g.story ? '<p class="src">Resumo escrito a partir dos documentos do repositório do jogo.</p>' : ''}${!g.story || mech.length ? srcNote(h) : ''}</section>` : ''}
      ${ctrl.length || how.length ? `<section id="s-controles"><h2>Como jogar</h2><div class="prose">${sec(how)}${sec(ctrl)}</div>${srcNote(h)}</section>` : ''}
      <section id="s-dev"><h2>Desenvolvimento</h2>${ebookNote(g)}${devBlock(g)}${state.length ? `<div class="prose" style="margin-top:14px">${sec(state)}</div>` : ''}</section>
      ${g.hideCode || g.consultOnly ? '' : `<section><h2>Feedback</h2><p style="color:var(--ink-2)">Encontrou um problema ou tem uma ideia? Abra uma issue no repositório do jogo (precisa de conta no GitHub).</p>${feedbackBtn(g)}</section>`}
      ${related.length ? `<section id="s-relacionados"><h2>Jogos relacionados</h2><div class="grid">${related.slice(0, 4).map((x) => card(x)).join('')}</div></section>` : ''}
    </div>
    <aside><div class="facts"><dl>
      <dt>Gênero</dt><dd>${esc(g.genre)}</dd>
      <dt>Status</dt><dd>${esc(g.status)}</dd>
      ${g.missing ? `<dt>O que falta</dt><dd>${esc(g.missing)}</dd>` : ''}
      <dt>Versão</dt><dd>${esc(versionTxt)}</dd>
      <dt>Plataformas</dt><dd>${g.platforms.map(esc).join(', ')}</dd>
      <dt>Tecnologia</dt><dd>${g.tech.map(esc).join(', ')}</dd>
      <dt>Atualizado</dt><dd>${fdateLong(g.updated)}</dd>
      <dt>Commits</dt><dd>${h.commitCount.toLocaleString('pt-BR')}</dd>
      <dt>Início</dt><dd>${fdateLong(h.firstCommit)}</dd>
      ${h.license ? `<dt>Licença</dt><dd>${esc(h.license)}</dd>` : ''}
      <dt>Teste online</dt><dd>${g.play ? 'Sim' : 'Não confirmado'}</dd>
      <dt>Live</dt><dd id="live-gh" class="src" style="margin:0">dados de ${fdate((DB.generatedAt || '').slice(0, 10))}</dd>
    </dl><div class="acts"${g.consultOnly ? ' hidden' : ''}>${g.playHidden ? '' : `${playBtn(g, 'btn primary', 'Jogar versão de teste')}${ghBtn(g, 'btn', 'Código no GitHub')}${g.links.map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${icon('external')}${esc(l.label)}</a>`).join('')}`}
      <a class="btn ghost" href="#comparar" data-cmp="${esc(g.id)}">${icon('compare')}Comparar</a></div></div></aside>
  </div></div>`;
  return {
    html, title: `${g.title} · ${DB.studio.name}`, desc: g.tagline, img: `assets/games/${g.id}/og.jpg`,
    mount(root) {
      liveRepo(g).then((v) => { const el = root.querySelector('#live-gh'); if (v && el) el.textContent = `GitHub: última alteração em ${fdate(v.pushedAt)}`; });
      root.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); root.querySelector('#s-' + a.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-lb]'); if (b) openLightbox(g, +b.dataset.lb);
        const c = e.target.closest('[data-cmp]'); if (c) store.set('hgs:cmp', [...new Set([...store.list('hgs:cmp', (x) => typeof x === 'string'), c.dataset.cmp])].slice(-3));
      });
      const tabsEl = root.querySelectorAll('.gtabs a');
      const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) tabsEl.forEach((a) => a.classList.toggle('on', 's-' + a.dataset.jump === en.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
      root.querySelectorAll('.gbody section[id]').forEach((s) => io.observe(s));
    },
  };
}
const srcNote = (h) => h.readmePath ? `<p class="src">Trecho do README do repositório. <a href="${esc(h.readmePath)}" target="_blank" rel="noopener">Ler o README completo</a></p>` : '';
const feedbackBtn = (g) => {
  if (!g.repoUrl || g.repoName === 'Claude') return `<a class="btn" href="https://github.com/jaapa07/Claude/issues/new?title=${encodeURIComponent('Feedback: ' + g.title)}" target="_blank" rel="noopener">${icon('github')}Enviar feedback</a>`;
  const u = `https://github.com/jaapa07/${encodeURIComponent(g.repoName)}/issues/new?title=${encodeURIComponent('Feedback: ' + g.title)}&body=${encodeURIComponent('Enviado pelo catálogo HAJIME GAME STUDIO.\n\nO que aconteceu ou o que você sugere:\n')}`;
  return `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${icon('github')}Enviar feedback</a>`;
};

/** Bloco "Desenvolvimento" de um jogo: linha do tempo, origens, documentos e commits recentes. */
function devBlock(g, { short = false } = {}) {
  const h = g.gh;
  if (!h.commitCount) return '<p>Sem histórico de commits disponível.</p>';
  const days = Math.max(1, daysBetween(h.firstCommit, h.lastCommit) + 1);
  const docs = h.docs.filter((d) => !/^(README|LEIA-ME)$/i.test(d.name));
  const spec = docs.filter((d) => /PROMPT|SPEC|GDD|CONTRATO|BRIEF/i.test(d.name));
  const qa = docs.filter((d) => /QA|TEST|RELATORIO|REVISAO/i.test(d.name));
  const steps = [
    h.origins.length ? `Começou em ${h.origins.map((o) => `<a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.label)}</a> (${commitsLabel(o.commitCount)} a partir de ${fdate(o.firstCommit)})`).join(' e ')}${g.repoName !== 'Claude' ? ` e depois ganhou o repositório próprio <a href="https://github.com/jaapa07/${esc(g.repoName)}" target="_blank" rel="noopener">${esc(g.repoName)}</a>` : ''}.` : '',
    spec.length ? `Foi especificado em ${spec.map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}</a>`).join(', ')} antes de ser construído.` : '',
    qa.length ? `Os testes e revisões estão registrados em ${qa.map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}</a>`).join(', ')}.` : '',
    h.tags.length ? `Versões marcadas no repositório: ${h.tags.map(esc).join(', ')}.` : '',
  ].filter(Boolean);
  const list = h.commits.slice(0, short ? 5 : 12).map((c) => `<li style="--c:${esc(g.theme.accent || '#ff5a3c')}"><time datetime="${esc(c.d)}">${fdate(c.d)}</time>${esc(c.s)}${c.o ? ` <span class="o">· ${esc(c.o)}</span>` : ''}</li>`).join('');
  return `<div class="kpis" style="margin-top:0">
      <div class="kpi"><b>${h.commitCount.toLocaleString('pt-BR')}</b><span>commits registrados</span></div>
      <div class="kpi"><b>${days}</b><span>${days === 1 ? 'dia' : 'dias'} entre o primeiro e o último commit</span></div>
      <div class="kpi"><b>${fdate(h.firstCommit).slice(0, 5)}</b><span>primeiro commit</span></div>
      <div class="kpi"><b>${docs.length}</b><span>documentos de projeto</span></div></div>
    ${steps.length ? `<div class="prose"><p>${steps.join(' ')}</p></div>` : ''}
    <h3 style="font-size:16px;margin:18px 0 10px">Últimos commits</h3><ol class="tl">${list}</ol>
    ${docs.length ? `<h3 style="font-size:16px;margin:18px 0 10px">Documentos do projeto</h3><div class="docs">${docs.map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${icon('file')}${esc(d.name)}</a>`).join('')}</div>` : ''}
    <p class="src">Fonte: histórico Git público (${esc(DB.ghSource)}), gerado em ${fdate((DB.generatedAt || '').slice(0, 10))}. As mensagens de commit aparecem como foram escritas.</p>`;
}

// =============== DESENVOLVIMENTO (aba que explica como os jogos são feitos) ===============
export function dev() {
  const gs = [...DB.games].sort((a, b) => (a.gh.firstCommit || '').localeCompare(b.gh.firstCommit || ''));
  const first = gs[0]?.gh.firstCommit; const last = DB.games.map((g) => g.gh.lastCommit).filter(Boolean).sort().at(-1);
  const span = Math.max(1, daysBetween(first, last));
  const pos = (d) => (daysBetween(first, d) / span) * 100;
  const docsN = DB.games.reduce((n, g) => n + g.gh.docs.filter((d) => !/^(README|LEIA-ME)$/i.test(d.name)).length, 0);
  const specN = DB.games.filter((g) => g.gh.docs.some((d) => /PROMPT|SPEC|GDD/i.test(d.name))).length;
  // atividade por dia
  const perDay = {}; DB.games.forEach((g) => g.gh.commits.forEach((c) => (perDay[c.d] = (perDay[c.d] || 0) + 1)));
  const max = Math.max(1, ...Object.values(perDay));
  const startDay = pdate(first); startDay.setDate(startDay.getDate() - startDay.getDay());
  const cells = []; for (let d = new Date(startDay); d <= pdate(last); d.setDate(d.getDate() + 1)) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; const n = perDay[k] || 0;
    cells.push(`<i title="${fdate(k)}: ${plural(n, 'commit', 'commits')}" style="${n ? `background:color-mix(in srgb,var(--brand) ${Math.round(25 + 75 * n / max)}%,var(--surface-2))` : ''}"></i>`);
  }
  const busiest = Object.entries(perDay).sort((a, b) => b[1] - a[1])[0];
  const techCount = {}; DB.games.forEach((g) => g.tech.forEach((t) => (techCount[t] = (techCount[t] || 0) + 1)));
  const topTech = Object.entries(techCount).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const tmax = topTech[0]?.[1] || 1;
  const html = `<div class="view"><div class="wrap">
    <header class="page-h"><h1>Como os jogos são feitos</h1>
    <p>Esta aba explica o desenvolvimento de cada jogo com o que está registrado nos repositórios: quando começou, onde nasceu, quais documentos guiaram a construção, como foi testado e o que mudou nos últimos commits. Nada aqui é estimado.</p></header>
    <div class="kpis">
      <div class="kpi"><b>${allCommits().toLocaleString('pt-BR')}</b><span>commits em ${DB.games.length} projetos</span></div>
      <div class="kpi"><b>${span + 1}</b><span>dias, de ${fdate(first)} a ${fdate(last)}</span></div>
      <div class="kpi"><b>${specN}</b><span>jogos com especificação escrita (prompt mestre, GDD ou spec)</span></div>
      <div class="kpi"><b>${docsN}</b><span>documentos de projeto publicados</span></div>
    </div>
    <section class="sec" style="padding-top:8px"><div class="sec-h"><div><h2>O processo</h2><p>As etapas que aparecem nos repositórios, na ordem em que acontecem.</p></div></div>
    <div class="steps">
      <div class="step">${icon('file')}<h3>1. Especificação</h3><p>O jogo começa num documento: prompt mestre, GDD ou spec, com regras, gênero, escopo e critérios de aceite. Vários exigem que tudo seja original.</p></div>
      <div class="step">${icon('code')}<h3>2. Construção com IA</h3><p>O código é escrito com o Claude Code em branches próprias (claude/…). Quando o projeto cresce, ganha um repositório só dele.</p></div>
      <div class="step">${icon('check')}<h3>3. Testes e revisão</h3><p>Relatórios de QA, testes automatizados e capturas de tela registram o que foi verificado e o que ainda falta.</p></div>
      <div class="step">${icon('globe')}<h3>4. Publicação</h3><p>Versões de teste vão para o GitHub Pages ou viram executáveis. Cada jogo mostra seu status: verde finalizado ou versionado, amarelo em andamento, vermelho em testes ou parado.</p></div>
      <div class="step">${icon('refresh')}<h3>5. Iteração</h3><p>Cada mudança vira um commit. O devlog e as linhas do tempo abaixo mostram esse histórico.</p></div>
    </div></section>
    </div>${ebookBand()}<div class="wrap">
    <section class="sec"><div class="sec-h"><div><h2>Linha do tempo dos projetos</h2><p>Cada barra vai do primeiro ao último commit. Toque para abrir o desenvolvimento do jogo.</p></div></div>
    <div class="gantt"><div class="axis"><span></span><div><span>${fdate(first)}</span><span>${fdate(last)}</span></div><span style="text-align:right">commits</span></div>
    ${gs.map((g) => `<a class="row" href="#${esc(g.id)}" data-jumpdev style="--c1:${esc(g.theme.a || '#888')};--c2:${esc(g.theme.accent || '#fff')}"><span>${esc(g.title)}</span><span class="lane"><span class="bar" style="left:${pos(g.gh.firstCommit).toFixed(2)}%;width:${Math.max(1.2, pos(g.gh.lastCommit) - pos(g.gh.firstCommit)).toFixed(2)}%"></span></span><span class="n">${g.gh.commitCount}</span></a>`).join('')}
    </div></section>
    <section class="sec"><div class="sec-h"><div><h2>Ritmo de trabalho</h2><p>Commits por dia somando todos os projetos. O dia mais movimentado foi ${busiest ? `${fdate(busiest[0])}, com ${busiest[1]} commits` : '—'}.</p></div></div>
      <div class="heat" role="img" aria-label="Mapa de calor de commits por dia">${cells.join('')}</div>
      <p class="src">Contagem a partir dos últimos 80 commits de cada projeto que o catálogo guarda.</p></section>
    <section class="sec"><div class="sec-h"><div><h2>Tecnologias mais usadas</h2><p>Quantos projetos usam cada tecnologia, segundo o catálogo.</p></div></div>
      <div class="gantt">${topTech.map(([t, n]) => `<div class="row" style="--c1:var(--brand);--c2:var(--brand-2)"><span>${esc(t)}</span><span class="lane"><span class="bar" style="left:0;width:${(n / tmax * 100).toFixed(1)}%"></span></span><span class="n">${n}</span></div>`).join('')}</div></section>
    <section class="sec"><div class="sec-h"><div><h2>Desenvolvimento jogo a jogo</h2><p>Origem, documentos e últimos commits de cada projeto.</p></div></div>
      <div class="devcards">${[...DB.games].sort(byUpdated).map(devCard).join('')}</div></section>
  </div></div>`;
  return { html };
}
function devCard(g) {
  const h = g.gh; const docs = h.docs.filter((d) => !/^(README|LEIA-ME)$/i.test(d.name));
  return `<article class="devcard"><header>${pic(g, 'thumb', { alt: '' })}<div><h3><a href="#${esc(g.id)}">${esc(g.title)}</a></h3><small>${commitsLabel(h.commitCount)} · ${fdate(h.firstCommit)} a ${fdate(h.lastCommit)}</small></div></header>
  <div class="b">
    ${h.origins.length ? `<div>${icon('branch')} Origem: ${h.origins.map((o) => `<a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.label)}</a>`).join(', ')}</div>` : ''}
    ${docs.length ? `<div class="docs">${docs.slice(0, 5).map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}</a>`).join('')}${docs.length > 5 ? `<a href="#${esc(g.id)}">+${docs.length - 5}</a>` : ''}</div>` : '<div>Sem documentos de projeto além do README.</div>'}
    <details><summary>Últimos commits</summary><ul>${h.commits.slice(0, 6).map((c) => `<li><time datetime="${esc(c.d)}">${fdate(c.d)}</time> · ${esc(c.s)}</li>`).join('')}</ul></details>
  </div></article>`;
}

// =============== DEVLOG ===============
/** Junta as publicações manuais (data/devlog.json) com os dias de trabalho registrados nos commits. */
export function timeline() {
  const auto = [];
  DB.games.forEach((g) => {
    const byDay = {};
    g.gh.commits.forEach((c) => (byDay[c.d] = byDay[c.d] || []).push(c));
    Object.entries(byDay).forEach(([d, cs]) => auto.push({ date: d, game: g.id, auto: true, commits: cs }));
  });
  const manual = DB.devlog.map((p) => ({ ...p, manual: true }));
  return [...manual, ...auto].sort((a, b) => b.date.localeCompare(a.date) || (b.manual ? 1 : 0) - (a.manual ? 1 : 0));
}
function postHtml(p) {
  const g = p.game ? DB.byId[p.game] : null;
  if (p.manual) return `<article class="post manual"><time datetime="${esc(p.date)}">${fdate(p.date)}<br><span class="kind">${esc(p.type)}</span></time><div><h3>${esc(p.title)}</h3><div class="prose">${md(p.body)}</div>${p.links.length ? `<p>${p.links.map((l) => `<a class="btn sm" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' ')}</p>` : ''}</div></article>`;
  const cs = p.commits;
  return `<article class="post"><time datetime="${esc(p.date)}">${fdate(p.date)}<br><span class="kind">Commits</span></time><div>
    <a class="gl" href="#${esc(g.id)}">${pic(g, 'thumb', { alt: '' })}<h3>${esc(g.title)} · ${commitsLabel(cs.length)}</h3></a>
    <ul>${cs.slice(0, 5).map((c) => `<li>${esc(c.s)}</li>`).join('')}${cs.length > 5 ? `<li>e mais ${cs.length - 5}</li>` : ''}</ul></div></article>`;
}
export function devlog() {
  const items = timeline();
  const months = [...new Set(items.map((p) => p.date.slice(0, 7)))];
  let page = 1; const per = 25;
  return { html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>Diário de desenvolvimento</h1><p>Atualizações reais dos jogos, em ordem cronológica. Cada entrada automática junta os commits de um jogo num mesmo dia; as publicações do estúdio aparecem destacadas.</p></header>
    <div class="filters"><div class="frow"><b>Jogo</b><select id="dlg-g" aria-label="Filtrar por jogo"><option value="">Todos os jogos</option>${[...DB.games].sort((a, b) => a.title.localeCompare(b.title, 'pt')).map((g) => `<option value="${esc(g.id)}">${esc(g.title)}</option>`).join('')}</select>
    <select id="dlg-m" aria-label="Filtrar por mês"><option value="">Todos os meses</option>${months.map((m) => `<option value="${m}">${m.slice(5)}/${m.slice(0, 4)}</option>`).join('')}</select>
    <button class="fchip" type="button" id="dlg-man" aria-pressed="false">Só publicações do estúdio</button></div></div>
    <div class="feed" id="feed"></div><p style="margin-top:16px"><button class="btn" type="button" id="feedmore">Carregar mais</button></p>
    <p class="src">Para publicar uma nota manual, edite data/devlog.json ou rode <code>node scripts/new-post.mjs</code> (veja o README).</p></div></div>`,
  mount(root) {
    const f = { g: '', m: '', man: false };
    const draw = () => {
      const list = items.filter((p) => (!f.g || p.game === f.g) && (!f.m || p.date.startsWith(f.m)) && (!f.man || p.manual));
      root.querySelector('#feed').innerHTML = list.length ? list.slice(0, page * per).map(postHtml).join('') : '<div class="empty"><h3>Nada por aqui</h3><p>Nenhuma entrada com esses filtros.</p></div>';
      root.querySelector('#feedmore').hidden = list.length <= page * per;
    };
    root.addEventListener('change', (e) => { if (e.target.id === 'dlg-g') f.g = e.target.value; if (e.target.id === 'dlg-m') f.m = e.target.value; page = 1; draw(); });
    root.addEventListener('click', (e) => {
      if (e.target.closest('#dlg-man')) { f.man = !f.man; e.target.closest('#dlg-man').setAttribute('aria-pressed', f.man); page = 1; draw(); }
      if (e.target.closest('#feedmore')) { page++; draw(); }
    });
    draw();
  } };
}

// =============== E-BOOK ===============
// Divulgação do e-book "Jogos com IA". Textos e link vêm de data/studio.json > ebook.
function ebookCta(e, { page = false } = {}) {
  const buy = e.url ? `<a class="btn primary" href="${esc(e.url)}" target="_blank" rel="noopener" data-ebook-buy>${icon('book')}Conhecer o e-book na ${esc(e.store)}${icon('external')}</a>` : '';
  const more = page ? '' : `<a class="btn" href="#ebook">${icon('info')}Ver o que tem no e-book</a>`;
  const soon = e.url ? '' : `<p class="ebk-soon">${icon('clock')}Link de compra na ${esc(e.store)} em breve.</p>`;
  return `${buy || more ? `<div class="ebk-cta">${buy}${more}</div>` : ''}${soon}`;
}
function ebookMosaic(e) {
  return `<div class="ebk-grid" aria-label="Jogos que aparecem no e-book">${e.games.map((id) => { const g = DB.byId[id]; return `<a href="#${esc(id)}" class="ebk-tile">${pic(g, 'banner', { sizes: '(max-width:700px) 50vw, 300px' })}<span>${esc(g.title)}</span></a>`; }).join('')}</div>`;
}
export function ebookBand({ heading = 'h2' } = {}) {
  const e = DB.ebook; if (!e) return '';
  return `<section class="ebk reveal" aria-labelledby="ebk-t"><div class="wrap ebk-in">
    <div class="ebk-txt">
      ${e.edition ? `<span class="ebk-badge">${esc(e.edition)}</span>` : ''}
      ${e.byline ? `<p class="ebk-by">${esc(e.byline)}</p>` : ''}
      <${heading} id="ebk-t" class="ebk-title">${esc(e.title)}</${heading}>
      <p class="ebk-desc">${esc(e.description)}</p>
      ${ebookCta(e)}
    </div>${ebookMosaic(e)}</div></section>`;
}
export function ebookNote(g) {
  const e = DB.ebook; if (!e || !e.games.includes(g.id)) return '';
  return `<aside class="ebk-note">${icon('book')}<div><b>Este jogo está no e-book "${esc(e.title)}"</b><p>Como ele foi feito com IA, as ferramentas usadas e o que deu errado no caminho.</p><p><a href="#ebook">Conhecer o e-book</a>${e.url ? ` · <a href="${esc(e.url)}" target="_blank" rel="noopener" data-ebook-buy>Comprar na ${esc(e.store)}</a>` : ''}</p></div></aside>`;
}
export function ebook() {
  const e = DB.ebook; if (!e) return notFound();
  const games = e.games.map((id) => DB.byId[id]);
  return { title: `${e.title} · E-book · ${DB.studio.name || 'HAJIME GAME STUDIO'}`, desc: e.description, html: `<div class="view">
    <section class="ebk ebk-page"><div class="wrap ebk-in">
      <div class="ebk-txt">
        ${e.edition ? `<span class="ebk-badge">${esc(e.edition)}</span>` : ''}
        ${e.byline ? `<p class="ebk-by">${esc(e.byline)}</p>` : ''}
        <h1 class="ebk-title">${esc(e.title)}</h1>
        <p class="ebk-desc">${esc(e.description)}</p>
        ${ebookCta(e, { page: true })}
      </div>${ebookMosaic(e)}</div></section>
    <div class="wrap">
      ${e.topics.length ? `<section class="sec"><div class="sec-h"><div><h2>O que o e-book cobre</h2><p>Os assuntos que o próprio e-book anuncia.</p></div></div>
        <ul class="ebk-topics">${e.topics.map((t, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</li>`).join('')}</ul></section>` : ''}
      <section class="sec"><div class="sec-h"><div><h2>Os jogos do e-book</h2><p>Abra cada um para ver capturas, histórico de commits e, quando houver, a versão de teste.</p></div></div>
        <div class="grid">${games.map((g) => card(g)).join('')}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>Veja o processo antes de comprar</h2><p>A aba Desenvolvimento mostra, com os dados dos repositórios, como cada jogo foi construído.</p></div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#desenvolvimento">${icon('code')}Como os jogos são feitos</a><a class="btn" href="#devlog">${icon('clock')}Diário de desenvolvimento</a></div></section>
    </div></div>` };
}

// =============== SOBRE ===============
export function about() {
  const s = DB.studio;
  const techs = [...new Set(DB.games.flatMap((g) => g.tech))];
  return { html: `<div class="view"><div class="wrap">
    <section class="sec about-h"><div>
      <h1 style="font-size:var(--t-2xl)">${esc(s.name)}</h1>
      <p style="font-size:19px;color:var(--ink);margin-top:16px;max-width:58ch">O estúdio de ${esc(s.creator)}, criador independente de jogos e projetos digitais.</p>
      <p style="color:var(--ink-2);max-width:62ch">O nome vem de <em>hajime</em>, "começo" em japonês. A marca junta um portal torii e um sol nascendo: cada projeto aqui é um começo, e todos ainda estão em produção.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn" href="${esc(s.github)}" target="_blank" rel="noopener">${icon('github')}GitHub</a><a class="btn" href="${esc(s.x)}" target="_blank" rel="noopener">${icon('xlogo')}${esc(s.xHandle)} no X</a></div>
    </div><div class="mosaic" aria-hidden="true">${main().slice(6, 12).map((x) => pic(x, 'cover', { sizes: '160px' })).join('')}</div></section>
    <div class="kpis"><div class="kpi"><b>${main().length}</b><span>jogos autorais</span></div><div class="kpi"><b>${protos().length}</b><span>protótipos</span></div><div class="kpi"><b>${allCommits().toLocaleString('pt-BR')}</b><span>commits públicos</span></div><div class="kpi"><b>${techs.length}</b><span>tecnologias diferentes</span></div></div>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">Propósito</h2><div class="prose"><p>Fazer jogos originais que abram em qualquer lugar: no navegador do PC e do celular, muitos deles sem internet depois da primeira visita, e com o código aberto para quem quiser estudar.</p></div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">Processo criativo e desenvolvimento com IA</h2><div class="prose">
      <p>Os projetos começam por escrito. Vários repositórios trazem um prompt mestre, um GDD ou uma especificação com as regras do jogo, o escopo e os critérios de aceite, e só então o código é construído com inteligência artificial (Claude Code), em branches próprias. Testes, relatórios de QA e capturas registram o que foi verificado. A aba <a href="#desenvolvimento">Desenvolvimento</a> mostra esse caminho jogo a jogo.</p></div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">Filosofia, segundo os próprios repositórios</h2><div class="steps">
      <div class="step">${icon('sparkles')}<h3>Tudo original</h3><p>Clubes, ligas, personagens e facções são fictícios. As especificações proíbem copiar nomes, personagens e arte de outros jogos.</p></div>
      <div class="step">${icon('phone')}<h3>PC e celular</h3><p>A maioria roda no navegador, com controles de toque e instalação como app.</p></div>
      <div class="step">${icon('check')}<h3>Testado e documentado</h3><p>Relatórios dizem o que funciona e o que falta, inclusive quando a entrega é parcial.</p></div>
      <div class="step">${icon('code')}<h3>Código aberto</h3><p>Cada jogo tem repositório público no GitHub, com histórico completo.</p></div>
    </div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">Tecnologias usadas</h2><div style="display:flex;flex-wrap:wrap;gap:8px">${techs.map((t) => `<a class="fchip" href="#jogos" data-tech="${esc(t)}">${esc(t)}</a>`).join('')}</div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">Projetos autorais</h2><div class="grid">${main().sort(byUpdated).map((g) => card(g)).join('')}</div></section>
  </div></div>` };
}

// =============== BIBLIOTECA ===============
export function library() {
  const favs = lib.favs().map((id) => DB.byId[id]).filter(Boolean);
  const tests = lib.tests().map((id) => DB.byId[id]).filter((g) => g && !g.playHidden);
  const seen = lib.seen().map((e) => ({ g: DB.byId[e.id], t: e.t })).filter((e) => e.g);
  const opened = lib.opened().map((e) => ({ g: DB.byId[e.id], t: e.t, what: e.what })).filter((e) => e.g);
  const p = lib.prefs(); const qs = lib.searches();
  const ago = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const emptyP = (t) => `<p style="color:var(--mute);font-size:14.5px">${t}</p>`;
  return { html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>Minha biblioteca</h1><p>Seus favoritos, a lista do que quer testar, o que você viu e suas preferências. Fica tudo salvo só neste navegador; nada é enviado para servidor.</p></header>
    <section class="sec" style="padding-top:12px"><div class="sec-h"><div><h2>Favoritos</h2></div></div>${favs.length ? `<div class="grid">${favs.map((g) => card(g)).join('')}</div>` : `<div class="empty"><h3>Nenhum favorito ainda</h3><p>Toque no coração de qualquer jogo para guardar aqui.</p><p><a class="btn sm" href="#jogos">Explorar o catálogo</a></p></div>`}</section>
    <div class="libgrid">
      <div class="panel"><h2>${icon('bookmark')}Para testar</h2>${tests.length ? `<div class="mini">${tests.map((g) => miniRow(g, g.play ? 'Tem versão de teste online' : 'Sem teste online confirmado')).join('')}</div>` : emptyP('Use o marcador na página de um jogo para montar sua lista.')}</div>
      <div class="panel"><h2>${icon('clock')}Vistos recentemente</h2>${seen.length ? `<div class="mini">${seen.map((e) => miniRow(e.g, ago(e.t))).join('')}</div>` : emptyP('As páginas de jogo que você abrir aparecem aqui.')}</div>
      <div class="panel"><h2>${icon('external')}Abertos pelo catálogo</h2>${opened.length ? `<div class="mini">${opened.map((e) => miniRow(e.g, `${e.what === 'jogar' ? 'Jogar' : 'GitHub'} · ${ago(e.t)}`)).join('')}</div>` : emptyP('Quando você clicar em Jogar ou GitHub, o jogo aparece aqui. O catálogo não sabe quanto tempo você jogou.')}</div>
      <div class="panel"><h2>${icon('search')}Buscas recentes</h2>${qs.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${qs.map((q) => `<button class="fchip" type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><p style="margin-top:10px"><button class="btn sm ghost" type="button" data-clearq>${icon('x')}Apagar histórico</button></p>` : emptyP('Seu histórico de buscas aparece aqui.')}</div>
      <div class="panel"><h2>${icon('sliders')}Preferências</h2><div class="prefs">
        <label>Tema<select data-pref="theme"><option value="auto">Padrão (escuro)</option><option value="escuro">Escuro</option><option value="claro">Claro</option></select></label>
        <label>Catálogo<select data-pref="view"><option value="grade">Grade</option><option value="lista">Lista</option></select></label>
        <label>Densidade<select data-pref="density"><option value="imersivo">Imersivo</option><option value="compacto">Compacto</option></select></label>
        <label>Animações<select data-pref="motion"><option value="sistema">Seguir o sistema</option><option value="reduzido">Reduzidas</option></select></label>
        <button class="btn sm" type="button" data-wipe>${icon('trash')}Apagar todos os meus dados locais</button></div></div>
    </div></div></div>`,
  mount(root) {
    root.querySelectorAll('[data-pref]').forEach((s) => (s.value = p[s.dataset.pref]));
  } };
}

// =============== COMO JOGAR NO CELULAR ===============
// Passo a passo geral e, para cada jogo com "Celular" em plataformas, o link Jogar e as
// seções de controles do próprio README (nada é escrito aqui sobre um jogo específico).
const MOBILE_SEC = /controle|como jogar|jogar online|jogar a vers|instalar como app/i;
const MOBILE_LINE = /no celular h[áa]|controles? de toque|anal[óo]gico virtual|bot[õo]es (de toque )?na tela|joystick e bot[õo]es|reconhece o toque|em p[ée] ou deitado|celular em p[ée]|tela de toque/i;
function mobileTip(g) {
  for (const s of g.gh.sections) {
    for (const raw of String(s.md || '').split('\n')) {
      const l = raw.trim();
      if (!l || l.startsWith('|') || l.startsWith('```') || /npm |http:\/\/|localhost|\?touch|\?plataforma/i.test(l)) continue;
      if (MOBILE_LINE.test(l)) return l.replace(/^[-*]\s+/, '');
    }
  }
  return '';
}
export function mobileHowTo() {
  const list = DB.games.filter((g) => g.platforms.includes('Celular')).sort((a, b) => (b.play ? 1 : 0) - (a.play ? 1 : 0) || byUpdated(a, b));
  const step = (n, t, body) => `<li class="mstep"><b class="n">${n}</b><div><h3>${t}</h3>${body}</div></li>`;
  const item = (g) => {
    const tip = mobileTip(g);
    const secs = g.gh.sections.filter((s) => MOBILE_SEC.test(s.title || ''));
    return `<article class="mgame panel" id="m-${esc(g.id)}">
      <div class="mgame-h"><a class="mthumb" href="#${esc(g.id)}">${pic(g, 'cover', { alt: '' })}</a>
        <div><h3><a href="#${esc(g.id)}">${esc(g.title)}</a></h3><div class="kicker">${statusChip(g)}${liveChip(g)}</div></div></div>
      ${tip ? `<div class="prose mtip">${md(tip)}</div>` : ''}
      ${missingLine(g)}
      <div class="acts">${g.play ? playBtn(g, 'btn primary sm', 'Jogar no celular') : `<span class="mnone">${icon('info')}Ainda sem versão online para abrir no celular.</span>`}<a class="btn sm" href="#${esc(g.id)}">${icon('info')}Página do jogo</a></div>
      ${secs.length ? `<details class="mdet"><summary>Controles e instruções do README</summary><div class="prose">${secs.map((s) => `<h4>${esc(s.title)}</h4>${md(s.md)}`).join('')}</div>${srcNote(g.gh)}</details>` : ''}
    </article>`;
  };
  return { title: `Como jogar no celular · ${DB.studio.name || 'HAJIME GAME STUDIO'}`, desc: 'Passo a passo para abrir e jogar os jogos do estúdio no celular.',
    html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>Como jogar no celular</h1><p>${plural(list.length, 'jogo tem', 'jogos têm')} controles de toque, segundo o README de cada um. Nenhum precisa de loja de aplicativos: tudo abre no navegador do celular.</p></header>
    <section class="sec" style="padding-top:12px"><h2 class="sr">Passo a passo</h2><ol class="msteps">
      ${step(1, 'Abra o jogo no navegador', '<p>Toque em <b>Jogar no celular</b>. O jogo abre numa nova aba do Chrome (Android) ou do Safari (iPhone). Não precisa de conta.</p>')}
      ${step(2, 'Deixe na posição certa', '<p>Alguns jogos são jogados em pé e outros deitados. Se o jogo pedir, gire o celular. A dica de cada jogo, abaixo, vem do README dele.</p>')}
      ${step(3, 'Use os botões na tela', '<p>Os jogos de celular mostram analógico e botões de toque. Em vários deles dá para mudar o tamanho dos botões nas opções.</p>')}
      ${step(4, 'Tela cheia e ícone na tela inicial', '<p><b>Android (Chrome):</b> menu ⋮ › <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.<br><b>iPhone (Safari):</b> botão Compartilhar › <b>Adicionar à Tela de Início</b>.<br>Assim o jogo abre como um app, sem a barra do navegador. Os jogos que funcionam sem internet depois da primeira abertura dizem isso no README.</p>')}
      ${step(5, 'Se algo não funcionar', '<p>Atualize a página, confira se o celular não está em modo de economia de energia e tente pelo Chrome ou Safari atualizados. Jogos que não estão finalizados podem ter falhas: conte o que aconteceu pelo botão de feedback na página do jogo.</p>')}
    </ol></section>
    <section class="sec"><div class="sec-h"><div><h2>Jogos com controles de toque</h2><p>Primeiro os que já têm versão online para testar.</p></div></div>
      <div class="mlist">${list.map(item).join('')}</div></section>
  </div></div>` };
}

// =============== COMPARAR ===============
export function compare() {
  let sel = store.list('hgs:cmp', (x) => DB.byId[x]).slice(0, 3);
  if (!sel.length) sel = main().sort(byUpdated).slice(0, 2).map((g) => g.id);
  const draw = (root) => {
    const gs = sel.map((id) => DB.byId[id]);
    const rows = [['Gênero', (g) => esc(g.genre)], ['Status', (g) => esc(g.status)], ['O que falta', (g) => esc(g.missing || '—')], ['Plataformas', (g) => g.platforms.map(esc).join(', ')], ['Tecnologia', (g) => g.tech.map(esc).join(', ')], ['Teste online', (g) => (g.play ? 'Sim' : 'Não confirmado')], ['Versão', (g) => esc(g.version || 'Sem versão publicada')], ['Atualizado', (g) => fdate(g.updated)], ['Primeiro commit', (g) => fdate(g.gh.firstCommit)], ['Commits', (g) => g.gh.commitCount.toLocaleString('pt-BR')], ['Documentos', (g) => g.gh.docs.length], ['Coleções', (g) => g.collections.map((c) => esc(COLLECTIONS[c]?.title || c)).join(', ') || '—']];
    root.querySelector('#cmpt').innerHTML = `<table><thead><tr><th scope="col"><span class="sr">Item</span></th>${gs.map((g) => `<th scope="col">${pic(g, 'thumb', { alt: '' })}<a href="#${esc(g.id)}">${esc(g.title)}</a></th>`).join('')}</tr></thead><tbody>${rows.map(([l, f]) => `<tr><th scope="row">${l}</th>${gs.map((g) => `<td>${f(g)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    root.querySelectorAll('[data-sel]').forEach((s, i) => (s.value = sel[i] || ''));
    store.set('hgs:cmp', sel);
  };
  const opts = `<option value="">Nenhum</option>` + [...DB.games].sort((a, b) => a.title.localeCompare(b.title, 'pt')).map((g) => `<option value="${esc(g.id)}">${esc(g.title)}</option>`).join('');
  return { html: `<div class="view"><div class="wrap"><header class="page-h"><h1>Comparar jogos</h1><p>Escolha até três jogos para ver gênero, plataforma, tecnologia e desenvolvimento lado a lado.</p></header>
    <div class="filters"><div class="frow">${[0, 1, 2].map((i) => `<label class="sr" for="cmp${i}">Jogo ${i + 1}</label><select id="cmp${i}" data-sel="${i}">${opts}</select>`).join('')}</div></div>
    <div class="cmp" id="cmpt"></div></div></div>`,
  mount(root) {
    draw(root);
    root.addEventListener('change', (e) => { const s = e.target.closest('[data-sel]'); if (!s) return; const arr = [0, 1, 2].map((i) => root.querySelector(`#cmp${i}`).value).filter(Boolean); sel = [...new Set(arr)]; if (!sel.length) sel = [DB.games[0].id]; draw(root); });
  } };
}

export function notFound() {
  return { html: `<div class="view"><div class="wrap"><div class="empty" style="margin-top:40px"><h1 class="h3">Página não encontrada</h1><p>O endereço pode ter mudado. Volte ao início ou busque um jogo.</p><p><a class="btn" href="#inicio">Ir para o início</a> <button class="btn" type="button" data-search>${icon('search')}Buscar</button></p></div></div></div>` };
}

// =============== LIGHTBOX ===============
let lbG = null, lbI = 0;
export function openLightbox(g, i) {
  lbG = g; lbI = i;
  const d = document.getElementById('lb');
  drawLb(); d.showModal();
}
function drawLb() {
  const d = document.getElementById('lb'); const s = lbG.media.gallery[lbI];
  d.innerHTML = `<div class="stage"><img src="${shotSrc(lbG, s)}" alt="${esc(s.cap)}" width="${s.w}" height="${s.h}"></div>
    <button class="ibtn x" type="button" data-lbx aria-label="Fechar">${icon('x')}</button>
    <button class="ibtn pv" type="button" data-lbm="-1" aria-label="Imagem anterior">${icon('chev-l')}</button>
    <button class="ibtn nx" type="button" data-lbm="1" aria-label="Próxima imagem">${icon('chev-r')}</button>
    <p class="cap"><span class="kind ${esc(s.kind)}">${esc(KIND_LABEL[s.kind])}</span> ${esc(s.cap)} · ${lbI + 1} de ${lbG.media.gallery.length} · origem: ${esc(s.from)}</p>`;
  d.querySelector('[data-lbx]').focus();
}
export function lbMove(n) { if (!lbG) return; lbI = (lbI + n + lbG.media.gallery.length) % lbG.media.gallery.length; drawLb(); }
