// Os heróis viajantes: quem está parado na ilha, quem anda junto (um por vez) e com quem se joga na ilha livre.
import * as THREE from 'three';
import { LUGARES } from './lugares.js';
import { clamp, ss, dAng, amortece } from './ruido.js';
import { U } from './mat.js';
import { Cavaleiro } from './cavaleiro.js';
import { chamaHeroi } from './herois.js';
import { fazPipa, PIPAS } from './gente.js';
import { BICHOS } from './fauna.js';
import { VIAJANTES, IDS, trata } from './viajantes.js';
import { lado, metros } from './objetivos.js';
import { OP, guardaOp } from './menus.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), LG = Object.fromEntries(LUGARES.map(l => [l.id, l])), v = V(), o = V();
export class Companhia {
  constructor(j) {
    this.j = j; this.corpos = {}; this.eu = 'teo'; this.s = null; this.tAr = 0; this.tLis = 9; this.corpos.teo = j.jog.p; this.col = []; this.casa = {};
    for (const id of IDS) { const [x, z] = this.vaga(VIAJANTES[id]); this.casa[id] = { id, nome: VIAJANTES[id].nome, pos: V(x, Math.max(0, j.ter.altura(x, z)), z), dir: 0, d0: 0, c: null }; const l = LG[VIAJANTES[id].lug]; const c = this.casa[id]; c.dir = c.d0 = l ? Math.atan2(l.x - x, l.z - z) : Math.PI; }
  }
  // um canto plano, seco e livre perto do lugar
  vaga(g) {
    const T = this.j.ter, O = this.j.obras; if (g.em) return g.em; const l = LG[g.lug], q = V(), arv = [];
    for (let R = g.longe; R < 60; R += 1.5) for (let k = 0; k < 16; k++) { const a = k * .393 + .3, x = l.x + Math.sin(a) * R, z = l.z + Math.cos(a) * R, h = T.altura(x, z); if (h < 1.2 || T.normal(x, z).y < .95) continue; q.set(x, h, z); if (O.col.tira(q, .9, 1.8)) continue; arv.length = 0; this.j.arv.colisores(x, z, arv); if (arv.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + 1)) continue; if (O.interage.some(f => Math.hypot(f.pos.x - x, f.pos.z - z) < 2.4)) continue; return [x, z]; }
    return [l.x + g.longe, l.z];
  }
  get id() { const c = this.j.E.cia; return c && c !== this.eu && VIAJANTES[c] ? c : ''; }
  conhece(id) { return id === 'teo' || !!this.j.E.herois[id]; }
  // a ajuda vale para quem anda junto e também para quem está jogando
  tem(id) { return this.id === id || this.eu === id; }
  // o corpo já baixado, ou nulo enquanto baixa
  corpo(id) {
    const c = this.corpos[id]; if (c) return c.g ? c : null; if (this.falhou?.[id] > performance.now()) return null;
    if (id === 'teo') return this.corpos.teo = new Cavaleiro();
    this.corpos[id] = chamaHeroi(id).then(async p => { p.g.rotation.order = 'YXZ'; try { await this.j.posf?.ren.compileAsync?.(p.g, this.cam ||= new THREE.PerspectiveCamera(), this.j.cena); } catch { } return this.corpos[id] = p; }, () => { delete this.corpos[id]; (this.falhou ||= {})[id] = performance.now() + 15000; if (this.espera === id || this.id === id) this.j.ui.aviso(`Não deu para chamar ${VIAJANTES[id].nome}. Veja a internet`); }); return null;
  }
  poe(p, on) { if (!p || p === this.j.jog.p) return; if (on && !p.g.parent) this.j.cena.add(p.g); else if (!on && p.g.parent) this.j.cena.remove(p.g); }

  // ---------- começo de jogo
  comeca() {
    const j = this.j; j.E.herois ||= {}; this.larga(); for (const id of IDS) if (id !== this.eu) this.poe(this.corpos[id]?.g && this.corpos[id], false); this.livraCasas(); this.encarna(j.modo === 'livre' && VIAJANTES[OP.eu] ? OP.eu : 'teo', 1);
  }
  livraCasas() { for (const c of Object.values(this.casa)) if (c.c) { this.j.obras.col.some(c.c); c.c = null; } }

  // ---------- jogar com outra pessoa: a escolha vale para a ilha livre e fica guardada com os ajustes
  escolhe(id) { OP.eu = id; guardaOp(); if (this.j.modo === 'livre') this.encarna(id); }
  encarna(id, quieto) { this.espera = id; const p = this.corpo(id); if (p) return this.troca(id, p, quieto); this.quieto = quieto; }
  troca(id, p, quieto) {
    const j = this.j, J = j.jog, v0 = J.p; this.espera = null; if (this.eu === id && v0 === p) return; if (this.s?.id === id) this.larga(); const casa = this.casa[id]; if (casa.c) { j.obras.col.some(casa.c); casa.c = null; }
    p.g.rotation.order = 'YXZ'; p.g.add(J.pipa); p.tronco.add(j.mini, j.ativ.vara); p.cabeca.add(j.ativ.chapeu); j.cena.remove(v0.g); J.p = p; if (!p.g.parent) j.cena.add(p.g); p.g.visible = true; p.diz = 0; this.eu = id; j.eu = null; j.falante = null; j.ativ.veste();
    if (!quieto) { this.sopra(J.pos); j.som.toca('abre'); }
  }
  // o que os vizinhos dizem para quem está jogando
  trata(txt) { return trata(this.eu, txt); }
  quem(nome) { return this.s?.nome === nome ? this.s : Object.values(this.casa).find(c => c.nome === nome && c.p); }

  // ---------- chamar e dispensar
  chama(id) { const j = this.j, E = j.E; if (id === this.eu) return; this.larga(); E.herois[id] = 1; E.cia = id; this.corpo(id); this.novo = 1; j.salva(); if (!E.dicas.cia) { E.dicas.cia = 1; j.ui.dica('Para trocar de companhia ou jogar com outra pessoa, abra a pausa e entre em Heróis.', 8); } }
  dispensa() { const s = this.s; if (s) this.sopra(s.pos); this.larga(); this.j.E.cia = ''; this.j.salva(); }
  larga() { const s = this.s; if (!s) return; s.p.g.remove(s.pipa); s.p.g.rotation.set(0, 0, 0); this.poe(s.p, false); this.s = null; }
  sopra(p) { this.j.ef.solta(16, { x: p.x, y: p.y + 1, z: p.z }, { cor: '#fff6d8', k: 1.6, v: .8, t: .2, f: 2.6, fy: 2, esp: .9 }); }
  async conversa(c) {
    const j = this.j, J = j.jog, id = c.id, g = VIAJANTES[id], junto = c === this.s, novo = !this.conhece(id), livre = j.modo === 'livre'; j.preso = true; c.falando = 1; J.vel.set(0, 0, 0); J.dir = Math.atan2(c.pos.x - J.pos.x, c.pos.z - J.pos.z); j.filma(c);
    const papo = g.papo[(j.E.papos = (j.E.papos || 0) + 1) % g.papo.length]; let r;
    if (junto) { r = await j.ui.fala(g.nome, papo, ['Vamos', `Até logo, ${g.nome}`], g.voz); if (r === 1) await j.ui.fala(g.nome, g.fica, null, g.voz); }
    else { const op = ['Vem comigo', ...(livre ? [`Jogar com ${g.nome}`] : []), 'Agora não']; r = await j.ui.fala(g.nome, novo && g.oi || papo, op, g.voz); j.E.herois[id] = 1; if (r === 0) await j.ui.fala(g.nome, g.vem, null, g.voz); if (!livre && r === 1) r = 2; }
    c.falando = 0; c.p.diz = 0; j.fimFala(); j.preso = false; if (junto) { if (r === 1) this.dispensa(); } else if (r === 0) { const de = c.pos.clone(), dir = c.dir; this.chama(id); this.de = [de, dir]; if (novo) j.ui.lugar(g.nome, g.ajuda); } else if (r === 1) { this.escolhe(id); } else j.salva();
  }
  interage(pe) {
    for (const c of Object.values(this.casa)) if (c.p && c.perto) pe(c.pos, 2.4, `Falar com ${c.nome}`, () => this.conversa(c));
    const s = this.s, J = this.j.jog; if (s && J.modo === 'chao' && s.modo === 'chao' && this.tPar > 1.1 && Math.abs(dAng(J.dir, Math.atan2(s.pos.x - J.pos.x, s.pos.z - J.pos.z))) < 1.9) pe(s.pos, 2.5, `Falar com ${s.nome}`, () => this.conversa(s), 2.2, -4);
  }

  // ---------- por quadro
  passo(dt, t) {
    const j = this.j, J = j.jog, p = J.pos, cine = document.body.classList.contains('cine'); if (this.espera) { const b = this.corpo(this.espera); if (b) this.troca(this.espera, b, this.quieto); }
    this.tPar = J.vh < .3 && J.modo === 'chao' ? (this.tPar || 0) + dt : 0; J.alento = this.tem('aurora') ? .5 : 1; J.alentoC = this.id === 'teo' ? .5 : 1;
    // quem está em casa
    for (const c of Object.values(this.casa)) {
      const fora = c.id === this.eu || c.id === this.id, d = Math.hypot(c.pos.x - p.x, c.pos.z - p.z); c.perto = !fora && d < 170; if (!c.perto) { if (c.p && !fora) this.poe(c.p, false); c.p = null; if (c.c && fora) { j.obras.col.some(c.c); c.c = null; } if (!fora && d < 230) this.corpo(c.id); continue; }
      const b = c.p = this.corpo(c.id); if (!b) continue; this.poe(b, true); c.c ||= j.obras.col.cil(c.pos.x, c.pos.z, .34, c.pos.y - .5, c.pos.y + 1.4); c.dir += dAng(c.dir, c.falando || d < 7 ? Math.atan2(p.x - c.pos.x, p.z - c.pos.z) : c.d0) * (1 - Math.exp(-4 * dt)); b.g.position.copy(c.pos); b.g.rotation.set(0, c.dir, 0); b.g.visible = true;
      b.anima(dt, { modo: 'chao', vel: 0, vy: 0, t: t + 3, fala: b.diz, vento: j.ventoEm(c.pos.x, c.pos.z), acena: d > 6 && d < 16 && !this.conhece(c.id) });
    }
    // quem anda junto
    const id = this.id; if (this.s && this.s.id !== id) this.larga(); if (id && !this.s) { const b = this.corpo(id); if (b) this.entra(id, b); } if (this.s) this.segue(dt, t, cine);
    // luz do cajado: acende com a noite
    const L = U.uFogo.value[2], quem = this.eu === 'celeste' ? J.p : this.id === 'celeste' && this.s && !cine ? this.s.p : null, q = quem ? ss(.15, .6, Math.max(U.uNoite.value, U.uLampada.value * .8)) : 0; this.luz = amortece(this.luz || 0, q, 3, dt); if (quem && this.luz > .01) { v.set(0, .42, 0).applyMatrix4(quem.espada.matrixWorld); L.set(v.x, v.y, v.z, this.luz * (2.7 + Math.sin(t * 2.3) * .06)); } else L.w = 0;
    if (this.tem('lis') && !j.preso) this.avista(dt);
  }
  entra(id, b) {
    const j = this.j, J = j.jog, g = VIAJANTES[id], pipa = fazPipa(PIPAS[g.pipa % PIPAS.length]); pipa.position.set(0, 2.3, .1); pipa.visible = false; b.g.add(pipa); this.poe(b, true); b.diz = 0;
    const s = this.s = { id, nome: g.nome, p: b, pos: V(), vel: 0, vy: 0, dir: J.dir, modo: 'chao', pipa, abre: 0, lado: 1, tl: 0, roll: 0, preso: 0, golpe: 0, g: b.g }; if (this.de) { s.pos.copy(this.de[0]); s.dir = this.de[1]; this.de = null; } else this.reaparece(this.novo); this.novo = 0;
  }
  // chega por trás da câmera; se não houver chão ali, bem ao lado
  reaparece(aVista) {
    const s = this.s, J = this.j.jog, p = J.pos, y = J.cam.yaw, s0 = J.sobre; let ok = 0; for (const [a, R] of aVista ? [[J.dir + 1.3 * s.lado, 2.1], [J.dir - 1.3 * s.lado, 2.1]] : [[y + Math.PI, 7.5], [J.dir + 1.5 * s.lado, 1.7], [J.dir - 1.5 * s.lado, 1.7]]) { const x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R, h = J.chao(x, z, p.y + .3); if (Math.abs(h - p.y) < 1.6 && J.agua(x, z) - h < 1.1) { s.pos.set(x, h, z); ok = 1; break; } }
    J.sobre = s0; if (!ok) s.pos.set(p.x + Math.sin(J.dir + 1.5) * .9, p.y, p.z + Math.cos(J.dir + 1.5) * .9); s.modo = 'chao'; s.vel = 0; s.vy = 0; s.preso = 0; s.dir = J.dir; if (aVista) this.sopra(s.pos);
  }
  segue(dt, t, cine) {
    { const p = this.j.jog.pos, u = this.ultJ ||= p.clone(), r = Math.hypot(p.x - u.x, p.z - u.z) / Math.max(dt, 1e-3); this.vJ = amortece(this.vJ || 0, r < 40 ? r : 0, 8, dt); u.copy(p); } // velocidade de quem joga, montado ou a pé
    const j = this.j, s = this.s, J = j.jog, p = J.pos, T = j.ter, g = s.g, q = s.pos, ox = q.x, oz = q.z, barco = j.barco.dentro; let curva = 0, inclina = 0, senta = 0; this.tAr = J.modo === 'ar' ? this.tAr + dt : 0;
    g.visible = !cine; const voa = J.modo === 'plana' || (J.modo === 'ar' && this.tAr > .8 && p.y - T.altura(p.x, p.z) > 5 && s.modo === 'plana');
    // na jangada, senta do outro lado do mastro
    if (barco) { const m = j.barco.m; m.updateMatrix(); g.position.copy(v.set(-.62, .32, .75).applyMatrix4(m.matrix)); q.copy(g.position); g.rotation.set(m.rotation.x, m.rotation.y, m.rotation.z, 'YXZ'); s.modo = 'chao'; s.vel = 0; s.dir = m.rotation.y; this.asa(dt, 0); s.p.anima(dt, { modo: 'senta', vel: 0, t: t + 2, fala: s.p.diz, vento: J.vento }); return; }
    // lado oposto ao do Caramelo, sem ficar trocando
    { const c = j.cao.pos, l = j.cao.g.visible && dAng(J.dir, Math.atan2(c.x - p.x, c.z - p.z)) > 0 ? -1 : 1; s.tl = l === s.lado ? 0 : s.tl + dt; if (s.tl > .9) { s.lado = l; s.tl = 0; } }
    if (voa) {
      const X = Math.sin(J.dir), Z = Math.cos(J.dir), k = s.modo === 'plana' ? 1.7 : 2.6; if (s.modo !== 'plana') { s.modo = 'plana'; s.abre = 0; } if (q.distanceTo(p) > 55) q.set(p.x - X * 26, p.y + 6, p.z - Z * 26);
      o.set(p.x + Z * 5.2 * s.lado - X * 1.2, p.y + 1 + Math.sin(t * .9) * .7, p.z - X * 5.2 * s.lado - Z * 1.2); q.addScaledVector(J.vel, dt); q.lerp(o, 1 - Math.exp(-k * dt)); q.y = Math.max(q.y, T.altura(q.x, q.z) + 1.2, J.agua(q.x, q.z) + .8); curva = dAng(s.dir, J.dir); s.dir += curva * (1 - Math.exp(-3 * dt)); s.roll = amortece(s.roll, J.roll, 2.6, dt); s.vel = J.vh; s.vy = J.vel.y;
    } else {
      const n = J.modo === 'escala' ? J.normalLarga(p.x, p.z).clone() : null, ativ = !!j.ativ.m, para = ativ || J.cam.fala || J.modo === 'senta', ang = J.dir + 1.45 * s.lado, R = J.modo === 'monta' || j.rapa?.dentro ? 2.7 : 2; if (n) { const L = Math.hypot(n.x, n.z) || 1; o.set(p.x + n.z / L * 1.9 * s.lado, 0, p.z - n.x / L * 1.9 * s.lado); } else o.set(p.x + Math.sin(ang) * R, 0, p.z + Math.cos(ang) * R);
      const dp = Math.hypot(p.x - q.x, p.z - q.z); let dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz); if (para && dp < 6 || this.vJ < .3 && dp > 1.1 && dp < 3.4 && !n) d = 0; const ny = J.normalLarga(q.x, q.z).y, w = J.agua(q.x, q.z);
      // longe, preso ou em outro andar: chega por trás
      const andar = Math.abs(p.y - q.y) > 4 && dp < 14 && ['chao', 'senta'].includes(J.modo) || J.modo === 'escada' && p.y - q.y > 9; s.preso = d > 5 && s.vel > 1 && s.anda < s.vel * .3 || andar ? s.preso + dt : Math.max(0, s.preso - dt); if (s.modo !== 'plana' && (dp > 38 || s.preso > 1.4) && J.modo !== 'escada' && J.modo !== 'escala' && !j.preso) { this.reaparece(); dx = dz = d = 0; }
      const lim = s.modo === 'nada' ? 5 : ny < .6 && !J.sobre ? 4.4 : j.rapa.dentro ? 21 : 14, alvo = d > (s.vel > .3 ? .5 : 1.3) ? Math.min(lim, d * 2.2 + (this.vJ > 2 ? this.vJ * .6 : 0)) : 0; s.vel = amortece(s.vel, alvo, 6, dt);
      if (s.vel > .12 && d > .05) { curva = dAng(s.dir, Math.atan2(dx, dz)); s.dir += curva * (1 - Math.exp(-9 * dt)); const k = Math.min(1, s.vel * dt / d); q.x += dx * k; q.z += dz * k; s.par = 0; } else { s.par = (s.par || 0) + dt; if (s.par > .5 && dp > .4) { const a = s.falando || s.par % 9 < 4 ? Math.atan2(p.x - q.x, p.z - q.z) : J.dir; s.dir += dAng(s.dir, a) * (1 - Math.exp(-3 * dt)); } }
      // paredes, troncos, Téo e o Caramelo
      v.copy(q); j.obras.col.tira(v, .3); q.x = v.x; q.z = v.z; this.col.length = 0; j.arv.colisores(q.x, q.z, this.col); for (const c of this.col) { if (q.y + .5 >= c[4] || q.y + 1.2 < c[3]) continue; const a = q.x - c[0], b = q.z - c[1], r = Math.hypot(a, b), m = c[2] + .3; if (r < m && r > 1e-4) { q.x = c[0] + a / r * m; q.z = c[1] + b / r * m; } }
      { const a = q.x - p.x, b = q.z - p.z, r = Math.hypot(a, b), m = .85; if (r < m && Math.abs(q.y - p.y) < 1.6) { const k = r > .05 ? 1 / r : 0; q.x = p.x + (k ? a * k : Math.cos(J.dir)) * m; q.z = p.z + (k ? b * k : -Math.sin(J.dir)) * m; } }
      s.anda = Math.hypot(q.x - ox, q.z - oz) / dt; const s0 = J.sobre, h = J.chao(q.x, q.z, Math.max(q.y, s.modo === 'plana' ? q.y : Math.min(p.y, q.y + 1) - .3)), sob = J.sobre; J.sobre = s0; s.roll = amortece(s.roll, 0, 5, dt);
      const piso = w - h > 1.12 ? w - .98 : h, alto = q.y - piso; if (s.modo === 'plana' || alto > 1.2) { // desce com a pipa até o chão ou a água
        s.vy = amortece(s.vy, -clamp(alto * 1.6, 2.2, 9), 3, dt); q.y += s.vy * dt; if (s.modo !== 'plana' && alto > 3) s.modo = 'plana'; if (q.y <= piso + .06) { q.y = piso; s.modo = 'chao'; s.vy = 0; }
      } else if (w - h > 1.12) { s.modo = 'nada'; q.y = amortece(q.y, w - .98 + Math.sin(t * 1.8 + 1) * .04, 7, dt); }
      else if (ny < .6 && !sob && h > 1) { s.modo = 'escala'; q.y = amortece(q.y, h - .2, 14, dt); const m = J.normalLarga(q.x, q.z), L = Math.hypot(m.x, m.z) || 1; inclina = Math.asin(clamp(m.y, 0, .9)) * .8; s.dir += dAng(s.dir, Math.atan2(-m.x, -m.z)) * (1 - Math.exp(-10 * dt)); g.userData.fora = [m.x / L * .3, m.z / L * .3]; }
      else { s.modo = 'chao'; q.y = Math.abs(q.y - h) > 1.5 ? h : amortece(q.y, h, 20, dt); } senta = J.modo === 'senta' && s.modo === 'chao' && s.par > .7;
    }
    // golpe: quem anda junto corta logo depois de você
    if (J.golpe > .3 && !(s.golpe > 0) && !(s.vez > 0)) s.vez = .16; if (s.vez > 0 && (s.vez -= dt) <= 0 && s.modo === 'chao') { s.golpe = .42; s.corta = .17; } if (s.golpe > 0) s.golpe -= dt; if (s.corta > 0 && (s.corta -= dt) <= 0 && s.id === 'caio') j.corta({ pos: q, dir: s.dir, sobre: null });
    this.asa(dt, s.modo === 'plana'); const f = s.modo === 'escala' && g.userData.fora || [0, 0]; g.position.set(q.x + f[0], q.y, q.z + f[1]); s.incl = amortece(s.incl || 0, inclina, 10, dt); g.rotation.set(s.incl, s.dir, s.roll, 'YXZ');
    s.p.anima(dt, { modo: senta ? 'senta' : s.modo, vel: s.modo === 'escala' ? Math.min(3, s.anda || 0) : s.vel, vy: s.vy, t: t + 2, curva: clamp(curva, -1, 1) * 2, merg: J.merg * (s.modo === 'plana' ? 1 : 0), fala: s.p.diz, vento: j.ventoEm(q.x, q.z), acena: s.acena > 0, golpe: s.golpe > 0 ? 1 - s.golpe / .42 : 0 }); if (s.acena > 0) s.acena -= dt;
    // some quando taparia a câmera
    if (!cine) { const c = J.cam, a = c.pos, y = q.y + 1.2; let tapa = Math.hypot(a.x - q.x, a.y - y, a.z - q.z) < 1.05; const F = c.fala?.olho && c.fala.quem !== s ? c.fala : null; if (F) { F.rosto(o); const ux = o.x - F.olho.x, uz = o.z - F.olho.z, k = clamp(((q.x - F.olho.x) * ux + (q.z - F.olho.z) * uz) / (ux * ux + uz * uz || 1)); if (Math.hypot(q.x - F.olho.x - ux * k, q.z - F.olho.z - uz * k) < .7) tapa = true; } g.visible = !tapa; }
  }
  asa(dt, on) { const s = this.s; s.abre = clamp(s.abre + (on ? dt * 4 : -dt * 6), 0, 1); s.pipa.visible = s.abre > .02; if (s.pipa.visible) { s.pipa.scale.setScalar(.2 + .8 * s.abre); s.pipa.position.z = .1 + (.42 + .55 * this.j.jog.merg) * .9; s.pipa.rotation.x = -.04 + this.j.jog.merg * .3; } }
  // Lis: o bicho mais perto que ainda não está no Álbum (sem câmera, a família de capivaras que falta)
  avista(dt) {
    if (this.trilha) this.risca(dt); if ((this.tLis -= dt) > 0) return; this.tLis = 3; const j = this.j, E = j.E, J = j.jog, p = J.pos, eu = this.eu === 'lis'; if (J.modo !== 'chao' || j.ativ.m) return; let m = null, md = 75;
    if (E.camera) { for (const a of j.fauna.alvos()) if (BICHOS[a.id] && a.id !== 'caramelo' && !E.fotos[a.id]) { const d = Math.hypot(a.pos.x - p.x, a.pos.z - p.z); if (d < md && d > 7) { md = d; m = { pos: a.pos, nome: BICHOS[a.id][0] }; } } } else for (const c of j.capis) if (!E.capi[c.i]) { const d = Math.hypot(c.pos.x - p.x, c.pos.z - p.z); if (d < 140 && d > 12 && d < (m ? md : 1e9)) { md = d; m = { pos: c.pos, nome: 'Família de capivaras' }; } }
    if (!m) return; this.tLis = 50; j.ui.aviso(`${eu ? 'Você avistou' : 'Lis avistou'}: ${m.nome}, a ${metros(md)}, ${lado(p, m.pos)}`); this.trilha = { a: m.pos.clone(), t: 6, n: 0, s: 0 }; if (this.s?.id === 'lis') this.s.acena = 1.4;
  }
  risca(dt) { const r = this.trilha, p = this.s?.id === 'lis' ? this.s.pos : this.j.jog.pos, T = this.j.ter; if ((r.t -= dt) < 0) { this.trilha = null; return; } if ((r.n -= dt) > 0) return; r.n = .09; const dx = r.a.x - p.x, dz = r.a.z - p.z, d = Math.hypot(dx, dz) || 1; r.s = (r.s + 2.2) % Math.min(40, d); const x = p.x + dx / d * r.s, z = p.z + dz / d * r.s; this.j.ef.solta(1, V(x, Math.max(0, T.altura(x, z)) + 1, z), { cor: '#b6f07a', k: 2, v: 1.5, t: .15, f: .3, esp: .4, vy: .2 }); }
}
