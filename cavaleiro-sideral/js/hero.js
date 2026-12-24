// Personagens com esqueleto: carregamento, material de anime, animação procedural e capa com física.
// Qualquer personagem exportado por tools/rig.py com os mesmos nomes de ossos funciona aqui.
import * as T from 'three';
import { toon } from './glsl.js';
import { damp, lerp, clamp } from './noise.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D = Math.PI / 180;

export async function loadCharacter(url, onTex) {
  const j = await (await fetch(url + '.json')).json();
  const bin = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const g = new T.BufferGeometry(), q = new Uint16Array(bin(j.position)), p = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) p[i] = j.min[i % 3] + q[i] / 65535 * j.size[i % 3];
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bin(j.normal)), 3, true));
  g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(bin(j.uv)), 2, true));
  g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(bin(j.bone)), 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(bin(j.weight)), 4, true));
  g.setIndex(new T.BufferAttribute(new Uint16Array(bin(j.index)), 1));
  const tex = async (f, srgb) => { const t = await new T.TextureLoader().loadAsync(url + f); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const [map, det] = await Promise.all([tex('-cor.webp', true), tex('-det.webp')]);
  return { geo: g, bones: j.bones, map, det };
}

const BODY = {
  vpars: 'varying vec3 vB;', vlocal: 'vB=position;',
  fpars: `varying vec3 vB;uniform sampler2D uMap,uDet;uniform float uFlash,uGold,uHollow,uGhost,uStone;uniform vec3 uTint;
    vec3 bump(vec3 N,vec3 t){vec3 a=dFdx(vW),b=dFdy(vW);vec2 c=dFdx(vUv),d=dFdy(vUv);vec3 x=cross(b,N),y=cross(N,a);vec3 T1=x*c.x+y*d.x,B=x*c.y+y*d.y;
      float m=inversesqrt(max(max(dot(T1,T1),dot(B,B)),1e-20));return normalize(T1*m*t.x+B*m*t.y+N*t.z);}`,
  frag: `vec3 bm=texture2D(uMap,vUv).rgb;vec3 dt=texture2D(uDet,vUv).rgb;vec2 nx=dt.xy*2.-1.;
    N=bump(N,vec3(nx*.8,sqrt(max(.1,1.-dot(nx,nx)))));float metal=smoothstep(.35,.8,dt.b);
    alb=bm;float lum=dot(bm,vec3(.3,.6,.1));
    float hair=smoothstep(.30,.45,bm.r)*smoothstep(1.4,2.6,bm.r/(bm.b+.04))*step(.84,vB.y);
    if(uStone>0.){float s=fbm(vB*22.);alb=mix(uTint*(.55+lum*.9),uTint*vec3(.55,.62,.5),smoothstep(.5,.75,s+.25*N.y))*(.8+.4*s);metal=0.;}
    if(uHollow>0.){float s=fbm(vB*14.+vec3(0,-uTime*.35,0));alb=mix(vec3(.012,.020,.028),vec3(.05,.075,.09),lum*1.6);metal*=.6;
      emi+=uTint*(smoothstep(.56,.72,s)*.5+pow(1.-max(dot(N,V),0.),3.)*1.1);
      float e=min(length((vB-vec3(-.012,.883,.10))*vec3(1.,1.5,.5)),length((vB-vec3(.027,.883,.10))*vec3(1.,1.5,.5)));emi+=uTint*7.*smoothstep(.016,.006,e);}`,
  post: `vec3 S2=normalize(uSun-vW);float el2=uPr>1.?smoothstep(-.12,.15,dot(up,S2)):1.;
    vec3 H=normalize(V+S2);float sp=pow(max(dot(N,H),0.),60.)*1.6+smoothstep(.72,.80,dot(N,H))*.10;
    vec3 R=reflect(-V,N);float sky=smoothstep(-.15,.75,dot(R,up));col+=alb*metal*(mix(uNight,uDay*1.6,el2)*sky*1.5+uSunCol*sp*sh*el2);
    float rim=pow(1.-max(dot(N,V),0.),3.2)*(.35+.65*max(dot(N,up),0.));col+=rim*(uDay*.7+uSunCol*.30*el2*smoothstep(-.4,.4,dot(N,S2)))*(1.-uHollow);
    col=mix(col,vec3(3.,2.7,2.2),uFlash);
    if(uGold>0.){float f=fbm(vB*9.+vec3(0,-uTime*1.6,0));col+=uGold*(hair*vec3(2.6,1.7,.55)*(.55+f)+pow(1.-max(dot(N,V),0.),2.2)*vec3(2.4,1.5,.5)*(.5+f));}
    if(uGhost>0.){col=uTint*(pow(1.-max(dot(N,V),0.),1.6)*2.2+.25);alpha=uGhost;}`,
  nolife: true,
};

export function bodyMaterial(char, air, o = {}) {
  return toon(air, { ...BODY, ...o, side: T.DoubleSide, doubleN: true, uniforms: {
    uMap: { value: char.map }, uDet: { value: char.det }, uFlash: { value: 0 }, uGold: { value: 0 }, uHollow: { value: o.hollow || 0 }, uGhost: { value: o.ghost || 0 },
    uStone: { value: o.stone || 0 }, uTint: { value: new T.Color(o.tint || '#fff') } } });
}

// pose neutra em graus (corrige a pose aberta do modelo original)
const REST = {
  hips: [0, 0, 0], spine: [2, 0, 0], chest: [0, 0, 0], head: [0, 0, 0],
  uarmR: [0, 0, 6], farmR: [-14, 0, 0], handR: [0, 0, 0], sword: [0, 0, 0],
  uarmL: [0, 0, -4], farmL: [-12, 0, 0], handL: [0, 0, 0],
  thighR: [-3, 4, -1], shinR: [4, 0, 1], footR: [0, 0, 0], thighL: [-3, -8, -9], shinL: [4, 0, -8], footL: [0, -10, 15],
};

export class Rig {
  constructor(char, air, o = {}) {
    this.group = new T.Group(); this.b = {}; this.q = {}; this.t = {}; this.rest = {}; this.char = char;
    const bones = char.bones.map(([n, p, j]) => { const b = new T.Bone(); b.name = n; b.rotation.order = 'YXZ'; this.b[n] = b; this.rest[n] = V(...j); return b; });
    char.bones.forEach(([n, p, j], i) => {
      const free = p < 0 || n.startsWith('cape') || n === 'shield';
      if (free) { this.group.add(bones[i]); bones[i].position.set(...j); } else { bones[p].add(bones[i]); bones[i].position.set(...j).sub(this.rest[char.bones[p][0]]); }
    });
    this.group.updateMatrixWorld(true);
    const sk = this.skeleton = new T.Skeleton(bones);
    this.mat = bodyMaterial(char, air, o);
    this.mesh = new T.SkinnedMesh(char.geo, this.mat); this.mesh.bind(sk, new T.Matrix4()); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.group.add(this.mesh);
    // contorno: casca invertida
    const line = toon(air, { side: T.BackSide, nolife: true, vlocal: 'transformed+=objectNormal*min(.0021*(1.+distance(cameraPosition,(modelMatrix*vec4(transformed,1.)).xyz)*.10),.012);',
      frag: 'alb=vec3(0);', post: `col=${o.hollow ? 'vec3(.0,.006,.01)' : 'vec3(.045,.010,.016)*(.4+uDay)'};` });
    this.line = new T.SkinnedMesh(char.geo, line); this.line.bind(sk, new T.Matrix4()); this.line.frustumCulled = false; this.group.add(this.line);
    if (o.ghost) this.line.visible = false;
    this.shieldRest = new T.Matrix4().makeTranslation(this.rest.shield.x, this.rest.shield.y, this.rest.shield.z).premultiply(new T.Matrix4().makeTranslation(-this.rest.farmL.x, -this.rest.farmL.y, -this.rest.farmL.z));
    this.board = 0; this.phase = 0; this.time = Math.random() * 9; this.hip = V(); this.hipT = V();
    this.e = new T.Euler(0, 0, 0, 'YXZ'); this.tq = {}; for (const n in REST) this.tq[n] = new T.Quaternion();
    this.initCape();
  }
  get height() { return this.group.scale.y; }

  // ---- capa: 3 cordas de 5 pontos em espaço do mundo ----
  initCape() {
    this.cape = [0, 1, 2].map(c => {
      const pts = [0, 1, 2, 3].map(r => this.rest[`cape${c}${r}`].clone()); const last = pts[3].clone().multiplyScalar(2).sub(pts[2]); last.y += .02; pts.push(last);
      const len = pts.slice(1).map((p, i) => p.distanceTo(pts[i])), dir = pts.slice(1).map((p, i) => p.clone().sub(pts[i]).normalize());
      const off = pts[0].clone().sub(this.rest.chest);
      return { bind: pts, len, dir, off, p: pts.map(p => p.clone()), o: pts.map(p => p.clone()) };
    });
    this.capeInit = false; this.prev = V();
  }
  stepCape(dt, vel, up, windy) {
    const g = this.group; g.updateMatrixWorld(true);
    const s = this.height, inv = this._inv ||= new T.Matrix4(), a = this._a ||= V(), c0 = this._c ||= V(), back = this._bk ||= V(), t = this.time;
    inv.copy(g.matrixWorld).invert(); back.set(0, 0, -1).transformDirection(g.matrixWorld);
    const here = this._h ||= V(); here.setFromMatrixPosition(this.b.chest.matrixWorld); const mv = this._m ||= V(); mv.subVectors(here, this.prev); this.prev.copy(here);
    const sp = vel.length(), k = Math.min(sp, 26) * 2.1 / (sp || 1); dt = Math.min(dt, .033);
    const jump = !this.capeInit || mv.length() > 40; this.capeInit = true;
    this.cape.forEach((c, ci) => {
      a.copy(c.off).applyMatrix4(this.b.chest.matrixWorld); c.p[0].copy(a); 
      for (let i = 1; i < 5; i++) {
        const p = c.p[i], o = c.o[i];
        if (jump) { p.copy(c.bind[i]).applyMatrix4(g.matrixWorld); o.copy(p); continue; }
        p.add(mv); o.add(mv); a.copy(p).sub(o).multiplyScalar(.90); o.copy(p); p.add(a);
        const w = Math.sin(t * 3.1 + ci * 1.7 + i * .9) * .6 + Math.sin(t * 7.3 + i * 1.4 + ci) * .35;
        p.addScaledVector(up, -9 * dt * dt * s).addScaledVector(vel, -k * dt * dt * s * .55);
        p.addScaledVector(back, (1.2 + w * (.8 + sp * .16)) * dt * dt * s * windy); a.set(1, 0, 0).transformDirection(g.matrixWorld); p.addScaledVector(a, w * (.7 + sp * .10) * dt * dt * s * windy);
      }
      for (let n = 0; n < 4; n++) for (let i = 1; i < 5; i++) {
        const p = c.p[i], q = c.p[i - 1]; a.subVectors(p, q); const l = a.length() || 1, L = c.len[i - 1] * s; p.addScaledVector(a, (L - l) / l);
        // não atravessa o corpo: fica atrás de um plano que acompanha as pernas
        c0.copy(p).applyMatrix4(inv); const lim = -.045 - i * .012 - (this.legBack || 0) * i * .035; if (c0.z > lim) { p.addScaledVector(back, (c0.z - lim) * s * .8); }
        if (this.floor != null) { a.subVectors(p, g.position); const hh = a.dot(up); if (hh < .03 * s) p.addScaledVector(up, .03 * s - hh); }
      }
      for (let r = 0; r < 4; r++) {
        const b = this.b[`cape${ci}${r}`]; a.copy(c.p[r]).applyMatrix4(inv); c0.copy(c.p[r + 1]).applyMatrix4(inv).sub(a).normalize();
        b.position.copy(a); b.quaternion.setFromUnitVectors(c.dir[r], c0);
      }
    });
  }

  set(n, x, y = 0, z = 0) { const t = this.t[n] ||= [0, 0, 0]; const r = REST[n]; t[0] = r[0] + x; t[1] = r[1] + y; t[2] = r[2] + z; }
  add(n, x, y = 0, z = 0) { const t = this.t[n]; t[0] += x; t[1] += y; t[2] += z; }

  // s: { speed, grounded, vy, fly, boost, glide, block, atk:{i,t}, hurt, dive, cheer, lift, bank, vel, up }
  animate(s, dt) {
    this.time += dt; const t = this.time; for (const n in REST) this.set(n, 0); this.hipT.set(0, 0, 0);
    const br = Math.sin(t * 1.9), S = this; let k = 14, sword = 0; this.legBack = 0;
    if (s.fly) { // surfando no escudo
      const w = Math.sin(t * 1.3) * 2, b = s.boost || 0, bk = s.bank || 0; k = 9;
      S.hipT.y = -.075 - b * .045; S.set('hips', 6 + b * 6, -62, 0); S.set('spine', 10 + b * 10, 14, -4 + w); S.set('chest', 6, 26, 0); S.set('head', -10 - b * 12, 26, 0);
      S.set('thighR', -48 - b * 12, 0, -26); S.set('shinR', 62 + b * 16); S.set('footR', -16, 0, 20); S.set('thighL', -46 - b * 12, 6, 32); S.set('shinL', 60 + b * 14); S.set('footL', -14, 0, -22);
      S.set('uarmL', -24, 0, 62 + w * 2 - bk * 18); S.set('farmL', -26); S.set('uarmR', 34, 0, -58 - w * 2 - bk * 18); S.set('farmR', -18); S.set('handR', 40); this.legBack = .4;
    } else if (s.dive) { k = 18;
      S.set('hips', 24); S.set('spine', 14); S.set('head', -14); S.set('uarmR', -168, -10, 0); S.set('farmR', -20); S.set('handR', -30); S.set('uarmL', -40, 0, 40); S.set('farmL', -50);
      S.set('thighR', -70); S.set('shinR', 95); S.set('thighL', 10, 0, 6); S.set('shinL', 60); S.set('footL', 30);
    } else if (s.lift) { k = 3; // flutuando no feixe
      S.set('hips', -8); S.set('spine', -10 + br * 2); S.set('chest', -8); S.set('head', -18); S.set('uarmR', 12, 0, -44 + br * 3); S.set('farmR', -14); S.set('uarmL', 12, 0, 44 - br * 3); S.set('farmL', -14);
      S.set('thighR', -14); S.set('shinR', 26); S.set('footR', 34); S.set('thighL', 6); S.set('shinL', 16); S.set('footL', 34);
    } else if (!s.grounded) {
      if (s.glide) { k = 8; const w = Math.sin(t * 5) * 3;
        S.set('hips', 34); S.set('spine', 8); S.set('head', -26); S.set('uarmR', 10, 0, -78 + w); S.set('farmR', -10); S.set('handR', 30); S.set('uarmL', 10, 0, 78 - w); S.set('farmL', -16);
        S.set('thighR', 14); S.set('shinR', 22 + w); S.set('footR', 34); S.set('thighL', 4); S.set('shinL', 40 - w); S.set('footL', 34);
      } else { const u = clamp(s.vy / 10, -1, 1); k = 11;
        S.set('hips', 8); S.set('spine', 4 - u * 6); S.set('uarmR', 24, 0, -34 + u * 12); S.set('farmR', -34); S.set('handR', 44); S.set('uarmL', -26, 0, 38 - u * 10); S.set('farmL', -46);
        S.set('thighR', -48 - u * 18); S.set('shinR', 66 + u * 14); S.set('footR', 18); S.set('thighL', 8 + u * 8); S.set('shinL', 40 - u * 10); S.set('footL', 30); }
    } else {
      const v = s.speed, w = clamp(v / 2, 0, 1), r = clamp((v - 3.5) / 5, 0, 1), x = clamp((v - 10) / 8, 0, 1);
      this.phase += dt * lerp(5.2, lerp(9.4, 12.5, r), clamp(v / 9, 0, 1)) * (w > .02 ? 1 : 0) * (1 + x * .22);
      const p = this.phase, A = lerp(22, lerp(44, 54, x), r) * w, K = lerp(34, lerp(82, 98, x), r) * w;
      const sd = s.side || 0, fw = s.fwd ?? 1, tn = clamp((s.turn || 0) / 8, -1, 1) * w;
      const leg = (n, ph, m) => { const si = Math.sin(ph), co = Math.cos(ph); S.add('thigh' + n, -A * si * fw - r * 9 * w, 0, A * .75 * si * sd); S.add('shin' + n, K * Math.max(0, Math.cos(ph - .25)) + 8 * w * r); S.add('foot' + n, -12 * w * Math.max(0, si) + 34 * w * Math.max(0, -si) * Math.max(0, .4 + co)); };
      leg('R', p); leg('L', p + Math.PI); this.legBack = w * (.35 + .4 * Math.abs(Math.sin(p)));
      const si = Math.sin(p);
      S.hipT.y = -(.010 + .016 * r) * w + Math.abs(Math.cos(p)) * lerp(.010, .034, r) * w - (1 - w) * .006 * (1 + br);
      S.add('hips', r * lerp(7, 15, x), si * 7 * w, 0); S.add('spine', r * 5 + br * (1 - w), -si * 9 * w); S.add('chest', br * 1.2 * (1 - w), -si * 7 * w); S.add('head', -r * lerp(8, 16, x) + (1 - w) * br * .8, si * 7 * w + (1 - w) * Math.sin(t * .37) * 9);
      S.add('hips', 0, sd * 22, 0); S.add('spine', 0, tn * 9 - sd * 12, 0); S.add('chest', 0, tn * 10 - sd * 10, 0); S.add('head', 0, tn * 20, 0); // o olhar entra na curva antes do corpo
      S.add('uarmR', si * lerp(16, 34, r) * w + r * 14, 0, -r * 12); S.add('farmR', -r * 34 * w); S.add('handR', r * 46 * w);
      S.add('uarmL', -si * lerp(14, 24, r) * w + r * 4, 0, -r * 4); S.add('farmL', -r * 44 * w - w * 8, -r * 14);
    }
    if (s.block) { k = 20; S.set('uarmL', -46, -34, 0); S.set('farmL', -74, -40, 0); S.add('spine', 8, -16, 0); S.add('head', 4, 14); S.set('uarmR', 26, 0, -14); S.set('farmR', -40); S.set('handR', 10); }
    if (s.atk) { // três golpes: direita, esquerda, de cima
      const u = s.atk.t, i = s.atk.i, ez = (a, b) => { const x = clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, st = ez(.16, .42), rc = ez(.70, 1); k = 40;
      const mix = (a, b) => a.map((v, n) => lerp(v, b[n], st)), out = 1 - rc;
      const [arm, fore, hand, sp] = i === 0 ? [mix([-72, -86, 0], [-66, 66, 0]), mix([-50, 0, 0], [-14, 0, 0]), mix([-62, 0, 40], [-38, 0, 0]), mix([6, -44, 0], [12, 46, 0])]
        : i === 1 ? [mix([-84, 78, 0], [-54, -78, 0]), mix([-60, 0, 0], [-12, 0, 0]), mix([-50, 0, -40], [-34, 0, 0]), mix([8, 48, 0], [10, -42, 0])]
          : [mix([-176, 8, 0], [-42, 22, 0]), mix([-62, 0, 0], [-8, 0, 0]), mix([-40, 0, 0], [-20, 0, 0]), mix([-14, -14, 0], [34, 14, 0])];
      const put = (n, a) => { const c = this.t[n], r = REST[n]; for (let q = 0; q < 3; q++) c[q] = lerp(c[q], r[q] + a[q], out); };
      put('uarmR', arm); put('farmR', fore); put('handR', hand); put('spine', [sp[0] * .5, sp[1] * .45, 0]); put('chest', [sp[0] * .5, sp[1] * .55, 0]); put('head', [0, -sp[1] * .6, 0]); put('uarmL', [20, 0, 26]); put('farmL', [-50, 0, 0]);
      if (s.grounded && s.speed < 2) { put('thighR', [-28, 0, 0]); put('shinR', [30, 0, 0]); put('thighL', [18, 0, 0]); put('shinL', [14, 0, 0]); S.hipT.y -= .02 * out; }
    }
    if (s.cheer) { k = 6; S.set('uarmR', -172, 0, -8); S.set('farmR', -4); S.set('handR', -4); S.set('chest', -8); S.set('head', -14); S.set('spine', -4); }
    if (s.kneel) { k = 6; S.hipT.y = -.20; S.set('hips', 6); S.set('spine', 14); S.set('chest', 8); S.set('head', 22); S.set('thighR', -92); S.set('shinR', 96); S.set('footR', -6); S.set('thighL', 2); S.set('shinL', 92); S.set('footL', 40); S.set('uarmR', -46, 14, 0); S.set('farmR', -30); S.set('handR', 74); }
    if (s.hurt) { S.add('spine', -22 * s.hurt, 14 * s.hurt); S.add('head', -18 * s.hurt); }
    const f = damp(k, dt);
    for (const n in REST) { const a = this.t[n]; this.e.set(a[0] * D, a[1] * D, a[2] * D, 'YXZ'); this.tq[n].setFromEuler(this.e); this.b[n].quaternion.slerp(this.tq[n], f); }
    this.hip.lerp(this.hipT, damp(k * 1.4, dt)); this.b.hips.position.copy(this.rest.hips).add(this.hip);
    // escudo: no braço ou sob os pés
    this.board = lerp(this.board, s.fly ? 1 : 0, damp(9, dt)); this.group.updateMatrixWorld(true);
    const m = this._sm ||= new T.Matrix4(), i2 = this._si ||= new T.Matrix4(), p1 = this._p1 ||= V(), q1 = this._q1 ||= new T.Quaternion(), s1 = this._s1 ||= V(), sh = this.b.shield;
    m.multiplyMatrices(i2.copy(this.group.matrixWorld).invert(), this.b.farmL.matrixWorld).multiply(this.shieldRest).decompose(p1, q1, s1);
    if (!this.boardQ) { const n = V(.87, 0, .49).normalize(), y = V(0, 1, 0), a = new T.Matrix4().makeBasis(n, y, V().crossVectors(n, y)), b = new T.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, -1), V().crossVectors(V(0, -1, 0), V(0, 0, -1))); this.boardQ = new T.Quaternion().setFromRotationMatrix(b.multiply(a.invert())); }
    const u = this.board; sh.position.lerpVectors(p1, this._bp ||= V(0, -.028, .02), u); sh.quaternion.copy(q1).slerp(this.boardQ, u); sh.scale.setScalar(lerp(1, 2.5, u));
    this.group.updateMatrixWorld(true);
    this.stepCape(dt, s.vel || (this._z ||= V()), s.up || (this._y ||= V(0, 1, 0)), s.windy ?? 1);
  }
  // ponta e base da lâmina no mundo
  blade(a, b) { const m = this.b.sword.matrixWorld; a.set(.004, -.06, .02).applyMatrix4(m); b.set(.008, -.45, .125).applyMatrix4(m); }
}
