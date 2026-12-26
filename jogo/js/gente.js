// Quem anda pelo mapa: heróis, moradores e bichos. Aqui mora o jeito de cada um: para onde olha, pulinho, sombra e reação a quem chega perto.
import * as THREE from 'three';
import { makeSprite } from './sprites.js';
import { HERO } from './post.js';
/** cena = 1 enquanto há conversa: ninguém passeia; solto = conversa sem roteiro, em que todos olham para quem fala; quem = quem fala agora; fala = 1 enquanto o texto corre */
export const VIDA = { cena: 0, solto: 1, quem: null, fala: 0 };
let mancha; /** sombra macia no chão, igual para todos */
function sombra(r) {
  if (!mancha) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(8,10,30,.95)'); q.addColorStop(.45, 'rgba(8,10,30,.62)'); q.addColorStop(1, 'rgba(8,10,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); mancha = new THREE.CanvasTexture(c); mancha.userData.x0 = 0; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.renderOrder = 2; return m;
}
const TAU = Math.PI * 2;
export class Ent {
  constructor(o) { Object.assign(this, { x: 0, y: 0, z: 0, face: 'd', flip: 1, moving: false }, o); this.rel = Math.random() * 9; }
  attachSprite(kind, frames, scale = 1, tint) {
    this.kind = kind; const s = this.spr = makeSprite(frames, kind === 'mon' ? 'i0' : 'd_0', { stretch: 1.1, scale, tint }), p = s.geometry.attributes.position, w = p.getX(4) - p.getX(0); this.chao = sombra(Math.max(.3, Math.min(1.5, kind === 'mon' ? w * .36 : .46 * scale))); s.add(this.chao); return s;
  }
  look(dx, dy) { if (Math.abs(dx) > Math.abs(dy) * .75) { this.face = 's'; this.flip = dx > 0 ? 1 : -1; } else this.face = dy > 0 ? 'u' : 'd'; }
  /** para que lado está um ponto do mapa, visto pela câmera */
  rumo(x, z) { const b = this.spr.rotation.y, c = Math.cos(b), s = Math.sin(b), dx = x - this.x, dz = z - this.z; return olhar(dx * c - dz * s, -(dx * s + dz * c)); }
  /** quem está parado repara nas coisas: olha para quem fala, para quem chega perto e, sozinho, espia para os lados */
  reage(dt) {
    if (this.mon) return this.fareja(); const q = VIDA.quem; if (this.moving || this.pose || this.fera) { this.espia = null; this.parado = 0; return; }
    if (VIDA.cena) { this.parado = 0; this.espia = VIDA.solto && q && q !== this && Math.hypot(q.x - this.x, q.z - this.z) < 5 && Math.hypot(q.x - this.x, q.z - this.z) > .3 ? this.rumo(q.x, q.z) : null; return; }
    this.parado = (this.parado || 0) + dt; let perto = 0; if (this.home) {
      const d = Math.hypot(HERO.value.x - this.x, HERO.value.z - this.z); perto = d < (this.atento ? 3.1 : 2.4);
      if (perto && !this.atento) { this.atento = 1; if (!(this.oi > this.rel)) { this.salto = .34; this.oi = this.rel + 9; } } else if (!perto && this.atento) { this.atento = 0; this.prox = this.rel + .9; }
    } else if (this.parado < 3.5) { this.espia = null; this.prox = 0; return; }
    if (perto) this.espia = this.rumo(HERO.value.x, HERO.value.z);
    else if (this.rel > (this.prox ||= this.rel + 1 + Math.random() * 6)) { if (this.espia) { this.espia = null; this.prox = this.rel + 3.5 + Math.random() * 6; } else { this.espia = this.home || Math.random() < .7 ? ['s', Math.random() < .5 ? 1 : -1] : ['d', 1]; this.prox = this.rel + 1 + Math.random() * 1.4; } }
  }
  /** bicho solto no mapa leva um susto quando percebe o grupo */
  fareja() {
    if (this.boss || this.fixo || this.vencido || VIDA.cena) return; const d = Math.hypot(HERO.value.x - this.x, HERO.value.z - this.z); if (d > 5.6) this.viu = 0; else if (d < 4.2 && !this.viu) { this.viu = this.rel; alerta(this); }
  }
  sync(dt) {
    this.rel += dt; const s = this.spr; if (!s) return; this.reage(dt); const hop = this.hop || 0, v = s.userData.vivo; s.position.set(this.x, this.y + hop, this.z); if (v) v.fala = VIDA.cena && VIDA.fala && VIDA.quem === this;
    this.chao.position.y = .035 - hop; this.chao.material.opacity = .62 / (1 + hop * 2.4); const [face, flip] = this.espia || [this.face, this.flip], vira = this.kind === 'mon' ? -this.flip : face === 's' ? flip : 1; s.scale.x = vira;
    if (this.alerta) { const t = this.rel - this.viu, k = t < .12 ? t / .12 : 1; if (t > .95) { s.remove(this.alerta); this.alerta.material.dispose(); this.alerta = null; } else { this.alerta.scale.set(.62 * k, .62 * (t < .2 ? 1.25 : 1) * k, 1); this.alerta.position.y = this.topo + .34 - hop * .5 + (t < .2 ? .1 : 0); } }
    if (this.pose) { s.setFrame(this.pose); return; } if (this.kind === 'mon') { s.setFrame('i0'); return; }
    const n = (this.rel * 11 | 0) % 8; s.setFrame(this.moving ? `${this.face}.${n}${this.face === 's' && (this.lento || VIDA.cena) ? '~' : ''}` : face + '_0'); if (this.moving && !this.home && n % 4 === 1 && n !== this.pe) poeira(s); this.pe = this.moving ? n : -1; for (const p of PO) if (p.dono === s) p.passa(dt);
  }
}
let balao; /** exclamação que salta em cima do bicho */
function alerta(e) {
  if (!balao) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.lineJoin = 'round'; g.font = '900 60px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 13; g.strokeStyle = '#3a0a14'; g.strokeText('!', 32, 35); g.fillStyle = '#ff5a4a'; g.fillText('!', 32, 35); g.fillStyle = '#ffd0b0'; g.beginPath(); g.arc(30, 18, 3.4, 0, TAU); g.fill(); balao = new THREE.CanvasTexture(c); balao.colorSpace = THREE.SRGBColorSpace; balao.userData.x0 = 0; }
  if (e.alerta) return; const q = e.alerta = new THREE.Sprite(new THREE.SpriteMaterial({ map: balao, depthTest: false, fog: false })); q.renderOrder = 9; q.scale.setScalar(.01); e.topo = e.spr.geometry.attributes.position.getY(0); e.spr.add(q); if (!e.salto) e.salto = .34;
}
/* pó que os pés levantam: seis manchinhas reaproveitadas */
const PO = []; let vezPo = 0;
function poeira(s) {
  const S = s.parent; if (!S) return; let p = PO[vezPo]; if (!p) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mancha2(), transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 2; p = PO[vezPo] = { m, t: 9, passa(dt) { if (this.t > .5) return; this.t += dt; const k = this.t / .5; m.visible = k < 1; m.material.opacity = .34 * (1 - k); m.scale.set(.2 + k * .42, .14 + k * .28, 1); m.position.y = this.y + .08 + k * .16; } }; } vezPo = (vezPo + 1) % 6;
  if (p.m.parent !== S) S.add(p.m); p.dono = s; p.t = 0; p.y = s.position.y; p.m.position.set(s.position.x + (Math.random() - .5) * .16, p.y + .08, s.position.z + (Math.random() - .5) * .16);
}
let branca; const mancha2 = () => { if (branca) return branca; const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, 'rgba(255,244,224,1)'); q.addColorStop(.6, 'rgba(255,244,224,.5)'); q.addColorStop(1, 'rgba(255,244,224,0)'); g.fillStyle = q; g.fillRect(0, 0, 48, 48); branca = new THREE.CanvasTexture(c); branca.colorSpace = THREE.SRGBColorSpace; branca.userData.x0 = 0; return branca; };
const olhar = (dx, dy) => Math.abs(dx) > Math.abs(dy) * .75 ? ['s', dx > 0 ? 1 : -1] : [dy > 0 ? 'u' : 'd', 1];
