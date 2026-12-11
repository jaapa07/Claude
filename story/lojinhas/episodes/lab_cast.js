// lab_cast.js — turntable/line-up of the cast, for checking models, fur and expressions.  player.html?ep=lab_cast
import * as THREE from 'three';
import { CAST } from '../engine/species.js';
import '../engine/extras.js';
import { Performance } from '../engine/clips.js';
import { pbr } from '../engine/util.js';
export default async function (engine, q) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), pbr('rectangular_paving', [6, 6])); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; engine.add(ground);
  const names = (q.get('line') || 'Kiko,Bao,Tami').split(',');
  const chars = names.map((n, i) => { const c = CAST[n](); c.root.position.x = (i - 1) * 0.75; engine.add(c.root); return c; });
  const exprs = [{}, { happy: 1, mouth: 0.6 }, { surprise: 1, mouthO: 0.8 }, { sly: 1, smile: 0.9 }, { sad: 1, teary: 1, blush: 1 }, { angry: 1, frown: 1 }, { sparkle: 1, mouth: 0.5, smile: 1 }];
  chars.forEach((c, i) => {
    const p = new Performance(c, { x: (i - 1) * 0.75, yaw: (i - 1) * -0.25 });
    p.layer((t, P) => { const e = exprs[Math.floor(t / 2) % exprs.length]; Object.assign(P, e); P.yaw += Math.sin(t * 0.5) * 0.0; });
  });
  const look = q.get('cam') || 'front'; const wi = names.indexOf(q.get('who') || names[1]); const fx = (wi - 1) * 0.75;
  engine.on(t => {
    for (const c of chars) c.update(t);
    const cam = engine.camera;
    if (look === 'close') { cam.position.set(0.1, 0.85, 1.6); cam.lookAt(0, 0.7, 0); cam.fov = 30; }
    else { cam.position.set(fx, 0.95, 3.4); cam.lookAt(fx, 0.55, 0); cam.fov = 30; }
    cam.updateProjectionMatrix();
    engine.view.focus = cam.position.length(); engine.view.aperture = 0.01; engine.view.center = new THREE.Vector3(0, 0, 0);
  });
  return { duration: 14 };
}
