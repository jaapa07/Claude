// Personagem jogável ou controlado pela máquina: movimento, combo, voo, energia e especial.
import * as T from 'three';
import { Heroi, HEROIS } from './heroi.js'; import { aura } from './efeitos.js'; import { som } from './som.js'; import { explosao, amort, difAng } from './modo.js';
const { hypot, atan2, sin, cos, min, max, PI, random } = Math, A = new T.Vector3(), B = new T.Vector3();
const GOLPES = [
  { a: 'soco1', d: .27, dano: 5, kb: 1.5, stun: .34 }, { a: 'soco2', d: .27, dano: 5, kb: 1.5, stun: .34 }, { a: 'chute', d: .34, dano: 7, kb: 2.5, stun: .42 }, { a: 'gancho', d: .48, dano: 11, kb: 11, up: 6, stun: .75, forte: true },
];
export class Lutador {
  constructor(modo, id, o = {}) {
    this.m = modo; this.id = id; const i = this.info = HEROIS[id]; this.time = o.time || 'h'; this.h = new Heroi(id, o.esc || 1.5); this.pos = new T.Vector3(o.x || 0, 0, o.z || 0); this.pos.y = modo.solo(this.pos.x, this.pos.z); this.v = new T.Vector3(); this.yaw = o.yaw || 0; this.raio = .45; this.alt = this.h.alt;
    this.vidaMax = i.vida * (o.multVida || 1); this.vida = this.vidaMax; this.en = o.en ?? 40; this.enMax = 100; this.forca = i.forca * (o.multForca || 1); this.vel = 5.6 * i.vel; this.est = 'livre'; this.t = 0; this.combo = 0; this.inv = 0; this.lento = 0; this.voando = false; this.vivo = true; this.noChao = true; this.dashT = 0; this.tiroT = 0; this.i = { x: 0, z: 0 }; this.pode = o.pode || {}; this.batidas = 0; this.batT = 0;
    this.aura = aura(i.cor); this.aura.scale.setScalar(o.esc ? o.esc / 1.5 : 1); this.h.raiz.add(this.aura); modo.cena.add(this.h.raiz); modo.herois.push(this); this.sinc();
  }
  sinc() { this.h.raiz.position.copy(this.pos); this.h.raiz.rotation.y = this.yaw; }
  centro(o = new T.Vector3()) { return o.copy(this.pos).setY(this.pos.y + this.alt * .55); }
  muda(e, a) { this.est = e; this.t = 0; this.bateu = false; if (a) { this.h.toca(a); this.h.t = 0; } }
  alvoPerto(r, cone = -1) { let m = null, bd = 1e9; const fx = sin(this.yaw), fz = cos(this.yaw); for (const a of this.m.inimigosDe(this)) { const dx = a.pos.x - this.pos.x, dz = a.pos.z - this.pos.z, dy = a.pos.y - this.pos.y, d = Math.max(.01, hypot(dx, dz, dy * .7)), c = (dx * fx + dz * fz) / d; if (d > r + a.raio || c < cone) continue; const s = d * (1.6 - c * .6); if (s < bd) { bd = s; m = a; } } return m; }
  olha(a, k = 1) { if (a) this.yaw += difAng(this.yaw, atan2(a.pos.x - this.pos.x, a.pos.z - this.pos.z)) * k; }
  ganha(e) { this.en = min(this.enMax, this.en + e * this.info.energia); }
  cura(v) { this.vida = min(this.vidaMax, this.vida + v); }
  recebe(d, o = {}) {
    if (!this.vivo || this.inv > 0 || this.est === 'especial' && this.blindado || this.m.acabou) return 0;
    const F = this.m.fx, c = this.centro(A); if (this.est === 'defesa' && this.en > 1) { d *= .15; this.en = max(0, this.en - 4); this.v.x += (o.dx || 0) * 2.5; this.v.z += (o.dz || 0) * 2.5; F.faisca(c, '#ffffff', 6, { f: 4, tam: .25 }); som('defende'); }
    else {
      const leve = this.leve && !o.forte; som(o.forte ? 'forte' : 'soco'); this.h.u.uFlash.value = .85; F.faisca(c, o.cor || '#ffe9a8', o.forte ? 22 : 9, { f: o.forte ? 9 : 5 }); F.onda(c, '#ffffff', o.forte ? 2 : 1, .22, false);
      if (!leve) { const kb = (o.kb ?? 3) * (o.forte ? 1 : .8); this.v.set((o.dx || 0) * kb, o.up || (this.noChao ? 0 : 1.5), (o.dz || 0) * kb); if (o.up) this.noChao = false; this.muda('dor', 'dor'); this.durDor = o.stun ?? .3; if (o.dx || o.dz) this.yaw = atan2(-o.dx, -o.dz); }
      else this.inv = .6;
    }
    if (o.lento) this.lento = max(this.lento, o.lento);
    this.vida -= d; this.m.fx.dano(this.pos.clone().setY(this.pos.y + this.alt), Math.max(1, Math.round(d)), this.time === 'h' ? '#ff8d8d' : '#fff', o.forte); this.ganha(d * .35);
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; this.voando = false; this.muda('ko', 'caido'); this.v.set((o.dx || 0) * 7, 5, (o.dz || 0) * 7); this.noChao = false; this.m.aoCair?.(this, o.dono); }
    return d;
  }
  atualiza(dt) {
    const i = this.i, m = this.m; this.t += dt; this.inv = max(0, this.inv - dt); this.lento = max(0, this.lento - dt); this.dashT = max(0, this.dashT - dt); this.tiroT = max(0, this.tiroT - dt); if ((this.batT -= dt) < 0) this.batidas = 0;
    const mag = min(1, hypot(i.x, i.z)), livre = this.est === 'livre'; let f, vmax = this.vel * (this.lento ? .5 : 1) * (this.multVel || 1), acel = 12, au = 0;
    if (this.vivo && !m.acabou) {
      if (livre || this.est === 'defesa' || this.est === 'carga') {
        if (i.especial && this.en >= 60) { this.en -= 60; this.especial(); }
        else if (i.dash && this.dashT <= 0 && this.en >= 6) { this.en -= 6; this.dashT = .42; if (mag > .1) { this.dx = i.x / mag; this.dz = i.z / mag; } else { this.dx = sin(this.yaw); this.dz = cos(this.yaw); } this.muda('dash', 'dash'); this.inv = .22; som('dash'); m.fx.onda(this.centro(A), this.info.cor, 1.4, .3, false); }
        else if (i.soco) this.golpe(0);
        else if (i.tiro) this.atira();
        else if (i.defesa) { if (this.est !== 'defesa') this.muda('defesa', 'defesa'); }
        else if (i.carga && this.en < this.enMax) { if (this.est !== 'carga') this.muda('carga', 'carga'); }
        else if (!livre) this.muda('livre');
        if (i.pulo) { if (this.noChao) { this.v.y = 8.6; this.noChao = false; som('vento'); m.fx.onda(this.pos.clone().setY(this.pos.y + .06), '#ffffff', 1, .3); } else if (this.pode.voar) { this.voando = !this.voando; this.v.y = this.voando ? 3 : 0; som('dash'); if (this.voando) m.fx.onda(this.centro(A), this.info.cor, 2.6, .4); } else if (!this.pulo2) { this.pulo2 = true; this.v.y = 7.6; som('vento'); m.fx.onda(this.centro(A), this.info.cor, 1.2, .3); } }
      } else if (this.est === 'golpe' && i.soco) this.fila = true;
    }
    const mover = (vm, k) => { this.v.x = amort(this.v.x, i.x * vm, k, dt); this.v.z = amort(this.v.z, i.z * vm, k, dt); };
    switch (this.est) {
      case 'livre': {
        if (this.voando) vmax *= 2.3; if (this.m.acabou) i.x = i.z = 0; mover(vmax, this.noChao ? acel : 5); const foco = this.foco?.vivo ? this.foco : null;
        if (foco && !this.voando) this.olha(foco, 1 - Math.exp(-14 * dt)); else if (mag > .1) this.yaw += difAng(this.yaw, atan2(i.x, i.z)) * (1 - Math.exp(-12 * dt));
        const vv = hypot(this.v.x, this.v.z); this.h.toca(this.m.acabou ? (this.vivo ? 'vitoria' : 'caido') : this.voando ? (vv > 2 ? 'voar' : 'flutuar') : !this.noChao ? 'pulo' : vv > 3.4 ? 'correr' : vv > .5 ? 'andar' : foco || this.alerta ? 'guarda' : 'parado'); break;
      }
      case 'dash': { const k = 17 * this.info.vel; this.v.x = this.dx * k; this.v.z = this.dz * k; if (!this.voando) this.v.y = max(this.v.y, 0); if (random() < dt * 60) m.fx.faisca(this.centro(A), this.info.cor, 2, { f: 1, tam: .7, vida: .3 }); this.yaw = atan2(this.dx, this.dz); au = .7; if (i.soco) { this.golpe(2); break; } if (this.t > .2) { this.v.x *= .4; this.v.z *= .4; this.muda('livre'); } break; }
      case 'golpe': {
        const g = this.g; f = this.t / g.d; const a = this.alvoG; if (a?.vivo) { this.olha(a, .5); const d = hypot(a.pos.x - this.pos.x, a.pos.z - this.pos.z), q = d - a.raio - .75; const s = f < .45 && q > 0 ? min(17, q / max(.03, (.4 - f) * g.d)) : 0; this.v.x = sin(this.yaw) * s; this.v.z = cos(this.yaw) * s; if (f < .45 && !this.noChao) this.pos.y = amort(this.pos.y, a.pos.y, 12, dt); if (!this.noChao && !this.voando) this.v.y = max(this.v.y, -1); } else { this.v.x = sin(this.yaw) * 2.5 * (1 - f); this.v.z = cos(this.yaw) * 2.5 * (1 - f); }
        if (f > .4 && !this.bateu) { this.bateu = true; const px = sin(this.yaw), pz = cos(this.yaw); let n = 0; for (const e of [...m.inimigosDe(this)]) { const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = hypot(dx, dz) || .01; if (d > 1.55 + e.raio || Math.abs(e.pos.y - this.pos.y) > 1.7 + e.alt * .3 || (dx * px + dz * pz) / d < .1) continue; n++; e.recebe(g.dano * this.forca * (.9 + random() * .2), { dx: dx / d, dz: dz / d, kb: g.kb, up: g.up, stun: g.stun, forte: g.forte, dono: this, cor: this.info.cor2 }); }
          if (n) { this.ganha(4); this.batidas += n; this.batT = 1.6; m.congela(g.forte ? .11 : .045); m.treme(g.forte ? .5 : .16); if (g.forte) m.fx.onda(this.centro(A), this.info.cor, 3, .35, false); } }
        if (f >= 1) { if (this.fila && this.vivo && this.c < 3) this.golpe(this.c + 1); else this.muda('livre'); } break;
      }
      case 'tiro': this.v.x *= 1 - 8 * dt; this.v.z *= 1 - 8 * dt; if (this.t > .2) this.muda('livre'); break;
      case 'carga': this.v.x *= 1 - 10 * dt; this.v.z *= 1 - 10 * dt; this.ganha(30 * dt); au = 1; som('carga'); if (random() < dt * 40) m.fx.faisca(this.pos, this.info.cor, 2, { f: 1.5, sobe: 4, tam: .3, raio: .9 }); if (this.en >= this.enMax) { m.fx.onda(this.centro(A), this.info.cor, 3.5, .4, false); this.muda('livre'); } break;
      case 'defesa': this.v.x *= 1 - 10 * dt; this.v.z *= 1 - 10 * dt; if (this.foco) this.olha(this.foco, .2); break;
      case 'dor': this.v.x *= 1 - 3 * dt; this.v.z *= 1 - 3 * dt; if (this.t > this.durDor && (this.noChao || this.voando || this.t > this.durDor + .3)) { this.muda('livre'); this.inv = .15; } break;
      case 'especial': au = 1; this.v.x *= 1 - 9 * dt; this.v.z *= 1 - 9 * dt; if (!this.voando) this.v.y = max(this.v.y, -1); if (this.passoEsp(dt, this.t) === false) { this.blindado = false; this.muda('livre'); } break;
      case 'ko': this.v.x *= 1 - 3 * dt; this.v.z *= 1 - 3 * dt; break;
    }
    // altura
    if (this.voando) { const s = m.solo(this.pos.x, this.pos.z), alvo = s + (this.altVoo ?? 7); if (this.est !== 'golpe') this.v.y = amort(this.v.y, max(-9, min(9, (alvo - this.pos.y) * 2.2)), 5, dt); au = max(au, .75); if (random() < dt * 30) m.fx.faisca(this.pos, this.info.cor, 1, { f: .6, tam: .5, vida: .5 }); } else this.v.y -= 23 * dt;
    this.pos.addScaledVector(this.v, dt); m.prende(this.pos, this); const s = m.solo(this.pos.x, this.pos.z);
    if (this.pos.y <= s || (this.noChao && this.v.y <= 0 && this.pos.y < s + .35 && !this.voando)) { if (!this.noChao && this.v.y < -9) { m.fx.faisca(this.pos, '#d8cbb0', 8, { f: 3 }); som('vento'); } this.pos.y = s; this.v.y = 0; this.noChao = true; this.pulo2 = false; } else this.noChao = false;
    this.sinc(); this.h.atualiza(dt, f, this.est === 'golpe' ? 34 : this.est === 'dor' ? 28 : 15);
    const u = this.aura.material.uniforms; u.t.value += dt; u.k.value = amort(u.k.value, au, 10, dt); this.aura.visible = u.k.value > .02; this.aura.rotation.x = this.voando && this.h.anim === 'voar' ? 1.05 : 0; this.h.u.uForca.value = .3 + u.k.value * .4;
    i.soco = i.tiro = i.dash = i.pulo = i.especial = false;
  }
  golpe(c) { const g = GOLPES[c]; this.c = c; this.g = g; this.fila = false; this.alvoG = this.foco?.vivo && this.pos.distanceTo(this.foco.pos) < 4.5 ? this.foco : this.alvoPerto(4, -.3) || this.alvoPerto(2.2); if (this.alvoG) this.olha(this.alvoG); else if (hypot(this.i.x, this.i.z) > .2) this.yaw = atan2(this.i.x, this.i.z); this.muda('golpe', g.a); som('vento'); }
  atira() { if (this.en < 7 || this.tiroT > 0) return; this.en -= 7; this.tiroT = .2; const a = this.foco?.vivo ? this.foco : this.alvoPerto(22, .2); if (a) this.olha(a); this.lado = !this.lado; this.muda('tiro', this.lado ? 'tiro' : 'tiro2'); const v = new T.Vector3(sin(this.yaw), 0, cos(this.yaw)), p = this.centro().addScaledVector(v, .8); if (a) { v.copy(a.pos).setY(a.pos.y + a.alt * .5).sub(p).normalize(); } this.m.atira({ dono: this, p, v: v.multiplyScalar(19), alvo: a, gira: 2.2, dano: 6 * this.forca, cor: this.info.cor, r: .24, stun: .25 }); this.m.fx.clarao(p, this.info.cor, .6); som('tiro'); }
  // cada personagem tem o seu golpe especial
  especial() {
    const m = this.m, F = m.fx, cor = this.info.cor, k = this.forca, alvo = this.foco?.vivo ? this.foco : this.alvoPerto(20); if (alvo) this.olha(alvo); this.blindado = true; m.congela(.12); F.onda(this.centro(A), cor, 4, .5, false); F.clarao(this.centro(A), cor, 1.8, .3); som('raio'); m.aviso?.(this, this.info.especial);
    const frente = (d) => new T.Vector3(this.pos.x + sin(this.yaw) * d, this.pos.y, this.pos.z + cos(this.yaw) * d); let n = 0;
    if (this.id === 'barbaro') { this.muda('especial', 'giro'); this.passoEsp = (dt, t) => { this.yaw += dt * 26; const a = alvo?.vivo ? alvo : this.alvoPerto(14); if (a) { const dx = a.pos.x - this.pos.x, dz = a.pos.z - this.pos.z, d = hypot(dx, dz) || 1; const s = min(11, d * 7); this.v.x = dx / d * s; this.v.z = dz / d * s; } if (t > n * .13) { n++; F.onda(this.centro(A), cor, 2.6, .25); F.faisca(this.centro(A), cor, 10, { f: 9 }); som('vento'); const u = t > 1.4; if (m.area(this, this.pos, u ? 3.2 : 2.3, (u ? 14 : 4) * k, { kb: u ? 13 : 1, up: u ? 6 : 0, stun: .4, forte: u, cor })) m.treme(.25); if (u) return false; } }; }
    else if (this.id === 'raio') { this.muda('especial', 'ceu'); this.passoEsp = (dt, t) => { if (t > .25 + n * .2) { if (n++ >= 5) return t < 1.5; const L = m.inimigosDe(this).filter((a) => a.pos.distanceTo(this.pos) < 20), a = alvo?.vivo && n % 2 ? alvo : L[random() * L.length | 0]; const p = a ? a.pos.clone() : frente(3 + n * 1.5); p.y = m.solo(p.x, p.z); F.marca(p, cor, 1.9, .22); m.depois(.2, () => { F.raio(p, cor); F.clarao(p, cor, 2, .25); F.onda(p, cor, 3, .4); F.faisca(p, cor, 18, { f: 8, sobe: 3 }); som('raio'); m.treme(.4); m.area(this, p, 2, 9 * k, { kb: 3, up: n > 4 ? 5 : 0, stun: .5, forte: n > 4, cor, alt: 12 }); }); } }; }
    else if (this.id === 'gelo') { this.muda('especial', 'reune'); const g = new T.Group(), mk = (c, r, o) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, 1, 16, 1, true).rotateX(PI / 2).translate(0, 0, .5), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false })); g.add(q); return q; }; mk('#3f8bff', .95, .3); mk('#5fd0ff', .66, .65); mk('#ffffff', .36, .95); g.visible = false; m.cena.add(g); this.passoEsp = (dt, t) => { if (t < .55) { this.h.mao('anteD', A); F.faisca(A, cor, 3, { f: 2, tam: .4, vida: .25, raio: .6 }); return; } if (this.h.anim !== 'solta') this.h.toca('solta'); if (t > 1.75) { m.cena.remove(g); g.children.forEach((q) => { q.geometry.dispose(); q.material.dispose(); }); return false; } if (alvo?.vivo) this.olha(alvo, 1 - Math.exp(-2.5 * dt)); this.centro(A); B.set(sin(this.yaw), 0, cos(this.yaw)); if (alvo?.vivo) B.y = max(-.7, min(.7, (alvo.pos.y - this.pos.y) / max(2, this.pos.distanceTo(alvo.pos)))); B.normalize(); A.addScaledVector(B, .8); const L = min(17, (t - .55) * 60), w = min(1, (1.75 - t) * 5) * (1 + sin(t * 70) * .1); g.visible = true; g.position.copy(A); g.lookAt(A.x + B.x, A.y + B.y, A.z + B.z); g.scale.set(w, w, L); m.treme(.14); som('feixe'); F.faisca(A.clone().addScaledVector(B, L * random()), cor, 3, { f: 3, tam: .4, raio: .5 }); if (t > .6 + n * .12) { n++; for (const e of [...m.inimigosDe(this)]) { const ex = e.pos.x - A.x, ez = e.pos.z - A.z, pr = ex * B.x + ez * B.z; if (pr < 0 || pr > L || Math.abs(ex * B.z - ez * B.x) > 1 + e.raio || Math.abs(e.pos.y + e.alt * .5 - (A.y + B.y * pr)) > 1.6 + e.alt * .3) continue; e.recebe(4.6 * k, { dx: B.x, dz: B.z, kb: 3.5, stun: .3, lento: 3, cor, dono: this }); } } }; }
    else if (this.id === 'serpente') { this.muda('especial', 'cruzados'); this.passoEsp = (dt, t) => { if (t > .2 + n * .07) { if (n++ >= 12) return false; const a = n / 12 * PI * 2, L = m.inimigosDe(this).filter((e) => e.pos.distanceTo(this.pos) < 22), v = new T.Vector3(cos(a) * 7, 5, sin(a) * 7); m.atira({ dono: this, p: this.centro(), v: v.setLength(13), alvo: alvo?.vivo && n % 2 ? alvo : L[random() * L.length | 0] || alvo, gira: 5, vida: 3, dano: 4.2 * k, cor, r: .27, stun: .3, kb: 2 }); som('tiro'); F.faisca(this.centro(A), cor, 5, { f: 4 }); } }; }
    else { this.muda('especial', 'ceu'); this.passoEsp = (dt, t) => { if (t > .35 && this.h.anim === 'ceu') { this.h.toca('chao'); m.treme(.6); som('boom'); } if (t > .4 + n * .1) { if (n++ >= 8) return false; const p = frente(n * 1.7); p.y = m.solo(p.x, p.z); F.coluna(p, cor, 1.2, 5.5, .6); F.faisca(p, '#ffcf5a', 16, { f: 6, sobe: 8, g: 12 }); som('boom'); m.treme(.3); m.area(this, p, 1.7, 9 * k, { kb: 3, up: 7, stun: .6, forte: true, cor, alt: 6 }); } }; }
  }
  // brilho/poeira de vitória
  comemora() { this.voando = false; this.est = 'livre'; }
  some() { this.m.cena.remove(this.h.raiz); this.m.herois = this.m.herois.filter((h) => h !== this); }
}
