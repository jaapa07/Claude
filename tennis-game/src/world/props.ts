import * as THREE from 'three';
import { Assets } from '../core/assets';

// Court-side furniture modelled from primitives (art board: player bench with canopy, serve-speed board, ball cart).

const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

/** Players' bench: three padded seats, curved canopy with a tinted roof, tournament panel, towel, bottle, cooler and kit. */
export function playerBench(accent: string, bannerTex: string, seatColor = '#1f3a8a'): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: '#1c2333', metalness: 0.7, roughness: 0.35 });
  const seat = new THREE.MeshStandardMaterial({ color: seatColor, roughness: 0.55 });
  const W = 2.7, D = 0.8;
  // platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.06, D + 0.5), new THREE.MeshStandardMaterial({ color: '#2a2f3a', roughness: 0.8 }));
  base.position.set(0, 0.03, -0.1);
  g.add(base);
  // seats (cushion + backrest) on a rail
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.86;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.55), seat);
    cushion.position.set(x, 0.5, 0.05);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.55, 0.1), seat);
    back.position.set(x, 0.82, -0.2);
    back.rotation.x = -0.12;
    g.add(cushion, back);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, 0.5), frame);
  rail.position.set(0, 0.4, 0.02);
  g.add(rail);
  for (const x of [-1.15, 1.15]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.45), frame); leg.position.set(x, 0.2, 0.02); g.add(leg); }
  // tournament panel behind the seats
  const t = Assets.t(bannerTex);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.62, 0.05), [frame, frame, frame, frame, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), frame]);
  panel.position.set(0, 1.42, -0.42);
  g.add(panel);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.25 }));
  stripe.position.set(0, 1.08, -0.42);
  g.add(stripe);
  // curved canopy: arches + translucent roof
  const archCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, -0.5), new THREE.Vector3(0, 2.75, -0.55), new THREE.Vector3(0, 2.1, 0.75));
  const archGeo = new THREE.TubeGeometry(archCurve, 16, 0.045, 6, false);
  for (const x of [-1.45, -0.48, 0.48, 1.45]) { const a = new THREE.Mesh(archGeo, frame); a.position.x = x; g.add(a); }
  const roofPts = archCurve.getPoints(14).filter((p) => p.y > 1.7);
  const roofShape = new THREE.BufferGeometry();
  const pos: number[] = [], idx: number[] = [];
  roofPts.forEach((p) => { pos.push(-1.5, p.y + 0.04, p.z, 1.5, p.y + 0.04, p.z); });
  for (let i = 0; i < roofPts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  roofShape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  roofShape.setIndex(idx);
  roofShape.computeVertexNormals();
  const roof = new THREE.Mesh(roofShape, new THREE.MeshPhysicalMaterial({ color: '#7fb6ff', transparent: true, opacity: 0.35, roughness: 0.15, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  roof.castShadow = false;
  g.add(roof);
  // kit: towel, bottle, cooler, racket bag, racket, balls
  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.5), new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.95 }));
  towel.position.set(0.86, 0.58, 0.05);
  towel.rotation.y = 0.15;
  const drape = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.03), towel.material);
  drape.position.set(0.86, 0.95, -0.15);
  drape.rotation.x = -0.12;
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 12), new THREE.MeshPhysicalMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.7, roughness: 0.1 }));
  bottle.position.set(-0.05, 0.68, 0.12);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8), new THREE.MeshStandardMaterial({ color: '#2a6cf0' }));
  cap.position.set(-0.05, 0.82, 0.12);
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.38), new THREE.MeshStandardMaterial({ color: '#2b55c8', roughness: 0.45 }));
  cooler.position.set(1.62, 0.27, 0.1);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.4), new THREE.MeshStandardMaterial({ color: '#f2f2f2', roughness: 0.4 }));
  lid.position.set(1.62, 0.51, 0.1);
  const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.62, 4, 10), new THREE.MeshStandardMaterial({ color: '#8b1424', roughness: 0.6 }));
  bag.rotation.z = Math.PI / 2;
  bag.position.set(-1.0, 0.22, 0.5);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.033, 12, 8), new THREE.MeshStandardMaterial({ color: '#d9f03a', roughness: 0.8 }), 3);
  [[-0.45, 0.09, 0.62], [-0.38, 0.09, 0.66], [-0.41, 0.15, 0.64]].forEach(([x, y, z], i) => { balls.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, y, z)); });
  g.add(towel, drape, bottle, cap, cooler, lid, bag, balls);
  const racket = Assets.gltf.get('models/props/racket.glb');
  if (racket) {
    const r = racket.scene.clone(true);
    const s = new THREE.Box3().setFromObject(r).getSize(new THREE.Vector3());
    r.scale.setScalar(0.68 / Math.max(s.x, s.y, s.z));
    r.position.set(-0.7, 0.36, 0.45);
    r.rotation.set(-1.25, 0.3, 0.2);
    g.add(r);
  }
  shadowAll(g);
  roof.castShadow = false;
  return g;
}

/** Wheeled serve-speed board with an LED read-out that shows the last serve. */
export class SpeedBoard {
  group = new THREE.Group();
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  constructor(accent: string) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    this.ctx = c.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.accent = accent;
    const frame = new THREE.MeshStandardMaterial({ color: '#15181f', metalness: 0.5, roughness: 0.45 });
    const screen = new THREE.MeshStandardMaterial({ map: this.tex, emissive: '#ffffff', emissiveMap: this.tex, emissiveIntensity: 0.9, roughness: 0.4 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.28), [frame, frame, frame, frame, screen, frame]);
    box.position.y = 1.0;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.5), frame);
    foot.position.y = 0.36;
    const legGeo = new THREE.BoxGeometry(0.08, 0.32, 0.08);
    this.group.add(box, foot);
    for (const x of [-0.9, 0.9]) { const l = new THREE.Mesh(legGeo, frame); l.position.set(x, 0.52, 0); this.group.add(l); }
    const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14).rotateZ(Math.PI / 2);
    const rubber = new THREE.MeshStandardMaterial({ color: '#0b0b0d', roughness: 0.9 });
    for (const x of [-1.05, 1.05]) for (const z of [-0.18, 0.18]) { const w = new THREE.Mesh(wheelGeo, rubber); w.position.set(x, 0.11, z); this.group.add(w); }
    shadowAll(this.group);
    this.set(null);
  }
  private accent: string;
  /** Show a speed in km/h (null = dashes). */
  set(kmh: number | null) {
    const g = this.ctx, W = 512, H = 256;
    g.fillStyle = '#07080c'; g.fillRect(0, 0, W, H);
    g.fillStyle = this.accent; g.fillRect(0, H - 14, W, 14);
    g.font = 'italic 700 44px "Anton", "Arial Black", sans-serif';
    g.fillStyle = '#f4f6fb'; g.textBaseline = 'middle';
    g.fillText('SERVE SPEED', 110, 46);
    g.beginPath(); g.arc(62, 46, 24, 0, Math.PI * 2); g.strokeStyle = this.accent; g.lineWidth = 7; g.stroke();
    // LED digits: dim "88" segments behind the lit value
    g.font = '700 128px "Courier New", monospace';
    g.textAlign = 'right';
    g.fillStyle = 'rgba(255,190,40,0.08)'; g.fillText('888', 372, 160);
    g.shadowColor = 'rgba(255,200,40,0.9)'; g.shadowBlur = 18;
    g.fillStyle = '#ffd23a'; g.fillText(kmh === null ? '---' : String(Math.round(kmh)), 372, 160);
    g.shadowBlur = 0; g.textAlign = 'left';
    g.font = '700 40px "Barlow Condensed", Arial, sans-serif';
    g.fillStyle = '#f4f6fb'; g.fillText('km/h', 390, 186);
    this.tex.needsUpdate = true;
  }
  dispose() { this.tex.dispose(); }
}

/** Wire ball cart full of balls, on castors. */
export function ballCart(accent: string): THREE.Group {
  const g = new THREE.Group();
  const wire = new THREE.MeshStandardMaterial({ color: '#cfd5dd', metalness: 0.8, roughness: 0.3 });
  const W = 0.62, D = 0.46, H = 0.42, Y = 0.42;
  const bar = (len: number, axis: 'x' | 'y' | 'z', x: number, y: number, z: number) => {
    const geo = new THREE.CylinderGeometry(0.008, 0.008, len, 5);
    if (axis === 'x') geo.rotateZ(Math.PI / 2); else if (axis === 'z') geo.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(geo, wire); m.position.set(x, y, z); g.add(m);
  };
  for (const y of [Y, Y + H / 2, Y + H]) { for (const z of [-D / 2, D / 2]) bar(W, 'x', 0, y, z); for (const x of [-W / 2, W / 2]) bar(D, 'z', x, y, 0); }
  for (let i = -3; i <= 3; i++) { bar(H, 'y', (i / 3) * W / 2, Y + H / 2, -D / 2); bar(H, 'y', (i / 3) * W / 2, Y + H / 2, D / 2); }
  for (let i = -2; i <= 2; i++) { bar(H, 'y', -W / 2, Y + H / 2, (i / 2) * D / 2); bar(H, 'y', W / 2, Y + H / 2, (i / 2) * D / 2); }
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) bar(Y, 'y', x, Y / 2, z);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.16, 0.01), new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5 }));
  sign.position.set(0, Y + H * 0.45, D / 2 + 0.01);
  g.add(sign);
  // balls heaped above the rim
  const n = 70;
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.034, 10, 8), new THREE.MeshStandardMaterial({ color: '#d9f03a', roughness: 0.85 }), n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - 0.5) * (W - 0.08), z = (Math.random() - 0.5) * (D - 0.08);
    const dome = 0.09 * (1 - (x * x) / (W * W / 4)) * (1 - (z * z) / (D * D / 4));
    m4.makeTranslation(x, Y + H - 0.04 + Math.random() * (0.03 + dome), z);
    balls.setMatrixAt(i, m4);
  }
  g.add(balls);
  const wheelGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10).rotateZ(Math.PI / 2);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) { const w = new THREE.Mesh(wheelGeo, new THREE.MeshStandardMaterial({ color: '#111' })); w.position.set(x, 0.045, z); g.add(w); }
  shadowAll(g);
  return g;
}
