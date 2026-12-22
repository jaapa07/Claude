import { flagSvg } from './flag';
import { Input, type Action } from '../core/input';
import { Audio } from '../core/audio';
import { PLAYERS, VENUES, DIFFICULTY, atTime, type PlayerDef, type VenueDef, type DifficultyId } from '../data/content';
import { Portraits } from '../render/portraits';
import { Save } from '../core/save';
import { fxBurst, fxSparkleOn, fxBall, confirmFx } from './fx';
import { loadCareer, rankOf, SEASON, CATEGORY } from '../game/career';

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const ui = () => document.getElementById('ui')!;
const h = (html: string) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild as HTMLElement; };

/** Generic keyboard/gamepad/mouse navigation for a list of focusable elements. */
export function navigable(items: HTMLElement[], opts: { onConfirm: (i: number) => void; onBack?: () => void; onMove?: (i: number) => void; onLeftRight?: (i: number, dir: -1 | 1) => void; columns?: number; start?: number; isEnabled?: (i: number) => boolean }) {
  let sel = opts.start ?? 0;
  const cols = opts.columns ?? 1;
  const paint = () => items.forEach((el, i) => el.classList.toggle('sel', i === sel));
  const move = (n: number) => {
    if (n < 0 || n >= items.length || n === sel) return;
    sel = n;
    paint();
    items[sel].scrollIntoView?.({ block: 'nearest' });
    Audio.play('ui_move', { vol: 0.6 });
    opts.onMove?.(sel);
  };
  const off = Input.onAction((a: Action) => {
    if (a === 'up') move(sel - cols);
    else if (a === 'down') move(sel + cols);
    else if (a === 'left') { if (cols > 1) move(sel - 1); else if (opts.onLeftRight) { opts.onLeftRight(sel, -1); Audio.play('ui_move', { vol: 0.6 }); } }
    else if (a === 'right') { if (cols > 1) move(sel + 1); else if (opts.onLeftRight) { opts.onLeftRight(sel, 1); Audio.play('ui_move', { vol: 0.6 }); } }
    else if (a === 'confirm') { if (opts.isEnabled && !opts.isEnabled(sel)) { Audio.play('ui_back'); return; } Audio.play('ui_ok', { vol: 0.8 }); confirmFx(items[sel]); opts.onConfirm(sel); }
    else if (a === 'back' || a === 'pause') { if (opts.onBack) { Audio.play('ui_back', { vol: 0.8 }); opts.onBack(); } }
  });
  items.forEach((el, i) => {
    el.addEventListener('mouseenter', () => move(i));
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (i !== sel) move(i);
      if (opts.isEnabled && !opts.isEnabled(i)) { Audio.play('ui_back'); return; }
      const t = ev.target as HTMLElement;
      if (opts.onLeftRight && t.closest('.v')) { const r = (t.closest('.v') as HTMLElement).getBoundingClientRect(); opts.onLeftRight(i, ev.clientX < r.left + r.width / 2 ? -1 : 1); Audio.play('ui_move', { vol: 0.6 }); return; }
      Audio.play('ui_ok', { vol: 0.8 });
      confirmFx(items[i]);
      opts.onConfirm(i);
    });
  });
  paint();
  opts.onMove?.(sel);
  return { off, get sel() { return sel; } };
}

/** Add a screen with staggered entrance animation (and a stripe wipe for full screens). */
function mount(el: HTMLElement) {
  const groups = ['.item', '.card', '.venue', '.opt', 'table.st tr', '.stat', '.res-head .p', '.controls-grid > *', '.credits > *'];
  for (const sel of groups) el.querySelectorAll<HTMLElement>(sel).forEach((n, i) => n.style.setProperty('--i', String(i)));
  el.classList.add('enter');
  if (el.classList.contains('screen') || el.classList.contains('menu')) wipe();
  ui().appendChild(el);
  return el;
}

/** Remove a screen with a short exit animation. */
export function leave(el: HTMLElement) {
  el.style.pointerEvents = 'none';
  const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-30px) skewX(-4deg)' }], { duration: 180, easing: 'ease-in' });
  a.onfinish = () => el.remove();
}

/** Diagonal stripe wipe across the screen (menu transitions). */
export function wipe() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const w = document.createElement('div');
  w.className = 'wipe';
  w.innerHTML = '<i></i><i></i><i></i>';
  document.getElementById('app')!.appendChild(w);
  [...w.children].forEach((b, i) => (b as HTMLElement).animate(
    [{ transform: 'translateX(-130%) skewX(-24deg)' }, { transform: 'translateX(0%) skewX(-24deg)', offset: 0.45 }, { transform: 'translateX(130%) skewX(-24deg)' }],
    { duration: 520, delay: i * 55, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'both' },
  ));
  setTimeout(() => w.remove(), 760);
}
const flag = (c: [string, string, string]) => `<span class="fl">${flagSvg(c)}</span>`;

// ------------------------------------------------------------------ loading
export function loadingScreen() {
  const tips = [
    'Aperte o botão de golpe ANTES da bola chegar: quanto mais cedo, mais forte e preciso.',
    'Direcional no momento do contato escolhe o canto. Para cima = mais fundo.',
    'Slice + para baixo faz uma deixadinha.',
    'No saibro a bola quica alto e lento. Na grama, baixo e rápido.',
    'No saque, aperte de novo quando o medidor estiver no topo.',
    'Lob contra quem sobe à rede!',
  ];
  const el = mount(h(`<div class="loading"><div class="inner"><img src="assets/ui/logo.svg" alt="GRAND SLAM ARCADE"/><div class="lball"><b></b><s></s></div><div class="bar"><i></i></div><div class="tip">${tips[Math.floor(Math.random() * tips.length)]}</div></div></div>`));
  return {
    set(f: number) { (el.querySelector('.bar i') as HTMLElement).style.width = `${Math.round(f * 100)}%`; },
    close() { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).onfinish = () => el.remove(); },
  };
}

// ------------------------------------------------------------------ title
export function titleScreen(onStart: () => void) {
  const touch = document.documentElement.classList.contains('is-touch');
  const el = mount(h(`<div class="title kt">
    <div class="kt-vignette"></div>
    <div class="kt-stage"><img class="kt-logo" src="assets/ui/kit/logo.webp" alt="GRAND SLAM ARCADE · CIRCUITO DE OURO"/>
    <button class="kt-cta">${fxBall('kt-ball')}<span>${touch ? 'TOQUE PARA JOGAR' : 'PRESSIONE ENTER'}</span><img class="kt-arrow" src="assets/ui/kit/indicador.svg" alt=""/></button>
    <div class="kt-keys">${touch ? '' : '<b>ENTER</b> · <b>A</b> · clique'}</div></div>
    <div class="copy">© GOLD CIRCUIT TOUR · JOGO ORIGINAL · ASSETS CC0/CC-BY/MIT (ver Créditos)</div></div>`));
  const logo = el.querySelector('.kt-logo') as HTMLElement;
  const cta = el.querySelector('.kt-cta') as HTMLElement;
  // ambient gold sparkles around the logo (stopped as soon as the screen leaves)
  const spark = setInterval(() => { if (!el.isConnected) { clearInterval(spark); return; } fxSparkleOn(el, logo, 90); }, 700);
  let done = false;
  const go = () => {
    if (done) return; done = true; off(); clearInterval(spark);
    cta.classList.add('pressed');
    const r = cta.getBoundingClientRect();
    fxBurst(el, 'impacto', r.left + r.width / 2, r.top + r.height / 2, 260);
    Audio.unlock(); Audio.play('ui_start');
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 380); onStart(); }, 120);
  };
  const off = Input.onAction((a) => { if (a === 'confirm' || a === 'pause') go(); });
  el.addEventListener('click', go);
}

// ------------------------------------------------------------------ main menu
export function mainMenu(cb: { arcade: () => void; career: () => void; exhibition: () => void; training: () => void; options: () => void; credits: () => void; back?: () => void }) {
  const career = loadCareer();
  const opts = Save.data.options;
  const ex = Save.data.exhibition;
  const venue = VENUES.find((v) => v.id === ex.venue) ?? VENUES[0];
  const best = Save.data.records.trainingBest;
  const trainRec = (Save.data.records as { train?: Record<string, number> }).train ?? {};
  const medal = (n: number) => (n >= 1200 ? 'Ouro' : n >= 600 ? 'Prata' : n >= 250 ? 'Bronze' : '—');
  const muro = Save.data.unlocked.includes('muro');
  const ico = (k: string) => `assets/ui/kit/icons/${k}.svg`;
  type Entry = { id: string; name: string; sub: string; icon: string; title: string; desc: string; stats: () => [string, string][]; act: string; go: () => void };
  const entries: Entry[] = [
    { id: 'circuito', name: 'CIRCUITO', sub: 'Carreira: crie seu tenista e chegue ao nº 1', icon: 'circuito', title: 'Modo Circuito',
      desc: career ? `${esc(career.me.name)} · temporada ${career.season}` : 'Crie um tenista único e comece no nº 1000 do mundo. Futures, Challengers, GOLD 250/500/1000 e Grand Slams, em simples e duplas.',
      stats: () => career ? [['Ranking', `Nº ${rankOf(career.points)}`], ['Próximo torneio', esc(SEASON[career.week]?.name ?? '—')], ['Categoria', SEASON[career.week] ? CATEGORY[SEASON[career.week].category].label : '—'], ['Títulos', String(career.titles.length)]] : [['Carreiras salvas', '3 espaços']],
      act: career ? 'CONTINUAR' : 'COMEÇAR', go: cb.career },
    { id: 'arcade', name: 'ARCADE', sub: 'Cinco partidas e o chefe final', icon: 'arcade', title: 'Modo Arcade',
      desc: 'Cinco adversários em sequência, do fácil ao chefe final.',
      stats: () => [['Vitórias no Arcade', String(Save.data.arcadeWins)], ['Chefe "El Muro"', muro ? 'Liberado' : 'Bloqueado']], act: 'JOGAR', go: cb.arcade },
    { id: 'exibicao', name: 'EXIBIÇÃO', sub: 'Regras, arena e adversário livres · 1P ou 2P', icon: 'exibicao', title: 'Partida livre',
      desc: 'Escolha arena, regras, adversário, simples ou duplas.',
      stats: () => [['Arena', venue.name], ['Regras', `${ex.sets === 1 ? 'Set único' : 'Melhor de 3'} · ${ex.games} ${ex.games === 1 ? 'game' : 'games'}`], ['Modo', `${ex.twoPlayers ? '1P vs 2P' : '1P vs COM'}${ex.doubles ? ' · duplas' : ''}`]], act: 'JOGAR', go: cb.exhibition },
    { id: 'treino', name: 'TREINO', sub: 'Minigames: precisão, máquina rápida e potência', icon: 'treino', title: 'Treino',
      desc: 'Três minigames de 60 segundos: alvos, bolas rápidas e potência.',
      stats: () => [['Precisão', `${trainRec.precision ?? best} pts`], ['Máquina rápida', `${trainRec.speed ?? 0} pts`], ['Potência', `${trainRec.power ?? 0} pts`], ['Medalha', medal(best)]], act: 'JOGAR', go: cb.training },
    { id: 'opcoes', name: 'OPÇÕES', sub: 'Áudio, gráficos e controles', icon: 'opcoes', title: 'Opções',
      desc: 'Áudio, gráficos, câmera, controles e idioma.',
      stats: () => [['Câmera', ({ tv: 'TV alta', arcade: 'Arcade', player: 'Atrás do jogador' } as Record<string, string>)[opts.camera] ?? opts.camera], ['Gráficos', ({ low: 'Baixa', medium: 'Média', high: 'Alta' } as Record<string, string>)[opts.quality] ?? opts.quality], ['Música', `${Math.round(opts.volume.music * 100)}%`], ['Assistência', opts.assist ? 'ligada' : 'desligada']], act: 'ABRIR', go: cb.options },
    { id: 'creditos', name: 'CRÉDITOS', sub: 'Assets e licenças', icon: 'creditos', title: 'Créditos',
      desc: 'Jogo original. Modelos, texturas, sons e músicas de bancos livres, listados com seus autores e licenças.', stats: () => [], act: 'ABRIR', go: cb.credits },
  ];
  const tips = [
    'Segure GOLPE para bater mais forte; um toque rápido dá uma bola mais segura.',
    'Aperte o golpe antes da bola chegar: quanto mais cedo, mais preciso.',
    'Direcional no momento do contato: ↑ joga fundo, ↓ joga curto, ← → escolhe o lado.',
    'SLICE + ↓ faz uma deixadinha. LOB passa por cima de quem sobe à rede.',
    'Saque: um toque lança a bola, outro no topo do medidor bate. O topo dá SAQUE PERFEITO.',
    'No saibro a bola quica alto e lenta; na grama, baixa e rápida.',
  ];
  // the 3D stars take turns in the centre of the arena (the real athletes, not pictures)
  const stars = PLAYERS.filter((p) => !p.unlock || Save.data.unlocked.includes(p.id));
  const cast: PlayerDef[] = career ? [career.me as PlayerDef, ...stars] : stars;
  let si = career ? 0 : Math.floor(Math.random() * cast.length);
  const plateHtml = (p: PlayerDef) => `<span class="mk-flag">${flag(p.flagColors)}</span><b>${esc(p.name)}</b><small>${esc(p.country)}${p.style ? ' · ' + esc(p.style) : ''}</small>`;
  const profile = career ? `<div class="mk-profile"><img src="${ico('perfil')}" alt=""/><div><b>${esc(career.me.name)}</b><small>Nº ${rankOf(career.points)} DO RANKING</small></div><div class="mk-tro"><img src="assets/ui/icons/trophy.webp" alt=""/><b>${career.titles.length}</b><small>TÍTULOS</small></div></div>` : '';
  const el = mount(h(`<div class="menu mk">
    <header class="mk-top"><img class="mk-logo" src="assets/ui/kit/logo.webp" alt="GRAND SLAM ARCADE"/>${profile}</header>
    <nav class="mk-nav">${entries.map((e) => `<button class="mk-btn" style="--i:${entries.indexOf(e)}" data-id="${e.id}"><img class="mk-ico" src="${ico(e.icon)}" alt=""/><span class="mk-txt"><b class="lbl">${e.name}</b><small>${e.sub}</small></span></button>`).join('')}</nav>
    <div class="mk-plate">${plateHtml(cast[si])}</div>
    <article class="mk-panel"><div class="mk-eyebrow">MODO DE JOGO</div><div class="mk-head"><img alt=""/><h2></h2></div><p class="mk-desc"></p><div class="mk-stats"></div><button class="mk-go"><span></span><img src="assets/ui/kit/indicador.svg" alt=""/></button></article>
    <footer class="mk-foot"><div class="mk-tip"><b>DICA</b><span></span></div><div class="mk-keys"><span><i class="k a">A</i> Selecionar</span><span><i class="k b">B</i> Voltar</span><span class="kb"><i class="k">↑↓</i> Navegar</span></div></footer>
    <button class="backbtn mk-back"><img src="${ico('voltar')}" alt=""/>VOLTAR</button></div>`));
  const panel = el.querySelector('.mk-panel') as HTMLElement;
  const tip = el.querySelector('.mk-tip span') as HTMLElement;
  const plate = el.querySelector('.mk-plate') as HTMLElement;
  let ti = Math.floor(Math.random() * tips.length);
  const nextTip = () => { tip.textContent = tips[ti++ % tips.length]; tip.classList.remove('in'); void tip.offsetWidth; tip.classList.add('in'); };
  nextTip();
  const show3d = () => MenuHooks.preview?.(cast[si], false, 'menu');
  show3d();
  const nextStar = () => {
    si = (si + 1) % cast.length;
    show3d();
    plate.innerHTML = plateHtml(cast[si]);
    plate.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,1,.3,1)' });
  };
  let beat = 0;
  const timer = setInterval(() => { if (!el.isConnected) { clearInterval(timer); return; } if (beat++ % 2 === 0) nextStar(); else nextTip(); }, 5000);
  const items = [...el.querySelectorAll('.mk-btn')] as HTMLElement[];
  const paintPanel = (i: number) => {
    const e = entries[i];
    (panel.querySelector('.mk-head img') as HTMLImageElement).src = ico(e.icon);
    panel.querySelector('h2')!.textContent = e.title;
    panel.querySelector('.mk-desc')!.innerHTML = e.desc;
    panel.querySelector('.mk-stats')!.innerHTML = e.stats().map(([k, v]) => `<div class="mk-stat"><span>${k}</span><b>${v}</b></div>`).join('');
    panel.querySelector('.mk-go span')!.textContent = e.act;
    panel.animate([{ opacity: 0.2, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,1,.3,1)' });
  };
  let closed = false;
  const close = () => { closed = true; clearInterval(timer); nav.off(); leave(el); MenuHooks.preview?.(null); };
  const activate = (i: number) => {
    if (closed) return;
    Save.data.lastMenu = i; Save.flush();
    items[i].classList.add('pressed');
    close();
    entries[i].go();
  };
  const back = () => { if (closed || !cb.back) return; close(); cb.back(); };
  const nav = navigable(items, {
    start: Save.data.lastMenu ?? 0,
    onMove: (i) => { paintPanel(i); fxSparkleOn(el, items[i], 64); },
    onConfirm: activate,
    onBack: cb.back ? back : undefined,
  });
  panel.querySelector('.mk-go')!.addEventListener('click', (ev) => { ev.stopPropagation(); Audio.play('ui_ok', { vol: 0.8 }); confirmFx(ev.currentTarget as HTMLElement); activate(nav.sel); });
  el.querySelector('.mk-back')!.addEventListener('click', (ev) => { ev.stopPropagation(); Audio.play('ui_back', { vol: 0.8 }); back(); });
  if (!cb.back) (el.querySelector('.mk-back') as HTMLElement).remove();
}

// ------------------------------------------------------------------ player select
export const MenuHooks: { preview: ((p: PlayerDef | null, creator?: boolean, layout?: 'menu') => void) | null } = { preview: null };

export function playerSelect(title: string, onPick: (p: PlayerDef) => void, onBack: () => void, opts: { exclude?: string | string[]; who?: string } = {}) {
  const ex = ([] as string[]).concat(opts.exclude ?? []);
  const list = PLAYERS.filter((p) => !ex.includes(p.id));
  const unlocked = (p: PlayerDef) => !p.unlock || Save.data.unlocked.includes(p.id);
  const el = mount(h(`<div class="screen"><h1><span>${title}</span></h1><div class="sub">${opts.who ?? 'Escolha seu tenista'}</div>
    <div class="select ${window.innerWidth >= 1000 && window.innerHeight >= 600 ? 'showcase' : ''}"><div class="grid">${list.map((p) => `<div class="card ${unlocked(p) ? '' : 'locked'} ${Portraits.get(p.id)?.art ? 'art' : ''}"><img src="${Portraits.get(p.id)?.head ?? ''}"/>${flag(p.flagColors)}<div class="nm">${unlocked(p) ? p.short : '???'}</div></div>`).join('')}</div>
    <div class="info"></div></div><div class="hint"><b>←↑→↓</b> escolher <b>ENTER</b> confirmar <b>ESC</b> voltar</div><button class="backbtn">◀ VOLTAR</button></div>`));
  const info = el.querySelector('.info') as HTMLElement;
  const stat = (n: string, v: number) => `<div class="stat"><span>${n}</span><div class="b"><i style="width:${v}%"></i></div><b>${v}</b></div>`;
  const show = (i: number) => {
    const p = list[i];
    if (!unlocked(p)) { info.innerHTML = `<h2>???</h2><div class="style">Bloqueado</div><div class="quote">${p.unlock}</div>`; MenuHooks.preview?.(null); return; }
    MenuHooks.preview?.(p);
    info.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1,.3,1)' });
    info.innerHTML = `<h2>${p.name}</h2><div class="ctry">${p.country}</div><div class="style">${p.style}</div>
      ${stat('FORÇA', p.stats.power)}${stat('VELOCIDADE', p.stats.speed)}${stat('SAQUE', p.stats.serve)}${stat('VOLEIO', p.stats.volley)}${stat('TÉCNICA', p.stats.technique)}
      <div class="quote">“${p.catchphrase}”</div>`;
  };
  const cards = [...el.querySelectorAll('.card')] as HTMLElement[];
  const cols = getComputedStyle(el.querySelector('.grid')!).gridTemplateColumns.split(' ').filter(Boolean).length || 3;
  const back = () => { nav.off(); leave(el); onBack(); };
  const nav = navigable(cards, {
    columns: cols, onMove: show, isEnabled: (i) => unlocked(list[i]),
    onConfirm: (i) => { nav.off(); leave(el); MenuHooks.preview?.(null); onPick(list[i]); },
    onBack: () => { MenuHooks.preview?.(null); back(); },
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => { Audio.play('ui_back'); MenuHooks.preview?.(null); back(); });
}

// ------------------------------------------------------------------ exhibition setup
export interface ExhibitionSetup { venue: VenueDef; games: number; sets: 1 | 3; difficulty: DifficultyId; twoPlayers: boolean; doubles: boolean }
export function exhibitionSetup(onGo: (s: ExhibitionSetup) => void, onBack: () => void) {
  const st = Save.data.exhibition;
  let vi = Math.max(0, VENUES.findIndex((v) => v.id === st.venue));
  const gamesOpts = [1, 2, 3, 4, 6];
  const diffs: DifficultyId[] = ['easy', 'normal', 'hard'];
  const el = mount(h(`<div class="screen"><h1><span>EXIBIÇÃO</span></h1><div class="sub">Escolha a arena e as regras</div>
    <div class="venues">${VENUES.map((v) => `<div class="venue"><img src="assets/ui/crest_${v.id}.svg"/><div class="vn">${v.name}</div><div class="vs">${v.surfaceName}</div></div>`).join('')}</div>
    <div class="opts">
      <div class="opt" data-k="games"><span>GAMES POR SET</span><span class="v"></span></div>
      <div class="opt" data-k="sets"><span>SETS</span><span class="v"></span></div>
      <div class="opt" data-k="diff"><span>DIFICULDADE</span><span class="v"></span></div>
      <div class="opt" data-k="mode"><span>JOGADORES</span><span class="v"></span></div>
      <div class="opt" data-k="kind"><span>MODALIDADE</span><span class="v"></span></div>
      <div class="opt" data-k="time"><span>HORÁRIO</span><span class="v"></span></div>
      <button class="item go">JOGAR!</button>
    </div><div class="hint"><b>←→</b> alterar <b>↑↓</b> navegar <b>ENTER</b> confirmar</div><button class="backbtn">◀ VOLTAR</button></div>`));
  const venues = [...el.querySelectorAll('.venue')] as HTMLElement[];
  const paintV = () => venues.forEach((v, i) => v.classList.toggle('sel', i === vi));
  const paintOpts = () => {
    (el.querySelector('[data-k="games"] .v') as HTMLElement).textContent = String(st.games);
    (el.querySelector('[data-k="sets"] .v') as HTMLElement).textContent = st.sets === 1 ? 'SET ÚNICO' : 'MELHOR DE 3';
    (el.querySelector('[data-k="diff"] .v') as HTMLElement).textContent = DIFFICULTY[st.difficulty as DifficultyId].name.toUpperCase();
    (el.querySelector('[data-k="mode"] .v') as HTMLElement).textContent = st.twoPlayers ? '1P vs 2P (local)' : '1P vs COM';
    (el.querySelector('[data-k="kind"] .v') as HTMLElement).textContent = st.doubles ? 'DUPLAS' : 'SIMPLES';
    (el.querySelector('[data-k="time"] .v') as HTMLElement).textContent = VENUES[vi].indoor ? 'ARENA COBERTA' : ({ day: 'DIA', sunset: 'ENTARDECER', night: 'NOITE' } as const)[st.time ?? 'day'];
  };
  const rows = [el.querySelector('.venues') as HTMLElement, ...el.querySelectorAll('.opt'), el.querySelector('.go') as HTMLElement] as HTMLElement[];
  paintV(); paintOpts();
  venues.forEach((v, i) => v.addEventListener('click', () => { vi = i; paintV(); paintOpts(); Audio.play('ui_move'); }));
  const nav = navigable(rows, {
    onLeftRight: (i, d) => {
      if (i === 0) { vi = (vi + d + VENUES.length) % VENUES.length; paintV(); paintOpts(); }
      else if (i === 6) { const ts = ['day', 'sunset', 'night'] as const; st.time = ts[(ts.indexOf(st.time ?? 'day') + d + 3) % 3]; }
      else if (i === 1) st.games = gamesOpts[(gamesOpts.indexOf(st.games) + d + gamesOpts.length) % gamesOpts.length];
      else if (i === 2) st.sets = st.sets === 1 ? 3 : 1;
      else if (i === 3) st.difficulty = diffs[(diffs.indexOf(st.difficulty as DifficultyId) + d + diffs.length) % diffs.length];
      else if (i === 4) st.twoPlayers = !st.twoPlayers;
      else if (i === 5) st.doubles = !st.doubles;
      paintOpts();
    },
    onConfirm: (i) => {
      if (i !== 7 && i !== 0) return;
      st.venue = VENUES[vi].id;
      Save.flush();
      nav.off(); leave(el);
      onGo({ venue: atTime(VENUES[vi], st.time ?? 'day'), games: st.games, sets: st.sets as 1 | 3, difficulty: st.difficulty as DifficultyId, twoPlayers: st.twoPlayers, doubles: !!st.doubles });
    },
    onBack: () => { nav.off(); leave(el); onBack(); },
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => { Audio.play('ui_back'); nav.off(); leave(el); onBack(); });
}

// ------------------------------------------------------------------ VS screen
export function vsScreen(a: PlayerDef, b: PlayerDef, v: VenueDef, sub: string, done: () => void) {
  const el = mount(h(`<div class="vs-screen">
    <div class="vs-half l ${Portraits.get(a.id)?.bust ? 'art' : ''}"><img src="${Portraits.get(a.id)?.bust ?? Portraits.get(a.id)?.body}"/><div class="vs-name"><small>${a.country}</small>${a.short}</div></div>
    <div class="vs-half r ${Portraits.get(b.id)?.bust ? 'art' : ''}"><img src="${Portraits.get(b.id)?.bust ?? Portraits.get(b.id)?.body}"/><div class="vs-name"><small>${b.country}</small>${b.short}</div></div>
    <div class="vs-streaks"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="vs-mid"><div class="vs">VS</div></div><div class="vs-flash"></div>
    <div class="vs-bottom"><img src="assets/ui/crest_${v.id}.svg"/><span>${v.name} · ${v.surfaceName.toUpperCase()} · ${sub}</span></div></div>`));
  el.querySelector('.l')!.animate([{ transform: 'translateX(-60%)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,1,.3,1)' });
  el.querySelector('.r')!.animate([{ transform: 'translateX(60%)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,1,.3,1)' });
  el.querySelector('.vs')!.animate([{ transform: 'scale(4) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 380, delay: 350, fill: 'both', easing: 'cubic-bezier(.3,1.6,.5,1)' });
  el.querySelector('.vs-flash')!.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0 }], { duration: 500, delay: 700, fill: 'both' });
  el.animate([{ transform: 'none' }, { transform: 'translate(-8px,5px)' }, { transform: 'translate(7px,-6px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'none' }], { duration: 300, delay: 720 });
  el.querySelectorAll('.vs-half img').forEach((im, i) => (im as HTMLElement).animate([{ transform: `translateX(${i ? 30 : -30}%) scale(1.15)`, filter: 'brightness(3)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: 650, delay: 120, fill: 'both', easing: 'cubic-bezier(.2,1,.3,1)' }));
  el.querySelectorAll('.vs-name').forEach((n, i) => (n as HTMLElement).animate([{ opacity: 0, transform: `translateY(30px) skewX(-10deg)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 520 + i * 120, fill: 'both', easing: 'cubic-bezier(.2,1,.3,1)' }));
  Audio.play('jingle_point', { vol: 0.8 });
  let fin = false;
  const finish = () => { if (fin) return; fin = true; off(); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = () => { el.remove(); done(); }; };
  const off = Input.onAction((x) => { if (x === 'confirm') finish(); });
  el.addEventListener('click', finish);
  setTimeout(finish, 3200);
}

// ------------------------------------------------------------------ pause
export function pauseMenu(onResume: () => void, onQuit: () => void, onOptions: () => void) {
  const el = mount(h(`<div class="overlay"><div class="panel"><h2>PAUSA</h2>
    <button class="item">CONTINUAR</button><button class="item">CONTROLES</button><button class="item">OPÇÕES</button><button class="item">DESISTIR</button></div></div>`));
  const items = [...el.querySelectorAll('.item')] as HTMLElement[];
  const close = () => { nav.off(); leave(el); };
  const nav = navigable(items, {
    onConfirm: (i) => {
      if (i === 0) { close(); onResume(); }
      if (i === 1) { close(); controlsPanel(() => pauseMenu(onResume, onQuit, onOptions)); }
      if (i === 2) { close(); onOptions(); }
      if (i === 3) { close(); onQuit(); }
    },
    onBack: () => { close(); onResume(); },
  });
}

export function controlsPanel(onClose: () => void) {
  const el = mount(h(`<div class="overlay"><div class="panel"><h2>CONTROLES</h2><div class="controls-grid">
    <b>MOVER</b><span>WASD / Setas · Analógico</span>
    <b>GOLPE (top spin)</b><span>J ou Espaço · Botão A · segure para bater mais forte</span>
    <b>SLICE</b><span>K · Botão B (com ↓ = deixadinha)</span>
    <b>LOB</b><span>L · Botão X/Y</span>
    <b>SAQUE</b><span>Golpe para lançar a bola, golpe de novo no topo do medidor</span>
    <b>DIREÇÃO</b><span>Direcional no momento do contato (↑ fundo, ↓ curto)</span>
    <b>PAUSA</b><span>ESC · Start</span>
    <b>2P LOCAL</b><span>Teclado numérico (8456 + 1 2 3) ou 2º controle</span>
    </div><button class="item" style="margin-top:14px">VOLTAR</button></div></div>`));
  const nav = navigable([el.querySelector('.item') as HTMLElement], { onConfirm: () => { nav.off(); leave(el); onClose(); }, onBack: () => { nav.off(); leave(el); onClose(); } });
}

// ------------------------------------------------------------------ results
export function resultsScreen(r: { a: PlayerDef; b: PlayerDef; winner: 0 | 1; sets: [number, number][]; stats: { label: string; a: string | number; b: string | number }[]; time: string; title: string; lose: boolean; badge?: string }, buttons: [string, () => void][]) {
  const champ = r.winner === 0 ? r.a : r.b;
  const face = (id: string, won: boolean) => { const p = Portraits.get(id); return (r.sets.length ? (won ? p?.win : p?.lose) : undefined) ?? p?.head ?? ''; };
  const laurel = (flip: boolean) => `<svg class="laurel ${flip ? 'flip' : ''}" viewBox="0 0 60 140"><path d="M48 136C14 112 6 64 26 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = 120 - i * 16, x = 40 - i * 2.6 - (i > 4 ? (i - 4) * 3 : 0); return `<ellipse cx="${x - 10}" cy="${y - 4}" rx="11" ry="5" transform="rotate(-35 ${x - 10} ${y - 4})" fill="currentColor"/><ellipse cx="${x + 9}" cy="${y - 8}" rx="11" ry="5" transform="rotate(40 ${x + 9} ${y - 8})" fill="currentColor"/>`; }).join('')}</svg>`;
  const hero = !r.lose && Portraits.get(champ.id)?.body
    ? `<div class="res-hero ${Portraits.get(champ.id)?.bust ? 'art' : ''}"><div class="rays"></div>${laurel(false)}${laurel(true)}<img src="${Portraits.get(champ.id)!.bust ?? Portraits.get(champ.id)!.body}"/><div class="hero-name">${champ.short}</div></div>`
    : '';
  const el = mount(h(`<div class="overlay res-overlay">${hero}<div class="panel results">
    ${r.badge ? `<img class="res-badge" src="${r.badge}" alt=""/>` : ''}<div class="result-title ${r.lose ? 'lose' : ''}">${r.title}</div>
    <div class="res-head">
      <div class="p ${r.winner === 0 ? 'win' : ''}"><img src="${face(r.a.id, r.winner === 0)}"/><div class="nm">${r.a.short}</div></div>
      <div class="score">${r.sets.map((s) => `${s[0]}-${s[1]}`).join('  ')}<small>TEMPO ${r.time}</small></div>
      <div class="p ${r.winner === 1 ? 'win' : ''}"><img src="${face(r.b.id, r.winner === 1)}"/><div class="nm">${r.b.short}</div></div>
    </div>
    <table class="st">${r.stats.map((s) => `<tr><td>${s.a}</td><td>${s.label}</td><td>${s.b}</td></tr>`).join('')}</table>
    <div class="res-btns">${buttons.map(([t]) => `<button class="item">${t}</button>`).join('')}</div></div></div>`));
  const items = [...el.querySelectorAll('.item')] as HTMLElement[];
  // count up the statistics
  el.querySelectorAll<HTMLElement>('table.st td:nth-child(1), table.st td:nth-child(3)').forEach((td, k) => {
    const m = /^(\d+)(.*)$/.exec(td.textContent ?? '');
    if (!m) return;
    const target = +m[1], suffix = m[2];
    const t0 = performance.now() + 300 + k * 30;
    const tick = (now: number) => { const f = Math.min(1, Math.max(0, (now - t0) / 700)); td.textContent = `${Math.round(target * (1 - (1 - f) ** 3))}${suffix}`; if (f < 1) requestAnimationFrame(tick); };
    td.textContent = `0${suffix}`;
    requestAnimationFrame(tick);
  });
  const nav = navigable(items, { onConfirm: (i) => { nav.off(); leave(el); buttons[i][1](); } });
}

// ------------------------------------------------------------------ language picker (first launch)
export function languagePicker(onPick: (l: 'pt' | 'en') => void) {
  const guess = /^pt/i.test(navigator.language) ? 0 : 1;
  const el = mount(h(`<div class="overlay lang-pick" data-no-i18n><div class="panel"><h2>IDIOMA · LANGUAGE</h2>
    <p class="lang-sub">Escolha o idioma do jogo · Choose the game language</p>
    <button class="item">PORTUGUÊS<small>Português do Brasil</small></button><button class="item">ENGLISH<small>English</small></button></div></div>`));
  const items = [...el.querySelectorAll('.item')] as HTMLElement[];
  const nav = navigable(items, { start: guess, onConfirm: (i) => { nav.off(); leave(el); onPick(i === 0 ? 'pt' : 'en'); } });
}

// ------------------------------------------------------------------ options
export function optionsScreen(onBack: () => void, apply: () => void) {
  const o = Save.data.options;
  const el = mount(h(`<div class="overlay"><div class="panel"><h2>OPÇÕES</h2><div class="opts" style="margin:0">
    ${['music', 'sfx', 'voice', 'crowd'].map((k) => `<div class="opt" data-k="${k}"><span>${{ music: 'MÚSICA', sfx: 'EFEITOS', voice: 'VOZ', crowd: 'PÚBLICO' }[k]}</span><span class="slider"><span class="b"><i></i></span><span class="v"></span></span></div>`).join('')}
    <div class="opt" data-k="camera"><span>CÂMERA</span><span class="v"></span></div>
    <div class="opt" data-k="quality"><span>GRÁFICOS<small class="note">aplica ao sair</small></span><span class="v"></span></div>
    <div class="opt" data-k="hud"><span>TAMANHO DO HUD</span><span class="v"></span></div>
    <div class="opt" data-k="shake"><span>TREMOR DE TELA</span><span class="v"></span></div>
    <div class="opt" data-k="touch"><span>BOTÕES DE TOQUE</span><span class="v"></span></div>
    <div class="opt" data-k="assist"><span>ASSISTÊNCIA</span><span class="v"></span></div>
    <div class="opt" data-k="hints"><span>MARCA DA BOLA</span><span class="v"></span></div>
    <div class="opt" data-k="lang"><span>IDIOMA / LANGUAGE</span><span class="v" data-no-i18n></span></div>
    <button class="item">VOLTAR</button></div></div></div>`));
  const rows = [...el.querySelectorAll('.opt'), el.querySelector('.item')] as HTMLElement[];
  const keys = ['music', 'sfx', 'voice', 'crowd', 'camera', 'quality', 'hud', 'shake', 'touch', 'assist', 'hints', 'lang'] as const;
  const paint = () => {
    for (const k of ['music', 'sfx', 'voice', 'crowd'] as const) {
      const r = el.querySelector(`[data-k="${k}"]`)!;
      (r.querySelector('.b i') as HTMLElement).style.width = `${o.volume[k] * 100}%`;
      (r.querySelector('.v') as HTMLElement).textContent = String(Math.round(o.volume[k] * 10));
    }
    (el.querySelector('[data-k="quality"] .v') as HTMLElement).textContent = { low: 'BAIXA', medium: 'MÉDIA', high: 'ALTA' }[o.quality];
    (el.querySelector('[data-k="hud"] .v') as HTMLElement).textContent = `${Math.round(o.hudScale * 100)}%`;
    (el.querySelector('[data-k="shake"] .v') as HTMLElement).textContent = o.shake ? 'LIGADO' : 'DESLIGADO';
    (el.querySelector('[data-k="camera"] .v') as HTMLElement).textContent = { tv: 'TV (ALTA)', arcade: 'CLÁSSICA', player: 'ATRÁS DO JOGADOR' }[o.camera];
    (el.querySelector('[data-k="assist"] .v') as HTMLElement).textContent = o.assist ? 'LIGADA' : 'DESLIGADA';
    (el.querySelector('[data-k="hints"] .v') as HTMLElement).textContent = o.hints ? 'LIGADA' : 'DESLIGADA';
    (el.querySelector('[data-k="touch"] .v') as HTMLElement).textContent = o.touch === 'auto' ? 'AUTOMÁTICO' : o.touch === 'on' ? 'SEMPRE' : 'NUNCA';
    (el.querySelector('[data-k="lang"] .v') as HTMLElement).textContent = o.lang === 'en' ? 'ENGLISH' : 'PORTUGUÊS';
  };
  paint();
  const nav = navigable(rows, {
    onLeftRight: (i, d) => {
      const k = keys[i];
      if (!k) return;
      if (k === 'lang') { o.lang = o.lang === 'en' ? 'pt' : 'en'; paint(); Save.flush(); return; } // applied on exit (reload)
      if (k === 'quality') { const q = ['low', 'medium', 'high'] as const; o.quality = q[(q.indexOf(o.quality) + d + 3) % 3]; paint(); Save.flush(); return; } // applied when leaving (see close)
      else if (k === 'hud') o.hudScale = Math.max(0.7, Math.min(1.4, o.hudScale + d * 0.1));
      else if (k === 'shake') o.shake = !o.shake;
      else if (k === 'assist') o.assist = !o.assist;
      else if (k === 'camera') { const c = ['tv', 'arcade', 'player'] as const; o.camera = c[(c.indexOf(o.camera) + d + 3) % 3]; }
      else if (k === 'hints') o.hints = !o.hints;
      else if (k === 'touch') { const t = ['auto', 'on', 'off'] as const; o.touch = t[(t.indexOf(o.touch) + d + 3) % 3]; }
      else { o.volume[k] = Math.max(0, Math.min(1, Math.round((o.volume[k] + d * 0.1) * 10) / 10)); }
      paint(); apply(); Save.flush();
    },
    onConfirm: (i) => { if (i === rows.length - 1) close(); },
    onBack: () => close(),
  });
  // graphics are applied once, when leaving the screen: switching levels re-builds every shader (slow on phones)
  const startQuality = o.quality;
  const startLang = o.lang;
  const close = () => {
    nav.off();
    if (o.lang !== startLang) { location.reload(); return; } // a new language rebuilds the whole UI
    if (o.quality === startQuality) { leave(el); onBack(); return; }
    const panel = el.querySelector('.panel') as HTMLElement;
    panel.innerHTML = '<h2>GRÁFICOS</h2><p style="font-size:20px;margin:6px 0 2px">Aplicando a nova qualidade…</p>';
    // let the message paint before the heavy work
    requestAnimationFrame(() => requestAnimationFrame(() => { apply(); setTimeout(() => { leave(el); onBack(); }, 60); }));
  };
}

// ------------------------------------------------------------------ credits
export async function creditsScreen(onBack: () => void) {
  const md = await (await fetch('assets/CREDITS.md')).text().catch(() => '');
  const html = md.split('\n').map((l) => {
    if (l.startsWith('## ')) return `<h3>${l.slice(3)}</h3>`;
    if (l.startsWith('# ')) return '';
    if (l.startsWith('- ')) return `<p>${l.slice(2).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[(.+?)\]\((.+?)\)/g, '$1 <small>($2)</small>')}</p>`;
    return l.trim() ? `<p>${l}</p>` : '';
  }).join('');
  const el = mount(h(`<div class="overlay"><div class="panel" style="width:min(900px,94vw)"><h2>CRÉDITOS</h2><div class="credits">${html}</div><button class="item" style="margin-top:10px">VOLTAR</button></div></div>`));
  const box = el.querySelector('.credits') as HTMLElement;
  const off = Input.onAction((a) => { if (a === 'down') box.scrollTop += 80; if (a === 'up') box.scrollTop -= 80; });
  const close = () => { off(); nav.off(); leave(el); onBack(); };
  const nav = navigable([el.querySelector('.item') as HTMLElement], { onConfirm: close, onBack: close });
}

// ------------------------------------------------------------------ arcade ladder
export function arcadeLadder(stage: number, ladder: { p: PlayerDef; v: VenueDef }[], me: PlayerDef, done: () => void, quit?: () => void) {
  const el = mount(h(`<div class="screen"><h1><span>ARCADE</span></h1><div class="sub">Partida ${stage + 1} de ${ladder.length}</div>
    <div class="venues" style="grid-template-columns:repeat(${ladder.length}, minmax(0,1fr))">${ladder.map((l, i) => `<div class="venue ${i === stage ? 'sel' : ''}" style="${i < stage ? 'opacity:.45' : ''}">
      ${i <= stage || !l.p.unlock ? `<img src="${Portraits.get(l.p.id)?.head ?? ''}" style="width:100%;max-width:none;aspect-ratio:1;object-fit:cover"/>` : '<div class="mystery">?</div>'}
      <div class="vn">${i > stage && l.p.unlock ? '???' : l.p.short}</div><div class="vs">${l.v.name}</div>${i < stage ? '<div class="vn" style="color:#39e36b">VENCIDO</div>' : ''}</div>`).join('')}</div>
    <div class="sub" style="margin-top:20px">Jogando com <b style="color:#f5c542">${me.name}</b></div>
    <button class="item go">CONTINUAR</button>${quit ? '<button class="item go">SAIR DO ARCADE</button>' : ''}</div>`));
  const exit = () => { nav.off(); leave(el); quit?.(); };
  const nav = navigable([...el.querySelectorAll<HTMLElement>('.go')], { onConfirm: (i) => { if (i === 1) return exit(); nav.off(); leave(el); done(); }, onBack: quit ? exit : undefined });
}

// ------------------------------------------------------------------ touch controls
export function touchControls(enabled: boolean) {
  let el = document.querySelector('.touch') as HTMLElement | null;
  if (!el) {
    el = mount(h(`<div class="touch"><div class="stick"><i></i></div><div class="tbtns"><button data-b="shot"><svg viewBox="0 0 32 32" class="bi"><ellipse cx="19" cy="12" rx="8" ry="9.5" transform="rotate(35 19 12)" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14 13l10-4M15 17l9-8M17 19l7-10M13 9l9 7" stroke="currentColor" stroke-width="1" opacity=".7"/><path d="M13.5 19.5L6 28" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg><span>GOLPE</span></button><button data-b="slice"><svg viewBox="0 0 32 32" class="bi"><circle cx="21" cy="11" r="6" fill="currentColor"/><path d="M4 25c6-1 11-5 14-9M3 19c5 0 9-2 12-5M7 29c5-2 9-5 12-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".85"/></svg><span>SLICE</span></button><button data-b="lob"><svg viewBox="0 0 32 32" class="bi"><path d="M4 26C8 8 22 4 28 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round"/><circle cx="25" cy="10" r="5" fill="currentColor"/></svg><span>LOB</span></button></div></div>`));
    const stick = el.querySelector('.stick') as HTMLElement, knob = stick.querySelector('i') as HTMLElement;
    let id: number | null = null;
    const upd = (e: PointerEvent) => {
      const r = stick.getBoundingClientRect();
      let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      knob.style.transform = `translate(${x * r.width * 0.3}px, ${y * r.height * 0.3}px)`;
      Input.setTouch({ x, y: -y });
    };
    stick.addEventListener('pointerdown', (e) => { id = e.pointerId; stick.setPointerCapture(e.pointerId); upd(e); });
    stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) upd(e); });
    const end = () => { id = null; knob.style.transform = ''; Input.setTouch({ x: 0, y: 0 }); };
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
    el.querySelectorAll('.tbtns button').forEach((b) => {
      const k = (b as HTMLElement).dataset.b as 'shot' | 'slice' | 'lob';
      const up = () => { b.classList.remove('down'); Input.setTouch({ [k]: false }); };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('down'); (b as HTMLElement).setPointerCapture((e as PointerEvent).pointerId); Input.setTouch({ [k]: true }); navigator.vibrate?.(12); });
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }
  el.classList.toggle('on', enabled);
}
