import * as THREE from 'three';
import { rng, TAU } from '../timeline/util.js';
import { Clock } from './clock.js';
import { makeBeam } from '../shaders/energy.js';
import { makeHouse, roofGeo } from './village.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

/** Templo subterrâneo: câmara circular, pilares com veios de energia, pedestal e poço de luz no teto. */
export class Temple {
  constructor() {
    const g = (this.group = new THREE.Group());
    const stone = std(0x2a3352, { roughness: 0.8 }), dark = std(0x161c30, { roughness: 0.9, side: THREE.DoubleSide });
    this.glow = new THREE.MeshBasicMaterial({ color: 0x3aa8ff, toneMapped: false });
    const floor = add(g, new THREE.CircleGeometry(12.5, 48), std(0x222a44, { roughness: 0.65, metalness: 0.2 }), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2;
    this.seal = new Clock({ color: 0x38a8ff, color2: 0xc8f4ff }); this.seal.group.rotation.x = -Math.PI / 2; this.seal.group.position.y = 0.03; this.seal.group.scale.setScalar(9.5); g.add(this.seal.group);
    add(g, new THREE.CylinderGeometry(12.5, 12.5, 14, 48, 1, true), dark, 0, 7, 0, false);
    const ceil = add(g, new THREE.RingGeometry(4.2, 12.6, 40), dark, 0, 13.5, 0, true); ceil.rotation.x = Math.PI / 2;
    add(g, new THREE.CylinderGeometry(4.2, 4.2, 30, 24, 1, true), dark, 0, 28.5, 0, false);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.31, x = Math.sin(a) * 10.4, z = Math.cos(a) * 10.4;
      add(g, new THREE.CylinderGeometry(0.75, 0.9, 13.5, 8), stone, x, 6.75, z); add(g, new THREE.BoxGeometry(2.3, 0.6, 2.3), stone, x, 0.3, z); add(g, new THREE.BoxGeometry(2.3, 0.6, 2.3), stone, x, 13.2, z);
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.14, 12, 0.14), this.glow); s.position.set(Math.sin(a) * 9.62, 6.6, Math.cos(a) * 9.62); g.add(s);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.07, 5, 16, Math.PI), this.glow); arch.position.set(Math.sin(a + 0.314) * 12.3, 3.2, Math.cos(a + 0.314) * 12.3); arch.rotation.y = a + 0.314; g.add(arch);
    }
    // pedestal em degraus
    add(g, new THREE.CylinderGeometry(2.6, 2.9, 0.3, 24), stone, 0, 0.15, 0); add(g, new THREE.CylinderGeometry(1.8, 2.0, 0.3, 24), stone, 0, 0.45, 0);
    add(g, new THREE.CylinderGeometry(0.42, 0.62, 1.0, 8), stone, 0, 1.1, 0); add(g, new THREE.CylinderGeometry(0.7, 0.5, 0.16, 8), stone, 0, 1.66, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.025, 6, 32), this.glow); ring.rotation.x = Math.PI / 2; ring.position.y = 1.76; g.add(ring);
    this.light = new THREE.PointLight(0x48b0ff, 20, 40, 1.7); this.light.position.set(0, 3.2, 0); g.add(this.light);
    this.light2 = new THREE.PointLight(0x2a70ff, 25, 30, 1.7); this.light2.position.set(0, 9, 0); g.add(this.light2);
    this.beam = makeBeam(0x9fd4ff, 5.5, 30); g.add(this.beam);
    this.pedestalTop = new THREE.Vector3(0, 1.75, 0);
  }
  update(t, energy = 1) {
    this.seal.set(-t * 0.04, 0.9, t); this.light.intensity = 20 * energy * (0.9 + 0.1 * Math.sin(t * 5)); this.beam.userData.set(0.16, t);
    this.glow.color.setHex(0x3aa8ff).multiplyScalar(0.6 + 0.6 * energy);
  }
}

