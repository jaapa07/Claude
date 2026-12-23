// Combate lateral em tempo real, para até quatro heróis.
import * as THREE from 'three';
import { makeSprite, personFrames, monFrames, esvazia } from './sprites.js';
import { glow, slashT, TIME } from './art.js';
import { arena } from './arena.js';
import { MONS, ITEMS, NAMES } from './data.js';
import { sfx } from './audio.js';
import { EQ, bonus } from './equipo.js';

export const IDS = ['teo', 'iara', 'sigrun', 'anubis'];
const ST = { teo: [420, 46, 50, 6, 34, 5, 10, 2], iara: [300, 34, 80, 9, 30, 5, 7, 1.6], sigrun: [380, 42, 56, 7, 33, 5, 9, 1.8], anubis: [440, 44, 54, 6, 35, 5.2, 11, 2] };
/** p: ficha do herói, com o que ele está usando */
export const stats = (who, lv, p) => { const s = ST[who], b = bonus(p); return { hp: s[0] + lv * s[1] + b.hp, tp: s[2] + lv * s[3] + b.tp, atk: s[4] + lv * s[5] + b.atk, def: s[6] + lv * s[7] + b.def }; };
/** ficha de uma criatura no nível nv (sem nível, vale a ficha original) */
export const escala = (m, nv) => !nv ? m : { ...m, hp: m.hp * (.55 + .105 * nv) * (m.boss ? 1.5 : 1.25), atk: m.atk * (.4 + .092 * nv) * (m.boss ? 2.3 : 1.7), def: m.def * (.5 + .07 * nv), xp: Math.round(m.xp * (40 + 45 * nv) / 265), gold: Math.round(m.gold * (.6 + .1 * nv)) };
/** tranquilo, normal, difícil */
export const DIF = [{ atk: .7, hp: .85, ganho: 1 }, { atk: 1, hp: 1, ganho: 1 }, { atk: 1.3, hp: 1.25, ganho: 1.25 }];
const mv = (n, f, u, d) => ({ n: { act: 'lamina', tp: 7, key: 'Arte', ...n }, f: { act: 'raio', tp: 10, key: 'Frente + Arte', ...f }, u: { act: 'ascenso', tp: 10, key: 'Cima + Arte', ...u }, d: { act: 'farol', tp: 20, key: 'Baixo + Arte', lv: 3, ...d } });
export const ARTS = {
  teo: mv({ name: 'Lâmina da Maré', c: '#6fe6ff', desc: 'Onda cortante que atravessa a arena.' }, { name: 'Estocada do Cais', c: '#ffe27a', desc: 'Investida com três acertos.' }, { name: 'Salto da Gaivota', c: '#ffb0d0', desc: 'Golpe ascendente que lança o inimigo.' }, { name: 'Clarão do Farol', c: '#ffe28a', desc: 'Explosão de luz em volta de Téo.' }),
  sigrun: mv({ name: 'Lança Boreal', c: '#bfe9ff', desc: 'Atira uma lança de gelo.' }, { name: 'Voo da Valquíria', c: '#9fc8ff', desc: 'Investida com três acertos e muito alcance.' }, { name: 'Asas de Valhalla', c: '#ffffff', desc: 'Sobe cortando o ar.' }, { name: 'Nevasca de Fimbul', c: '#8fdcff', desc: 'Explosão de gelo que congela inimigos comuns.', ice: 1 }),
  anubis: mv({ name: 'Areia Cortante', c: '#ffd06a', desc: 'Foice de areia que atravessa a arena.' }, { name: 'Passo do Chacal', c: '#b98cff', desc: 'Atravessa os inimigos com três cortes.' }, { name: 'Ascensão do Ka', c: '#7df0c0', desc: 'Ergue o inimigo e corta no ar.' }, { name: 'Peso do Coração', c: '#b57bff', desc: 'Julgamento em volta de Anúbis, que rouba vida.', drain: .5 }),
};
const mv2 = (n, f, u, d) => ({ n: { act: 'tripla', tp: 14, key: 'Arte', lv: 12, ...n }, f: { act: 'turb', tp: 20, key: 'Frente + Arte', lv: 17, ...f }, u: { act: 'queda', tp: 20, key: 'Cima + Arte', lv: 22, ...u }, d: { act: 'ruina', tp: 38, key: 'Baixo + Arte', lv: 30, ...d } });
/** segunda arte de cada direção: aprende mais tarde e escolhe no menu */
export const ARTS2 = {
  teo: mv2({ name: 'Maré Tripla', c: '#6fe6ff', desc: 'Três ondas cortantes, uma atrás da outra.' }, { name: 'Corrente de Retorno', c: '#ffe27a', desc: 'Investida longa com cinco acertos.' }, { name: 'Queda do Albatroz', c: '#ffb0d0', desc: 'Sobe e despenca em cima de todos.' }, { name: 'Três Faróis', c: '#ffe28a', desc: 'Três explosões de luz seguidas.' }),
  sigrun: mv2({ name: 'Chuva de Lanças', c: '#bfe9ff', desc: 'Três lanças de gelo em sequência.' }, { name: 'Cavalgada das Valquírias', c: '#9fc8ff', desc: 'Investida longa com cinco acertos.' }, { name: 'Martelo do Céu', c: '#ffffff', desc: 'Sobe e despenca em cima de todos.' }, { name: 'Fimbulvetr', c: '#8fdcff', desc: 'O grande inverno: três explosões que congelam.', ice: 1 }),
  anubis: mv2({ name: 'Três Areias', c: '#ffd06a', desc: 'Três foices de areia em sequência.' }, { name: 'Dança dos Chacais', c: '#b98cff', desc: 'Investida longa com cinco cortes.' }, { name: 'Queda da Pena', c: '#7df0c0', desc: 'Sobe e desce, mais pesado do que parece.' }, { name: 'Julgamento Final', c: '#b57bff', desc: 'Três explosões que roubam vida.', drain: .35 }),
};
/** golpe supremo: precisa da barra de fúria cheia */
export const SUPREMO = { teo: { name: 'Luz do Primeiro Sol', c: '#ffe28a' }, sigrun: { name: 'Ragnarök', c: '#9fdcff' }, anubis: { name: 'Quarenta e Dois Juízes', c: '#c98cff' } };
/** arte equipada numa direção, e o nível dela conforme o uso */
export const arteEm = (id, p, k) => (p.alt?.[k] && p.lv >= ARTS2[id][k].lv ? ARTS2 : ARTS)[id][k];
export const USOS = [15, 50, 120], grau = (p, a) => { const n = p.uso?.[a.act] || 0; return 1 + USOS.filter(u => n >= u).length; };
// f: poses-chave no tempo (o desenho entre elas é interpolado); h: acertos
const ACT = {
  a1: { f: [[0, 'idle'], [.05, 'w1'], [.07, 'w1'], [.12, 's1'], [.17, 's1'], [.34, 'f1']], d: .34, h: [{ t: .1, x: 1.75, p: 1 }], mv: [.06, .14, 4] },
  a2: { f: [[0, 'f1'], [.05, 'w2'], [.12, 's2'], [.17, 's2'], [.34, 'f2']], d: .34, h: [{ t: .09, x: 1.75, p: 1.05 }], mv: [.05, .13, 4] },
  a3: { f: [[0, 'f2'], [.08, 'w3'], [.11, 'w3'], [.16, 's3'], [.3, 's3'], [.5, 'f3']], d: .5, h: [{ t: .14, x: 2.1, p: 1.5, kb: 5 }], mv: [.1, .2, 7] },
  air: { f: [[0, 'jump'], [.05, 'w1'], [.12, 's1'], [.34, 'fall']], d: .34, h: [{ t: .09, x: 1.7, p: 1.1 }] },
  lamina: { f: [[0, 'idle'], [.08, 'w2'], [.14, 'w2'], [.2, 's2'], [.34, 's2'], [.5, 'f2']], d: .5, shot: .17, art: 1 },
  raio: { f: [[0, 'idle'], [.08, 'w3'], [.11, 'w3'], [.16, 's3'], [.42, 's3'], [.62, 'f3']], d: .62, h: [.14, .24, .36].map((t, i) => ({ t, x: 2.1, p: .85, kb: i === 2 ? 6 : 0, art: 1 })), mv: [.11, .36, 12], art: 1 },
  ascenso: { f: [[0, 'idle'], [.08, 'w2'], [.13, 's2'], [.4, 's2'], [.52, 'jump'], [.75, 'fall']], d: .75, h: [{ t: .11, x: 1.7, p: 1, up: 7, art: 1 }, { t: .26, x: 1.8, y: 3.2, p: 1.1, up: 4, art: 1 }], vy: [.1, 8.2], art: 1 },
  farol: { f: [[0, 'idle'], [.1, 'cast'], [.22, 'castB'], [.34, 'cast'], [.42, 'castB'], [.5, 'win'], [.95, 'win']], d: .95, h: [{ t: .45, x: 3.3, back: 3.3, y: 4, p: 2.3, up: 5, kb: 5, art: 1, boom: 1 }], armor: 1, art: 1 },
};
Object.assign(ACT, {
  tripla: { f: [[0, 'idle'], [.08, 'w2'], [.12, 'w2'], [.18, 's2'], [.26, 'w1'], [.31, 's1'], [.4, 'w3'], [.46, 's3'], [.6, 's3'], [.76, 'f3']], d: .76, shot: .16, tiros: [.16, .29, .44], art: 1 },
  turb: { f: [[0, 'idle'], [.08, 'w3'], [.12, 's3'], [.24, 's1'], [.36, 's2'], [.48, 's3'], [.74, 's3'], [.92, 'f3']], d: .92, h: [.14, .26, .38, .5, .64].map((t, i) => ({ t, x: 2.2, p: .82, kb: i === 4 ? 7 : 0, art: 1 })), mv: [.1, .66, 11], art: 1 },
  queda: { f: [[0, 'idle'], [.08, 'w2'], [.13, 's2'], [.34, 'jump'], [.6, 'fall'], [.72, 's3'], [1, 's3'], [1.1, 'f3']], d: 1.1, h: [{ t: .11, x: 1.8, p: .9, up: 8, art: 1 }, { t: .8, x: 3.2, back: 3.2, y: 4, p: 2.2, up: 4, kb: 5, art: 1, boom: 1 }], vy: [.1, 8.4], art: 1 },
  ruina: { f: [[0, 'idle'], [.1, 'cast'], [.24, 'castB'], [.4, 'win'], [.6, 'castB'], [.75, 'win'], [.95, 'castB'], [1.1, 'win'], [1.45, 'win']], d: 1.45, h: [.4, .72, 1.05].map((t, i) => ({ t, x: 3.6 + i * .4, back: 3.6 + i * .4, y: 4.5, p: 1.25, up: 3, kb: i === 2 ? 6 : 0, art: 1, boom: 1 })), armor: 1, art: 1 },
  supremo: { f: [[0, 'cast'], [.5, 'castB'], [.8, 'cast'], [1, 'win'], [2.5, 'win']], d: 2.5, h: Array.from({ length: 10 }, (_, i) => ({ t: .85 + i * .13, x: 20, back: 20, y: 9, p: i === 9 ? 2.6 : .72, up: i === 9 ? 6 : 0, kb: i === 9 ? 6 : 0, art: 1, boom: i % 3 === 0 })), armor: 1, art: 1 },
});
const key = (F, t) => { for (let i = 0; i < F.length - 1; i++) { const [a, p] = F[i], [b, q] = F[i + 1]; if (t < b) { if (p === q) return p; const n = Math.min(4, Math.round((t - a) / (b - a) * 4)); return n === 0 ? p : n === 4 ? q : `${p}>${q}:${n}`; } } return F[F.length - 1][1]; };
const G = 22, LIM = 9.5, ICE = new THREE.Color('#7fc8ff');

export class Battle {
  constructor({ party, lead, bless, items, foes, theme, hud, calm, boss, fuga, dif = 1, nv, furia = 0, auto, onEnd }) {
    const D = DIF[dif]; Object.assign(this, { D, nv, furia, auto, party, items, hud, calm, boss, fuga, onEnd, bless: bless || {} }); this.scene = arena(theme);
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 80); this.units = []; this.shots = []; this.fx = []; this.stop = 0; this.shake = 0; this.combo = 0; this.comboT = 0; this.best = 0; this.T = 0; this.intro = 1.1; this.over = 0; this.zones = [];
    const alto = innerWidth < innerHeight ? .62 : 1; /* em pé, todos começam mais perto */ const team = [lead, ...IDS.filter(q => q !== lead)].filter(q => party[q]?.on), k = this.kh = [1, 1, 1, 1.4, 1.75][team.length] * D.hp, tint = this.tint = { norte: '#e9f0ff', santuario: '#d3e4ff', sol: '#fff2dc' }[theme];
    team.forEach((id, i) => { const p = party[id], s = stats(id, p.lv, p), back = id === 'iara'; this.add({ id, team: 0, name: NAMES[id], spr: makeSprite(personFrames(id), 'idle', { tint }), x: (back ? -5.2 : -2.9 - i * 1.15) * alto, z: [.3, -.35, .75, -.8][i], face: 1, max: s.hp, hp: Math.max(p.hp, 1), maxTp: s.tp, tp: p.tp, sp: 100, atk: s.atk, def: s.def, h: 2, rch: { sigrun: .6, anubis: .15 }[id] || 0, cd: .8 + i * .4 }); });
    foes.forEach((id, i) => this.inimigo(id, (3 + i * 1.8 * (foes.length > 3 ? .8 : 1)) * alto + (MONS[id].boss ? 1.2 * (1 - alto) : 0), i));
    this.hero = this.units[0]; this.camX = 0; hud.start(this); this.aquece();
  }
  inimigo(id, x, i = 0) { const m = escala(MONS[id], this.nv), hp = Math.round(m.hp * this.kh); this.add({ id, team: 1, m, name: m.name, spr: makeSprite(monFrames(id), 'i0', { tint: m.cor || this.tint }), x, z: -.2 - i * .3 + (i % 2) * .7, face: -1, max: hp, hp, atk: m.atk * this.D.atk, def: m.def, h: m.h, fly: m.fly || 0, cd: .7 + i * .7 }); return this.units[this.units.length - 1]; }
  add(u) {
    u.fly ||= 0; Object.assign(u, { y: 0, vx: 0, vy: 0, st: 'idle', act: null, t: 0, hurt: 0, inv: 0, chain: 0, flash: 0, bob: Math.random() * 6 }); u.r = u.m?.boss ? 1.3 : .5;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(u.r * 1.28, 28).rotateX(-Math.PI / 2 + .5), new THREE.MeshBasicMaterial({ color: '#0a1530', transparent: true, opacity: .32, depthWrite: false })); u.shadow = sh; u.spr.renderOrder = 5 + u.z; u.spr.scale.y = 1; this.scene.add(u.spr, sh); this.units.push(u);
  }
  /** adianta os desenhos da luta: primeiro o básico de todos, depois os golpes de quem é comandado e os dos companheiros */
  aquece() {
    esvazia(); const nomes = k => { const F = ACT[k].f, o = []; for (let i = 0; i < F.length - 1; i++) { const a = F[i][1], b = F[i + 1][1]; if (a === b) o.push(a); else o.push(a, ...[1, 2, 3].map(n => `${a}>${b}:${n}`), b); } return o; }, meus = this.units.filter(u => !u.team);
    for (const u of this.units) if (u.team) monFrames(u.id).aquece(['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'w', 's', 'h', 'x', ...(u.m.boss ? ['w2', 's2'] : [])]);
    for (const u of meus) personFrames(u.id).aquece(['idle', ...[1, 2, 3].map(n => 'idle>idleB:' + n), 'idleB', ...Array.from({ length: 8 }, (_, i) => 'run' + i), 'hurt', 'idle~']);
    for (const u of meus) personFrames(u.id).aquece(u.id === 'iara' && u !== this.hero ? ['cast', 'castB', 'win'] : ['a1', 'a2', 'a3', ...'nfud'.split('').map(k => arteEm(u.id, this.party[u.id], k).act), 'air'].flatMap(nomes).concat('guard', 'win', 'dead'));
  }
  foes() { return this.units.filter(u => u.team && !u.dead); }
  near(u, team = 1 - u.team) { let b = null; for (const q of this.units) if (q.team === team && !q.dead && (!b || Math.abs(q.x - u.x) < Math.abs(b.x - u.x))) b = q; return b; }
  allies() { return this.units.filter(u => !u.team && !u.dead); }
  begin(u, k, art) { u.act = ACT[k]; u.art = art; u.pot = 1; if (art && k !== 'supremo') { const p = this.party[u.id]; (p.uso ||= {})[k] = (p.uso[k] || 0) + 1; const g = grau(p, art); u.pot = .85 + g * .15; if (USOS.includes(p.uso[k])) this.hud.label(`${art.name} subiu para o grau ${g}!`); } u.tn = art?.c || EQ[this.party[u.id]?.arma]?.c; u.lift = u.shotd = 0; u.ak = k; u.t = 0; u.done = 0; u.conn = 0; if (art) { sfx('art'); this.ring(u.x, u.y + .8, u.tn); } else sfx('swing'); }
  ring(x, y, color, s = 2.4) { const g = glow(color, s, .9); g.position.set(x, y, .8); this.scene.add(g); this.fx.push({ o: g, t: 0, d: .35, grow: 3 }); }
  slash(u, big) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5 + u.rch * 1.4, 2.5), new THREE.MeshBasicMaterial({ map: slashT(), color: u.tn || '#ffffff', transparent: true, opacity: .95, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); m.position.set(u.x + u.face * 1.05, u.y + .95, .9); m.scale.set(u.face * (big ? 1.35 : 1), big ? 1.35 : 1, 1); m.rotation.z = u.face * (u.ak === 'a2' || u.ak === 'ascenso' ? .7 : u.ak === 'a3' || u.ak === 'raio' ? 0 : -.5); this.scene.add(m); this.fx.push({ o: m, t: 0, d: .16, grow: .6 }); }
  bolt(x, y = 0, color = '#bfeaff') { const p = [], n = 11; let X = 0; for (let i = 0; i <= n; i++) { p.push(X - .09, i * .85, 0, X + .09, i * .85, 0); X += (Math.random() - .5) * .8; } const id = []; for (let i = 0; i < n; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3), transparent: true, side: 2, depthWrite: false, fog: false })); m.position.set(x, y, .8); this.scene.add(m); this.fx.push({ o: m, t: 0, d: .28 }); this.ring(x, y + .5, color, 3); }
  spark(x, y, color = '#fff3b0', n = 7) { for (let i = 0; i < n; i++) { const g = glow(color, .3 + Math.random() * .35, 1); g.position.set(x, y, 1); this.scene.add(g); const a = Math.random() * 6.3, v = 2 + Math.random() * 5; this.fx.push({ o: g, t: 0, d: .35, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } }
  damage(a, d, pw, o = {}) {
    if (d.dead || d.inv > 0 || this.over) return false;
    let v = Math.max(1, (a.atk * pw * (.92 + Math.random() * .16) - d.def * .5) * (a.sp !== undefined ? .6 + .4 * a.sp / 100 : 1)); const from = Math.sign(a.x - d.x) || 1;
    const block = d.guard && d.face === from; if (block) { v *= .22; if (d.sp !== undefined) d.sp = Math.max(0, d.sp - 12); }
    v = Math.round(v); d.hp = Math.max(0, d.hp - v); d.flash = .09; this.stop = Math.max(this.stop, o.art || o.kb ? .07 : .045); sfx(block ? 'block' : 'hit'); this.spark(d.x + from * .3, d.y + d.h * .55 + d.fly, block ? '#9fd8ff' : a.team ? '#ff9a7a' : '#fff3b0');
    this.hud.num(d, v, block ? 'blk' : d.team ? '' : 'bad'); if (!d.team && !this.calm) this.shake = .18; this.furia = Math.min(100, this.furia + (d.team ? 1.1 : 3)); if (!a.team) { this.combo++; this.comboT = 1.7; this.best = Math.max(this.best, this.combo); }
    if (d.hp <= 0) return this.kill(d), true;
    if (block) { d.vx = -from * 2.5; return true; }
    if (d.m?.boss) { d.chain++; if (d.chain >= 16 && !d.act) { d.chain = 0; d.hurt = 1.6; d.act = null; this.hud.label(d.name.split(',')[0] + ' ficou atordoado!'); } return true; }
    if (d.act?.armor || (d.act && d.team && !o.art && d.t > d.m.wind * (d.m.armor ? 0 : .35))) return true;
    d.act = null; d.cast = null; d.hurt = d.team ? .42 : .3; d.vx = -from * (o.kb || 1.4); if (o.up) d.vy = o.up; else if (d.y > .1) d.vy = 2.6;
    if (d.team && ++d.chain >= 6) { d.chain = 0; d.inv = .7; d.vx = -from * 8; d.vy = 4; d.cd = .15; } if (!d.team) d.inv = .5; return true;
  }
  kill(d) {
    if (!d.team && this.bless.isis && !this.used) { this.used = 1; d.hp = Math.round(d.max * .4); d.inv = 1.5; d.act = d.cast = null; this.ring(d.x, d.y + 1, '#7df0c0', 6); sfx('heal'); this.hud.label('Asas de Ísis'); return; }
    if (d.m?.fase && !this.over) { const n = d.m.fase, x = d.x; d.dead = 1; d.act = null; sfx('boom'); this.stop = .5; this.shake = this.calm ? 0 : .6; for (let i = 0; i < 5; i++) this.ring(x + (Math.random() - .5) * 3, 1 + Math.random() * 2, d.m.c, 5); const u = this.inimigo(n, Math.min(6, x)); u.inv = 2; u.cd = 2; monFrames(n).aquece(['w', 's', 'h', 'w2', 's2']); this.hud.label(u.name); return; }
    d.dead = 1; d.act = null; d.cast = null; d.guard = 0; this.ring(d.x, d.y + d.h / 2, d.team ? '#bff7ff' : '#ff8080', 4); if (d.team) { sfx('boom'); if (d.m.boss) for (const q of this.foes()) if (!q.m.boss) { q.dead = 1; this.ring(q.x, 1, '#bff7ff', 3); } if (!this.foes().length) this.finish(1); return; }
    const n = this.allies().find(u => u.id !== 'iara'); if (!n) return this.finish(0); this.hud.label(`${d.name} caiu! ${d === this.hero ? n.name + ' assume.' : 'Use um Gel dourado.'}`); if (d === this.hero) { this.hero = n; n.act = null; }
  }
  finish(win) { if (this.over) return; this.over = 1; this.win = win; this.endT = 0; this.stop = .35; if (win) setTimeout(() => sfx('win'), 350); else sfx('lose'); }
  flee() { if ((this.boss && !this.fuga) || this.over) return false; this.over = 1; this.fled = 1; this.endT = 1.4; return true; }
  use(id) {
    const it = ITEMS[id]; if (!this.items[id] || this.over || this.T < (this.gelT || 0) || !this.serve(id)) return false; this.gelT = this.T + .6; this.items[id]--; sfx('heal');
    for (const u of this.units) if (!u.team) { if (u.dead && !(it.hp === 1)) continue; if (u.dead) { u.dead = 0; u.hp = 1; } if (it.hp) { const v = Math.min(u.max - u.hp, Math.round(u.max * it.hp)); u.hp += v; this.hud.num(u, v, 'heal'); } if (it.tp) { const v = Math.min(u.maxTp - u.tp, Math.round(u.maxTp * it.tp)); u.tp += v; this.hud.num(u, v + ' TP', 'tp'); } this.ring(u.x, u.y + .8, '#a7ffb0', 3); }
    return true;
  }
  /** o item faria alguma diferença agora? */
  serve(id) { const it = ITEMS[id]; return this.units.some(u => !u.team && (u.dead ? it.hp === 1 : (it.hp && u.hp < u.max) || (it.tp && u.tp < u.maxTp))); }
  supremo(u) { if (this.furia < 100 || u.act || u.y > 0 || !SUPREMO[u.id] || !this.foes().length) return false; this.furia = 0; u.inv = 3; u.vx = 0; u.guard = 0; for (const f of this.foes()) { f.act = null; f.cd = 2.6; f.vx = 0; } this.stop = .85; this.hud.corte?.(u, SUPREMO[u.id]); sfx('win'); this.begin(u, 'supremo', SUPREMO[u.id]); return true; }
  tryArt(u, k) { const a = arteEm(u.id, this.party[u.id], k); if (a.lv && this.party[u.id].lv < a.lv) { this.hud.label(a.name + ': aprende no nível ' + a.lv); return; } if (u.tp < a.tp) { this.hud.label('TP insuficiente'); sfx('no'); return; } u.tp -= a.tp; this.hud.label(a.name); this.begin(u, a.act, a); }
  player(u, dt, inp) {
    const ground = u.y <= 0 && u.vy <= 0; if (inp.hit('a')) u.buf = ['a', .25]; if (inp.hit('b')) u.buf = ['b', .25]; if (u.buf && (u.buf[1] -= dt) < 0) u.buf = null; if (inp.hit('j') && ground && !u.act && !u.hurt) { u.vy = 8.6; sfx('jump'); }
    if (inp.hit('s') && this.supremo(u)) return; u.guard = 0; if (u.hurt > 0) return; const can = !u.act || (u.t > .19 && u.conn && !u.act.art);
    if (u.buf && can) {
      const [b] = u.buf, dir = Math.abs(inp.x) > .4 ? Math.sign(inp.x) : 0;
      if (b === 'b') { u.buf = null; if (dir) u.face = dir; const k = inp.y > .5 ? 'u' : inp.y < -.5 ? 'd' : dir ? 'f' : 'n'; this.tryArt(u, k); return; }
      if (!u.act || u.ak !== 'a3') { u.buf = null; if (dir) u.face = dir; else if (!u.act) { const n = this.near(u); if (n && Math.abs(n.x - u.x) < 2.6) u.face = Math.sign(n.x - u.x) || u.face; } if (!ground) { if (!u.act) this.begin(u, 'air'); } else { this.begin(u, u.act ? (u.ak === 'a1' ? 'a2' : u.ak === 'a2' ? 'a3' : 'a1') : 'a1'); u.sp = Math.max(0, u.sp - 9); } return; }
    }
    if (u.act) return; if (inp.down('g') && ground) { u.guard = 1; u.vx = 0; const n = this.near(u); if (n) u.face = Math.sign(n.x - u.x) || 1; return; }
    if (Math.abs(inp.x) > .25) { u.face = Math.sign(inp.x); u.vx = u.face * 5.4; } else if (ground) u.vx = 0;
  }
  /** companheiros que lutam de perto */
  fighter(u, dt) {
    u.guard = 0; if (u.hurt > 0) return; if (u.act) { if (u.conn && u.t > .2 && (u.ak === 'a1' || u.ak === 'a2')) this.begin(u, u.ak === 'a1' ? 'a2' : 'a3'); return; } u.cd -= dt; const e = this.near(u); if (!e) { u.vx = 0; return; }
    const dx = e.x - u.x, g = Math.abs(dx), R = 1.35 + u.rch + e.r * .5; u.face = Math.sign(dx) || 1; const w = this.foes().find(f => f.act && !f.act.fired && Math.abs(f.x - u.x) < 4); if (w) { if (u.see !== w.act) { u.see = w.act; u.will = Math.random() < .6; } if (u.will && w.t > w.act.wind - .35) { u.guard = 1; u.vx = 0; u.face = Math.sign(w.x - u.x) || 1; return; } }
    if (g > R) { u.vx = u.face * (g > 4 ? 4.4 : 3); return; } u.vx = 0; if (u.cd > 0 || u.y > 0) return; u.cd = .7 + Math.random() * .9; if (this.auto && u === this.hero && this.supremo(u)) return; const a = arteEm(u.id, this.party[u.id], 'fund'[Math.random() * (this.party[u.id].lv >= 3 ? 4 : 3) | 0]); if (u.tp >= a.tp + 6 && Math.random() < .32) { u.tp -= a.tp; this.hud.label(a.name); this.begin(u, a.act, a); } else this.begin(u, 'a1');
  }
  iara(u, dt) {
    if (u.hurt > 0) return; const e = this.near(u);
    if (u.cast) { u.vx = 0; u.cast.t -= dt; if (Math.random() < dt * 14) this.spark(u.x + u.face * .3, .3, u.cast.color, 1); if (u.cast.t <= 0) { const c = u.cast; u.cast = null; u.cd = 1.1; u.tp -= c.tp; this.hud.label(c.name); c.go(); } return; }
    u.cd -= dt; if (!e) { u.vx = 0; return; } u.face = Math.sign(e.x - u.x) || 1; const gap = Math.abs(e.x - u.x); u.vx = 0;
    if (gap < 3 && Math.abs(u.x) < LIM - .4) u.vx = -u.face * 3.6; else if (gap > 7.5) u.vx = u.face * 3.2; if (u.cd > 0) return;
    const weak = this.allies().filter(q => q.hp < q.max * .5).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; const cast = (name, t, tp, color, go) => { u.cast = { name, t, tp, color, go }; };
    if (weak && u.tp >= 12) cast('Maré Mansa', 1.1, 12, '#a7ffb0', () => { const v = Math.min(weak.max - weak.hp, Math.round(weak.max * .38)); weak.hp += v; this.hud.num(weak, v, 'heal'); this.ring(weak.x, 1, '#a7ffb0', 4); sfx('heal'); });
    else if (u.tp >= 14 && Math.random() < .55) cast('Chuva de Brasas', 1.4, 14, '#ff9a4d', () => this.zones.push({ x: e.x, t: 0, n: 0, u }));
    else cast('Estilhaço', .55, 0, '#8fd8ff', () => { sfx('art'); this.shoot(u, { v: 11, p: .9, color: '#8fd8ff', s: .9 }); u.tp = Math.min(u.maxTp, u.tp + 2); });
  }
  shoot(u, o) { const g = new THREE.Group(), y = u.y + (o.y ?? .9) + u.fly * .5; if (o.blade) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: slashT(), color: o.color, transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); m.scale.x = u.face; g.add(m); } g.add(glow(o.color, o.s * 1.6, .9)); g.position.set(u.x + u.face * .8, y, .7); this.scene.add(g); this.shots.push({ o: g, u, dir: u.face, life: 1.6, seen: new Set(), ...o, vy: o.vy || 0 }); }
  foeAI(u, dt) {
    const m = u.m; if (u.hurt > 0) return; u.aim ??= Math.random(); const al = this.allies(), ot = al.filter(q => q !== this.hero), e = ot.length && (this.hero.dead || u.aim < Math.min(.5, ot.length * .24)) ? ot[Math.floor(u.aim * 97) % ot.length] : this.hero; if (!al.length) return;
    if (u.act) {
      const a = u.act; u.t += dt; if (!a.fired && u.t >= a.wind) { a.fired = 1; a.fire(); } if (a.fired && a.tick) a.tick(dt); if (u.t > a.wind + a.rec) { u.act = null; u.cd = (.5 + Math.random() * 1.1) * (m.boss && u.hp < u.max * .5 ? .55 : 1); u.aim = Math.random(); } return;
    }
    u.cd -= dt; const dx = e.x - u.x, g = Math.abs(dx); u.face = Math.sign(dx) || u.face;
    if (g > m.reach * .8) u.vx = u.face * m.spd * (u.cd < 0 ? 1.5 : .7); else u.vx = 0; if (u.cd > 0 || g > m.reach) return;
    const strike = (r, p, o = {}) => { for (const q of this.units) if (!q.team && !q.dead) { const D = (q.x - u.x) * u.face; if (D > -(o.back || .3) && D < r && q.y < (o.high || 1.9)) this.damage(u, q, p, { kb: o.kb || 3, up: o.up }); } }; u.vx = 0; u.t = 0; this.hud.warn(u);
    if (m.kind === 'hop') u.act = { wind: m.wind, rec: .55, fire: () => { u.vy = 5; u.vx = u.face * 5.5; u.hitOnce = 0; }, tick: () => { if (!u.hitOnce && Math.abs(e.x - u.x) < .95 && Math.abs(e.y - u.y) < 1.2) { u.hitOnce = 1; this.damage(u, e, 1, { kb: 3 }); } } };
    else if (m.kind === 'claw') u.act = { wind: m.wind, rec: .5, fire: () => { u.vx = u.face * 3; sfx('swing'); strike(2.3, 1.1); } };
    else if (m.kind === 'zap') u.act = { wind: m.wind, rec: .6, fire: () => { sfx('zap'); this.shoot(u, { v: 6.5, p: 1, color: m.c || '#d68bff', s: .9, y: .7 }); } };
    else if (m.golpes && Math.random() < .4 && this.especial(u, m, e, strike)) { }
    else { const r = Math.random(), low = u.hp < u.max * .5; if (r < .5) { u.pose = 'a'; u.act = { wind: m.wind, rec: .6, fire: () => { sfx('swing'); strike(4, 1, { kb: 6 }); } }; } else if (r < .8 || !low) { u.pose = 'b'; u.act = { wind: 1, rec: .8, fire: () => { sfx('boom'); if (!this.calm) this.shake = .4; strike(2.6, 1.2, { high: 1, up: 5 }); for (const s of [-1, 1]) this.shoot({ ...u, face: s }, { u, v: 7, p: .8, color: m.c || '#ffb35c', s: 1.3, y: .4, low: 1 }); } }; } else { u.pose = 'b'; this.hud.label(m.sup); u.act = { wind: 1.2, rec: 1.2, fire: () => { sfx('fire'); for (let i = 0; i < 5; i++) this.shoot({ ...u, x: e.x - 4 + i * 2, y: 7 + i * .7, face: 1 }, { u, v: 0, vy: -7, p: .7, color: m.c, s: 1.2 }); } }; } }
  }
  /** ataques próprios de cada chefe: rajada, salto com tremor e chamado */
  especial(u, m, e, strike) {
    let g = m.golpes[Math.random() * m.golpes.length | 0]; if (g === 'invoca' && ((u.chamou || 0) > 1 || u.hp > u.max * (u.chamou ? .4 : .75) || this.foes().length > 1)) g = m.golpes[0]; if (g === 'invoca' && u.hp > u.max * .75) return false; u.pose = 'b';
    if (g === 'laser') { let n = 0, t = 0; u.act = { wind: .85, rec: 1.3, fire: () => { t = 0; }, tick: dt => { t -= dt; if (t <= 0 && n < 3) { t = .32; n++; sfx('zap'); this.shoot(u, { v: 9, p: .7, color: m.c, s: 1.2, y: .55 }); } } }; }
    else if (g === 'salto') { let v = 0, no = 1; u.act = { wind: .6, rec: 1.7, fire: () => { u.vy = 11; v = Math.max(-9, Math.min(9, e.x - u.x)); sfx('jump'); }, tick: () => { if (no && u.y > 0) u.vx = v; if (no && u.vy <= 0 && u.y <= 0) { no = 0; u.vx = 0; sfx('boom'); if (!this.calm) this.shake = .45; this.ring(u.x, .5, m.c, 6); strike(3, 1.25, { back: 3, high: .9, up: 5 }); } } }; }
    else { u.chamou = (u.chamou || 0) + 1; this.hud.label(`${m.name.split(',')[0]} chamou reforços!`); u.act = { wind: .9, rec: .8, fire: () => { sfx('art'); for (const s of [-1.8, 1.8]) { const q = this.inimigo(m.cria, Math.max(-LIM, Math.min(LIM, u.x + s)), 1); q.hp = q.max = Math.round(q.max * .5); q.cd = 1; this.ring(q.x, 1, m.c, 4); } } }; }
    return true;
  }
  update(dt, inp) {
    this.T += dt; if (this.stop > 0) { this.stop -= dt; this.animate(0); return; } if (this.intro > 0) { this.intro -= dt; this.animate(dt); return; }
    if (this.over) { this.endT += dt; for (const u of this.units) { u.vx *= .8; } if (this.endT > 1.7 && !this.sent) { this.sent = 1; this.sync(); this.onEnd(this); } }
    else { const h0 = this.hero; if (this.auto && !(Math.abs(inp.x) > .3)) { if (inp.hit('s')) this.supremo(h0); if (h0.id !== 'iara') this.fighter(h0, dt); if (this.allies().some(u => u.hp < u.max * .35)) this.use('gelM'); if (this.units.some(u => !u.team && u.dead)) this.use('gelG'); } else this.player(h0, dt, inp); for (const u of this.allies()) if (u !== this.hero) u.id === 'iara' ? this.iara(u, dt) : this.fighter(u, dt); for (const u of this.foes()) this.foeAI(u, dt); }
    if ((this.comboT -= dt) < 0) this.combo = 0;
    for (const u of this.units) {
      if (u.hurt > 0 && (u.hurt -= dt) <= 0) { u.hurt = 0; if (u.team && !u.m.boss) u.cd = Math.min(u.cd, .25); } u.inv = Math.max(0, u.inv - dt); u.flash -= dt; if (u.sp !== undefined && !u.act && !u.guard) u.sp = Math.min(100, u.sp + dt * 32); if (u === this.hero && this.combo) u.tp = Math.min(u.maxTp, u.tp + dt * 2.4);
      if (u.act && !u.team) { const a = u.act; u.t += dt; if (u.y <= 0) u.vx = 0; if (a.mv && u.t > a.mv[0] && u.t < a.mv[1]) { const n = this.near(u); u.vx = n && (n.x - u.x) * u.face > 0 && Math.abs(n.x - u.x) < 1.1 && u.ak !== 'raio' ? 0 : u.face * a.mv[2]; } if (a.vy && !u.lift && u.t > a.vy[0]) { u.lift = 1; u.vy = a.vy[1]; } if (a.shot && (u.shotd || 0) < (a.tiros?.length || 1) && u.t > (a.tiros || [a.shot])[u.shotd || 0]) { u.shotd = (u.shotd || 0) + 1; if (a.tiros) sfx('swing'); this.shoot(u, { v: 12, p: (a.tiros ? 1.05 : 1.7) * (u.pot || 1), color: u.tn, s: 1, blade: 1, art: 1 }); }
        while (a.h && u.done < a.h.length && u.t >= a.h[u.done].t) { const h = a.h[u.done++]; if (h.boom) { this.ring(u.x, 1.2, u.tn, 7); if (u.art.ice) for (let i = 0; i < 16; i++) this.spark(u.x + (Math.random() - .5) * 5, .4, '#dff6ff', 1); sfx('boom'); if (!this.calm) this.shake = .3; } else this.slash(u, h.kb); for (const q of this.foes()) { const D = (q.x - u.x) * u.face; if (D < h.x + u.rch + q.r * .6 && D > -(h.back || .5) - q.r * .5 && Math.abs(q.y - u.y) < (h.y || 1.8) + q.h * .3) if (this.damage(u, q, h.p * (u.pot || 1) * (u === this.hero ? 1 : .55), h)) { u.conn = 1; if (h.boom && u.art.ice && !q.m.boss && !q.dead) { q.hurt = 1.8; q.ice = 1.8; } if (h.boom && u.art.drain && !u.dead) { const v = Math.min(u.max - u.hp, Math.round(u.atk * u.art.drain)); if (v > 0) { u.hp += v; this.hud.num(u, v, 'heal'); } } if (u.ak === 'a3' && this.bless.thor) { this.bolt(q.x, q.y); sfx('zap'); this.damage(u, q, u === this.hero ? .7 : .35, { art: 1 }); } } } }
        if (u.act && u.t >= a.d) { u.act = null; } if (!u.act) u.lift = u.shotd = 0; }
      else if (!u.team) u.lift = u.shotd = 0;
      u.vy -= G * dt; u.y += u.vy * dt; if (u.y <= 0) { u.y = 0; u.vy = Math.max(0, u.vy); } if (u.hurt > 0 || (u.team && u.act)) u.vx *= Math.pow(.02, dt); u.x = Math.max(-LIM, Math.min(LIM, u.x + u.vx * dt));
    }
    for (const u of this.foes()) for (const q of this.foes()) if (u !== q && Math.abs(u.x - q.x) < .9) u.x += (u.x > q.x || (u.x === q.x && u.z > q.z) ? 1 : -1) * dt * .9;
    this.shots = this.shots.filter(s => { s.life -= dt; s.o.position.x += s.dir * s.v * dt; s.o.position.y += s.vy * dt; if (s.o.position.y < .1 && s.vy) { this.spark(s.o.position.x, .2, s.color); s.life = 0; } if (!this.over) for (const q of this.units) if (q.team !== s.u.team && !q.dead && !s.seen.has(q) && Math.abs(q.x - s.o.position.x) < q.r + .45 && s.o.position.y > q.y - .3 && s.o.position.y < q.y + q.h + q.fly + .4) { s.seen.add(q); this.damage({ ...s.u, x: s.o.position.x - s.dir }, q, s.p, { kb: 2.5, art: s.art }); if (!s.blade) s.life = 0; } if (s.life <= 0) { this.scene.remove(s.o); s.o.traverse(q => { q.material?.dispose(); if (q.isMesh) q.geometry.dispose(); }); return false; } return true; });
    this.zones = this.zones.filter(z => { z.t += dt; if (z.t > z.n * .16) { z.n++; const x = z.x + (Math.random() - .5) * 2.4; this.ring(x, .6, '#ff9a4d', 2.2); this.spark(x, .4, '#ffd27a', 5); if (z.n === 1) sfx('fire'); if (z.n % 2) for (const q of this.foes()) if (Math.abs(q.x - z.x) < 1.8) this.damage(z.u, q, .75, { art: 1 }); } return z.n < 7 && !this.over; });
    this.animate(dt);
  }
  sync() { for (const u of this.units) if (!u.team) { const p = this.party[u.id]; p.hp = Math.max(u.dead ? 1 : u.hp, 1); p.tp = Math.round(u.tp); } }
  animate(dt) {
    TIME.value = this.wt = (this.wt || 0) + dt; for (const a of this.scene.userData.anim) a(dt, this.wt);
    this.fx = this.fx.filter(f => { f.t += dt; const k = f.t / f.d; if (k >= 1) { this.scene.remove(f.o); f.o.material.dispose(); if (f.o.isMesh) f.o.geometry.dispose(); return false; } f.o.material.opacity = 1 - k; if (f.grow) f.o.scale.multiplyScalar(1 + f.grow * dt); if (f.vx !== undefined) { f.o.position.x += f.vx * dt; f.o.position.y += f.vy * dt; f.vy -= 9 * dt; } return true; });
    for (const u of this.units) {
      const s = u.spr; u.bob += dt; let k; const w = 2 + Math.sin(u.bob * 4.2) * 2, n = Math.round(w), i = (u.bob * 7 | 0) % 6;
      if (!u.team) { if (u.dead) k = 'dead'; else if (this.over && this.win && this.endT > .3) k = 'win'; else if (u.act) k = key(u.act.f, u.t); else if (u.hurt > 0) k = 'hurt'; else if (u.guard) k = 'guard'; else if (u.cast) k = (u.bob * 5 | 0) % 2 ? 'cast' : 'castB'; else if (u.y > .05) k = u.vy > 0 ? 'jump' : 'fall'; else if (Math.abs(u.vx) > .5) k = 'run' + (u.bob * 13 | 0) % 8; else k = n === 0 ? 'idle' : n === 4 ? 'idleB' : 'idle>idleB:' + n; if (k.startsWith('idle') && u.bob % 3.9 < .12) k += '~'; }
      else { const b = u.pose === 'b' ? '2' : ''; k = u.dead ? 'x' : u.hurt > 0 ? 'h' : u.act ? (u.act.fired ? 's' : 'w') + (u.m.boss ? b : '') : 'i' + i; }
      s.setFrame(k); s.scale.x = u.team ? -u.face : u.face; s.position.set(u.x, u.y + u.fly + (u.fly ? Math.sin(u.bob * 2) * .12 : 0), u.z); const c = u.flash > 0 ? 2.3 : u.team && u.act && !u.act.fired && (u.t * 14 | 0) % 2 ? 1.7 : 1; u.ice = Math.max(0, (u.ice || 0) - dt); s.material.color.copy(s.userData.tint).multiplyScalar(c); if (u.ice) s.material.color.multiply(ICE);
      if (u.team && u.dead) { s.material.alphaTest = .02; s.castShadow = false; s.material.opacity = Math.max(0, (s.material.opacity || 0) - dt * 1.8); u.shadow.visible = false; } u.shadow.position.set(u.x, .02, u.z - .05); u.shadow.scale.setScalar(Math.max(.4, 1 - u.y * .12)); s.visible = !(u.inv > 0 && !u.team && !u.dead && (this.T * 18 | 0) % 2);
    }
    this.shake = Math.max(0, this.shake - dt); this.hud.update(this, dt);
  }
  view(aspect, portrait) {
    const h = this.hero, e = this.near(h, 1) || h, need = Math.max(portrait ? (this.boss ? 7.8 : 7) : 9.5, Math.min(16, Math.abs(h.x - e.x) + (portrait ? (this.boss ? 5 : 3.9) : 6.5))), tan = Math.tan(Math.PI / 12), dist = Math.max(this.boss ? 14.5 : 12.5, need / (2 * tan * aspect)), z = this.dist = this.dist ? this.dist + (dist - this.dist) * .05 : dist * (this.intro > .5 ? .8 : 1);
    this.camX += (Math.max(-5, Math.min(5, (h.x + e.x) / 2)) - this.camX) * .07; const s = this.shake * .35; this.scene.fog.near = z + 5; this.scene.fog.far = z + 52; this.cam.aspect = aspect; this.cam.position.set(this.camX + (Math.random() - .5) * s, 2.5 - (portrait ? .3 : 0) + (Math.random() - .5) * s, z); this.cam.lookAt(this.cam.position.x, portrait ? 2.5 : 1.7, 0); this.cam.updateProjectionMatrix(); return this.cam;
  }
}
