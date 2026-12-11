import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';

// Floresta de pinheiros ao redor de uma clareira (fica longe da vila), árvore grande para Hiro se encostar,
// e o pergaminho selado.
export const FOREST = new THREE.Vector3(0, 0, 3000);
export const BIGTREE = new THREE.Vector3(-3.2, 0, 3000 - 4.2);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });

export class Forest {
  constructor() {
    const g = (this.group = new THREE.Group()); g.position.copy(FOREST); const r = rng(77);
    const gg = new THREE.CircleGeometry(220, 64); gg.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(gg, std(0x2f4a2a)); ground.receiveShadow = true; g.add(ground);
    const clear = new THREE.Mesh(new THREE.CircleGeometry(7.5, 40).rotateX(-Math.PI / 2), std(0x5a6a3a)); clear.position.y = 0.01; clear.receiveShadow = true; g.add(clear);
    const spots = []; for (let i = 0; i < 420; i++) { const a = r() * TAU, d = 8 + Math.pow(r(), 0.7) * 150; spots.push([Math.sin(a) * d, Math.cos(a) * d, 0.8 + r() * 0.7, r()]); }
    const trunkG = new THREE.CylinderGeometry(0.22, 0.32, 3, 6); trunkG.translate(0, 1.5, 0);
    const coneG = new THREE.ConeGeometry(1.9, 3.2, 7); coneG.translate(0, 1.6, 0);
    const trunks = new THREE.InstancedMesh(trunkG, std(0x3a2a20), spots.length), cones = new THREE.InstancedMesh(coneG, std(0x1f3d2c, { flatShading: true }), spots.length * 3);
    const d = new THREE.Object3D();
    spots.forEach(([x, z, s, k], i) => {
      d.position.set(x, 0, z); d.rotation.set(0, k * 6, 0); d.scale.setScalar(s * 1.3); d.updateMatrix(); trunks.setMatrixAt(i, d.matrix);
      for (let c = 0; c < 3; c++) { d.position.set(x, s * (2.6 + c * 1.9), z); d.scale.setScalar(s * (1.35 - c * 0.3)); d.updateMatrix(); cones.setMatrixAt(i * 3 + c, d.matrix); }
    });
    for (const m of [trunks, cones]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
    // árvore grande (carvalho) na borda da clareira
    const big = new THREE.Group(); big.position.copy(BIGTREE).sub(FOREST); g.add(big);
    const bark = std(0x4a3426);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 6, 9), bark); tr.position.y = 3; tr.castShadow = true; big.add(tr);
    for (let b = 0; b < 5; b++) { const a = b * 1.3; const br = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 3.4, 6), bark); br.position.set(Math.sin(a) * 1.2, 6.2, Math.cos(a) * 1.2); br.rotation.set(Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8); big.add(br); }
    const leaf = std(0x2a5232, { flatShading: true });
    for (let k = 0; k < 9; k++) { const a = r() * TAU, rr = r() * 2.2; const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r(), 1), leaf); l.position.set(Math.sin(a) * rr, 7.4 + r() * 1.6, Math.cos(a) * rr); l.castShadow = true; big.add(l); }
    // pedras e vaga-lumes ficam com a história
    for (let i = 0; i < 9; i++) { const a = r() * TAU, dd = 5 + r() * 2.5; const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + r() * 0.4, 0), std(0x6a6a70, { flatShading: true })); st.position.set(Math.sin(a) * dd, 0.15, Math.cos(a) * dd); st.castShadow = true; g.add(st); }
  }
}

/** pergaminho grande (rolo creme com tampas vermelhas) */
export function makeScroll() {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.85, 14), std(0xf0e2c0, { roughness: 0.7 })); roll.rotation.z = Math.PI / 2; roll.castShadow = true; g.add(roll);
  for (const sx of [1, -1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 14), std(0xb02020, { roughness: 0.5 })); cap.rotation.z = Math.PI / 2; cap.position.x = 0.45 * sx; g.add(cap); }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 14), std(0x2a2a40)); band.rotation.z = Math.PI / 2; g.add(band);
  return g;
}
