// Combate lateral em tempo real, com cenário em camadas.
import * as THREE from 'three';
import { makeSprite, personFrames, monFrames, slashTex } from './sprites.js';
import { glow } from './world.js';
import { MONS, ITEMS } from './data.js';
import { sfx } from './audio.js';

export const stats = (who, lv) => who === 'teo' ? { hp: 420 + lv * 46, tp: 50 + lv * 6, atk: 34 + lv * 5, def: 10 + lv * 2 } : { hp: 300 + lv * 34, tp: 80 + lv * 9, atk: 30 + lv * 5, def: 7 + lv * 1.6 };
export const ARTS = {
  lamina: { name: 'Lâmina da Maré', tp: 7, key: 'Arte', desc: 'Onda cortante que atravessa a arena.' },
  raio: { name: 'Estocada do Cais', tp: 10, key: 'Frente + Arte', desc: 'Investida com três acertos.' },
  ascenso: { name: 'Salto da Gaivota', tp: 10, key: 'Cima + Arte', desc: 'Golpe ascendente que lança o inimigo.' },
  farol: { name: 'Clarão do Farol', tp: 20, key: 'Baixo + Arte', desc: 'Explosão de luz em volta de Téo.', lv: 3 },
};
// f: quadros por tempo; h: acertos
const ACT = {
  a1: { f: [[0, 'w1'], [.09, 's1']], d: .34, h: [{ t: .1, x: 1.75, p: 1 }], mv: [.06, .14, 4] },
  a2: { f: [[0, 'w2'], [.08, 's2']], d: .34, h: [{ t: .09, x: 1.75, p: 1.05 }], mv: [.05, .13, 4] },
  a3: { f: [[0, 'w3'], [.13, 's3']], d: .5, h: [{ t: .14, x: 2.1, p: 1.5, kb: 5 }], mv: [.1, .2, 7] },
  air: { f: [[0, 'w1'], [.08, 's1']], d: .34, h: [{ t: .09, x: 1.7, p: 1.1 }] },
  lamina: { f: [[0, 'w2'], [.16, 's2']], d: .5, shot: .17, tint: '#6fe6ff' },
  raio: { f: [[0, 'w3'], [.12, 's3']], d: .62, h: [.14, .24, .36].map((t, i) => ({ t, x: 2.1, p: .85, kb: i === 2 ? 6 : 0, art: 1 })), mv: [.11, .36, 12], tint: '#ffe27a' },
  ascenso: { f: [[0, 'w2'], [.1, 's2'], [.45, 'jump']], d: .75, h: [{ t: .11, x: 1.7, p: 1, up: 7, art: 1 }, { t: .26, x: 1.8, y: 3.2, p: 1.1, up: 4, art: 1 }], vy: [.1, 8.2], tint: '#ffb0d0' },
  farol: { f: [[0, 'cast'], [.42, 'win']], d: .95, h: [{ t: .45, x: 3.3, back: 3.3, y: 4, p: 2.3, up: 5, kb: 5, art: 1, boom: '#ffe28a' }], tint: '#ffe28a', armor: 1 },
};
const G = 22, LIM = 9.5;

function backdrop(scene, theme) { // camadas pintadas, com profundidades diferentes
  const night = theme === 'santuario'; scene.background = new THREE.Color(night ? '#0a1c46' : '#9fdcf0');
  const layer = (w, h, draw, y, z, W) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(W, W * h / w), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(0, y, z); scene.add(m); return m; };
  const R = (() => { let s = night ? 91 : 37; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  const dab = (g, n, x, y, w, h, cols, a = .35, l = 26) => { g.lineCap = 'round'; for (let i = 0; i < n; i++) { g.globalAlpha = a; g.strokeStyle = cols[R() * cols.length | 0]; g.lineWidth = 2 + R() * 7; const X = x + R() * w, Y = y + R() * h; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + (R() - .3) * l, Y + (R() - .5) * l * .6); g.stroke(); } g.globalAlpha = 1; };
  layer(1024, 512, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); (night ? ['#071233', '#14357c', '#3f7fc4'] : ['#4ba6dc', '#a5def2', '#fdf0cf']).forEach((c, i) => q.addColorStop(i / 2, c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (night) for (let i = 0; i < 9; i++) { const x = R() * w, k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(140,220,255,.28)'); k.addColorStop(1, 'rgba(140,220,255,0)'); g.fillStyle = k; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 130, h); g.lineTo(x - 30, h); g.fill(); }
    else for (let i = 0; i < 9; i++) { const x = R() * w, y = 40 + R() * 190; for (let j = 0; j < 16; j++) { g.fillStyle = `rgba(255,255,255,${.25 + R() * .3})`; g.beginPath(); g.ellipse(x + (R() - .5) * 170, y + (R() - .5) * 26, 20 + R() * 34, 10 + R() * 16, 0, 0, 7); g.fill(); } }
  }, 8, -26, 64);
  layer(1024, 300, (g, w, h) => {
    for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 12) g.lineTo(x, h * (.35 + k * .22) + Math.sin(x * .011 + k * 2) * 46 + Math.sin(x * .031 + k) * 20 - (night ? (x % 200 < 80 ? 60 : 0) : 0)); g.lineTo(w, h); g.save(); g.clip(); g.fillStyle = night ? ['#15397a', '#1c4c93'][k] : ['#6fae9a', '#57a066'][k]; g.fillRect(0, 0, w, h); dab(g, 700, 0, 0, w, h, night ? ['#2560ab', '#102c66', '#2f79bd'] : ['#8cc79f', '#4b8f61', '#a3d38a'], .3); g.restore(); }
  }, 3.2, -15, 44);
  layer(1400, 420, (g, w, h) => { // plano médio: árvores ou arcos
    for (let i = 0; i < 9; i++) { const x = 80 + i * 158 + R() * 40; if (night) { g.fillStyle = '#2b5fa6'; g.fillRect(x, 60, 44, h); g.fillStyle = '#3f86c9'; g.fillRect(x, 60, 10, h); g.fillStyle = '#1b3f7e'; g.fillRect(x + 34, 60, 10, h); g.fillStyle = '#4c93d3'; g.fillRect(x - 12, 44, 68, 20); g.strokeStyle = '#2b5fa6'; g.lineWidth = 16; g.beginPath(); g.arc(x + 101, 66, 78, Math.PI, 0); g.stroke(); if (i % 2) { const q = g.createRadialGradient(x + 101, 190, 0, x + 101, 190, 60); q.addColorStop(0, '#d5fffb'); q.addColorStop(.3, 'rgba(90,235,235,.8)'); q.addColorStop(1, 'rgba(90,235,235,0)'); g.fillStyle = q; g.fillRect(x + 40, 120, 124, 140); } }
      else { g.fillStyle = '#6b4630'; g.fillRect(x, 200, 20, h); for (let j = 0; j < 90; j++) { g.fillStyle = ['#3f8b4d', '#57a856', '#7cc25d', '#a5d96c'][Math.min(3, R() * 4 | 0)]; g.globalAlpha = .75; const a = R() * 7, r = R() * 82; g.beginPath(); g.ellipse(x + 10 + Math.cos(a) * r, 150 + Math.sin(a) * r * .85, 18, 11, a, 0, 7); g.fill(); } g.globalAlpha = 1; } }
  }, 3.6, -7, 34);
  layer(1400, 360, (g, w, h) => { // chão
    const q = g.createLinearGradient(0, 0, 0, h); (night ? ['#2a5d9d', '#3d7fb4', '#1a3f77'] : ['#5fa552', '#86c25d', '#4c8a48']).forEach((c, i) => q.addColorStop(i / 2, c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (night) { g.strokeStyle = 'rgba(12,32,80,.6)'; g.lineWidth = 4; for (let y = 20, s = 24; y < h; y += s, s *= 1.35) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let i = -14; i < 30; i++) { g.beginPath(); g.moveTo(w / 2 + (i - 8) * 80, 0); g.lineTo(w / 2 + (i - 8) * 210, h); g.stroke(); } dab(g, 500, 0, 0, w, h, ['#58a4d4', '#254f8e'], .18, 60); }
    else { g.fillStyle = '#dfc08e'; g.beginPath(); g.ellipse(w / 2, h * .42, w * .7, 64, 0, 0, 7); g.fill(); dab(g, 1400, 0, 0, w, h, ['#9ad468', '#5c9c49', '#77b956', '#cdb27e'], .35, 34); }
  }, -2.05, -.6, 34).position.y = -3.1;
  const under = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: night ? '#1a3f77' : '#5a9c4c' })); under.position.set(0, -20.6, -.7); scene.add(under);
  if (!night) return; for (let i = 0; i < 16; i++) { const b = glow('#6fe0ff', .2 + R() * .3, .6); b.position.set(R() * 24 - 12, R() * 7, -3 - R() * 3); b.userData.v = .3 + R() * .5; scene.add(b); (scene.userData.bub ||= []).push(b); }
}

export class Battle {
  constructor({ party, items, foes, theme, hud, calm, boss, onEnd }) {
    Object.assign(this, { party, items, hud, calm, boss, onEnd }); this.scene = new THREE.Scene(); backdrop(this.scene, theme);
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 80); this.units = []; this.shots = []; this.fx = []; this.stop = 0; this.shake = 0; this.combo = 0; this.comboT = 0; this.best = 0; this.T = 0; this.intro = 1.1; this.over = 0; this.zones = [];
    for (const [i, id] of ['teo', 'iara'].entries()) { const p = party[id]; if (!p.on) continue; const s = stats(id, p.lv); this.add({ id, team: 0, name: id, spr: makeSprite(personFrames(id), 'idle0', { shadow: false }), x: -3.2 - i * 2.4, z: .3 - i * .5, face: 1, max: s.hp, hp: Math.max(p.hp, 1), maxTp: s.tp, tp: p.tp, sp: 100, atk: s.atk, def: s.def, h: 1.6 }); }
    foes.forEach((id, i) => { const m = MONS[id]; this.add({ id, team: 1, m, name: m.name, spr: makeSprite(monFrames(id), 'i0', { shadow: false }), x: 3 + i * 1.8, z: -.2 - i * .3 + (i % 2) * .7, face: -1, max: m.hp, hp: m.hp, atk: m.atk, def: m.def, h: m.h, fly: m.fly || 0, cd: .7 + i * .7 }); });
    this.hero = this.units[0]; this.mate = this.units.find(u => u.id === 'iara'); this.camX = 0; if (this.mate) this.mate.cd = 1.5; hud.start(this);
  }
  add(u) {
    u.fly ||= 0; Object.assign(u, { y: 0, vx: 0, vy: 0, st: 'idle', act: null, t: 0, hurt: 0, inv: 0, chain: 0, flash: 0, bob: Math.random() * 6 }); u.r = u.m?.boss ? 1.3 : .5;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(u.r * 1.15, 18).rotateX(-Math.PI / 2 + .5), new THREE.MeshBasicMaterial({ color: '#0a1530', transparent: true, opacity: .35, depthWrite: false })); u.shadow = sh; u.spr.renderOrder = 5; this.scene.add(u.spr, sh); this.units.push(u);
  }
  foes() { return this.units.filter(u => u.team && !u.dead); }
  near(u, team = 1 - u.team) { let b = null; for (const q of this.units) if (q.team === team && !q.dead && (!b || Math.abs(q.x - u.x) < Math.abs(b.x - u.x))) b = q; return b; }
  begin(u, k) { u.act = ACT[k]; u.ak = k; u.t = 0; u.done = 0; u.conn = 0; if (u.act.tint) { sfx('art'); this.ring(u.x, u.y + .8, u.act.tint); } else sfx('swing'); }
  ring(x, y, color, s = 2.4) { const g = glow(color, s, .9); g.position.set(x, y, .8); this.scene.add(g); this.fx.push({ o: g, t: 0, d: .35, grow: 3 }); }
  slash(u, big) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: slashTex(), color: u.act.tint || '#ffffff', transparent: true, opacity: .95, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); m.position.set(u.x + u.face * 1.05, u.y + .95, .9); m.scale.set(u.face * (big ? 1.35 : 1), big ? 1.35 : 1, 1); m.rotation.z = u.face * (u.ak === 'a2' || u.ak === 'ascenso' ? .7 : u.ak === 'a3' || u.ak === 'raio' ? 0 : -.5); this.scene.add(m); this.fx.push({ o: m, t: 0, d: .16, grow: .6 }); }
  spark(x, y, color = '#fff3b0', n = 7) { for (let i = 0; i < n; i++) { const g = glow(color, .3 + Math.random() * .35, 1); g.position.set(x, y, 1); this.scene.add(g); const a = Math.random() * 6.3, v = 2 + Math.random() * 5; this.fx.push({ o: g, t: 0, d: .35, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } }
  damage(a, d, pw, o = {}) {
    if (d.dead || d.inv > 0 || this.over) return false;
    let v = Math.max(1, (a.atk * pw * (.92 + Math.random() * .16) - d.def * .5) * (a.sp !== undefined ? .6 + .4 * a.sp / 100 : 1)); const from = Math.sign(a.x - d.x) || 1;
    const block = d.guard && d.face === from; if (block) { v *= .22; if (d.sp !== undefined) d.sp = Math.max(0, d.sp - 12); }
    v = Math.round(v); d.hp = Math.max(0, d.hp - v); d.flash = .09; this.stop = Math.max(this.stop, o.art || o.kb ? .07 : .045); sfx(block ? 'block' : 'hit'); this.spark(d.x + from * .3, d.y + d.h * .55 + d.fly, block ? '#9fd8ff' : a.team ? '#ff9a7a' : '#fff3b0');
    this.hud.num(d, v, block ? 'blk' : d.team ? '' : 'bad'); if (!d.team && !this.calm) this.shake = .18; if (!a.team) { this.combo++; this.comboT = 1.7; this.best = Math.max(this.best, this.combo); }
    if (d.hp <= 0) return this.kill(d), true;
    if (block) { d.vx = -from * 2.5; return true; }
    if (d.m?.boss) { d.chain++; if (d.chain >= 16 && !d.act) { d.chain = 0; d.hurt = 1.6; d.act = null; this.hud.label('Guardião atordoado!'); } return true; }
    if (d.act?.armor || (d.act && d.team && !o.art && d.t > d.m.wind * (d.m.armor ? 0 : .35))) return true;
    d.act = null; d.cast = null; d.hurt = d.team ? .42 : .3; d.vx = -from * (o.kb || 1.4); if (o.up) d.vy = o.up; else if (d.y > .1) d.vy = 2.6;
    if (d.team && ++d.chain >= 6) { d.chain = 0; d.inv = .7; d.vx = -from * 8; d.vy = 4; d.cd = .15; } if (!d.team) d.inv = .5; return true;
  }
  kill(d) { d.dead = 1; d.act = null; d.cast = null; d.guard = 0; this.ring(d.x, d.y + d.h / 2, d.team ? '#bff7ff' : '#ff8080', 4); if (d.team) { sfx('boom'); if (!this.foes().length) this.finish(1); } else if (d === this.hero) this.finish(0); else this.hud.label('Iara caiu! Use um Gel dourado'); }
  finish(win) { if (this.over) return; this.over = 1; this.win = win; this.endT = 0; this.stop = .35; if (win) setTimeout(() => sfx('win'), 350); else sfx('lose'); }
  flee() { if (this.boss) return false; this.over = 1; this.fled = 1; this.endT = 1.4; return true; }
  use(id) {
    const it = ITEMS[id]; if (!this.items[id]) return false; this.items[id]--; sfx('heal');
    for (const u of this.units) if (!u.team) { if (u.dead && !(it.hp === 1)) continue; if (u.dead) { u.dead = 0; u.hp = 1; } if (it.hp) { const v = Math.min(u.max - u.hp, Math.round(u.max * it.hp)); u.hp += v; this.hud.num(u, v, 'heal'); } if (it.tp) { const v = Math.min(u.maxTp - u.tp, Math.round(u.maxTp * it.tp)); u.tp += v; this.hud.num(u, v + ' TP', 'tp'); } this.ring(u.x, u.y + .8, '#a7ffb0', 3); }
    return true;
  }
  tryArt(u, k) { const a = ARTS[k]; if (a.lv && this.party.teo.lv < a.lv) { this.hud.label(a.name + ': aprende no nível ' + a.lv); return; } if (u.tp < a.tp) { this.hud.label('TP insuficiente'); sfx('no'); return; } u.tp -= a.tp; this.hud.label(a.name); this.begin(u, k); }
  player(u, dt, inp) {
    const ground = u.y <= 0 && u.vy <= 0; if (inp.hit('a')) u.buf = ['a', .25]; if (inp.hit('b')) u.buf = ['b', .25]; if (u.buf && (u.buf[1] -= dt) < 0) u.buf = null; if (inp.hit('j') && ground && !u.act && !u.hurt) { u.vy = 8.6; sfx('jump'); }
    u.guard = 0; if (u.hurt > 0) return; const can = !u.act || (u.t > .19 && u.conn && !ARTS[u.ak]);
    if (u.buf && can) {
      const [b] = u.buf, dir = Math.abs(inp.x) > .4 ? Math.sign(inp.x) : 0;
      if (b === 'b') { u.buf = null; if (dir) u.face = dir; const k = inp.y > .5 ? 'ascenso' : inp.y < -.5 ? 'farol' : dir ? 'raio' : 'lamina'; this.tryArt(u, k); return; }
      if (!u.act || u.ak !== 'a3') { u.buf = null; if (dir) u.face = dir; else if (!u.act) { const n = this.near(u); if (n && Math.abs(n.x - u.x) < 2.6) u.face = Math.sign(n.x - u.x) || u.face; } if (!ground) { if (!u.act) this.begin(u, 'air'); } else { this.begin(u, u.act ? (u.ak === 'a1' ? 'a2' : u.ak === 'a2' ? 'a3' : 'a1') : 'a1'); u.sp = Math.max(0, u.sp - 9); } return; }
    }
    if (u.act) return; if (inp.down('g') && ground) { u.guard = 1; u.vx = 0; const n = this.near(u); if (n) u.face = Math.sign(n.x - u.x) || 1; return; }
    if (Math.abs(inp.x) > .25) { u.face = Math.sign(inp.x); u.vx = u.face * 5.4; } else if (ground) u.vx = 0;
  }
  iara(u, dt) {
    if (u.hurt > 0) return; const e = this.near(u), h = this.hero;
    if (u.cast) { u.vx = 0; u.cast.t -= dt; if (Math.random() < dt * 14) this.spark(u.x + u.face * .3, .3, u.cast.color, 1); if (u.cast.t <= 0) { const c = u.cast; u.cast = null; u.cd = 1.1; u.tp -= c.tp; this.hud.label(c.name); c.go(); } return; }
    u.cd -= dt; if (!e) { u.vx = 0; return; } u.face = Math.sign(e.x - u.x) || 1; const gap = Math.abs(e.x - u.x); u.vx = 0;
    if (gap < 3 && Math.abs(u.x) < LIM - .4) u.vx = -u.face * 3.6; else if (gap > 7.5) u.vx = u.face * 3.2; if (u.cd > 0) return;
    const weak = [h, u].filter(q => !q.dead && q.hp < q.max * .5).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; const cast = (name, t, tp, color, go) => { u.cast = { name, t, tp, color, go }; };
    if (weak && u.tp >= 12) cast('Maré Mansa', 1.1, 12, '#a7ffb0', () => { const v = Math.min(weak.max - weak.hp, Math.round(weak.max * .38)); weak.hp += v; this.hud.num(weak, v, 'heal'); this.ring(weak.x, 1, '#a7ffb0', 4); sfx('heal'); });
    else if (u.tp >= 14 && Math.random() < .55) cast('Chuva de Brasas', 1.4, 14, '#ff9a4d', () => this.zones.push({ x: e.x, t: 0, n: 0, u }));
    else cast('Estilhaço', .55, 0, '#8fd8ff', () => { sfx('art'); this.shoot(u, { v: 11, p: .9, color: '#8fd8ff', s: .9 }); u.tp = Math.min(u.maxTp, u.tp + 2); });
  }
  shoot(u, o) { const g = new THREE.Group(), y = u.y + (o.y ?? .9) + u.fly * .5; if (o.blade) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: slashTex(), color: o.color, transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending })); m.scale.x = u.face; g.add(m); } g.add(glow(o.color, o.s * 1.6, .9)); g.position.set(u.x + u.face * .8, y, .7); this.scene.add(g); this.shots.push({ o: g, u, dir: u.face, life: 1.6, seen: new Set(), ...o, vy: o.vy || 0 }); }
  foeAI(u, dt) {
    const m = u.m; if (u.hurt > 0) return; const e = this.hero.dead ? this.mate : (this.mate && !this.mate.dead && (u.aim ??= Math.random()) < .28 ? this.mate : this.hero); if (!e) return;
    if (u.act) {
      const a = u.act; u.t += dt; if (!a.fired && u.t >= a.wind) { a.fired = 1; a.fire(); } if (a.fired && a.tick) a.tick(dt); if (u.t > a.wind + a.rec) { u.act = null; u.cd = (.5 + Math.random() * 1.1) * (m.boss && u.hp < u.max * .5 ? .55 : 1); u.aim = Math.random(); } return;
    }
    u.cd -= dt; const dx = e.x - u.x, g = Math.abs(dx); u.face = Math.sign(dx) || u.face;
    if (g > m.reach * .8) u.vx = u.face * m.spd * (u.cd < 0 ? 1.5 : .7); else u.vx = 0; if (u.cd > 0 || g > m.reach) return;
    const strike = (r, p, o = {}) => { for (const q of this.units) if (!q.team && !q.dead) { const D = (q.x - u.x) * u.face; if (D > -(o.back || .3) && D < r && q.y < (o.high || 1.9)) this.damage(u, q, p, { kb: o.kb || 3, up: o.up }); } }; u.vx = 0; u.t = 0; this.hud.warn(u);
    if (m.kind === 'hop') u.act = { wind: m.wind, rec: .55, fire: () => { u.vy = 5; u.vx = u.face * 5.5; u.hitOnce = 0; }, tick: () => { if (!u.hitOnce && Math.abs(e.x - u.x) < .95 && Math.abs(e.y - u.y) < 1.2) { u.hitOnce = 1; this.damage(u, e, 1, { kb: 3 }); } } };
    else if (m.kind === 'claw') u.act = { wind: m.wind, rec: .5, fire: () => { u.vx = u.face * 3; sfx('swing'); strike(2.3, 1.1); } };
    else if (m.kind === 'zap') u.act = { wind: m.wind, rec: .6, fire: () => { sfx('zap'); this.shoot(u, { v: 6.5, p: 1, color: '#d68bff', s: .9, y: .7 }); } };
    else { const r = Math.random(), low = u.hp < u.max * .5; if (r < .5) { u.pose = 'a'; u.act = { wind: m.wind, rec: .6, fire: () => { sfx('swing'); strike(4, 1, { kb: 6 }); } }; } else if (r < .8 || !low) { u.pose = 'b'; u.act = { wind: 1, rec: .8, fire: () => { sfx('boom'); if (!this.calm) this.shake = .4; strike(2.6, 1.2, { high: 1, up: 5 }); for (const s of [-1, 1]) this.shoot({ ...u, face: s }, { u, v: 7, p: .8, color: '#ffb35c', s: 1.3, y: .4, low: 1 }); } }; } else { u.pose = 'b'; this.hud.label('Maré Cheia'); u.act = { wind: 1.2, rec: 1.2, fire: () => { sfx('fire'); for (let i = 0; i < 5; i++) this.shoot({ ...u, x: e.x - 4 + i * 2, y: 7 + i * .7, face: 1 }, { u, v: 0, vy: -7, p: .7, color: '#6fd8ff', s: 1.2 }); } }; } }
  }
  update(dt, inp) {
    this.T += dt; if (this.stop > 0) { this.stop -= dt; this.animate(0); return; } if (this.intro > 0) { this.intro -= dt; this.animate(dt); return; }
    if (this.over) { this.endT += dt; for (const u of this.units) { u.vx *= .8; } if (this.endT > 1.7 && !this.sent) { this.sent = 1; this.sync(); this.onEnd(this); } }
    else { this.player(this.hero, dt, inp); if (this.mate && !this.mate.dead) this.iara(this.mate, dt); for (const u of this.foes()) this.foeAI(u, dt); }
    if ((this.comboT -= dt) < 0) this.combo = 0;
    for (const u of this.units) {
      if (u.hurt > 0 && (u.hurt -= dt) <= 0) { u.hurt = 0; if (u.team && !u.m.boss) u.cd = Math.min(u.cd, .25); } u.inv = Math.max(0, u.inv - dt); u.flash -= dt; if (u.sp !== undefined && !u.act && !u.guard) u.sp = Math.min(100, u.sp + dt * 32); if (u === this.hero && this.combo) u.tp = Math.min(u.maxTp, u.tp + dt * 2.4);
      if (u.act && !u.team) { const a = u.act; u.t += dt; if (u.y <= 0) u.vx = 0; if (a.mv && u.t > a.mv[0] && u.t < a.mv[1]) { const n = this.near(u); u.vx = n && (n.x - u.x) * u.face > 0 && Math.abs(n.x - u.x) < 1.1 && u.ak !== 'raio' ? 0 : u.face * a.mv[2]; } if (a.vy && !u.lift && u.t > a.vy[0]) { u.lift = 1; u.vy = a.vy[1]; } if (a.shot && !u.shotd && u.t > a.shot) { u.shotd = 1; this.shoot(u, { v: 12, p: 1.7, color: '#6fe6ff', s: 1, blade: 1, art: 1 }); }
        while (a.h && u.done < a.h.length && u.t >= a.h[u.done].t) { const h = a.h[u.done++]; if (h.boom) { this.ring(u.x, 1.2, h.boom, 7); sfx('boom'); if (!this.calm) this.shake = .3; } else this.slash(u, h.kb); for (const q of this.foes()) { const D = (q.x - u.x) * u.face; if (D < h.x + q.r * .6 && D > -(h.back || .5) - q.r * .5 && Math.abs(q.y - u.y) < (h.y || 1.8) + q.h * .3) if (this.damage(u, q, h.p, h)) u.conn = 1; } }
        if (u.act && u.t >= a.d) { u.act = null; } if (!u.act) u.lift = u.shotd = 0; }
      else if (!u.team) u.lift = u.shotd = 0;
      u.vy -= G * dt; u.y += u.vy * dt; if (u.y <= 0) { u.y = 0; u.vy = Math.max(0, u.vy); } if (u.hurt > 0 || (u.team && u.act)) u.vx *= Math.pow(.02, dt); u.x = Math.max(-LIM, Math.min(LIM, u.x + u.vx * dt));
    }
    for (const u of this.foes()) for (const q of this.foes()) if (u !== q && Math.abs(u.x - q.x) < .9) u.x += (u.x > q.x || (u.x === q.x && u.z > q.z) ? 1 : -1) * dt * .9;
    this.shots = this.shots.filter(s => { s.life -= dt; s.o.position.x += s.dir * s.v * dt; s.o.position.y += s.vy * dt; if (s.o.position.y < .1 && s.vy) { this.spark(s.o.position.x, .2, s.color); s.life = 0; } if (!this.over) for (const q of this.units) if (q.team !== s.u.team && !q.dead && !s.seen.has(q) && Math.abs(q.x - s.o.position.x) < q.r + .45 && s.o.position.y > q.y - .3 && s.o.position.y < q.y + q.h + q.fly + .4) { s.seen.add(q); this.damage({ ...s.u, x: s.o.position.x - s.dir }, q, s.p, { kb: 2.5, art: s.art }); if (!s.blade) s.life = 0; } if (s.life <= 0) { this.scene.remove(s.o); return false; } return true; });
    this.zones = this.zones.filter(z => { z.t += dt; if (z.t > z.n * .16) { z.n++; const x = z.x + (Math.random() - .5) * 2.4; this.ring(x, .6, '#ff9a4d', 2.2); this.spark(x, .4, '#ffd27a', 5); if (z.n === 1) sfx('fire'); if (z.n % 2) for (const q of this.foes()) if (Math.abs(q.x - z.x) < 1.8) this.damage(z.u, q, .75, { art: 1 }); } return z.n < 7 && !this.over; });
    this.animate(dt);
  }
  sync() { for (const u of this.units) if (!u.team) { const p = this.party[u.id]; p.hp = Math.max(u.dead ? 1 : u.hp, 1); p.tp = Math.round(u.tp); } }
  animate(dt) {
    for (const b of this.scene.userData.bub || []) { b.position.y += dt * b.userData.v; if (b.position.y > 7) b.position.y = 0; }
    this.fx = this.fx.filter(f => { f.t += dt; const k = f.t / f.d; if (k >= 1) { this.scene.remove(f.o); f.o.material.dispose(); return false; } f.o.material.opacity = 1 - k; if (f.grow) f.o.scale.multiplyScalar(1 + f.grow * dt); if (f.vx !== undefined) { f.o.position.x += f.vx * dt; f.o.position.y += f.vy * dt; f.vy -= 9 * dt; } return true; });
    for (const u of this.units) {
      const s = u.spr; u.bob += dt; let k; const i = (u.bob * 2.4 | 0) % 2;
      if (!u.team) { if (u.dead) k = 'dead'; else if (this.over && this.win && this.endT > .3) k = 'win'; else if (u.act) { for (const [t, f] of u.act.f) if (u.t >= t) k = f; } else if (u.hurt > 0) k = 'hurt'; else if (u.guard) k = 'guard'; else if (u.cast) k = 'cast'; else if (u.y > .05) k = 'jump'; else if (Math.abs(u.vx) > .5) k = 'run' + (u.bob * 11 | 0) % 4; else k = 'idle' + i; }
      else { const b = u.pose === 'b' ? '2' : ''; k = u.dead || u.hurt > 0 ? 'h' : u.act ? (u.act.fired ? 's' : 'w') + (u.m.boss ? b : '') : 'i' + i; }
      s.setFrame(k); s.scale.x = u.team ? -u.face : u.face; s.position.set(u.x, u.y + u.fly + (u.fly ? Math.sin(u.bob * 2) * .12 : 0), u.z); const c = u.flash > 0 ? 4 : u.team && u.act && !u.act.fired && (u.t * 14 | 0) % 2 ? 1.7 : 1; s.material.color.setRGB(c, c, c);
      if (u.team && u.dead) { s.material.transparent = true; s.material.alphaTest = .02; s.material.opacity = Math.max(0, (s.material.opacity || 0) - dt * 1.8); u.shadow.visible = false; } u.shadow.position.set(u.x, .02, u.z - .05); u.shadow.scale.setScalar(Math.max(.4, 1 - u.y * .12)); s.visible = !(u.inv > 0 && !u.team && !u.dead && (this.T * 18 | 0) % 2);
    }
    this.shake = Math.max(0, this.shake - dt); this.hud.update(this, dt);
  }
  view(aspect, portrait) {
    const h = this.hero, e = this.near(h, 1) || h, need = Math.max(portrait ? 6.6 : 9.5, Math.min(16, Math.abs(h.x - e.x) + (portrait ? 3.2 : 6.5))), tan = Math.tan(Math.PI / 12), dist = Math.max(this.boss ? 14.5 : 12.5, need / (2 * tan * aspect)), z = this.dist = this.dist ? this.dist + (dist - this.dist) * .05 : dist * (this.intro > .5 ? .8 : 1);
    this.camX += (Math.max(-5, Math.min(5, (h.x + e.x) / 2)) - this.camX) * .07; const s = this.shake * .35; this.cam.aspect = aspect; this.cam.position.set(this.camX + (Math.random() - .5) * s, 2.5 + (portrait ? .2 : 0) + (Math.random() - .5) * s, z); this.cam.lookAt(this.cam.position.x, portrait ? 1.2 : 1.7, 0); this.cam.updateProjectionMatrix(); return this.cam;
  }
}
