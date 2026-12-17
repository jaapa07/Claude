/* HOSPEDEIRO — protótipo
   Você é um espírito lutador. Nocauteie inimigos e possua os corpos deles.
   Canvas 2D puro, sem dependências. Resolução interna 896x504 (16:9). */
'use strict';

// ---------------------------------------------------------------- base
const W = 896, H = 504;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const FRAME = 192, ANCHOR_X = 96, ANCHOR_Y = 187;
const BASE_SCALE = 0.6;

const FACTIONS = {
  sucata:   { nome: 'Sucata',   cor: '#f0a93b', marca: 'Ferro-Velho', desc: '+20% de dano',                 esp: 'Investida' },
  oriente:  { nome: 'Oriente',  cor: '#c77dff', marca: 'Disciplina',  desc: '20% de chance de esquivar',    esp: 'Onda Espiritual' },
  scifi:    { nome: 'Sci-fi',   cor: '#4fd4ff', marca: 'Blindagem',   desc: 'Corpo apodrece 35% mais devagar', esp: 'Pulso' },
  feras:    { nome: 'Feras',    cor: '#ff8a3d', marca: 'Instinto',    desc: '+15% de velocidade',           esp: 'Rugido' },
  monstros: { nome: 'Monstros', cor: '#8dff6a', marca: 'Fome',        desc: 'Cada golpe cura 1 de vida',    esp: 'Dreno' },
};
const FACTION_KEYS = Object.keys(FACTIONS);

const CLASSES = {
  leve:   { nome: 'Leve',   hp: 70,  vel: 150, dano: 8,  cad: 0.30 },
  medio:  { nome: 'Médio',  hp: 95,  vel: 128, dano: 11, cad: 0.38 },
  pesado: { nome: 'Pesado', hp: 130, vel: 104, dano: 15, cad: 0.48 },
};

// id = número do arquivo em assets/herois
const HEROES = [
  { id: 1,  nome: 'Motoqueiro',   f: 'sucata',   c: 'medio' },
  { id: 2,  nome: 'Piloto',       f: 'sucata',   c: 'leve' },
  { id: 3,  nome: 'Mecânico',     f: 'sucata',   c: 'pesado' },
  { id: 4,  nome: 'Mensageiro',   f: 'sucata',   c: 'leve' },
  { id: 5,  nome: 'Ninja',        f: 'oriente',  c: 'leve' },
  { id: 6,  nome: 'Samurai',      f: 'oriente',  c: 'pesado' },
  { id: 7,  nome: 'Monge',        f: 'oriente',  c: 'medio' },
  { id: 8,  nome: 'Maga de Gelo', f: 'oriente',  c: 'leve' },
  { id: 9,  nome: 'Astronauta',   f: 'scifi',    c: 'pesado' },
  { id: 10, nome: 'Ciborgue',     f: 'scifi',    c: 'leve' },
  { id: 11, nome: 'Robô',         f: 'scifi',    c: 'pesado' },
  { id: 12, nome: 'Androide',     f: 'scifi',    c: 'medio' },
  { id: 13, nome: 'Tigre',        f: 'feras',    c: 'medio' },
  { id: 14, nome: 'Coelha',       f: 'feras',    c: 'leve' },
  { id: 15, nome: 'Urso',         f: 'feras',    c: 'pesado' },
  { id: 16, nome: 'Crocodilo',    f: 'feras',    c: 'medio' },
  { id: 17, nome: 'Caveira',      f: 'monstros', c: 'medio' },
  { id: 18, nome: 'Vampira',      f: 'monstros', c: 'leve' },
  { id: 19, nome: 'Ogro',         f: 'monstros', c: 'pesado' },
  { id: 20, nome: 'Múmia',        f: 'monstros', c: 'medio' },
];
const heroById = id => HEROES.find(h => h.id === id);
const heroesOf = f => HEROES.filter(h => h.f === f);

// i = índice do arquivo em assets/cenarios e assets/ilhas
const REGIONS = [
  { i: 0, nome: 'Distrito Industrial',      pool: ['sucata'],             boss: 3,  band: [372, 440], fx: 'brasas',  tier: 1, mx: 270, my: 150, next: [4] },
  { i: 1, nome: 'Cidade Neon',              pool: ['sucata', 'oriente'],  boss: 5,  band: [352, 436], fx: 'chuva',   tier: 1, mx: 290, my: 330, next: [2] },
  { i: 2, nome: 'Santuário Escarlate',      pool: ['oriente'],            boss: 6,  band: [404, 452], fx: 'folhas',  tier: 2, mx: 470, my: 310, next: [3] },
  { i: 3, nome: 'Reino Congelado',          pool: ['oriente', 'feras'],   boss: 8,  band: [340, 404], fx: 'neve',    tier: 3, mx: 650, my: 330, next: [7] },
  { i: 4, nome: 'Estação Orbital',          pool: ['scifi'],              boss: 11, band: [345, 418], fx: 'faiscas', tier: 2, mx: 450, my: 120, next: [5] },
  { i: 5, nome: 'Laboratório Abandonado',   pool: ['scifi', 'monstros'],  boss: 10, band: [330, 400], fx: 'esporos', tier: 3, mx: 630, my: 150, next: [7] },
  { i: 6, nome: 'Porto dos Corsários',      pool: ['feras', 'sucata'],    boss: 16, band: [345, 414], fx: 'poeira',  tier: 0, mx: 110, my: 250, next: [0, 1] },
  { i: 7, nome: 'Castelo da Lua Sangrenta', pool: ['monstros'],           boss: 18, band: [340, 430], fx: 'cinzas',  tier: 4, mx: 800, my: 240, next: [], needs: [3, 5] },
];
const regionByI = i => REGIONS.find(r => r.i === i);

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// ---------------------------------------------------------------- salvar
const SAVE_KEY = 'hospedeiro_save_v1';
let save = { cleared: [], known: [13] };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && Array.isArray(s.known)) save = s; } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function isUnlocked(r) {
  if (r.i === 6) return true;
  if (r.needs) return r.needs.every(n => save.cleared.includes(n));
  return REGIONS.some(o => o.next.includes(r.i) && save.cleared.includes(o.i));
}

// ---------------------------------------------------------------- imagens
const IMG = { hero: {}, stage: {}, stageFlip: {}, island: {} };
const tintCache = new Map();
function loadImg(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(src); im.src = src; });
}
function tinted(img, color, key) {
  const k = key + color;
  if (tintCache.has(k)) return tintCache.get(k);
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  tintCache.set(k, c); return c;
}
function flipped(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); return c;
}
let loaded = 0, toLoad = 0, loadError = null;
async function loadAll() {
  const jobs = [];
  const add = (src, cb) => { toLoad++; jobs.push(loadImg(src).then(im => { cb(im); loaded++; })); };
  HEROES.forEach(h => add(`assets/herois/${String(h.id).padStart(2, '0')}.webp`, im => IMG.hero[h.id] = im));
  REGIONS.forEach(r => {
    add(`assets/cenarios/${r.i}.webp`, im => { IMG.stage[r.i] = im; IMG.stageFlip[r.i] = flipped(im); });
    add(`assets/ilhas/${r.i}.webp`, im => IMG.island[r.i] = im);
  });
  await Promise.all(jobs);
}

// ---------------------------------------------------------------- áudio (sintetizado)
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, dur, type = 'square', vol = 0.12, slide = 0) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, vol = 0.2, freq = 900) {
  const a = audio(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(); s.buffer = b;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start();
}
const SFX = {
  swing: () => noise(0.08, 0.08, 2500),
  hit: () => { noise(0.12, 0.3, 700); tone(140, 0.1, 'square', 0.08, -80); },
  heavy: () => { noise(0.2, 0.4, 500); tone(90, 0.2, 'sawtooth', 0.1, -50); },
  hurt: () => tone(220, 0.15, 'sawtooth', 0.08, -120),
  possess: () => { tone(300, 0.5, 'sine', 0.14, 900); tone(450, 0.5, 'triangle', 0.08, 1200); },
  special: () => { tone(160, 0.35, 'sawtooth', 0.1, 500); noise(0.3, 0.15, 1500); },
  ko: () => tone(400, 0.4, 'triangle', 0.1, -330),
  spirit: () => tone(700, 0.6, 'sine', 0.1, -500),
  ui: () => tone(660, 0.06, 'square', 0.05),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'square', 0.07), i * 120)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 160)); },
};

// ---------------------------------------------------------------- entrada
const keys = {};
const pressed = {};
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', KeyZ: 'attack', KeyK: 'jump', KeyX: 'jump', Space: 'jump', KeyL: 'special', KeyC: 'special',
  KeyE: 'possess', KeyV: 'possess', Escape: 'pause', KeyP: 'pause', Enter: 'confirm',
};
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (!k) return;
  e.preventDefault(); audio();
  if (!keys[k]) pressed[k] = true; keys[k] = true; usingTouch = false;
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });

let usingTouch = matchMedia('(pointer: coarse)').matches;
const touch = { stick: null, buttons: {} }; // stick: {id, ox, oy, x, y}
let uiButtons = []; // {x,y,w,h,cb}
let viewScale = 1, viewOX = 0, viewOY = 0;
function toGame(cx, cy) { return { x: (cx - viewOX) / viewScale, y: (cy - viewOY) / viewScale }; }

const TOUCH_BTNS = () => {
  const can = scene === 'stage' && game && game.canPossess;
  return [
    { k: 'attack',  x: W - 92,  y: H - 92,  r: 46, label: 'SOCO',  col: '#ff5d5d' },
    { k: 'jump',    x: W - 190, y: H - 58,  r: 34, label: 'PULO',  col: '#5dd2ff' },
    { k: 'special', x: W - 168, y: H - 160, r: 34, label: 'ESPEC', col: '#ffd25d' },
    { k: 'possess', x: W - 72,  y: H - 196, r: 34, label: 'POSSUIR', col: can ? '#b36bff' : '#6b5a85' },
  ];
};

function handleDown(id, gx, gy) {
  audio();
  // botões de UI (menus) têm prioridade
  for (const b of uiButtons) {
    if (gx >= b.x && gx <= b.x + b.w && gy >= b.y && gy <= b.y + b.h) { SFX.ui(); b.cb(); return; }
  }
  if (scene === 'stage' && usingTouch) {
    for (const b of TOUCH_BTNS()) {
      if (Math.hypot(gx - b.x, gy - b.y) <= b.r + 10) { touch.buttons[id] = b.k; keys[b.k] = true; pressed[b.k] = true; return; }
    }
    if (gx < W * 0.5 && !touch.stick) { touch.stick = { id, ox: gx, oy: gy, x: gx, y: gy }; return; }
  }
  if (scene === 'title') goMap();
}
function handleMove(id, gx, gy) {
  if (touch.stick && touch.stick.id === id) { touch.stick.x = gx; touch.stick.y = gy; }
}
function handleUp(id) {
  if (touch.stick && touch.stick.id === id) touch.stick = null;
  const k = touch.buttons[id]; if (k) { keys[k] = false; delete touch.buttons[id]; }
}
cv.addEventListener('touchstart', e => {
  e.preventDefault(); usingTouch = true;
  for (const t of e.changedTouches) { const p = toGame(t.clientX, t.clientY); handleDown(t.identifier, p.x, p.y); }
}, { passive: false });
cv.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) { const p = toGame(t.clientX, t.clientY); handleMove(t.identifier, p.x, p.y); }
}, { passive: false });
const endTouch = e => { e.preventDefault(); for (const t of e.changedTouches) handleUp(t.identifier); };
cv.addEventListener('touchend', endTouch, { passive: false });
cv.addEventListener('touchcancel', endTouch, { passive: false });
cv.addEventListener('mousedown', e => { const p = toGame(e.clientX, e.clientY); handleDown('m', p.x, p.y); });
addEventListener('mouseup', () => handleUp('m'));
addEventListener('mousemove', e => { const p = toGame(e.clientX, e.clientY); mouse.x = p.x; mouse.y = p.y; handleMove('m', p.x, p.y); });
const mouse = { x: -1, y: -1 };

function inputAxis() {
  let x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), y = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (touch.stick) {
    const dx = touch.stick.x - touch.stick.ox, dy = touch.stick.y - touch.stick.oy, d = Math.hypot(dx, dy);
    if (d > 8) { const m = Math.min(1, d / 50); x = dx / d * m; y = dy / d * m; }
  }
  const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
  return { x, y };
}

function resize() {
  const vw = innerWidth, vh = innerHeight;
  viewScale = Math.min(vw / W, vh / H);
  const cw = Math.floor(W * viewScale), ch = Math.floor(H * viewScale);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  viewOX = (vw - cw) / 2; viewOY = (vh - ch) / 2;
}
addEventListener('resize', resize); resize();

// ---------------------------------------------------------------- desenho util
function text(str, x, y, { size = 16, color = '#fff', align = 'left', weight = 800, shadow = true, base = 'alphabetic' } = {}) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = base;
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(str, x + 2, y + 2); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function button(label, x, y, w, h, cb, { col = '#7b4dff', size = 16 } = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  roundRect(x, y + 3, w, h, 10, 'rgba(0,0,0,0.5)');
  roundRect(x, y, w, h, 10, hover ? lighten(col) : col, 'rgba(255,255,255,0.35)');
  text(label, x + w / 2, y + h / 2 + 1, { size, align: 'center', base: 'middle' });
  uiButtons.push({ x, y, w, h, cb });
}
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + 40), g = Math.min(255, ((n >> 8) & 255) + 40), b = Math.min(255, (n & 255) + 40);
  return `rgb(${r},${g},${b})`;
}
function bar(x, y, w, h, v, col, back = 'rgba(0,0,0,0.6)', ghost = null) {
  ctx.fillStyle = back; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (ghost !== null) { ctx.fillStyle = '#fff6'; ctx.fillRect(x, y, w * clamp(ghost, 0, 1), h); }
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, w * clamp(v, 0, 1), Math.max(1, h / 3));
}
// desenha um quadro de herói com pés em (x,y)
function drawHero(id, frame, x, y, scale, facing, { rot = 0, alpha = 1, flash = 0, tint = null, tintA = 0, sx = 1, sy = 1 } = {}) {
  const img = IMG.hero[id]; if (!img) return;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (rot) ctx.rotate(rot);
  ctx.scale(facing * scale * sx, scale * sy);
  ctx.globalAlpha = alpha;
  const fx = frame * FRAME;
  ctx.drawImage(img, fx, 0, FRAME, FRAME, -ANCHOR_X, -ANCHOR_Y, FRAME, FRAME);
  if (tint && tintA > 0) {
    ctx.globalAlpha = alpha * tintA;
    ctx.drawImage(tinted(img, tint, 'h' + id), fx, 0, FRAME, FRAME, -ANCHOR_X, -ANCHOR_Y, FRAME, FRAME);
  }
  if (flash > 0) {
    ctx.globalAlpha = alpha * flash;
    ctx.drawImage(tinted(img, '#ffffff', 'h' + id), fx, 0, FRAME, FRAME, -ANCHOR_X, -ANCHOR_Y, FRAME, FRAME);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- partículas
let particles = [], popups = [], ambient = [];
function burst(x, y, z, col, n = 10, spd = 160, size = 3, life = 0.5) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(spd * 0.3, spd);
    particles.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.3, vz: Math.abs(Math.sin(a)) * s * 0.8 + 40, life, max: life, col, size, g: 500 });
  }
}
function ring(x, y, col, r = 120, life = 0.35) { particles.push({ ring: true, x, y, z: 0, r, col, life, max: life }); }
function popup(x, y, str, col = '#fff', size = 16) { popups.push({ x, y, str, col, size, life: 0.9, max: 0.9 }); }

function updateParticles(dt) {
  for (const p of particles) {
    p.life -= dt;
    if (p.ring) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt;
    if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.7; }
  }
  particles = particles.filter(p => p.life > 0);
  for (const p of popups) { p.life -= dt; p.y -= 40 * dt; }
  popups = popups.filter(p => p.life > 0);
}

// clima de cada região (em coordenadas de tela)
function updateAmbient(dt, fx) {
  const want = { chuva: 90, neve: 60, folhas: 18, brasas: 22, esporos: 26, cinzas: 30, faiscas: 18, poeira: 16 }[fx] || 0;
  while (ambient.length < want) ambient.push(newAmbient(fx, true));
  for (const a of ambient) {
    a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt;
    if (fx === 'folhas' || fx === 'neve') a.x += Math.sin(a.t * 2 + a.seed) * 20 * dt;
    if (a.y > H + 10 || a.y < -20 || a.x < -20 || a.x > W + 20) Object.assign(a, newAmbient(fx, false));
  }
}
function newAmbient(fx, anywhere) {
  const a = { x: rand(0, W), y: anywhere ? rand(0, H) : -10, vx: 0, vy: 0, t: 0, seed: rand(0, 9), s: rand(1, 3) };
  switch (fx) {
    case 'chuva': a.vx = -60; a.vy = rand(520, 700); break;
    case 'neve': a.vy = rand(25, 55); break;
    case 'folhas': a.vy = rand(30, 60); a.vx = rand(-30, 10); break;
    case 'cinzas': a.vy = rand(20, 50); a.vx = rand(-20, 20); break;
    case 'brasas': case 'esporos': case 'faiscas': case 'poeira':
      if (!anywhere) a.y = H + 5; a.vy = -rand(15, 45); a.vx = rand(-12, 12); break;
  }
  return a;
}
function drawAmbient(fx) {
  for (const a of ambient) {
    const tw = 0.5 + 0.5 * Math.sin(a.t * 4 + a.seed);
    switch (fx) {
      case 'chuva': ctx.strokeStyle = 'rgba(160,200,255,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - 4, a.y + 14); ctx.stroke(); break;
      case 'neve': ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(a.x, a.y, a.s + 1, a.s + 1); break;
      case 'folhas': ctx.fillStyle = a.seed > 4.5 ? '#ff6a2b' : '#ffb13b'; ctx.fillRect(a.x, a.y, 4, 3); break;
      case 'cinzas': ctx.fillStyle = a.seed > 6 ? `rgba(255,80,60,${0.5 + tw / 2})` : 'rgba(190,170,200,0.6)'; ctx.fillRect(a.x, a.y, 2, 2); break;
      case 'brasas': ctx.fillStyle = `rgba(255,${150 + tw * 80 | 0},60,${0.4 + tw * 0.6})`; ctx.fillRect(a.x, a.y, 2, 2); break;
      case 'esporos': ctx.fillStyle = `rgba(140,255,120,${0.3 + tw * 0.6})`; ctx.fillRect(a.x, a.y, a.s, a.s); break;
      case 'faiscas': ctx.fillStyle = `rgba(120,220,255,${tw})`; ctx.fillRect(a.x, a.y, 2, 2); break;
      case 'poeira': ctx.fillStyle = `rgba(255,250,220,${0.15 + tw * 0.35})`; ctx.fillRect(a.x, a.y, 2, 2); break;
    }
  }
}

// ---------------------------------------------------------------- lutadores
class Fighter {
  constructor(heroId, x, y, opts = {}) {
    this.setBody(heroId);
    this.x = x; this.y = y; this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
    this.facing = opts.facing || 1;
    this.isPlayer = !!opts.player;
    this.boss = !!opts.boss;
    this.scaleMul = this.boss ? 1.25 : 1;
    const tierMul = opts.tierMul || 1;
    this.maxHp = Math.round(this.cls.hp * (this.boss ? 4 : 1) * (this.isPlayer ? 1 : tierMul * 0.75));
    this.hp = this.maxHp; this.ghostHp = this.hp;
    this.dmgMul = this.isPlayer ? 1 : (opts.dmgMul || 1) * 0.7;
    this.state = opts.state || 'idle'; this.t = 0;
    this.cool = 0; this.invul = 0; this.flash = 0; this.combo = 0; this.comboT = 0;
    this.anim = 0; this.stun = 0; this.hitDone = false; this.koTime = 0;
    this.provoked = this.boss; this.specialCd = rand(3, 5);
    this.wander = { tx: x, ty: y, t: 0 };
    this.attackKind = 'punch';
  }
  setBody(heroId) {
    this.heroId = heroId; this.hero = heroById(heroId);
    this.faction = this.hero.f; this.cls = CLASSES[this.hero.c];
  }
  get alive() { return this.state !== 'ko' && this.state !== 'dead' && this.hp > 0; }
  get scale() {
    const band = game.region.band, d = (this.y - band[0]) / (band[1] - band[0]);
    return BASE_SCALE * this.scaleMul * (0.9 + 0.1 * clamp(d, 0, 1));
  }
}

// ---------------------------------------------------------------- partida
let scene = 'loading';
let game = null;
let selectedRegion = 6;
let resultData = null;
let sceneT = 0;

const ZW = 960;       // largura de uma arena
const ZONE_GAP = 560; // caminhada entre arenas

function startStage(regionI, heroId) {
  const region = regionByI(regionI);
  const tierMul = 1 + 0.15 * region.tier;
  const zones = [0, 1, 2].map(i => ({ x: 260 + i * (ZW + ZONE_GAP), started: false, cleared: false, waves: [], queue: [] }));
  const plan = n => Array.from({ length: n }, () => null);
  const extra = Math.floor(region.tier / 2);
  zones[0].waves = [plan(3 + extra)];
  zones[1].waves = [plan(3 + extra), plan(3 + extra)];
  zones[2].waves = [['boss', null, null]];
  game = {
    region, tierMul, dmgMul: 1 + 0.12 * region.tier,
    zones, zoneIdx: 0, locked: false,
    length: zones[2].x + ZW + 40,
    camX: 0, shake: 0, hitstop: 0, t: 0,
    enemies: [], corpses: [], projectiles: [], pickups: [],
    player: new Fighter(heroId, 140, (region.band[0] + region.band[1]) / 2, { player: true }),
    spirit: null, // {x,y,z,t,max}
    marks: [], possessed: 1, fury: 30,
    bossDown: false, endT: 0, over: false, canPossess: false,
    tip: null, tipT: 0, banner: null, bannerT: 0,
    tutorial: region.i === 6 && !save.cleared.includes(6),
    seenDisguiseTip: false,
  };
  gainMark(game.player.faction, true);
  particles = []; popups = []; ambient = [];
  scene = 'stage'; sceneT = 0;
  showBanner(region.nome, 2.2);
  if (game.tutorial) showTip('Mova-se para a direita. Nocauteie inimigos e POSSUA os corpos caídos!', 6);
}

function showTip(s, t = 4) { game.tip = s; game.tipT = t; }
function showBanner(s, t = 2) { game.banner = s; game.bannerT = t; }

function gainMark(f, silent) {
  if (game.marks.includes(f)) return;
  game.marks.push(f);
  if (!silent) {
    const F = FACTIONS[f];
    showTip(`Memória muscular: ${F.marca} (${F.desc})`, 3.5);
  }
}
const hasMark = f => game.marks.includes(f);

function spawnEnemy(kind, zone, side) {
  const r = game.region;
  let heroId, boss = false;
  if (kind === 'boss') { heroId = r.boss; boss = true; }
  else {
    let f = pick(r.pool);
    if (game.tutorial && game.zoneIdx === 0) f = 'sucata';
    heroId = pick(heroesOf(f).filter(h => h.id !== r.boss)).id;
  }
  const x = side > 0 ? game.camX + W + rand(30, 120) : game.camX - rand(30, 120);
  const y = rand(r.band[0], r.band[1]);
  const e = new Fighter(heroId, x, y, { boss, tierMul: game.tierMul, dmgMul: game.dmgMul, facing: -side, state: 'enter' });
  e.enterTo = clamp(x - side * rand(140, 300), game.camX + 60, game.camX + W - 60);
  e.prefSide = side;
  if (boss) { showBanner(`CHEFE: ${e.hero.nome}`, 2.2); e.enterTo = game.camX + W * 0.7; }
  game.enemies.push(e);
}

function spawnWave(zone) {
  const wave = zone.waves.shift(); if (!wave) return;
  zone.queue = wave.map((k, i) => ({ k, t: i * 0.38, side: (i % 2 === 0) ? 1 : -1 }));
}

function disguised(e) {
  const p = game.player;
  return !game.spirit && !e.boss && !e.provoked && e.faction === p.faction;
}

// dano --------------------------------------------------------------
function damage(target, amount, from, { kb = 60, knockdown = false, stun = 0.28, heavy = false } = {}) {
  if (!target.alive || target.invul > 0) return false;
  if (target.isPlayer && hasMark('oriente') && Math.random() < 0.2) {
    popup(target.x, target.y - 110, 'ESQUIVA', '#c77dff'); target.invul = 0.3; return false;
  }
  amount = Math.round(amount);
  target.hp -= amount; target.flash = 1;
  const dir = from ? Math.sign(target.x - from.x) || 1 : 1;
  target.vx = dir * kb * (target.boss ? 0.4 : 1);
  target.facing = -dir;
  game.hitstop = heavy ? 0.09 : 0.05; game.shake = Math.max(game.shake, heavy ? 7 : 3);
  burst(target.x, target.y, 60 * target.scale / BASE_SCALE, '#fff6c0', heavy ? 14 : 8, 220, 3, 0.35);
  popup(target.x + rand(-10, 10), target.y - 120 * target.scale / BASE_SCALE, String(amount), target.isPlayer ? '#ff6b6b' : '#ffe76b', heavy ? 20 : 16);
  heavy ? SFX.heavy() : SFX.hit();
  if (target.isPlayer) { game.fury = Math.min(100, game.fury + 5); target.invul = 0.45; SFX.hurt(); }
  else {
    if (!target.provoked) provoke(target);
    if (from && from.isPlayer) {
      game.fury = Math.min(100, game.fury + 10);
      if (hasMark('monstros')) { from.hp = Math.min(from.maxHp, from.hp + 1); }
    }
  }
  if (target.hp <= 0) { knockOut(target, dir); return true; }
  if (knockdown && !target.boss) { target.state = 'down'; target.t = 0; target.vz = 220; target.z = Math.max(target.z, 1); }
  else if (!(target.boss && Math.random() < 0.6)) { target.state = 'hurt'; target.t = 0; target.stun = stun; }
  return true;
}
function provoke(e) {
  e.provoked = true;
  for (const o of game.enemies) if (o !== e && o.alive && o.faction === e.faction && Math.abs(o.x - e.x) < 320) o.provoked = true;
}
function knockOut(f, dir) {
  f.hp = 0; f.vz = 200; f.z = Math.max(1, f.z); f.vx = dir * 140; f.t = 0;
  if (f.isPlayer) {
    f.state = 'dead';
    loseBody(false);
  } else {
    f.state = 'ko'; f.koTime = f.boss ? 14 : 8;
    SFX.ko();
    if (f.boss) { game.bossDown = true; game.endT = 5; showBanner('CHEFE DERROTADO!', 2.5); showTip('Possua o chefe para adicioná-lo à sua coleção (opcional)', 5); }
    if (Math.random() < 0.22) game.pickups.push({ x: f.x, y: f.y, t: 0 });
  }
}
function loseBody(decayed) {
  const p = game.player;
  game.corpses.push({ heroId: p.heroId, x: p.x, y: p.y, facing: p.facing, t: 0, scale: p.scale });
  game.spirit = { x: p.x, y: p.y, z: 40, t: 8, max: 8, invul: 0.6 };
  showBanner(decayed ? 'SEU CORPO APODRECEU' : 'CORPO DESTRUÍDO', 1.8);
  showTip('Você é só espírito! Encoste num corpo caído e POSSUA antes que o tempo acabe.', 5);
  SFX.spirit();
}

function possessTarget() {
  const src = game.spirit || game.player;
  let best = null, bd = 80;
  for (const e of game.enemies) {
    if (e.state !== 'ko' || e.koTime < 0.3) continue;
    const d = Math.hypot(e.x - src.x, (e.y - src.y) * 1.6);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function possess(e) {
  const g = game, p = g.player;
  // o corpo antigo (se ainda vivo) cai e pode ser possuído de novo
  if (!g.spirit) {
    const old = new Fighter(p.heroId, p.x, p.y, { tierMul: 1 });
    old.state = 'ko'; old.koTime = 7; old.provoked = true; old.facing = p.facing; old.maxHp = p.maxHp;
    g.enemies.push(old);
  }
  p.setBody(e.heroId);
  p.maxHp = p.cls.hp; p.hp = Math.round(p.maxHp * (e.boss ? 1 : 0.75)); p.ghostHp = p.hp;
  p.x = e.x; p.y = e.y; p.z = 0; p.vx = p.vy = p.vz = 0; p.state = 'idle'; p.t = 0; p.invul = 1; p.flash = 1;
  g.enemies = g.enemies.filter(o => o !== e);
  g.spirit = null; g.possessed++;
  if (!save.known.includes(e.heroId)) { save.known.push(e.heroId); persist(); popup(p.x, p.y - 150, 'NOVO CORPO NA COLEÇÃO!', '#b8ff6b', 15); }
  burst(p.x, p.y, 50, FACTIONS[p.faction].cor, 26, 260, 4, 0.7); ring(p.x, p.y, '#b36bff', 140, 0.5);
  showBanner(`POSSUÍDO: ${p.hero.nome}`, 1.4);
  SFX.possess(); g.shake = 6;
  gainMark(p.faction);
  if (g.tutorial && !g.seenDisguiseTip) {
    // dica de disfarce aparece se houver inimigo da mesma facção por perto
    if (g.enemies.some(o => o.alive && o.faction === p.faction)) { g.seenDisguiseTip = true; setTimeout(() => game && showTip('DISFARCE: inimigos da mesma facção do seu corpo te ignoram até você atacar.', 5), 1500); }
  }
}

// especiais ---------------------------------------------------------
function useSpecial(f, isEnemy) {
  const dmg = f.cls.dano * (isEnemy ? f.dmgMul : (hasMark('sucata') ? 1.2 : 1));
  const foes = isEnemy ? [game.player] : game.enemies.filter(e => e.alive && !disguised(e));
  const col = FACTIONS[f.faction].cor;
  SFX.special(); game.shake = 6;
  switch (f.faction) {
    case 'sucata':
      f.state = 'dash'; f.t = 0; f.hitSet = new Set(); f.invul = Math.max(f.invul, 0.3);
      break;
    case 'oriente':
      game.projectiles.push({ x: f.x + f.facing * 30, y: f.y, z: 55, vx: f.facing * 520, life: 0.8, dmg: dmg * 1.6, owner: f, enemy: isEnemy, col, hit: new Set() });
      f.state = 'cast'; f.t = 0;
      break;
    case 'scifi':
      ring(f.x, f.y, col, 150, 0.45);
      for (const t of foes) if (Math.hypot(t.x - f.x, (t.y - f.y) * 1.8) < 150) damage(t, dmg * 1.3, f, { kb: 260, knockdown: true, heavy: true });
      f.state = 'cast'; f.t = 0;
      break;
    case 'feras':
      ring(f.x, f.y, col, 190, 0.5);
      for (const t of foes) if (Math.hypot(t.x - f.x, (t.y - f.y) * 1.8) < 190) {
        damage(t, dmg * 0.6, f, { kb: 120, stun: 1.8 });
        if (t.alive && t.state === 'hurt') { t.stun = 1.8; popup(t.x, t.y - 130, 'ATORDOADO', '#ffd25d', 13); }
      }
      f.state = 'cast'; f.t = 0;
      break;
    case 'monstros': {
      ring(f.x, f.y, col, 160, 0.5);
      let total = 0;
      for (const t of foes) if (Math.hypot(t.x - f.x, (t.y - f.y) * 1.8) < 160) {
        const before = t.hp; damage(t, dmg * 1.0, f, { kb: 40 }); total += Math.max(0, before - Math.max(0, t.hp));
        burst(t.x, t.y, 50, col, 8, 120, 3, 0.5);
      }
      const heal = Math.round(total * 0.6);
      if (heal > 0) { f.hp = Math.min(f.maxHp, f.hp + heal); popup(f.x, f.y - 140, '+' + heal, '#8dff6a', 17); }
      f.state = 'cast'; f.t = 0;
      break;
    }
  }
}

// ---------------------------------------------------------------- update da partida
function updateStage(dt) {
  const g = game;
  g.t += dt;
  if (g.tipT > 0) g.tipT -= dt;
  if (g.bannerT > 0) g.bannerT -= dt;
  updateAmbient(dt, g.region.fx);
  if (g.hitstop > 0) { g.hitstop -= dt; updateParticles(dt * 0.3); return; }
  g.shake = Math.max(0, g.shake - dt * 30);

  if (pressed.pause) { scene = 'pause'; return; }

  // ---- jogador / espírito
  if (g.spirit) updateSpirit(dt); else updatePlayer(dt);

  // ---- arenas
  const zone = g.zones[g.zoneIdx];
  const p = g.spirit || g.player;
  if (zone && !zone.started && g.camX >= zone.x - 4) {
    zone.started = true; g.locked = true; g.camX = zone.x;
    spawnWave(zone);
  }
  if (zone && zone.started && !zone.cleared) {
    for (const q of zone.queue) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; spawnEnemy(q.k, zone, q.side); } }
    zone.queue = zone.queue.filter(q => !q.done);
    const hostile = g.enemies.filter(e => e.alive && !disguised(e) && e.state !== 'leave');
    if (zone.queue.length === 0 && hostile.length === 0) {
      if (zone.waves.length) spawnWave(zone);
      else if (g.zoneIdx < 2) {
        zone.cleared = true; g.locked = false; g.zoneIdx++;
        for (const e of g.enemies) if (e.alive) { e.state = 'leave'; e.t = 0; }
        showBanner('SIGA ➜', 1.6);
        if (g.tutorial && g.zoneIdx === 1) showTip('Seu corpo apodrece com o tempo (barra roxa). Troque de corpo antes que ele caia!', 6);
      }
    }
  }

  // ---- câmera
  const target = clamp(p.x - W * 0.42, 0, g.length - W);
  if (g.locked) g.camX = lerp(g.camX, clamp(target, zone.x, zone.x + ZW - W), 0.15);
  else {
    const maxCam = zone ? zone.x : g.length - W;
    g.camX = Math.min(maxCam, Math.max(g.camX, lerp(g.camX, target, 0.12)));
  }

  // ---- inimigos
  const act = g.enemies.filter(e => e.alive && e.state !== 'enter' && e.state !== 'leave');
  for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
    const a = act[i], b = act[j], dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) < 46 && Math.abs(dy) < 16) {
      const push = (46 - Math.abs(dx)) * 2.5 * dt * (dx >= 0 ? 1 : -1);
      a.x -= push; b.x += push;
      const py = (16 - Math.abs(dy)) * 2 * dt * (dy >= 0 ? 1 : -1);
      a.y -= py; b.y += py;
    }
  }
  let attackers = g.enemies.filter(e => e.state === 'windup' || e.state === 'attack').length;
  for (const e of g.enemies) {
    if (updateEnemy(e, dt, attackers)) attackers++;
  }
  g.enemies = g.enemies.filter(e => !(e.state === 'ko' && e.koTime <= 0) && !(e.state === 'leave' && (e.x < g.camX - 150 || e.x > g.camX + W + 150)));

  // ---- projéteis
  for (const pr of g.projectiles) {
    pr.x += pr.vx * dt; pr.life -= dt;
    if (Math.random() < 0.7) particles.push({ x: pr.x, y: pr.y, z: pr.z + rand(-8, 8), vx: -pr.vx * 0.1, vy: 0, vz: 0, g: 0, life: 0.3, max: 0.3, col: pr.col, size: 4 });
    const targets = pr.enemy ? [g.spirit ? null : g.player].filter(Boolean) : g.enemies.filter(e => e.alive && !disguised(e));
    for (const t of targets) {
      if (pr.hit.has(t)) continue;
      if (Math.abs(t.x - pr.x) < 34 && Math.abs(t.y - pr.y) < 26) { pr.hit.add(t); damage(t, pr.dmg, pr.owner, { kb: 180, heavy: true }); }
    }
    if (pr.enemy && g.spirit && Math.abs(g.spirit.x - pr.x) < 30 && Math.abs(g.spirit.y - pr.y) < 26) hitSpirit();
  }
  g.projectiles = g.projectiles.filter(p => p.life > 0);

  // ---- itens de alma
  for (const it of g.pickups) {
    it.t += dt;
    if (!g.spirit && Math.abs(it.x - g.player.x) < 30 && Math.abs(it.y - g.player.y) < 22) {
      it.t = 99; const h = Math.round(g.player.maxHp * 0.2);
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + h); popup(g.player.x, g.player.y - 140, '+' + h, '#8dff6a'); SFX.ui();
    }
  }
  g.pickups = g.pickups.filter(it => it.t < 12);

  for (const c of g.corpses) c.t += dt;
  g.corpses = g.corpses.filter(c => c.t < 2);

  // possuir disponível?
  const tgt = possessTarget();
  g.canPossess = !!tgt;
  g.possessTarget = tgt;

  updateParticles(dt);

  // ---- fim
  if (g.bossDown && !g.over) {
    g.endT -= dt;
    if (g.endT <= 0) finishStage(true);
  }
}

function updatePlayer(dt) {
  const g = game, p = g.player;
  p.t += dt; p.anim += dt;
  p.cool -= dt; p.invul -= dt; p.flash = Math.max(0, p.flash - dt * 6); p.comboT -= dt;
  p.ghostHp = lerp(p.ghostHp, p.hp, dt * 3);
  if (p.state === 'dead') return;

  // apodrecimento
  const decay = 1.6 * (hasMark('scifi') ? 0.65 : 1) * (g.locked || g.t > 3 ? 1 : 0);
  p.hp -= decay * dt;
  if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; loseBody(true); return; }

  const ax = inputAxis();
  const spd = p.cls.vel * (hasMark('feras') ? 1.15 : 1);
  const band = g.region.band;

  // física vertical (pulo)
  if (p.z > 0 || p.vz > 0) {
    p.vz -= 1150 * dt; p.z += p.vz * dt;
    if (p.z <= 0) { p.z = 0; p.vz = 0; p.land = 0.12; if (p.state === 'jump' || p.state === 'airatk') p.state = 'idle'; }
  }
  if (p.land > 0) p.land -= dt;

  switch (p.state) {
    case 'idle': case 'run': case 'jump': {
      const air = p.z > 0;
      p.x += ax.x * spd * dt; p.y += ax.y * spd * 0.55 * dt;
      if (Math.abs(ax.x) > 0.1) p.facing = Math.sign(ax.x);
      if (!air) p.state = (Math.abs(ax.x) + Math.abs(ax.y) > 0.1) ? 'run' : 'idle';
      if (pressed.jump && !air) { p.vz = 390; p.z = 1; p.state = 'jump'; SFX.swing(); }
      if (pressed.attack && p.cool <= 0) {
        if (air) { p.state = 'airatk'; p.t = 0; p.hitDone = false; SFX.swing(); }
        else {
          p.combo = p.comboT > 0 ? (p.combo % 3) + 1 : 1; p.comboT = 0.55;
          p.state = 'attack'; p.t = 0; p.hitDone = false; p.cool = p.cls.cad; SFX.swing();
          p.vx = p.facing * (p.combo === 3 ? 160 : 70);
        }
      }
      if (pressed.special && g.fury >= 50 && !air) { g.fury -= 50; useSpecial(p, false); }
      break;
    }
    case 'attack': {
      const hitAt = 0.06;
      if (!p.hitDone && p.t >= hitAt) {
        p.hitDone = true;
        const third = p.combo === 3;
        meleeHit(p, g.enemies.filter(e => e.alive), {
          reach: 78, dmg: p.cls.dano * (third ? 1.6 : 1) * (hasMark('sucata') ? 1.2 : 1),
          kb: third ? 240 : 70, knockdown: third, heavy: third,
        });
      }
      if (p.t > 0.22) p.state = 'idle';
      break;
    }
    case 'airatk': {
      if (!p.hitDone) {
        const hit = meleeHit(p, g.enemies.filter(e => e.alive), {
          reach: 80, dmg: p.cls.dano * 1.3 * (hasMark('sucata') ? 1.2 : 1), kb: 160, knockdown: true, heavy: true, zRange: 90,
        });
        if (hit) p.hitDone = true;
      }
      p.x += p.facing * spd * 0.6 * dt; p.y += ax.y * spd * 0.4 * dt;
      break;
    }
    case 'dash': {
      p.x += p.facing * 720 * dt;
      for (const e of g.enemies) {
        if (!e.alive || p.hitSet.has(e)) continue;
        if (Math.abs(e.x - p.x) < 50 && Math.abs(e.y - p.y) < 28) { p.hitSet.add(e); damage(e, p.cls.dano * 2 * (hasMark('sucata') ? 1.2 : 1), p, { kb: 260, knockdown: true, heavy: true }); }
      }
      burst(p.x - p.facing * 20, p.y, 30, '#f0a93b', 2, 60, 3, 0.3);
      if (p.t > 0.28) p.state = 'idle';
      break;
    }
    case 'cast': if (p.t > 0.3) p.state = 'idle'; break;
    case 'hurt': p.stun -= dt; if (p.stun <= 0) p.state = 'idle'; break;
    case 'down': if (p.z <= 0 && p.t > 0.7) p.state = 'idle'; break;
  }
  p.x += p.vx * dt; p.vx *= Math.pow(0.0008, dt);

  // limites
  p.y = clamp(p.y, band[0], band[1]);
  const lo = g.camX + 30, hi = g.locked ? g.camX + W - 30 : Math.min(g.length - 30, g.camX + W - 30);
  p.x = clamp(p.x, lo, hi);

  if (pressed.possess) {
    const t = possessTarget();
    if (t) possess(t); else popup(p.x, p.y - 130, 'nenhum corpo caído por perto', '#bbb', 12);
  }
}

function updateSpirit(dt) {
  const g = game, s = g.spirit;
  s.t -= dt; s.invul -= dt;
  const ax = inputAxis(), band = g.region.band;
  s.x += ax.x * 230 * dt; s.y += ax.y * 150 * dt;
  s.y = clamp(s.y, band[0], band[1]);
  s.x = clamp(s.x, g.camX + 20, g.camX + W - 20);
  if (Math.random() < 0.6) particles.push({ x: s.x + rand(-6, 6), y: s.y, z: 40 + rand(-6, 6), vx: rand(-20, 20), vy: 0, vz: rand(10, 40), g: 0, life: 0.6, max: 0.6, col: '#b9a7ff', size: 3 });
  if (pressed.possess || pressed.attack) {
    const t = possessTarget(); if (t) { possess(t); return; }
  }
  if (s.t <= 0) finishStage(false, 'O tempo acabou e seu espírito se dissipou.');
}
function hitSpirit() {
  const s = game.spirit; if (!s || s.invul > 0) return;
  burst(s.x, s.y, 40, '#b9a7ff', 30, 260, 4, 0.8);
  finishStage(false, 'Seu espírito foi atingido sem um corpo.');
}

function meleeHit(a, targets, { reach, dmg, kb, knockdown, heavy, zRange = 50 }) {
  let any = false;
  const sc = a.scale / BASE_SCALE;
  for (const t of targets) {
    const dx = (t.x - a.x) * a.facing;
    if (dx > -14 && dx < reach * sc && Math.abs(t.y - a.y) < 24 * sc && Math.abs(t.z - a.z) < zRange) {
      if (damage(t, dmg, a, { kb, knockdown, heavy })) any = true;
    }
  }
  return any;
}

function updateEnemy(e, dt, attackers) {
  const g = game, band = g.region.band;
  e.t += dt; e.anim += dt; e.flash = Math.max(0, e.flash - dt * 6); e.invul -= dt;
  let startedAttack = false;
  if (e.z > 0 || e.vz > 0) {
    e.vz -= 1150 * dt; e.z += e.vz * dt;
    if (e.z <= 0) { e.z = 0; e.vz = 0; }
  }
  e.x += e.vx * dt; e.vx *= Math.pow(0.003, dt);
  const tgt = g.spirit || g.player;
  const isNeutral = disguised(e);

  switch (e.state) {
    case 'enter': {
      const dir = Math.sign(e.enterTo - e.x);
      e.facing = dir || e.facing; e.x += dir * e.cls.vel * dt;
      if (Math.abs(e.enterTo - e.x) < 6) { e.state = 'idle'; e.t = 0; }
      break;
    }
    case 'idle': case 'run': {
      if (isNeutral) { neutralWander(e, dt); break; }
      if (e.boss) {
        e.specialCd -= dt;
        if (e.specialCd <= 0 && Math.abs(tgt.x - e.x) < 260 && !g.spirit) {
          e.specialCd = rand(5, 7); e.facing = Math.sign(tgt.x - e.x) || 1; useSpecial(e, true); break;
        }
      }
      let side = e.prefSide || (e.x < tgt.x ? -1 : 1);
      if (tgt.x + side * 70 < g.camX + 30 || tgt.x + side * 70 > g.camX + W - 30) side = -side;
      const wantX = tgt.x + side * 62 * (e.scale / BASE_SCALE), wantY = tgt.y;
      const dx = wantX - e.x, dy = wantY - e.y;
      const close = Math.abs(dx) < 14 && Math.abs(dy) < 10;
      e.facing = Math.sign(tgt.x - e.x) || e.facing;
      const maxAtk = e.boss ? 99 : 2;
      if (close) {
        e.state = 'idle';
        if (e.cool <= 0 && (attackers < maxAtk)) { e.state = 'windup'; e.t = 0; startedAttack = true; }
      } else {
        // fica um pouco afastado se já há muitos atacando
        const hang = attackers >= maxAtk ? 120 : 0;
        const hx = tgt.x + side * (62 + hang);
        const mx = clamp(hx - e.x, -1, 1), my = clamp(dy / 20, -1, 1);
        if (Math.abs(hx - e.x) > 8 || Math.abs(dy) > 6) {
          e.x += mx * e.cls.vel * 0.8 * dt; e.y += my * e.cls.vel * 0.45 * dt; e.state = 'run';
        } else e.state = 'idle';
      }
      e.cool -= dt;
      break;
    }
    case 'windup':
      if (isNeutral) { e.state = 'idle'; break; }
      if (e.t > (e.boss ? 0.32 : 0.42)) { e.state = 'attack'; e.t = 0; e.hitDone = false; e.vx = e.facing * 110; SFX.swing(); }
      break;
    case 'attack':
      if (!e.hitDone && e.t > 0.07) {
        e.hitDone = true;
        if (g.spirit) {
          const s = g.spirit;
          if ((s.x - e.x) * e.facing > -10 && (s.x - e.x) * e.facing < 80 && Math.abs(s.y - e.y) < 26) hitSpirit();
        } else meleeHit(e, [g.player], { reach: 76, dmg: e.cls.dano * e.dmgMul, kb: 90 });
      }
      if (e.t > 0.25) { e.state = 'recover'; e.t = 0; }
      break;
    case 'recover':
      if (e.t > (e.boss ? 0.35 : 0.6)) { e.state = 'idle'; e.cool = rand(0.6, 1.4) * (e.boss ? 0.5 : 1); }
      break;
    case 'cast': if (e.t > 0.4) e.state = 'idle'; break;
    case 'dash':
      e.x += e.facing * 600 * dt;
      if (!g.spirit && !e.hitSet.has(g.player) && Math.abs(g.player.x - e.x) < 50 && Math.abs(g.player.y - e.y) < 28) {
        e.hitSet.add(g.player); damage(g.player, e.cls.dano * e.dmgMul * 2, e, { kb: 220, heavy: true });
      }
      if (e.t > 0.3) e.state = 'recover';
      break;
    case 'hurt': e.stun -= dt; if (e.stun <= 0) { e.state = 'idle'; e.cool = Math.max(e.cool, 0.25); } break;
    case 'down': if (e.z <= 0 && e.t > 0.9) { e.state = 'idle'; e.cool = 0.4; } break;
    case 'ko': e.koTime -= dt; break;
    case 'leave': {
      const dir = e.x < g.camX + W / 2 ? -1 : 1;
      e.facing = dir; e.x += dir * e.cls.vel * dt;
      break;
    }
  }
  if (e.state !== 'enter' && e.state !== 'leave') {
    e.y = clamp(e.y, band[0], band[1]);
    if (e.state !== 'ko') e.x = clamp(e.x, g.camX + 20, g.camX + W - 20);
  }
  return startedAttack;
}
function neutralWander(e, dt) {
  const w = e.wander; w.t -= dt;
  if (w.t <= 0) { w.t = rand(1.5, 3.5); w.tx = clamp(e.x + rand(-120, 120), game.camX + 60, game.camX + W - 60); w.ty = rand(game.region.band[0], game.region.band[1]); }
  const dx = w.tx - e.x, dy = w.ty - e.y;
  if (Math.abs(dx) > 6 || Math.abs(dy) > 4) {
    e.x += Math.sign(dx) * e.cls.vel * 0.35 * dt; e.y += Math.sign(dy) * e.cls.vel * 0.2 * dt;
    e.facing = Math.sign(dx) || e.facing; e.state = 'run';
  } else e.state = 'idle';
}

function finishStage(win, reason) {
  const g = game; if (g.over) return;
  g.over = true;
  const r = g.region;
  const newly = [];
  if (win) {
    if (!save.cleared.includes(r.i)) {
      const before = REGIONS.filter(isUnlocked).map(o => o.i);
      save.cleared.push(r.i);
      REGIONS.forEach(o => { if (isUnlocked(o) && !before.includes(o.i)) newly.push(o.nome); });
    }
    persist(); SFX.win();
  } else SFX.lose();
  resultData = { win, reason, region: r, possessed: g.possessed, marks: g.marks.slice(), time: g.t, newly };
  setTimeout(() => { scene = 'result'; sceneT = 0; }, win ? 300 : 900);
}

// ---------------------------------------------------------------- desenho da partida
function drawStage() {
  const g = game, r = g.region;
  const shx = g.shake > 0 ? rand(-g.shake, g.shake) : 0, shy = g.shake > 0 ? rand(-g.shake, g.shake) * 0.6 : 0;
  ctx.save(); ctx.translate(Math.round(shx), Math.round(shy));
  // fundo espelhado e repetido
  const img = IMG.stage[r.i], flip = IMG.stageFlip[r.i], tw = img.width;
  const cam = Math.floor(g.camX);
  const k0 = Math.floor(cam / tw);
  for (let k = k0; k <= k0 + 1; k++) ctx.drawImage(k % 2 === 0 ? img : flip, k * tw - cam, 0);

  // sombras, corpos, itens
  const drawables = [];
  for (const it of g.pickups) drawables.push({ y: it.y, d: () => drawPickup(it) });
  for (const c of g.corpses) drawables.push({ y: c.y, d: () => drawHero(c.heroId, 0, c.x - g.camX + c.facing * 86 * c.scale, c.y - 34 * c.scale, c.scale, c.facing, { rot: -Math.PI / 2 * c.facing, alpha: 1 - c.t / 2, tint: '#2a1838', tintA: 0.7 }) });
  for (const e of g.enemies) drawables.push({ y: e.y, d: () => drawFighter(e) });
  if (!g.spirit && g.player.state !== 'dead') drawables.push({ y: g.player.y, d: () => drawFighter(g.player) });
  for (const pr of g.projectiles) drawables.push({ y: pr.y, d: () => drawProjectile(pr) });
  drawables.sort((a, b) => a.y - b.y);
  // sombras primeiro
  for (const e of g.enemies) shadow(e);
  if (!g.spirit && g.player.state !== 'dead') shadow(g.player);
  for (const d of drawables) d.d();
  if (g.spirit) drawSpirit();

  // partículas
  for (const p of particles) {
    const a = clamp(p.life / p.max, 0, 1);
    if (p.ring) {
      const k = 1 - a;
      ctx.strokeStyle = p.col; ctx.globalAlpha = a; ctx.lineWidth = 4 * a + 1;
      ctx.beginPath(); ctx.ellipse(p.x - g.camX, p.y, p.r * k, p.r * k * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      continue;
    }
    ctx.globalAlpha = a; ctx.fillStyle = p.col;
    ctx.fillRect(Math.round(p.x - g.camX - p.size / 2), Math.round(p.y - p.z - p.size / 2), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  drawAmbient(r.fx);
  for (const p of popups) {
    const a = clamp(p.life / p.max * 1.5, 0, 1);
    ctx.globalAlpha = a; text(p.str, p.x - g.camX, p.y, { size: p.size, color: p.col, align: 'center' }); ctx.globalAlpha = 1;
  }
  ctx.restore();

  drawStageHUD();
}
function shadow(f) {
  if (f.state === 'ko' && f.koTime <= 0) return;
  const s = f.scale / BASE_SCALE;
  const shrink = 1 - clamp(f.z / 200, 0, 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(f.x - game.camX, f.y, 34 * s * shrink, 8 * s * shrink, 0, 0, Math.PI * 2); ctx.fill();
}
function frameOf(f) {
  switch (f.state) {
    case 'run': case 'enter': case 'leave': return 1 + Math.floor(f.anim * 11) % 6;
    case 'jump': case 'airatk': case 'attack': case 'dash': case 'down': return 7;
    case 'windup': case 'cast': return 0;
    default: return 0;
  }
}
function drawFighter(f) {
  const g = game, sx = f.x - g.camX, sy = f.y - f.z;
  if (sx < -150 || sx > W + 150) return;
  const sc = f.scale;
  let rot = 0, alpha = 1, sqx = 1, sqy = 1, ox = 0;
  const frame = frameOf(f);
  if (f.state === 'idle') { sqy = 1 + Math.sin(f.anim * 4) * 0.015; }
  if (f.state === 'jump' && f.vz > 0) { sqx = 0.94; sqy = 1.07; }
  if (f.land > 0) { sqx = 1.08; sqy = 0.93; }
  if (f.state === 'attack') { ox = f.facing * Math.sin(Math.min(1, f.t / 0.22) * Math.PI) * 10; sqx = 1.05; }
  if (f.state === 'windup') { ox = -f.facing * 4; sqx = 0.96; sqy = 1.03; }
  if (f.state === 'hurt') { rot = -f.facing * 0.14; ox = -f.facing * 3; }
  if (f.state === 'down') { rot = -f.facing * (f.z > 0 ? 0.9 : 1.45); }
  if (f.state === 'cast') { sqx = 1.06; sqy = 0.96; }
  if (f.state === 'ko') {
    rot = -f.facing * Math.PI / 2;
    if (f.koTime < 2.5) alpha = (Math.floor(f.koTime * 8) % 2) ? 0.35 : 0.9;
  }
  if (f.isPlayer && f.invul > 0 && f.state !== 'dash' && Math.floor(f.invul * 20) % 2 === 0) alpha = 0.55;

  // apodrecimento visual do jogador
  let tint = null, tintA = 0;
  if (f.isPlayer) {
    const pct = f.hp / f.maxHp;
    if (pct < 0.45) { tint = '#4b2a5c'; tintA = (0.45 - pct) * 1.3; }
    if (pct < 0.3 && Math.random() < 0.15) particles.push({ x: f.x + rand(-14, 14), y: f.y, z: rand(30, 90), vx: 0, vy: 0, vz: -20, g: 120, life: 0.6, max: 0.6, col: '#7a4a8c', size: 3 });
  }
  if (f.state === 'windup') { tint = '#ff3b3b'; tintA = 0.18 + 0.14 * Math.sin(f.t * 40); }
  // inimigo neutro: leve brilho da facção
  const neutral = !f.isPlayer && f.alive && disguised(f);

  // aura do possuível
  if (f.state === 'ko' && g.possessTarget === f) {
    const pulse = 0.5 + 0.5 * Math.sin(g.t * 8);
    ctx.fillStyle = `rgba(179,107,255,${0.25 + pulse * 0.25})`;
    ctx.beginPath(); ctx.ellipse(sx, f.y - 8, 70 * sc / BASE_SCALE, 22 * sc / BASE_SCALE, 0, 0, Math.PI * 2); ctx.fill();
  }
  let koY = 0;
  if (f.state === 'ko') { ox += f.facing * 86 * sc; koY = -34 * sc; }
  drawHero(f.heroId, frame, sx + ox, sy + koY, sc, f.facing, { rot, alpha, flash: f.flash, tint, tintA, sx: sqx, sy: sqy });

  // marcadores
  if (f.state === 'ko' && g.possessTarget === f) {
    const by = f.y - 70 - Math.sin(g.t * 5) * 4;
    roundRect(sx - 44, by - 14, 88, 22, 8, 'rgba(60,20,100,0.9)', '#b36bff');
    text(usingTouch ? 'POSSUIR' : 'POSSUIR [E]', sx, by + 1, { size: 11, align: 'center', base: 'middle' });
  }
  if (!f.isPlayer && f.alive && !f.boss) {
    // barrinha de vida
    const w = 46, y = sy - 118 * sc / BASE_SCALE;
    if (f.hp < f.maxHp) bar(sx - w / 2, y, w, 4, f.hp / f.maxHp, '#ff5d5d');
    if (neutral) text('●', sx, y - 6, { size: 12, color: FACTIONS[f.faction].cor, align: 'center' });
  }
}
function drawSpirit() {
  const g = game, s = g.spirit, x = s.x - g.camX, y = s.y - 40 - Math.sin(g.t * 5) * 6;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, s.y, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  const r = 46 + Math.sin(g.t * 9) * 4;
  const grd = ctx.createRadialGradient(x, y, 2, x, y, r);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(210,195,255,0.9)'); grd.addColorStop(0.6, 'rgba(140,100,255,0.45)'); grd.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
  text('VOCÊ', x, y - 30, { size: 11, align: 'center', color: '#efe6ff' });
}
function drawProjectile(pr) {
  const x = pr.x - game.camX, y = pr.y - pr.z;
  const grd = ctx.createRadialGradient(x, y, 2, x, y, 24);
  grd.addColorStop(0, '#fff'); grd.addColorStop(0.4, pr.col); grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.ellipse(x, y, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
}
function drawPickup(it) {
  const x = it.x - game.camX, y = it.y - 18 - Math.sin(it.t * 4) * 4;
  const a = it.t > 9 ? ((Math.floor(it.t * 8) % 2) ? 0.3 : 1) : 1;
  ctx.globalAlpha = a;
  const grd = ctx.createRadialGradient(x, y, 1, x, y, 12);
  grd.addColorStop(0, '#fff'); grd.addColorStop(0.5, '#8dff6a'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawStageHUD() {
  const g = game, p = g.player;
  // painel do corpo
  roundRect(10, 10, 300, 74, 10, 'rgba(10,6,24,0.72)', 'rgba(185,167,255,0.35)');
  if (g.spirit) {
    text('ESPÍRITO', 22, 34, { size: 16, color: '#d8ccff' });
    const pulse = g.spirit.t < 3 ? ((Math.floor(g.t * 6) % 2) ? '#ff6b6b' : '#ffd0d0') : '#b9a7ff';
    bar(22, 44, 276, 12, g.spirit.t / g.spirit.max, pulse);
    text(`${g.spirit.t.toFixed(1)}s para possuir um corpo`, 22, 74, { size: 12, color: '#d8ccff', weight: 600 });
  } else {
    ctx.save(); ctx.beginPath(); ctx.rect(16, 16, 58, 62); ctx.clip();
    drawHero(p.heroId, 0, 45, 128, 0.62, 1);
    ctx.restore();
    const F = FACTIONS[p.faction];
    text(p.hero.nome, 82, 32, { size: 15 });
    text(`${F.nome} · ${p.cls.nome}`, 82 + ctx.measureText(p.hero.nome).width + 8, 32, { size: 11, color: F.cor, weight: 700 });
    bar(82, 40, 216, 11, p.hp / p.maxHp, p.hp / p.maxHp < 0.3 ? '#c06bff' : '#5dff8a', 'rgba(0,0,0,0.6)', p.ghostHp / p.maxHp);
    text(`${Math.ceil(p.hp)}/${p.maxHp}`, 296, 50, { size: 10, align: 'right', weight: 700 });
    bar(82, 58, 216, 6, g.fury / 100, g.fury >= 50 ? '#ffd25d' : '#8a7340');
    text(g.fury >= 50 ? `ESPECIAL PRONTO: ${F.esp}` : `Fúria · ${F.esp}`, 82, 77, { size: 10, color: g.fury >= 50 ? '#ffd25d' : '#aaa', weight: 700 });
  }
  // marcas
  let mx = 320;
  for (const f of g.marks) {
    const F = FACTIONS[f];
    roundRect(mx, 14, 22, 22, 6, 'rgba(10,6,24,0.75)', F.cor);
    text(F.marca[0], mx + 11, 26, { size: 12, color: F.cor, align: 'center', base: 'middle' });
    mx += 26;
  }
  if (g.marks.length) text('Memórias', 320, 50, { size: 10, color: '#bbb', weight: 600 });

  // região + progresso
  text(g.region.nome, W / 2 + 60, 26, { size: 13, align: 'center', color: '#eee' });
  for (let i = 0; i < 3; i++) {
    const z = g.zones[i], cx = W / 2 + 36 + i * 24;
    ctx.fillStyle = z.cleared || (i === 2 && g.bossDown) ? '#5dff8a' : (i === g.zoneIdx ? '#ffd25d' : '#555');
    ctx.fillRect(cx, 34, 16, 6);
  }
  // disfarce
  if (!g.spirit && g.enemies.some(e => e.alive && disguised(e))) {
    roundRect(W / 2 - 10, 50, 140, 22, 8, 'rgba(10,6,24,0.8)', FACTIONS[p.faction].cor);
    text('DISFARÇADO', W / 2 + 60, 62, { size: 12, color: FACTIONS[p.faction].cor, align: 'center', base: 'middle' });
  }
  // pausa
  button('II', W - 52, 10, 42, 34, () => { scene = 'pause'; }, { col: '#3a2c5c', size: 14 });

  // chefe
  const boss = g.enemies.find(e => e.boss && e.alive);
  if (boss) {
    text(`${boss.hero.nome.toUpperCase()} · CHEFE`, W / 2, H - 34, { size: 13, align: 'center', color: '#ffb0b0' });
    bar(W / 2 - 200, H - 26, 400, 10, boss.hp / boss.maxHp, '#ff4d4d');
  }
  // seta
  if (!g.locked && g.zoneIdx <= 2 && !g.bossDown && Math.floor(g.t * 3) % 2 === 0 && g.zones[g.zoneIdx] && !g.zones[g.zoneIdx].started && g.t > 1)
    text('SIGA ➜', W - 90, H / 2 - 40, { size: 24, color: '#ffd25d', align: 'center' });

  // banner e dica
  if (g.bannerT > 0) {
    const a = clamp(g.bannerT * 2, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 128, W, 54);
    text(g.banner, W / 2, 165, { size: 30, align: 'center', color: '#fff' });
    ctx.globalAlpha = 1;
  }
  if (g.tipT > 0) {
    ctx.globalAlpha = clamp(g.tipT * 2, 0, 1);
    ctx.font = '700 13px system-ui, sans-serif';
    const w = Math.min(W - 40, ctx.measureText(g.tip).width + 30);
    roundRect(W / 2 - w / 2, 94, w, 28, 9, 'rgba(30,14,60,0.88)', '#b36bff');
    text(g.tip, W / 2, 109, { size: 13, align: 'center', base: 'middle', weight: 700 });
    ctx.globalAlpha = 1;
  }

  // controles de toque
  if (usingTouch) drawTouchControls();
  else if (g.t < 8) text('Mover: setas/WASD · Soco: J · Pulo: K · Especial: L · Possuir: E · Pausa: Esc', W / 2, H - 8, { size: 11, align: 'center', color: '#ddd', weight: 600 });
}
function drawTouchControls() {
  const st = touch.stick;
  if (st) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(st.ox, st.oy, 52, 0, Math.PI * 2); ctx.fill();
    const dx = st.x - st.ox, dy = st.y - st.oy, d = Math.min(50, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(st.ox + Math.cos(a) * d, st.oy + Math.sin(a) * d, 24, 0, Math.PI * 2); ctx.fill();
  } else if (game.t < 10) {
    text('arraste aqui para mover', 120, H - 40, { size: 12, align: 'center', color: 'rgba(255,255,255,0.6)', weight: 600 });
  }
  for (const b of TOUCH_BTNS()) {
    const down = Object.values(touch.buttons).includes(b.k);
    const disabled = (b.k === 'special' && game.fury < 50) || (b.k === 'possess' && !game.canPossess);
    ctx.globalAlpha = disabled ? 0.35 : (down ? 0.95 : 0.7);
    ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha = 1;
    text(b.label, b.x, b.y + 1, { size: b.r > 40 ? 14 : 10, align: 'center', base: 'middle' });
  }
}

// ---------------------------------------------------------------- telas
function goMap() { scene = 'map'; sceneT = 0; }

let titleCam = 0;
function drawTitle(dt) {
  titleCam += dt * 25;
  const img = IMG.stage[7], flip = IMG.stageFlip[7], tw = img.width;
  const k0 = Math.floor(titleCam / tw);
  for (let k = k0; k <= k0 + 1; k++) ctx.drawImage(k % 2 === 0 ? img : flip, k * tw - titleCam, 0);
  updateAmbient(dt, 'cinzas'); drawAmbient('cinzas');
  ctx.fillStyle = 'rgba(8,4,20,0.45)'; ctx.fillRect(0, 0, W, H);
  // desfile de corpos
  const t = performance.now() / 1000;
  const ids = [13, 6, 18, 11, 1, 8, 19, 10];
  ids.forEach((id, i) => {
    const x = 120 + i * 92, y = 430;
    drawHero(id, 1 + Math.floor(t * 10 + i) % 6, x, y, 0.5, 1, { tint: '#140a26', tintA: 0.55 });
  });
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  text('HOSPEDEIRO', W / 2, 150, { size: 72, align: 'center', color: '#efe6ff', weight: 900 });
  text('Possua os corpos dos seus inimigos.', W / 2, 190, { size: 18, align: 'center', color: '#c9b8ff', weight: 700 });
  ctx.globalAlpha = 0.5 + pulse * 0.5;
  text(usingTouch ? 'Toque para começar' : 'Clique ou aperte Enter', W / 2, 270, { size: 18, align: 'center', color: '#ffd25d' });
  ctx.globalAlpha = 1;
  text('protótipo', W - 12, H - 10, { size: 11, align: 'right', color: '#999', weight: 600 });
  if (pressed.confirm || pressed.attack) goMap();
}

let resetArm = 0;
function drawMap(dt) {
  const t = performance.now() / 1000;
  // oceano
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#0b2a5c'); grd.addColorStop(1, '#06173a');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    const x = (i * 157.3 + t * 12 * ((i % 3) + 1)) % (W + 40) - 20, y = (i * 83.7) % H;
    ctx.fillStyle = `rgba(120,180,255,${0.08 + 0.08 * Math.sin(t * 2 + i)})`; ctx.fillRect(x, y, 14 + (i % 4) * 4, 2);
  }
  // rotas
  ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 3;
  for (const r of REGIONS) {
    const targets = r.next.map(regionByI);
    for (const o of targets) {
      const open = save.cleared.includes(r.i);
      ctx.strokeStyle = open ? 'rgba(255,210,93,0.8)' : 'rgba(255,255,255,0.15)';
      ctx.beginPath(); ctx.moveTo(r.mx, r.my + 20); ctx.lineTo(o.mx, o.my + 20); ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  // ilhas
  const S = 120;
  for (const r of REGIONS) {
    const unl = isUnlocked(r), done = save.cleared.includes(r.i), sel = selectedRegion === r.i;
    const bob = Math.sin(t * 1.5 + r.i) * 3;
    const x = r.mx - S / 2, y = r.my - S / 2 + bob;
    if (sel) {
      ctx.fillStyle = `rgba(255,210,93,${0.18 + 0.12 * Math.sin(t * 4)})`;
      ctx.beginPath(); ctx.ellipse(r.mx, r.my + 30 + bob, S * 0.55, S * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(IMG.island[r.i], x, y, S, S);
    if (!unl) { ctx.globalAlpha = 0.72; ctx.drawImage(tinted(IMG.island[r.i], '#0a0f22', 'i' + r.i), x, y, S, S); ctx.globalAlpha = 1; text('🔒', r.mx, r.my + 8, { size: 22, align: 'center' }); }
    if (done) text('✔', r.mx + 40, r.my - 34 + bob, { size: 20, color: '#5dff8a', align: 'center' });
    text(r.nome, r.mx, r.my + S / 2 - 2 + bob, { size: 11, align: 'center', color: unl ? '#fff' : '#8890a8', weight: 700 });
    uiButtons.push({ x, y, w: S, h: S, cb: () => { selectedRegion = r.i; } });
  }
  // cabeçalho
  text('ARQUIPÉLAGO DAS DIMENSÕES', 18, 32, { size: 20, color: '#efe6ff', weight: 900 });
  text(`Corpos na coleção: ${save.known.length}/20 · Dimensões libertadas: ${save.cleared.length}/8`, 18, 52, { size: 12, color: '#c9b8ff', weight: 600 });
  // painel inferior
  const r = regionByI(selectedRegion), unl = isUnlocked(r);
  roundRect(12, H - 96, W - 24, 84, 12, 'rgba(10,6,24,0.88)', 'rgba(185,167,255,0.4)');
  ctx.drawImage(IMG.island[r.i], 22, H - 92, 76, 76);
  text(r.nome, 108, H - 66, { size: 18 });
  const facs = r.pool.map(f => FACTIONS[f].nome).join(' + ');
  text(`Facções: ${facs}   ·   Chefe: ${heroById(r.boss).nome}   ·   Perigo ${'★'.repeat(r.tier + 1)}`, 108, H - 44, { size: 12, color: '#ccc', weight: 600 });
  if (unl) {
    text(save.cleared.includes(r.i) ? 'Libertada ✔' : 'Disponível', 108, H - 24, { size: 12, color: save.cleared.includes(r.i) ? '#5dff8a' : '#ffd25d', weight: 700 });
    button(save.cleared.includes(r.i) ? 'JOGAR DE NOVO' : 'ENTRAR', W - 232, H - 78, 206, 48, () => { scene = 'select'; sceneT = 0; }, { col: '#7b4dff', size: 18 });
  } else text(r.needs ? 'Bloqueada: liberte o Reino Congelado e o Laboratório' : 'Bloqueada: liberte uma ilha vizinha primeiro', 108, H - 24, { size: 12, color: '#8890a8', weight: 600 });
  const armed = resetArm > performance.now();
  button(armed ? 'Toque de novo p/ apagar' : 'Apagar progresso', W - 172, 12, 160, 26, () => {
    if (resetArm > performance.now()) { save = { cleared: [], known: [13] }; persist(); selectedRegion = 6; resetArm = 0; }
    else resetArm = performance.now() + 3000;
  }, { col: armed ? '#8c2c3a' : '#3a2c5c', size: 11 });
  if (pressed.confirm && unl) { scene = 'select'; sceneT = 0; }
}

let selectIdx = 0;
function drawSelect() {
  const r = regionByI(selectedRegion);
  ctx.drawImage(IMG.stage[r.i], -200, 0);
  ctx.fillStyle = 'rgba(8,4,20,0.78)'; ctx.fillRect(0, 0, W, H);
  text('ESCOLHA O CORPO INICIAL', W / 2, 40, { size: 22, align: 'center', weight: 900 });
  text(`Entrando em: ${r.nome} · Corpos da facção ${r.pool.map(f => FACTIONS[f].nome).join(' / ')} ficam disfarçados com você`, W / 2, 62, { size: 12, align: 'center', color: '#c9b8ff', weight: 600 });
  const list = save.known.slice().sort((a, b) => a - b);
  const cols = 7, cw = 112, ch = 128, x0 = W / 2 - (Math.min(cols, list.length) * cw) / 2;
  const t = performance.now() / 1000;
  list.forEach((id, i) => {
    const h = heroById(id), F = FACTIONS[h.f], C = CLASSES[h.c];
    const x = x0 + (i % cols) * cw, y = 80 + Math.floor(i / cols) * (ch + 6);
    const hover = mouse.x >= x && mouse.x <= x + cw - 8 && mouse.y >= y && mouse.y <= y + ch;
    roundRect(x, y, cw - 8, ch, 10, hover ? 'rgba(90,60,160,0.85)' : 'rgba(30,20,60,0.85)', F.cor);
    drawHero(id, hover ? 1 + Math.floor(t * 10) % 6 : 0, x + (cw - 8) / 2, y + 96, 0.44, 1);
    text(h.nome, x + (cw - 8) / 2, y + 110, { size: 12, align: 'center' });
    text(`${F.nome} · ${C.nome}`, x + (cw - 8) / 2, y + 123, { size: 10, align: 'center', color: F.cor, weight: 700 });
    uiButtons.push({ x, y, w: cw - 8, h: ch, cb: () => startStage(r.i, id) });
  });
  if (list.length < 3) text('Possua novos corpos nas fases para liberar mais opções aqui.', W / 2, 270, { size: 13, align: 'center', color: '#aaa', weight: 600 });
  button('← Mapa', 14, 14, 96, 32, goMap, { col: '#3a2c5c', size: 13 });
  if (pressed.confirm) startStage(r.i, list[0]);
}

function drawPause() {
  drawStage();
  uiButtons = []; // remove o botão de pausa do HUD
  ctx.fillStyle = 'rgba(8,4,20,0.8)'; ctx.fillRect(0, 0, W, H);
  text('PAUSA', W / 2, 90, { size: 34, align: 'center', weight: 900 });
  const lines = [
    'Você é um espírito. Nocauteie inimigos e POSSUA os corpos caídos.',
    'Todo corpo apodrece com o tempo. Troque de corpo antes que ele caia.',
    'Sem corpo, você vira espírito: 8 segundos para achar outro, e qualquer golpe te dissipa.',
    'DISFARCE: inimigos da mesma facção do seu corpo te ignoram até você atacar.',
    'MEMÓRIAS: a primeira vez que você usa uma facção na partida, ganha um bônus permanente.',
    'Fúria enche ao bater. Com 50, use o especial da facção do seu corpo.',
  ];
  lines.forEach((l, i) => text(l, W / 2, 140 + i * 26, { size: 13, align: 'center', color: '#ddd', weight: 600 }));
  if (game) {
    const ms = game.marks.map(f => `${FACTIONS[f].marca}: ${FACTIONS[f].desc}`).join('   ·   ');
    text(ms, W / 2, 312, { size: 11, align: 'center', color: '#c9b8ff', weight: 600 });
  }
  button('Continuar', W / 2 - 220, 350, 200, 44, () => { scene = 'stage'; });
  button('Sair para o mapa', W / 2 + 20, 350, 200, 44, () => { game = null; goMap(); }, { col: '#5c2c3a' });
  if (pressed.pause || pressed.confirm) scene = 'stage';
}

function drawResult() {
  const d = resultData, r = d.region;
  ctx.drawImage(IMG.stage[r.i], -300, 0);
  ctx.fillStyle = d.win ? 'rgba(8,20,12,0.75)' : 'rgba(24,4,10,0.8)'; ctx.fillRect(0, 0, W, H);
  text(d.win ? 'DIMENSÃO LIBERTADA!' : 'SEU ESPÍRITO SE DISSIPOU', W / 2, 110, { size: 34, align: 'center', weight: 900, color: d.win ? '#9dffb0' : '#ffb0b0' });
  text(d.win ? r.nome : (d.reason || ''), W / 2, 142, { size: 15, align: 'center', color: '#ddd', weight: 600 });
  const lines = [
    `Corpos possuídos na partida: ${d.possessed}`,
    `Memórias: ${d.marks.map(f => FACTIONS[f].marca).join(', ') || 'nenhuma'}`,
    `Tempo: ${Math.floor(d.time / 60)}:${String(Math.floor(d.time % 60)).padStart(2, '0')}`,
    `Coleção: ${save.known.length}/20 corpos`,
  ];
  lines.forEach((l, i) => text(l, W / 2, 196 + i * 26, { size: 15, align: 'center', color: '#eee', weight: 700 }));
  if (d.newly.length) text(`Novas ilhas liberadas: ${d.newly.join(', ')}`, W / 2, 320, { size: 15, align: 'center', color: '#ffd25d' });
  button('Voltar ao mapa', W / 2 - 220, 360, 200, 44, () => { game = null; goMap(); });
  button(d.win ? 'Jogar de novo' : 'Tentar de novo', W / 2 + 20, 360, 200, 44, () => { scene = 'select'; }, { col: '#3a6c4c' });
  if (pressed.confirm) { game = null; goMap(); }
}

function drawLoading() {
  ctx.fillStyle = '#07060f'; ctx.fillRect(0, 0, W, H);
  text('HOSPEDEIRO', W / 2, H / 2 - 30, { size: 40, align: 'center', weight: 900, color: '#efe6ff' });
  bar(W / 2 - 160, H / 2, 320, 10, toLoad ? loaded / toLoad : 0, '#b36bff');
  if (loadError) text('Erro ao carregar: ' + loadError, W / 2, H / 2 + 40, { size: 13, align: 'center', color: '#ff8080' });
}

// ---------------------------------------------------------------- laço principal
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  sceneT += dt;
  uiButtons = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  switch (scene) {
    case 'loading': drawLoading(); break;
    case 'title': drawTitle(dt); break;
    case 'map': drawMap(dt); break;
    case 'select': drawSelect(); break;
    case 'stage': updateStage(dt); if (scene === 'stage') drawStage(); break;
    case 'pause': drawPause(); break;
    case 'result': drawResult(); break;
  }
  for (const k in pressed) pressed[k] = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
loadAll().then(() => { scene = 'title'; }).catch(e => { loadError = String(e); });

// ganchos de teste (usados só para verificação automática)
window.__hosp = { get game() { return game; }, get scene() { return scene; }, startStage, possess, keys, pressed, save };
