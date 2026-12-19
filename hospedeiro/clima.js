// HOSPEDEIRO — Pacote 15: clima, ciclo de dia e noite e efeitos de combate.
// Tudo desenhado por código (sem imagens novas). Carregado ANTES de game.js: aqui só há definições;
// nada no nível de cima usa W, H, ctx, game ou prefs, que vêm de game.js.
'use strict';

// ---------------------------------------------------------------- partículas reaproveitadas
// Duas reservas fixas de objetos (clima e combate). Nada é criado durante o jogo: um objeto que some
// volta para a lista livre. Se a reserva acaba, o efeito novo simplesmente não aparece.
function wxMakePool(n) {
  const all = [], free = [];
  for (let i = 0; i < n; i++) { const o = { on: false }; all.push(o); free.push(o); }
  return { all, free, live: [] };
}
const WXP = wxMakePool(900), VFXP = wxMakePool(420);
function wxCap(pool) {
  const q = prefs.wx; if (!q) return 0;
  const base = pool === WXP ? (usingTouch ? 320 : 640) : (usingTouch ? 200 : 400);
  return q === 1 ? base >> 1 : base;
}
function pget(pool) {
  if (pool.live.length >= wxCap(pool) || !pool.free.length) return null;
  const o = pool.free.pop();
  for (const k in o) if (k !== 'on') delete o[k];
  o.on = true; o.t = 0; pool.live.push(o);
  return o;
}
function pclear(pool) { for (const o of pool.live) { o.on = false; pool.free.push(o); } pool.live.length = 0; }
function pstep(pool, dt, fn) {
  const L = pool.live;
  for (let i = L.length - 1; i >= 0; i--) {
    const o = L[i]; o.t += dt;
    if (fn(o, dt) === false || o.t >= o.life) { o.on = false; pool.free.push(o); L[i] = L[L.length - 1]; L.pop(); }
  }
}

// sprites suaves gerados uma vez (névoa e brilho)
let wxSprites = null;
function wxSpr() {
  if (wxSprites) return wxSprites;
  const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  wxSprites = {
    fog: mk(256, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.55, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.setTransform(1, 0, 0, 0.5, 0, 0); x.translate(0, h / 2); x.fillStyle = g; x.fillRect(0, -h / 2, w, h * 2); }),
    glow: mk(32, 32, (x, w) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }),
  };
  return wxSprites;
}
// brilho colorido: desenha o sprite branco com 'lighter' e uma cor por cima
const wxGlowCache = {};
function wxGlow(col) {
  if (wxGlowCache[col]) return wxGlowCache[col];
  const s = wxSpr().glow, c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 32, 32);
  return (wxGlowCache[col] = c);
}

// ---------------------------------------------------------------- dia e noite
// save.dayT vai de 0 a 1: 0 manhã, 0,25 tarde, 0,5 pôr do sol, 0,75 noite. Um dia inteiro = 8 minutos de fase.
const DAY_CYCLE = 480;
const DAY_PHASES = [
  { id: 'manha', nome: 'Manhã', icon: '☀', mul: [255, 236, 214], mulA: 0.10, add: [255, 224, 170], addA: 0.08, dark: 0 },
  { id: 'tarde', nome: 'Tarde', icon: '☀', mul: [255, 255, 255], mulA: 0, add: [255, 255, 255], addA: 0, dark: 0 },
  { id: 'por', nome: 'Pôr do sol', icon: '◐', mul: [255, 150, 110], mulA: 0.34, add: [255, 120, 60], addA: 0.10, dark: 0.08 },
  { id: 'noite', nome: 'Noite', icon: '☾', mul: [70, 84, 150], mulA: 0.58, add: [90, 110, 255], addA: 0.04, dark: 0.35 },
];
const dayPhaseI = t => Math.floor(((t % 1) + 1) % 1 * 4) % 4;
const dayPhase = t => DAY_PHASES[dayPhaseI(t === undefined ? save.dayT : t)];
// mistura suave entre a fase atual e a próxima no último quarto de cada fase
function dayGrade(t) {
  const u = (((t % 1) + 1) % 1) * 4, i = Math.floor(u) % 4, f = u - Math.floor(u);
  const a = DAY_PHASES[i], b = DAY_PHASES[(i + 1) % 4], k = f < 0.75 ? 0 : (f - 0.75) / 0.25;
  const L = (x, y) => x + (y - x) * k, LV = (x, y) => x.map((v, j) => Math.round(L(v, y[j])));
  return { mul: LV(a.mul, b.mul), mulA: L(a.mulA, b.mulA), add: LV(a.add, b.add), addA: L(a.addA, b.addA), dark: L(a.dark, b.dark) };
}

// ---------------------------------------------------------------- clima por dimensão
// grade: quanto o ciclo de dia tinge o cenário (cenários com luz própria pintada recebem menos).
// sempre: camadas fixas da dimensão. opcoes: sorteio ponderado no começo da fase. fase: camadas extras por hora do dia.
// Pontos do cenário (cachoeiras, mar, braseiros, chão molhado) estão em coordenadas da imagem de 1536×504.
const WX_REGION = {
  0: { grade: 0.55, sempre: ['fogo'], opcoes: [[3, ['fumaca', 'brasa', 'poeira']], [2, ['cinzas', 'fumaca', 'brasa']], [1, ['chuva_leve', 'fumaca', 'reflexos']]], fase: { noite: ['brasa'] },
       fogo: [[250, 318, 1.0]], chao: [300, 470], reflexo: ['#ff9b4d', '#ffcf7a'] },
  1: { grade: 0.3, sempre: ['reflexos'], opcoes: [[2, ['chuva_leve']], [2, ['chuva_forte', 'neblina']], [1, ['tempestade', 'relampago']], [1, ['neblina', 'agua']]], fase: {},
       chao: [330, 470], reflexo: ['#ff4fae', '#4fe3ff', '#b36bff'] },
  2: { grade: 0.55, sempre: ['cachoeira'], opcoes: [[2, ['folhas']], [2, ['petalas']], [1, ['folhas', 'vento']], [1, ['chuva_leve', 'neblina']]], fase: { manha: ['neblina'], noite: ['vagalumes'] },
       quedas: [[1243, 222, 76, 96], [1314, 120, 30, 96]], chao: [400, 470] },
  3: { grade: 0.45, sempre: ['reflexos'], opcoes: [[3, ['neve']], [1, ['nevasca', 'vento']], [1, ['neve', 'neblina']]], fase: { noite: ['aurora'] },
       chao: [330, 440], reflexo: ['#bff0ff', '#9fd8ff'] },
  4: { grade: 0.2, sempre: [], opcoes: [[2, ['faiscas']], [2, ['meteoros', 'faiscas']], [1, ['espiritos']]], fase: { noite: ['meteoros'] }, ceu: [70, 250], chao: [340, 440] },
  5: { grade: 0.3, sempre: ['reflexos'], opcoes: [[2, ['bolhas', 'esporos']], [1, ['neblina', 'esporos']], [1, ['agua', 'bolhas']], [1, ['fumaca', 'esporos']]], fase: { noite: ['espiritos'] },
       chao: [330, 420], reflexo: ['#5dff7a', '#b8ff6b'], nevoa: '#9dff9a', veneno: true },
  6: { grade: 1, sempre: ['ondas', 'cachoeira'], opcoes: [[2, []], [2, ['vento', 'poeira']], [1, ['chuva_leve', 'reflexos']], [1, ['tempestade', 'relampago', 'reflexos']]], fase: { manha: ['neblina'], noite: ['vagalumes'] },
       quedas: [[1010, 168, 38, 112]], mar: [180, 1150, 270, 348], chao: [345, 470], reflexo: ['#cfefff', '#ffffff'] },
  7: { grade: 0.35, sempre: ['cinzas', 'fogo'], opcoes: [[2, ['neblina']], [1, ['relampago', 'chuva_leve']], [2, ['espiritos']], [1, ['meteoros', 'neblina']]], fase: { noite: ['espiritos'] },
       fogo: [[64, 236, 0.8], [354, 236, 0.8], [1304, 236, 0.8], [1494, 236, 0.8]], ceu: [20, 200], chao: [340, 470], nevoa: '#f2ecff' },
};
const WX_NOME = {
  chuva_leve: 'Garoa', chuva_forte: 'Chuva forte', tempestade: 'Tempestade', neve: 'Neve', nevasca: 'Nevasca', neblina: 'Neblina',
  fumaca: 'Fumaça', cinzas: 'Cinzas', folhas: 'Folhas ao vento', petalas: 'Pétalas', vento: 'Ventania', poeira: 'Poeira', bolhas: 'Bolhas',
  agua: 'Goteiras', espiritos: 'Almas errantes', vagalumes: 'Vaga-lumes', meteoros: 'Chuva de meteoros', aurora: 'Aurora', faiscas: 'Faíscas', esporos: 'Esporos', brasa: 'Brasas',
};
// quantidades-alvo por camada (no modo completo; o modo leve usa metade)
const WX_N = { chuva_leve: 70, chuva_forte: 170, tempestade: 240, neve: 110, nevasca: 300, fumaca: 14, cinzas: 34, folhas: 30, petalas: 42, vento: 10,
  poeira: 18, bolhas: 20, agua: 10, espiritos: 14, vagalumes: 20, brasa: 26, faiscas: 0, esporos: 26 };

const WX = { region: null, layers: new Set(), nome: '', wind: 0, flash: 0, bolt: null, nextBolt: 6, nextMeteor: 2, nextSpark: 1, t: 0, counts: {} };

function wxRoll(def, phaseId) {
  const tot = def.opcoes.reduce((s, o) => s + o[0], 0);
  let r = Math.random() * tot, pickL = def.opcoes[0][1];
  for (const [w, l] of def.opcoes) { if ((r -= w) < 0) { pickL = l; break; } }
  return [...def.sempre, ...pickL, ...(def.fase[phaseId] || [])];
}
function wxInit(region, force) {
  const def = WX_REGION[region.i] || { grade: 0.5, sempre: [], opcoes: [[1, []]], fase: {} };
  WX.region = region; WX.def = def; WX.t = 0; WX.flash = 0; WX.bolt = null; WX.nextBolt = rand(3, 7); WX.nextMeteor = rand(1, 3);
  WX.phaseI = dayPhaseI(save.dayT);
  const layers = force || wxRoll(def, DAY_PHASES[WX.phaseI].id);
  WX.layers = new Set(layers);
  WX.wind = WX.layers.has('nevasca') ? -260 : WX.layers.has('vento') ? -160 : WX.layers.has('tempestade') ? -140 : 0;
  const main = layers.find(l => WX_NOME[l] && !def.sempre.includes(l));
  WX.nome = main ? WX_NOME[main] : 'Céu limpo';
  pclear(WXP); pclear(VFXP); WX.counts = {};
  if (prefs.wx) for (let i = 0; i < 4; i++) wxStep(0.25, true); // já começa com o clima espalhado pela tela
}
// a fase do dia mudou durante a fase: refaz só as camadas que dependem da hora
function wxPhaseChange() {
  const def = WX.def, old = DAY_PHASES[WX.phaseI].id; WX.phaseI = dayPhaseI(save.dayT);
  const nw = DAY_PHASES[WX.phaseI].id;
  for (const l of def.fase[old] || []) if (!def.sempre.includes(l)) WX.layers.delete(l);
  for (const l of def.fase[nw] || []) WX.layers.add(l);
  if (game && game.player) popup(game.player.x, game.player.y - 175, DAY_PHASES[WX.phaseI].nome.toUpperCase(), '#ffe2a8', 14);
}

// ---------------------------------------------------------------- atualização
function wxUpdate(dt) {
  const g = game; if (!g || !WX.region) return;
  if (prefs.day && !g.over) {
    save.dayT = ((save.dayT || 0) + dt / DAY_CYCLE) % 1;
    if (dayPhaseI(save.dayT) !== WX.phaseI) wxPhaseChange();
  }
  WX.t += dt;
  if (WX.flash > 0) WX.flash -= dt;
  if (WX.bolt && (WX.bolt.t += dt) > 0.22) WX.bolt = null;
  wxStep(dt, false);
  vfxUpdate(dt);
}
function wxStep(dt, warm) {
  const L = WX.layers, half = prefs.wx === 1 ? 0.5 : 1;
  if (!prefs.wx) { if (WXP.live.length) pclear(WXP); return; }
  // repõe partículas até a quantidade-alvo de cada camada
  const c = WX.counts; for (const k in c) c[k] = 0;
  for (const o of WXP.live) c[o.k] = (c[o.k] || 0) + 1;
  for (const k of L) {
    const want = Math.round((WX_N[k] || 0) * half * (usingTouch ? 0.7 : 1));
    let n = c[k] || 0, guard = 0;
    while (n < want && guard++ < 40) { if (!wxSpawn(k, warm)) break; n++; }
  }
  if (L.has('relampago') || L.has('tempestade')) {
    if ((WX.nextBolt -= dt) <= 0 && !warm) { WX.nextBolt = rand(4, 10); wxLightning(); }
  }
  if (L.has('meteoros') && (WX.nextMeteor -= dt) <= 0) { WX.nextMeteor = rand(1.2, 4); wxSpawn('meteoro', warm); }
  if (L.has('faiscas') && (WX.nextSpark -= dt) <= 0) { WX.nextSpark = rand(0.6, 1.8); const x = rand(40, W - 40); for (let i = 0; i < 9; i++) wxSpawn('faisca', false, x); }
  if (L.has('cachoeira') && Math.random() < dt * 14) wxSpawn('nevoa_queda');
  if (L.has('fogo') && Math.random() < dt * 10) wxSpawn('fumaca_fogo');
  if (L.has('ondas')) for (let i = 0; i < 2; i++) if (Math.random() < dt * 22) wxSpawn('onda');
  const gy = (WX.def.chao || [340, 470]);
  pstep(WXP, dt, o => {
    o.x += (o.vx + (o.windK ? WX.wind * o.windK : 0)) * dt; o.y += o.vy * dt;
    switch (o.k) {
      case 'neve': case 'nevasca': case 'cinzas': o.x += Math.sin(o.t * 1.7 + o.s) * 18 * dt; break;
      case 'folhas': case 'petalas': o.x += Math.sin(o.t * 2.2 + o.s) * 30 * dt; o.rot += o.vr * dt; break;
      case 'bolhas': o.x += Math.sin(o.t * 3 + o.s) * 14 * dt; if (o.y < o.pop) { wxSpawn('estouro', false, o.x, o.y); return false; } break;
      case 'vagalumes': o.vx += rand(-60, 60) * dt; o.vy += rand(-40, 40) * dt; o.vx *= 0.98; o.vy *= 0.98; if (o.y < H * 0.35 || o.y > H - 20) o.vy *= -1; break;
      case 'espiritos': o.x += Math.sin(o.t * 1.3 + o.s) * 22 * dt; break;
      case 'faisca': o.vy += 700 * dt; break;
      case 'fumaca': case 'fumaca_fogo': case 'nevoa_queda': o.r += o.vr * dt; break;
      case 'chuva_leve': case 'chuva_forte': case 'tempestade': case 'agua':
        if (o.y > o.floor) { if (prefs.wx === 2 && Math.random() < 0.5) wxSpawn('respingo', false, o.x, o.floor); return false; } break;
    }
    if (o.wrap && (o.y > H + 30 || o.y < -60 || o.x < -80 || o.x > W + 80)) return false;
  });
  // câmera: o clima é desenhado na tela, mas as partículas ligadas ao cenário acompanham o mundo
  void gy;
}
function wxSpawn(k, warm, ax, ay) {
  const o = pget(WXP); if (!o) return null;
  o.k = k; o.life = 99; o.vx = 0; o.vy = 0; o.s = rand(0, 9); o.wrap = true; o.windK = 0;
  const ch = WX.def.chao || [340, 470], top = warm ? rand(-20, H) : rand(-40, -5);
  switch (k) {
    case 'chuva_leve': case 'chuva_forte': case 'tempestade':
      o.x = rand(-40, W + 120); o.y = top; o.vy = k === 'chuva_leve' ? rand(480, 600) : rand(640, 820); o.vx = -50; o.windK = 1;
      o.len = k === 'chuva_leve' ? rand(7, 11) : rand(12, 20); o.a = k === 'chuva_leve' ? 0.35 : 0.5; o.floor = rand(ch[0], H + 10); break;
    case 'agua': o.x = rand(0, W); o.y = warm ? rand(0, H) : rand(-10, 30); o.vy = rand(260, 360); o.len = 4; o.a = 0.6; o.floor = rand(ch[0], ch[1]); break;
    case 'neve': o.x = rand(-20, W + 60); o.y = top; o.vy = rand(30, 70); o.vx = rand(-10, 10); o.windK = 0.6; o.size = Math.round(rand(2, 5)); break;
    case 'nevasca': o.x = rand(0, W + 200); o.y = top; o.vy = rand(90, 170); o.vx = rand(-60, -20); o.windK = 1; o.size = rand(2, 4); break;
    case 'cinzas': o.x = rand(-20, W + 20); o.y = top; o.vy = rand(18, 45); o.vx = rand(-18, 18); o.windK = 0.4; o.size = rand(1.5, 3); o.hot = Math.random() < 0.2; break;
    case 'folhas': case 'petalas':
      o.x = rand(0, W + 80); o.y = top; o.vy = rand(30, 65); o.vx = rand(-35, 5); o.windK = 0.7; o.rot = rand(0, 6); o.vr = rand(-4, 4);
      o.col = k === 'petalas' ? pick(['#ffb7d5', '#ffd1e3', '#ff8fbf', '#fff0f6']) : pick(['#ff7a2f', '#ffb13b', '#d94b2b', '#ffd25d']); o.size = k === 'petalas' ? rand(4, 6.5) : rand(5, 8); break;
    case 'vento': o.x = W + rand(0, 200); o.y = rand(20, H - 30); o.vx = -rand(650, 900); o.len = rand(40, 110); o.a = rand(0.12, 0.28); if (warm) o.x = rand(0, W); break;
    case 'poeira': o.x = rand(0, W); o.y = warm ? rand(0, H) : H + 5; o.vy = -rand(10, 30); o.vx = rand(-14, 14); o.windK = 0.5; o.size = rand(1, 2.5); break;
    case 'bolhas': o.x = rand(0, W); o.y = warm ? rand(H * 0.3, H) : H + 8; o.vy = -rand(30, 70); o.r = rand(2, 6); o.pop = rand(40, H * 0.6); break;
    case 'estouro': o.x = ax; o.y = ay; o.life = 0.18; o.wrap = false; break;
    case 'espiritos': o.x = rand(0, W); o.y = warm ? rand(0, H) : H + 10; o.vy = -rand(14, 34); o.col = pick(['#b36bff', '#7dd8ff', '#cfa8ff']); o.size = rand(14, 24); break;
    case 'vagalumes': o.x = rand(0, W); o.y = rand(H * 0.4, H - 30); o.vx = rand(-20, 20); o.vy = rand(-10, 10); o.size = rand(9, 14); o.wrap = true; break;
    case 'brasa': o.x = rand(0, W); o.y = warm ? rand(0, H) : H + 5; o.vy = -rand(30, 70); o.vx = rand(-20, 20); o.windK = 0.5; o.size = rand(1.5, 3); break;
    case 'esporos': o.x = rand(0, W); o.y = warm ? rand(0, H) : H + 5; o.vy = -rand(10, 30); o.vx = rand(-8, 8); o.size = rand(7, 12); break;
    case 'fumaca': o.x = rand(-40, W); o.y = warm ? rand(H * 0.2, H) : H + 40; o.vy = -rand(10, 22); o.vx = rand(4, 16); o.windK = 0.3; o.r = rand(26, 50); o.vr = rand(3, 8); o.a = rand(0.06, 0.12); o.life = rand(10, 18); break;
    case 'faisca': o.x = ax + rand(-6, 6); o.y = rand(WX.def.ceu ? WX.def.ceu[0] : 30, 120); o.vx = rand(-160, 160); o.vy = rand(-180, 20); o.life = rand(0.4, 0.8); o.wrap = false; break;
    case 'meteoro': { const c2 = WX.def.ceu || [10, 160]; o.x = rand(W * 0.3, W + 100); o.y = rand(c2[0], c2[0] + 40); o.vx = -rand(380, 560); o.vy = rand(140, 220); o.life = rand(0.6, 1.1); o.len = rand(50, 90); o.wrap = false; o.maxY = c2[1]; break; }
    // ligados ao mundo (posição x em coordenadas do mundo)
    case 'nevoa_queda': { const q = pick(WX.def.quedas || [[0, 0, 0, 0]]), w = wxBgWorld(q[0], q[2]); if (w === null) { o.life = 0; break; }
      o.world = true; o.x = w + rand(0, q[2]); o.y = q[1] + q[3] - rand(0, 6); o.vy = -rand(4, 14); o.vx = rand(-10, 10); o.r = rand(6, 12); o.vr = rand(8, 16); o.a = 0.18; o.life = rand(0.8, 1.4); o.wrap = false; break; }
    case 'fumaca_fogo': { const f = pick(WX.def.fogo || [[0, 0, 0]]), w = wxBgWorld(f[0], 0); if (w === null) { o.life = 0; break; }
      o.world = true; o.x = w + rand(-4, 4); o.y = f[1] - 14 * f[2]; o.vy = -rand(26, 44); o.vx = rand(-4, 10); o.r = rand(4, 7); o.vr = rand(8, 14); o.a = 0.12; o.life = rand(1.4, 2.2); o.wrap = false; break; }
    case 'onda': { const m = WX.def.mar; if (!m) { o.life = 0; break; } const w = wxBgWorld(m[0], m[1] - m[0]); if (w === null) { o.life = 0; break; }
      o.world = true; o.x = w + rand(0, m[1] - m[0]); o.y = rand(m[2], m[3]); o.len = rand(6, 18) * (0.5 + (o.y - m[2]) / (m[3] - m[2])); o.life = rand(0.6, 1.4); o.vx = rand(-6, 6); o.wrap = false; break; }
    case 'respingo': o.x = ax; o.y = ay; o.life = 0.22; o.wrap = false; break;
    default: o.life = 0;
  }
  // com vento forte, parte do que cai entra pela lateral de onde o vento vem (senão some antes do meio da tela)
  if (!warm && o.windK && o.vy > 0) {
    const hx = Math.abs(o.vx + WX.wind * o.windK), pSide = hx / (hx + o.vy);
    if (Math.random() < pSide) { o.y = rand(-20, H * 0.85); o.x = (o.vx + WX.wind * o.windK) < 0 ? W + rand(5, 60) : -rand(5, 60); }
  }
  return o;
}
// posição no mundo de um ponto do cenário que esteja visível (o cenário alterna normal e espelhado)
function wxBgWorld(x0, w) {
  const g = game, img = IMG.stage[g.region.i]; if (!img) return null;
  const tw = img.width, k0 = Math.floor(g.camX / tw), cands = [];
  for (let k = k0; k <= k0 + 1; k++) cands.push(k * tw + (k % 2 === 0 ? x0 : tw - x0 - w));
  const vis = cands.filter(x => x + w > g.camX - 20 && x < g.camX + W + 20);
  return vis.length ? pick(vis) : null;
}
function wxBgEach(x0, w, fn) {
  const g = game, img = IMG.stage[g.region.i]; if (!img) return;
  const tw = img.width, k0 = Math.floor(g.camX / tw);
  for (let k = k0; k <= k0 + 1; k++) { const x = k * tw + (k % 2 === 0 ? x0 : tw - x0 - w) - g.camX; if (x + w > -20 && x < W + 20) fn(x, k % 2 === 1); }
}
function wxLightning() {
  const x0 = rand(80, W - 80), pts = [[x0, -10]];
  let x = x0, y = -10; const yEnd = (WX.def.chao || [340])[0] - rand(0, 60);
  while (y < yEnd) { y += rand(18, 40); x += rand(-26, 26); pts.push([x, y]); }
  const br = []; for (let i = 2; i < pts.length - 1; i += 3) if (Math.random() < 0.5) { let [bx, by] = pts[i]; const seg = [[bx, by]]; for (let j = 0; j < 3; j++) { bx += rand(-30, 30); by += rand(14, 28); seg.push([bx, by]); } br.push(seg); }
  WX.bolt = { pts, br, t: 0 }; WX.flash = 0.35; WX.bolts = (WX.bolts || 0) + 1;
  const d = rand(0.2, 0.9); setTimeout(() => { if (scene === 'stage') noise(1.3, 0.28, 160); }, d * 1000);
  if (game) game.shake = Math.max(game.shake, 3);
}

// ---------------------------------------------------------------- desenho
// fundo: depois do cenário, antes dos personagens
function wxDrawBack() {
  if (!prefs.wx || !WX.region) return;
  const g = game, L = WX.layers, t = WX.t, D = WX.def;
  if (L.has('aurora')) wxAurora(t);
  if (L.has('cachoeira') && D.quedas) for (const q of D.quedas) wxBgEach(q[0], q[2], (x) => wxFall(x, q[1], q[2], q[3], t));
  if (L.has('reflexos') && D.reflexo) wxReflex(D, t);
  ctx.save();
  for (const o of WXP.live) {
    const sx = o.world ? o.x - g.camX : o.x;
    switch (o.k) {
      case 'meteoro': {
        if (o.y > o.maxY) break;
        const k = 1 - o.t / o.life, nx = o.vx / Math.hypot(o.vx, o.vy), ny = o.vy / Math.hypot(o.vx, o.vy);
        const gr = ctx.createLinearGradient(sx, o.y, sx - nx * o.len, o.y - ny * o.len); gr.addColorStop(0, `rgba(255,250,230,${0.9 * k})`); gr.addColorStop(1, 'rgba(255,200,140,0)');
        ctx.strokeStyle = gr; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, o.y); ctx.lineTo(sx - nx * o.len, o.y - ny * o.len); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.drawImage(wxGlow('#ffe9b0'), sx - 6, o.y - 6, 12, 12); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; break;
      }
      case 'onda': { const k = Math.sin(o.t / o.life * Math.PI); ctx.fillStyle = `rgba(245,253,255,${0.85 * k})`; ctx.fillRect(Math.round(sx), Math.round(o.y), Math.round(o.len), 2); ctx.fillStyle = `rgba(120,200,235,${0.5 * k})`; ctx.fillRect(Math.round(sx + 2), Math.round(o.y) + 2, Math.round(o.len * 0.7), 1); break; }
      case 'nevoa_queda': { const k = 1 - o.t / o.life; ctx.globalAlpha = o.a * k; ctx.drawImage(wxSpr().fog, sx - o.r, o.y - o.r * 0.5, o.r * 2, o.r); ctx.globalAlpha = 1; break; }
      case 'fumaca_fogo': { const k = 1 - o.t / o.life; ctx.globalAlpha = o.a * k; ctx.filter = 'none'; ctx.drawImage(wxSpr().fog, sx - o.r, o.y - o.r * 0.5, o.r * 2, o.r); ctx.globalAlpha = 1; break; }
      case 'faisca': { const k = 1 - o.t / o.life; ctx.strokeStyle = `rgba(255,${200 + Math.round(55 * k)},120,${k})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, o.y); ctx.lineTo(sx - o.vx * 0.02, o.y - o.vy * 0.02); ctx.stroke(); break; }
    }
  }
  ctx.restore();
}
function wxAurora(t) {
  const cols = [[90, 255, 170], [120, 200, 255], [190, 120, 255]];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let r = 0; r < 3; r++) {
    const [cr, cg, cb] = cols[r];
    for (let x = 0; x < W; x += 6) {
      const y = 26 + r * 16 + Math.sin(x * 0.008 + t * 0.35 + r * 2) * 16 + Math.sin(x * 0.021 - t * 0.6 + r) * 7;
      const h = 34 + Math.sin(x * 0.015 + t * 0.8 + r * 3) * 14;
      const a = 0.05 + 0.04 * Math.sin(x * 0.03 + t * 1.3 + r);
      const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(${cr},${cg},${cb},0)`); gr.addColorStop(0.35, `rgba(${cr},${cg},${cb},${a})`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = gr; ctx.fillRect(x, y, 6, h);
    }
  }
  ctx.restore();
}
function wxFall(x, y, w, h, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i < w; i += 3) {
    const sp = 160 + (i * 37 % 60), off = (t * sp + i * 53) % 18;
    ctx.fillStyle = (i * 7) % 3 ? 'rgba(255,255,255,0.32)' : 'rgba(200,240,255,0.42)';
    for (let yy = y - 18 + off; yy < y + h; yy += 18) ctx.fillRect(Math.round(x + i), Math.round(yy), 1, 7);
  }
  ctx.restore();
  ctx.fillStyle = `rgba(255,255,255,${0.16 + 0.06 * Math.sin(t * 9)})`; ctx.fillRect(x - 2, y + h - 3, w + 4, 3);
}
function wxReflex(D, t) {
  const [y0, y1] = D.chao, cols = D.reflexo, rain = WX.layers.has('chuva_leve') || WX.layers.has('chuva_forte') || WX.layers.has('tempestade') || WX.region.i === 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // faixas de luz que tremem no chão molhado, presas ao cenário (acompanham a câmera)
  for (let i = 0; i < 9; i++) {
    const bx = (i * 173) % 1536;
    wxBgEach(bx, 26, (x) => {
      const a = (rain ? 0.07 : 0.045) * (0.6 + 0.4 * Math.sin(t * 3 + i * 1.7));
      const c = cols[i % cols.length];
      for (let yy = y0 + 6 + (i % 3) * 8; yy < y1 - 6; yy += 6) {
        const wob = Math.sin(yy * 0.3 + t * 5 + i) * 3;
        ctx.globalAlpha = a * (1 - (yy - y0) / (y1 - y0)); ctx.fillStyle = c; ctx.fillRect(Math.round(x + wob), yy, 16 + (i % 3) * 6, 2);
      }
    });
  }
  ctx.restore();
}
function wxFire(x, y, s, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fl = 0.8 + 0.2 * Math.sin(t * 17) + 0.1 * Math.sin(t * 41);
  ctx.globalAlpha = 0.5 * fl; ctx.drawImage(wxGlow('#ff8a3d'), x - 34 * s, y - 40 * s, 68 * s, 68 * s);
  for (let i = 0; i < 5; i++) {
    const ph = t * (6 + i) + i * 2, hh = (14 + 6 * Math.sin(ph)) * s, ww = (7 - i) * s;
    ctx.globalAlpha = 0.55; ctx.fillStyle = i < 2 ? '#ff5a1f' : i < 4 ? '#ffb13b' : '#fff1a8';
    ctx.beginPath(); ctx.moveTo(x - ww + Math.sin(ph) * 2, y); ctx.quadraticCurveTo(x + Math.sin(ph * 1.3) * 4 * s, y - hh * 1.4, x + ww, y); ctx.fill();
  }
  ctx.restore();
}
// frente: por cima dos personagens (antes do HUD)
function wxDrawFront() {
  if (!WX.region) return;
  const g = game, L = WX.layers;
  if (prefs.wx) {
    ctx.save();
    for (const o of WXP.live) {
      const sx = o.world ? o.x - g.camX : o.x;
      switch (o.k) {
        case 'chuva_leve': case 'chuva_forte': case 'tempestade': {
          const dx = (o.vx + WX.wind * o.windK) / o.vy * o.len;
          ctx.lineWidth = 1; ctx.strokeStyle = `rgba(30,45,80,${o.a * 0.5})`; ctx.beginPath(); ctx.moveTo(sx + 1, o.y); ctx.lineTo(sx + 1 - dx, o.y - o.len); ctx.stroke();
          ctx.strokeStyle = `rgba(225,238,255,${Math.min(1, o.a + 0.25)})`; ctx.beginPath(); ctx.moveTo(sx, o.y); ctx.lineTo(sx - dx, o.y - o.len); ctx.stroke(); break;
        }
        case 'agua': ctx.fillStyle = 'rgba(200,235,255,0.6)'; ctx.fillRect(Math.round(sx), Math.round(o.y), 1, 4); break;
        case 'respingo': { const k = o.t / o.life; ctx.strokeStyle = `rgba(210,230,255,${0.5 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx, o.y, 2 + k * 6, 1 + k * 2, 0, 0, Math.PI * 2); ctx.stroke(); break; }
        case 'neve': ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillRect(Math.round(sx), Math.round(o.y), o.size, o.size); break;
        case 'nevasca': { const vx = o.vx + WX.wind, sp = Math.hypot(vx, o.vy), l = 9; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = o.size * 0.8;
          ctx.beginPath(); ctx.moveTo(sx, o.y); ctx.lineTo(sx - vx / sp * l, o.y - o.vy / sp * l); ctx.stroke(); break; }
        case 'cinzas': ctx.fillStyle = o.hot ? `rgba(255,140,60,${0.5 + 0.4 * Math.sin(o.t * 8 + o.s)})` : 'rgba(170,160,175,0.7)'; ctx.fillRect(Math.round(sx), Math.round(o.y), o.size, o.size); break;
        case 'folhas': case 'petalas':
          ctx.save(); ctx.translate(sx, o.y); ctx.rotate(o.rot); ctx.scale(1, Math.abs(Math.cos(o.rot * 1.3)) * 0.8 + 0.2);
          ctx.fillStyle = o.col; ctx.beginPath(); ctx.ellipse(0, 0, o.size, o.size * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break;
        case 'vento': { const gr = ctx.createLinearGradient(sx, 0, sx + o.len, 0); gr.addColorStop(0, `rgba(255,255,255,${o.a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(sx, o.y, o.len, 1); break; }
        case 'poeira': ctx.fillStyle = 'rgba(240,220,180,0.45)'; ctx.fillRect(Math.round(sx), Math.round(o.y), o.size, o.size); break;
        case 'bolhas': ctx.strokeStyle = 'rgba(200,255,220,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx, o.y, o.r, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(Math.round(sx - o.r * 0.4), Math.round(o.y - o.r * 0.5), 1, 1); break;
        case 'estouro': { const k = o.t / o.life; ctx.fillStyle = `rgba(220,255,230,${1 - k})`; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; ctx.fillRect(Math.round(sx + Math.cos(a) * (3 + k * 6)), Math.round(o.y + Math.sin(a) * (3 + k * 6)), 1, 1); } break; }
        case 'fumaca': { const k = Math.min(1, o.t / 2) * (1 - o.t / o.life); ctx.globalAlpha = o.a * k; ctx.drawImage(wxSpr().fog, sx - o.r, o.y - o.r * 0.5, o.r * 2, o.r); ctx.globalAlpha = 1; break; }
        case '_luz': {
          const col = o.k === 'vagalumes' ? '#d8ff6a' : o.k === 'brasa' ? '#ff8a3d' : o.k === 'esporos' ? '#9dff7a' : o.col;
          const tw = o.k === 'vagalumes' ? Math.max(0, Math.sin(o.t * 3 + o.s)) : 0.6 + 0.4 * Math.sin(o.t * 5 + o.s);
          const sz = o.k === 'brasa' ? 8 : o.size;
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8 * tw; ctx.drawImage(wxGlow(col), sx - sz / 2, o.y - sz / 2, sz, sz);
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; break;
        }
      }
    }
    ctx.restore();
    if (L.has('neblina') || L.has('nevasca')) wxFog(L.has('nevasca') ? '#ffffff' : (WX.def.nevoa || '#e8e4f0'), L.has('nevasca') ? 0.7 : 0.6);
  }
}
const wxFogCache = {};
function wxFogSpr(col) {
  if (wxFogCache[col]) return wxFogCache[col];
  const s = wxSpr().fog, c = document.createElement('canvas'); c.width = s.width; c.height = s.height;
  const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  return (wxFogCache[col] = c);
}
function wxFog(col, a) {
  const s = wxFogSpr(col), t = WX.t;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 6; i++) {
    const w = 520 + i * 60, x = ((t * (12 + i * 5) + i * 300) % (W + w)) - w, y = H * 0.45 + (i % 3) * 50 + Math.sin(t * 0.3 + i) * 12;
    ctx.drawImage(s, x, y - w * 0.18, w, w * 0.36);
  }
  const gr = ctx.createLinearGradient(0, H * 0.55, 0, H); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, col);
  ctx.globalAlpha = a * 0.5; ctx.fillStyle = gr; ctx.fillRect(0, H * 0.55, W, H * 0.45);
  ctx.restore();
}
// tinta do horário + relâmpago, sobre o mundo e abaixo do HUD
function wxDrawGrade() {
  if (!WX.region) return;
  const g = game;
  // céu fechado quando chove
  const L = WX.layers, oc = L.has('tempestade') ? 0.42 : L.has('chuva_forte') || L.has('nevasca') ? 0.3 : L.has('chuva_leve') ? 0.16 : 0;
  if (oc && prefs.wx) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const v = Math.round(255 * (1 - oc * 0.6)); ctx.fillStyle = `rgb(${v - 8},${v - 4},${v + 8 > 255 ? 255 : v + 8})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (prefs.day) {
    const G = dayGrade(save.dayT), k = WX.def.grade;
    if (G.mulA > 0.001) {
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      const m = G.mul.map(v => Math.round(255 - (255 - v) * Math.min(1, G.mulA * k * 1.6)));
      ctx.fillStyle = `rgb(${m[0]},${m[1]},${m[2]})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (G.addA > 0.001) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(${G.add[0]},${G.add[1]},${G.add[2]},${G.addA * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (G.dark * k > 0.02) {
      // vinheta de noite com uma luz em volta do jogador
      const p = g.spirit ? g.spirit : g.player, px = (p.x || 0) - g.camX, py = (p.y || H * 0.7) - 60;
      const gr = ctx.createRadialGradient(px, py, 40, px, py, 520);
      gr.addColorStop(0, 'rgba(0,0,10,0)'); gr.addColorStop(0.45, `rgba(0,0,20,${G.dark * k * 0.35})`); gr.addColorStop(1, `rgba(0,0,25,${G.dark * k})`);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = G.dark * k * 0.35; ctx.drawImage(wxGlow('#ffcf8a'), px - 110, py - 90, 220, 220); ctx.restore();
    }
  }
  if (WX.flash > 0) {
    const a = WX.flash > 0.25 ? 0.65 : WX.flash > 0.18 ? 0.1 : WX.flash > 0.1 ? 0.45 : WX.flash * 2;
    ctx.fillStyle = `rgba(235,240,255,${a})`; ctx.fillRect(0, 0, W, H);
  }
}

// ---------------------------------------------------------------- efeitos de combate
// todos usam a reserva VFXP; coordenadas do mundo (x, y do chão, z altura)
function vadd(k, x, y, z, o2) {
  const o = pget(VFXP); if (!o) return null;
  o.k = k; o.x = x; o.y = y; o.z = z || 0; o.vx = 0; o.vy = 0; o.vz = 0; o.life = 0.4;
  if (o2) Object.assign(o, o2);
  return o;
}
// faíscas de impacto: riscos que saem do ponto do golpe
function vfxHit(x, y, z, heavy, crit, col = '#fff1b0') {
  const n = crit ? 14 : heavy ? 10 : 6;
  for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), s = rand(220, crit ? 620 : 460); vadd('spark', x, y, z, { vx: Math.cos(a) * s, vz: Math.sin(a) * s, life: rand(0.12, 0.24), col, len: rand(6, crit ? 18 : 12) }); }
  vadd('flash', x, y, z, { life: crit ? 0.2 : 0.12, r: crit ? 46 : heavy ? 34 : 22, col: crit ? '#ffffff' : '#fff6c0' });
  if (crit) { vadd('star', x, y, z, { life: 0.3, r: 40, col: '#ffe76b' }); vadd('shock', x, y, 0, { life: 0.3, r: 70, col: '#ffe76b' }); }
}
function vfxShock(x, y, col = '#ffffff', r = 140) {
  vadd('shock', x, y, 0, { life: 0.45, r, col });
  vadd('shock', x, y, 0, { life: 0.3, r: r * 0.6, col: '#ffffff' });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; vadd('smoke', x + Math.cos(a) * 20, y + Math.sin(a) * 8, 6, { vx: Math.cos(a) * 160, vy: Math.sin(a) * 50, life: 0.45, r: 8, vr: 24, col: 'rgba(200,190,170,1)', a: 0.22 }); }
}
function vfxExplosion(x, y, z = 40, col = '#ffb35d', size = 1) {
  vadd('flash', x, y, z, { life: 0.22, r: 90 * size, col: '#fff2c0' });
  for (let i = 0; i < 10; i++) { const a = rand(0, Math.PI * 2), s = rand(40, 140) * size; vadd('fire', x, y, z, { vx: Math.cos(a) * s, vz: Math.sin(a) * s * 0.7 + 30, life: rand(0.35, 0.6), r: rand(12, 22) * size, col }); }
  for (let i = 0; i < 8; i++) { const a = rand(0, Math.PI * 2), s = rand(30, 90) * size; vadd('smoke', x, y, z, { vx: Math.cos(a) * s, vz: 40 + rand(0, 40), life: rand(0.7, 1.1), r: 16 * size, vr: 26, col: 'rgba(80,70,70,1)', a: 0.4 }); }
  for (let i = 0; i < 12; i++) { const a = rand(0, Math.PI * 2), s = rand(240, 520) * size; vadd('spark', x, y, z, { vx: Math.cos(a) * s, vz: Math.sin(a) * s, life: rand(0.2, 0.4), col: '#ffd27a', len: 10 }); }
  vfxShock(x, y, col, 160 * size);
}
function vfxHeal(f, col = '#8dff6a') {
  for (let i = 0; i < 7; i++) vadd('glyph', f.x + rand(-26, 26), f.y, rand(20, 90), { vz: rand(50, 90), life: rand(0.6, 0.9), ch: '+', col, size: rand(10, 16) });
  vadd('pillar', f.x, f.y, 0, { life: 0.5, w: 46, h: 170, col });
}
function vfxLevelUp(f) {
  vadd('pillar', f.x, f.y, 0, { life: 1.1, w: 70, h: 320, col: '#ffd25d' });
  for (let i = 0; i < 3; i++) vadd('shock', f.x, f.y, 0, { life: 0.5 + i * 0.2, r: 90 + i * 50, col: '#ffd25d' });
  for (let i = 0; i < 14; i++) vadd('glyph', f.x + rand(-40, 40), f.y, rand(10, 140), { vz: rand(60, 140), life: rand(0.8, 1.3), ch: '✦', col: pick(['#ffd25d', '#fff1b0', '#ffb35d']), size: rand(9, 15) });
}
function vfxTeleport(x, y, col = '#b36bff') {
  vadd('pillar', x, y, 0, { life: 0.45, w: 34, h: 260, col });
  for (let i = 0; i < 16; i++) { const a = rand(0, Math.PI * 2), d = rand(40, 90); vadd('mote', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.4, rand(10, 120), { tx: x, tz: 60, life: 0.4, col }); }
}
// absorção: almas que voam de um ponto até o jogador
function vfxAbsorb(fromX, fromY, n = 6, col = '#cfa8ff') {
  for (let i = 0; i < n; i++) vadd('soul', fromX + rand(-20, 20), fromY, rand(30, 90), { life: rand(0.7, 1.0), col, s: rand(0, 9), x0: fromX, delay: i * 0.05 });
}
function vfxArmorBreak(x, y, z = 70, col = '#ffd25d') {
  for (let i = 0; i < 10; i++) { const a = rand(-Math.PI, 0), s = rand(120, 300); vadd('shard', x, y, z, { vx: Math.cos(a) * s, vz: -Math.sin(a) * s * 0.8 + 60, life: rand(0.5, 0.8), col, rot: rand(0, 6), vr: rand(-12, 12), size: rand(3, 6) }); }
  vadd('flash', x, y, z, { life: 0.15, r: 30, col: '#ffffff' });
}
function vfxBolt(x1, y1, x2, y2, col = '#7df9ff') { vadd('bolt', x1, y1, 0, { x2, y2, life: 0.18, col }); }
// rastro de movimento: cópias translúcidas da pose do jogador
function vfxTrail(f) {
  const ps = pose(f); if (!ps || !ps[0]) return;
  vadd('trail', f.x, f.y, f.z, { life: 0.22, ps, sc: f.scale, facing: f.facing, col: FACTIONS[f.faction] ? FACTIONS[f.faction].cor : '#b36bff' });
}

let vfxTrailT = 0;
function vfxUpdate(dt) {
  const g = game, p = g.player;
  // rastro durante esquiva, investida, golpe aéreo e supremo
  if (!g.spirit && p && ['dodge', 'dash', 'supreme', 'airatk'].includes(p.state) && (vfxTrailT -= dt) <= 0) { vfxTrailT = 0.035; vfxTrail(p); }
  // estados: congelado, queimando, envenenado, eletrizado, escudo, invulnerável
  const all = g.spirit ? g.enemies : [p, ...g.enemies];
  for (const f of all) {
    if (!f || !f.alive && !f.isPlayer) continue;
    if (f.frozen > 0 && !f._ice) { f._ice = true; for (let i = 0; i < 8; i++) { const a = rand(0, Math.PI * 2); vadd('shard', f.x, f.y, 60, { vx: Math.cos(a) * 140, vz: Math.sin(a) * 140 + 40, life: 0.45, col: '#bff0ff', rot: rand(0, 6), vr: rand(-10, 10), size: rand(3, 5) }); } }
    if (!(f.frozen > 0)) f._ice = false;
    if (f.burn && Math.random() < dt * 22) vadd('fire', f.x + rand(-16, 16), f.y, rand(20, 100) * f.scale / BASE_SCALE, { vz: rand(40, 90), life: rand(0.3, 0.5), r: rand(5, 9), col: '#ff7a2f' });
    if (f.poison && Math.random() < dt * 10) vadd('bubble', f.x + rand(-16, 16), f.y, rand(40, 110), { vz: rand(20, 50), life: rand(0.5, 0.8), r: rand(2, 4), col: '#9dff6a' });
    if (f.shockT > 0) { f.shockT -= dt; if (Math.random() < dt * 30) { const h = 110 * f.scale / BASE_SCALE; vadd('bolt', f.x + rand(-24, 24), f.y - rand(10, h), 0, { x2: f.x + rand(-24, 24), y2: f.y - rand(10, h), life: 0.08, col: '#7df9ff', screenY: true }); } }
  }
  if (!g.spirit && p) {
    if (g.dome > 0 && Math.random() < dt * 6) vadd('hex', p.x, p.y, 0, { life: 0.5 });
    if (((g.buffs && g.buffs.invul) || p.state === 'supreme' || p.invul > 0.7) && Math.random() < dt * 30) { const a = rand(0, Math.PI * 2); vadd('glyph', p.x + Math.cos(a) * 34, p.y, 60 + Math.sin(a) * 50, { vz: 20, life: 0.4, ch: '✦', col: '#ffe76b', size: rand(7, 11) }); }
  }
  pstep(VFXP, dt, o => {
    if (o.delay > 0) { o.delay -= dt; o.t = 0; return; }
    switch (o.k) {
      case 'spark': case 'fire': case 'smoke': case 'glyph': case 'bubble': case 'shard':
        o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
        if (o.k === 'shard') { o.vz -= 600 * dt; o.rot += o.vr * dt; if (o.z < 0) { o.z = 0; o.vz *= -0.3; o.vx *= 0.6; } }
        if (o.k === 'smoke') { o.r += o.vr * dt; o.vx *= 0.94; o.vy *= 0.94; }
        if (o.k === 'fire') { o.vx *= 0.92; o.r *= 0.985; }
        break;
      case 'mote': { const k = Math.min(1, o.t / o.life); o.x += (o.tx - o.x) * k * 0.3; o.z += (o.tz - o.z) * k * 0.3; break; }
      case 'soul': {
        if (g.spirit || !p) return false;
        const k = Math.min(1, o.t / o.life), e = k * k;
        o.x = o.x0 + (p.x - o.x0) * e + Math.sin(o.t * 9 + o.s) * 18 * (1 - k); o.y += (p.y - o.y) * e * 0.4; o.z += (70 - o.z) * e * 0.4;
        break;
      }
    }
  });
}
function vfxDraw(trails) {
  const g = game; if (!VFXP.live.length) return;
  ctx.save();
  for (const o of VFXP.live) {
    if (o.delay > 0 || (o.k === 'trail') !== !!trails) continue;
    const sx = o.x - g.camX, sy = o.y - o.z, k = 1 - o.t / o.life;
    switch (o.k) {
      case 'spark': ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = o.col; ctx.globalAlpha = k; ctx.lineWidth = 2;
        { const sp = Math.hypot(o.vx, o.vz) || 1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - o.vx / sp * o.len * k, sy + o.vz / sp * o.len * k); ctx.stroke(); } break;
      case 'flash': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; { const r = o.r * (1.2 - k * 0.4); ctx.drawImage(wxGlow(o.col), sx - r, sy - r, r * 2, r * 2); } break;
      case 'star': {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.fillStyle = o.col; const r = o.r * (0.6 + 0.6 * (1 - k));
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + o.t * 3, rr = i % 2 ? r * 0.18 : r; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.fill(); break;
      }
      case 'shock': { ctx.globalCompositeOperation = 'source-over'; const r = o.r * (1 - k * k); ctx.globalAlpha = k * 0.9; ctx.strokeStyle = o.col; ctx.lineWidth = 6 * k + 1;
        ctx.beginPath(); ctx.ellipse(sx, o.y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke(); break; }
      case 'smoke': ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = o.a * k; ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(sx, sy, o.r, 0, Math.PI * 2); ctx.fill(); break;
      case 'fire': { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; const r = o.r; ctx.drawImage(wxGlow(k > 0.5 ? '#ffd27a' : o.col), sx - r, sy - r, r * 2, r * 2); break; }
      case 'glyph': ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, k * 1.5); text(o.ch, sx, sy, { size: o.size, color: o.col, align: 'center', weight: 900 }); break;
      case 'bubble': ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k; ctx.strokeStyle = o.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, o.r, 0, Math.PI * 2); ctx.stroke(); break;
      case 'shard': ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k; ctx.fillStyle = o.col;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(o.rot); ctx.beginPath(); ctx.moveTo(0, -o.size); ctx.lineTo(o.size * 0.6, o.size * 0.6); ctx.lineTo(-o.size * 0.6, o.size * 0.4); ctx.fill(); ctx.restore(); break;
      case 'pillar': { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.8; const w = o.w * (0.5 + 0.5 * k);
        const gr = ctx.createLinearGradient(0, o.y - o.h, 0, o.y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, o.col);
        ctx.fillStyle = gr; ctx.fillRect(sx - w / 2, o.y - o.h, w, o.h); ctx.drawImage(wxGlow(o.col), sx - w, o.y - w * 0.4, w * 2, w * 0.8); break; }
      case 'mote': case 'soul': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.k === 'soul' ? Math.min(1, k * 2) : k; ctx.drawImage(wxGlow(o.col), sx - 6, sy - 6, 12, 12); break;
      case 'bolt': {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.strokeStyle = o.col; ctx.lineWidth = 2;
        const x1 = sx, y1 = o.screenY ? o.y : sy - 50, x2 = o.x2 - g.camX, y2 = o.screenY ? o.y2 : o.y2 - 50;
        ctx.beginPath(); ctx.moveTo(x1, y1); for (let i = 1; i < 6; i++) { const u = i / 6; ctx.lineTo(x1 + (x2 - x1) * u + rand(-8, 8), y1 + (y2 - y1) * u + rand(-8, 8)); } ctx.lineTo(x2, y2); ctx.stroke(); break;
      }
      case 'hex': {
        const p = g.player; if (!p) break; const px = p.x - g.camX, py = p.y - p.z - 60 * p.scale / BASE_SCALE, r = 62 * p.scale / BASE_SCALE;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * Math.sin(k * Math.PI); ctx.strokeStyle = '#7dd8ff'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + g.t; const hx = px + Math.cos(a) * r * 0.75, hy = py + Math.sin(a) * r;
          ctx.beginPath(); for (let j = 0; j <= 6; j++) { const b = j / 6 * Math.PI * 2; ctx.lineTo(hx + Math.cos(b) * 9, hy + Math.sin(b) * 9); } ctx.stroke(); }
        ctx.beginPath(); ctx.ellipse(px, py, r * 0.85, r * 1.1, 0, 0, Math.PI * 2); ctx.stroke(); break;
      }
      case 'trail': {
        const [img, key, fr, fw = FRAME, fax = ANCHOR_X, fay = ANCHOR_Y, cols = 0] = o.ps;
        ctx.globalCompositeOperation = 'source-over';
        drawSprite(img, key, fr, sx, sy, o.sc, o.facing, { alpha: 0.35 * k, tint: o.col, tintA: 0.7 }, fw, fax, fay, cols); break;
      }
    }
  }
  ctx.restore();
}
// luzes: depois do escurecimento da noite, para continuarem brilhando
function wxDrawLights() {
  if (!WX.region) return;
  const g = game, L = WX.layers, D = WX.def, t = WX.t;
  if (prefs.wx) {
    if (L.has('fogo') && D.fogo) for (const f of D.fogo) wxBgEach(f[0], 0, (x) => wxFire(x, f[1], f[2], t));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const o of WXP.live) {
      if (o.k !== 'espiritos' && o.k !== 'vagalumes' && o.k !== 'brasa' && o.k !== 'esporos') continue;
      const col = o.k === 'vagalumes' ? '#d8ff6a' : o.k === 'brasa' ? '#ff8a3d' : o.k === 'esporos' ? '#9dff7a' : o.col;
      const tw = o.k === 'vagalumes' ? Math.max(0, Math.sin(o.t * 3 + o.s)) : 0.6 + 0.4 * Math.sin(o.t * 5 + o.s);
      const sz = o.k === 'brasa' ? 9 : o.size;
      ctx.globalAlpha = 0.85 * tw; ctx.drawImage(wxGlow(col), o.x - sz / 2, o.y - sz / 2, sz, sz);
      if (o.k !== 'esporos') { ctx.globalAlpha = tw; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(o.x), Math.round(o.y), 1, 1); }
    }
    ctx.restore();
  }
  if (WX.bolt) {
    const b = WX.bolt, k = 1 - b.t / 0.22;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
    const path = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
    ctx.strokeStyle = `rgba(160,180,255,${0.5 * k})`; ctx.lineWidth = 6; path(b.pts);
    ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 2; path(b.pts); ctx.lineWidth = 1; b.br.forEach(path);
    ctx.restore();
  }
}
// rótulo curto do clima para o HUD e o mapa
function wxLabel() { const ph = dayPhase(); return `${ph.icon} ${ph.nome} · ${WX.nome}`; }
