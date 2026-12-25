// actors.js: skinned warriors, poses given as limb directions (x = outwards, y = up, z = forward), feet planted by themselves.
import * as T from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
export const V = (x, y, z) => new T.Vector3(x, y, z);
const PAR = [-1, 0, 1, 2, 2, 4, 5, 0, 7, 8, 2, 10, 11, 0, 13, 14];
const load = u => new GLTFLoader().loadAsync(u);

// a pose: ua/fa upper arm + forearm, th/sh thigh + shin (L then R); bend/twist/lean of the trunk; head pitch/yaw; pitch/roll of the whole body
const P = (o) => Object.assign({ uaL: [.35, -1, 0], faL: [.25, -1, .25], uaR: [.35, -1, 0], faR: [.25, -1, .25], thL: [.2, -1, .02], shL: [.12, -1, -.08], thR: [.2, -1, .02], shR: [.12, -1, -.08],
  bend: 0, twist: 0, lean: 0, hp: 0, hy: 0, pitch: 0, roll: 0, up: 0, ftL: 0, ftR: 0 }, o);
export const POSES = {
  stand: P({}),
  guard: P({ uaL: [.45, -1, .35], faL: [-.35, .75, 1], uaR: [.55, -1, -.1], faR: [-.45, .55, 1], thL: [.35, -1, .45], shL: [.1, -1, -.3], thR: [.4, -1, -.2], shR: [.15, -1, -.55], bend: .16, twist: -.35, hy: .3 }),
  charge: P({ uaL: [.75, -1, -.25], faL: [.15, .1, 1], uaR: [.75, -1, -.25], faR: [.15, .1, 1], thL: [.6, -1, .35], shL: [.05, -1, -.35], thR: [.6, -1, .35], shR: [.05, -1, -.35], bend: .12, hp: -.12 }),
  scream: P({ uaL: [.9, -.8, -.45], faL: [.6, -.1, .8], uaR: [.9, -.8, -.45], faR: [.6, -.1, .8], thL: [.6, -1, .3], shL: [.05, -1, -.3], thR: [.6, -1, .3], shR: [.05, -1, -.3], bend: -.18, hp: -.4 }),
  beam: P({ uaL: [-.15, -.12, 1], faL: [-.28, .02, 1], uaR: [-.15, -.12, 1], faR: [-.28, .02, 1], thL: [.3, -1, .75], shL: [.05, -1, -.3], thR: [.35, -1, -.35], shR: [.1, -1, -.75], bend: .1 }),
  cup: P({ uaL: [-.1, -1, .35], faL: [-1.1, -.15, .35], uaR: [.5, -1, -.55], faR: [-.1, -.1, 1], thL: [.35, -1, .7], shL: [.05, -1, -.3], thR: [.4, -1, -.25], shR: [.1, -1, -.6], bend: .2, twist: -.7, hy: .65 }),
  punch: P({ uaL: [.5, -1, -.4], faL: [-.1, .3, 1], uaR: [.05, .02, 1], faR: [-.05, .02, 1], thL: [.25, -1, .8], shL: [.05, -1, -.2], thR: [.3, -1, -.5], shR: [.1, -1, -.8], bend: .25, twist: .5, hy: -.4 }),
  windup: P({ uaL: [.2, -.3, 1], faL: [-.2, .2, 1], uaR: [.6, -.6, -.9], faR: [.1, .3, 1], thL: [.3, -1, .5], shL: [.05, -1, -.3], thR: [.35, -1, -.3], shR: [.1, -1, -.6], bend: .15, twist: -.75, hy: .6 }),
  kick: P({ uaL: [.7, -.7, .3], faL: [-.2, .5, .8], uaR: [.8, -.6, -.6], faR: [.3, -.3, .5], thL: [.12, -1, 0], shL: [.05, -1, -.2], thR: [.25, .15, 1], shR: [.1, .1, 1], bend: -.4, twist: .3, ftR: -.7 }),
  raise: P({ uaR: [.35, 1, .15], faR: [.02, 1, .1], uaL: [.6, -1, -.1], faL: [-.2, -.5, .5], thL: [.35, -1, .15], shL: [.1, -1, -.15], thR: [.3, -1, -.05], shR: [.1, -1, -.2], bend: -.1, hp: -.25 }),
  slash1: P({ uaR: [.3, .9, -.2], faR: [-.2, .8, -.6], uaL: [.1, .5, .8], faL: [-.5, .7, .3], thL: [.3, -1, .5], shL: [.05, -1, -.3], thR: [.3, -1, -.3], shR: [.1, -1, -.6], bend: -.1, twist: -.5, hy: .4 }),
  slash2: P({ uaR: [-.35, -.55, .9], faR: [-.7, -.7, .6], uaL: [.6, -.8, -.4], faL: [.3, -.6, .5], thL: [.25, -1, .85], shL: [.05, -1, -.2], thR: [.3, -1, -.5], shR: [.1, -1, -.9], bend: .45, twist: .6, hy: -.4, hp: -.2 }),
  cross: P({ uaL: [.3, -1, .45], faL: [-1, .22, .55], uaR: [.3, -1, .45], faR: [-1, .02, .75], thL: [.25, -1, .02], shL: [.12, -1, -.05], thR: [.25, -1, .02], shR: [.12, -1, -.05], bend: -.05, hp: .12 }),
  block: P({ uaL: [.15, -.35, 1], faL: [-.55, 1, .25], uaR: [.15, -.35, 1], faR: [-.55, 1, .4], thL: [.5, -1, .5], shL: [.05, -1, -.35], thR: [.5, -1, -.2], shR: [.1, -1, -.6], bend: .15 }),
  kneel: P({ uaL: [.25, -.8, .75], faL: [-.1, -1, .3], uaR: [.35, -1, .25], faR: [.05, -1, .2], thL: [.25, -.25, 1], shL: [.05, -1, -.1], thR: [.2, -1, -.05], shR: [.05, -.12, -1], bend: .5, hp: .35, ftR: 1.35 }),
  hit: P({ uaL: [.9, -.3, .7], faL: [.5, 0, .9], uaR: [.9, -.3, .7], faR: [.5, .1, .9], thL: [.3, -1, .6], shL: [.1, -1, .15], thR: [.35, -1, .2], shR: [.1, -1, -.2], bend: -.35, hp: .35, pitch: -.35 }),
  fly: P({ uaR: [.12, .15, 1], faR: [0, .15, 1], uaL: [.5, -1, -.35], faL: [.2, -1, -.1], thL: [.12, -1, -.1], shL: [.04, -1, -.25], thR: [.12, -1, .3], shR: [.05, -1, -.6], pitch: 1.05, hp: -.7, ftL: .8, ftR: .8 }),
  open: P({ uaL: [1, -.35, .15], faL: [1, .35, .35], uaR: [1, -.35, .15], faR: [1, .35, .35], bend: -.15, hp: -.35, thL: [.3, -1, .1], shL: [.1, -1, -.1], thR: [.3, -1, .1], shR: [.1, -1, -.1] }),
  point: P({ uaR: [.15, .05, 1], faR: [0, .1, 1], uaL: [.6, -.9, -.1], faL: [-.6, -.7, .3], thL: [.3, -1, .1], shL: [.1, -1, -.1], thR: [.25, -1, .02], shR: [.1, -1, -.1], twist: .15 }),
};
const walkPose = (k, amp, run) => { const s = Math.sin(k), c = Math.cos(k), leg = (s, c) => ({ th: [.12, -1, s * amp + (run ? .15 : 0)], sh: [.08, -1, s * amp - Math.max(0, c) * (run ? 1.6 : .8) - .1] });
  const l = leg(s, c), r = leg(-s, -c), f = run ? 1 : .25; return P({ thL: l.th, shL: l.sh, thR: r.th, shR: r.sh, uaL: [.35, -1, -s * amp], faL: [.1, run ? -.1 : -1, f - s * amp * .6], uaR: [.35, -1, s * amp], faR: [.1, run ? -.1 : -1, f + s * amp * .6], bend: run ? .25 : .05, twist: s * .18, hy: -s * .15, up: run ? Math.abs(c) * .05 : 0, ftL: Math.max(0, c) * .5, ftR: Math.max(0, -c) * .5 }); };
export const walk = k => walkPose(k, .5, false), run = k => walkPose(k, .95, true);
export function mix(a, b, k) { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((v, i) => v + (b[n][i] - v) * k) : a[n] + (b[n] - a[n]) * k; return o; }

const auraVS = 'varying vec2 u_;void main(){u_=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const auraFS = `varying vec2 u_;uniform float t,k;uniform vec3 c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=vec2(u_.x*2.-1.,u_.y);float f=n(vec2(p.x*3.5,p.y*3.-t*4.))*.6+n(vec2(p.x*8.,p.y*6.-t*7.))*.4;
float y=p.y;p.x+=(n(vec2(y*3.-t*4.,3.))-.5)*.2*y;
float sp=abs(fract(p.x*2.6+y*.9*sign(p.x)+n(vec2(t*2.,p.x*2.))*.35)-.5)*2.;
float w=.62*smoothstep(-.12,.24,y)*pow(max(0.,1.-y*(1.+.35*sp)),.6);
float d=abs(p.x)/max(w*(.68+.5*f+.12*sp),.001);float e=smoothstep(1.,.5,d);float rim=smoothstep(1.,.86,d)*smoothstep(.45,.9,d);
float a=(e*(.16+.5*f*f)+rim*.7*(.35+f))*k*smoothstep(0.,.06,y)*(1.-.35*y);gl_FragColor=vec4(mix(c,vec3(1.),rim*.35)*a,0.);}`;

export class Actor {
  static async load(name, J) {
    const a = new Actor(); a.name = name;
    const [g, rb] = await Promise.all([load(`assets/guerreiro_${name}.glb`), fetch(`assets/rig_${name}.bin`).then(r => r.arrayBuffer())]);
    let m; g.scene.traverse(o => { if (o.isMesh) m = o; });
    const geo = m.geometry, n = geo.attributes.position.count;
    geo.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(rb, 0, n * 4), 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(new Uint16Array(rb, n * 4, n * 4), 4, true));
    const L = J.slice(0, 8), R = L.map(p => [-p[0], p[1], p[2]]), C = J.slice(8), pos = [C[0], C[1], C[2], C[3]];
    for (const S of [L, R]) pos.push(S[0], S[1], S[2], S[4], S[5], S[6]);
    a.rest = pos.map(p => V(...p)); a.tip = [L, R].map(S => ({ ua: V(...S[1]).sub(V(...S[0])), fa: V(...S[2]).sub(V(...S[1])), th: V(...S[5]).sub(V(...S[4])), sh: V(...S[6]).sub(V(...S[5])) }));
    a.fist = [L[3], R[3]].map(p => V(...p));
    a.bones = pos.map(() => new T.Bone()); a.bones.forEach((b, i) => { b.position.copy(a.rest[i]); if (PAR[i] >= 0) { b.position.sub(a.rest[PAR[i]]); a.bones[PAR[i]].add(b); } });
    const mat = m.material; mat.side = T.FrontSide; a.u = { rc: { value: new T.Color(1, 1, 1) }, rk: { value: 0 }, fl: { value: 0 } };
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, a.u); s.fragmentShader = 'uniform vec3 rc;uniform float rk,fl;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      'float fr=pow(1.-saturate(dot(normalize(vNormal),normalize(vViewPosition))),2.2);outgoingLight+=rc*fr*rk;outgoingLight=mix(outgoingLight,vec3(1.)+rc*.3,fl);\n#include <opaque_fragment>'); };
    a.mesh = new T.SkinnedMesh(geo, mat); a.ink = new T.MeshBasicMaterial({ color: 0x0b0716, side: T.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
    a.ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normal*.0055;'); };
    a.line = new T.SkinnedMesh(geo, a.ink); a.root = new T.Group(); a.body = new T.Group(); a.root.add(a.body); a.body.add(a.bones[0], a.mesh, a.line);
    a.root.updateMatrixWorld(true); const sk = new T.Skeleton(a.bones); a.mesh.bind(sk); a.line.bind(sk); a.mesh.frustumCulled = a.line.frustumCulled = false;
    const mk = (z) => { const q = new T.Mesh(new T.PlaneGeometry(2.3, 3.1), new T.ShaderMaterial({ vertexShader: auraVS, fragmentShader: auraFS, uniforms: { t: { value: 0 }, k: { value: 0 }, c: { value: new T.Color() } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor })); q.userData.z = z; q.renderOrder = z > 0 ? 5 : -1; return q; };
    a.auras = [mk(-.45), mk(.5)]; a.root.add(...a.auras); return a;
  }
  // foot ground contact and limb directions -> bone rotations
  pose(p) {
    const B = this.bones, q = new T.Quaternion(), E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
    const W = [E(0, p.twist * .25, p.lean * .3)]; W[1] = W[0].clone().multiply(E(p.bend * .5, p.twist * .3, p.lean * .3)); W[2] = W[1].clone().multiply(E(p.bend * .5, p.twist * .45, p.lean * .4)); W[3] = W[2].clone().multiply(E(p.hp, p.hy, 0));
    const hip = []; [0, 1].forEach(s => { const m = s ? -1 : 1, K = s ? 'R' : 'L', o = 4 + s * 6, tip = this.tip[s];
      const dir = (r, d) => new T.Quaternion().setFromUnitVectors(r.clone().normalize(), V(d[0] * m, d[1], d[2]).normalize());
      W[o] = W[2].clone().multiply(dir(tip.ua, p['ua' + K])); W[o + 1] = W[2].clone().multiply(dir(tip.fa, p['fa' + K])); W[o + 2] = W[o + 1];
      W[o + 3] = dir(tip.th, p['th' + K]); W[o + 4] = dir(tip.sh, p['sh' + K]); W[o + 5] = E(p['ft' + K], 0, 0);
      const f = this.rest[o + 3].clone().sub(this.rest[0]).applyQuaternion(W[0]).add(this.rest[0]).add(tip.th.clone().applyQuaternion(W[o + 3])).add(tip.sh.clone().applyQuaternion(W[o + 4]));
      hip.push(f.y - this.rest[o + 5].y - Math.max(0, p['ft' + K]) * .1); });
    B.forEach((b, i) => { b.quaternion.copy(PAR[i] < 0 ? W[i] : W[PAR[i]].clone().invert().multiply(W[i])); });
    B[0].position.copy(this.rest[0]); B[0].position.y -= Math.min(...hip); 
    this.body.rotation.set(p.pitch, 0, p.roll); this.body.position.y = p.up;
  }
  hold(o, s, off, rot) { const b = this.bones[s ? 12 : 6]; o.position.copy(this.fist[s]).sub(this.rest[s ? 12 : 6]).add(V(...off)); o.rotation.set(...rot); b.add(o); }
  at(i, v = V(0, 0, 0)) { return this.bones[i].localToWorld(v.clone()); }
}
