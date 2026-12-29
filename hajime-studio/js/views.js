// Telas do site. Cada função devolve HTML (com dados escapados) e, quando precisa, um "mount" para ligar eventos.
import { esc, icon, fdate, fdateLong, norm, plural, today, daysBetween, pdate, store, stem } from './util.js';
import { DB, GENRES, COLLECTIONS, pic, shotSrc, KIND_LABEL, liveRepo } from './data.js';
import { lib } from './state.js';
import { card, rail, tile, spot, genreChip, statusChip, liveChip, missingLine, statusLegend, favBtn, playBtn, ghBtn, miniRow, commitsLabel } from './ui.js';
import { md } from './md.js';
import { L, EN, LOCALE, tGenre, tStatus, tPlatform, tKind } from './i18n.js';

const main = () => DB.games.filter((g) => g.kind === 'jogo');
const protos = () => DB.games.filter((g) => g.kind === 'prototipo');
const byUpdated = (a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'pt');
const allCommits = () => DB.games.reduce((n, g) => n + g.gh.commitCount, 0);

// =============== INÍCIO ===============
export function home() {
  const feat = [...main()].filter((g) => g.media.banner).sort(byUpdated).slice(0, 6);
  const slides = feat.map((g, i) => `
    <div class="slide ${i === 0 ? 'on' : ''}" role="group" aria-roledescription="${L('destaque', 'slide')}" aria-label="${i + 1} ${L('de', 'of')} ${feat.length}: ${esc(g.title)}" data-accent="${esc(g.theme.accent || '#ff5a3c')}" ${i ? 'aria-hidden="true"' : ''}>
      ${pic(g, 'banner', { alt: '', eager: i === 0 })}
      <div class="info"><div class="wrap"><div>
        <div class="kicker">${genreChip(g)}${statusChip(g)}${g.platforms.map((p) => `<span class="chip">${esc(tPlatform(p))}</span>`).join('')}</div>
        ${g.media.logo ? `${pic(g, 'logo', { cls: 'logoimg', alt: g.title, eager: i === 0 })}<h2 class="sr">${esc(g.title)}</h2>` : `<h2>${esc(g.title)}</h2>`}
        <p>${esc(g.tagline)}. ${esc(g.mood)}.</p>
        <div class="acts">${playBtn(g)}<a class="btn" href="#${esc(g.id)}" ${i ? 'tabindex="-1"' : ''}>${icon('info')}${L('Conhecer o jogo', 'About the game')}</a></div>
      </div></div></div>
      <span class="cred">${esc(KIND_LABEL[g.media.banner.kind] || '')}: ${esc(g.media.banner.cap)}</span>
    </div>`).join('');
  const hero = `<section class="hero" id="hero" aria-label="${L('Jogos em destaque', 'Featured games')}" style="--hero-accent:${esc(feat[0]?.theme.accent || '#ff5a3c')}">
    ${slides}<div class="glow"></div>
    <div class="ctl"><div class="dots" role="tablist" aria-label="${L('Escolher destaque', 'Choose a featured game')}">${feat.map((g, i) => `<button type="button" role="tab" data-slide="${i}" aria-current="${i === 0}" aria-label="${esc(g.title)}"></button>`).join('')}</div>
      <button class="ibtn" type="button" data-hero="-1" aria-label="${L('Destaque anterior', 'Previous featured game')}">${icon('chev-l')}</button>
      <button class="ibtn" type="button" data-hero="pause" aria-label="${L('Pausar rotação automática', 'Pause automatic rotation')}">${icon('pause')}</button>
      <button class="ibtn" type="button" data-hero="1" aria-label="${L('Próximo destaque', 'Next featured game')}">${icon('chev-r')}</button></div></section>`;

  const playable = DB.games.filter((g) => g.play).sort(byUpdated);
  const tops = DB.games.filter((g) => g.top).sort(byUpdated);
  const recent = [...DB.games].sort(byUpdated).slice(0, 10);
  const g = (name) => main().filter((x) => x.genre === name).sort(byUpdated);
  const rpg = [...g('RPG'), ...g('Plataforma'), ...g('Party')];
  const mobile = main().filter((x) => x.platforms.includes('Celular')).sort(byUpdated);
  const estr = g('Estratégia')[0];
  const cols = Object.entries(COLLECTIONS).map(([k, c]) => {
    const list = DB.games.filter((x) => x.collections.includes(k));
    return list.length ? `<a class="tile" href="#colecao-${k}">${pic(list[0], 'banner', { sizes: '(max-width:700px) 100vw, 420px' })}<div class="cap"><b>${esc(c.title)}</b><small>${plural(list.length, L('jogo', 'game'), L('jogos', 'games'))} · ${esc(c.text)}</small></div></a>` : '';
  }).join('');
  const posts = timeline().slice(0, 4);
  const studio = DB.studio;
  return { html: `<div class="view"><h1 class="sr">${esc(studio.name || 'HAJIME GAME STUDIO')}: ${L('jogos independentes', 'independent games')}</h1>${hero}
    ${tops.length ? rail(L('Prontos para jogar', 'Ready to play'), L('Os jogos mais completos do estúdio, escolhidos pelo criador. Abrem em nova aba.', "The studio's most complete games, picked by the creator. They open in a new tab."), tops.map((x) => card(x)), { more: '#prontos', moreLabel: L('Ver os prontos', 'See them all') }) : ''}
    ${ebookBand()}
    ${rail(L('Jogue agora, de graça', 'Play now, for free'), L('Versões para jogar no navegador. Abrem em nova aba.', 'Versions you can play in the browser. They open in a new tab.'), playable.map((x) => card(x)), { more: '#jogar', moreLabel: L('Todos os jogáveis', 'All playable games') })}
    ${rail(L('Atualizados recentemente', 'Recently updated'), L('Pela data da última alteração registrada no catálogo.', 'By the date of the last change recorded in the catalog.'), recent.map((x) => card(x)), { more: '#jogos', moreLabel: L('Ver catálogo', 'See the catalog') })}
    <section class="sec band reveal"><div class="wrap">
      <div class="sec-h"><div><h2>${L('Descubra um jogo', 'Discover a game')}</h2><p>${L('Sorteie um jogo do catálogo ou abra a vitrine em tela cheia.', 'Pick a random game from the catalog or open the full-screen showcase.')}</p></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" type="button" data-random>${icon('shuffle')}${L('Descubra um jogo aleatório', 'Discover a random game')}</button><button class="btn" type="button" data-showcase>${icon('film')}${L('Modo vitrine', 'Showcase mode')}</button><a class="btn" href="#comparar">${icon('compare')}${L('Comparar jogos', 'Compare games')}</a></div>
    </div></section>
    ${rail(L('RPG e aventura', 'RPG and adventure'), L('Mundos para explorar, criaturas e histórias.', 'Worlds to explore, creatures and stories.'), rpg.map((x) => card(x)), { more: '#genero-rpg', moreLabel: L('Ver RPGs', 'See RPGs') })}
    ${rail(L('Ação', 'Action'), L('Combate, reflexo e táticas.', 'Combat, reflexes and tactics.'), g('Ação').map((x) => tile(x)), { wide: true, more: '#genero-acao', moreLabel: L('Ver ação', 'See action games') })}
    ${rail(L('Esportes', 'Sports'), L('Tênis, tênis de mesa e futebol de praia.', 'Tennis, table tennis and beach soccer.'), g('Esporte').map((x) => card(x)), { more: '#genero-esporte', moreLabel: L('Ver esportes', 'See sports games') })}
    ${rail(L('Corrida', 'Racing'), L('Karts e pranchas na neve.', 'Karts and snowboards.'), g('Corrida').map((x) => tile(x)), { wide: true })}
    ${estr ? `<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>${L('Estratégia', 'Strategy')}</h2><p>${L('Decisões no lugar dos reflexos.', 'Decisions instead of reflexes.')}</p></div></div>${spot(estr)}</div></section>` : ''}
    ${rail(L('Jogos para celular', 'Mobile games'), L('Têm controles de toque segundo a documentação de cada jogo.', "They have touch controls, according to each game's documentation."), mobile.map((x) => card(x)), { more: '#como-jogar-no-celular', moreLabel: L('Como jogar no celular', 'How to play on mobile') })}
    <section class="sec reveal"><div class="wrap"><div class="sec-h"><div><h2>${L('Coleções', 'Collections')}</h2><p>${L('Agrupadas pelo que os jogos têm em comum.', 'Grouped by what the games have in common.')}</p></div></div><div class="tiles">${cols}</div></div></section>
    <section class="sec band reveal"><div class="wrap"><div class="sec-h"><div><h2>${L('Experiências e protótipos', 'Experiments and prototypes')}</h2><p>${L('Testes técnicos e experimentos. Alguns dá para jogar, mas não são jogos completos.', "Technical tests and experiments. Some can be played, but they aren't complete games.")}</p></div><a class="more" href="#prototipos">${L('Ver protótipos', 'See prototypes')}${icon('chev-r')}</a></div><div class="tiles">${protos().map((x) => tile(x, x.tagline)).join('')}</div></div></section>
    <section class="sec reveal"><div class="wrap"><div class="sec-h"><div><h2>${L('Diário de desenvolvimento', 'Development log')}</h2><p>${L('O que mudou nos jogos, tirado do histórico real dos repositórios.', "What changed in the games, taken from the repositories' real history. Commit messages are shown as written, not translated.")}</p></div><a class="more" href="#devlog">${L('Abrir o devlog', 'Open the devlog')}${icon('chev-r')}</a></div>
      <div class="feed">${posts.map(postHtml).join('')}</div></div></section>
    <section class="sec band reveal"><div class="wrap about-h">
      <div><h2 style="font-size:var(--t-2xl)">${L('Conheça o criador', 'Meet the creator')}</h2><p style="color:var(--ink-2);margin-top:12px;max-width:60ch">${esc(studio.creator || '')} ${L(`cria jogos independentes e projetos digitais. São ${main().length} jogos e ${protos().length} protótipos, com ${allCommits().toLocaleString(LOCALE)} commits registrados, todos com código aberto no GitHub.`, `makes independent games and digital projects. That's ${main().length} games and ${protos().length} prototypes, with ${allCommits().toLocaleString(LOCALE)} recorded commits, all open source on GitHub.`)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn" href="#sobre">${icon('info')}${L('Sobre o estúdio', 'About the studio')}</a><a class="btn" href="#desenvolvimento">${icon('code')}${L('Como os jogos são feitos', 'How the games are made')}</a></div></div>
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
  const setPaused = (p) => { paused = p; pauseBtn.innerHTML = icon(p ? 'play' : 'pause', p ? 'fill' : ''); pauseBtn.setAttribute('aria-label', p ? L('Retomar rotação automática', 'Resume automatic rotation') : L('Pausar rotação automática', 'Pause automatic rotation')); };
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
  jogos: { title: L('Todos os jogos', 'All games'), text: L('Jogos e protótipos do estúdio. Combine os filtros à vontade.', 'Games and prototypes from the studio. Mix the filters as you like.') },
  jogar: { title: L('Jogar agora', 'Play now'), text: L('Jogos com versão para jogar no navegador. Os que não estão finalizados podem mudar ou ter falhas.', "Games with a version you can play in the browser. The ones that aren't finished may change or have bugs."), f: { online: true } },
  prontos: { title: L('Prontos para jogar', 'Ready to play'), text: L('Os jogos mais completos do estúdio, escolhidos pelo criador. Ainda podem receber atualizações.', "The studio's most complete games, picked by the creator. They may still get updates."), f: { top: true } },
  'em-desenvolvimento': { title: L('Em desenvolvimento', 'In development'), text: L('Jogos com status em andamento (amarelo).', 'Games with an in-progress status (yellow).'), f: { color: 'amarelo' } },
  prototipos: { title: L('Protótipos', 'Prototypes'), text: L('Experimentos técnicos que deram origem a outros projetos ou testaram ideias.', 'Technical experiments that led to other projects or tested ideas.'), f: { kind: 'prototipo' } },
  celular: { title: L('Jogos para celular', 'Mobile games'), text: L('Segundo os READMEs, estes jogos têm controles de toque.', 'According to their READMEs, these games have touch controls.'), f: { plat: ['Celular'] } },
  favoritos: { title: L('Favoritos', 'Favorites'), text: L('Os jogos que você marcou com o coração. Ficam salvos só neste navegador.', 'The games you marked with the heart. They are saved only in this browser.'), f: { fav: true } },
};

function defaultFilters() { return { q: '', genre: [], plat: [], tech: [], status: [], kind: '', top: false, online: false, fav: false, recent: 0, sort: 'recentes' }; }
let F = defaultFilters();

export function catalog(route) {
  let preset = PRESETS[route];
  F = defaultFilters();
  if (route.startsWith('genero-')) {
    const gname = Object.keys(GENRES).find((k) => GENRES[k].key === route.slice(7));
    preset = { title: GENRES[gname]?.label || L('Gênero', 'Genre'), text: L(`Jogos do gênero ${gname || ''}.`, `Games in the ${tGenre(gname || '')} genre.`), f: { genre: gname ? [gname] : [] } };
  } else if (route.startsWith('colecao-')) {
    const k = route.slice(8); const c = COLLECTIONS[k];
    preset = { title: c?.title || L('Coleção', 'Collection'), text: c?.text || '', f: { col: k } };
  }
  preset = preset || PRESETS.jogos;
  if (preset === PRESETS.jogos) preset = { ...preset, text: L(`${plural(main().length, 'jogo', 'jogos')} e ${plural(protos().length, 'protótipo', 'protótipos')} do estúdio. Combine os filtros à vontade.`, `${plural(main().length, 'game', 'games')} and ${plural(protos().length, 'prototype', 'prototypes')} from the studio. Mix the filters as you like.`) };
  Object.assign(F, preset.f || {});
  // filtros vindos da URL (?g=RPG&p=Celular...) quando o site roda no GitHub Pages
  try {
    const u = new URLSearchParams(location.search);
    if (u.get('q')) F.q = u.get('q').slice(0, 60);
    ['genre', 'plat', 'tech', 'status'].forEach((k) => { const v = u.getAll(k); if (v.length) F[k] = v.slice(0, 10); });
    if (u.get('online') === '1') F.online = true;
  } catch {}
  return { html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>${esc(preset.title)}</h1><p>${esc(preset.text)}</p>${statusLegend()}${route === 'celular' ? `<p><a class="btn sm" href="#como-jogar-no-celular">${icon('phone')}${L('Como jogar no celular', 'How to play on mobile')}</a></p>` : ''}</header>
    <div class="filters" id="filters"></div>
    <div class="ctrls"><div class="l"><span class="count" id="count" aria-live="polite"></span><button class="btn sm ghost" type="button" id="clearf">${icon('x')}${L('Limpar filtros', 'Clear filters')}</button><button class="btn sm ghost" type="button" id="sharef">${icon('share')}${L('Copiar link dos filtros', 'Copy link to these filters')}</button></div>
      <div class="l"><label class="sr" for="sort">${L('Ordenar', 'Sort')}</label><select id="sort"><option value="recentes">${L('Atualizados recentemente', 'Recently updated')}</option><option value="az">${L('Nome (A a Z)', 'Name (A to Z)')}</option><option value="genero">${L('Gênero', 'Genre')}</option><option value="commits">${L('Mais commits', 'Most commits')}</option></select>
      <div class="seg" role="group" aria-label="${L('Visualização', 'View')}"><button type="button" data-view="grade" aria-label="${L('Grade', 'Grid')}">${icon('grid')}</button><button type="button" data-view="lista" aria-label="${L('Lista', 'List')}">${icon('list')}</button></div></div></div>
    <div id="results" style="margin-top:18px"></div></div></div>`, mount: (root) => mountCatalog(root, preset) };
}

function facet(name, values, key, counts, lab = (v) => v) {
  return `<div class="frow" role="group" aria-label="${esc(name)}"><b>${esc(name)}</b>${values.map((v) => `<button class="fchip" type="button" data-f="${key}" data-v="${esc(v)}" aria-pressed="${F[key].includes(v)}">${esc(lab(v))} <span class="n">${counts[v] || 0}</span></button>`).join('')}</div>`;
}
function applyFilters(list) {
  const q = norm(F.q).trim(); const favs = lib.favs(); const now = today();
  return list.filter((g) =>
    (!F.genre.length || F.genre.includes(g.genre)) &&
    (!F.plat.length || F.plat.every((p) => g.platforms.includes(p))) &&
    (!F.tech.length || F.tech.every((t) => g.tech.includes(t))) &&
    (!F.status.length || F.status.includes(g.status)) &&
    (!F.kind || g.kind === F.kind) && (!F.online || g.play) && (!F.top || g.top) && (!F.fav || favs.includes(g.id)) &&
    (!F.col || g.collections.includes(F.col)) && (!F.color || g.statusColor === F.color) &&
    (!F.recent || daysBetween(g.updated, now) <= F.recent) &&
    (!q || q.split(/\s+/).map(stem).every((w) => g.haystack.includes(w))));
}
function mountCatalog(root, preset) {
  const box = root.querySelector('#filters'); const res = root.querySelector('#results');
  const count = (k) => DB.games.reduce((m, g) => { [].concat(k === 'genre' ? g.genre : k === 'status' ? g.status : g[k === 'plat' ? 'platforms' : 'tech']).forEach((v) => (m[v] = (m[v] || 0) + 1)); return m; }, {});
  const techs = Object.entries(count('tech')).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const drawFilters = () => {
    box.innerHTML = `<div class="frow"><label class="sr" for="fq">${L('Buscar no catálogo', 'Search the catalog')}</label><input class="input" id="fq" type="search" placeholder="${L('Filtrar por nome, tecnologia ou descrição', 'Filter by name, technology or description')}" value="${esc(F.q)}" style="flex:1 1 260px">
      <button class="fchip" type="button" data-t="online" aria-pressed="${F.online}">${icon('play', 'fill')}${L('Teste online', 'Online test')}</button>
      <button class="fchip" type="button" data-t="fav" aria-pressed="${F.fav}">${icon('heart')}${L('Favoritos', 'Favorites')}</button>
      <select id="frecent" aria-label="${L('Atualização', 'Last update')}"><option value="0">${L('Qualquer data', 'Any date')}</option><option value="7" ${F.recent === 7 ? 'selected' : ''}>${L('Atualizados em 7 dias', 'Updated in the last 7 days')}</option><option value="30" ${F.recent === 30 ? 'selected' : ''}>${L('Atualizados em 30 dias', 'Updated in the last 30 days')}</option></select>
      <select id="fkind" aria-label="${L('Tipo', 'Type')}"><option value="">${L('Jogos e protótipos', 'Games and prototypes')}</option><option value="jogo" ${F.kind === 'jogo' ? 'selected' : ''}>${L('Só jogos', 'Games only')}</option><option value="prototipo" ${F.kind === 'prototipo' ? 'selected' : ''}>${L('Só protótipos', 'Prototypes only')}</option></select></div>
      ${facet(L('Gênero', 'Genre'), Object.keys(GENRES).filter((k) => DB.games.some((g) => g.genre === k)), 'genre', count('genre'), tGenre)}
      ${facet(L('Plataforma', 'Platform'), ['Navegador', 'Celular', 'PC'], 'plat', count('plat'), tPlatform)}
      ${facet('Status', [...new Set(DB.games.map((g) => g.status))], 'status', count('status'), tStatus)}
      <details ${F.tech.length ? 'open' : ''}><summary class="fchip" style="display:inline-flex">${L('Tecnologia', 'Technology')}${F.tech.length ? ` (${F.tech.length})` : ''}</summary><div style="margin-top:10px">${facet('', techs, 'tech', count('tech'))}</div></details>`;
  };
  const draw = () => {
    const list = applyFilters(DB.games).sort(F.sort === 'az' ? (a, b) => a.title.localeCompare(b.title, 'pt') : F.sort === 'genero' ? (a, b) => a.genre.localeCompare(b.genre, 'pt') || a.title.localeCompare(b.title, 'pt') : F.sort === 'commits' ? (a, b) => b.gh.commitCount - a.gh.commitCount : byUpdated);
    root.querySelector('#count').textContent = L(`${plural(list.length, 'resultado', 'resultados')} de ${DB.games.length}`, `${plural(list.length, 'result', 'results')} of ${DB.games.length}`);
    const view = lib.prefs().view;
    root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
    if (!list.length) {
      const sug = ['RPG', 'three.js', 'Celular', 'Godot', 'pixel'].map((s) => `<button class="fchip" type="button" data-sug="${s}">${s}</button>`).join(' ');
      res.innerHTML = `<div class="empty"><h3>${L('Nenhum jogo com esses filtros', 'No games match these filters')}</h3><p>${F.fav ? L('Você ainda não favoritou nenhum jogo deste recorte. Toque no coração de um card para guardar.', "You haven't added any game from this selection to your favorites yet. Tap the heart on a card to save it.") : L('Tente tirar um filtro ou buscar por outro termo.', 'Try removing a filter or searching for another term.')}</p><p><button class="btn sm" type="button" data-clear>${icon('x')}${L('Limpar filtros', 'Clear filters')}</button></p><p style="margin-top:12px">${L('Sugestões', 'Suggestions')}: ${sug}</p></div>`;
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
      navigator.clipboard?.writeText(url).then(() => import('./util.js').then((u) => u.toast(L('Link com os filtros copiado', 'Link with the filters copied')))).catch(() => import('./util.js').then((u) => u.toast(L('Copie o endereço da barra do navegador', "Copy the address from the browser's address bar"))));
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
  const gal = (m.gallery || []).map((s, i) => `<figure><button type="button" data-lb="${i}" aria-label="${L('Ampliar', 'Enlarge')}: ${esc(s.cap)}"><img src="${shotSrc(g, s, true)}" width="640" height="${Math.round(640 * s.h / s.w)}" loading="lazy" decoding="async" alt="${esc(s.cap)}"></button><figcaption><span class="kind ${esc(s.kind)}">${esc(KIND_LABEL[s.kind])}</span>${esc(s.cap)}</figcaption></figure>`).join('');
  const evo = (m.evolution || []).length ? `<h3 style="margin-top:22px;font-size:17px">${L('Evolução visual', 'Visual evolution')}</h3><p class="src">${L('Folhas de teste das versões, guardadas no repositório. Mostram o mesmo jogo em fases diferentes do desenvolvimento.', 'Test sheets from the different versions, kept in the repository. They show the same game at different stages of development.')}</p><div class="evo">${m.evolution.map((s) => `<figure><img src="${shotSrc(g, s)}" width="${s.w}" height="${s.h}" loading="lazy" alt="${esc(s.cap)}"><figcaption>${esc(s.cap)}</figcaption></figure>`).join('')}</div>` : '';
  const shareUrl = (DB.studio.siteUrl || '') + `jogo/${g.id}/`;
  const tabs = [['sobre', L('Sobre', 'About')], g.scene && ['cena', L('Cena 3D', '3D scene')], gal && ['galeria', L('Galeria', 'Gallery')], (story.length || mech.length) && ['jogo', story.length ? L(`${g.storyTitle || 'História'} e mecânicas`, `${g.storyTitle || 'Story'} and mechanics`) : L('Mecânicas', 'Mechanics')], (ctrl.length || how.length) && ['controles', L('Como jogar', 'How to play')], ['dev', L('Desenvolvimento', 'Development')], related.length && ['relacionados', L('Relacionados', 'Related')]].filter(Boolean);
  const tags = h.tags.length ? h.tags.join(', ') : null;
  const versionTxt = g.version || (tags ? h.tags.at(-1) : L('Sem versão publicada', 'No published version'));
  const html = `<div class="view">
  <header class="ghero" style="--accent:${esc(g.theme.accent || '#ff5a3c')}">
    ${pic(g, 'banner', { alt: '', eager: true })}
    <span class="cred">${esc(KIND_LABEL[m.banner?.kind] || '')}: ${esc(m.banner?.cap || '')}</span>
    <div class="wrap">
      <nav class="crumbs" aria-label="${L('Trilha', 'Breadcrumb')}"><a href="#jogos">${L('Jogos', 'Games')}</a> › <a href="#genero-${esc(g.gmeta.key)}">${esc(g.genreLabel)}</a></nav>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${genreChip(g)}${statusChip(g)}${liveChip(g)}</div>
      ${m.logo ? `${pic(g, 'logo', { cls: 'logoimg', alt: g.title, eager: true })}<h1 class="sr">${esc(g.title)}</h1>` : `<h1>${esc(g.title)}</h1>`}
      <p class="tag">${esc(g.tagline)}</p>
      <div class="acts"${g.consultOnly ? ' hidden' : ''}>${playBtn(g)}${ghBtn(g)}${favBtn(g)}
        ${g.playHidden ? '' : `<button class="ibtn" type="button" data-test="${esc(g.id)}" aria-pressed="${lib.isTest(g.id)}" aria-label="${lib.isTest(g.id) ? L('Tirar da lista para testar', 'Remove from the list to test') : L('Pôr na lista para testar', 'Add to the list to test')}">${icon('bookmark')}</button>`}
        <button class="ibtn" type="button" data-share="${esc(g.id)}" aria-label="${L('Compartilhar', 'Share')}">${icon('share')}</button></div>
    </div>
  </header>
  <nav class="gtabs" aria-label="${L('Seções do jogo', 'Game sections')}"><div class="wrap">${tabs.map(([k, l]) => `<a href="#${esc(g.id)}" data-jump="${k}">${esc(l)}</a>`).join('')}</div></nav>
  <div class="wrap gbody">
    <div>
      <section id="s-sobre"><h2>${L('Sobre o jogo', 'About the game')}</h2>${missingLine(g)}<div class="prose"><p style="font-size:18px;color:var(--ink)">${esc(g.description)}</p>${intro ? md(intro.md) : ''}</div>${intro ? repoNote() : ''}
        ${g.play ? `<p class="src">${icon('info')} ${g.statusColor === 'verde' ? L('O botão Jogar abre a versão publicada pelo estúdio.', 'The Play button opens the version published by the studio.') : L('Este jogo ainda não está finalizado: o botão Jogar abre uma versão de teste, que pode mudar ou ter falhas.', "This game isn't finished yet: the Play button opens a test build, which may change or have bugs.")} ${L('O catálogo funciona offline; os jogos dependem de cada site.', 'The catalog works offline; the games depend on their own sites.')}</p>` : `<p class="src">${L('Este jogo não tem versão para jogar disponível no momento.', 'This game has no playable version available right now.')}${g.hideCode ? '' : L(' O código está no GitHub.', ' The code is on GitHub.')}</p>`}</section>
      ${g.scene ? `<section id="s-cena"><h2>${L('Assista à cena', 'Watch the scene')}</h2>
        <div class="scene" data-scene="${esc(g.scene)}" data-title="${esc(g.title)}">${pic(g, 'banner', { alt: '' })}
          <button class="btn primary" type="button" data-scene-play>${icon('play', 'fill')}${L('Assistir à cena 3D', 'Watch the 3D scene')}</button></div>
        <p class="src">${icon('info')} ${L('Cena em three.js rodando no navegador. Precisa de internet e de uma placa de vídeo com WebGL; use o som e mova o mouse para olhar em volta.', 'A three.js scene running in the browser. It needs an internet connection and a graphics card with WebGL; turn the sound on and move the mouse to look around.')} <button class="linkbtn" type="button" data-scene-full>${L('Tela cheia', 'Full screen')}</button></p></section>` : ''}
      ${gal ? `<section id="s-galeria"><h2>${L('Galeria', 'Gallery')}</h2><div class="gal">${gal}</div>${evo}<p class="src">${L('Imagens tiradas dos repositórios ou capturadas rodando o próprio jogo. Cada uma indica se é captura de gameplay, tela do jogo ou arte.', 'Images taken from the repositories or captured by running the game itself. Each one says whether it is a gameplay capture, a game screen or artwork.')}</p></section>` : ''}
      ${story.length || mech.length ? `<section id="s-jogo"><h2>${story.length ? L(`${esc(g.storyTitle || 'História')} e mecânicas`, `${esc(g.storyTitle || 'Story')} and mechanics`) : L('Mecânicas', 'Mechanics')}</h2><div class="prose">${sec(story)}${sec(mech)}</div>${g.story ? L('<p class="src">Resumo escrito a partir dos documentos do repositório do jogo.</p>', "<p class=\"src\">Summary written from the documents in the game's repository.</p>") : ''}${!g.story || mech.length ? srcNote(h) : ''}</section>` : ''}
      ${ctrl.length || how.length ? `<section id="s-controles"><h2>${L('Como jogar', 'How to play')}</h2><div class="prose">${sec(how)}${sec(ctrl)}</div>${srcNote(h)}</section>` : ''}
      <section id="s-dev"><h2>${L('Desenvolvimento', 'Development')}</h2>${ebookNote(g)}${devBlock(g)}${state.length ? `<div class="prose" style="margin-top:14px">${sec(state)}</div>${repoNote()}` : ''}</section>
      ${g.hideCode || g.consultOnly ? '' : `<section><h2>Feedback</h2><p style="color:var(--ink-2)">${L('Encontrou um problema ou tem uma ideia? Abra uma issue no repositório do jogo (precisa de conta no GitHub).', "Found a problem or have an idea? Open an issue in the game's repository (you need a GitHub account).")}</p>${feedbackBtn(g)}</section>`}
      ${related.length ? `<section id="s-relacionados"><h2>${L('Jogos relacionados', 'Related games')}</h2><div class="grid">${related.slice(0, 4).map((x) => card(x)).join('')}</div></section>` : ''}
    </div>
    <aside><div class="facts"><dl>
      <dt>${L('Gênero', 'Genre')}</dt><dd>${esc(g.genreLabel)}</dd>
      <dt>Status</dt><dd>${esc(g.statusLabel)}</dd>
      ${g.missing ? `<dt>${L('O que falta', "What's missing")}</dt><dd>${esc(g.missing)}</dd>` : ''}
      <dt>${L('Versão', 'Version')}</dt><dd>${esc(versionTxt)}</dd>
      <dt>${L('Plataformas', 'Platforms')}</dt><dd>${g.platforms.map((p) => esc(tPlatform(p))).join(', ')}</dd>
      <dt>${L('Tecnologia', 'Technology')}</dt><dd>${g.tech.map(esc).join(', ')}</dd>
      <dt>${L('Atualizado', 'Updated')}</dt><dd>${fdateLong(g.updated)}</dd>
      <dt>Commits</dt><dd>${h.commitCount.toLocaleString(LOCALE)}</dd>
      <dt>${L('Início', 'Started')}</dt><dd>${fdateLong(h.firstCommit)}</dd>
      ${h.license ? `<dt>${L('Licença', 'License')}</dt><dd>${esc(h.license)}</dd>` : ''}
      <dt>${L('Teste online', 'Online test')}</dt><dd>${g.play ? L('Sim', 'Yes') : L('Não confirmado', 'Not confirmed')}</dd>
      <dt>Live</dt><dd id="live-gh" class="src" style="margin:0">${L('dados de', 'data from')} ${fdate((DB.generatedAt || '').slice(0, 10))}</dd>
    </dl><div class="acts"${g.consultOnly ? ' hidden' : ''}>${g.playHidden ? '' : `${playBtn(g, 'btn primary', L('Jogar versão de teste', 'Play test build'))}${ghBtn(g, 'btn', L('Código no GitHub', 'Code on GitHub'))}${g.links.map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${icon('external')}${esc(l.label)}</a>`).join('')}`}
      <a class="btn ghost" href="#comparar" data-cmp="${esc(g.id)}">${icon('compare')}${L('Comparar', 'Compare')}</a></div></div></aside>
  </div></div>`;
  return {
    html, title: `${g.title} · ${DB.studio.name}`, desc: g.tagline, img: `assets/games/${g.id}/og.jpg`,
    mount(root) {
      liveRepo(g).then((v) => { const el = root.querySelector('#live-gh'); if (v && el) el.textContent = L(`GitHub: última alteração em ${fdate(v.pushedAt)}`, `GitHub: last change on ${fdate(v.pushedAt)}`); });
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
const srcNote = (h) => h.readmePath ? `<p class="src">${L('Trecho do README do repositório.', "From the game's repository README. Not translated.")} <a href="${esc(h.readmePath)}" target="_blank" rel="noopener">${L('Ler o README completo', 'Read the full README')}</a></p>` : repoNote();
// Aviso só em inglês: o texto ao lado vem do repositório do jogo e não foi traduzido. Em português não mostra nada.
const repoNote = () => (EN ? '<p class="src">From the game\'s repository. Not translated.</p>' : '');
const feedbackBtn = (g) => {
  if (!g.repoUrl || g.repoName === 'Claude') return `<a class="btn" href="https://github.com/jaapa07/Claude/issues/new?title=${encodeURIComponent('Feedback: ' + g.title)}" target="_blank" rel="noopener">${icon('github')}${L('Enviar feedback', 'Send feedback')}</a>`;
  const u = `https://github.com/jaapa07/${encodeURIComponent(g.repoName)}/issues/new?title=${encodeURIComponent('Feedback: ' + g.title)}&body=${encodeURIComponent(L('Enviado pelo catálogo HAJIME GAME STUDIO.\n\nO que aconteceu ou o que você sugere:\n', 'Sent from the HAJIME GAME STUDIO catalog.\n\nWhat happened, or what do you suggest:\n'))}`;
  return `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${icon('github')}${L('Enviar feedback', 'Send feedback')}</a>`;
};

/** Bloco "Desenvolvimento" de um jogo: linha do tempo, origens, documentos e commits recentes. */
function devBlock(g, { short = false } = {}) {
  const h = g.gh;
  if (!h.commitCount) return L('<p>Sem histórico de commits disponível.</p>', '<p>No commit history available.</p>');
  const days = Math.max(1, daysBetween(h.firstCommit, h.lastCommit) + 1);
  const docs = h.docs.filter((d) => !/^(README|LEIA-ME)$/i.test(d.name));
  const spec = docs.filter((d) => /PROMPT|SPEC|GDD|CONTRATO|BRIEF/i.test(d.name));
  const qa = docs.filter((d) => /QA|TEST|RELATORIO|REVISAO/i.test(d.name));
  const steps = [
    h.origins.length ? `${L('Começou em', 'It started in')} ${h.origins.map((o) => `<a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.label)}</a> (${commitsLabel(o.commitCount)} ${L('a partir de', 'since')} ${fdate(o.firstCommit)})`).join(L(' e ', ' and '))}${g.repoName !== 'Claude' ? ` ${L('e depois ganhou o repositório próprio', 'and later got its own repository,')} <a href="https://github.com/jaapa07/${esc(g.repoName)}" target="_blank" rel="noopener">${esc(g.repoName)}</a>` : ''}.` : '',
    spec.length ? `${L('Foi especificado em', 'It was specified in')} ${spec.map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}</a>`).join(', ')} ${L('antes de ser construído.', 'before it was built.')}` : '',
    qa.length ? `${L('Os testes e revisões estão registrados em', 'Tests and reviews are recorded in')} ${qa.map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}</a>`).join(', ')}.` : '',
    h.tags.length ? `${L('Versões marcadas no repositório', 'Versions tagged in the repository')}: ${h.tags.map(esc).join(', ')}.` : '',
  ].filter(Boolean);
  const list = h.commits.slice(0, short ? 5 : 12).map((c) => `<li style="--c:${esc(g.theme.accent || '#ff5a3c')}"><time datetime="${esc(c.d)}">${fdate(c.d)}</time>${esc(c.s)}${c.o ? ` <span class="o">· ${esc(c.o)}</span>` : ''}</li>`).join('');
  return `<div class="kpis" style="margin-top:0">
      <div class="kpi"><b>${h.commitCount.toLocaleString(LOCALE)}</b><span>${L('commits registrados', 'recorded commits')}</span></div>
      <div class="kpi"><b>${days}</b><span>${L(`${days === 1 ? 'dia' : 'dias'} entre o primeiro e o último commit`, `${days === 1 ? 'day' : 'days'} between the first and last commit`)}</span></div>
      <div class="kpi"><b>${EN ? fdate(h.firstCommit).split(',')[0] : fdate(h.firstCommit).slice(0, 5)}</b><span>${L('primeiro commit', 'first commit')}</span></div>
      <div class="kpi"><b>${docs.length}</b><span>${L('documentos de projeto', 'project documents')}</span></div></div>
    ${steps.length ? `<div class="prose"><p>${steps.join(' ')}</p></div>` : ''}
    <h3 style="font-size:16px;margin:18px 0 10px">${L('Últimos commits', 'Latest commits')}</h3><ol class="tl">${list}</ol>
    ${docs.length ? `<h3 style="font-size:16px;margin:18px 0 10px">${L('Documentos do projeto', 'Project documents')}</h3><div class="docs">${docs.map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${icon('file')}${esc(d.name)}</a>`).join('')}</div>` : ''}
    <p class="src">${L(`Fonte: histórico Git público (${esc(DB.ghSource)}), gerado em ${fdate((DB.generatedAt || '').slice(0, 10))}. As mensagens de commit aparecem como foram escritas.`, `Source: public Git history (${esc(DB.ghSource)}), generated on ${fdate((DB.generatedAt || '').slice(0, 10))}. Commit messages and document names come from the game's repository as they were written. Not translated.`)}</p>`;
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
    <header class="page-h"><h1>${L('Como os jogos são feitos', 'How the games are made')}</h1>
    <p>${L('Esta aba explica o desenvolvimento de cada jogo com o que está registrado nos repositórios: quando começou, onde nasceu, quais documentos guiaram a construção, como foi testado e o que mudou nos últimos commits. Nada aqui é estimado.', 'This tab explains how each game was developed using what is recorded in the repositories: when it started, where it began, which documents guided the build, how it was tested and what changed in the latest commits. Nothing here is estimated.')}</p></header>
    <div class="kpis">
      <div class="kpi"><b>${allCommits().toLocaleString(LOCALE)}</b><span>${L(`commits em ${DB.games.length} projetos`, `commits across ${DB.games.length} projects`)}</span></div>
      <div class="kpi"><b>${span + 1}</b><span>${L(`dias, de ${fdate(first)} a ${fdate(last)}`, `days, from ${fdate(first)} to ${fdate(last)}`)}</span></div>
      <div class="kpi"><b>${specN}</b><span>${L('jogos com especificação escrita (prompt mestre, GDD ou spec)', 'games with a written specification (master prompt, GDD or spec)')}</span></div>
      <div class="kpi"><b>${docsN}</b><span>${L('documentos de projeto publicados', 'published project documents')}</span></div>
    </div>
    <section class="sec" style="padding-top:8px"><div class="sec-h"><div><h2>${L('O processo', 'The process')}</h2><p>${L('As etapas que aparecem nos repositórios, na ordem em que acontecem.', 'The steps that show up in the repositories, in the order they happen.')}</p></div></div>
    <div class="steps">
      <div class="step">${icon('file')}<h3>${L('1. Especificação', '1. Specification')}</h3><p>${L('O jogo começa num documento: prompt mestre, GDD ou spec, com regras, gênero, escopo e critérios de aceite. Vários exigem que tudo seja original.', 'A game starts as a document: a master prompt, GDD or spec, with rules, genre, scope and acceptance criteria. Several of them require everything to be original.')}</p></div>
      <div class="step">${icon('code')}<h3>${L('2. Construção com IA', '2. Building with AI')}</h3><p>${L('O código é escrito com o Claude Code em branches próprias (claude/…). Quando o projeto cresce, ganha um repositório só dele.', 'The code is written with Claude Code in dedicated branches (claude/…). When a project grows, it gets a repository of its own.')}</p></div>
      <div class="step">${icon('check')}<h3>${L('3. Testes e revisão', '3. Testing and review')}</h3><p>${L('Relatórios de QA, testes automatizados e capturas de tela registram o que foi verificado e o que ainda falta.', 'QA reports, automated tests and screenshots record what was checked and what is still missing.')}</p></div>
      <div class="step">${icon('globe')}<h3>${L('4. Publicação', '4. Publishing')}</h3><p>${L('Versões de teste vão para o GitHub Pages ou viram executáveis. Cada jogo mostra seu status: verde finalizado ou versionado, amarelo em andamento, vermelho em testes ou parado.', 'Test builds go to GitHub Pages or become executables. Each game shows its status: green for finished or versioned, yellow for in progress, red for testing or on hold.')}</p></div>
      <div class="step">${icon('refresh')}<h3>${L('5. Iteração', '5. Iteration')}</h3><p>${L('Cada mudança vira um commit. O devlog e as linhas do tempo abaixo mostram esse histórico.', 'Every change becomes a commit. The devlog and the timelines below show that history.')}</p></div>
    </div></section>
    </div>${ebookBand()}<div class="wrap">
    <section class="sec"><div class="sec-h"><div><h2>${L('Linha do tempo dos projetos', 'Project timeline')}</h2><p>${L('Cada barra vai do primeiro ao último commit. Toque para abrir o desenvolvimento do jogo.', "Each bar runs from the first to the last commit. Tap one to open that game's development.")}</p></div></div>
    <div class="gantt"><div class="axis"><span></span><div><span>${fdate(first)}</span><span>${fdate(last)}</span></div><span style="text-align:right">commits</span></div>
    ${gs.map((g) => `<a class="row" href="#${esc(g.id)}" data-jumpdev style="--c1:${esc(g.theme.a || '#888')};--c2:${esc(g.theme.accent || '#fff')}"><span>${esc(g.title)}</span><span class="lane"><span class="bar" style="left:${pos(g.gh.firstCommit).toFixed(2)}%;width:${Math.max(1.2, pos(g.gh.lastCommit) - pos(g.gh.firstCommit)).toFixed(2)}%"></span></span><span class="n">${g.gh.commitCount}</span></a>`).join('')}
    </div></section>
    <section class="sec"><div class="sec-h"><div><h2>${L('Ritmo de trabalho', 'Work pace')}</h2><p>${L(`Commits por dia somando todos os projetos. O dia mais movimentado foi ${busiest ? `${fdate(busiest[0])}, com ${busiest[1]} commits` : '—'}.`, `Commits per day across all projects. The busiest day was ${busiest ? `${fdate(busiest[0])}, with ${busiest[1]} commits` : '—'}.`)}</p></div></div>
      <div class="heat" role="img" aria-label="${L('Mapa de calor de commits por dia', 'Heat map of commits per day')}">${cells.join('')}</div>
      <p class="src">${L('Contagem a partir dos últimos 80 commits de cada projeto que o catálogo guarda.', 'Counted from the last 80 commits of each project that the catalog keeps.')}</p></section>
    <section class="sec"><div class="sec-h"><div><h2>${L('Tecnologias mais usadas', 'Most used technologies')}</h2><p>${L('Quantos projetos usam cada tecnologia, segundo o catálogo.', 'How many projects use each technology, according to the catalog.')}</p></div></div>
      <div class="gantt">${topTech.map(([t, n]) => `<div class="row" style="--c1:var(--brand);--c2:var(--brand-2)"><span>${esc(t)}</span><span class="lane"><span class="bar" style="left:0;width:${(n / tmax * 100).toFixed(1)}%"></span></span><span class="n">${n}</span></div>`).join('')}</div></section>
    <section class="sec"><div class="sec-h"><div><h2>${L('Desenvolvimento jogo a jogo', 'Development, game by game')}</h2><p>${L('Origem, documentos e últimos commits de cada projeto.', "Origin, documents and latest commits of each project. Commit messages come from the games' repositories and are not translated.")}</p></div></div>
      <div class="devcards">${[...DB.games].sort(byUpdated).map(devCard).join('')}</div></section>
  </div></div>`;
  return { html };
}
function devCard(g) {
  const h = g.gh; const docs = h.docs.filter((d) => !/^(README|LEIA-ME)$/i.test(d.name));
  return `<article class="devcard"><header>${pic(g, 'thumb', { alt: '' })}<div><h3><a href="#${esc(g.id)}">${esc(g.title)}</a></h3><small>${commitsLabel(h.commitCount)} · ${fdate(h.firstCommit)} ${L('a', 'to')} ${fdate(h.lastCommit)}</small></div></header>
  <div class="b">
    ${h.origins.length ? `<div>${icon('branch')} ${L('Origem', 'Origin')}: ${h.origins.map((o) => `<a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.label)}</a>`).join(', ')}</div>` : ''}
    ${docs.length ? `<div class="docs">${docs.slice(0, 5).map((d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}</a>`).join('')}${docs.length > 5 ? `<a href="#${esc(g.id)}">+${docs.length - 5}</a>` : ''}</div>` : L('<div>Sem documentos de projeto além do README.</div>', '<div>No project documents besides the README.</div>')}
    <details><summary>${L('Últimos commits', 'Latest commits')}</summary><ul>${h.commits.slice(0, 6).map((c) => `<li><time datetime="${esc(c.d)}">${fdate(c.d)}</time> · ${esc(c.s)}</li>`).join('')}</ul></details>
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
  if (p.manual) return `<article class="post manual"><time datetime="${esc(p.date)}">${fdate(p.date)}<br><span class="kind">${esc(tKind(p.type))}</span></time><div><h3>${esc(p.title)}</h3><div class="prose">${md(p.body)}</div>${p.links.length ? `<p>${p.links.map((l) => `<a class="btn sm" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' ')}</p>` : ''}</div></article>`;
  const cs = p.commits;
  return `<article class="post"><time datetime="${esc(p.date)}">${fdate(p.date)}<br><span class="kind">Commits</span></time><div>
    <a class="gl" href="#${esc(g.id)}">${pic(g, 'thumb', { alt: '' })}<h3>${esc(g.title)} · ${commitsLabel(cs.length)}</h3></a>
    <ul>${cs.slice(0, 5).map((c) => `<li>${esc(c.s)}</li>`).join('')}${cs.length > 5 ? `<li>${L(`e mais ${cs.length - 5}`, `and ${cs.length - 5} more`)}</li>` : ''}</ul></div></article>`;
}
export function devlog() {
  const items = timeline();
  const months = [...new Set(items.map((p) => p.date.slice(0, 7)))];
  let page = 1; const per = 25;
  return { html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>${L('Diário de desenvolvimento', 'Development log')}</h1><p>${L('Atualizações reais dos jogos, em ordem cronológica. Cada entrada automática junta os commits de um jogo num mesmo dia; as publicações do estúdio aparecem destacadas.', "Real updates to the games, in chronological order. Each automatic entry groups one game's commits from the same day; posts from the studio are highlighted. Commit messages come from the games' repositories and are not translated.")}</p></header>
    <div class="filters"><div class="frow"><b>${L('Jogo', 'Game')}</b><select id="dlg-g" aria-label="${L('Filtrar por jogo', 'Filter by game')}"><option value="">${L('Todos os jogos', 'All games')}</option>${[...DB.games].sort((a, b) => a.title.localeCompare(b.title, 'pt')).map((g) => `<option value="${esc(g.id)}">${esc(g.title)}</option>`).join('')}</select>
    <select id="dlg-m" aria-label="${L('Filtrar por mês', 'Filter by month')}"><option value="">${L('Todos os meses', 'All months')}</option>${months.map((m) => `<option value="${m}">${m.slice(5)}/${m.slice(0, 4)}</option>`).join('')}</select>
    <button class="fchip" type="button" id="dlg-man" aria-pressed="false">${L('Só publicações do estúdio', 'Studio posts only')}</button></div></div>
    <div class="feed" id="feed"></div><p style="margin-top:16px"><button class="btn" type="button" id="feedmore">${L('Carregar mais', 'Load more')}</button></p>
    <p class="src">${L('Para publicar uma nota manual, edite data/devlog.json ou rode', 'To publish a manual note, edit data/devlog.json or run')} <code>node scripts/new-post.mjs</code> ${L('(veja o README).', '(see the README).')}</p></div></div>`,
  mount(root) {
    const f = { g: '', m: '', man: false };
    const draw = () => {
      const list = items.filter((p) => (!f.g || p.game === f.g) && (!f.m || p.date.startsWith(f.m)) && (!f.man || p.manual));
      root.querySelector('#feed').innerHTML = list.length ? list.slice(0, page * per).map(postHtml).join('') : L('<div class="empty"><h3>Nada por aqui</h3><p>Nenhuma entrada com esses filtros.</p></div>', '<div class="empty"><h3>Nothing here</h3><p>No entries match these filters.</p></div>');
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
  const buy = e.url ? `<a class="btn primary" href="${esc(e.url)}" target="_blank" rel="noopener" data-ebook-buy>${icon('book')}${L('Conhecer o e-book na', 'See the e-book on')} ${esc(e.store)}${icon('external')}</a>` : '';
  const more = page ? '' : `<a class="btn" href="#ebook">${icon('info')}${L('Ver o que tem no e-book', "See what's in the e-book")}</a>`;
  const soon = e.url ? '' : `<p class="ebk-soon">${icon('clock')}${L(`Link de compra na ${esc(e.store)} em breve.`, `Purchase link on ${esc(e.store)} coming soon.`)}</p>`;
  // Em inglês, avisa que o e-book é escrito em português (não existe edição em inglês).
  const lang = EN ? `<p class="ebk-soon">${icon('info')}The e-book is written in Portuguese.</p>` : '';
  return `${buy || more ? `<div class="ebk-cta">${buy}${more}</div>` : ''}${soon}${lang}`;
}
function ebookMosaic(e) {
  return `<div class="ebk-grid" aria-label="${L('Jogos que aparecem no e-book', 'Games featured in the e-book')}">${e.games.map((id) => { const g = DB.byId[id]; return `<a href="#${esc(id)}" class="ebk-tile">${pic(g, 'banner', { sizes: '(max-width:700px) 50vw, 300px' })}<span>${esc(g.title)}</span></a>`; }).join('')}</div>`;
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
  return `<aside class="ebk-note">${icon('book')}<div><b>${L(`Este jogo está no e-book "${esc(e.title)}"`, `This game is in the e-book "${esc(e.title)}" (written in Portuguese)`)}</b><p>${L('Como ele foi feito com IA, as ferramentas usadas e o que deu errado no caminho.', 'How it was made with AI, the tools used and what went wrong along the way.')}</p><p><a href="#ebook">${L('Conhecer o e-book', 'About the e-book')}</a>${e.url ? ` · <a href="${esc(e.url)}" target="_blank" rel="noopener" data-ebook-buy>${L('Comprar na', 'Buy on')} ${esc(e.store)}</a>` : ''}</p></div></aside>`;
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
      ${e.topics.length ? `<section class="sec"><div class="sec-h"><div><h2>${L('O que o e-book cobre', 'What the e-book covers')}</h2><p>${L('Os assuntos que o próprio e-book anuncia.', 'The topics the e-book itself lists.')}</p></div></div>
        <ul class="ebk-topics">${e.topics.map((t, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</li>`).join('')}</ul></section>` : ''}
      <section class="sec"><div class="sec-h"><div><h2>${L('Os jogos do e-book', 'The games in the e-book')}</h2><p>${L('Abra cada um para ver capturas, histórico de commits e, quando houver, a versão de teste.', 'Open each one to see screenshots, commit history and, when available, the test build.')}</p></div></div>
        <div class="grid">${games.map((g) => card(g)).join('')}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>${L('Veja o processo antes de comprar', 'See the process before you buy')}</h2><p>${L('A aba Desenvolvimento mostra, com os dados dos repositórios, como cada jogo foi construído.', 'The Development tab uses data from the repositories to show how each game was built.')}</p></div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#desenvolvimento">${icon('code')}${L('Como os jogos são feitos', 'How the games are made')}</a><a class="btn" href="#devlog">${icon('clock')}${L('Diário de desenvolvimento', 'Development log')}</a></div></section>
    </div></div>` };
}

// =============== SOBRE ===============
export function about() {
  const s = DB.studio;
  const techs = [...new Set(DB.games.flatMap((g) => g.tech))];
  return { html: `<div class="view"><div class="wrap">
    <section class="sec about-h"><div>
      <h1 style="font-size:var(--t-2xl)">${esc(s.name)}</h1>
      <p style="font-size:19px;color:var(--ink);margin-top:16px;max-width:58ch">${L(`O estúdio de ${esc(s.creator)}, criador independente de jogos e projetos digitais.`, `The studio of ${esc(s.creator)}, an independent creator of games and digital projects.`)}</p>
      <p style="color:var(--ink-2);max-width:62ch">${L('O nome vem de <em>hajime</em>, "começo" em japonês. A marca junta um portal torii e um sol nascendo: cada projeto aqui é um começo, e todos ainda estão em produção.', 'The name comes from <em>hajime</em>, "beginning" in Japanese. The logo combines a torii gate and a rising sun: every project here is a beginning, and all of them are still in production.')}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn" href="${esc(s.github)}" target="_blank" rel="noopener">${icon('github')}GitHub</a><a class="btn" href="${esc(s.x)}" target="_blank" rel="noopener">${icon('xlogo')}${esc(s.xHandle)} ${L('no X', 'on X')}</a></div>
    </div><div class="mosaic" aria-hidden="true">${main().slice(6, 12).map((x) => pic(x, 'cover', { sizes: '160px' })).join('')}</div></section>
    <div class="kpis"><div class="kpi"><b>${main().length}</b><span>${L('jogos autorais', 'original games')}</span></div><div class="kpi"><b>${protos().length}</b><span>${L('protótipos', 'prototypes')}</span></div><div class="kpi"><b>${allCommits().toLocaleString(LOCALE)}</b><span>${L('commits públicos', 'public commits')}</span></div><div class="kpi"><b>${techs.length}</b><span>${L('tecnologias diferentes', 'different technologies')}</span></div></div>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">${L('Propósito', 'Purpose')}</h2><div class="prose"><p>${L('Fazer jogos originais que abram em qualquer lugar: no navegador do PC e do celular, muitos deles sem internet depois da primeira visita, e com o código aberto para quem quiser estudar.', 'To make original games that open anywhere: in the browser on PC and mobile, many of them offline after the first visit, with open source code for anyone who wants to study it.')}</p></div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">${L('Processo criativo e desenvolvimento com IA', 'Creative process and development with AI')}</h2><div class="prose">
      <p>${L('Os projetos começam por escrito. Vários repositórios trazem um prompt mestre, um GDD ou uma especificação com as regras do jogo, o escopo e os critérios de aceite, e só então o código é construído com inteligência artificial (Claude Code), em branches próprias. Testes, relatórios de QA e capturas registram o que foi verificado. A aba <a href="#desenvolvimento">Desenvolvimento</a> mostra esse caminho jogo a jogo.', 'Projects start in writing. Several repositories include a master prompt, a GDD or a specification with the game rules, the scope and the acceptance criteria, and only then is the code built with artificial intelligence (Claude Code), in dedicated branches. Tests, QA reports and screenshots record what was checked. The <a href="#desenvolvimento">Development</a> tab shows this path game by game.')}</p></div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">${L('Filosofia, segundo os próprios repositórios', 'Philosophy, according to the repositories themselves')}</h2><div class="steps">
      <div class="step">${icon('sparkles')}<h3>${L('Tudo original', 'Everything original')}</h3><p>${L('Clubes, ligas, personagens e facções são fictícios. As especificações proíbem copiar nomes, personagens e arte de outros jogos.', 'Clubs, leagues, characters and factions are fictional. The specifications forbid copying names, characters and art from other games.')}</p></div>
      <div class="step">${icon('phone')}<h3>${L('PC e celular', 'PC and mobile')}</h3><p>${L('A maioria roda no navegador, com controles de toque e instalação como app.', 'Most run in the browser, with touch controls and can be installed as an app.')}</p></div>
      <div class="step">${icon('check')}<h3>${L('Testado e documentado', 'Tested and documented')}</h3><p>${L('Relatórios dizem o que funciona e o que falta, inclusive quando a entrega é parcial.', "Reports say what works and what's missing, including when a delivery is partial.")}</p></div>
      <div class="step">${icon('code')}<h3>${L('Código aberto', 'Open source')}</h3><p>${L('Cada jogo tem repositório público no GitHub, com histórico completo.', 'Each game has a public repository on GitHub, with its full history.')}</p></div>
    </div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">${L('Tecnologias usadas', 'Technologies used')}</h2><div style="display:flex;flex-wrap:wrap;gap:8px">${techs.map((t) => `<a class="fchip" href="#jogos" data-tech="${esc(t)}">${esc(t)}</a>`).join('')}</div></section>
    <section class="sec"><h2 style="font-size:var(--t-xl);margin-bottom:16px">${L('Projetos autorais', 'Original projects')}</h2><div class="grid">${main().sort(byUpdated).map((g) => card(g)).join('')}</div></section>
  </div></div>` };
}

// =============== BIBLIOTECA ===============
export function library() {
  const favs = lib.favs().map((id) => DB.byId[id]).filter(Boolean);
  const tests = lib.tests().map((id) => DB.byId[id]).filter((g) => g && !g.playHidden);
  const seen = lib.seen().map((e) => ({ g: DB.byId[e.id], t: e.t })).filter((e) => e.g);
  const opened = lib.opened().map((e) => ({ g: DB.byId[e.id], t: e.t, what: e.what })).filter((e) => e.g);
  const p = lib.prefs(); const qs = lib.searches();
  const ago = (t) => new Date(t).toLocaleString(LOCALE, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const emptyP = (t) => `<p style="color:var(--mute);font-size:14.5px">${t}</p>`;
  return { html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>${L('Minha biblioteca', 'My library')}</h1><p>${L('Seus favoritos, a lista do que quer testar, o que você viu e suas preferências. Fica tudo salvo só neste navegador; nada é enviado para servidor.', "Your favorites, the list of what you want to test, what you've viewed and your preferences. Everything is saved only in this browser; nothing is sent to a server.")}</p></header>
    <section class="sec" style="padding-top:12px"><div class="sec-h"><div><h2>${L('Favoritos', 'Favorites')}</h2></div></div>${favs.length ? `<div class="grid">${favs.map((g) => card(g)).join('')}</div>` : `<div class="empty"><h3>${L('Nenhum favorito ainda', 'No favorites yet')}</h3><p>${L('Toque no coração de qualquer jogo para guardar aqui.', 'Tap the heart on any game to save it here.')}</p><p><a class="btn sm" href="#jogos">${L('Explorar o catálogo', 'Explore the catalog')}</a></p></div>`}</section>
    <div class="libgrid">
      <div class="panel"><h2>${icon('bookmark')}${L('Para testar', 'To test')}</h2>${tests.length ? `<div class="mini">${tests.map((g) => miniRow(g, g.play ? L('Tem versão de teste online', 'Has an online test build') : L('Sem teste online confirmado', 'No confirmed online test'))).join('')}</div>` : emptyP(L('Use o marcador na página de um jogo para montar sua lista.', "Use the bookmark on a game's page to build your list."))}</div>
      <div class="panel"><h2>${icon('clock')}${L('Vistos recentemente', 'Recently viewed')}</h2>${seen.length ? `<div class="mini">${seen.map((e) => miniRow(e.g, ago(e.t))).join('')}</div>` : emptyP(L('As páginas de jogo que você abrir aparecem aqui.', 'The game pages you open show up here.'))}</div>
      <div class="panel"><h2>${icon('external')}${L('Abertos pelo catálogo', 'Opened from the catalog')}</h2>${opened.length ? `<div class="mini">${opened.map((e) => miniRow(e.g, `${e.what === 'jogar' ? L('Jogar', 'Play') : 'GitHub'} · ${ago(e.t)}`)).join('')}</div>` : emptyP(L('Quando você clicar em Jogar ou GitHub, o jogo aparece aqui. O catálogo não sabe quanto tempo você jogou.', "When you click Play or GitHub, the game shows up here. The catalog doesn't know how long you played."))}</div>
      <div class="panel"><h2>${icon('search')}${L('Buscas recentes', 'Recent searches')}</h2>${qs.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${qs.map((q) => `<button class="fchip" type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><p style="margin-top:10px"><button class="btn sm ghost" type="button" data-clearq>${icon('x')}${L('Apagar histórico', 'Clear history')}</button></p>` : emptyP(L('Seu histórico de buscas aparece aqui.', 'Your search history shows up here.'))}</div>
      <div class="panel"><h2>${icon('sliders')}${L('Preferências', 'Preferences')}</h2><div class="prefs">
        <label>${L('Tema', 'Theme')}<select data-pref="theme"><option value="auto">${L('Padrão (escuro)', 'Default (dark)')}</option><option value="escuro">${L('Escuro', 'Dark')}</option><option value="claro">${L('Claro', 'Light')}</option></select></label>
        <label>${L('Catálogo', 'Catalog')}<select data-pref="view"><option value="grade">${L('Grade', 'Grid')}</option><option value="lista">${L('Lista', 'List')}</option></select></label>
        <label>${L('Densidade', 'Density')}<select data-pref="density"><option value="imersivo">${L('Imersivo', 'Immersive')}</option><option value="compacto">${L('Compacto', 'Compact')}</option></select></label>
        <label>${L('Animações', 'Animations')}<select data-pref="motion"><option value="sistema">${L('Seguir o sistema', 'Follow system setting')}</option><option value="reduzido">${L('Reduzidas', 'Reduced')}</option></select></label>
        <button class="btn sm" type="button" data-wipe>${icon('trash')}${L('Apagar todos os meus dados locais', 'Delete all my local data')}</button></div></div>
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
      ${tip ? `<div class="prose mtip">${md(tip)}</div>${repoNote()}` : ''}
      ${missingLine(g)}
      <div class="acts">${g.play ? playBtn(g, 'btn primary sm', L('Jogar no celular', 'Play on mobile')) : `<span class="mnone">${icon('info')}${L('Ainda sem versão online para abrir no celular.', 'No online version to open on mobile yet.')}</span>`}<a class="btn sm" href="#${esc(g.id)}">${icon('info')}${L('Página do jogo', 'Game page')}</a></div>
      ${secs.length ? `<details class="mdet"><summary>${L('Controles e instruções do README', 'Controls and instructions from the README')}</summary><div class="prose">${secs.map((s) => `<h4>${esc(s.title)}</h4>${md(s.md)}`).join('')}</div>${srcNote(g.gh)}</details>` : ''}
    </article>`;
  };
  return { title: `${L('Como jogar no celular', 'How to play on mobile')} · ${DB.studio.name || 'HAJIME GAME STUDIO'}`, desc: L('Passo a passo para abrir e jogar os jogos do estúdio no celular.', "Step by step: how to open and play the studio's games on your phone."),
    html: `<div class="view"><div class="wrap">
    <header class="page-h"><h1>${L('Como jogar no celular', 'How to play on mobile')}</h1><p>${plural(list.length, L('jogo tem', 'game has'), L('jogos têm', 'games have'))} ${L('controles de toque, segundo o README de cada um. Nenhum precisa de loja de aplicativos: tudo abre no navegador do celular.', "touch controls, according to each game's README. None of them needs an app store: everything opens in your phone's browser.")}</p></header>
    <section class="sec" style="padding-top:12px"><h2 class="sr">${L('Passo a passo', 'Step by step')}</h2><ol class="msteps">
      ${step(1, L('Abra o jogo no navegador', 'Open the game in the browser'), L('<p>Toque em <b>Jogar no celular</b>. O jogo abre numa nova aba do Chrome (Android) ou do Safari (iPhone). Não precisa de conta.</p>', '<p>Tap <b>Play on mobile</b>. The game opens in a new tab in Chrome (Android) or Safari (iPhone). No account needed.</p>'))}
      ${step(2, L('Deixe na posição certa', 'Hold it the right way'), L('<p>Alguns jogos são jogados em pé e outros deitados. Se o jogo pedir, gire o celular. A dica de cada jogo, abaixo, vem do README dele.</p>', "<p>Some games are played in portrait and others in landscape. If the game asks, rotate your phone. Each game's tip below comes from its README.</p>"))}
      ${step(3, L('Use os botões na tela', 'Use the on-screen buttons'), L('<p>Os jogos de celular mostram analógico e botões de toque. Em vários deles dá para mudar o tamanho dos botões nas opções.</p>', '<p>Mobile games show a virtual stick and touch buttons. In several of them you can change the button size in the options.</p>'))}
      ${step(4, L('Tela cheia e ícone na tela inicial', 'Full screen and home screen icon'), L('<p><b>Android (Chrome):</b> menu ⋮ › <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.<br><b>iPhone (Safari):</b> botão Compartilhar › <b>Adicionar à Tela de Início</b>.<br>Assim o jogo abre como um app, sem a barra do navegador. Os jogos que funcionam sem internet depois da primeira abertura dizem isso no README.</p>', "<p><b>Android (Chrome):</b> menu ⋮ › <b>Add to Home screen</b> or <b>Install app</b>.<br><b>iPhone (Safari):</b> Share button › <b>Add to Home Screen</b>.<br>The game then opens like an app, without the browser bar. Games that work offline after the first launch say so in their README.</p>"))}
      ${step(5, L('Se algo não funcionar', "If something doesn't work"), L('<p>Atualize a página, confira se o celular não está em modo de economia de energia e tente pelo Chrome ou Safari atualizados. Jogos que não estão finalizados podem ter falhas: conte o que aconteceu pelo botão de feedback na página do jogo.</p>', "<p>Reload the page, check that your phone isn't in battery saver mode and try an up-to-date Chrome or Safari. Games that aren't finished may have bugs: tell us what happened with the feedback button on the game's page.</p>"))}
    </ol></section>
    <section class="sec"><div class="sec-h"><div><h2>${L('Jogos com controles de toque', 'Games with touch controls')}</h2><p>${L('Primeiro os que já têm versão online para testar.', 'Games with an online version to test come first.')}</p></div></div>
      <div class="mlist">${list.map(item).join('')}</div></section>
  </div></div>` };
}

// =============== COMPARAR ===============
export function compare() {
  let sel = store.list('hgs:cmp', (x) => DB.byId[x]).slice(0, 3);
  if (!sel.length) sel = main().sort(byUpdated).slice(0, 2).map((g) => g.id);
  const draw = (root) => {
    const gs = sel.map((id) => DB.byId[id]);
    const rows = [[L('Gênero', 'Genre'), (g) => esc(g.genreLabel)], ['Status', (g) => esc(g.statusLabel)], [L('O que falta', "What's missing"), (g) => esc(g.missing || '—')], [L('Plataformas', 'Platforms'), (g) => g.platforms.map((p) => esc(tPlatform(p))).join(', ')], [L('Tecnologia', 'Technology'), (g) => g.tech.map(esc).join(', ')], [L('Teste online', 'Online test'), (g) => (g.play ? L('Sim', 'Yes') : L('Não confirmado', 'Not confirmed'))], [L('Versão', 'Version'), (g) => esc(g.version || L('Sem versão publicada', 'No published version'))], [L('Atualizado', 'Updated'), (g) => fdate(g.updated)], [L('Primeiro commit', 'First commit'), (g) => fdate(g.gh.firstCommit)], ['Commits', (g) => g.gh.commitCount.toLocaleString(LOCALE)], [L('Documentos', 'Documents'), (g) => g.gh.docs.length], [L('Coleções', 'Collections'), (g) => g.collections.map((c) => esc(COLLECTIONS[c]?.title || c)).join(', ') || '—']];
    root.querySelector('#cmpt').innerHTML = `<table><thead><tr><th scope="col"><span class="sr">${L('Item', 'Item')}</span></th>${gs.map((g) => `<th scope="col">${pic(g, 'thumb', { alt: '' })}<a href="#${esc(g.id)}">${esc(g.title)}</a></th>`).join('')}</tr></thead><tbody>${rows.map(([l, f]) => `<tr><th scope="row">${l}</th>${gs.map((g) => `<td>${f(g)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    root.querySelectorAll('[data-sel]').forEach((s, i) => (s.value = sel[i] || ''));
    store.set('hgs:cmp', sel);
  };
  const opts = `<option value="">${L('Nenhum', 'None')}</option>` + [...DB.games].sort((a, b) => a.title.localeCompare(b.title, 'pt')).map((g) => `<option value="${esc(g.id)}">${esc(g.title)}</option>`).join('');
  return { html: `<div class="view"><div class="wrap"><header class="page-h"><h1>${L('Comparar jogos', 'Compare games')}</h1><p>${L('Escolha até três jogos para ver gênero, plataforma, tecnologia e desenvolvimento lado a lado.', 'Pick up to three games to see genre, platform, technology and development side by side.')}</p></header>
    <div class="filters"><div class="frow">${[0, 1, 2].map((i) => `<label class="sr" for="cmp${i}">${L('Jogo', 'Game')} ${i + 1}</label><select id="cmp${i}" data-sel="${i}">${opts}</select>`).join('')}</div></div>
    <div class="cmp" id="cmpt"></div></div></div>`,
  mount(root) {
    draw(root);
    root.addEventListener('change', (e) => { const s = e.target.closest('[data-sel]'); if (!s) return; const arr = [0, 1, 2].map((i) => root.querySelector(`#cmp${i}`).value).filter(Boolean); sel = [...new Set(arr)]; if (!sel.length) sel = [DB.games[0].id]; draw(root); });
  } };
}

export function notFound() {
  return { html: `<div class="view"><div class="wrap"><div class="empty" style="margin-top:40px"><h1 class="h3">${L('Página não encontrada', 'Page not found')}</h1><p>${L('O endereço pode ter mudado. Volte ao início ou busque um jogo.', 'The address may have changed. Go back to the home page or search for a game.')}</p><p><a class="btn" href="#inicio">${L('Ir para o início', 'Go to the home page')}</a> <button class="btn" type="button" data-search>${icon('search')}${L('Buscar', 'Search')}</button></p></div></div></div>` };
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
    <button class="ibtn x" type="button" data-lbx aria-label="${L('Fechar', 'Close')}">${icon('x')}</button>
    <button class="ibtn pv" type="button" data-lbm="-1" aria-label="${L('Imagem anterior', 'Previous image')}">${icon('chev-l')}</button>
    <button class="ibtn nx" type="button" data-lbm="1" aria-label="${L('Próxima imagem', 'Next image')}">${icon('chev-r')}</button>
    <p class="cap"><span class="kind ${esc(s.kind)}">${esc(KIND_LABEL[s.kind])}</span> ${esc(s.cap)} · ${lbI + 1} ${L('de', 'of')} ${lbG.media.gallery.length} · ${L('origem', 'source')}: ${esc(s.from)}</p>`;
  d.querySelector('[data-lbx]').focus();
}
export function lbMove(n) { if (!lbG) return; lbI = (lbI + n + lbG.media.gallery.length) % lbG.media.gallery.length; drawLb(); }
