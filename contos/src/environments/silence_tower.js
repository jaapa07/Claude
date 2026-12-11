import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';
import { std, add, sbox } from './neon_city.js';

// Interior da Torre do Silêncio: um poço cilíndrico (raio 15, 46 m de altura) com anéis de nichos onde dormem
// Devorados acorrentados, uma passarela circular a 12 m e, no centro do chão, o pedestal do tigre sob um feixe vermelho.
// Fica num ponto isolado do mundo (STIN).
export const STIN = new THREE.Vector3(2000, 0, 0);
export const WALK = 12;                                         // altura da passarela
export const RINGS = [2.2, 6.6, 17.2, 22.2, 27.2, 32.2, 37.2];  // alturas dos nichos

export class SilenceTower {
  constructor() {
    const g = (this.group = new THREE.Group()); g.position.copy(STIN); const r = rng(707);
    const metal = std(0x0e0c12, { metalness: 0.6, roughness: 0.45, side: THREE.BackSide });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 46, 56, 1, true), metal); wall.position.y = 23; g.add(wall);
    const ceil = new THREE.Mesh(new THREE.CircleGeometry(15, 56).rotateX(Math.PI / 2), std(0x08070a)); ceil.position.y = 46; g.add(ceil);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(15, 56).rotateX(-Math.PI / 2), std(0x111016, { roughness: 0.25, metalness: 0.5 })); g.add(floor);
    this.red = std(0x000000, { emissive: 0xff2a1a, emissiveIntensity: 2.2 });
    for (let y = 4.4; y < 46; y += 5) { const b = new THREE.Mesh(new THREE.CylinderGeometry(14.95, 14.95, 0.12, 56, 1, true), this.red); b.material.side = THREE.BackSide; b.position.y = y; g.add(b); }
    for (const [a, b2] of [[2.6, 2.75], [6.0, 6.12], [9.6, 9.7]]) add(g, new THREE.RingGeometry(a, b2, 64).rotateX(-Math.PI / 2), this.red, 0, 0.02, 0, false);
    // pedestal e feixe
    add(g, new THREE.CylinderGeometry(2.4, 2.8, 0.6, 32), std(0x1a1820, { metalness: 0.5, roughness: 0.4 }), 0, 0.3, 0);
    this.beamMat = new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 46, 32, 1, true), this.beamMat); beam.position.y = 23; g.add(beam);
    this.beamL = new THREE.PointLight(0xff3a1a, 30, 22, 1.4); this.beamL.position.set(0, 5, 0); g.add(this.beamL);
    // passarela
    const deck = std(0x1c1a22, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
    add(g, new THREE.RingGeometry(10.6, 15, 64).rotateX(-Math.PI / 2), deck, 0, WALK, 0);
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 10.6, 0.35, 64, 1, true), deck); edge.position.y = WALK - 0.17; g.add(edge);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(10.66, 0.035, 6, 96).rotateX(Math.PI / 2), std(0x3a3640, { metalness: 0.8, roughness: 0.3 })); rail.position.y = WALK + 1.0; g.add(rail);
    const railR = new THREE.Mesh(new THREE.TorusGeometry(10.64, 0.02, 4, 96).rotateX(Math.PI / 2), this.red); railR.position.y = WALK + 0.05; g.add(railR);
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; sbox(g, rail.material, 0.05, 1.0, 0.05, Math.sin(a) * 10.66, WALK + 0.5, Math.cos(a) * 10.66, false); }
    // portas (passarela em θ = π, chão em θ = 0)
    for (const [x, y] of [[-14.85, WALK], [14.85, 0]]) { sbox(g, std(0x000000), 0.1, 2.6, 1.6, x, y + 1.3, 0, false); sbox(g, this.red, 0.12, 0.08, 1.7, x, y + 2.64, 0, false); }
    // nichos: Devorados acorrentados (instanciados)
    const slots = []; for (const y of RINGS) for (let k = 0; k < 14; k++) slots.push([y, (k + (y % 2 ? 0.5 : 0)) / 14 * TAU + 0.11]);
    const N = slots.length; this.N = N;
    const hide = std(0x15121a, { roughness: 0.8 }), dummy = new THREE.Object3D();
    const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.34, 0.75, 4, 8), hide, N), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.25, 10, 8), std(0x1e1a22, { roughness: 0.6 }), N);
    const arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.09, 0.62, 3, 6), hide, N * 2), chain = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5).translate(0, 0.5, 0), std(0x000000, { emissive: 0xffb050, emissiveIntensity: 0.9 }), N * 2);
    this.eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.3, 0.12), toneMapped: false }); this.eyeBase = [];
    const eyes = (this.eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 6, 4), this.eyeMat, N * 2));
    const ledge = std(0x16141a, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
    for (const y of RINGS) add(g, new THREE.RingGeometry(13.7, 15, 56).rotateX(-Math.PI / 2), ledge, 0, y - 1.15, 0, false);
    const P = new THREE.Vector3(), Q = new THREE.Vector3();
    slots.forEach(([y, a], i) => {
      const rr = 14.1, s = 1.45 + r() * 0.35, cx = Math.sin(a) * rr, cz = Math.cos(a) * rr, ry = a + Math.PI, lean = 0.25 + r() * 0.25;
      const place = (m, idx, lx, ly, lz, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => { dummy.position.set(lx, ly, lz).multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(P.set(cx, y - 1.15, cz)); dummy.rotation.set(rx, ry, rz, 'YXZ'); dummy.scale.set(sx * s, sy * s, sz * s); dummy.updateMatrix(); m.setMatrixAt(idx, dummy.matrix); return dummy.position.clone(); };
      place(body, i, 0, 0.95, 0, 1, 1, 0.85, lean);
      const hz = 0.88 * Math.sin(lean) + 0.08, hy = 0.95 + 0.88 * Math.cos(lean); place(head, i, 0, hy, hz, 1, 0.95, 1, 0.2);
      for (const sd of [-1, 1]) {
        const j = i * 2 + (sd > 0 ? 1 : 0);
        const wrist = place(arm, j, 0.46 * sd, 1.3, -0.05, 1, 1, 1, 0, sd * 2.3);                                            // braços abertos, presos à parede
        const tip = new THREE.Vector3(0.95 * sd, 1.75, -0.25).multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(P.set(cx, y - 1.15, cz));
        const wall = Q.set(Math.sin(a + sd * 0.07) * 14.95, tip.y + 0.3, Math.cos(a + sd * 0.07) * 14.95);
        dummy.position.copy(tip); const d = wall.clone().sub(tip); dummy.scale.set(1, d.length(), 1); dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); dummy.updateMatrix(); chain.setMatrixAt(j, dummy.matrix); dummy.quaternion.identity();
        dummy.position.set(0.11 * sd, hy + 0.02, hz + 0.27).multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(P.set(cx, y - 1.15, cz)); dummy.rotation.set(0, ry, 0); dummy.scale.set(2.4 * s, 1.2 * s, 0.6 * s); dummy.updateMatrix(); eyes.setMatrixAt(j, dummy.matrix); this.eyeBase[j] = dummy.matrix.clone();
      }
    });
    for (const m of [body, head, arm, chain, eyes]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
    this.order = [...Array(N)].map((_, i) => i).sort(() => r() - 0.5).map((v, k) => v); this.rank = new Array(N); this.order.forEach((v, k) => (this.rank[v] = k));
    this.blink = [...Array(N)].map(() => r() * 10);
    this.slots = slots; this._c = new THREE.Color();
    this.lights = [0, 1, 2].map((k) => { const l = new THREE.PointLight(0xff3020, 6, 30, 1.6); l.position.set(Math.sin(k * 2.1) * 9, 26 + k * 6, Math.cos(k * 2.1) * 9); g.add(l); return l; });
  }
  /** eyes 0..1 (fração de olhos abertos, em ordem aleatória), beam 0..1, alarm 0..1 */
  update(t, { eyes = 0.15, beam = 1, alarm = 0 } = {}) {
    const m = this._m || (this._m = new THREE.Matrix4()), sc = this._s || (this._s = new THREE.Matrix4());
    for (let i = 0; i < this.N; i++) {
      const open = Math.min(1, Math.max(0, eyes * this.N - this.rank[i])), bl = Math.sin(t * 0.7 + this.blink[i]) > 0.97 ? 0.15 : 1, k = Math.max(0.0001, open * bl);
      for (const j of [i * 2, i * 2 + 1]) { m.copy(this.eyeBase[j]).multiply(sc.makeScale(1, k, 1)); this.eyes.setMatrixAt(j, m); }
    }
    this.eyes.instanceMatrix.needsUpdate = true;
    this.beamMat.opacity = 0.1 * beam * (0.85 + 0.15 * Math.sin(t * 3)); this.beamL.intensity = 12 * beam;
    this.red.emissiveIntensity = 2.2 + alarm * 2 * (0.5 + 0.5 * Math.sin(t * 8));
  }
}
