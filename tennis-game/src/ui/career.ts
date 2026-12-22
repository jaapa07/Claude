import { FREE_HEADS } from '../data/heads';
import { Input } from '../core/input';
import { t } from '../core/i18n';
import { Audio } from '../core/audio';
import { PLAYERS, type PlayerDef } from '../data/content';
import { Portraits } from '../render/portraits';
import { activeSlot, CATEGORY, COUNTRIES, ROUND_NAMES, SEASON, rankOf, rankedName, fieldPoints, type CareerData, type EventDef } from '../game/career';
import { navigable, ui, leave, MenuHooks } from './screens';

const h = (html: string) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild as HTMLElement; };
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const money = (n: number) => '$ ' + n.toLocaleString('pt-BR');
function mount(el: HTMLElement) {
  el.querySelectorAll<HTMLElement>('.item, .opt, .ev, .stat').forEach((n, i) => n.style.setProperty('--i', String(i)));
  el.classList.add('enter');
  ui().appendChild(el);
  return el;
}

// ------------------------------------------------------------------ create your player
// hair: model file (+ '#mohawk' for the cut built from the buzzed hair), name
const HAIRS: Record<'m' | 'f', [string | null, string][]> = {
  m: [['hair_simpleparted', 'CURTO CLÁSSICO'], ['hair_buzzed', 'RASPADO'], ['hair_long', 'LONGO'], ['hair_buns', 'COQUE'], ['hair_buzzed#mohawk', 'MOICANO'], [null, 'CARECA']],
  f: [['hair_buzzedfemale#pony', 'RABO DE CAVALO'], ['hair_long', 'SOLTO'], ['hair_buzzedfemale#braid', 'TRANÇA'], ['hair_buzzedfemale#bun', 'COQUE ALTO'], ['hair_buns', 'COQUE DUPLO'],
    ['hair_simpleparted', 'CURTO'], ['hair_buzzedfemale', 'SUPER PRESO'], ['hair_buzzedfemale#mohawk', 'MOICANO']],
};
const BUILD_NAMES = { m: ['MAGRO', 'ATLÉTICO', 'MUSCULOSO', 'ROBUSTO', 'ALTO'], f: ['ESBELTA', 'ATLÉTICA', 'FORTE', 'CURVILÍNEA', 'COMPACTA'] };
const BUILD_TIP = { m: ['ágil', 'equilibrado', 'forte', 'potente', 'alcance'], f: ['ágil', 'equilibrada', 'potente', 'estável', 'explosiva'] };
// stat changes per build: power, speed, serve, volley, technique
const BUILD_STATS = { m: [[-4, 6, -2, 0, 2], [0, 0, 0, 0, 0], [6, -3, 2, -2, -1], [5, -5, 4, 0, -2], [0, -3, 6, 3, -2]], f: [[-4, 6, -2, 0, 2], [0, 0, 0, 0, 0], [6, -3, 2, -2, -1], [1, 0, 0, -1, 3], [3, 3, -3, 0, -1]] };
const EYES: [string | undefined, string][] = [[undefined, 'CASTANHO'], ['#a8742a', 'MEL'], ['#4f8a3a', 'VERDE'], ['#3d7cc4', 'AZUL'], ['#8a979f', 'CINZA'], ['#1e140e', 'NEGRO']];
const HATS: [undefined | 'band' | 'visor' | 'cap', string][] = [[undefined, 'NENHUM'], ['band', 'FAIXA'], ['visor', 'VISEIRA'], ['cap', 'BONÉ']];
const FACE_NAMES = ['OVAL', 'QUADRADO', 'LONGO', 'REDONDO'];
const SKINS = ['#f8e1d0', '#f1cdb0', '#e6b994', '#d9a77c', '#c99470', '#b27a52', '#9a6440', '#80502f', '#643c22', '#4a2c19'];
const HAIRC = ['#111111', '#2b1a10', '#4a2e1a', '#6b4a2a', '#8a6638', '#c9a15a', '#e2cf9a', '#a33a12', '#7a0c10', '#b0480c', '#c99a3a', '#8c8c8c', '#7a3050'];
const COLORS = ['#ffffff', '#111111', '#c1121f', '#ff5a1f', '#ffd400', '#2a9d8f', '#0a7d32', '#1aa7ec', '#0b3a8c', '#8338ec', '#ff4d8d', '#f5c542'];

export function createPlayer(onDone: (me: PlayerDef) => void, onBack: () => void) {
  const st = { name: t('Novo Talento'), country: 0, look: 0, body: 'm' as 'm' | 'f', build: 1, face: 0, hair: 0, beard: false, eyes: 0, hat: 0, hatC: 0, skin: 1, hairC: 1, shirt: 4, shorts: 8, shoes: 0, racket: 2 };
  let ver = 0;
  // look: one of the realistic faces, or (last option) the fully customisable classic model
  const real = () => st.look < FREE_HEADS[st.body].length;
  const own = (v: () => string) => () => (real() ? '—' : v());
  const build = (): PlayerDef => {
    const c = COUNTRIES[st.country];
    const last = st.name.trim().split(/\s+/).pop() || 'TALENTO';
    return {
      id: `me_s${activeSlot()}_${Date.now().toString(36)}_${ver}`, name: st.name.trim() || t('Novo Talento'), short: last.toUpperCase().slice(0, 12), country: c.name, flag: c.code, flagColors: c.colors,
      style: 'Revelação do circuito', body: st.body, head: real() ? FREE_HEADS[st.body][st.look] : undefined, build: st.build, face: st.face, hair: HAIRS[st.body][st.hair % HAIRS[st.body].length][0], beard: st.body === 'm' && st.beard,
      eyes: EYES[st.eyes][0], headband: HATS[st.hat][0] === 'band' ? COLORS[st.hatC] : undefined, hat: real() ? undefined : (['visor', 'cap'] as const).find((k) => k === HATS[st.hat][0]), hatColor: COLORS[st.hatC],
      skin: st.skin > 5 ? 'dark' : 'light', skinTint: SKINS[st.skin],
      hairColor: HAIRC[st.hairC], shirt: COLORS[st.shirt], shirtAccent: st.shirt === 0 ? '#111111' : '#ffffff', shorts: COLORS[st.shorts], shoes: COLORS[st.shoes], socks: '#ffffff',
      racket: COLORS[st.racket], sponsor: st.country % 6, stats: (([p, s, v, o, t]) => ({ power: 44 + p, speed: 46 + s, serve: 42 + v, volley: 40 + o, technique: 44 + t }))(BUILD_STATS[st.body][st.build]), catchphrase: 'Um dia eu chego no topo.',
    };
  };
  const rows: [string, string, (d: number) => void, () => string][] = [
    ['country', 'PAÍS', (d) => (st.country = (st.country + d + COUNTRIES.length) % COUNTRIES.length), () => COUNTRIES[st.country].name],
    ['body', 'GÊNERO', () => { st.body = st.body === 'm' ? 'f' : 'm'; st.hair = 0; st.look = 0; }, () => (st.body === 'm' ? 'MASCULINO' : 'FEMININO')],
    ['look', 'VISUAL', (d) => { const n = FREE_HEADS[st.body].length + 1; st.look = (st.look + d + n) % n; if (real() && ['visor', 'cap'].includes(HATS[st.hat][0] as string)) st.hat = 0; }, () => (real() ? `${t('REALISTA')} ${st.look + 1}` : t('PERSONALIZADO'))],
    ['build', 'BIOTIPO', (d) => (st.build = (st.build + d + 5) % 5), () => `${BUILD_NAMES[st.body][st.build]} <small>${BUILD_TIP[st.body][st.build]}</small>`],
    ['face', 'ROSTO', (d) => (st.face = (st.face + d + 4) % 4), own(() => FACE_NAMES[st.face])],
    ['hair', 'PENTEADO', (d) => { const n = HAIRS[st.body].length; st.hair = (st.hair + d + n) % n; }, own(() => HAIRS[st.body][st.hair % HAIRS[st.body].length][1])],
    ['hairc', 'COR DO CABELO', (d) => (st.hairC = (st.hairC + d + HAIRC.length) % HAIRC.length), own(() => `<i class="sw" style="background:${HAIRC[st.hairC]}"></i>`)],
    ['beard', 'BARBA', () => { st.beard = !st.beard; }, own(() => (st.body === 'f' ? '—' : st.beard ? 'COM BARBA' : 'SEM BARBA'))],
    ['eyes', 'OLHOS', (d) => (st.eyes = (st.eyes + d + EYES.length) % EYES.length), own(() => EYES[st.eyes][1])],
    ['hat', 'ACESSÓRIO', (d) => { do st.hat = (st.hat + d + HATS.length) % HATS.length; while (real() && ['visor', 'cap'].includes(HATS[st.hat][0] as string)); }, () => HATS[st.hat][1]],
    ['hatc', 'COR ACESSÓRIO', (d) => (st.hatC = (st.hatC + d + COLORS.length) % COLORS.length), () => (st.hat ? `<i class="sw" style="background:${COLORS[st.hatC]}"></i>` : '—')],
    ['skin', 'PELE', (d) => (st.skin = (st.skin + d + SKINS.length) % SKINS.length), own(() => `<i class="sw" style="background:${SKINS[st.skin]}"></i>`)],
    ['shirt', 'CAMISA', (d) => (st.shirt = (st.shirt + d + COLORS.length) % COLORS.length), () => `<i class="sw" style="background:${COLORS[st.shirt]}"></i>`],
    ['shorts', 'SHORT', (d) => (st.shorts = (st.shorts + d + COLORS.length) % COLORS.length), () => `<i class="sw" style="background:${COLORS[st.shorts]}"></i>`],
    ['shoes', 'TÊNIS', (d) => (st.shoes = (st.shoes + d + COLORS.length) % COLORS.length), () => `<i class="sw" style="background:${COLORS[st.shoes]}"></i>`],
    ['racket', 'RAQUETE', (d) => (st.racket = (st.racket + d + COLORS.length) % COLORS.length), () => `<i class="sw" style="background:${COLORS[st.racket]}"></i>`],
  ];
  const el = mount(h(`<div class="screen"><h1><span>NOVO TENISTA</span></h1><div class="sub">Crie o atleta que vai subir do nº 300 ao topo do ranking</div>
    <div class="select showcase"><div class="opts creator" style="max-width:520px;margin:0">
      <label class="opt namebox"><span>NOME</span><input id="pname" maxlength="22" value="${esc(st.name)}" autocomplete="off"/></label>
      ${rows.map(([k, l]) => `<div class="opt" data-k="${k}"><span>${l}</span><span class="v"></span></div>`).join('')}
      <button class="item go">COMEÇAR CARREIRA</button></div></div>
    <div class="hint"><b>←→</b> alterar <b>↑↓</b> navegar <b>ENTER</b> confirmar</div><button class="backbtn">◀ VOLTAR</button></div>`));
  const input = el.querySelector('#pname') as HTMLInputElement;
  const paint = () => { rows.forEach(([k, , , v]) => ((el.querySelector(`[data-k="${k}"] .v`) as HTMLElement).innerHTML = v())); ver++; MenuHooks.preview?.(build(), true); };
  input.addEventListener('input', () => {
    // names show up in many HTML views: keep them to plain text
    const clean = input.value.replace(/[<>&"'`\\]/g, '');
    if (clean !== input.value) input.value = clean;
    st.name = clean;
  });
  // typing goes to the name only; Enter / ↑ / ↓ / Esc / Tab leave the field and return to the menu
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); input.blur(); if (e.key !== 'Escape') Input.trigger('down'); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { input.blur(); return; }
    e.stopPropagation();
  });
  const items = [el.querySelector('.namebox') as HTMLElement, ...el.querySelectorAll<HTMLElement>('.opt[data-k]'), el.querySelector('.go') as HTMLElement];
  const nav = navigable(items, {
    onLeftRight: (i, d) => { if (i >= 1 && i <= rows.length) { rows[i - 1][2](d); paint(); } },
    onConfirm: (i) => {
      if (i === 0) { input.focus(); return; }
      if (i <= rows.length) { rows[i - 1][2](1); paint(); return; }
      nav.off(); leave(el); MenuHooks.preview?.(null); onDone(build());
    },
    onBack: () => { nav.off(); leave(el); MenuHooks.preview?.(null); onBack(); },
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => { nav.off(); leave(el); MenuHooks.preview?.(null); onBack(); });
  paint();
}

// ------------------------------------------------------------------ career slots
export function slotScreen(slots: (CareerData | null)[], onPick: (i: number) => void, onDelete: (i: number) => void, onBack: () => void) {
  const card = (c: CareerData | null, i: number) => c
    ? `<div class="slot"><div class="slot-n">${i + 1}</div><img src="${Portraits.get(c.me.id)?.head ?? ''}" alt=""/><div class="slot-body"><div class="slot-name">${esc(c.me.name)}</div><div class="slot-ctry">${c.me.country}</div>
        <div class="slot-rank">Nº <b>${rankOf(c.points)}</b></div><div class="slot-line">${c.titles.length} título(s) · Temporada ${c.season}</div></div></div>`
    : `<div class="slot empty"><div class="slot-n">${i + 1}</div><div class="slot-plus">+</div><div class="slot-name">NOVA CARREIRA</div><div class="slot-line">Crie um tenista</div></div>`;
  const el = mount(h(`<div class="screen"><h1><span>CIRCUITO</span></h1><div class="sub">Escolha uma carreira</div>
    <div class="slots">${slots.map(card).join('')}</div>
    <div class="hint"><b>←→</b> escolher <b>ENTER</b> confirmar <b>ESC</b> voltar</div><button class="backbtn">◀ VOLTAR</button></div>`));
  const items = [...el.querySelectorAll<HTMLElement>('.slot')];
  const nav = navigable(items, {
    columns: 3,
    onConfirm: (i) => {
      if (!slots[i]) { nav.off(); leave(el); onPick(i); return; }
      // filled slot: continue or delete
      nav.off();
      choicePanel(`${slots[i]!.me.name}`, [['CONTINUAR', () => { leave(el); onPick(i); }], ['APAGAR CARREIRA', () => { leave(el); onDelete(i); }], ['VOLTAR', () => { leave(el); slotScreen(slots, onPick, onDelete, onBack); }]]);
    },
    onBack: () => { nav.off(); leave(el); onBack(); },
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => { nav.off(); leave(el); onBack(); });
}

/** A small menu of actions. */
export function choicePanel(title: string, options: [string, () => void][]) {
  const el = mount(h(`<div class="overlay"><div class="panel confirm"><h2>${esc(title)}</h2>${options.map(([t]) => `<button class="item">${t}</button>`).join('')}</div></div>`));
  const nav = navigable([...el.querySelectorAll<HTMLElement>('.item')], {
    onConfirm: (i) => { nav.off(); leave(el); options[i][1](); },
    onBack: () => { nav.off(); leave(el); options[options.length - 1][1](); },
  });
}

// ------------------------------------------------------------------ career hub
export interface HubActions { play: () => void; friendly: () => void; train: () => void; ranking: () => void; evolve: () => void; partner: () => void; skip: () => void; restart: () => void; quit: () => void }
export function careerHub(c: CareerData, a: HubActions) {
  const rank = rankOf(c.points);
  const ev = SEASON[c.week];
  const cat = CATEGORY[ev.category];
  const locked = rank > ev.minRank;
  const partner = c.partnerId ? PLAYERS.find((p) => p.id === c.partnerId) : null;
  const upcoming = SEASON.map((e, i) => ({ e, i })).slice(c.week, c.week + 5);
  const el = mount(h(`<div class="screen career">
    <h1><span>CIRCUITO · TEMPORADA ${c.season}</span></h1>
    <div class="chub">
      <div class="cme">
        <img src="${Portraits.get(c.me.id)?.head ?? ''}"/>
        <div><div class="cname">${esc(c.me.name)}</div><div class="ctry">${c.me.country}</div>
          <div class="crank">Nº <b>${rank}</b><small> do ranking · melhor ${Math.min(c.bestRank, rank)}</small></div>
          <div class="cline">${c.points.toLocaleString('pt-BR')} pts · ${money(c.money)} · ${c.titles.length} título(s)${c.titles.length ? ' ' + '<img class="mm-ico" src="assets/ui/icons/trophy.webp" alt=""/>'.repeat(Math.min(5, c.titles.length)) : ''}</div>
          ${c.statPoints ? `<div class="cline gold">${c.statPoints} ponto(s) de evolução para gastar</div>` : ''}</div>
      </div>
      <div class="cevents">${upcoming.map(({ e, i }) => `<div class="ev ${i === c.week ? 'now' : ''} ${e.category}"><b>${CATEGORY[e.category].label}</b><span>${esc(e.name)}</span><small>${e.doubles ? 'DUPLAS' : 'SIMPLES'} · ${e.minRank < 999 ? `ranking até ${e.minRank}` : 'aberto'}</small></div>`).join('')}</div>
    </div>
    <div class="opts cact">
      <button class="item">${locked ? 'TORNEIO BLOQUEADO' : 'JOGAR'} — ${esc(ev.name)}<small>${cat.label} · ${ev.doubles ? 'duplas' : 'simples'} · campeão leva ${cat.points[cat.points.length - 1]} pts e ${money(cat.prize[cat.prize.length - 1])}${locked ? ` · precisa estar no top ${ev.minRank}` : ''}</small></button>
      <button class="item">AMISTOSO<small>Jogo único contra um rival do seu nível: dinheiro e experiência</small></button>
      <button class="item">TREINO<small>Minigames: precisão, máquina rápida e potência sobem seus atributos</small></button>
      <button class="item">RANKING MUNDIAL<small>Veja quem está à sua frente</small></button>
      <button class="item">EVOLUÇÃO<small>Distribua pontos nos atributos</small></button>
      <button class="item">PARCEIRO DE DUPLAS<small>${partner ? partner.name : 'Nenhum escolhido (sorteado no torneio)'}</small></button>
      <button class="item">PULAR SEMANA</button>
      <button class="item">NOVA CARREIRA<small>Apaga esta carreira e cria outro tenista</small></button>
      <button class="item">SALVAR E SAIR</button>
    </div><button class="backbtn">◀ SAIR</button></div>`));
  const items = [...el.querySelectorAll<HTMLElement>('.cact .item')];
  const go = (f: () => void) => { nav.off(); leave(el); f(); };
  const nav = navigable(items, {
    isEnabled: (i) => !(i === 0 && locked),
    onConfirm: (i) => go([a.play, a.friendly, a.train, a.ranking, a.evolve, a.partner, a.skip, a.restart, a.quit][i]),
    onBack: () => go(a.quit),
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => go(a.quit));
}

// ------------------------------------------------------------------ training minigames
export type TrainKind = 'precision' | 'speed' | 'power';
export function trainingMenu(done: string[], onPick: (k: TrainKind) => void, onBack: () => void) {
  const games: [TrainKind, string, string, string][] = [
    ['precision', 'PRECISÃO', 'TÉCNICA', 'Acerte os alvos do outro lado. Acertos seguidos multiplicam os pontos.'],
    ['speed', 'MÁQUINA RÁPIDA', 'VELOCIDADE', 'Bolas rápidas e abertas: devolva o máximo que conseguir. Sequências valem mais.'],
    ['power', 'POTÊNCIA', 'FORÇA', 'Bata forte (segure para carregar) e mantenha a bola dentro. Conta a velocidade.'],
  ];
  const el = mount(h(`<div class="screen"><h1><span>TREINO</span></h1><div class="sub">60 segundos · medalha de bronze, prata ou ouro sobe o atributo (+2, +4, +6)</div>
    <div class="opts" style="max-width:720px">${games.map(([k, n, st, d]) => `<button class="item">${n} <span class="tstat">${st}</span>${done.includes(k) ? ' <span class="tdone">✓ FEITO NESTA SEMANA</span>' : ''}<small>${d}</small></button>`).join('')}</div>
    <button class="backbtn">◀ VOLTAR</button></div>`));
  const nav = navigable([...el.querySelectorAll<HTMLElement>('.item')], {
    onConfirm: (i) => { nav.off(); leave(el); onPick(games[i][0]); },
    onBack: () => { nav.off(); leave(el); onBack(); },
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => { nav.off(); leave(el); onBack(); });
}

// ------------------------------------------------------------------ world ranking
export function rankingScreen(c: CareerData, onBack: () => void) {
  const me = rankOf(c.points);
  const row = (r: number, mine = false) => {
    const n = mine ? { name: c.me.name, country: c.me.country } : rankedName(r);
    return `<div class="rk ${mine ? 'me' : ''} ${r <= 8 && !mine ? 'star' : ''}"><b>${r}</b><span>${esc(n.name)}</span><small>${n.country}</small><i>${(mine ? c.points : Math.round(fieldPoints(r))).toLocaleString('pt-BR')}</i></div>`;
  };
  const top = [1, 2, 3, 4, 5].filter((r) => r < me);
  const around = [me - 2, me - 1].filter((r) => r > 5);
  const after = [me + 1, me + 2];
  const el = mount(h(`<div class="screen"><h1><span>RANKING MUNDIAL</span></h1><div class="sub">Você é o nº ${me} · faltam ${me > 1 ? Math.max(1, Math.ceil(fieldPoints(me - 1) - c.points)).toLocaleString('pt-BR') : 0} pts para subir uma posição</div>
    <div class="rklist">${top.map((r) => row(r)).join('')}${me > 8 ? '<div class="rk gap">···</div>' : ''}${around.map((r) => row(r)).join('')}${row(me, true)}${after.map((r) => row(r)).join('')}</div>
    <div class="opts" style="max-width:420px"><button class="item">VOLTAR</button></div></div>`));
  const nav = navigable([el.querySelector('.item') as HTMLElement], { onConfirm: () => { nav.off(); leave(el); onBack(); }, onBack: () => { nav.off(); leave(el); onBack(); } });
}

// ------------------------------------------------------------------ tournament bracket
export function bracketScreen(ev: EventDef, round: number, opponents: PlayerDef[], results: (boolean | null)[], me: PlayerDef, partner: PlayerDef | null, onPlay: () => void, onQuit: () => void) {
  const names = ROUND_NAMES(ev.rounds);
  const el = mount(h(`<div class="screen"><h1><span>${CATEGORY[ev.category].label}</span></h1><div class="sub">${esc(ev.name)} · ${ev.doubles ? 'DUPLAS' : 'SIMPLES'}</div>
    <div class="bracket">${names.map((n, i) => `<div class="ev ${i === round ? 'now' : ''} ${results[i] === true ? 'won' : results[i] === false ? 'lost' : ''}"><b>${n}</b>
      <span>${i <= round ? esc(opponents[i]?.name ?? '?') : '???'}</span><small>${results[i] === true ? 'VENCEU' : results[i] === false ? 'PERDEU' : i === round ? 'PRÓXIMO JOGO' : ''}</small></div>`).join('')}</div>
    <div class="sub" style="margin-top:16px">Você: <b style="color:#f5c542">${esc(me.name)}</b>${partner ? ` com <b style="color:#3ff7ff">${esc(partner.name)}</b>` : ''}</div>
    <div class="opts" style="max-width:520px"><button class="item go">JOGAR ${names[round]}</button><button class="item">DESISTIR DO TORNEIO</button></div></div>`));
  const items = [...el.querySelectorAll<HTMLElement>('.item')];
  const nav = navigable(items, { onConfirm: (i) => { nav.off(); leave(el); (i === 0 ? onPlay : onQuit)(); } });
}

// ------------------------------------------------------------------ evolution (spend attribute points)
export function evolveScreen(c: CareerData, onBack: () => void) {
  const keys = ['power', 'speed', 'serve', 'volley', 'technique'] as const;
  const label = { power: 'FORÇA', speed: 'VELOCIDADE', serve: 'SAQUE', volley: 'VOLEIO', technique: 'TÉCNICA' };
  const el = mount(h(`<div class="overlay"><div class="panel"><h2>EVOLUÇÃO</h2><div class="sub pts"></div>
    <div class="opts" style="margin:0">${keys.map((k) => `<div class="opt" data-k="${k}"><span>${label[k]}</span><span class="slider"><span class="b"><i></i></span><span class="v"></span></span></div>`).join('')}
    <button class="item">VOLTAR</button></div></div></div>`));
  const paint = () => {
    (el.querySelector('.pts') as HTMLElement).textContent = `${c.statPoints} ponto(s) disponível(is) · → para gastar`;
    for (const k of keys) {
      const r = el.querySelector(`[data-k="${k}"]`)!;
      (r.querySelector('.b i') as HTMLElement).style.width = `${c.me.stats[k]}%`;
      (r.querySelector('.v') as HTMLElement).textContent = String(c.me.stats[k]);
    }
  };
  const rows = [...el.querySelectorAll<HTMLElement>('.opt'), el.querySelector('.item') as HTMLElement];
  const spend = (i: number) => {
    const k = keys[i];
    if (!k || c.statPoints <= 0 || c.me.stats[k] >= 99) { Audio.play('ui_back'); return; }
    c.me.stats[k] = Math.min(99, c.me.stats[k] + 2);
    c.statPoints--;
    Audio.play('jingle_point', { vol: 0.4 });
    paint();
  };
  const nav = navigable(rows, {
    onLeftRight: (i, d) => { if (d > 0) spend(i); },
    onConfirm: (i) => { if (i === keys.length) { nav.off(); leave(el); onBack(); } else spend(i); },
    onBack: () => { nav.off(); leave(el); onBack(); },
  });
  paint();
  void Input;
}

// ------------------------------------------------------------------ pick a doubles partner
export function partnerScreen(c: CareerData, onBack: () => void) {
  const list = PLAYERS.filter((p) => !p.unlock);
  const el = mount(h(`<div class="screen"><h1><span>PARCEIRO DE DUPLAS</span></h1><div class="sub">Quem joga ao seu lado nos torneios de duplas</div>
    <div class="grid" style="grid-template-columns:repeat(4,minmax(0,1fr));max-width:900px">${list.map((p) => `<div class="card ${c.partnerId === p.id ? 'sel' : ''}"><img src="${Portraits.get(p.id)?.head ?? ''}"/><div class="nm">${p.short}</div></div>`).join('')}</div>
    <button class="backbtn">◀ VOLTAR</button></div>`));
  const cards = [...el.querySelectorAll<HTMLElement>('.card')];
  const nav = navigable(cards, {
    columns: 4, start: Math.max(0, list.findIndex((p) => p.id === c.partnerId)),
    onConfirm: (i) => { c.partnerId = list[i].id; nav.off(); leave(el); onBack(); },
    onBack: () => { nav.off(); leave(el); onBack(); },
  });
  el.querySelector('.backbtn')!.addEventListener('click', () => { nav.off(); leave(el); onBack(); });
}

// ------------------------------------------------------------------ simple message panel
/** Yes/no question; the safe answer is selected first. */
export function confirmPanel(title: string, lines: string[], yes: string, no: string, onYes: () => void, onNo: () => void) {
  const el = mount(h(`<div class="overlay"><div class="panel confirm"><div class="result-title lose">${title}</div>${lines.map((l) => `<p class="cmsg">${l}</p>`).join('')}<button class="item">${no}</button><button class="item danger">${yes}</button></div></div>`));
  const nav = navigable([...el.querySelectorAll<HTMLElement>('.item')], {
    onConfirm: (i) => { nav.off(); leave(el); (i === 1 ? onYes : onNo)(); },
    onBack: () => { nav.off(); leave(el); onNo(); },
  });
}

export function messagePanel(title: string, lines: string[], button: string, onOk: () => void, trophy = false) {
  // trophy: the cup and laurels from the art board, with the title on a ribbon below
  const head = trophy ? `<div class="trophy-head"><img src="assets/ui/icons/victory.webp" alt=""/><div class="ribbon"><span>${title}</span></div></div>` : `<div class="result-title">${title}</div>`;
  const el = mount(h(`<div class="overlay"><div class="panel ${trophy ? 'trophy-panel' : ''}">${head}${lines.map((l) => `<p class="cmsg">${l}</p>`).join('')}<button class="item">${button}</button></div></div>`));
  const nav = navigable([el.querySelector('.item') as HTMLElement], { onConfirm: () => { nav.off(); leave(el); onOk(); } });
}
