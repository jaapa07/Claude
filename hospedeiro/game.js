/* HOSPEDEIRO — protótipo
   Você é um espírito lutador. Nocauteie inimigos e possua os corpos deles.
   As almas dos corpos anteriores ficam com você (Corrente de Almas).
   Canvas 2D puro, sem dependências. Resolução interna 896x504 (16:9). */
'use strict';

// ================================================================ base
const W = 896, H = 504;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const FRAME = 192, ANCHOR_X = 96, ANCHOR_Y = 187;
const BASE_SCALE = 0.6;
const CHAIN_MAX = 3;
const ECO_CD = 9;

const FACTIONS = {
  sucata:   { nome: 'Sucata',   cor: '#f0a93b', marca: 'Ferro-Velho', desc: '+20% de dano',                    esp: 'Investida' },
  oriente:  { nome: 'Oriente',  cor: '#c77dff', marca: 'Disciplina',  desc: '20% de chance de esquivar',       esp: 'Onda Espiritual' },
  scifi:    { nome: 'Sci-fi',   cor: '#4fd4ff', marca: 'Blindagem',   desc: 'Corpo apodrece 35% mais devagar', esp: 'Pulso' },
  feras:    { nome: 'Feras',    cor: '#ff8a3d', marca: 'Instinto',    desc: '+15% de velocidade',              esp: 'Rugido' },
  monstros: { nome: 'Monstros', cor: '#8dff6a', marca: 'Fome',        desc: 'Cada golpe cura 1 de vida',       esp: 'Dreno' },
};
const RIVALS = [['oriente', 'monstros'], ['scifi', 'feras']];

const CLASSES = {
  leve:   { nome: 'Leve',   hp: 70,  vel: 150, dano: 8,  cad: 0.30 },
  medio:  { nome: 'Médio',  hp: 95,  vel: 128, dano: 11, cad: 0.38 },
  pesado: { nome: 'Pesado', hp: 130, vel: 104, dano: 15, cad: 0.48 },
};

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

// lacaios: sem alma, não podem ser possuídos e não caem no disfarce
const MINIONS = {
  mascarado: { nome: 'Mascarado', hp: 42, vel: 122, dano: 7 },
  goblin:    { nome: 'Goblin',    hp: 36, vel: 140, dano: 6 },
  robo:      { nome: 'Sentinela', hp: 58, vel: 96,  dano: 9 },
  espectro:  { nome: 'Espectro',  hp: 40, vel: 132, dano: 8 },
};

// atlas do pacote Mundo (ordem dos quadros na grade 4x4)
const ATLAS = {
  itens: { fw: 128, ax: 64, ay: 64, names: ['pocao_vermelha', 'pocao_azul', 'pocao_verde', 'pocao_dourada', 'hamburguer', 'maca', 'frango', 'onigiri', 'moeda', 'bolsa', 'gema', 'coracao', 'chave', 'mapa', 'fragmento', 'medalha'] },
  objetos: { fw: 192, ax: 96, ay: 187, names: ['bau0', 'bau1', 'bau2', 'bau3', 'caixa0', 'caixa1', 'caixa2', 'caixa3', 'barril0', 'barril1', 'barril2', 'barril3', 'portal0', 'portal1', 'portal2', 'portal3'] },
  npcs: { fw: 192, ax: 96, ay: 187, names: ['mercador', 'ferreiro', 'enfermeira', 'chef', 'anciao', 'marinheiro', 'bardo', 'viajante', 'cientista', 'mecanico', 'astronauta', 'guia', 'bruxa', 'fantasma', 'monge', 'rei'] },
  interface: { fw: 128, ax: 64, ay: 64, names: ['esquerda', 'direita', 'cima', 'baixo', 'soco', 'corrida', 'defesa', 'especial', 'mochila', 'mapa_opcoes', 'ajustes', 'pausa', 'bloqueado', 'ok', 'caveira', 'trofeu'] },
  decoracao: { fw: 192, ax: 96, ay: 187, names: ['poste', 'cone', 'pneus', 'hidrante', 'lanterna', 'luminaria', 'bonsai', 'estatua', 'terminal', 'gerador', 'antena', 'tanque', 'ancora', 'palmeira', 'lapide', 'braseiro'] },
};

// i = índice do arquivo em assets/cenarios e assets/ilhas
const REGIONS = [
  { i: 0, nome: 'Distrito Industrial', pool: ['sucata'], boss: 3, band: [372, 440], fx: 'brasas', tier: 1, mx: 270, my: 150, next: [4],
    minion: 'mascarado', decor: ['cone', 'pneus', 'hidrante', 'poste'], food: 'hamburguer', music: '00_industria',
    npc: { s: 'mecanico', nome: 'Mecânica', need: { f: 'sucata' }, ok: 'Mãos de quem mexe com sucata.|Pode levar o baú.', no: 'Esse baú é da turma da Sucata.|Traga uma alma de lá.' } },
  { i: 1, nome: 'Cidade Neon', pool: ['sucata', 'oriente'], boss: 5, band: [352, 436], fx: 'chuva', tier: 1, mx: 290, my: 330, next: [2],
    minion: 'mascarado', decor: ['lanterna', 'poste', 'hidrante', 'cone'], food: 'onigiri', music: '01_neon',
    npc: { s: 'viajante', nome: 'Viajante', need: { f: 'oriente' }, ok: 'Você anda como um guerreiro do Oriente.|Tome, é seu.', no: 'Procuro alguém que carregue|uma alma do Oriente.' } },
  { i: 2, nome: 'Santuário Escarlate', pool: ['oriente'], boss: 6, band: [404, 452], fx: 'folhas', tier: 2, mx: 470, my: 310, next: [3],
    minion: 'espectro', decor: ['luminaria', 'bonsai', 'estatua', 'lanterna'], food: 'onigiri', music: '02_santuario',
    npc: { s: 'monge', nome: 'Monge', need: { f: 'feras' }, ok: 'Uma fera em paz interior...|O baú se abre para você.', no: 'Traga a alma de uma fera|e o santuário se abrirá.' } },
  { i: 3, nome: 'Reino Congelado', pool: ['oriente', 'feras'], boss: 8, band: [340, 404], fx: 'neve', tier: 3, mx: 650, my: 330, next: [7],
    minion: 'goblin', decor: ['estatua', 'luminaria', 'lapide'], food: 'maca', music: '03_gelo',
    npc: { s: 'bruxa', nome: 'Bruxa', need: { f: 'scifi' }, ok: 'Uma alma de metal não congela.|Leve o baú.', no: 'Só uma alma Sci-fi|aguenta este frio.' } },
  { i: 4, nome: 'Estação Orbital', pool: ['scifi'], boss: 11, band: [345, 418], fx: 'faiscas', tier: 2, mx: 450, my: 120, next: [5],
    minion: 'robo', decor: ['terminal', 'gerador', 'antena'], food: 'hamburguer', music: '04_orbita',
    npc: { s: 'astronauta', nome: 'Astronauta', need: { distinct: 3 }, ok: 'Três facções em uma só corrente!|O cofre reconhece você.', no: 'O cofre exige almas de|3 facções diferentes.' } },
  { i: 5, nome: 'Laboratório Abandonado', pool: ['scifi', 'monstros'], boss: 10, band: [330, 400], fx: 'esporos', tier: 3, mx: 630, my: 150, next: [7],
    minion: 'robo', decor: ['tanque', 'terminal', 'gerador'], food: 'maca', music: '05_laboratorio',
    npc: { s: 'cientista', nome: 'Cientista', need: { f: 'oriente' }, ok: 'Disciplina do Oriente! Exatamente|a amostra que eu queria.', no: 'Preciso de uma amostra|de alma do Oriente.' } },
  { i: 6, nome: 'Porto dos Corsários', pool: ['feras', 'sucata'], boss: 16, band: [345, 414], fx: 'poeira', tier: 0, mx: 110, my: 250, next: [0, 1],
    minion: 'goblin', decor: ['ancora', 'palmeira', 'lanterna'], food: 'frango', music: '06_porto',
    npc: { s: 'marinheiro', nome: 'Marinheiro', need: { f: 'feras' }, ok: 'Cheiro de fera! Você é dos nossos.|O baú é seu, marujo.', no: 'Só abro o baú pra quem|carrega alma de fera.' } },
  { i: 7, nome: 'Castelo da Lua Sangrenta', pool: ['monstros'], boss: 18, band: [340, 430], fx: 'cinzas', tier: 4, mx: 800, my: 240, next: [], needs: [3, 5],
    minion: 'espectro', decor: ['lapide', 'braseiro', 'estatua'], food: 'frango', music: '07_castelo',
    npc: { s: 'rei', nome: 'Rei Caído', need: { distinct: 4 }, ok: 'Quatro facções em uma alma...|Você é digno.', no: 'Mostre-me almas de|4 facções diferentes.' } },
];
const regionByI = i => REGIONS.find(r => r.i === i);

// Ressonâncias: sequências de almas (da mais antiga para o corpo atual)
const RESONANCES = [
  { id: 'bushido',    nome: 'Caminho do Bushido', seq: [5, 6],    desc: 'Ao levar um golpe, contra-ataca na hora' },
  { id: 'maldicao',   nome: 'Maldição Antiga',    seq: [18, 20],  desc: 'Inimigos nocauteados explodem em maldição' },
  { id: 'oficina',    nome: 'Oficina Viva',       seq: [11, 3],   desc: 'Seu corpo não apodrece' },
  { id: 'zero',       nome: 'Zero Absoluto',      seq: [9, 8],    desc: 'Seus socos congelam inimigos' },
  { id: 'selva',      nome: 'Rei da Selva',       fseq: ['feras', 'feras', 'feras'], desc: '+30% de dano e fúria em dobro' },
  { id: 'sobrecarga', nome: 'Sobrecarga',         fseq: ['sucata', 'scifi'],         desc: 'O especial custa 30 de fúria' },
  { id: 'zen',        nome: 'Instinto Zen',       fseq: ['oriente', 'feras'],        desc: '+25% de chance de esquivar' },
  { id: 'exorcismo',  nome: 'Exorcismo',          fseq: ['monstros', 'oriente'],     desc: 'O Eco recarrega 2x mais rápido' },
  { id: 'mutacao',    nome: 'Mutação',            fseq: ['scifi', 'monstros'],       desc: 'Cada golpe cura 2 de vida' },
  { id: 'caca',       nome: 'Caça na Sucata',     fseq: ['feras', 'sucata'],         desc: '+20% de velocidade e mais itens' },
];
const RES_BY_ID = Object.fromEntries(RESONANCES.map(r => [r.id, r]));
function matchRes(r, seq) {
  const want = r.seq || r.fseq; if (seq.length < want.length) return false;
  const tail = seq.slice(seq.length - want.length);
  return want.every((w, k) => r.seq ? tail[k] === w : heroById(tail[k]).f === w);
}

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

function needText(n) {
  if (n.f) return `uma alma ${FACTIONS[n.f].nome}`;
  if (n.distinct) return `almas de ${n.distinct} facções diferentes`;
  return '?';
}
function needMet(n, souls) {
  const fs = souls.map(id => heroById(id).f);
  if (n.f) return fs.includes(n.f);
  if (n.distinct) return new Set(fs).size >= n.distinct;
  return false;
}

// ================================================================ salvar
const SAVE_KEY = 'hospedeiro_save_v1';
const DEFAULT_SAVE = () => ({ cleared: [], known: [13], book: [], coins: 0, mute: false });
let save = DEFAULT_SAVE();
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (s && Array.isArray(s.known)) save = Object.assign(DEFAULT_SAVE(), s);
} catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function isUnlocked(r) {
  if (r.i === 6) return true;
  if (r.needs) return r.needs.every(n => save.cleared.includes(n));
  return REGIONS.some(o => o.next.includes(r.i) && save.cleared.includes(o.i));
}

// ================================================================ imagens
const IMG = { hero: {}, atk: {}, minion: {}, fx: {}, stage: {}, stageFlip: {}, island: {}, mundo: {} };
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
  HEROES.forEach(h => {
    const n = String(h.id).padStart(2, '0');
    add(`assets/herois/${n}.webp`, im => IMG.hero[h.id] = im);
    add(`assets/ataque/${n}.webp`, im => IMG.atk[h.id] = im);
  });
  Object.keys(MINIONS).forEach(k => add(`assets/lacaios/${k}.webp`, im => IMG.minion[k] = im));
  ['impacto', 'gelo', 'cura', 'poeira'].forEach(k => add(`assets/efeitos/${k}.webp`, im => IMG.fx[k] = im));
  Object.keys(ATLAS).forEach(k => add(`assets/mundo/${k}.webp`, im => IMG.mundo[k] = im));
  REGIONS.forEach(r => {
    add(`assets/cenarios/${r.i}.webp`, im => { IMG.stage[r.i] = im; IMG.stageFlip[r.i] = flipped(im); });
    add(`assets/ilhas/${r.i}.webp`, im => IMG.island[r.i] = im);
  });
  await Promise.all(jobs);
}

// ================================================================ áudio
let AC = null, master = null, musicGain = null, sfxGain = null;
const BUF = {};
const SOUND_NAMES = ['alarme', 'bau', 'bloqueado', 'chave', 'confirmar', 'cura', 'defesa', 'derrota', 'esquiva', 'gelo',
  'golpe1', 'golpe2', 'golpe3', 'impacto1', 'impacto2', 'impacto3', 'item', 'missao', 'moeda', 'nivel', 'portal',
  'pouso', 'quebra', 'salto', 'selecionar', 'vitoria', 'voltar'];
const decode = buf => new Promise((res, rej) => AC.decodeAudioData(buf, res, rej));
function audio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = save.mute ? 0 : 1; master.connect(AC.destination);
      musicGain = AC.createGain(); musicGain.gain.value = 0.42; musicGain.connect(master);
      sfxGain = AC.createGain(); sfxGain.gain.value = 0.85; sfxGain.connect(master);
      SOUND_NAMES.forEach(n => fetch(`assets/sons/${n}.mp3`).then(r => r.arrayBuffer()).then(decode).then(b => { BUF[n] = b; }).catch(() => {}));
    } catch (e) { AC = null; return null; }
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function setMute(m) { save.mute = m; persist(); if (master) master.gain.value = m ? 0 : 1; }
function play(name, vol = 1, rate = 1) {
  if (!AC || !BUF[name]) return false;
  const s = AC.createBufferSource(); s.buffer = BUF[name]; s.playbackRate.value = rate;
  const g = AC.createGain(); g.gain.value = vol;
  s.connect(g).connect(sfxGain); s.start(); return true;
}
function tone(freq, dur, type = 'square', vol = 0.12, slide = 0) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, AC.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), AC.currentTime + dur);
  g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
  o.connect(g).connect(sfxGain); o.start(); o.stop(AC.currentTime + dur);
}
function noise(dur, vol = 0.2, freq = 900) {
  if (!AC) return;
  const len = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = AC.createBufferSource(); s.buffer = b;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(sfxGain); s.start();
}
const SFX = {
  swing: () => play('golpe' + randi(1, 3), 0.45, rand(0.95, 1.1)) || noise(0.08, 0.08, 2500),
  hit: () => play('impacto' + randi(1, 3), 0.7, rand(0.95, 1.1)) || noise(0.12, 0.3, 700),
  heavy: () => { play('impacto' + randi(1, 3), 0.95, 0.8) || noise(0.2, 0.4, 500); tone(90, 0.18, 'sawtooth', 0.06, -50); },
  hurt: () => tone(220, 0.15, 'sawtooth', 0.07, -120),
  possess: () => { play('portal', 0.7, 1.15); tone(300, 0.5, 'sine', 0.08, 900); },
  special: () => { play('impacto3', 0.6, 0.7); tone(160, 0.35, 'sawtooth', 0.07, 500); },
  ko: () => tone(400, 0.4, 'triangle', 0.09, -330),
  spirit: () => tone(700, 0.6, 'sine', 0.1, -500),
  ui: () => play('selecionar', 0.6) || tone(660, 0.06, 'square', 0.05),
  back: () => play('voltar', 0.6),
  jump: () => play('salto', 0.45),
  land: () => play('pouso', 0.4),
  heal: () => play('cura', 0.7),
  dodge: () => play('esquiva', 0.7),
  ice: () => play('gelo', 0.6),
  chest: () => play('bau', 0.8),
  brk: () => play('quebra', 0.7),
  coin: () => play('moeda', 0.55),
  locked: () => play('bloqueado', 0.7),
  res: () => play('nivel', 0.8),
  quest: () => play('missao', 0.8),
  alarm: () => play('alarme', 0.4),
  eco: () => { play('esquiva', 0.6, 0.7); tone(520, 0.45, 'sine', 0.07, -260); },
  win: () => play('vitoria', 0.8),
  lose: () => play('derrota', 0.8),
};
// música: um buffer em laço por região, carregado sob demanda
let wantMusic = null, playingMusic = null, musicNode = null;
const musicBuf = {}, musicLoading = {};
function setMusic(name) { wantMusic = name; }
function ensureMusic() {
  if (!AC || !wantMusic || wantMusic === playingMusic) return;
  const name = wantMusic;
  if (!musicBuf[name]) {
    if (!musicLoading[name]) {
      musicLoading[name] = true;
      fetch(`assets/musicas/${name}.mp3`).then(r => r.arrayBuffer()).then(decode).then(b => { musicBuf[name] = b; }).catch(() => {});
    }
    return;
  }
  if (musicNode) {
    const old = musicNode;
    old.g.gain.setValueAtTime(old.g.gain.value, AC.currentTime);
    old.g.gain.linearRampToValueAtTime(0, AC.currentTime + 0.6);
    old.s.stop(AC.currentTime + 0.7);
  }
  const s = AC.createBufferSource(); s.buffer = musicBuf[name]; s.loop = true;
  const g = AC.createGain(); g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(1, AC.currentTime + 0.8);
  s.connect(g).connect(musicGain); s.start();
  musicNode = { s, g }; playingMusic = name;
}

// ================================================================ entrada
const keys = {};
const pressed = {};
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', KeyZ: 'attack', KeyK: 'jump', KeyX: 'jump', Space: 'jump', KeyL: 'special', KeyC: 'special',
  KeyE: 'possess', KeyV: 'possess', KeyU: 'eco', KeyQ: 'eco', Escape: 'pause', KeyP: 'pause', Enter: 'confirm',
};
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (!k) return;
  e.preventDefault(); audio();
  if (!keys[k]) pressed[k] = true; keys[k] = true; usingTouch = false;
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });

let usingTouch = matchMedia('(pointer: coarse)').matches;
const touch = { stick: null, buttons: {} };
let uiButtons = [];
let viewScale = 1, viewOX = 0, viewOY = 0;
const mouse = { x: -1, y: -1 };
function toGame(cx, cy) { return { x: (cx - viewOX) / viewScale, y: (cy - viewOY) / viewScale }; }

function touchButtons() {
  return [
    { k: 'attack',  x: W - 92,  y: H - 92,  r: 46, label: 'SOCO',    col: '#ff5d5d', icon: 'soco' },
    { k: 'jump',    x: W - 196, y: H - 60,  r: 34, label: 'PULO',    col: '#5dd2ff', icon: 'corrida' },
    { k: 'special', x: W - 182, y: H - 156, r: 34, label: 'ESPEC',   col: '#ffd25d', icon: 'especial' },
    { k: 'eco',     x: W - 128, y: H - 228, r: 30, label: 'ECO',     col: '#9c8cff' },
    { k: 'possess', x: W - 54,  y: H - 200, r: 32, label: 'POSSUIR', col: '#b36bff' },
  ];
}

function handleDown(id, gx, gy) {
  audio();
  for (const b of uiButtons) {
    if (gx >= b.x && gx <= b.x + b.w && gy >= b.y && gy <= b.y + b.h) { SFX.ui(); b.cb(); return; }
  }
  if (scene === 'stage' && usingTouch) {
    for (const b of touchButtons()) {
      if (Math.hypot(gx - b.x, gy - b.y) <= b.r + 10) { touch.buttons[id] = b.k; keys[b.k] = true; pressed[b.k] = true; return; }
    }
    if (gx < W * 0.5 && !touch.stick) { touch.stick = { id, ox: gx, oy: gy, x: gx, y: gy }; return; }
  }
  if (scene === 'title') goMap();
}
function handleMove(id, gx, gy) { if (touch.stick && touch.stick.id === id) { touch.stick.x = gx; touch.stick.y = gy; } }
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

// ================================================================ desenho util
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
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.min(255, (n >> 16) + 40)},${Math.min(255, ((n >> 8) & 255) + 40)},${Math.min(255, (n & 255) + 40)})`;
}
function button(label, x, y, w, h, cb, { col = '#7b4dff', size = 16 } = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  roundRect(x, y + 3, w, h, 10, 'rgba(0,0,0,0.5)');
  roundRect(x, y, w, h, 10, hover ? lighten(col) : col, 'rgba(255,255,255,0.35)');
  text(label, x + w / 2, y + h / 2 + 1, { size, align: 'center', base: 'middle' });
  uiButtons.push({ x, y, w, h, cb });
}
function bar(x, y, w, h, v, col, back = 'rgba(0,0,0,0.6)', ghost = null) {
  ctx.fillStyle = back; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (ghost !== null) { ctx.fillStyle = '#fff6'; ctx.fillRect(x, y, w * clamp(ghost, 0, 1), h); }
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, w * clamp(v, 0, 1), Math.max(1, h / 3));
}
// quadro de uma tira (cols = 0) ou de uma grade (cols > 0); âncora em (x,y)
function drawSprite(img, key, frame, x, y, scale, facing, o = {}, fw = FRAME, ax = ANCHOR_X, ay = ANCHOR_Y, cols = 0) {
  if (!img) return;
  const sx = cols ? (frame % cols) * fw : frame * fw, sy = cols ? Math.floor(frame / cols) * fw : 0;
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale(facing * scale * (o.qx || 1), scale * (o.qy || 1));
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx, sy, fw, fw, -ax, -ay, fw, fw);
  if (o.tint && o.tintA > 0) { ctx.globalAlpha = alpha * Math.min(1, o.tintA); ctx.drawImage(tinted(img, o.tint, key), sx, sy, fw, fw, -ax, -ay, fw, fw); }
  if (o.flash > 0) { ctx.globalAlpha = alpha * o.flash; ctx.drawImage(tinted(img, '#ffffff', key), sx, sy, fw, fw, -ax, -ay, fw, fw); }
  ctx.restore();
}
const drawHero = (id, frame, x, y, scale, facing, o) => drawSprite(IMG.hero[id], 'h' + id, frame, x, y, scale, facing, o);
function drawAtlas(atlas, name, x, y, scale, o = {}, facing = 1) {
  const A = ATLAS[atlas], fr = A.names.indexOf(name);
  drawSprite(IMG.mundo[atlas], 'w' + atlas, fr, x, y, scale, facing, o, A.fw, A.ax, A.ay, 4);
}

// ================================================================ partículas e efeitos
let particles = [], popups = [], ambient = [], fxs = [];
function burst(x, y, z, col, n = 10, spd = 160, size = 3, life = 0.5) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(spd * 0.3, spd);
    particles.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.3, vz: Math.abs(Math.sin(a)) * s * 0.8 + 40, life, max: life, col, size, g: 500 });
  }
}
function ring(x, y, col, r = 120, life = 0.35) { particles.push({ ring: true, x, y, z: 0, r, col, life, max: life }); }
function popup(x, y, str, col = '#fff', size = 16) { popups.push({ x, y, str, col, size, life: 0.9, max: 0.9 }); }
function fx(name, x, y, z = 0, scale = 0.45) { fxs.push({ name, x, y, z, scale, t: 0 }); }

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
  for (const f of fxs) f.t += dt;
  fxs = fxs.filter(f => f.t < 0.34);
}

function updateAmbient(dt, kind) {
  const want = { chuva: 90, neve: 60, folhas: 18, brasas: 22, esporos: 26, cinzas: 30, faiscas: 18, poeira: 16 }[kind] || 0;
  while (ambient.length < want) ambient.push(newAmbient(kind, true));
  for (const a of ambient) {
    a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt;
    if (kind === 'folhas' || kind === 'neve') a.x += Math.sin(a.t * 2 + a.seed) * 20 * dt;
    if (a.y > H + 10 || a.y < -20 || a.x < -20 || a.x > W + 20) Object.assign(a, newAmbient(kind, false));
  }
}
function newAmbient(kind, anywhere) {
  const a = { x: rand(0, W), y: anywhere ? rand(0, H) : -10, vx: 0, vy: 0, t: 0, seed: rand(0, 9), s: rand(1, 3) };
  switch (kind) {
    case 'chuva': a.vx = -60; a.vy = rand(520, 700); break;
    case 'neve': a.vy = rand(25, 55); break;
    case 'folhas': a.vy = rand(30, 60); a.vx = rand(-30, 10); break;
    case 'cinzas': a.vy = rand(20, 50); a.vx = rand(-20, 20); break;
    default: if (!anywhere) a.y = H + 5; a.vy = -rand(15, 45); a.vx = rand(-12, 12);
  }
  return a;
}
function drawAmbient(kind) {
  for (const a of ambient) {
    const tw = 0.5 + 0.5 * Math.sin(a.t * 4 + a.seed);
    switch (kind) {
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

// ================================================================ lutadores
class Fighter {
  constructor(heroId, x, y, opts = {}) {
    if (opts.minion) this.setMinion(opts.minion); else this.setBody(heroId);
    this.x = x; this.y = y; this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
    this.facing = opts.facing || 1;
    this.isPlayer = !!opts.player;
    this.boss = !!opts.boss;
    this.scaleMul = this.boss ? 1.25 : 1;
    const tierMul = opts.tierMul || 1;
    if (this.isPlayer) this.maxHp = this.cls.hp;
    else if (this.minion) this.maxHp = Math.round(this.cls.hp * tierMul);
    else this.maxHp = Math.round(this.cls.hp * (this.boss ? 4 : 1) * tierMul * 0.75);
    this.hp = this.maxHp; this.ghostHp = this.hp;
    this.dmgMul = this.isPlayer ? 1 : (opts.dmgMul || 1) * 0.7;
    this.state = opts.state || 'idle'; this.t = 0;
    this.cool = 0; this.invul = 0; this.flash = 0; this.combo = 0; this.comboT = 0;
    this.anim = rand(0, 1); this.stun = 0; this.hitDone = false; this.koTime = 0; this.frozen = 0; this.land = 0;
    this.provoked = this.boss; this.specialCd = rand(3, 5);
    this.wander = { tx: x, ty: y, t: 0 };
  }
  setBody(heroId) {
    this.minion = null; this.heroId = heroId; this.hero = heroById(heroId);
    this.faction = this.hero.f; this.cls = CLASSES[this.hero.c];
  }
  setMinion(key) {
    const M = MINIONS[key];
    this.minion = key; this.heroId = null; this.hero = { nome: M.nome };
    this.faction = null; this.cls = { nome: 'Lacaio', hp: M.hp, vel: M.vel, dano: M.dano, cad: 0.4 };
  }
  get alive() { return this.state !== 'ko' && this.state !== 'dead' && this.hp > 0; }
  get scale() {
    const band = game.region.band, d = (this.y - band[0]) / (band[1] - band[0]);
    return BASE_SCALE * this.scaleMul * (0.9 + 0.1 * clamp(d, 0, 1));
  }
}
// qual imagem/quadro desenhar para o estado atual
function pose(f) {
  if (f.minion) {
    const k = f.minion; let fr = 0;
    if (f.state === 'windup' || f.state === 'hurt') fr = 1;
    else if (f.state === 'attack') fr = f.t < 0.16 ? 2 : 3;
    else if (f.state === 'recover') fr = f.t < 0.2 ? 3 : 0;
    return [IMG.minion[k], 'm' + k, fr];
  }
  const id = f.heroId, A = [IMG.atk[id], 'a' + id], B = [IMG.hero[id], 'h' + id];
  switch (f.state) {
    case 'run': case 'enter': case 'leave': return [...B, 1 + Math.floor(f.anim * 11) % 6];
    case 'jump': case 'airatk': case 'down': return [...B, 7];
    case 'attack': return [...A, f.t < 0.05 ? 1 : (f.t < 0.16 ? 2 : 3)];
    case 'windup': case 'hurt': return [...A, 1];
    case 'recover': return f.t < 0.18 ? [...A, 3] : [...B, 0];
    case 'dash': case 'cast': return [...A, 2];
    default: return [...B, 0];
  }
}

// ================================================================ partida
let scene = 'loading';
let game = null;
let selectedRegion = 6;
let resultData = null;
let sceneT = 0;

const ZW = 960;
const ZONE_GAP = 640;

function startStage(regionI, heroId) {
  const region = regionByI(regionI);
  const tierMul = 1 + 0.15 * region.tier;
  const zones = [0, 1, 2].map(i => ({ x: 260 + i * (ZW + ZONE_GAP), started: false, cleared: false, waves: [], queue: [] }));
  const extra = Math.floor(region.tier / 2);
  const wave = n => Array.from({ length: n }, (_, k) => (k % 3 === 2 ? 'minion' : null));
  zones[0].waves = [wave(3 + extra)];
  zones[1].waves = [wave(3 + extra), wave(3 + extra)];
  zones[2].waves = [['boss', 'minion', null]];
  const mid = (region.band[0] + region.band[1]) / 2;
  const length = zones[2].x + ZW + 40;
  const gx = zones[0].x + ZW + ZONE_GAP * 0.5;
  game = {
    region, tierMul, dmgMul: 1 + 0.12 * region.tier,
    zones, zoneIdx: 0, locked: false, length,
    camX: 0, shake: 0, hitstop: 0, t: 0,
    enemies: [], corpses: [], projectiles: [], pickups: [], ghosts: [], queued: [],
    player: new Fighter(heroId, 140, mid, { player: true }),
    spirit: null, lastBody: null,
    chain: [], res: [], rejected: false, ecoCd: 0,
    marks: [], possessed: 1, fury: 30, coins: 0,
    bossDown: false, portal: null, endT: 0, over: false, canPossess: false,
    tipQ: [], tip: null, tipT: 0, banner: null, bannerT: 0,
    tutorial: region.i === 6 && !save.cleared.includes(6),
    guard: { x: gx, y: region.band[0] + 6, chestX: gx + 86, opened: false, chestT: 0, greeted: false, near: false },
    props: [], decor: [],
  };
  // caixas e barris
  const propSpots = [zones[0].x + 500, zones[0].x + ZW + 120, gx - 170, zones[1].x + ZW + 200, zones[1].x + ZW + 420, zones[2].x + 300];
  propSpots.forEach(x => game.props.push({ type: Math.random() < 0.5 ? 'caixa' : 'barril', x, y: rand(region.band[0] + 8, region.band[1] - 6), hp: 2, frame: 0, t: 0 }));
  // decoração de fundo
  for (let x = 120; x < length; x += rand(280, 460)) {
    if (Math.abs(x - gx) < 200) continue;
    game.decor.push({ name: pick(region.decor), x, y: region.band[0] - 2 });
  }
  gainMark(game.player.faction, true);
  refreshSouls(true);
  particles = []; popups = []; ambient = []; fxs = [];
  scene = 'stage'; sceneT = 0;
  setMusic(region.music);
  showBanner(region.nome, 2.2);
  if (game.tutorial) showTip('Mova-se para a direita. Nocauteie inimigos e POSSUA os corpos caídos!', 6);
}

function showTip(s, t = 4, now = false) {
  const g = game; if (!g) return;
  if (now || g.tipT <= 0.3) { if (now) g.tipQ = []; g.tip = s; g.tipT = t; }
  else if (g.tipQ.length < 4) g.tipQ.push({ s, t });
}
function showBanner(s, t = 2) { game.banner = s; game.bannerT = t; }

function gainMark(f, silent) {
  if (game.marks.includes(f)) return;
  game.marks.push(f);
  if (!silent) { const F = FACTIONS[f]; showTip(`Memória muscular: ${F.marca} (${F.desc})`, 3.5); }
}
const hasMark = f => game.marks.includes(f);
const hasRes = id => game.res.includes(id);
const souls = () => [game.player.heroId, ...game.chain];

// recalcula ressonâncias e rejeição a partir da corrente
function refreshSouls(silent) {
  const g = game, p = g.player;
  const seq = [...g.chain].reverse().concat([p.heroId]);
  const prev = g.res;
  g.res = RESONANCES.filter(r => matchRes(r, seq)).map(r => r.id);
  for (const id of g.res) {
    if (prev.includes(id)) continue;
    const r = RES_BY_ID[id];
    if (!save.book.includes(id)) {
      save.book.push(id); persist();
      showBanner('RESSONÂNCIA DESCOBERTA!', 2.4);
      showTip(`${r.nome}: ${r.desc}`, 5, true);
    } else if (!silent) showTip(`Ressonância ativa: ${r.nome} (${r.desc})`, 4);
    SFX.res();
    burst(p.x, p.y, 60, '#ffe08a', 24, 220, 3, 0.8); ring(p.x, p.y, '#ffe08a', 170, 0.6);
  }
  const prevF = g.chain[0] ? heroById(g.chain[0]).f : null;
  const rej = !!prevF && g.res.length === 0 && RIVALS.some(([a, b]) => (a === prevF && b === p.faction) || (b === prevF && a === p.faction));
  if (rej && !g.rejected && !silent) {
    showTip(`REJEIÇÃO: almas de ${FACTIONS[prevF].nome} e ${FACTIONS[p.faction].nome} brigam. O corpo apodrece 2x mais rápido.`, 5);
    SFX.alarm();
  }
  g.rejected = rej;
}

function spawnEnemy(kind, side) {
  const g = game, r = g.region;
  const x = side > 0 ? g.camX + W + rand(30, 120) : g.camX - rand(30, 120);
  const y = rand(r.band[0], r.band[1]);
  const o = { tierMul: g.tierMul, dmgMul: g.dmgMul, facing: -side, state: 'enter' };
  let e;
  if (kind === 'boss') e = new Fighter(r.boss, x, y, { ...o, boss: true });
  else if (kind === 'minion') e = new Fighter(null, x, y, { ...o, minion: r.minion });
  else {
    let f = pick(r.pool);
    if (g.tutorial && g.zoneIdx === 0) f = 'sucata';
    e = new Fighter(pick(heroesOf(f).filter(h => h.id !== r.boss)).id, x, y, o);
  }
  e.enterTo = clamp(x - side * rand(140, 300), g.camX + 60, g.camX + W - 60);
  e.prefSide = side;
  if (e.boss) { showBanner(`CHEFE: ${e.hero.nome}`, 2.2); e.enterTo = g.camX + W * 0.7; }
  g.enemies.push(e);
}
function spawnWave(zone) {
  const wave = zone.waves.shift(); if (!wave) return;
  zone.queue = wave.map((k, i) => ({ k, t: i * 0.38, side: (i % 2 === 0) ? 1 : -1 }));
}
function disguised(e) {
  return !game.spirit && !e.boss && !e.minion && !e.provoked && e.faction === game.player.faction;
}

// ---------------------------------------------------------------- dano
function playerDmg(base) { return base * (hasMark('sucata') ? 1.2 : 1) * (hasRes('selva') ? 1.3 : 1); }
function damage(target, amount, from, { kb = 60, knockdown = false, stun = 0.28, heavy = false } = {}) {
  if (!target.alive || target.invul > 0) return false;
  const g = game;
  if (target.isPlayer) {
    const dodge = (hasMark('oriente') ? 0.2 : 0) + (hasRes('zen') ? 0.25 : 0);
    if (Math.random() < dodge) { popup(target.x, target.y - 110, 'ESQUIVA', '#c77dff'); target.invul = 0.3; SFX.dodge(); return false; }
  }
  amount = Math.round(amount);
  target.hp -= amount; target.flash = 1; target.frozen = 0;
  const dir = from ? Math.sign(target.x - from.x) || 1 : 1;
  target.vx = dir * kb * (target.boss ? 0.4 : 1);
  target.facing = -dir;
  g.hitstop = heavy ? 0.09 : 0.05; g.shake = Math.max(g.shake, heavy ? 7 : 3);
  const sc = target.scale / BASE_SCALE;
  fx('impacto', target.x - dir * 10, target.y, 70 * sc, heavy ? 0.55 : 0.4);
  burst(target.x, target.y, 60 * sc, '#fff6c0', heavy ? 10 : 5, 220, 3, 0.3);
  popup(target.x + rand(-10, 10), target.y - 120 * sc, String(amount), target.isPlayer ? '#ff6b6b' : '#ffe76b', heavy ? 20 : 16);
  heavy ? SFX.heavy() : SFX.hit();
  if (target.isPlayer) {
    g.fury = Math.min(100, g.fury + 5); target.invul = 0.45; SFX.hurt();
    if (hasRes('bushido') && from && from.alive && !from.isGhost) g.queued.push({ t: 0.12, fn: () => {
      if (!from.alive || g.spirit) return;
      const p = g.player;
      popup(p.x, p.y - 140, 'CONTRA-ATAQUE', '#c77dff', 14);
      p.facing = Math.sign(from.x - p.x) || 1; p.state = 'attack'; p.t = 0.05; p.hitDone = true;
      damage(from, playerDmg(p.cls.dano * 1.3), p, { kb: 200, heavy: true });
    } });
  } else {
    if (!target.provoked) provoke(target);
    if (from && from.isPlayer) {
      g.fury = Math.min(100, g.fury + (hasRes('selva') ? 20 : 10));
      const heal = (hasMark('monstros') ? 1 : 0) + (hasRes('mutacao') ? 2 : 0);
      if (heal && !g.spirit) g.player.hp = Math.min(g.player.maxHp, g.player.hp + heal);
    }
  }
  if (target.hp <= 0) { knockOut(target, dir, from); return true; }
  if (knockdown && !target.boss) { target.state = 'down'; target.t = 0; target.vz = 220; target.z = Math.max(target.z, 1); }
  else if (!(target.boss && Math.random() < 0.6)) { target.state = 'hurt'; target.t = 0; target.stun = stun; }
  return true;
}
function provoke(e) {
  e.provoked = true;
  for (const o of game.enemies) if (o !== e && o.alive && o.faction && o.faction === e.faction && Math.abs(o.x - e.x) < 320) o.provoked = true;
}
function knockOut(f, dir, from) {
  const g = game;
  f.hp = 0; f.vz = 200; f.z = Math.max(1, f.z); f.vx = dir * 140; f.t = 0;
  if (f.isPlayer) { f.state = 'dead'; loseBody(false); return; }
  f.state = 'ko'; f.koTime = f.minion ? 0.8 : (f.boss ? 16 : 8);
  SFX.ko();
  if (from && from.isPlayer && hasRes('maldicao')) g.queued.push({ t: 0.25, fn: () => curse(f.x, f.y) });
  if (f.boss) {
    g.bossDown = true; g.endT = 20;
    g.portal = { x: clamp(g.camX + W * 0.5, g.camX + 120, g.camX + W - 120), y: (g.region.band[0] + g.region.band[1]) / 2, t: 0 };
    showBanner('CHEFE DERROTADO!', 2.5);
    showTip('O portal se abriu. Possua o chefe se quiser (vai para a coleção) e entre no portal.', 6, true);
  }
  const dropChance = (f.minion ? 0.5 : 0.25) + (hasRes('caca') ? 0.2 : 0);
  if (Math.random() < dropChance) dropItem(f.x, f.y, f.minion && Math.random() < 0.6 ? 'moeda' : 'comida');
}
function curse(x, y) {
  const g = game;
  ring(x, y, '#8dff6a', 140, 0.5); burst(x, y, 40, '#8dff6a', 18, 200, 4, 0.6); SFX.special();
  for (const e of g.enemies) if (e.alive && Math.hypot(e.x - x, (e.y - y) * 1.8) < 140) damage(e, 14, { x, isPlayer: true }, { kb: 180, heavy: true });
}
function dropItem(x, y, kind) {
  const sprite = kind === 'moeda' ? 'moeda' : kind === 'pocao' ? 'pocao_vermelha' : game.region.food;
  game.pickups.push({ x, y: clamp(y, game.region.band[0], game.region.band[1]), t: 0, kind, sprite, vz: 160, z: 10 });
}
function loseBody(decayed) {
  const g = game, p = g.player;
  g.corpses.push({ heroId: p.heroId, x: p.x, y: p.y, facing: p.facing, t: 0, scale: p.scale });
  g.lastBody = p.heroId;
  g.spirit = { x: p.x, y: p.y, z: 40, t: 8, max: 8, invul: 0.6 };
  showBanner(decayed ? 'SEU CORPO APODRECEU' : 'CORPO DESTRUÍDO', 1.8);
  showTip('Você é só espírito! Encoste num corpo caído e POSSUA antes que o tempo acabe.', 5, true);
  SFX.spirit();
}

function possessTarget() {
  const src = game.spirit || game.player;
  let best = null, bd = 80;
  for (const e of game.enemies) {
    if (e.state !== 'ko' || e.minion || e.koTime < 0.3) continue;
    const d = Math.hypot(e.x - src.x, (e.y - src.y) * 1.6);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function possess(e) {
  const g = game, p = g.player;
  const leaving = g.spirit ? g.lastBody : p.heroId;
  if (!g.spirit) {
    const old = new Fighter(p.heroId, p.x, p.y, { tierMul: 1 });
    old.state = 'ko'; old.koTime = 7; old.provoked = true; old.facing = p.facing;
    g.enemies.push(old);
  }
  // a alma do corpo que você deixou entra na corrente
  if (leaving) { g.chain.unshift(leaving); g.chain = g.chain.slice(0, CHAIN_MAX); }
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
  refreshSouls(false);
  if (g.tutorial && g.possessed === 2) showTip('A alma do corpo anterior fica com você (CORRENTE no topo). Aperte ECO para invocá-la!', 6);
}

// ---------------------------------------------------------------- especiais e eco
function useSpecial(f, isEnemy) {
  const g = game;
  const dmg = isEnemy ? f.cls.dano * f.dmgMul : playerDmg(f.cls.dano);
  const foes = isEnemy ? [g.player] : g.enemies.filter(e => e.alive && !disguised(e));
  const col = FACTIONS[f.faction].cor;
  const hitIn = (r, fn) => { for (const t of foes) if (Math.hypot(t.x - f.x, (t.y - f.y) * 1.8) < r) fn(t); };
  SFX.special(); g.shake = 6;
  f.state = 'cast'; f.t = 0;
  switch (f.faction) {
    case 'sucata': f.state = 'dash'; f.hitSet = new Set(); f.invul = Math.max(f.invul, 0.3); fx('poeira', f.x, f.y, 10, 0.5); break;
    case 'oriente': g.projectiles.push({ x: f.x + f.facing * 30, y: f.y, z: 55, vx: f.facing * 520, life: 0.8, dmg: dmg * 1.6, owner: f, enemy: isEnemy, col, hit: new Set() }); break;
    case 'scifi': ring(f.x, f.y, col, 150, 0.45); hitIn(150, t => damage(t, dmg * 1.3, f, { kb: 260, knockdown: true, heavy: true })); break;
    case 'feras':
      ring(f.x, f.y, col, 190, 0.5);
      hitIn(190, t => { damage(t, dmg * 0.6, f, { kb: 120, stun: 1.8 }); if (t.alive && t.state === 'hurt') popup(t.x, t.y - 130, 'ATORDOADO', '#ffd25d', 13); });
      break;
    case 'monstros': {
      ring(f.x, f.y, col, 160, 0.5);
      let total = 0;
      hitIn(160, t => { const before = t.hp; damage(t, dmg, f, { kb: 40 }); total += Math.max(0, before - Math.max(0, t.hp)); burst(t.x, t.y, 50, col, 8, 120, 3, 0.5); });
      const heal = Math.round(total * 0.6);
      if (heal > 0) { f.hp = Math.min(f.maxHp, f.hp + heal); popup(f.x, f.y - 140, '+' + heal, '#8dff6a', 17); fx('cura', f.x, f.y, 60, 0.5); }
      break;
    }
  }
}
function useEco() {
  const g = game, p = g.player, id = g.chain[0];
  if (!id) { popup(p.x, p.y - 130, 'nenhuma alma na corrente', '#bbb', 12); return; }
  if (g.ecoCd > 0) { popup(p.x, p.y - 130, `Eco em ${g.ecoCd.toFixed(1)}s`, '#bbb', 12); return; }
  const h = heroById(id);
  g.ecoCd = ECO_CD;
  g.ghosts.push({ heroId: id, f: h.f, x: p.x - p.facing * 16, y: p.y, facing: p.facing, t: 0, hit: new Set(), isPlayer: true, isGhost: true,
    dmg: playerDmg(CLASSES[h.c].dano * 1.6) });
  SFX.eco();
  popup(p.x, p.y - 150, `ECO: ${h.nome}`, '#cfc4ff', 15);
}
function updateGhosts(dt) {
  const g = game;
  for (const gh of g.ghosts) {
    gh.t += dt;
    if (gh.t < 0.45) gh.x += gh.facing * 330 * dt;
    if (Math.random() < 0.8) particles.push({ x: gh.x + rand(-14, 14), y: gh.y, z: rand(20, 100), vx: -gh.facing * 40, vy: 0, vz: 10, g: 0, life: 0.4, max: 0.4, col: '#b9a7ff', size: 3 });
    if (gh.t > 0.06 && gh.t < 0.45) {
      for (const e of g.enemies) {
        if (!e.alive || gh.hit.has(e)) continue;
        const dx = (e.x - gh.x) * gh.facing;
        if (dx > -20 && dx < 85 && Math.abs(e.y - gh.y) < 30) {
          gh.hit.add(e);
          const ok = damage(e, gh.dmg, gh, { kb: gh.f === 'sucata' ? 340 : 200, heavy: true, knockdown: gh.f === 'scifi' || gh.f === 'sucata' });
          if (ok && e.alive && (gh.f === 'oriente' || gh.f === 'feras')) { e.state = 'hurt'; e.stun = 1.3; popup(e.x, e.y - 130, 'ATORDOADO', '#ffd25d', 13); }
          if (ok && gh.f === 'monstros' && !g.spirit) { const hl = Math.round(gh.dmg * 0.5); g.player.hp = Math.min(g.player.maxHp, g.player.hp + hl); fx('cura', g.player.x, g.player.y, 60, 0.4); }
        }
      }
      hitProps(gh, 85);
    }
  }
  g.ghosts = g.ghosts.filter(gh => gh.t < 0.6);
}

// ---------------------------------------------------------------- update da partida
function updateStage(dt) {
  const g = game;
  g.t += dt;
  if (g.tipT > 0) g.tipT -= dt;
  if (g.tipT <= 0 && g.tipQ.length) { const n = g.tipQ.shift(); g.tip = n.s; g.tipT = n.t; }
  if (g.bannerT > 0) g.bannerT -= dt;
  updateAmbient(dt, g.region.fx);
  if (g.hitstop > 0) { g.hitstop -= dt; updateParticles(dt * 0.3); return; }
  g.shake = Math.max(0, g.shake - dt * 30);
  if (pressed.pause) { scene = 'pause'; return; }

  for (const q of g.queued) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; q.fn(); } }
  g.queued = g.queued.filter(q => !q.done);
  g.ecoCd = Math.max(0, g.ecoCd - dt * (hasRes('exorcismo') ? 2 : 1));

  if (g.spirit) updateSpirit(dt); else updatePlayer(dt);
  if (g.over && scene !== 'stage') return;

  // arenas
  const zone = g.zones[g.zoneIdx];
  const p = g.spirit || g.player;
  if (zone && !zone.started && g.camX >= zone.x - 4) { zone.started = true; g.locked = true; g.camX = zone.x; spawnWave(zone); }
  if (zone && zone.started && !zone.cleared) {
    for (const q of zone.queue) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; spawnEnemy(q.k, q.side); } }
    zone.queue = zone.queue.filter(q => !q.done);
    const hostile = g.enemies.filter(e => e.alive && !disguised(e) && e.state !== 'leave');
    if (zone.queue.length === 0 && hostile.length === 0) {
      if (zone.waves.length) spawnWave(zone);
      else if (g.zoneIdx < 2) {
        zone.cleared = true; g.locked = false; g.zoneIdx++;
        for (const e of g.enemies) if (e.alive) { e.state = 'leave'; e.t = 0; }
        showBanner('SIGA ➜', 1.6);
        if (g.tutorial && g.zoneIdx === 1) showTip('Seu corpo apodrece com o tempo. Troque de corpo antes que ele caia!', 5);
      }
    }
  }

  // câmera
  const target = clamp(p.x - W * 0.42, 0, g.length - W);
  if (g.locked) g.camX = lerp(g.camX, clamp(target, zone.x, zone.x + ZW - W), 0.15);
  else { const maxCam = zone ? zone.x : g.length - W; g.camX = Math.min(maxCam, Math.max(g.camX, lerp(g.camX, target, 0.12))); }

  // inimigos: afastamento entre eles
  const act = g.enemies.filter(e => e.alive && e.state !== 'enter' && e.state !== 'leave');
  for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
    const a = act[i], b = act[j], dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) < 46 && Math.abs(dy) < 16) {
      const push = (46 - Math.abs(dx)) * 2.5 * dt * (dx >= 0 ? 1 : -1); a.x -= push; b.x += push;
      const py = (16 - Math.abs(dy)) * 2 * dt * (dy >= 0 ? 1 : -1); a.y -= py; b.y += py;
    }
  }
  let attackers = g.enemies.filter(e => e.state === 'windup' || e.state === 'attack').length;
  for (const e of g.enemies) if (updateEnemy(e, dt, attackers)) attackers++;
  g.enemies = g.enemies.filter(e => {
    if (e.state === 'ko' && e.koTime <= 0) { if (e.minion) fx('poeira', e.x, e.y, 20, 0.55); return false; }
    return !(e.state === 'leave' && (e.x < g.camX - 150 || e.x > g.camX + W + 150));
  });

  updateGhosts(dt);

  // projéteis
  for (const pr of g.projectiles) {
    pr.x += pr.vx * dt; pr.life -= dt;
    if (Math.random() < 0.7) particles.push({ x: pr.x, y: pr.y, z: pr.z + rand(-8, 8), vx: -pr.vx * 0.1, vy: 0, vz: 0, g: 0, life: 0.3, max: 0.3, col: pr.col, size: 4 });
    const targets = pr.enemy ? (g.spirit ? [] : [g.player]) : g.enemies.filter(e => e.alive && !disguised(e));
    for (const t of targets) {
      if (pr.hit.has(t)) continue;
      if (Math.abs(t.x - pr.x) < 34 && Math.abs(t.y - pr.y) < 26) { pr.hit.add(t); damage(t, pr.dmg, pr.owner, { kb: 180, heavy: true }); }
    }
    if (pr.enemy && g.spirit && Math.abs(g.spirit.x - pr.x) < 30 && Math.abs(g.spirit.y - pr.y) < 26) hitSpirit();
  }
  g.projectiles = g.projectiles.filter(q => q.life > 0);

  // itens
  for (const it of g.pickups) {
    it.t += dt;
    if (it.z > 0 || it.vz > 0) { it.vz -= 600 * dt; it.z += it.vz * dt; if (it.z < 0) { it.z = 0; it.vz = 0; } }
    if (!g.spirit && it.t > 0.4 && Math.abs(it.x - g.player.x) < 30 && Math.abs(it.y - g.player.y) < 22) collect(it);
  }
  g.pickups = g.pickups.filter(it => it.t < 14);

  for (const pr of g.props) if (pr.hp <= 0) { pr.t += dt; if (pr.t > 0.25) pr.frame = 3; }
  updateGuard(dt);

  if (g.portal) {
    g.portal.t += dt;
    if (g.portal.t > 1 && Math.abs(p.x - g.portal.x) < 40 && Math.abs(p.y - g.portal.y) < 30) finishStage(true);
  }

  for (const c of g.corpses) c.t += dt;
  g.corpses = g.corpses.filter(c => c.t < 2);

  const tgt = possessTarget();
  g.canPossess = !!tgt; g.possessTarget = tgt;
  updateParticles(dt);

  if (g.bossDown && !g.over) { g.endT -= dt; if (g.endT <= 0) finishStage(true); }
}

function collect(it) {
  const g = game, p = g.player;
  it.t = 99;
  if (it.kind === 'moeda') { g.coins++; popup(p.x, p.y - 140, '+1 moeda', '#ffd25d', 13); SFX.coin(); return; }
  const h = Math.round(p.maxHp * (it.kind === 'pocao' ? 0.4 : 0.18));
  p.hp = Math.min(p.maxHp, p.hp + h); popup(p.x, p.y - 140, '+' + h, '#8dff6a'); fx('cura', p.x, p.y, 60, 0.45); SFX.heal();
}

function updateGuard(dt) {
  const g = game, gd = g.guard, r = g.region;
  const src = g.spirit || g.player;
  gd.near = Math.abs(src.x - gd.x) < 170;
  if (gd.opened) gd.chestT += dt;
  if (gd.near && !gd.greeted) {
    gd.greeted = true;
    showTip(`${r.npc.nome}: este guardião reage às almas que você carrega (corpo atual e corrente).`, 4);
  }
  if (g.spirit || gd.opened) return;
  const p = g.player;
  const nearChest = Math.abs(p.x - gd.chestX) < 60 && Math.abs(p.y - gd.y) < 40;
  if (nearChest && (pressed.attack || pressed.possess)) {
    if (needMet(r.npc.need, souls())) {
      gd.opened = true; gd.chestT = 0;
      SFX.chest(); g.queued.push({ t: 0.3, fn: () => SFX.quest() });
      p.hp = p.maxHp; g.fury = 100; g.coins += 5;
      fx('cura', p.x, p.y, 60, 0.55);
      popup(gd.chestX, gd.y - 110, 'VIDA CHEIA + FÚRIA + 5 MOEDAS', '#ffd25d', 14);
      dropItem(gd.chestX + 30, gd.y + 20, 'pocao');
    } else {
      SFX.locked(); popup(gd.chestX, gd.y - 100, `Trancado: precisa de ${needText(r.npc.need)}`, '#ff9b9b', 13);
    }
  }
}

function updatePlayer(dt) {
  const g = game, p = g.player;
  p.t += dt; p.anim += dt;
  p.cool -= dt; p.invul -= dt; p.flash = Math.max(0, p.flash - dt * 6); p.comboT -= dt;
  p.ghostHp = lerp(p.ghostHp, p.hp, dt * 3);
  if (p.state === 'dead') return;

  // apodrecimento
  let decay = hasRes('oficina') ? 0 : 1.6 * (hasMark('scifi') ? 0.65 : 1) * (g.rejected ? 2 : 1);
  if (!g.locked && g.t < 3) decay = 0;
  p.hp -= decay * dt;
  if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; loseBody(true); return; }

  const ax = inputAxis();
  const spd = p.cls.vel * (hasMark('feras') ? 1.15 : 1) * (hasRes('caca') ? 1.2 : 1);
  const band = g.region.band;

  if (p.z > 0 || p.vz > 0) {
    p.vz -= 1150 * dt; p.z += p.vz * dt;
    if (p.z <= 0) { p.z = 0; p.vz = 0; p.land = 0.12; SFX.land(); fx('poeira', p.x, p.y, 8, 0.35); if (p.state === 'jump' || p.state === 'airatk') p.state = 'idle'; }
  }
  if (p.land > 0) p.land -= dt;

  const specCost = hasRes('sobrecarga') ? 30 : 50;
  const nearChest = !g.guard.opened && Math.abs(p.x - g.guard.chestX) < 60 && Math.abs(p.y - g.guard.y) < 40;
  switch (p.state) {
    case 'idle': case 'run': case 'jump': {
      const air = p.z > 0;
      p.x += ax.x * spd * dt; p.y += ax.y * spd * 0.55 * dt;
      if (Math.abs(ax.x) > 0.1) p.facing = Math.sign(ax.x);
      if (!air) p.state = (Math.abs(ax.x) + Math.abs(ax.y) > 0.1) ? 'run' : 'idle';
      if (pressed.jump && !air) { p.vz = 390; p.z = 1; p.state = 'jump'; SFX.jump(); }
      if (pressed.attack && p.cool <= 0 && !nearChest) {
        if (air) { p.state = 'airatk'; p.t = 0; p.hitDone = false; SFX.swing(); }
        else {
          p.combo = p.comboT > 0 ? (p.combo % 3) + 1 : 1; p.comboT = 0.55;
          p.state = 'attack'; p.t = 0; p.hitDone = false; p.cool = p.cls.cad; SFX.swing();
          p.vx = p.facing * (p.combo === 3 ? 160 : 70);
        }
      }
      if (pressed.special && !air) {
        if (g.fury >= specCost) { g.fury -= specCost; useSpecial(p, false); }
        else popup(p.x, p.y - 130, `fúria insuficiente (${specCost})`, '#bbb', 12);
      }
      if (pressed.eco) useEco();
      break;
    }
    case 'attack': {
      if (!p.hitDone && p.t >= 0.06) {
        p.hitDone = true;
        const third = p.combo === 3;
        meleeHit(p, g.enemies.filter(e => e.alive), { reach: 80, dmg: playerDmg(p.cls.dano * (third ? 1.6 : 1)), kb: third ? 240 : 70, knockdown: third, heavy: third });
        hitProps(p, 80);
      }
      if (p.t > 0.24) p.state = 'idle';
      break;
    }
    case 'airatk': {
      if (!p.hitDone && meleeHit(p, g.enemies.filter(e => e.alive), { reach: 80, dmg: playerDmg(p.cls.dano * 1.3), kb: 160, knockdown: true, heavy: true, zRange: 90 })) p.hitDone = true;
      p.x += p.facing * spd * 0.6 * dt; p.y += ax.y * spd * 0.4 * dt;
      break;
    }
    case 'dash': {
      p.x += p.facing * 720 * dt;
      for (const e of g.enemies) {
        if (!e.alive || p.hitSet.has(e)) continue;
        if (Math.abs(e.x - p.x) < 50 && Math.abs(e.y - p.y) < 28) { p.hitSet.add(e); damage(e, playerDmg(p.cls.dano * 2), p, { kb: 260, knockdown: true, heavy: true }); }
      }
      hitProps(p, 50);
      burst(p.x - p.facing * 20, p.y, 30, '#f0a93b', 2, 60, 3, 0.3);
      if (p.t > 0.28) p.state = 'idle';
      break;
    }
    case 'cast': if (p.t > 0.3) p.state = 'idle'; break;
    case 'hurt': p.stun -= dt; if (p.stun <= 0) p.state = 'idle'; break;
    case 'down': if (p.z <= 0 && p.t > 0.7) p.state = 'idle'; break;
  }
  p.x += p.vx * dt; p.vx *= Math.pow(0.0008, dt);
  p.y = clamp(p.y, band[0], band[1]);
  const lo = g.camX + 30, hi = g.locked ? g.camX + W - 30 : Math.min(g.length - 30, g.camX + W - 30);
  p.x = clamp(p.x, lo, hi);

  if (pressed.possess) {
    const t = possessTarget();
    if (t) possess(t);
    else if (!nearChest) popup(p.x, p.y - 130, 'nenhum corpo caído por perto', '#bbb', 12);
  }
}

function hitProps(a, reach) {
  for (const pr of game.props) {
    if (pr.hp <= 0) continue;
    const dx = (pr.x - a.x) * a.facing;
    if (dx > -20 && dx < reach && Math.abs(pr.y - a.y) < 30) {
      pr.hp--; SFX.brk(); fx('poeira', pr.x, pr.y, 20, 0.4);
      if (pr.hp === 1) pr.frame = 1;
      else {
        pr.frame = 2; pr.t = 0;
        const roll = Math.random();
        dropItem(pr.x, pr.y + 6, roll < 0.45 ? 'moeda' : roll < 0.85 ? 'comida' : 'pocao');
      }
    }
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
  if (pressed.possess || pressed.attack) { const t = possessTarget(); if (t) { possess(t); return; } }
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
      if (damage(t, dmg, a, { kb, knockdown, heavy })) {
        any = true;
        if (a.isPlayer && hasRes('zero') && t.alive) { t.frozen = 1.3; t.state = 'idle'; fx('gelo', t.x, t.y, 60, 0.5); SFX.ice(); }
      }
    }
  }
  return any;
}

function updateEnemy(e, dt, attackers) {
  const g = game, band = g.region.band;
  e.t += dt; e.anim += dt; e.flash = Math.max(0, e.flash - dt * 6); e.invul -= dt;
  let startedAttack = false;
  if (e.z > 0 || e.vz > 0) { e.vz -= 1150 * dt; e.z += e.vz * dt; if (e.z <= 0) { e.z = 0; e.vz = 0; } }
  e.x += e.vx * dt; e.vx *= Math.pow(0.003, dt);
  if (e.frozen > 0 && e.alive) { e.frozen -= dt; return false; }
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
        if (e.specialCd <= 0 && Math.abs(tgt.x - e.x) < 260 && !g.spirit) { e.specialCd = rand(5, 7); e.facing = Math.sign(tgt.x - e.x) || 1; useSpecial(e, true); break; }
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
        if (e.cool <= 0 && attackers < maxAtk) { e.state = 'windup'; e.t = 0; startedAttack = true; }
      } else {
        const hang = attackers >= maxAtk ? 120 : 0;
        const hx = tgt.x + side * (62 + hang);
        const mx = clamp(hx - e.x, -1, 1), my = clamp(dy / 20, -1, 1);
        if (Math.abs(hx - e.x) > 8 || Math.abs(dy) > 6) { e.x += mx * e.cls.vel * 0.8 * dt; e.y += my * e.cls.vel * 0.45 * dt; e.state = 'run'; }
        else e.state = 'idle';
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
      if (e.t > 0.3) { e.state = 'recover'; e.t = 0; }
      break;
    case 'hurt': e.stun -= dt; if (e.stun <= 0) { e.state = 'idle'; e.cool = Math.max(e.cool, 0.25); } break;
    case 'down': if (e.z <= 0 && e.t > 0.9) { e.state = 'idle'; e.cool = 0.4; } break;
    case 'ko': e.koTime -= dt; break;
    case 'leave': { const dir = e.x < g.camX + W / 2 ? -1 : 1; e.facing = dir; e.x += dir * e.cls.vel * dt; break; }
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
  const r = g.region, newly = [];
  if (win && !save.cleared.includes(r.i)) {
    const before = REGIONS.filter(isUnlocked).map(o => o.i);
    save.cleared.push(r.i);
    REGIONS.forEach(o => { if (isUnlocked(o) && !before.includes(o.i)) newly.push(o.nome); });
  }
  save.coins += g.coins;
  persist();
  win ? SFX.win() : SFX.lose();
  if (win) burst(g.player.x, g.player.y, 50, '#9c8cff', 40, 300, 4, 1);
  resultData = { win, reason, region: r, possessed: g.possessed, marks: g.marks.slice(), res: g.res.slice(), chain: g.chain.slice(),
    time: g.t, newly, coins: g.coins, chest: g.guard.opened };
  setMusic('08_mapa');
  setTimeout(() => { scene = 'result'; sceneT = 0; }, win ? 500 : 900);
}

// ---------------------------------------------------------------- desenho da partida
function drawStage() {
  const g = game, r = g.region;
  const shx = g.shake > 0 ? rand(-g.shake, g.shake) : 0, shy = g.shake > 0 ? rand(-g.shake, g.shake) * 0.6 : 0;
  ctx.save(); ctx.translate(Math.round(shx), Math.round(shy));
  const img = IMG.stage[r.i], flip = IMG.stageFlip[r.i], tw = img.width;
  const cam = Math.floor(g.camX), k0 = Math.floor(cam / tw);
  for (let k = k0; k <= k0 + 1; k++) ctx.drawImage(k % 2 === 0 ? img : flip, k * tw - cam, 0);

  const vis = x => x - g.camX > -160 && x - g.camX < W + 160;
  const D = [];
  for (const d of g.decor) if (vis(d.x)) D.push({ y: d.y, d: () => drawAtlas('decoracao', d.name, d.x - g.camX, d.y, 0.5) });
  for (const pr of g.props) if (vis(pr.x)) D.push({ y: pr.y, d: () => drawAtlas('objetos', pr.type + pr.frame, pr.x - g.camX, pr.y, 0.36, { alpha: pr.frame === 3 ? Math.max(0, 1 - pr.t / 3) : 1 }) });
  for (const it of g.pickups) D.push({ y: it.y, d: () => drawPickup(it) });
  if (vis(g.guard.x)) D.push({ y: g.guard.y, d: drawGuard });
  for (const c of g.corpses) D.push({ y: c.y, d: () => drawHero(c.heroId, 0, c.x - g.camX + c.facing * 86 * c.scale, c.y - 34 * c.scale, c.scale, c.facing, { rot: -Math.PI / 2 * c.facing, alpha: 1 - c.t / 2, tint: '#2a1838', tintA: 0.7 }) });
  for (const e of g.enemies) D.push({ y: e.y, d: () => drawFighter(e) });
  if (!g.spirit && g.player.state !== 'dead') D.push({ y: g.player.y, d: () => drawFighter(g.player) });
  for (const gh of g.ghosts) D.push({ y: gh.y + 1, d: () => drawGhost(gh) });
  for (const pr of g.projectiles) D.push({ y: pr.y, d: () => drawProjectile(pr) });
  if (g.portal) D.push({ y: g.portal.y - 10, d: drawPortal });
  D.sort((a, b) => a.y - b.y);
  for (const e of g.enemies) shadow(e);
  if (!g.spirit && g.player.state !== 'dead') shadow(g.player);
  for (const d of D) d.d();
  if (g.spirit) drawSpirit();

  for (const f of fxs) drawSprite(IMG.fx[f.name], 'f' + f.name, Math.min(3, Math.floor(f.t * 12)), f.x - g.camX, f.y - f.z, f.scale, 1, {}, 192, 96, 96);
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
    ctx.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); text(p.str, p.x - g.camX, p.y, { size: p.size, color: p.col, align: 'center' }); ctx.globalAlpha = 1;
  }
  if (g.guard.near && !g.spirit && g.bannerT <= 0) drawGuardBubble();
  ctx.restore();
  drawStageHUD();
}
function shadow(f) {
  if (f.state === 'ko' && f.koTime <= 0) return;
  const s = f.scale / BASE_SCALE, shrink = 1 - clamp(f.z / 200, 0, 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(f.x - game.camX, f.y, 34 * s * shrink, 8 * s * shrink, 0, 0, Math.PI * 2); ctx.fill();
}
function drawFighter(f) {
  const g = game, sx = f.x - g.camX, sy = f.y - f.z;
  if (sx < -150 || sx > W + 150) return;
  const sc = f.scale;
  let rot = 0, alpha = 1, qx = 1, qy = 1, ox = 0, oy = 0;
  if (f.state === 'idle') qy = 1 + Math.sin(f.anim * 4) * 0.015;
  if (f.minion && (f.state === 'run' || f.state === 'enter' || f.state === 'leave')) { oy = -Math.abs(Math.sin(f.anim * 12)) * 5; rot = f.facing * 0.06; }
  if (f.state === 'jump' && f.vz > 0) { qx = 0.94; qy = 1.07; }
  if (f.land > 0) { qx = 1.08; qy = 0.93; }
  if (f.state === 'attack') ox = f.facing * Math.sin(Math.min(1, f.t / 0.22) * Math.PI) * 6;
  if (f.state === 'hurt') { rot = -f.facing * 0.12; ox = -f.facing * 3; }
  if (f.state === 'down') rot = -f.facing * (f.z > 0 ? 0.9 : 1.45);
  if (f.state === 'ko') {
    rot = -f.facing * Math.PI / 2; ox += f.facing * 86 * sc; oy = -34 * sc;
    if (f.minion) alpha = clamp(f.koTime / 0.8, 0, 1);
    else if (f.koTime < 2.5) alpha = (Math.floor(f.koTime * 8) % 2) ? 0.35 : 0.9;
  }
  if (f.isPlayer && f.invul > 0 && f.state !== 'dash' && Math.floor(f.invul * 20) % 2 === 0) alpha = 0.55;
  let tint = null, tintA = 0;
  if (f.isPlayer) {
    const pct = f.hp / f.maxHp;
    if (pct < 0.45) { tint = '#4b2a5c'; tintA = (0.45 - pct) * 1.3; }
    if (pct < 0.3 && Math.random() < 0.15) particles.push({ x: f.x + rand(-14, 14), y: f.y, z: rand(30, 90), vx: 0, vy: 0, vz: -20, g: 120, life: 0.6, max: 0.6, col: '#7a4a8c', size: 3 });
    if (g.rejected && Math.random() < 0.2) particles.push({ x: f.x + rand(-16, 16), y: f.y, z: rand(20, 100), vx: 0, vy: 0, vz: 30, g: 0, life: 0.5, max: 0.5, col: '#ff4d4d', size: 2 });
  }
  if (f.state === 'windup') { tint = '#ff3b3b'; tintA = 0.18 + 0.14 * Math.sin(f.t * 40); }
  if (f.frozen > 0) { tint = '#bff0ff'; tintA = 0.6; }
  const neutral = !f.isPlayer && f.alive && disguised(f);
  if (f.state === 'ko' && g.possessTarget === f) {
    const pulse = 0.5 + 0.5 * Math.sin(g.t * 8);
    ctx.fillStyle = `rgba(179,107,255,${0.25 + pulse * 0.25})`;
    ctx.beginPath(); ctx.ellipse(sx, f.y - 8, 70 * sc / BASE_SCALE, 22 * sc / BASE_SCALE, 0, 0, Math.PI * 2); ctx.fill();
  }
  const [img, key, fr] = pose(f);
  drawSprite(img, key, fr, sx + ox, sy + oy, sc, f.facing, { rot, alpha, flash: f.flash, tint, tintA, qx, qy });
  if (f.state === 'ko' && g.possessTarget === f) {
    const by = f.y - 70 - Math.sin(g.t * 5) * 4;
    roundRect(sx - 44, by - 14, 88, 22, 8, 'rgba(60,20,100,0.9)', '#b36bff');
    text(usingTouch ? 'POSSUIR' : 'POSSUIR [E]', sx, by + 1, { size: 11, align: 'center', base: 'middle' });
  }
  if (!f.isPlayer && f.alive && !f.boss) {
    const w = 46, y = sy - 118 * sc / BASE_SCALE;
    if (f.hp < f.maxHp) bar(sx - w / 2, y, w, 4, f.hp / f.maxHp, f.minion ? '#bbbbbb' : '#ff5d5d');
    if (neutral) text('●', sx, y - 6, { size: 12, color: FACTIONS[f.faction].cor, align: 'center' });
  }
}
function drawGhost(gh) {
  const fr = gh.t < 0.08 ? 1 : gh.t < 0.45 ? 2 : 3;
  const a = gh.t > 0.45 ? Math.max(0, 1 - (gh.t - 0.45) / 0.15) : 0.85;
  drawSprite(IMG.atk[gh.heroId], 'a' + gh.heroId, fr, gh.x - game.camX, gh.y, BASE_SCALE, gh.facing, { alpha: a, tint: '#b9a7ff', tintA: 0.62 });
}
function drawGuard() {
  const g = game, gd = g.guard, r = g.region;
  const met = !g.spirit && needMet(r.npc.need, souls());
  drawAtlas('npcs', r.npc.s, gd.x - g.camX, gd.y, 0.5);
  const fr = gd.opened ? Math.min(3, Math.floor(gd.chestT * 6)) : 0;
  drawAtlas('objetos', 'bau' + fr, gd.chestX - g.camX, gd.y + 4, 0.34);
  if (!gd.opened) drawAtlas('interface', met ? 'ok' : 'bloqueado', gd.chestX - g.camX, gd.y - 62 - Math.sin(g.t * 4) * 3, 0.16);
}
function drawGuardBubble() {
  const g = game, gd = g.guard, r = g.region;
  const met = needMet(r.npc.need, souls());
  const lines = (gd.opened ? 'Boa sorte no torneio,|portador de almas.' : (met ? r.npc.ok : r.npc.no)).split('|');
  ctx.font = '700 12px system-ui, sans-serif';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 24, h = 22 + lines.length * 16;
  const x = clamp(gd.x - g.camX - w / 2, 8, W - w - 8), y = gd.y - 150 - h;
  roundRect(x, y, w, h, 10, 'rgba(250,246,255,0.95)', met || gd.opened ? '#5dff8a' : '#ff8a8a');
  text(r.npc.nome, x + 12, y + 16, { size: 11, color: '#6a3bd1', shadow: false });
  lines.forEach((l, i) => text(l, x + 12, y + 32 + i * 16, { size: 12, color: '#1a1030', shadow: false, weight: 700 }));
  if (met && !gd.opened) text(usingTouch ? 'SOCO no baú para abrir' : 'J no baú para abrir', gd.chestX - g.camX, gd.y + 22, { size: 11, align: 'center', color: '#b8ff6b' });
}
function drawPortal() {
  const g = game, pt = g.portal;
  const fr = pt.t < 0.6 ? Math.floor(pt.t / 0.2) : 2 + Math.floor(pt.t * 6) % 2;
  drawAtlas('objetos', 'portal' + fr, pt.x - g.camX, pt.y + 10, 0.55);
  if (pt.t > 1 && Math.floor(pt.t * 2) % 2 === 0) text('ENTRE NO PORTAL', pt.x - g.camX, pt.y - 104, { size: 13, align: 'center', color: '#9fe6ff' });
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
  const x = it.x - game.camX, y = it.y - 16 - it.z - (it.z === 0 ? Math.sin(it.t * 4) * 3 : 0);
  ctx.globalAlpha = it.t > 11 ? ((Math.floor(it.t * 8) % 2) ? 0.3 : 1) : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, it.y, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
  drawAtlas('itens', it.sprite, x, y, 0.24);
  ctx.globalAlpha = 1;
}

function drawStageHUD() {
  const g = game, p = g.player;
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
    const cost = hasRes('sobrecarga') ? 30 : 50;
    bar(82, 58, 216, 6, g.fury / 100, g.fury >= cost ? '#ffd25d' : '#8a7340');
    text(g.fury >= cost ? `ESPECIAL PRONTO: ${F.esp}` : `Fúria · ${F.esp}`, 82, 77, { size: 10, color: g.fury >= cost ? '#ffd25d' : '#aaa', weight: 700 });
  }
  // corrente de almas
  const cx0 = 318;
  text('Corrente de almas', cx0, 20, { size: 10, color: '#cfc4ff', weight: 700 });
  for (let i = 0; i < CHAIN_MAX; i++) {
    const x = cx0 + i * 46, y = 26, id = g.chain[i];
    roundRect(x, y, 40, 44, 8, 'rgba(10,6,24,0.75)', id ? FACTIONS[heroById(id).f].cor : 'rgba(255,255,255,0.15)');
    if (!id) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, 36, 40); ctx.clip();
    drawHero(id, 0, x + 20, y + 88, 0.42, 1, { alpha: 0.9, tint: '#b9a7ff', tintA: 0.35 });
    ctx.restore();
    if (i === 0) {
      if (g.ecoCd > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 2, y + 2, 36, 40 * (g.ecoCd / ECO_CD)); }
      text(g.ecoCd > 0 ? Math.ceil(g.ecoCd) + 's' : (usingTouch ? 'ECO' : 'ECO U'), x + 20, y + 54, { size: 9, align: 'center', color: g.ecoCd > 0 ? '#999' : '#cfc4ff' });
    }
  }
  // marcas, ressonâncias, rejeição
  const mx0 = cx0 + CHAIN_MAX * 46 + 6;
  g.marks.forEach((f, i) => {
    const F = FACTIONS[f], mx = mx0 + i * 23;
    roundRect(mx, 26, 20, 20, 5, 'rgba(10,6,24,0.75)', F.cor);
    text(F.marca[0], mx + 10, 37, { size: 11, color: F.cor, align: 'center', base: 'middle' });
  });
  let ry = 60;
  for (const id of g.res) { text('✦ ' + RES_BY_ID[id].nome, mx0, ry, { size: 11, color: '#ffe08a' }); ry += 14; }
  if (g.rejected) text('⚠ REJEIÇÃO', mx0, ry, { size: 11, color: '#ff6b6b' });

  // região, progresso, moedas
  text(g.region.nome, W - 160, 26, { size: 12, align: 'center', color: '#eee' });
  for (let i = 0; i < 3; i++) {
    const z = g.zones[i];
    ctx.fillStyle = z.cleared || (i === 2 && g.bossDown) ? '#5dff8a' : (i === g.zoneIdx ? '#ffd25d' : '#555');
    ctx.fillRect(W - 196 + i * 24, 34, 16, 6);
  }
  drawAtlas('itens', 'moeda', W - 186, 56, 0.14);
  text(String(save.coins + g.coins), W - 174, 61, { size: 12, color: '#ffd25d' });
  if (!g.spirit && g.enemies.some(e => e.alive && disguised(e))) {
    roundRect(W - 230, 74, 120, 20, 7, 'rgba(10,6,24,0.8)', FACTIONS[p.faction].cor);
    text('DISFARÇADO', W - 170, 85, { size: 11, color: FACTIONS[p.faction].cor, align: 'center', base: 'middle' });
  }
  button('II', W - 52, 10, 42, 34, () => { scene = 'pause'; }, { col: '#3a2c5c', size: 14 });

  const boss = g.enemies.find(e => e.boss && e.alive);
  if (boss) {
    text(`${boss.hero.nome.toUpperCase()} · CHEFE`, W / 2, H - 34, { size: 13, align: 'center', color: '#ffb0b0' });
    bar(W / 2 - 200, H - 26, 400, 10, boss.hp / boss.maxHp, '#ff4d4d');
  }
  const z = g.zones[g.zoneIdx];
  if (!g.locked && !g.bossDown && z && !z.started && g.t > 1 && Math.floor(g.t * 3) % 2 === 0)
    text('SIGA ➜', W - 90, H / 2 - 40, { size: 24, color: '#ffd25d', align: 'center' });

  if (g.bannerT > 0) {
    ctx.globalAlpha = clamp(g.bannerT * 2, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 138, W, 54);
    text(g.banner, W / 2, 175, { size: 30, align: 'center' });
    ctx.globalAlpha = 1;
  }
  if (g.tipT > 0) {
    ctx.globalAlpha = clamp(g.tipT * 2, 0, 1);
    ctx.font = '700 13px system-ui, sans-serif';
    const w = Math.min(W - 40, ctx.measureText(g.tip).width + 30);
    roundRect(W / 2 - w / 2, 100, w, 28, 9, 'rgba(30,14,60,0.9)', '#b36bff');
    text(g.tip, W / 2, 115, { size: 13, align: 'center', base: 'middle', weight: 700 });
    ctx.globalAlpha = 1;
  }
  if (usingTouch) drawTouchControls();
  else if (g.t < 8) text('Mover: setas/WASD · Soco: J · Pulo: K · Especial: L · Possuir: E · Eco: U · Pausa: Esc', W / 2, H - 8, { size: 11, align: 'center', color: '#ddd', weight: 600 });
}
function drawTouchControls() {
  const g = game, st = touch.stick;
  if (st) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(st.ox, st.oy, 52, 0, Math.PI * 2); ctx.fill();
    const dx = st.x - st.ox, dy = st.y - st.oy, d = Math.min(50, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(st.ox + Math.cos(a) * d, st.oy + Math.sin(a) * d, 24, 0, Math.PI * 2); ctx.fill();
  } else if (g.t < 10) text('arraste aqui para mover', 120, H - 40, { size: 12, align: 'center', color: 'rgba(255,255,255,0.6)', weight: 600 });
  const cost = hasRes('sobrecarga') ? 30 : 50;
  for (const b of touchButtons()) {
    const down = Object.values(touch.buttons).includes(b.k);
    const disabled = (b.k === 'special' && g.fury < cost) || (b.k === 'possess' && !g.canPossess) || (b.k === 'eco' && (!g.chain.length || g.ecoCd > 0));
    ctx.globalAlpha = disabled ? 0.35 : (down ? 0.95 : 0.72);
    ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    if (b.icon) { drawAtlas('interface', b.icon, b.x, b.y - 4, b.r / 64 * 0.95, { alpha: disabled ? 0.5 : 1 }); text(b.label, b.x, b.y + b.r - 8, { size: 9, align: 'center' }); }
    else text(b.label, b.x, b.y + 1, { size: 10, align: 'center', base: 'middle' });
    ctx.globalAlpha = 1;
  }
}

// ================================================================ telas
function goMap() { scene = 'map'; sceneT = 0; setMusic('08_mapa'); }

let titleCam = 0;
function drawTitle(dt) {
  titleCam += dt * 25;
  const img = IMG.stage[7], flip = IMG.stageFlip[7], tw = img.width, k0 = Math.floor(titleCam / tw);
  for (let k = k0; k <= k0 + 1; k++) ctx.drawImage(k % 2 === 0 ? img : flip, k * tw - titleCam, 0);
  updateAmbient(dt, 'cinzas'); drawAmbient('cinzas');
  ctx.fillStyle = 'rgba(8,4,20,0.45)'; ctx.fillRect(0, 0, W, H);
  const t = performance.now() / 1000;
  [13, 6, 18, 11, 1, 8, 19, 10].forEach((id, i) => drawHero(id, 1 + Math.floor(t * 10 + i) % 6, 120 + i * 92, 430, 0.5, 1, { tint: '#140a26', tintA: 0.55 }));
  text('HOSPEDEIRO', W / 2, 150, { size: 72, align: 'center', color: '#efe6ff', weight: 900 });
  text('Possua os corpos dos seus inimigos. Carregue as almas deles.', W / 2, 190, { size: 18, align: 'center', color: '#c9b8ff', weight: 700 });
  ctx.globalAlpha = 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2));
  text(usingTouch ? 'Toque para começar' : 'Clique ou aperte Enter', W / 2, 270, { size: 18, align: 'center', color: '#ffd25d' });
  ctx.globalAlpha = 1;
  text('protótipo', W - 12, H - 10, { size: 11, align: 'right', color: '#999', weight: 600 });
  if (pressed.confirm || pressed.attack) goMap();
}

let resetArm = 0;
function drawMap() {
  const t = performance.now() / 1000;
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#0b2a5c'); grd.addColorStop(1, '#06173a');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    const x = (i * 157.3 + t * 12 * ((i % 3) + 1)) % (W + 40) - 20, y = (i * 83.7) % H;
    ctx.fillStyle = `rgba(120,180,255,${0.08 + 0.08 * Math.sin(t * 2 + i)})`; ctx.fillRect(x, y, 14 + (i % 4) * 4, 2);
  }
  ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 3;
  for (const r of REGIONS) for (const o of r.next.map(regionByI)) {
    ctx.strokeStyle = save.cleared.includes(r.i) ? 'rgba(255,210,93,0.8)' : 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.moveTo(r.mx, r.my + 20); ctx.lineTo(o.mx, o.my + 20); ctx.stroke();
  }
  ctx.setLineDash([]);
  const S = 120;
  for (const r of REGIONS) {
    const unl = isUnlocked(r), done = save.cleared.includes(r.i), sel = selectedRegion === r.i;
    const bob = Math.sin(t * 1.5 + r.i) * 3, x = r.mx - S / 2, y = r.my - S / 2 + bob;
    if (sel) {
      ctx.fillStyle = `rgba(255,210,93,${0.18 + 0.12 * Math.sin(t * 4)})`;
      ctx.beginPath(); ctx.ellipse(r.mx, r.my + 30 + bob, S * 0.55, S * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(IMG.island[r.i], x, y, S, S);
    if (!unl) { ctx.globalAlpha = 0.72; ctx.drawImage(tinted(IMG.island[r.i], '#0a0f22', 'i' + r.i), x, y, S, S); ctx.globalAlpha = 1; drawAtlas('interface', 'bloqueado', r.mx, r.my, 0.26); }
    if (done) drawAtlas('interface', 'ok', r.mx + 42, r.my - 36 + bob, 0.2);
    text(r.nome, r.mx, r.my + S / 2 - 2 + bob, { size: 11, align: 'center', color: unl ? '#fff' : '#8890a8', weight: 700 });
    uiButtons.push({ x, y, w: S, h: S, cb: () => { selectedRegion = r.i; } });
  }
  text('ARQUIPÉLAGO DAS DIMENSÕES', 18, 32, { size: 20, color: '#efe6ff', weight: 900 });
  text(`Corpos: ${save.known.length}/20 · Ilhas: ${save.cleared.length}/8 · Ressonâncias: ${save.book.length}/${RESONANCES.length}`, 18, 52, { size: 12, color: '#c9b8ff', weight: 600 });
  drawAtlas('itens', 'moeda', 30, 70, 0.14); text(String(save.coins), 42, 75, { size: 12, color: '#ffd25d' });

  const r = regionByI(selectedRegion), unl = isUnlocked(r);
  roundRect(12, H - 96, W - 24, 84, 12, 'rgba(10,6,24,0.88)', 'rgba(185,167,255,0.4)');
  ctx.drawImage(IMG.island[r.i], 22, H - 92, 76, 76);
  text(r.nome, 108, H - 70, { size: 18 });
  text(`Facções: ${r.pool.map(f => FACTIONS[f].nome).join(' + ')} · Chefe: ${heroById(r.boss).nome} · Perigo ${'★'.repeat(r.tier + 1)}`, 108, H - 50, { size: 12, color: '#ccc', weight: 600 });
  text(`Guardião (${r.npc.nome}) pede ${needText(r.npc.need)}`, 108, H - 32, { size: 12, color: '#cfc4ff', weight: 700 });
  if (unl) {
    text(save.cleared.includes(r.i) ? 'Libertada ✔' : 'Disponível', 108, H - 16, { size: 11, color: save.cleared.includes(r.i) ? '#5dff8a' : '#ffd25d', weight: 700 });
    button(save.cleared.includes(r.i) ? 'JOGAR DE NOVO' : 'ENTRAR', W - 232, H - 78, 206, 48, () => { scene = 'select'; sceneT = 0; }, { col: '#7b4dff', size: 18 });
  } else text(r.needs ? 'Bloqueada: liberte o Reino Congelado e o Laboratório' : 'Bloqueada: liberte uma ilha vizinha primeiro', 108, H - 16, { size: 11, color: '#8890a8', weight: 600 });

  button('Livro de Ressonâncias', W - 352, 12, 170, 26, () => { scene = 'book'; }, { col: '#5a3c8c', size: 11 });
  button(save.mute ? 'Som: desligado' : 'Som: ligado', W - 176, 12, 110, 26, () => setMute(!save.mute), { col: '#3a2c5c', size: 11 });
  const armed = resetArm > performance.now();
  button(armed ? 'De novo p/ apagar' : 'Apagar', armed ? W - 132 : W - 62, 44, armed ? 120 : 50, 22, () => {
    if (resetArm > performance.now()) { const m = save.mute; save = DEFAULT_SAVE(); save.mute = m; persist(); selectedRegion = 6; resetArm = 0; }
    else resetArm = performance.now() + 3000;
  }, { col: armed ? '#8c2c3a' : '#2a2040', size: 10 });
  if (pressed.confirm && unl) { scene = 'select'; sceneT = 0; }
}

function drawBook() {
  ctx.fillStyle = '#120a24'; ctx.fillRect(0, 0, W, H);
  text('LIVRO DE RESSONÂNCIAS', W / 2, 40, { size: 22, align: 'center', weight: 900 });
  text('Sequências de almas (da mais antiga até o corpo atual) que despertam poderes.', W / 2, 62, { size: 12, align: 'center', color: '#c9b8ff', weight: 600 });
  RESONANCES.forEach((r, i) => {
    const x = 24 + (i % 2) * 428, y = 80 + Math.floor(i / 2) * 78, found = save.book.includes(r.id);
    roundRect(x, y, 416, 70, 10, found ? 'rgba(70,45,120,0.85)' : 'rgba(30,22,52,0.85)', found ? '#ffe08a' : 'rgba(255,255,255,0.15)');
    text(found ? r.nome : '???', x + 14, y + 22, { size: 15, color: found ? '#ffe08a' : '#8a80a8' });
    const steps = r.seq ? r.seq.map(id => found ? heroById(id).nome : `? (${FACTIONS[heroById(id).f].nome})`) : r.fseq.map(f => FACTIONS[f].nome);
    let sx = x + 14;
    steps.forEach((s, k) => {
      const c = r.seq ? FACTIONS[heroById(r.seq[k]).f].cor : FACTIONS[r.fseq[k]].cor;
      text(s, sx, y + 42, { size: 12, color: c, weight: 700 });
      ctx.font = '700 12px system-ui, sans-serif'; sx += ctx.measureText(s).width + 6;
      if (k < steps.length - 1) { text('→', sx, y + 42, { size: 12, color: '#ccc' }); sx += 18; }
    });
    text(found ? r.desc : 'Descubra esta sequência para revelar o efeito.', x + 14, y + 60, { size: 11, color: found ? '#eee' : '#777', weight: 600 });
  });
  button('← Mapa', 14, 14, 96, 32, () => { SFX.back(); goMap(); }, { col: '#3a2c5c', size: 13 });
  if (pressed.pause || pressed.confirm) goMap();
}

function drawSelect() {
  const r = regionByI(selectedRegion);
  ctx.drawImage(IMG.stage[r.i], -200, 0);
  ctx.fillStyle = 'rgba(8,4,20,0.78)'; ctx.fillRect(0, 0, W, H);
  text('ESCOLHA O CORPO INICIAL', W / 2, 36, { size: 22, align: 'center', weight: 900 });
  text(`${r.nome} · Guardião pede ${needText(r.npc.need)} · Facções aqui: ${r.pool.map(f => FACTIONS[f].nome).join(' / ')}`, W / 2, 58, { size: 12, align: 'center', color: '#c9b8ff', weight: 600 });
  const list = save.known.slice().sort((a, b) => a - b);
  const cols = 7, cw = 112, ch = 128, x0 = W / 2 - (Math.min(cols, list.length) * cw) / 2;
  const t = performance.now() / 1000;
  list.forEach((id, i) => {
    const h = heroById(id), F = FACTIONS[h.f], C = CLASSES[h.c];
    const x = x0 + (i % cols) * cw, y = 76 + Math.floor(i / cols) * (ch + 6);
    const hover = mouse.x >= x && mouse.x <= x + cw - 8 && mouse.y >= y && mouse.y <= y + ch;
    roundRect(x, y, cw - 8, ch, 10, hover ? 'rgba(90,60,160,0.85)' : 'rgba(30,20,60,0.85)', F.cor);
    drawHero(id, hover ? 1 + Math.floor(t * 10) % 6 : 0, x + (cw - 8) / 2, y + 96, 0.44, 1);
    text(h.nome, x + (cw - 8) / 2, y + 110, { size: 12, align: 'center' });
    text(`${F.nome} · ${C.nome}`, x + (cw - 8) / 2, y + 123, { size: 10, align: 'center', color: F.cor, weight: 700 });
    uiButtons.push({ x, y, w: cw - 8, h: ch, cb: () => startStage(r.i, id) });
  });
  if (list.length < 3) text('Possua novos corpos nas fases para liberar mais opções aqui.', W / 2, 250, { size: 13, align: 'center', color: '#aaa', weight: 600 });
  button('← Mapa', 14, 14, 96, 32, () => { SFX.back(); goMap(); }, { col: '#3a2c5c', size: 13 });
  if (pressed.confirm) startStage(r.i, list[0]);
}

function drawPause() {
  drawStage();
  uiButtons = [];
  ctx.fillStyle = 'rgba(8,4,20,0.84)'; ctx.fillRect(0, 0, W, H);
  text('PAUSA', W / 2, 60, { size: 30, align: 'center', weight: 900 });
  const lines = [
    'Nocauteie inimigos e POSSUA os corpos caídos. Todo corpo apodrece com o tempo.',
    'Sem corpo você vira espírito: 8 segundos para achar outro, e qualquer golpe te dissipa.',
    'CORRENTE: as 3 últimas almas ficam com você. ECO invoca a alma mais recente para um golpe.',
    'RESSONÂNCIA: certas sequências de almas despertam poderes (veja o Livro no mapa).',
    'REJEIÇÃO: Oriente x Monstros e Sci-fi x Feras brigam; o corpo apodrece 2x mais rápido.',
    'DISFARCE: inimigos da facção do seu corpo te ignoram. Lacaios sem alma nunca caem nele.',
    'GUARDIÃO: o baú de cada ilha só abre para quem carrega as almas certas.',
  ];
  lines.forEach((l, i) => text(l, W / 2, 98 + i * 24, { size: 12, align: 'center', color: '#ddd', weight: 600 }));
  if (game) {
    text(game.marks.map(f => `${FACTIONS[f].marca}: ${FACTIONS[f].desc}`).join(' · '), W / 2, 284, { size: 11, align: 'center', color: '#c9b8ff', weight: 600 });
    const rs = game.res.map(id => `${RES_BY_ID[id].nome}: ${RES_BY_ID[id].desc}`).join(' · ');
    if (rs) text('✦ ' + rs, W / 2, 304, { size: 11, align: 'center', color: '#ffe08a', weight: 700 });
  }
  button('Continuar', W / 2 - 230, 340, 140, 44, () => { scene = 'stage'; });
  button(save.mute ? 'Som: desligado' : 'Som: ligado', W / 2 - 70, 340, 140, 44, () => setMute(!save.mute), { col: '#3a2c5c', size: 14 });
  button('Sair para o mapa', W / 2 + 90, 340, 160, 44, () => { game = null; goMap(); }, { col: '#5c2c3a' });
  if (pressed.pause || pressed.confirm) scene = 'stage';
}

function drawResult() {
  const d = resultData, r = d.region;
  ctx.drawImage(IMG.stage[r.i], -300, 0);
  ctx.fillStyle = d.win ? 'rgba(8,20,12,0.78)' : 'rgba(24,4,10,0.82)'; ctx.fillRect(0, 0, W, H);
  drawAtlas('interface', d.win ? 'trofeu' : 'caveira', W / 2, 50, 0.4);
  text(d.win ? 'DIMENSÃO LIBERTADA!' : 'SEU ESPÍRITO SE DISSIPOU', W / 2, 118, { size: 32, align: 'center', weight: 900, color: d.win ? '#9dffb0' : '#ffb0b0' });
  text(d.win ? r.nome : (d.reason || ''), W / 2, 146, { size: 15, align: 'center', color: '#ddd', weight: 600 });
  const lines = [
    `Corpos possuídos: ${d.possessed} · Moedas: +${d.coins} · Baú do guardião: ${d.chest ? 'aberto' : 'fechado'}`,
    `Corrente final: ${d.chain.map(id => heroById(id).nome).join(' ← ') || 'vazia'}`,
    `Memórias: ${d.marks.map(f => FACTIONS[f].marca).join(', ') || 'nenhuma'}`,
    `Ressonâncias: ${d.res.map(id => RES_BY_ID[id].nome).join(', ') || 'nenhuma'} · Livro: ${save.book.length}/${RESONANCES.length}`,
    `Tempo: ${Math.floor(d.time / 60)}:${String(Math.floor(d.time % 60)).padStart(2, '0')} · Coleção: ${save.known.length}/20 corpos`,
  ];
  lines.forEach((l, i) => text(l, W / 2, 190 + i * 26, { size: 14, align: 'center', color: '#eee', weight: 700 }));
  if (d.newly.length) text(`Novas ilhas liberadas: ${d.newly.join(', ')}`, W / 2, 334, { size: 15, align: 'center', color: '#ffd25d' });
  button('Voltar ao mapa', W / 2 - 220, 368, 200, 44, () => { game = null; goMap(); });
  button(d.win ? 'Jogar de novo' : 'Tentar de novo', W / 2 + 20, 368, 200, 44, () => { scene = 'select'; }, { col: '#3a6c4c' });
  if (pressed.confirm) { game = null; goMap(); }
}

function drawLoading() {
  ctx.fillStyle = '#07060f'; ctx.fillRect(0, 0, W, H);
  text('HOSPEDEIRO', W / 2, H / 2 - 30, { size: 40, align: 'center', weight: 900, color: '#efe6ff' });
  bar(W / 2 - 160, H / 2, 320, 10, toLoad ? loaded / toLoad : 0, '#b36bff');
  if (loadError) text('Erro ao carregar: ' + loadError, W / 2, H / 2 + 40, { size: 13, align: 'center', color: '#ff8080' });
}

// ================================================================ laço principal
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
    case 'map': drawMap(); break;
    case 'book': drawBook(); break;
    case 'select': drawSelect(); break;
    case 'stage': updateStage(dt); if (scene === 'stage') drawStage(); break;
    case 'pause': drawPause(); break;
    case 'result': drawResult(); break;
  }
  ensureMusic();
  for (const k in pressed) pressed[k] = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setMusic('08_mapa');
loadAll().then(() => { scene = 'title'; }).catch(e => { loadError = String(e); });

// ganchos de teste (usados só para verificação automática)
window.__hosp = { get game() { return game; }, get scene() { return scene; }, startStage, possess, refreshSouls, keys, pressed, get save() { return save; } };
