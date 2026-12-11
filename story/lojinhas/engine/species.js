// species.js — the character library: species (ears, tails, fur patterns), outfits, and the series cast.
// A new character = makeCharacter({ ...SPECIES.cat, name, outfit: [OUTFITS.apron({color})] , colors overrides }).
import * as THREE from 'three';
import { Character, earGeo, latheFrom, BODY_PROFILE, bodyRadiusAt } from './character.js';
import { canvasTex, rng, v3 } from './util.js';

/* ---------------- fabric ---------------- */
const fabricCache = {};
export function fabric(color, { stitch = '#ffffff', logo = null, pattern = null, rough = 0.85, sheen = 0.8, repeatU = 3 } = {}) {
  const key = [color, stitch, logo, pattern, repeatU].join('|');
  if (fabricCache[key]) return fabricCache[key];
  const map = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    const r = rng(7);
    // weave
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.04})`; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.03})`; g.fillRect(x, 0, 1, h); }
    if (pattern === 'dots') { g.fillStyle = 'rgba(255,255,255,0.85)'; for (let y = 16; y < h; y += 48) for (let x = (y / 48 % 2) * 24 + 12; x < w; x += 48) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
    if (pattern === 'wave') { g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; for (let y = 20; y < h; y += 40) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 20) * 6); g.stroke(); } }
    if (stitch) { g.strokeStyle = stitch; g.lineWidth = 5; g.setLineDash([14, 10]); g.strokeRect(14, 14, w - 28, h - 28); g.setLineDash([]); }
    if (logo === 'paw') { // embroidered paw print
      g.fillStyle = '#fff6e0'; const cx = w / 2, cy = h * 0.55;
      g.beginPath(); g.ellipse(cx, cy + 20, 46, 38, 0, 0, 7); g.fill();
      for (const [dx, dy] of [[-52, -30], [-20, -62], [20, -62], [52, -30]]) { g.beginPath(); g.ellipse(cx + dx, cy + dy, 17, 21, 0, 0, 7); g.fill(); }
    }
  }, { repeat: true });
  map.repeat.set(repeatU, 1);
  const m = new THREE.MeshPhysicalMaterial({ map, roughness: rough, sheen, sheenRoughness: 0.5, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5), side: THREE.DoubleSide });
  return (fabricCache[key] = m);
}

/** a band of cloth hugging the body between heights y0..y1, offset out by `off`, covering phi range */
function bodyBand(y0, y1, off, phiStart = 0, phiLength = Math.PI * 2) {
  const prof = []; for (let i = 0; i <= 16; i++) { const y = y0 + (y1 - y0) * i / 16; prof.push([bodyRadiusAt(y) + off, y]); }
  return latheFrom(prof, { segs: 64, phiStart, phiLength, samples: 32 });
}
function ringAt(y, off, tube, color) { const r = bodyRadiusAt(y) + off; const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 64), color); m.rotation.x = Math.PI / 2; m.position.y = y; m.castShadow = true; return m; }

export const OUTFITS = {
  /** shopkeeper apron with a pocket (and a paw logo), neck strap and a bow at the back */
  apron: ({ color = '#3f8f52', trim = '#f6f0dc' } = {}) => (ch) => {
    const mat = fabric(color, { stitch: trim, repeatU: 1 });
    const bib = new THREE.Mesh(bodyBand(-0.02, 0.31, 0.034, -1.05, 2.1), mat); bib.castShadow = true; ch.hips.add(bib);
    const pocket = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1, 8, 4), fabric(color, { stitch: trim, logo: 'paw', repeatU: 1 }));
    const pp = pocket.geometry.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i); pp.setZ(i, -x * x * 2.2); }
    pocket.position.set(0, 0.07, bodyRadiusAt(0.07) + 0.04); ch.hips.add(pocket);
    const tieMat = fabric(new THREE.Color(color).multiplyScalar(0.8).getStyle(), { stitch: null }); ch.hips.add(ringAt(0.2, 0.036, 0.0075, tieMat));
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 48), tieMat); strap.position.set(0, 0.32, 0.03); strap.rotation.x = Math.PI / 2 - 0.35; ch.hips.add(strap);
    const bow = new THREE.Group(); bow.position.set(0, 0.2, -bodyRadiusAt(0.2) - 0.04); ch.hips.add(bow);
    for (const s of [1, -1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.011, 8, 24), tieMat); l.scale.set(1.3, 0.8, 0.6); l.position.x = 0.035 * s; bow.add(l); const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.06, 4, 8), tieMat); tail.position.set(0.02 * s, -0.04, 0); tail.rotation.z = 0.4 * s; bow.add(tail); }
    bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), tieMat));
  },
  /** wrap top (kimono-like) with a white crossed collar, obi belt and short sleeves */
  wrapTop: ({ color = '#d8452c', collar = '#fbf3e4', obi = '#f2cf7a' } = {}) => (ch) => {
    const mat = fabric(color, { stitch: null, pattern: 'wave', repeatU: 4 });
    const top = new THREE.Mesh(bodyBand(-0.04, 0.3, 0.032), mat); top.castShadow = true; ch.hips.add(top);
    const cm = fabric(collar, { stitch: null });
    for (const s of [1, -1]) {
      const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12, y = 0.3 - k * 0.2, phi = s * (0.9 - k * 0.95); const r = bodyRadiusAt(y) + 0.042; pts.push(v3(Math.sin(phi) * r, y, Math.cos(phi) * r)); }
      const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.014, 8), cm); ch.hips.add(c);
    }
    const belt = new THREE.Mesh(bodyBand(0.04, 0.11, 0.045), fabric(obi, { stitch: '#c0582e', repeatU: 6 })); ch.hips.add(belt);
    for (const a of ch.arms) { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.062, 0.1, 24, 1, true), mat); sl.position.y = -0.045; a.sh.add(sl); }
  },
  /** open vest + a cross-body strap (the coin pouch itself is a prop, so it can fly off) */
  vest: ({ color = '#d9a12a', trim = '#7a4b16', strap = '#6b3b1c' } = {}) => (ch) => {
    const mat = fabric(color, { stitch: trim, repeatU: 3 });
    const v = new THREE.Mesh(bodyBand(0.0, 0.32, 0.034, 0.5, Math.PI * 2 - 1.0), mat); v.castShadow = true; ch.hips.add(v);
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.012, 8, 64), new THREE.MeshStandardMaterial({ color: strap, roughness: 0.6 }));
    st.position.set(0, 0.17, 0.01); st.rotation.set(Math.PI / 2, 0.75, 0); ch.hips.add(st); ch.strap = st;
  },
  /** a flower hair-pin at one ear */
  flower: ({ color = '#ff7aa2', center = '#ffd34d', side = 1 } = {}) => (ch) => {
    const g = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color('#fff') });
    for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), pm); const a = i / 5 * Math.PI * 2; p.position.set(Math.cos(a) * 0.024, Math.sin(a) * 0.024, 0); p.scale.set(1, 1, 0.5); g.add(p); }
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshStandardMaterial({ color: center, roughness: 0.6 })));
    ch.attachHead([0.42 * side, 0.82, 0.38], 0.02, g);
  },
  neckerchief: ({ color = '#e94f3d' } = {}) => (ch) => {
    const mat = fabric(color, { stitch: null, pattern: 'dots', repeatU: 2 });
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 10, 40), mat); r.rotation.x = Math.PI / 2; r.position.y = 0.36; ch.hips.add(r);
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 3), mat); tri.rotation.set(0.15, 0, Math.PI); tri.scale.z = 0.3; tri.position.set(0, 0.31, 0.15); ch.hips.add(tri);
  },
};

/* ---------------- species ---------------- */
// GLSL colour functions (p,n in mesh-local space; head centre at origin, radius ~0.3).
const cat = {
  name: 'cat', R: 0.3, furLen: 0.017, whiskers: true, lidColor: 0xe9862e, browColor: 0x9a4a14, noseColor: 0xf08a95,
  colors: {
    head: `vec3 base=vec3(0.97,0.56,0.2), dark=vec3(0.8,0.34,0.08), wh=vec3(0.995,0.965,0.91);
      float fore = ss(0.55,0.85,0.5+0.5*cos(p.x*55.0)) * ss(0.1,0.2,p.y) * ss(0.15,0.05,abs(p.x)) * ss(-0.3,0.0,n.z);
      float side = ss(0.6,0.85,0.5+0.5*cos(p.y*46.0+1.0)) * ss(0.55,0.85,abs(n.x)) * ss(-0.1,0.02,p.y) * ss(0.25,-0.1,n.z);
      vec3 c = mix(base, dark, max(fore, side)*0.85);
      float muz = ss(0.5,0.78,n.z)*ss(-0.04,-0.13,p.y);
      float chin = ss(-0.17,-0.24,p.y)*ss(0.0,0.4,n.z);
      return mix(c, wh, max(muz, chin));`,
    body: `vec3 base=vec3(0.97,0.56,0.2), dark=vec3(0.8,0.34,0.08), wh=vec3(0.995,0.965,0.91);
      float st = ss(0.55,0.85,0.5+0.5*cos(p.y*40.0 + p.x*6.0)) * ss(0.2,-0.3,n.z) * ss(-0.05,0.05,p.y);
      vec3 c = mix(base, dark, st*0.8);
      float belly = ss(0.3,0.6,n.z) * ss(0.3,0.2,p.y);
      return mix(c, wh, belly);`,
    arm: `return vec3(0.97,0.56,0.2);`, leg: `return vec3(0.97,0.56,0.2);`, paw: `return vec3(0.995,0.965,0.91);`,
    muzzle: `return vec3(0.995,0.965,0.91);`,
  },
  build(ch) {
    const outer = `vec3 base=vec3(0.95,0.52,0.18), dark=vec3(0.78,0.32,0.08); return mix(base,dark,ss(0.08,0.15,p.y)*0.6);`;
    ch.addEars(s => {
      const pivot = new THREE.Group(); const at = ch.headF(v3(0.52 * s, 0.8, 0.02).normalize()); pivot.position.copy(at).multiplyScalar(0.9);
      const e = ch.fur(earGeo(0.088, 0.155, 0.042, 0.82), outer, { shellScale: 0.6 }); pivot.add(e);
      const inner = new THREE.Mesh(earGeo(0.058, 0.115, 0.016, 0.85), new THREE.MeshStandardMaterial({ color: 0xf6a3ae, roughness: 0.8 })); inner.position.set(0, 0.012, 0.03); pivot.add(inner);
      const tuft = ch.fur(earGeo(0.03, 0.06, 0.012, 0.5), `return vec3(1.0,0.97,0.92);`, { shellScale: 0.6, len: 0.02 }); tuft.position.set(0, 0.02, 0.04); pivot.add(tuft);
      ch.headCenter.add(pivot); pivot.rotation.set(-0.05, 0.25 * s, -0.32 * s);
      return { pivot, side: s, rest: { x: -0.05, z: -0.32 * s }, drag: 0.6, flop: 0.6 };
    });
    const segs = []; const N = 7;
    for (let i = 0; i < N; i++) {
      const r = 0.036 - i * 0.0018, len = 0.06, last = i === N - 1;
      const col = last ? `return vec3(0.99,0.95,0.9);` : `vec3 base=vec3(0.97,0.56,0.2), dark=vec3(0.78,0.32,0.08); return mix(base,dark,ss(0.5,0.8,0.5+0.5*cos(p.y*70.0))*0.85);`;
      segs.push({ mesh: ch.fur(new THREE.CapsuleGeometry(r, len, 6, 14), col, { shellScale: 0.6, len: 0.02 }), len });
    }
    ch.addTail(segs);
  },
};

const redpanda = {
  name: 'redpanda', R: 0.3, furLen: 0.02, whiskers: true, whiskerColor: 0xffffff, lidColor: 0xc0501c, browColor: 0x3a1a0c, noseColor: 0x2a1a16, eyeScale: 0.95,
  colors: {
    head: `vec3 rust=vec3(0.82,0.34,0.12), deep=vec3(0.55,0.17,0.06), cr=vec3(1.0,0.97,0.9);
      vec3 c = rust;
      float tear = (1.0 - ss(0.05,0.11,distance(n, normalize(vec3(0.38,-0.2,0.9))))) + (1.0 - ss(0.05,0.11,distance(n, normalize(vec3(-0.38,-0.2,0.9)))));
      float cheek = (1.0 - ss(0.22,0.32,distance(n, normalize(vec3(0.66,-0.22,0.72))))) + (1.0 - ss(0.22,0.32,distance(n, normalize(vec3(-0.66,-0.22,0.72)))));
      float brow = (1.0 - ss(0.07,0.11,distance(n, normalize(vec3(0.33,0.32,0.89))))) + (1.0 - ss(0.07,0.11,distance(n, normalize(vec3(-0.33,0.32,0.89)))));
      float muz = ss(0.62,0.85,n.z)*ss(-0.05,-0.13,p.y);
      c = mix(c, cr, clamp(cheek + brow + muz, 0.0, 1.0));
      c = mix(c, deep, clamp(tear,0.0,1.0)*0.9);
      return c;`,
    body: `vec3 rust=vec3(0.82,0.34,0.12), dk=vec3(0.17,0.09,0.06); float belly = ss(0.1,0.5,n.z)*ss(0.25,0.05,p.y) + ss(0.0,-0.08,p.y); return mix(rust, dk, clamp(belly,0.0,1.0));`,
    arm: `return vec3(0.17,0.09,0.06);`, leg: `return vec3(0.17,0.09,0.06);`, paw: `return vec3(0.13,0.07,0.05);`,
    muzzle: `return vec3(1.0,0.97,0.9);`,
  },
  build(ch) {
    const col = `vec3 rust=vec3(0.8,0.32,0.11), cr=vec3(1.0,0.97,0.92); return mix(rust, cr, ss(0.095,0.12,p.y));`;
    ch.addEars(s => {
      const pivot = new THREE.Group(); const at = ch.headF(v3(0.62 * s, 0.72, 0.0).normalize()); pivot.position.copy(at).multiplyScalar(0.92);
      const e = ch.fur(earGeo(0.095, 0.13, 0.04, 0.55, 1.8), col, { shellScale: 0.7, len: 0.024 }); pivot.add(e);
      const inner = ch.fur(earGeo(0.06, 0.095, 0.014, 0.55, 1.8), `return vec3(1.0,0.97,0.92);`, { shellScale: 0.6, len: 0.02 }); inner.position.set(0, 0.012, 0.028); pivot.add(inner);
      ch.headCenter.add(pivot); pivot.rotation.set(0, 0.2 * s, -0.55 * s);
      return { pivot, side: s, rest: { x: 0, z: -0.55 * s }, drag: 0.5, flop: 0.5 };
    });
    const segs = []; const N = 6;
    for (let i = 0; i < N; i++) {
      const r = 0.068 - i * 0.004, len = 0.075;
      segs.push({ mesh: ch.fur(new THREE.CapsuleGeometry(r, len, 6, 18), `vec3 rust=vec3(0.84,0.36,0.13), lt=vec3(0.98,0.74,0.48); return mix(rust, lt, ss(0.4,0.6,0.5+0.5*cos(p.y*42.0)));`, { shellScale: 0.8, len: 0.035 }), len });
    }
    ch.addTail(segs);
  },
};

const bunny = {
  name: 'bunny', R: 0.3, furLen: 0.02, whiskers: false, lidColor: 0xf6efe6, browColor: 0x9a7a62, noseColor: 0xf597a6, wMouth: true,
  colors: {
    head: `vec3 wh=vec3(0.99,0.96,0.92), car=vec3(0.92,0.74,0.55);
      float pch = 1.0 - ss(0.3,0.42,distance(n, normalize(vec3(-0.55,0.72,0.1))));
      return mix(wh, car, pch);`,
    body: `return vec3(0.99,0.96,0.92);`, arm: `return vec3(0.99,0.96,0.92);`, leg: `return vec3(0.99,0.96,0.92);`, paw: `return vec3(1.0,0.97,0.94);`,
    muzzle: `return vec3(1.0,0.98,0.95);`,
  },
  build(ch) {
    ch.addEars(s => {
      const pivot = new THREE.Group(); const at = ch.headF(v3(0.25 * s, 0.97, -0.05).normalize()); pivot.position.copy(at).multiplyScalar(0.93);
      const colE = s > 0 ? `return vec3(0.99,0.96,0.92);` : `vec3 wh=vec3(0.99,0.96,0.92), car=vec3(0.92,0.74,0.55); return mix(wh,car,ss(0.05,0.12,p.y));`;
      const e = ch.fur(earGeo(0.062, 0.33, 0.032, 0.45, 2.4), colE, { shellScale: 0.6 }); pivot.add(e);
      const inner = new THREE.Mesh(earGeo(0.038, 0.27, 0.012, 0.5, 2.4), new THREE.MeshStandardMaterial({ color: 0xf8b6c0, roughness: 0.75 })); inner.position.set(0, 0.025, 0.024); pivot.add(inner);
      ch.headCenter.add(pivot); const rx = s > 0 ? -0.12 : -0.45; pivot.rotation.set(rx, 0, -0.14 * s);
      return { pivot, side: s, rest: { x: rx, z: -0.14 * s }, drag: 0.9, flop: 0.9, flopSide: 0.6 };
    });
    ch.addTail([{ mesh: ch.fur(new THREE.SphereGeometry(0.06, 24, 16), `return vec3(1.0,0.98,0.95);`, { len: 0.04 }), len: 0.02 }]);
  },
};
export const SPECIES = { cat, redpanda, bunny };

/** build a character from a species + overrides + outfit list */
export function makeCharacter(species, { name, outfit = [], colors = {}, ...rest } = {}) {
  const spec = { ...species, ...rest, name, colors: { ...species.colors, ...colors } };
  const speciesBuild = species.build;
  spec.build = (ch) => { speciesBuild(ch); for (const o of outfit) o(ch); };
  return new Character(spec);
}

/* ---------------- the cast of "Lojinhas da Vila" ---------------- */
// The series cast. Bao is the main character and appears in every episode (see README, "The series").
export const CAST = {
  Bao: () => makeCharacter(SPECIES.cat, { name: 'Bao', outfit: [OUTFITS.apron({ color: '#3f8f52' })] }),
  Kiko: () => makeCharacter(SPECIES.redpanda, { name: 'Kiko', outfit: [OUTFITS.vest({ color: '#e0b043' })] }),
  Tami: () => makeCharacter(SPECIES.bunny, { name: 'Tami', outfit: [OUTFITS.wrapTop({ color: '#d8452c' }), OUTFITS.flower({ side: -1 })] }),
};
