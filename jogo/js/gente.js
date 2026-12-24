// Quem anda pelo mapa: heróis, moradores e bichos. Aqui mora o jeito de cada um: para onde olha, pulinho, sombra e reação a quem chega perto.
import * as THREE from 'three';
import { makeSprite } from './sprites.js';
import { HERO } from './post.js';
/** cena = 1 enquanto há conversa ou cena: ninguém se mexe por conta própria */
export const VIDA = { cena: 0 };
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
  /** morador parado: olha para quem chega perto e, sozinho, espia para os lados de vez em quando */
  reage(dt) {
    if (!this.home || this.mon || VIDA.cena || this.moving || this.pose) { this.espia = null; return; }
    const dx = HERO.value.x - this.x, dz = HERO.value.z - this.z, d = Math.hypot(dx, dz), perto = d < (this.atento ? 3.1 : 2.4);
    if (perto && !this.atento) { this.atento = 1; if (!(this.oi > this.rel)) { this.salto = .26; this.oi = this.rel + 9; } } else if (!perto && this.atento) { this.atento = 0; this.volta = this.rel + .9; }
    if (perto) { const b = this.spr.rotation.y, c = Math.cos(b), s = Math.sin(b); this.espia = olhar(dx * c - dz * s, -(dx * s + dz * c)); }
    else if (this.volta) { if (this.rel > this.volta) { this.volta = 0; this.espia = null; this.prox = this.rel + 3 + Math.random() * 5; } }
    else if (this.rel > (this.prox ??= this.rel + 2 + Math.random() * 6)) { if (this.espia) { this.espia = null; this.prox = this.rel + 3.5 + Math.random() * 6; } else { this.espia = ['s', Math.random() < .5 ? 1 : -1]; this.prox = this.rel + 1 + Math.random() * 1.4; } }
  }
  sync(dt) {
    this.rel += dt; const s = this.spr; if (!s) return; this.reage(dt); const hop = this.hop || 0; s.position.set(this.x, this.y + hop, this.z);
    this.chao.position.y = .035 - hop; this.chao.material.opacity = .62 / (1 + hop * 2.4); const [face, flip] = this.espia || [this.face, this.flip], vira = this.kind === 'mon' ? -this.flip : face === 's' ? flip : 1; s.scale.x = vira;
    if (this.pose) { s.setFrame(this.pose); return; } if (this.kind === 'mon') { s.setFrame('i0'); return; }
    s.setFrame(this.moving ? `${this.face}.${(this.rel * 11 | 0) % 8}` : face + '_0');
  }
}
const olhar = (dx, dy) => Math.abs(dx) > Math.abs(dy) * .75 ? ['s', dx > 0 ? 1 : -1] : [dy > 0 ? 'u' : 'd', 1];
