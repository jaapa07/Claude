// peido/stick.js: "O Peido Que Não Parava". The bar of A Meia do Reny (Dudu, Léo, the waiter, the bathroom) with a new
// "você": purple shirt, a feijoada belly. Every fart in X.farts ([{ t, k }], k = size 0.3..1.6) makes the body jolt
// (a hop and a lean) and a green cloud rise behind it, in every shot, on the same frame as its sound.
import { setup as barSetup } from '../bar_stick.js';
import * as S from '../engine/stage.js';
const { THREE, Stickman, rng } = S;

export const LOOK = { type: 'guy', color: '#7b3fb8', hair: '#2a1a12', belly: 0.55, shoes: '#2a2a2a' };

export function setup(stage) {
  const X = barSetup(stage, 'meia'), bar = X.Wd.sets.bar;
  bar.remove(X.you.mesh); X.people = X.people.filter(p => p !== X.you);
  X.you = new Stickman({ height: 1.75, mark: Object.assign({}, LOOK), glow: 0.06 }); bar.add(X.you.mesh); X.you.mesh.visible = false; X.people.unshift(X.you);
  X.farts = [];
  // the green cloud: soft sprites, one set reused by the latest fart
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const SOFT = new THREE.CanvasTexture(cv), R = rng(31);
  X.cloud = []; for (let i = 0; i < 18; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: '#86d84a', transparent: true, depthWrite: false, opacity: 0 })); sp.userData.q = [R(), R(), R()]; bar.add(sp); X.cloud.push(sp); }
  // body offset of the fart at age a (s) and size k
  X.joltOf = t => { let y = 0, lean = 0; for (const f of X.farts) { const a = t - f.t; if (a < 0 || a > 0.6) continue; const e = Math.exp(-a * 7); y += 0.07 * f.k * e * Math.abs(Math.sin(a * 22)); lean += 0.25 * f.k * e * Math.sin(a * 26); } return { y, lean }; };
  const last = t => { let L = null; for (const f of X.farts) if (f.t <= t && (!L || f.t > L.t)) L = f; return L; };
  const draw0 = stage.draw.bind(stage);
  stage.draw = (t, o) => {
    const f = last(t), age = f ? t - f.t : 99, life = f ? 1.4 + 1.2 * f.k : 0;
    if (X.you.mesh.visible) {
      const j = X.joltOf(t); X.you.mesh.position.y += j.y; X.you.mesh.rotation.z = -j.lean * 0.4;
      const p = X.you.mesh.position, k = age < life ? Math.min(1, age / 0.12) * (1 - age / life) : 0;
      // behind the body as the camera sees it, at the hips, spreading sideways more than up (never over the face)
      const cp = stage.camera.position, dx = p.x - cp.x, dz = p.z - cp.z, dl = Math.hypot(dx, dz) || 1, bx = p.x + 0.3 * dx / dl, bz = p.z + 0.3 * dz / dl;
      X.cloud.forEach(sp => { const [a, b, c] = sp.userData.q; sp.visible = k > 0 && X.you.mesh.parent === bar; if (!sp.visible) return; const r = (0.1 + 0.5 * b * Math.min(1, age)) * (0.6 + 0.4 * f.k);
        sp.position.set(bx + Math.cos(c * 7 + age) * r, p.y + 0.42 + (0.18 * a + 0.12 * age) * (0.7 + 0.3 * f.k), bz + Math.sin(c * 7 + age) * r * 0.5); sp.scale.setScalar((0.14 + 0.16 * a) * (0.5 + 0.5 * f.k) * (0.6 + 0.6 * Math.min(1, age)));
        sp.material.opacity = 0.55 * k; });
    } else { X.you.mesh.rotation.z = 0; X.cloud.forEach(sp => { sp.visible = false; }); }
    return draw0(t, o);
  };
  return X;
}
