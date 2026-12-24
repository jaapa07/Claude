// O mega enxame: centenas de cacos do vazio num só desenho. Patrulham em forma de serpente e atacam em nuvem.
import * as T from 'three';
import { toon } from './glsl.js';
import { rng, clamp } from './noise.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _d = V(), _x = V(), _y = V(), _m = new T.Matrix4();
export class Swarm {
  constructor(scene, air, fx, n = 900) {
    this.n = n; this.fx = fx; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.on = new Uint8Array(n).fill(1); this.sd = new Float32Array(n * 4); const r = rng(99); for (let i = 0; i < n * 4; i++) this.sd[i] = r();
    // um caco: corpo de lança e duas asas que batem
    const P = [], U = [], tri = (a, b, c, w) => { for (const q of [a, b, c]) { P.push(...q); U.push(Math.abs(q[0]) * w, w); } };
    const N = [0, 0, 1.1], B = [0, 0, -.9], t = [0, .22, 0], u = [0, -.18, 0], l = [-.2, 0, -.1], e = [.2, 0, -.1]; for (const [a, b, c] of [[N, t, l], [N, e, t], [N, l, u], [N, u, e], [B, l, t], [B, t, e], [B, u, l], [B, e, u]]) tri(a, b, c, 0); for (const s of [-1, 1]) { tri([s * .1, 0, .35], [s * 1.5, .1, -.55], [s * .12, 0, -.35], 1); tri([s * .7, .03, -.1], [s * 1.9, .1, -1.15], [s * .6, .03, -.5], 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    this.m = new T.InstancedMesh(g, toon(air, { side: T.DoubleSide, doubleN: true, nolife: true, vlocal: 'float ph=float(gl_InstanceID)*1.7;float fl=sin(uTime*17.+ph);transformed.y+=uv.x*fl*.75*uv.y;transformed*=smoothstep(1.4,6.5,distance(cameraPosition,(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz));', frag: 'alb=vec3(.020,.030,.040);float e=smoothstep(.35,.95,vL.z)*(1.-vUv.y);emi=vec3(.25,2.6,2.3)*e*1.3+vec3(.05,.42,.42)*pow(1.-abs(dot(N,V)),2.)+vec3(.30,.02,.05)*vUv.y*vUv.x*.6;' }), n); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(this.m);
    this.len = 9000; this.head = .02; this.mode = 'serpent'; this.near = 1e9; this.t = 0; this.killed = 0; this.dive = 0; this.regen = 0;
  }
  route(pts) { this.path = new T.CatmullRomCurve3(pts, true, 'catmullrom', .5); this.len = this.path.getLength(); this.head = .12;
    this.lut = [...Array(600)].map((_, i) => this.path.getPointAt(i / 600)); this.reset();
  }
  at(u, o) { u = ((u % 1) + 1) % 1 * 600; const i = u | 0, f = u - i; return o.copy(this.lut[i]).lerp(this.lut[(i + 1) % 600], f); }
  get alive() { let c = 0; for (let i = 0; i < this.n; i++) c += this.on[i]; return c; }
  slot(i, o) { const s = this.sd[i * 4], w = Math.pow(Math.sin(Math.min(1, s * 1.06 + .09) * Math.PI), .6) * 15 + 1.5, k = Math.sqrt(this.sd[i * 4 + 1]) * w, a = this.sd[i * 4 + 2] * 6.283 + this.t * (.7 + this.sd[i * 4 + 3] * .5); const u = this.head - s * 470 / this.len; this.at(u, o); this.at(u + .004, _x).sub(o).normalize(); _y.set(-_x.z, 0, _x.x).normalize(); _d.crossVectors(_x, _y); const wob = Math.sin(this.t * .8 - s * 11) * 12; return o.addScaledVector(_y, Math.cos(a) * k + wob).addScaledVector(_d, Math.sin(a) * k); }
  reset() { for (let i = 0; i < this.n; i++) { this.on[i] = 1; this.slot(i, _a).toArray(this.p, i * 3); this.v[i * 3] = this.v[i * 3 + 1] = this.v[i * 3 + 2] = 0; } this.mode = 'serpent'; this.killed = 0; }
  // emboscada: nasce num redemoinho no céu, acima de um ponto
  ambush(at, up, k = 1) { this.mode = 'attack'; this.amb = true; this.killed = 0; this.life = 62; this.far = 0; this.warm = 3.2; _x.crossVectors(up, Math.abs(up.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(); _y.crossVectors(up, _x); for (let i = 0; i < this.n; i++) { this.on[i] = i < this.n * k ? 1 : 0; const a = this.sd[i * 4] * 40, r = 12 + this.sd[i * 4 + 1] * 60, h = 70 + this.sd[i * 4 + 2] * 110; _a.copy(at).addScaledVector(up, h).addScaledVector(_x, Math.cos(a) * r).addScaledVector(_y, Math.sin(a) * r).toArray(this.p, i * 3); this.v[i * 3] = this.v[i * 3 + 1] = this.v[i * 3 + 2] = 0; } this.total = this.alive; if (this.total < 260) this.life = 38; }
  kill(i, dir) { this.on[i] = 0; this.killed++; this.kc = (this.kc || 0) + 1; if (this.kc < 26) { _a.fromArray(this.p, i * 3); _b.fromArray(this.v, i * 3).multiplyScalar(.25); if (dir) _b.addScaledVector(dir, 12); this.fx.burst(_a, 5, 7, [.4, 2.6, 2.3], .34, .6, _b); } }
  // atinge tudo num raio; arco opcional (direção, cosseno)
  hit(c, r, dir = null, cos = -1) { let k = 0; const { p } = this, r2 = r * r; for (let i = 0; i < this.n; i++) { if (!this.on[i]) continue; const j = i * 3, x = p[j] - c.x, y = p[j + 1] - c.y, z = p[j + 2] - c.z, d = x * x + y * y + z * z; if (d > r2) continue; if (dir && (x * dir.x + y * dir.y + z * dir.z) < cos * Math.sqrt(d) && d > 1.5) continue; this.kill(i, dir); k++; } return k; }
  update(dt, pl, body, onTouch) {
    this.t += dt; this.kc = 0; const { p, v, sd, n } = this, P = pl.pos, atk = this.mode === 'attack'; this.near = 1e9; this.head += dt * 26 / this.len;
    if (!atk) { for (let q = 0; q < 12; q++) { const d = this.at(this.head - q / 12 * 470 / this.len, _c).distanceTo(P); if (d < this.near) this.near = d; } this.regen += dt; if (this.regen > .1) { this.regen = 0; for (let q = 0; q < 3; q++) { const i = Math.random() * n | 0; if (!this.on[i]) { this.on[i] = 1; this.slot(i, _a).toArray(p, i * 3); } } } if (this.near < 75 && pl.can) { this.mode = 'attack'; this.amb = false; this.total = this.alive; this.killed = 0; this.life = 55; this.far = 0; this.warm = 1; this.onStart?.(); } }
    else { this.life -= dt; this.warm -= dt; const a = this.alive; this.count = a; if (a < this.total * (this.total < 260 ? .5 : .34) && this.killed > 20) { this.end(true); return; } this.far = this.warm < 0 && this.minD > 170 ? this.far + dt : 0; if (this.life < 0 || this.far > 1.2) { this.end(false); return; } }
    this.dive -= dt; if (this.dive < 0) { this.dive = this.total < 260 ? 3 : 1.9; this.grp = Math.random() * 24 | 0; } let near = 0; this.minD = 1e9; const up = pl.up, inA = body && P.distanceTo(body.pos) < body.R + 90, spd = Math.min(170, Math.max(26, pl.vel.length() * 1.12 + 14)); _x.crossVectors(up, Math.abs(up.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(); _y.crossVectors(up, _x);
    for (let i = 0; i < n; i++) {
      const j = i * 3, q = i * 4; if (!this.on[i]) { _m.makeScale(0, 0, 0); this.m.setMatrixAt(i, _m); continue; }
      _a.set(p[j], p[j + 1], p[j + 2]);
      if (!atk) { this.slot(i, _b); _c.subVectors(_b, _a); const d = _c.length(); _c.multiplyScalar(Math.min(1, (d > 60 ? 90 : 30) * Math.min(1, d / 6) / (d || 1))); }
      else { // nuvem em órbita com mergulhos
        const a = sd[q] * 6.283 + this.t * (1.1 + sd[q + 1] * 1.3) * (i & 1 ? 1 : -1), diving = this.warm < 0 && i % 24 === this.grp, R = diving ? .1 : 4.6 + sd[q + 2] * 13 + Math.sin(this.t * .9 + sd[q] * 20) * 3, el = diving ? .6 : (inA ? 1.4 + sd[q + 3] * 10 : (sd[q + 3] - .5) * 30);
        _b.copy(P).addScaledVector(_x, Math.cos(a) * R).addScaledVector(_y, Math.sin(a) * R).addScaledVector(up, el); if (this.warm > 0) _b.addScaledVector(up, this.warm * 9); _c.subVectors(_b, _a); const d = _c.length(); _c.multiplyScalar(Math.min(spd * (diving ? 1.15 : 1), d * 3.2) / (d || 1)); if (d > 120) _c.multiplyScalar(1.4);
        const dp = _a.distanceTo(P); if (dp < 14) near++; if (dp < this.minD) this.minD = dp; if (diving && dp < 1.7) { onTouch(_a, i); }
      }
      const k = 1 - Math.exp(-(atk ? 3.4 : 5) * dt); v[j] += (_c.x - v[j]) * k; v[j + 1] += (_c.y - v[j + 1]) * k; v[j + 2] += (_c.z - v[j + 2]) * k; _a.x += v[j] * dt; _a.y += v[j + 1] * dt; _a.z += v[j + 2] * dt;
      if (atk && inA) { _d.subVectors(_a, body.pos); const r = _d.length(); _d.divideScalar(r); const g = body.R + Math.max(body.h(_d), body.sea ?? -99) + .8; if (r < g) _a.addScaledVector(_d, g - r); }
      p[j] = _a.x; p[j + 1] = _a.y; p[j + 2] = _a.z; _c.set(v[j], v[j + 1], v[j + 2]); if (_c.lengthSq() < .01) _c.set(0, 0, 1); _c.normalize(); _b.crossVectors(up, _c).normalize(); _d.crossVectors(_c, _b); const s = (atk ? .42 : .85) + sd[q + 1] * (atk ? .35 : .9); _m.makeBasis(_b.multiplyScalar(s), _d.multiplyScalar(s), _c.multiplyScalar(s)).setPosition(_a); this.m.setMatrixAt(i, _m);
    }
    this.m.instanceMatrix.needsUpdate = true; this.density = clamp(near / 60, 0, 1);
  }
  end(win) { this.mode = 'serpent'; const a = this.amb; this.amb = false; this.onEnd?.(win, a); }
}
