// Kit de construção: junta caixas, torres, telhados e estandartes numa malha só, com colisores.
import * as T from 'three';
import { toon, BRICK } from './glsl.js';

const col = new T.Color();
export const FX = { stone: 0, roof: 1, gold: 2, glow: 3, cloth: 4, plain: 5, path: 6 };
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.f = []; this.col = []; this.m = new T.Matrix4(); this.stack = []; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.stack.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s))); return this; }
  tilt(rx, rz) { this.m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz))); return this; }
  pop() { this.m = this.stack.pop(); return this; }
  geo(g, x, y, z, color, fx = 0, r = null) {
    g = g.index ? g.toNonIndexed() : g; const M = this.m.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(r || new T.Euler()), new T.Vector3(1, 1, 1))), N = new T.Matrix3().getNormalMatrix(M), v = new T.Vector3(); col.set(color);
    const P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(col.r, col.g, col.b); this.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); this.f.push(fx); }
    return this;
  }
  // y é a base
  box(w, h, d, x, y, z, c, fx = 0, solid = true, r = null) { this.geo(new T.BoxGeometry(w, h, d), x, y + h / 2, z, c, fx, r); if (solid) this.col.push({ t: 0, m: this.m.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y + h / 2, z), new T.Quaternion().setFromEuler(r || new T.Euler()), new T.Vector3(1, 1, 1))), h: [w / 2, h / 2, d / 2] }); return this; }
  cyl(a, b, h, x, y, z, c, fx = 0, seg = 16, solid = true) { this.geo(new T.CylinderGeometry(a, b, h, seg, 1), x, y + h / 2, z, c, fx); if (solid) this.col.push({ t: 1, m: this.m.clone().multiply(new T.Matrix4().makeTranslation(x, y + h / 2, z)), h: [Math.max(a, b), h / 2, 0] }); return this; }
  cone(r, h, x, y, z, c, fx = 1, seg = 16) { return this.geo(new T.ConeGeometry(r, h, seg, 1), x, y + h / 2, z, c, fx); }
  ball(r, x, y, z, c, fx = 2, d = 1) { return this.geo(new T.IcosahedronGeometry(r, d), x, y, z, c, fx); }
  banner(w, h, x, y, z, ry = 0, c = '#a3142a') { const g = new T.PlaneGeometry(w, h, 4, 8); return this.geo(g, x, y - h / 2, z, c, FX.cloth, new T.Euler(0, ry, 0)); }
  build(air, emblem) {
    const g = new T.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new T.Float32BufferAttribute(a, s)); A('position', this.p, 3); A('normal', this.n, 3); A('color', this.c, 3); A('uv', this.u, 2); A('aFx', this.f, 1); g.computeBoundingSphere();
    const m = new T.Mesh(g, toon(air, {
      color: true, side: T.DoubleSide, doubleN: true, uniforms: { uEmb: { value: emblem } }, vpars: 'attribute float aFx;varying float vF;varying vec3 vLn;',
      vlocal: 'vF=aFx;vLn=normal;if(aFx>3.5&&aFx<4.5){float k=1.-uv.y;transformed+=normal*(sin(uTime*2.2+uv.y*6.+position.x)*.22+sin(uTime*3.7+uv.x*4.+uv.y*3.)*.10)*k;}',
      fpars: `varying float vF;varying vec3 vLn;uniform sampler2D uEmb;${BRICK}`,
      frag: `float gold=0.;float n=fbm(vL*.9);
        if(vF<.5){float id;float b=bricks(vL,vLn,.42,id);alb*=(.82+.26*id)*mix(.62,1.,b)*(.80+.42*n);alb=mix(alb,alb*vec3(.72,.86,.66),smoothstep(.52,.72,n)*smoothstep(3.5,0.,vL.y)*.8);}
        else if(vF<1.5){float row=vL.y*2.1;float a=atan(vL.x,vL.z)*0.+vUv.x*46.+.5*mod(floor(row),2.);float e=fract(row),q=abs(fract(a)-.5);alb*=(.70+.45*smoothstep(0.,.55,e))*(.85+.3*hash13(vec3(floor(a),floor(row),1.)))*mix(1.,.72,smoothstep(.40,.5,q));}
        else if(vF<2.5){gold=1.;alb*=.75+.4*n;}
        else if(vF<3.5){emi=alb*2.6*(.85+.15*sin(uTime*1.7+vL.x+vL.y));}
        else if(vF<4.5){vec2 q=vec2((vUv.x-.5)*1.05+.5,(vUv.y-.30)*1.9);float tail=abs(vUv.x-.5)*.30;if(vUv.y<.16-tail)discard;float e=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(uEmb,q).a:0.;float bd=step(.43,abs(vUv.x-.5));e=max(e,bd);alb=mix(alb,vec3(.86,.60,.22),e);gold=e*.6;}
        else if(vF>5.5){float id;float b=bricks(vL,vec3(0,1,0),.8,id);alb*=(.78+.34*id)*mix(.66,1.,b)*(.8+.4*n);}`,
      post: 'if(gold>0.){vec3 H=normalize(V+normalize(uSun-vW));col+=gold*alb*uSunCol*(smoothstep(.86,.95,dot(N,H))*1.3+.25*max(dot(N,up),0.))*sh;}',
    }));
    m.castShadow = m.receiveShadow = true; return m;
  }
}

const IV = '#cdbf9f', DK = '#9c8f76', RO = '#96172a', GO = '#d79f3f', WI = '#ffb545';
export function battlement(k, x1, z1, x2, z2, h, t) {
  const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz); k.push((x1 + x2) / 2, 0, (z1 + z2) / 2, Math.atan2(-dz, dx));
  k.box(L, h, t, 0, 0, 0, IV).box(L, .5, t + .7, 0, h, 0, DK).box(L + .2, 1.4, t + .5, 0, -1, 0, DK, 0, false);
  const n = Math.max(2, Math.round(L / 2.1)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.box(L / n * .56, 1.2, .5, -L / 2 + (i + .5) * L / n, h + .5, s * (t / 2 + .05), IV, 0, false);
  k.pop();
}
export function tower(k, x, z, r, h, roof, o = {}) {
  k.push(x, o.y || 0, z).cyl(r, r * 1.10, h, 0, -1, 0, IV, 0, 20).cyl(r * 1.24, r * 1.02, 1.1, 0, h - 1, 0, DK, 0, 20, false).cyl(r * 1.24, r * 1.24, 1.3, 0, h, 0, IV, 0, 20, false);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.push(Math.sin(a) * r * 1.22, h + 1.3, Math.cos(a) * r * 1.22, a).box(r * .42, .8, .4, 0, 0, 0, IV, 0, false).pop(); }
  if (roof) k.cone(r * 1.34, roof, 0, h + 1.5, 0, RO, 1, 20).cyl(.09, .13, 2.4, 0, h + roof + .9, 0, GO, 2, 6, false).ball(.36, 0, h + roof + 1.8, 0, GO);
  const w = o.win ?? 3; for (let j = 0; j < w; j++) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + j * .6 + (o.a || 0), y = h * (.35 + .5 * j / Math.max(1, w - 1)); k.push(Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 1.02, a).box(.62, 1.7, .3, 0, 0, 0, WI, 3, false).box(.95, .22, .5, 0, -.24, .02, DK, 0, false).pop(); }
  k.pop();
}
// O castelo guerreiro. +Z aponta para fora do portão; a origem é o centro do pátio.
export function castle(k) {
  const S = 27, H = 8.5;
  battlement(k, -S, S, -7, S, H, 2.4); battlement(k, 7, S, S, S, H, 2.4); battlement(k, S, S, S, -S, H, 2.4); battlement(k, S, -S, -S, -S, H, 2.4); battlement(k, -S, -S, -S, S, H, 2.4);
  for (const [x, z] of [[-S, S], [S, S], [S, -S], [-S, -S]]) tower(k, x, z, 3.8, 14, 8.5);
  for (const x of [-6.6, 6.6]) { tower(k, x, S + .6, 2.7, 13, 7, { win: 2 }); k.banner(2.6, 7, x, 10.6, S + 3.75); }
  k.box(9, 3.2, 3, 0, 7.2, S, IV).box(9.4, .5, 3.6, 0, 10.4, S, DK, 0, false); for (let i = -2; i <= 2; i++) k.box(1, 1.1, .5, i * 1.9, 10.9, S + 1.5, IV, 0, false);
  k.box(2.4, 2.4, .3, 0, 7.6, S + 1.55, '#2b2026', 5, false); k.ball(.0, 0, 0, 0, GO); // placa do portão
  for (let i = -3; i <= 3; i++) k.box(.16, 1.5, .16, i * .95, 5.9, S, '#3a2a22', 5, false);
  // torre de menagem
  k.push(0, 0, -11);
  k.box(24, 1.6, 20, 0, 0, 0, DK).box(20, 14, 15, 0, 1.6, -1, IV).box(21, .8, 16, 0, 15.6, -1, DK, 0, false);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box(1.2, 1.3, .6, -10 + i * 2.5, 16.4, -1 + s * 7.7, IV, 0, false);
  k.geo(new T.CylinderGeometry(.01, 9.4, 9, 4, 1).rotateY(Math.PI / 4), 0, 21, -1, RO, 1);
  tower(k, 0, -3, 4.2, 37, 15, { win: 5 }); tower(k, -10.5, 6, 2.6, 23, 9.5, { win: 3 }); tower(k, 10.5, 6, 2.6, 23, 9.5, { win: 3 }); tower(k, -10.5, -8.5, 2.6, 27, 10, { win: 3 }); tower(k, 10.5, -8.5, 2.6, 27, 10, { win: 3 });
  for (let i = 0; i < 4; i++) k.box(7 + (3 - i) * .4, .4, 1, 0, i * .4, 13.6 - i * .9 - .3, DK, 0); 
  k.box(4.4, 6.4, .5, 0, 1.6, 6.5, DK, 0).box(3.4, 5.6, .5, 0, 1.6, 6.7, '#4a2c1e', 5).box(.18, 5.6, .6, 0, 1.6, 6.75, GO, 2, false);
  for (const x of [-6, 6]) { k.banner(3, 9, x, 14.4, 6.75); k.box(3.6, .25, .4, x, 14.4, 6.8, GO, 2, false); }
  for (const x of [-3.1, 3.1]) k.box(.8, 1.9, .4, x, 9.8, 6.5, WI, 3, false); k.box(1.1, 2.6, .4, 0, 10, 6.5, WI, 3, false);
  k.pop();
  // braseiros e círculo de envio
  for (const [x, z] of [[-8, 16], [8, 16], [-8, 4], [8, 4]]) k.cyl(.5, .7, 1.3, x, 0, z, DK).cyl(.9, .5, .5, x, 1.3, z, GO, 2, 10, false).ball(.55, x, 2, z, '#ff9a3a', 3);
  k.cyl(5.2, 5.5, .35, 0, 0, 11, DK, 6, 40);
  return k;
}
// Altar de uma estrela caída
export function altar(k, seed = 0) {
  k.cyl(9, 9.6, .5, 0, -.1, 0, DK, 6, 36).cyl(6.6, 7, .45, 0, .4, 0, IV, 6, 36).cyl(2.1, 2.6, 1.1, 0, .85, 0, DK, 0, 12).cyl(2.5, 2.1, .3, 0, 1.95, 0, GO, 2, 12, false);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39, broke = (i * 7 + seed) % 3 === 0, h = broke ? 2.4 + (i * 5 + seed) % 4 * .7 : 8; k.push(Math.sin(a) * 7.7, .4, Math.cos(a) * 7.7, a).cyl(.55, .68, h, 0, 0, 0, IV, 0, 12).box(1.7, .4, 1.7, 0, 0, 0, DK, 0, false); if (!broke) k.box(1.7, .5, 1.7, 0, h, 0, DK, 0, false).box(1.2, .3, 1.2, 0, h + .5, 0, GO, 2, false); k.pop(); }
  return k;
}
export function stela(k, x, z, ry) { k.push(x, 0, z, ry).box(1.9, .4, 1.1, 0, -.05, 0, DK).box(1.3, 2.5, .42, 0, .3, 0, IV).box(1.5, .22, .6, 0, 2.8, 0, GO, 2, false).box(.8, 1.1, .1, 0, 1.2, .2, '#ffc56a', 3, false).pop(); }
