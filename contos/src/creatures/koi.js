import * as THREE from 'three';

// KOI — carpa luminosa que nada no ar dentro da gota: corpo em losango arredondado, nadadeiras de véu, manchas laranja.
// A ondulação do nado é calculada no vertex shader a partir do tempo.
function koiTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff6ee'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff6a2a';
  for (const [x, y, r] of [[60, 50, 26], [110, 70, 30], [170, 44, 22], [200, 80, 18], [30, 80, 14]]) { g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0.3, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class Koi {
  constructor() {
    const g = (this.group = new THREE.Group()); this.u = { uTime: { value: 0 }, uSwim: { value: 1 } };
    const bend = (mat) => { mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uSwim;').replace('#include <begin_vertex>', '#include <begin_vertex>\n float bz = clamp(-transformed.z / 1.4, 0.0, 1.0); transformed.x += sin(uTime * 5.0 - transformed.z * 2.2) * 0.22 * bz * bz * uSwim;'); }; return mat; };
    const body = new THREE.SphereGeometry(0.4, 24, 14); body.scale(0.75, 0.85, 2.0);
    const skin = bend(new THREE.MeshStandardMaterial({ map: koiTex(), roughness: 0.35, emissive: 0xffa060, emissiveIntensity: 0.35 }));
    g.add(new THREE.Mesh(body, skin));
    const fin = bend(new THREE.MeshStandardMaterial({ color: 0xffd8b0, emissive: 0xffb070, emissiveIntensity: 0.6, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.bezierCurveTo(0.5, -0.3, 0.6, -0.9, 0.2, -1.2); tail.lineTo(0, -0.7); tail.lineTo(-0.2, -1.2); tail.bezierCurveTo(-0.6, -0.9, -0.5, -0.3, 0, 0);
    const tg = new THREE.ShapeGeometry(tail, 10); tg.rotateX(-Math.PI / 2); tg.rotateZ(Math.PI / 2); tg.translate(0, 0, -0.72); g.add(new THREE.Mesh(tg, fin));
    for (const sx of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12, 0, Math.PI), fin); f.position.set(sx * 0.25, -0.12, 0.3); f.rotation.set(0.4, sx * 1.2, sx * 0.8); g.add(f); }
    const dorsal = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12, 0, Math.PI), fin); dorsal.rotation.y = Math.PI / 2; dorsal.position.set(0, 0.28, -0.1); g.add(dorsal);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x101010 }); for (const sx of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), eyeM); e.position.set(sx * 0.2, 0.06, 0.62); g.add(e); }
    this.light = new THREE.PointLight(0xffb870, 1.2, 6, 2); g.add(this.light);
    this.v = new THREE.Vector3();
  }
  /** path(t, out) → posição; olha para a frente da trajetória */
  update(t, path, scale = 1, swim = 1) { this.u.uTime.value = t; this.u.uSwim.value = swim; path(t, this.group.position); path(t + 0.1, this.v); if (this.v.distanceToSquared(this.group.position) > 1e-8) this.group.lookAt(this.v); this.group.scale.setScalar(scale); this.light.intensity = 1.2 * scale; this.group.visible = true; }
}
