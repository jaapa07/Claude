// Combate lateral em tempo real, para até quatro heróis.
import * as THREE from 'three';
import { makeSprite, personFrames, monFrames, esvazia } from './sprites.js';
import { glow, slashT, TIME } from './art.js';
import { arena } from './arena.js';
import { MONS, ITEMS, NAMES } from './data.js';
import { sfx } from './audio.js';
import { EQ, bonus } from './equipo.js';
import { ficha, DUPLAS, par, nivelLaco } from './combate.js';
import { efeitoTitulo } from './titulos.js';
import { aura, temAura } from './aura.js';

export const IDS = ['teo', 'iara', 'sigrun', 'anubis'];
const ST = { teo: [420, 46, 50, 6, 34, 5, 10, 2], iara: [300, 34, 80, 9, 30, 5, 7, 1.6], sigrun: [380, 42, 56, 7, 33, 5, 9, 1.8], anubis: [440, 44, 54, 6, 35, 5.2, 11, 2] };
/** p: ficha do herói, com o que ele está usando */
export const stats = (who, lv, p) => { const s = ST[who], b = bonus(p), t = efeitoTitulo(p); return { hp: Math.round((s[0] + lv * s[1] + b.hp) * (1 + (t.hp || 0))), tp: Math.round((s[2] + lv * s[3] + b.tp) * (1 + (t.tp || 0))), atk: (s[4] + lv * s[5] + b.atk) * (1 + (t.atk || 0)), def: (s[6] + lv * s[7] + b.def) * (1 + (t.def || 0)) }; };
/** ficha de uma criatura no nível nv (sem nível, vale a ficha original) */
export const escala = (m, nv) => !nv ? m : { ...m, hp: m.hp * (.55 + .105 * nv) * (m.boss ? 1.5 : 1.25), atk: m.atk * (m.boss ? 1.98 + .21 * nv : .68 + .1564 * nv), def: m.def * (.5 + .07 * nv), xp: Math.round(m.xp * (40 + 45 * nv) / 265), gold: Math.round(m.gold * (.6 + .1 * nv)) };
/** tranquilo, normal, difícil, lenda; chefe = força dos chefes, que já batem pesado no normal */
export const DIF = [{ atk: .7, chefe: .6, hp: .85, ganho: 1 }, { atk: 1, chefe: 1, hp: 1, ganho: 1 }, { atk: 1.35, chefe: 1.12, hp: 1.3, ganho: 1.25 }, { atk: 1.75, chefe: 1.25, hp: 1.55, ganho: 1.5 }];
const mv = (n, f, u, d) => ({ n: { act: 'lamina', tp: 7, key: 'Arte', ...n }, f: { act: 'raio', tp: 10, key: 'Frente + Arte', ...f }, u: { act: 'ascenso', tp: 10, key: 'Cima + Arte', ...u }, d: { act: 'farol', tp: 20, key: 'Baixo + Arte', lv: 3, ...d } });
export const ARTS = {
  teo: mv({ name: 'Lâmina da Maré', el: 'agua', c: '#6fe6ff', desc: 'Onda cortante que atravessa a arena.' }, { name: 'Estocada do Cais', el: 'raio', c: '#ffe27a', desc: 'Investida com três acertos.' }, { name: 'Salto da Gaivota', el: 'agua', c: '#ffb0d0', desc: 'Golpe ascendente que lança o inimigo.' }, { name: 'Clarão do Farol', el: 'luz', c: '#ffe28a', desc: 'Explosão de luz em volta de Téo.' }),
  sigrun: mv({ name: 'Lança Boreal', el: 'gelo', c: '#bfe9ff', desc: 'Atira uma lança de gelo.' }, { name: 'Voo da Valquíria', el: 'raio', c: '#9fc8ff', desc: 'Investida com três acertos e muito alcance.' }, { name: 'Asas de Valhalla', el: 'luz', c: '#ffffff', desc: 'Sobe cortando o ar.' }, { name: 'Nevasca de Fimbul', el: 'gelo', c: '#8fdcff', desc: 'Explosão de gelo que congela inimigos comuns.', ice: 1 }),
  anubis: mv({ name: 'Areia Cortante', el: 'fogo', c: '#ffd06a', desc: 'Foice de areia que atravessa a arena.' }, { name: 'Passo do Chacal', el: 'sombra', c: '#b98cff', desc: 'Atravessa os inimigos com três cortes.' }, { name: 'Ascensão do Ka', el: 'luz', c: '#7df0c0', desc: 'Ergue o inimigo e corta no ar.' }, { name: 'Peso do Coração', el: 'sombra', c: '#b57bff', desc: 'Julgamento em volta de Anúbis, que rouba vida.', drain: .5 }),
  iara: { n: { act: 'cristal', tp: 5, key: 'Arte', name: 'Estilhaço', el: 'gelo', c: '#8fd8ff', desc: 'Três cristais de gelo em leque.' }, f: { act: 'brasas', tp: 14, key: 'Frente + Arte', name: 'Chuva de Brasas', el: 'fogo', c: '#ff9a4d', desc: 'Faz chover fogo em cima do inimigo mais perto.' }, u: { act: 'mare', tp: 16, key: 'Cima + Arte', name: 'Maré Mansa', el: 'agua', c: '#a7ffb0', desc: 'Cura o grupo inteiro em 22% do HP.' }, d: { act: 'trovoada', tp: 20, key: 'Baixo + Arte', lv: 3, name: 'Trovoada', el: 'raio', c: '#ffe14d', desc: 'Um raio em cada inimigo, até nos que voam.' } },
};
const mv2 = (n, f, u, d) => ({ n: { act: 'tripla', tp: 14, key: 'Arte', lv: 12, ...n }, f: { act: 'turb', tp: 20, key: 'Frente + Arte', lv: 17, ...f }, u: { act: 'queda', tp: 20, key: 'Cima + Arte', lv: 22, ...u }, d: { act: 'ruina', tp: 38, key: 'Baixo + Arte', lv: 30, ...d } });
/** segunda arte de cada direção: aprende mais tarde e escolhe no menu */
export const ARTS2 = {
  teo: mv2({ name: 'Maré Tripla', el: 'agua', c: '#6fe6ff', desc: 'Três ondas cortantes, uma atrás da outra.' }, { name: 'Corrente de Retorno', el: 'raio', c: '#ffe27a', desc: 'Investida longa com cinco acertos.' }, { name: 'Queda do Albatroz', el: 'agua', c: '#ffb0d0', desc: 'Sobe e despenca em cima de todos.' }, { name: 'Três Faróis', el: 'luz', c: '#ffe28a', desc: 'Três explosões de luz seguidas.' }),
  sigrun: mv2({ name: 'Chuva de Lanças', el: 'gelo', c: '#bfe9ff', desc: 'Três lanças de gelo em sequência.' }, { name: 'Cavalgada das Valquírias', el: 'raio', c: '#9fc8ff', desc: 'Investida longa com cinco acertos.' }, { name: 'Martelo do Céu', el: 'luz', c: '#ffffff', desc: 'Sobe e despenca em cima de todos.' }, { name: 'Fimbulvetr', el: 'gelo', c: '#8fdcff', desc: 'O grande inverno: três explosões que congelam.', ice: 1 }),
  anubis: mv2({ name: 'Três Areias', el: 'fogo', c: '#ffd06a', desc: 'Três foices de areia em sequência.' }, { name: 'Dança dos Chacais', el: 'sombra', c: '#b98cff', desc: 'Investida longa com cinco cortes.' }, { name: 'Queda da Pena', el: 'luz', c: '#7df0c0', desc: 'Sobe e desce, mais pesado do que parece.' }, { name: 'Julgamento Final', el: 'sombra', c: '#b57bff', desc: 'Três explosões que roubam vida.', drain: .35 }),
  iara: { n: { act: 'aurora', tp: 14, key: 'Arte', lv: 12, name: 'Lança de Aurora', el: 'luz', c: '#fff3b8', desc: 'Raios de luz que atravessam a arena inteira.' }, f: { act: 'sol', tp: 24, key: 'Frente + Arte', lv: 17, name: 'Sol Caído', el: 'fogo', c: '#ff7a2c', desc: 'Um pequeno sol despenca e explode.' }, u: { act: 'cheia', tp: 34, key: 'Cima + Arte', lv: 22, name: 'Maré Cheia', el: 'agua', c: '#8ff0c0', desc: 'Cura 45% do HP do grupo e tira veneno e frio.' }, d: { act: 'diluvio', tp: 40, key: 'Baixo + Arte', lv: 30, name: 'Dilúvio', el: 'agua', c: '#6fc8ff', desc: 'Cinco ondas acertam todos os inimigos.' } },
};
/** golpe supremo: precisa da barra de fúria cheia */
export const SUPREMO = { iara: { name: 'A Voz da Maré', c: '#8ff0e0', el: 'agua' }, teo: { name: 'Luz do Primeiro Sol', c: '#ffe28a', el: 'luz' }, sigrun: { name: 'Ragnarök', c: '#9fdcff', el: 'gelo' }, anubis: { name: 'Quarenta e Dois Juízes', c: '#c98cff', el: 'sombra' } };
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
const reza = (d, magia) => ({ f: [[0, 'idle'], [.1, 'cast'], [.25, 'castB'], [.4, 'cast'], [d * .55, 'castB'], [d * .7, 'win'], [d, 'win']], d, magia, art: 1 });
Object.assign(ACT, {
  dupla: { f: [[0, 'idle'], [.15, 'w1'], [.3, 's1'], [.5, 'w2'], [.65, 's2'], [.9, 'w3'], [1.05, 's3'], [1.5, 's3'], [1.8, 'win']], d: 1.8, h: Array.from({ length: 7 }, (_, i) => ({ t: .4 + i * .15, x: 20, back: 20, y: 9, p: i === 6 ? 1.7 : .55, up: i === 6 ? 6 : 0, kb: i === 6 ? 6 : 0, art: 1, boom: i % 3 === 0 })), armor: 1, art: 1 },
  cristal: reza(.62, [.3]), brasas: reza(.85, [.5]), mare: reza(.95, [.6]), trovoada: reza(1, [.6]), aurora: reza(.85, [.35, .5, .65]), sol: reza(1.15, [.7]), cheia: reza(1.25, [.8]), diluvio: reza(1.5, [.5, .68, .86, 1.04, 1.22]),
});
/** golpes comuns da Iara: orbes de luz, de longe */
const orbe = (d, p, t = .1) => ({ f: [[0, 'cast'], [t, 'castB'], [d * .7, 'castB'], [d, 'idle']], d, shot: t, orbe: p }), IACT = { a1: orbe(.32, .8), a2: orbe(.32, .85), a3: orbe(.5, 1.5, .16), air: orbe(.34, .9) };
const key = (F, t) => { for (let i = 0; i < F.length - 1; i++) { const [a, p] = F[i], [b, q] = F[i + 1]; if (t < b) { if (p === q) return p; const n = Math.min(4, Math.round((t - a) / (b - a) * 4)); return n === 0 ? p : n === 4 ? q : `${p}>${q}:${n}`; } } return F[F.length - 1][1]; };
const G = 22, LIM = 9.5, ICE = new THREE.Color('#7fc8ff'), ROXO = new THREE.Color('#c79bff');

export class Battle {
  constructor({ party, lead, bless, items, foes, theme, hud, calm, boss, fuga, dif = 1, nv, furia = 0, auto, lacos, prato, sabe, onEnd }) {
    const D = DIF[dif]; Object.assign(this, { D, nv, furia, auto, party, items, hud, calm, boss, fuga, onEnd, bless: bless || {}, lacos: lacos || {}, prato, sabe: sabe || {}, conta: { aparo: 0, esquiva: 0, fraco: 0, combo: 0, quebra: 0, dupla: 0, supremo: 0, gel: 0, quedas: 0 }, lento: 0, dupT: 0, dupCd: 0, ritmo: [1.25, 1, .8, .7][dif] * [1, 1, 1, .92, .82][IDS.filter(q => party[q]?.on).length] }); this.scene = arena(theme);
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 80); this.units = []; this.shots = []; this.fx = []; this.stop = 0; this.shake = 0; this.combo = 0; this.comboT = 0; this.best = 0; this.T = 0; this.intro = 1.1; this.over = 0; this.zones = [];
    const alto = innerWidth < innerHeight ? .62 : 1; /* em pé, todos começam mais perto */ const team = [lead, ...IDS.filter(q => q !== lead)].filter(q => party[q]?.on), k = this.kh = [1, 1, 1, 1.4, 1.75][team.length] * D.hp, tint = this.tint = { norte: '#e9f0ff', santuario: '#d3e4ff', sol: '#fff2dc' }[theme];
    team.forEach((id, i) => { const p = party[id], s = stats(id, p.lv, p), back = id === 'iara'; this.add({ id, team: 0, name: NAMES[id], spr: makeSprite(personFrames(id), 'idle', { tint }), x: (back ? -5.2 : -2.9 - i * 1.15) * alto, z: [.3, -.35, .75, -.8][i], face: 1, max: s.hp, hp: Math.max(p.hp, 1), maxTp: s.tp, tp: p.tp, sp: 100, atk: s.atk, def: s.def, h: 2, rch: { sigrun: .6, anubis: .15 }[id] || 0, cd: .8 + i * .4 }); const u = this.units[this.units.length - 1], t = efeitoTitulo(p); u.tit = t; u.atk *= 1 + (prato?.atk || 0); u.def *= 1 + (prato?.def || 0); });
    foes.forEach((id, i) => this.inimigo(id, (3 + i * 1.8 * (foes.length > 3 ? .8 : 1)) * alto + (MONS[id].boss ? 1.2 * (1 - alto) : 0), i));
    this.hero = this.units[0]; this.camX = 0; hud.start(this); this.aquece();
  }
  inimigo(id, x, i = 0) { const m = escala(MONS[id], this.nv), F = ficha(id), chefe = m.boss || this.boss, hp = Math.round(m.hp * this.kh * (chefe ? 1 : 1.3)); this.add({ id, team: 1, m, name: m.name, spr: makeSprite(monFrames(id), 'i0', { tint: m.cor || this.tint }), x, z: -.2 - i * .3 + (i % 2) * .7, face: -1, max: hp, hp, atk: m.atk * (chefe ? this.D.chefe : this.D.atk * 1.45), def: m.def, h: m.h, fly: m.fly || 0, cd: .7 + i * .7, F, J: F.jeito, voa: F.jeito.has('voa'), esc: F.jeito.has('escudo') ? 6 : 0, tonto: 26 }); return this.units[this.units.length - 1]; }
  add(u) {
    u.fly ||= 0; Object.assign(u, { y: 0, vx: 0, vy: 0, st: 'idle', act: null, t: 0, hurt: 0, inv: 0, chain: 0, flash: 0, bob: Math.random() * 6 }); u.r = u.m?.boss ? 1.3 : .5;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(u.r * 1.28, 28).rotateX(-Math.PI / 2 + .5), new THREE.MeshBasicMaterial({ color: '#0a1530', transparent: true, opacity: .32, depthWrite: false })); u.shadow = sh; u.spr.renderOrder = 5 + u.z; u.spr.scale.y = 1; this.scene.add(u.spr, sh); this.units.push(u); if (u.team && u.m.boss && temAura(u.id)) { u.aura = aura(u.id); this.scene.add(u.aura.g); }
  }
  /** adianta os desenhos da luta: primeiro o básico de todos, depois os golpes de quem é comandado e os dos companheiros */
  aquece() {
    esvazia(); const nomes = k => { const F = ACT[k].f, o = []; for (let i = 0; i < F.length - 1; i++) { const a = F[i][1], b = F[i + 1][1]; if (a === b) o.push(a); else o.push(a, ...[1, 2, 3].map(n => `${a}>${b}:${n}`), b); } return o; }, meus = this.units.filter(u => !u.team);
    for (const u of this.units) if (u.team) monFrames(u.id).aquece(['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'w', 's', 'h', 'x', ...(u.m.boss ? ['w2', 's2'] : [])]);
    for (const u of meus) personFrames(u.id).aquece(['idle', ...[1, 2, 3].map(n => 'idle>idleB:' + n), 'idleB', ...Array.from({ length: 8 }, (_, i) => 'run' + i), 'hurt', 'idle~']);
    for (const u of meus) personFrames(u.id).aquece(u.id === 'iara' ? ['cast', 'castB', 'win', 'guard', 'jump', 'fall', 'dead'] : ['a1', 'a2', 'a3', ...'nfud'.split('').map(k => arteEm(u.id, this.party[u.id], k).act), 'air'].flatMap(nomes).concat('guard', 'win', 'dead'));
  }
  foes() { return this.units.filter(u => u.team && !u.dead); }
  near(u, team = 1 - u.team) { let b = null; for (const q of this.units) if (q.team === team && !q.dead && (!b || Math.abs(q.x - u.x) < Math.abs(b.x - u.x))) b = q; return b; }
  allies() { return this.units.filter(u => !u.team && !u.dead); }
  begin(u, k, art) { u.act = (u.id === 'iara' && IACT[k]) || ACT[k]; u.art = art; u.pot = 1; if (art && k !== 'supremo' && k !== 'dupla') { const p = this.party[u.id]; (p.uso ||= {})[k] = (p.uso[k] || 0) + 1; const g = grau(p, art); u.pot = .85 + g * .15; if (USOS.includes(p.uso[k])) this.hud.label(`${art.name} subiu para o grau ${g}!`); } u.tn = art?.c || EQ[this.party[u.id]?.arma]?.c; u.lift = u.shotd = u.mag = 0; u.ak = k; u.t = 0; u.done = 0; u.conn = 0; if (art) { sfx('art'); this.ring(u.x, u.y + .8, u.tn); } else sfx('swing'); }
  ring(x, y, color, s = 2.4) { const g = glow(color, s, .9); g.position.set(x, y, .8); this.scene.add(g); this.fx.push({ o: g, t: 0, d: .35, grow: 3 }); }
  slash(u, big) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5 + u.rch * 1.4, 2.5), new THREE.MeshBasicMaterial({ map: slashT(), color: u.tn || '#ffffff', transparent: true, opacity: .95, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); m.position.set(u.x + u.face * 1.05, u.y + .95, .9); m.scale.set(u.face * (big ? 1.35 : 1), big ? 1.35 : 1, 1); m.rotation.z = u.face * (u.ak === 'a2' || u.ak === 'ascenso' ? .7 : u.ak === 'a3' || u.ak === 'raio' ? 0 : -.5); this.scene.add(m); this.fx.push({ o: m, t: 0, d: .16, grow: .6 }); }
  bolt(x, y = 0, color = '#bfeaff') { const p = [], n = 11; let X = 0; for (let i = 0; i <= n; i++) { p.push(X - .09, i * .85, 0, X + .09, i * .85, 0); X += (Math.random() - .5) * .8; } const id = []; for (let i = 0; i < n; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3), transparent: true, side: 2, depthWrite: false, fog: false })); m.position.set(x, y, .8); this.scene.add(m); this.fx.push({ o: m, t: 0, d: .28 }); this.ring(x, y + .5, color, 3); }
  spark(x, y, color = '#fff3b0', n = 7) { for (let i = 0; i < n; i++) { const g = glow(color, .3 + Math.random() * .35, 1); g.position.set(x, y, 1); this.scene.add(g); const a = Math.random() * 6.3, v = 2 + Math.random() * 5; this.fx.push({ o: g, t: 0, d: .35, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } }
  damage(a, d, pw, o = {}) {
    if (d.esq > 0 && a.team && !d.perf && !this.over) { this.perfeita(d); return false; }
    if (d.dead || d.inv > 0 || d.some || this.over) return false;
    let v = Math.max(1, (a.atk * pw * (.92 + Math.random() * .16) - d.def * .5) * (a.sp !== undefined && !(o.art && a.id === 'iara') ? .6 + .4 * a.sp / 100 : 1)); const from = Math.sign(a.x - d.x) || 1;
    const fraco = d.team && o.el && d.F.fraco === o.el, forte = d.team && o.el && d.F.forte === o.el, cmd = a === this.hero || a.x0 === this.hero; if (fraco) v *= 1.5 + (a.tit?.fraco || 0); else if (forte) v *= .6; if (a.forca > 0) v *= 1.5;
    if (fraco) { if (!this.sabe[d.id]) { this.sabe[d.id] = 1; this.hud.label(`Fraqueza descoberta: ${d.name.split(',')[0]}`); } if (cmd) this.conta.fraco++; }
    const block = d.guard && d.face === from; if (block && d.gT !== undefined && this.T - d.gT < .24 && a.team) { this.apara(d, a, from); return false; }
    if (block) { v *= .22; if (d.sp !== undefined) d.sp = Math.max(0, d.sp - 12); }
    // escudo: defende de frente enquanto não ataca, até a defesa quebrar
    if (d.esc > 0 && !d.act && d.hurt <= 0 && d.face === from) { d.esc -= o.art ? 2 : 1; if (fraco) d.esc--; if (d.esc <= 0) { d.hurt = 2; d.chain = 0; d.esc = 7; this.hud.label('Defesa quebrada!'); sfx('boom'); this.ring(d.x, 1, '#9fd8ff', 5); this.abreDupla(d); } else { v = Math.max(1, Math.round(v * .18)); d.hp = Math.max(1, d.hp - v); this.hud.num(d, v, 'blk'); sfx('block'); this.spark(d.x + from * .5, d.y + d.h * .5, '#9fd8ff'); d.vx = -from; this.combo++; this.comboT = 1.2; return true; } }
    v = Math.round(v); d.hp = Math.max(0, d.hp - v); d.flash = .09; this.stop = Math.max(this.stop, fraco ? .09 : o.art || o.kb ? .07 : .045); sfx(block ? 'block' : 'hit'); this.spark(d.x + from * .3, d.y + d.h * .55 + d.fly, block ? '#9fd8ff' : a.team ? '#ff9a7a' : fraco ? '#ffe14d' : '#fff3b0', fraco ? 14 : 7);
    this.hud.num(d, v, block ? 'blk' : d.team ? (fraco ? 'fraco' : forte ? 'blk' : '') : 'bad'); if (!d.team && !this.calm) this.shake = .18; this.furia = Math.min(100, this.furia + (d.team ? 1.1 : 3) * (1 + (this.hero.tit?.furia || 0))); if (!a.team) { this.combo++; this.comboT = 1.2; this.best = Math.max(this.best, this.combo); this.conta.combo = this.best; if (this.combo % 12 === 0) this.abreDupla(d); }
    if (!d.team && !block && d === this.hero) this.combo = 0; if (!d.team && !block && d.hp > 0) { const J = a.J || a.F?.jeito; if (J?.has('veneno') && !d.ven && Math.random() < .35) { d.ven = 7; d.venT = 1; this.hud.label(`${d.name} foi envenenado`); } if (J?.has('frio') && Math.random() < .4) { if (!d.frio) this.hud.label(`${d.name} ficou lento de frio`); d.frio = 3; } }
    if (d.hp <= 0) { if (d.team && o.sup) this.conta.supremo = 1; return this.kill(d), true; }
    if (block) { d.vx = -from * 2.5; return true; }
    if (d.act?.carga && (d.act.carga -= v) <= 0) { d.act = null; d.chain = 99; this.hud.label('Ataque interrompido!'); }
    if (d.m?.boss) { d.chain += fraco ? 2 : 1; if (d.chain >= d.tonto && !d.act) { d.chain = 0; d.tonto += 12; d.hurt = 1.9; d.cd = .2; d.act = null; this.conta.quebra++; this.hud.label(d.name.split(',')[0] + ' ficou atordoado!'); this.abreDupla(d); } return true; }
    if (d.act?.armor || (d.act && d.team && !o.art && !d.act.cura && d.t > d.m.wind * (d.m.armor ? 0 : .35))) return true;
    d.act = null; d.cast = null; d.hurt = d.team ? .42 : .3; d.vx = -from * (o.kb || 1.4); if (o.up) d.vy = o.up; else if (d.y > .1) d.vy = 2.6; if (d.voa) d.chao = 1.7;
    if (d.team && ++d.chain >= 5) { d.chain = 0; d.inv = .7; d.vx = -from * 8; d.vy = 4; d.cd = .15; } if (!d.team) d.inv = .5; return true;
  }
  /** defesa no instante do golpe: não perde nada e desequilibra o inimigo */
  apara(d, a, from) {
    d.inv = .35; d.sp = Math.min(100, d.sp + 15); d.tp = Math.min(d.maxTp, d.tp + 5); d.forca = 2; if (d === this.hero) this.conta.aparo++; this.furia = Math.min(100, this.furia + 8); this.stop = .14; sfx('aparo'); this.ring(d.x + from * .5, 1.2, '#ffffff', 5); this.spark(d.x + from * .5, 1.1, '#fff3b0', 12); this.hud.num(d, 'Perfeita!', 'perf');
    const u = this.units.find(q => q.team && !q.dead && (q === a || q.id === a.id && Math.abs(q.x - a.x) < 3)); if (u) { if (u.m.boss) { u.chain += 5; } else if (Math.abs(u.x - d.x) < 3.5) { u.act = null; u.hurt = 1; u.vx = -from * -2; if (u.voa) u.chao = 1.7; } }
  }
  /** esquiva no instante do golpe: o tempo desacelera e o contra-ataque sai mais forte */
  perfeita(d) { d.perf = 1; d.inv = .6; d.forca = 2.6; this.lento = 1; if (d === this.hero) this.conta.esquiva++; this.furia = Math.min(100, this.furia + 8); d.tp = Math.min(d.maxTp, d.tp + 5); sfx('esquiva'); this.ring(d.x, 1.1, '#8fe6ff', 6); this.hud.num(d, 'Esquivou!', 'perf'); }
  esquiva(u, dir) { if (u.esqT > this.T || u.sp < 15 || u.act || u.hurt > 0 || u.y > 0) return false; u.esqT = this.T + .5; u.esq = .3; u.perf = 0; u.inv = Math.max(u.inv, .3); u.sp -= 18; u.guard = 0; u.dv = dir * 11; sfx('jump'); this.ring(u.x, .6, '#bfeaff', 2); return true; }
  /** janela para o golpe em dupla: abre com sequência longa, atordoamento ou defesa quebrada */
  abreDupla() { if (this.dupCd > 0 || this.dupT > 0 || this.allies().length < 2) return; this.dupT = 4; sfx('dupla'); this.hud.label('Golpe em dupla!'); }
  parceiro() { return this.allies().filter(u => u !== this.hero).sort((a, b) => (this.lacos[par(b.id, this.hero.id)] || 0) - (this.lacos[par(a.id, this.hero.id)] || 0) || Math.abs(a.x - this.hero.x) - Math.abs(b.x - this.hero.x))[0]; }
  dupla() {
    const u = this.hero, q = this.parceiro(); if (!(this.dupT > 0) || !q || u.act || u.y > 0.2 || u.hurt > 0 || !this.foes().length) return false; const D = DUPLAS[par(u.id, q.id)], e = this.near(u); this.dupT = 0; this.dupCd = 14; this.conta.dupla++; this.duplaCom = [u.id, q.id];
    for (const f of this.foes()) { if (!f.act?.carga) f.act = null; f.cd = 2; f.vx = 0; f.some = 0; } for (const k of [u, q]) { k.inv = 2.2; k.vx = 0; k.guard = 0; k.cast = null; k.hurt = 0; k.y = 0; k.vy = 0; } q.x = Math.max(-LIM, Math.min(LIM, e.x + (e.x > u.x ? 1.7 : -1.7))); q.face = Math.sign(e.x - q.x) || -u.face; u.face = Math.sign(e.x - u.x) || 1; this.ring(q.x, 1, D.c, 4);
    this.stop = .8; this.hud.corte?.(u, D, q); sfx('win'); for (const k of [u, q]) { this.begin(k, 'dupla', D); k.pot = (k === u ? 1.15 : 1.5) * (1 + .12 * nivelLaco(this.lacos[par(u.id, q.id)])); } return true;
  }
  kill(d) {
    if (!d.team && this.bless.isis && !this.used) { this.used = 1; d.hp = Math.round(d.max * .4); d.inv = 1.5; d.act = d.cast = null; d.ven = d.frio = 0; this.ring(d.x, d.y + 1, '#7df0c0', 6); sfx('heal'); this.hud.label('Asas de Ísis'); return; }
    if (d.m?.fase && !this.over) { const n = d.m.fase, x = d.x; d.dead = 1; d.act = null; sfx('boom'); this.stop = .5; this.shake = this.calm ? 0 : .6; for (let i = 0; i < 5; i++) this.ring(x + (Math.random() - .5) * 3, 1 + Math.random() * 2, d.m.c, 5); const u = this.inimigo(n, Math.min(6, x)); u.inv = 2; u.cd = 2; monFrames(n).aquece(['w', 's', 'h', 'w2', 's2']); this.hud.label(u.name); return; }
    d.dead = 1; d.act = null; d.cast = null; d.guard = d.ven = d.frio = d.some = 0; if (!d.team) this.conta.quedas++; this.ring(d.x, d.y + d.h / 2, d.team ? '#bff7ff' : '#ff8080', 4); if (d.team) { sfx('boom'); if (d.m.boss) for (const q of this.foes()) if (!q.m.boss) { q.dead = 1; this.ring(q.x, 1, '#bff7ff', 3); } if (!this.foes().length) this.finish(1); return; }
    const n = this.allies().find(u => u.id !== 'iara') || this.allies()[0]; if (!n) return this.finish(0); this.hud.label(`${d.name} caiu! ${d === this.hero ? n.name + ' assume.' : 'Use um Gel dourado.'}`); if (d === this.hero) { this.hero = n; n.act = null; }
  }
  finish(win) { if (this.over) return; this.over = 1; this.win = win; this.endT = 0; this.stop = .35; if (win) setTimeout(() => sfx('win'), 350); else sfx('lose'); }
  flee() { if ((this.boss && !this.fuga) || this.over) return false; this.over = 1; this.fled = 1; this.endT = 1.4; return true; }
  use(id) {
    const it = ITEMS[id]; if (!this.items[id] || this.over || this.T < (this.gelT || 0) || !this.serve(id)) return false; this.gelT = this.T + .6; this.items[id]--; this.conta.gel++; sfx('heal');
    for (const u of this.units) if (!u.team) { u.ven = u.frio = 0; if (u.dead && !(it.hp === 1)) continue; if (u.dead) { u.dead = 0; u.hp = 1; } if (it.hp) { const v = Math.min(u.max - u.hp, Math.round(u.max * it.hp)); u.hp += v; this.hud.num(u, v, 'heal'); } if (it.tp) { const v = Math.min(u.maxTp - u.tp, Math.round(u.maxTp * it.tp)); u.tp += v; this.hud.num(u, v + ' TP', 'tp'); } this.ring(u.x, u.y + .8, '#a7ffb0', 3); }
    return true;
  }
  /** o item faria alguma diferença agora? */
  serve(id) { const it = ITEMS[id]; return this.units.some(u => !u.team && (u.dead ? it.hp === 1 : (it.hp && u.hp < u.max) || (it.tp && u.tp < u.maxTp) || u.ven > 0)); }
  supremo(u) { if (this.furia < 100 || u.act || u.y > 0 || !SUPREMO[u.id] || !this.foes().length) return false; this.furia = 0; u.inv = 3; u.vx = 0; u.guard = 0; for (const f of this.foes()) { f.act = null; f.cd = 2.6; f.vx = 0; } this.stop = .85; this.hud.corte?.(u, SUPREMO[u.id]); sfx('win'); if (u.id === 'iara') for (const q of this.allies()) { const v = Math.min(q.max - q.hp, Math.round(q.max * .35)); q.hp += v; q.ven = q.frio = 0; if (v) this.hud.num(q, v, 'heal'); } this.begin(u, 'supremo', SUPREMO[u.id]); return true; }
  tryArt(u, k) { const a = arteEm(u.id, this.party[u.id], k); if (a.lv && this.party[u.id].lv < a.lv) { this.hud.label(a.name + ': aprende no nível ' + a.lv); return; } if (u.tp < a.tp) { this.hud.label('TP insuficiente'); sfx('no'); return; } u.tp -= a.tp; this.hud.label(a.name); this.begin(u, a.act, a); }
  player(u, dt, inp) {
    u.cast = null;     const ground = u.y <= 0 && u.vy <= 0; if (inp.hit('a')) u.buf = ['a', .25]; if (inp.hit('b')) u.buf = ['b', .25]; if (u.buf && (u.buf[1] -= dt) < 0) u.buf = null; if (inp.hit('j') && ground && !u.act && !u.hurt) { u.vy = 8.6; sfx('jump'); }
    const dir0 = Math.abs(inp.x) > .5 ? Math.sign(inp.x) : 0, g0 = inp.down('g'), nova = g0 && !u.g0, virou = g0 && dir0 && dir0 !== u.d0; u.g0 = g0; u.d0 = dir0;
    if (inp.hit('s') && (this.dupla() || this.supremo(u))) return; if (u.esq > 0) { u.vx = u.dv; return; } u.guard = 0; if (u.hurt > 0) { u.gd = 0; return; } /* defender ou esquivar corta o golpe comum no meio */ if (nova && ground && u.act && !u.act.art && u.t > .1) { u.act = null; u.buf = null; } if (dir0 && (nova || virou) && this.esquiva(u, dir0)) return; const can = !u.act || (u.t > .19 && u.conn && !u.act.art);
    if (u.buf && can) {
      const [b] = u.buf, dir = Math.abs(inp.x) > .4 ? Math.sign(inp.x) : 0;
      if (b === 'b') { u.buf = null; if (dir) u.face = dir; const k = inp.y > .5 ? 'u' : inp.y < -.5 ? 'd' : dir ? 'f' : 'n'; this.tryArt(u, k); return; }
      if (!u.act || u.ak !== 'a3') { u.buf = null; if (dir) u.face = dir; else if (!u.act) { const n = this.near(u); if (n && Math.abs(n.x - u.x) < 2.6) u.face = Math.sign(n.x - u.x) || u.face; } if (!ground) { if (!u.act) this.begin(u, 'air'); } else { this.begin(u, u.act ? (u.ak === 'a1' ? 'a2' : u.ak === 'a2' ? 'a3' : 'a1') : 'a1'); u.sp = Math.max(0, u.sp - 9); } return; }
    }
    if (u.act) return; if (g0 && ground) { if (!u.gd && !(u.gT > this.T - .4)) u.gT = this.T; u.gd = 1; u.guard = 1; u.vx = 0; const n = this.near(u); if (n) u.face = Math.sign(n.x - u.x) || 1; return; } u.gd = 0;
    if (Math.abs(inp.x) > .25) { u.face = Math.sign(inp.x); u.vx = u.face * 5.4 * (u.frio > 0 ? .55 : 1); } else if (ground) u.vx = 0;
  }
  /** companheiros que lutam de perto */
  fighter(u, dt) {
    u.guard = 0; if (u.hurt > 0) return; if (u.quer && u.y > .5 && u.vy < 5) { u.quer = 0; const e = this.near(u); if (e) u.face = Math.sign(e.x - u.x) || 1; this.begin(u, 'air'); return; } if (u.act) { if (u.conn && u.t > .2 && (u.ak === 'a1' || u.ak === 'a2')) this.begin(u, u.ak === 'a1' ? 'a2' : 'a3'); return; } u.cd -= dt; const e = this.near(u); if (!e) { u.vx = 0; return; }
    const dx = e.x - u.x, g = Math.abs(dx), R = 1.35 + u.rch + e.r * .5; u.face = Math.sign(dx) || 1; const w = this.foes().find(f => f.act && !f.act.fired && Math.abs(f.x - u.x) < 4); if (w) { if (u.see !== w.act) { u.see = w.act; u.will = Math.random() < .6; } if (u.will && w.t > w.act.wind - .35) { u.guard = 1; u.vx = 0; u.face = Math.sign(w.x - u.x) || 1; return; } }
    if (g > R) { u.vx = u.face * (g > 4 ? 4.4 : 3); return; } u.vx = 0; if (u.cd > 0 || u.y > 0) return; u.cd = .7 + Math.random() * .9; if (this.auto && u === this.hero && (this.dupla() || this.supremo(u))) return; const lv = this.party[u.id].lv, dirs = 'fund'.slice(0, lv >= 3 ? 4 : 3).split(''), bom = this.sabe[e.id] && dirs.find(k => arteEm(u.id, this.party[u.id], k).el === e.F.fraco), alto = e.y > 1.1; if (alto && Math.random() < .7) { u.vy = 8.6; u.quer = 1; return; } const a = arteEm(u.id, this.party[u.id], alto ? 'u' : bom && Math.random() < .6 ? bom : dirs[Math.random() * dirs.length | 0]); if (u.tp >= a.tp + 6 && Math.random() < .32 && e.F.forte !== a.el) { u.tp -= a.tp; this.hud.label(a.name); this.begin(u, a.act, a); } else this.begin(u, 'a1');
  }
  iara(u, dt) {
    if (u.hurt > 0) return; const e = this.near(u);
    if (u.cast) { u.vx = 0; u.cast.t -= dt; if (Math.random() < dt * 14) this.spark(u.x + u.face * .3, .3, u.cast.color, 1); if (u.cast.t <= 0) { const c = u.cast; u.cast = null; u.cd = 1.1; u.tp -= c.tp; this.hud.label(c.name); c.go(); } return; }
    u.cd -= dt; if (!e) { u.vx = 0; return; } u.face = Math.sign(e.x - u.x) || 1; const gap = Math.abs(e.x - u.x); u.vx = 0;
    if (gap < 3 && Math.abs(u.x) < LIM - .4) u.vx = -u.face * 3.6; else if (gap > 7.5) u.vx = u.face * 3.2; if (u.cd > 0) return;
    if (this.auto && u === this.hero && (this.dupla() || this.supremo(u))) return;
    const P = this.party.iara, t = this.allies(), weak = t.some(q => q.hp < q.max * .45) || t.filter(q => q.hp < q.max * .65).length > 1, da = k => { const a = arteEm('iara', P, k); return u.tp >= a.tp && !(a.lv > P.lv) ? a : null; }, reza = (a, d) => { u.cast = { name: a.name, t: d, tp: a.tp, color: a.c, go: () => { u.tn = a.c; this.grauArte(u, a); this.magia(u, a.act, 0, a); if (a.act === 'aurora') this.magia(u, a.act, 1, a); if (a.act === 'diluvio') this.dil = { u, a, n: 4, t: .18 }; } }; };
    const cura = weak && da('u'); if (cura) return reza(cura, 1.1); const e0 = e, bom = this.sabe[e0.id] && ['n', 'f', 'd'].map(da).find(a => a && a.el === e0.F.fraco), op = [bom, da('f'), da('d')].filter(a => a && a.el !== e0.F.forte);
    if (u.tp >= 24 && op.length && Math.random() < .6) return reza(op[Math.random() * op.length | 0], 1.35);
    const n = ARTS.iara.n; u.cast = { name: n.name, t: .55, tp: 0, color: n.c, go: () => { sfx('art'); this.shoot(u, { v: 11, p: .9, color: n.c, s: .9, el: 'gelo' }); u.tp = Math.min(u.maxTp, u.tp + 2); } };
  }
  /** uso de uma arte: conta para o grau e devolve a força */
  grauArte(u, art) { const p = this.party[u.id], k = art.act; (p.uso ||= {})[k] = (p.uso[k] || 0) + 1; const g = grau(p, art); u.pot = .85 + g * .15; if (USOS.includes(p.uso[k])) this.hud.label(`${art.name} subiu para o grau ${g}!`); }
  /** feitiços: i é qual das vezes, para os que acertam mais de uma */
  magia(u, k, i, art) {
    const e = this.near(u), pot = (u.pot || 1) * (u === this.hero ? 1 : .8), el = art.el, bate = (q, p, o = {}) => this.damage(u, q, p * pot, { art: 1, el, ...o });
    if (k === 'cristal') { sfx('art'); for (const vy of [0, 2.2, 4.4]) this.shoot(u, { v: 11, vy, sobe: 1, p: .75 * pot, color: art.c, s: .85, el, art: 1 }); }
    else if (k === 'brasas') { if (e) this.zones.push({ x: e.x, t: 0, n: 0, u, p: pot }); }
    else if (k === 'mare' || k === 'cheia') { const f = k === 'mare' ? .22 : .45; sfx('heal'); for (const q of this.allies()) { const v = Math.min(q.max - q.hp, Math.round(q.max * f * (.9 + .1 * pot) * (1 + (u.tit?.cura || 0)))); q.hp += v; q.ven = 0; if (k === 'cheia') q.frio = 0; this.hud.num(q, v, 'heal'); this.ring(q.x, 1, art.c, 4); } }
    else if (k === 'trovoada') { sfx('zap'); for (const q of this.foes()) { this.bolt(q.x, 0, art.c); bate(q, 1.9, { kb: 2 }); if (q.voa) q.chao = 2; } }
    else if (k === 'aurora') { sfx('zap'); this.shoot(u, { v: 17, p: 1.05 * pot, color: art.c, s: 1.1, blade: 1, el, art: 1, y: .8 + i * .5 }); }
    else if (k === 'sol') { const x = e ? e.x : u.x + u.face * 4; sfx('boom'); if (!this.calm) this.shake = .4; for (let n = 0; n < 4; n++) this.ring(x, .8 + n * .5, n % 2 ? '#ffd27a' : art.c, 7); this.spark(x, .8, '#ffb35c', 18); for (const q of this.foes()) if (Math.abs(q.x - x) < 3.2) bate(q, 3, { kb: 6, up: 6 }); }
    else if (k === 'diluvio') { sfx(i ? 'swing' : 'boom'); for (const q of this.foes()) { this.ring(q.x, .8, art.c, 4); bate(q, .85, { kb: i === 4 ? 6 : 0, up: i === 4 ? 6 : 1.5 }); } }
  }
  /** orbe de luz da Iara: vai na altura do alvo */
  orbe(u, p) { const e = this.near(u); let vy = 0; if (e) { const d = Math.abs(e.x - u.x); if ((e.x - u.x) * u.face > 0) vy = Math.max(-6, Math.min(9, (e.y + e.h * .5 + e.fly * .6 - u.y - .9) * 12 / Math.max(1, d - .8))); } u.conn = 1; this.shoot(u, { v: 12, vy: Math.abs(vy) < .4 ? 0 : vy, p, color: '#bfe8ff', s: .8 }); u.tp = Math.min(u.maxTp, u.tp + 1); }
  shoot(u, o) { const g = new THREE.Group(), y = u.y + (o.y ?? .9) + u.fly * .5; if (o.blade) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: slashT(), color: o.color, transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); m.scale.x = u.face; g.add(m); } g.add(glow(o.color, o.s * 1.6, .9)); g.position.set(u.x + u.face * .8, y, .7); this.scene.add(g); this.shots.push({ o: g, u, dir: u.face, life: 1.6, seen: new Set(), ...o, vy: o.vy || 0 }); }
  foeAI(u, dt) {
    const m = u.m; if (u.hurt > 0) return; u.aim ??= Math.random(); const al = this.allies(), ot = al.filter(q => q !== this.hero), e = ot.length && (this.hero.dead || u.aim < Math.min(.5, ot.length * .24)) ? ot[Math.floor(u.aim * 97) % ot.length] : this.hero; if (!al.length) return;
    if (u.act) {
      const a = u.act; u.t += dt; if (!a.fired && u.t >= a.wind) { a.fired = 1; a.fire(); } if (a.fired && a.tick) a.tick(dt); if (u.t > a.wind + a.rec) { u.act = null; u.cd = (m.boss ? .3 + Math.random() * .75 : .35 + Math.random() * .8) * (m.boss && u.hp < u.max * .5 ? .6 : 1) * this.ritmo; u.aim = Math.random(); } return;
    }
    u.cd -= dt; if (m.boss) u.chain = Math.max(0, u.chain - dt * 2); const dx = e.x - u.x, g = Math.abs(dx); u.face = Math.sign(dx) || u.face;
    if (this.jeito(u, dt, e, g)) return;
    if (g > m.reach * .8) u.vx = u.face * m.spd * (u.J.has('cura') && this.foes().length > 1 ? .5 : 1) * (u.cd < 0 ? (m.boss ? 2 : 1.6) : .7); else u.vx = 0; if (u.cd > 0 || g > m.reach) return;
    const J = u.J, cansa = u.jT > this.T;
    const strike = (r, p, o = {}) => { for (const q of this.units) if (!q.team && !q.dead) { const D = (q.x - u.x) * u.face; if (D > -(o.back || .3) && D < r && q.y < (o.high || 1.9)) this.damage(u, q, p, { kb: o.kb || 3, up: o.up }); } }; u.vx = 0; u.t = 0; this.hud.warn(u);
    if (m.kind === 'hop') u.act = { wind: m.wind, rec: .55, fire: () => { u.vy = 5; u.vx = u.face * 5.5; u.hitOnce = 0; }, tick: () => { if (!u.hitOnce && Math.abs(e.x - u.x) < .95 && Math.abs(e.y - u.y) < 1.2) { u.hitOnce = 1; this.damage(u, e, 1, { kb: 3 }); } } };
    else if (m.kind === 'claw') u.act = { wind: m.wind, rec: .5, fire: () => { u.vx = u.face * 3; sfx('swing'); strike(2.3, 1.1); } };
    else if (m.kind === 'zap') u.act = { wind: m.wind, rec: .6, fire: () => { sfx('zap'); this.shoot(u, { v: 6.5, p: 1, color: m.c || '#d68bff', s: .9, y: .7 }); } };
    else if (m.boss && u.hp < u.max * .6 && !cansa && Math.random() < .5) this.carrega(u, m);
    else if (m.golpes && Math.random() < .4 && this.especial(u, m, e, strike)) { }
    else { const r = Math.random(), low = u.hp < u.max * .5; if (r < .5) { u.pose = 'a'; u.act = { wind: m.wind, rec: .6, fire: () => { sfx('swing'); strike(4, 1, { kb: 6 }); } }; } else if (r < .8 || !low) { u.pose = 'b'; u.act = { wind: 1, rec: .8, fire: () => { sfx('boom'); if (!this.calm) this.shake = .4; strike(2.6, 1.2, { high: 1, up: 5 }); for (const s of [-1, 1]) this.shoot({ ...u, face: s }, { u, v: 7, p: .8, color: m.c || '#ffb35c', s: 1.3, y: .4, low: 1 }); } }; } else { u.pose = 'b'; this.hud.label(m.sup); u.act = { wind: 1.2, rec: 1.2, fire: () => { sfx('fire'); for (let i = 0; i < 5; i++) this.shoot({ ...u, x: e.x - 4 + i * 2, y: 7 + i * .7, face: 1 }, { u, v: 0, vy: -7, p: .7, color: m.c, s: 1.2 }); } }; } }
  }
  /** o que cada família de bicho sabe fazer além do golpe comum */
  jeito(u, dt, e, g) {
    const J = u.J, m = u.m; if (!J.size || u.jT > this.T || u.cd > .3) return false; const pronto = (d, act) => { u.jT = this.T + d; u.t = 0; u.vx = 0; u.act = act; this.hud.warn(u); return true; };
    if (J.has('explode') && u.hp < u.max * .35) { this.hud.label(`${m.name} vai explodir!`); return pronto(9, { wind: 1.5, rec: .1, armor: 1, bomba: 1, fire: () => { sfx('boom'); if (!this.calm) this.shake = .4; for (let i = 0; i < 4; i++) this.ring(u.x + (Math.random() - .5) * 2, .6 + i * .5, m.c || '#ff9a4d', 6); for (const q of this.units) if (q !== u && !q.dead && Math.abs(q.x - u.x) < 2.7 && q.y < 2.4) q.team ? this.damage(this.hero, q, 1.2, { art: 1 }) : this.damage(u, q, 1.7, { kb: 7, up: 5 }); u.hp = 0; if (!u.dead) this.kill(u); } }); }
    if (J.has('cura')) { const f = this.foes().filter(q => q.hp < q.max * .7 && !q.m.boss).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (f) return pronto(5.5, { wind: 1.4, rec: .6, cura: 1, fire: () => { const v = Math.min(f.max - f.hp, Math.round(f.max * .3)); if (f.dead || v <= 0) return; f.hp += v; sfx('heal'); this.hud.num(f, v, 'heal'); this.ring(f.x, 1, '#8affa0', 4); } }); }
    if (J.has('investe') && g > 2.6 && g < 9 && Math.random() < dt * 2.2) { let n = 0; const dir = u.face, viu = new Set(); return pronto(4, { wind: .75, rec: .95, fire: () => { sfx('swing'); }, tick: dt => { n += dt; if (n < .72) { u.vx = dir * 14; for (const q of this.allies()) if (!viu.has(q) && Math.abs(q.x - u.x) < .9 && q.y < 1.1) { viu.add(q); this.damage(u, q, 1.25, { kb: 6, up: 3 }); } } } }); }
    if (J.has('enterra') && g < 8 && Math.random() < dt * 1.6) { let n = 0, saiu = 0; return pronto(5, { wind: .45, rec: 1.9, fire: () => { u.some = 1; this.ring(u.x, .3, m.c || '#cdb98a', 4); }, tick: dt => { n += dt; if (n < .85) { u.x += Math.max(-9 * dt, Math.min(9 * dt, e.x - u.x)); if (Math.random() < dt * 20) this.spark(u.x, .15, m.c || '#cdb98a', 1); } else if (n > 1.2 && !saiu) { saiu = 1; u.some = 0; sfx('boom'); this.ring(u.x, .5, m.c || '#cdb98a', 5); for (const q of this.allies()) if (Math.abs(q.x - u.x) < 1.25 && q.y < 1.6) this.damage(u, q, 1.3, { kb: 3, up: 6 }); } } }); }
    return false;
  }
  /** golpe carregado do chefe: dá tempo de interromper batendo bastante, ou de defender */
  carrega(u, m) { u.jT = this.T + 15; u.pose = 'b'; this.hud.label(`${m.sup || 'Força total'}: interrompa ou defenda!`); sfx('carga'); u.act = { wind: 3, rec: 1.3, armor: 1, carga: u.max * .032, fire: () => { u.act.carga = 0; sfx('boom'); if (!this.calm) this.shake = .7; for (let i = 0; i < 7; i++) this.ring(-7 + i * 2.3, 1 + Math.random(), m.c, 6); for (const q of this.allies()) this.damage(u, q, 1.9, { kb: 6, up: 4 }); } }; }
  /** ataques próprios de cada chefe: rajada, salto com tremor e chamado */
  especial(u, m, e, strike) {
    let g = m.golpes[Math.random() * m.golpes.length | 0]; if (g === 'invoca' && ((u.chamou || 0) > 1 || u.hp > u.max * (u.chamou ? .4 : .75) || this.foes().length > 1)) g = m.golpes[0]; if (g === 'invoca' && u.hp > u.max * .75) return false; u.pose = 'b';
    if (g === 'laser') { let n = 0, t = 0; u.act = { wind: .85, rec: 1.3, fire: () => { t = 0; }, tick: dt => { t -= dt; if (t <= 0 && n < 3) { t = .32; n++; sfx('zap'); this.shoot(u, { v: 9, p: .7, color: m.c, s: 1.2, y: .55 }); } } }; }
    else if (g === 'salto') { let v = 0, no = 1; u.act = { wind: .6, rec: 1.7, fire: () => { u.vy = 11; v = Math.max(-9, Math.min(9, e.x - u.x)); sfx('jump'); }, tick: () => { if (no && u.y > 0) u.vx = v; if (no && u.vy <= 0 && u.y <= 0) { no = 0; u.vx = 0; sfx('boom'); if (!this.calm) this.shake = .45; this.ring(u.x, .5, m.c, 6); strike(3, 1.25, { back: 3, high: .9, up: 5 }); } } }; }
    else { u.chamou = (u.chamou || 0) + 1; this.hud.label(`${m.name.split(',')[0]} chamou reforços!`); u.act = { wind: .9, rec: .8, fire: () => { sfx('art'); for (const s of [-1.8, 1.8]) { const q = this.inimigo(m.cria, Math.max(-LIM, Math.min(LIM, u.x + s)), 1); q.hp = q.max = Math.round(q.max * .5); q.cd = 1; this.ring(q.x, 1, m.c, 4); } } }; }
    return true;
  }
  update(dt, inp) {
    this.T += dt; const dtF = this.lento > 0 ? dt * .3 : dt; this.lento = Math.max(0, this.lento - dt); if (this.stop > 0) { this.stop -= dt; this.animate(0); return; } if (this.intro > 0) { this.intro -= dt; this.animate(dt); return; }
    if (this.over) { this.endT += dt; for (const u of this.units) { u.vx *= .8; } if (this.endT > 1.7 && !this.sent) { this.sent = 1; this.sync(); this.onEnd(this); } }
    else { const h0 = this.hero; if (this.auto && !(Math.abs(inp.x) > .3)) { if (inp.hit('s')) this.dupla() || this.supremo(h0); h0.id === 'iara' ? this.iara(h0, dt) : this.fighter(h0, dt); if (this.allies().some(u => u.hp < u.max * .35)) this.use('gelM'); if (this.units.some(u => !u.team && u.dead)) this.use('gelG'); } else this.player(h0, dt, inp); for (const u of this.allies()) if (u !== this.hero) u.id === 'iara' ? this.iara(u, dt) : this.fighter(u, dt); for (const u of this.foes()) this.foeAI(u, dtF);
      if (this.dil && (this.dil.t -= dt) <= 0) { const D = this.dil; D.t = .18; this.magia(D.u, D.a.act, 5 - D.n, D.a); if (--D.n <= 0) this.dil = 0; }
      for (const u of this.allies()) { if (u.ven > 0) { u.ven -= dt; if ((u.venT -= dt) <= 0) { u.venT = 1; const v = Math.min(u.hp - 1, Math.ceil(u.max * .025)); if (v > 0) { u.hp -= v; this.hud.num(u, v, 'ven'); } } } if (this.prato?.reg && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * this.prato.reg * dt); u.frio = Math.max(0, u.frio - dt); u.forca = Math.max(0, u.forca - dt); u.esq = Math.max(0, u.esq - dt); } }
    if ((this.comboT -= dt) < 0) this.combo = 0; this.dupT = Math.max(0, this.dupT - dt); this.dupCd = Math.max(0, this.dupCd - dt);
    const dt0 = dt; for (const u of this.units) {
      const dt = u.team ? dtF : dt0; if (u.hurt > 0 && (u.hurt -= dt) <= 0) { u.hurt = 0; if (u.team && !u.m.boss) u.cd = Math.min(u.cd, .25); } u.inv = Math.max(0, u.inv - dt); u.flash -= dt; if (u.sp !== undefined && !u.act && !u.guard) u.sp = Math.min(100, u.sp + dt * 32); if (u === this.hero && this.combo) u.tp = Math.min(u.maxTp, u.tp + dt * 2.4);
      if (u.act && !u.team) { const a = u.act; u.t += dt; if (u.y <= 0) u.vx = 0; if (a.mv && u.t > a.mv[0] && u.t < a.mv[1]) { const n = this.near(u); u.vx = n && (n.x - u.x) * u.face > 0 && Math.abs(n.x - u.x) < 1.1 && u.ak !== 'raio' ? 0 : u.face * a.mv[2]; } if (a.vy && !u.lift && u.t > a.vy[0]) { u.lift = 1; u.vy = a.vy[1]; } if (a.shot && (u.shotd || 0) < (a.tiros?.length || 1) && u.t > (a.tiros || [a.shot])[u.shotd || 0]) { u.shotd = (u.shotd || 0) + 1; if (a.tiros) sfx('swing'); if (a.orbe) this.orbe(u, a.orbe); else this.shoot(u, { v: 12, p: (a.tiros ? 1.05 : 1.7) * (u.pot || 1), color: u.tn, s: 1, blade: 1, art: 1, el: u.art?.el }); }
        if (a.magia) while ((u.mag || 0) < a.magia.length && u.t >= a.magia[u.mag || 0]) { u.mag = (u.mag || 0) + 1; this.magia(u, u.ak, u.mag - 1, u.art); }
        while (a.h && u.done < a.h.length && u.t >= a.h[u.done].t) { const h = a.h[u.done++]; if (h.boom) { this.ring(u.x, 1.2, u.tn, 7); if (u.art.ice) for (let i = 0; i < 16; i++) this.spark(u.x + (Math.random() - .5) * 5, .4, '#dff6ff', 1); sfx('boom'); if (!this.calm) this.shake = .3; } else this.slash(u, h.kb); for (const q of this.foes()) { const D = (q.x - u.x) * u.face; if (D < h.x + u.rch + q.r * .6 && D > -(h.back || .5) - q.r * .5 && Math.abs(q.y - u.y) < (h.y || 1.8) + q.h * .3) if (this.damage(u, q, h.p * (u.pot || 1) * (u === this.hero ? 1 : .55), { ...h, el: u.art?.el, sup: u.ak === 'supremo' })) { u.conn = 1; if (h.boom && u.art.ice && !q.m.boss && !q.dead) { q.hurt = 1.8; q.ice = 1.8; } if (h.boom && u.art.drain && !u.dead) { const v = Math.min(u.max - u.hp, Math.round(u.atk * u.art.drain)); if (v > 0) { u.hp += v; this.hud.num(u, v, 'heal'); } } if (u.ak === 'a3' && this.bless.thor) { this.bolt(q.x, q.y); sfx('zap'); this.damage(u, q, u === this.hero ? .7 : .35, { art: 1, el: 'raio' }); } } } }
        if (u.act && u.t >= a.d) { u.act = null; } if (!u.act) u.lift = u.shotd = u.mag = 0; }
      else if (!u.team) u.lift = u.shotd = u.mag = 0;
      if (u.voa && !u.dead) { u.chao = Math.max(0, (u.chao || 0) - dt); const alto = u.chao > 0 || u.hurt > 0 ? -1 : u.act ? .15 : 2.5; if (alto < 0) { u.vy -= G * dt; u.y += u.vy * dt; } else { u.vy = 0; u.y += (alto - u.y) * Math.min(1, dt * (u.act ? 7 : 3)); } } else { u.vy -= G * dt; u.y += u.vy * dt; } if (u.y <= 0) { u.y = 0; u.vy = Math.max(0, u.vy); } if (u.hurt > 0 || (u.team && u.act)) u.vx *= Math.pow(.02, dt); if (u.some) u.vx = 0; u.x = Math.max(-LIM, Math.min(LIM, u.x + u.vx * dt));
    }
    for (const u of this.foes()) for (const q of this.foes()) if (u !== q && Math.abs(u.x - q.x) < .9) u.x += (u.x > q.x || (u.x === q.x && u.z > q.z) ? 1 : -1) * dt * .9;
    this.shots = this.shots.filter(s => { const dt = s.u.team ? dtF : dt0; s.life -= dt; s.o.position.x += s.dir * s.v * dt; s.o.position.y += s.vy * dt; if (s.o.position.y < .1 && s.vy) { this.spark(s.o.position.x, .2, s.color); s.life = 0; } if (!this.over) for (const q of this.units) if (q.team !== s.u.team && !q.dead && !s.seen.has(q) && Math.abs(q.x - s.o.position.x) < q.r + .45 && s.o.position.y > q.y - .3 && s.o.position.y < q.y + q.h + q.fly + .4) { s.seen.add(q); this.damage({ ...s.u, x: s.o.position.x - s.dir, x0: s.u }, q, s.p, { kb: 2.5, art: s.art, el: s.el }); if (!s.blade) s.life = 0; } if (s.life <= 0) { this.scene.remove(s.o); s.o.traverse(q => { q.material?.dispose(); if (q.isMesh) q.geometry.dispose(); }); return false; } return true; });
    this.zones = this.zones.filter(z => { z.t += dt; if (z.t > z.n * .16) { z.n++; const x = z.x + (Math.random() - .5) * 2.4; this.ring(x, .6, '#ff9a4d', 2.2); this.spark(x, .4, '#ffd27a', 5); if (z.n === 1) sfx('fire'); if (z.n % 2) for (const q of this.foes()) if (Math.abs(q.x - z.x) < 1.8) this.damage(z.u, q, .75 * z.p, { art: 1, el: 'fogo' }); } return z.n < 7 && !this.over; });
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
      if (u.team && u.dead) { s.material.alphaTest = .02; s.castShadow = false; s.material.opacity = Math.max(0, (s.material.opacity || 0) - dt * 1.8); u.shadow.visible = false; } u.shadow.position.set(u.x, .02, u.z - .05); u.shadow.scale.setScalar(Math.max(.4, 1 - u.y * .12)); s.visible = !u.some && !(u.inv > 0 && !u.esq && !u.team && !u.dead && (this.T * 18 | 0) % 2); if (u.some) u.shadow.scale.setScalar(.6); if (u.act?.bomba) { const b = (u.t * 16 | 0) % 2; s.material.color.setRGB(b ? 3 : 1, b ? 1.2 : 1, b ? .8 : 1); } if (u.ven > 0 && (u.bob * 6 | 0) % 2) s.material.color.multiply(ROXO); if (u.frio > 0) s.material.color.multiply(ICE); if (u.act?.carga && Math.random() < .5) this.spark(u.x + (Math.random() - .5) * 3, .3 + Math.random() * 2.5, u.m.c, 1); if (u.act?.cura && Math.random() < .3) this.spark(u.x, .4 + Math.random(), '#8affa0', 1);
      if (u.aura) { const g = u.aura.g; g.visible = !u.dead; g.position.set(u.x, u.y + u.fly, u.z); g.scale.setScalar(Math.max(.8, u.h / 2.6)); u.aura.passo(this.wt, 1 - u.hp / u.max); }
      if (u.J?.has('escudo')) { if (!u.placa) { u.placa = glow('#7fc4ff', 2.2, .6); u.placa.scale.x *= .35; this.scene.add(u.placa); } u.placa.visible = !u.dead && u.esc > 0 && !u.act && u.hurt <= 0; u.placa.position.set(u.x + u.face * .75, u.y + u.h * .55, .85); }
    }
    this.shake = Math.max(0, this.shake - dt); this.hud.update(this, dt);
  }
  view(aspect, portrait) {
    const h = this.hero, e = this.near(h, 1) || h, need = Math.max(portrait ? (this.boss ? 7.8 : 7) : 9.5, Math.min(16, Math.abs(h.x - e.x) + (portrait ? (this.boss ? 5 : 3.9) : 6.5))), tan = Math.tan(Math.PI / 12), dist = Math.max(this.boss ? 14.5 : 12.5, need / (2 * tan * aspect)), z = this.dist = this.dist ? this.dist + (dist - this.dist) * .05 : dist * (this.intro > .5 ? .8 : 1);
    this.camX += (Math.max(-5, Math.min(5, (h.x + e.x) / 2)) - this.camX) * .07; const s = this.shake * .35; this.scene.fog.near = z + 5; this.scene.fog.far = z + 52; this.cam.aspect = aspect; this.cam.position.set(this.camX + (Math.random() - .5) * s, 2.5 - (portrait ? .3 : 0) + (Math.random() - .5) * s, z); this.cam.lookAt(this.cam.position.x, portrait ? 2.5 : 1.7, 0); this.cam.updateProjectionMatrix(); return this.cam;
  }
}
