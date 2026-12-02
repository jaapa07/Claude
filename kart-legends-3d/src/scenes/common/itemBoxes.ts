import * as THREE from 'three';
import type { GLTF } from 'three-stdlib';
import type { ItemBox } from '@/game/items/itemSystem';

/** Raio (m) que cobre uma caixa girando, flutuando e no "pop" de entrada. */
const BOX_RADIUS = 1.6;

/**
 * Caixas de item instanciadas: uma chamada de desenho por primitiva do modelo para TODAS as caixas (eram
 * ~5 por caixa). Mesma geometria, materiais e animação de antes (giro, flutuação e "pop" ao reaparecer).
 * Só entram no quadro as caixas ativas dentro da visão de alguma câmera, da mais distante para a mais
 * próxima (o cristal é transparente).
 */
export class ItemBoxes {
  readonly root = new THREE.Group();
  private readonly parts: { mesh: THREE.InstancedMesh; local: THREE.Matrix4 }[] = [];
  /** Tempo desde que cada caixa reapareceu (para o "pop" de entrada). */
  private readonly pop: Float32Array;
  private readonly shown: Uint8Array;
  private readonly visible: { i: number; d: number }[] = [];
  private readonly frustums = [new THREE.Frustum(), new THREE.Frustum()];
  private readonly projView = new THREE.Matrix4();
  private readonly sphere = new THREE.Sphere();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly tmp = new THREE.Matrix4();

  constructor(model: GLTF, private readonly boxes: readonly ItemBox[]) {
    const n = Math.max(1, boxes.length);
    this.pop = new Float32Array(n).fill(9);
    this.shown = new Uint8Array(n).fill(1);
    const scene = model.scene;
    scene.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(scene.matrixWorld).invert();
    scene.traverse((o) => {
      const src = o as THREE.Mesh;
      if (!src.isMesh) return;
      const mesh = new THREE.InstancedMesh(src.geometry, src.material, n);
      mesh.name = `item-box/${src.name}`;
      mesh.count = 0;
      // o recorte é feito aqui, por caixa (a esfera do InstancedMesh cobriria todas)
      mesh.frustumCulled = false;
      mesh.renderOrder = src.renderOrder;
      this.parts.push({ mesh, local: new THREE.Matrix4().multiplyMatrices(inv, src.matrixWorld) });
      this.root.add(mesh);
    });
  }

  /** `cameras`: as câmeras que desenham a cena neste quadro (uma, ou duas na tela dividida). */
  update(dt: number, time: number, cameras: readonly THREE.Camera[]): void {
    const vis = this.visible;
    vis.length = 0;
    const nc = Math.min(cameras.length, this.frustums.length);
    for (let c = 0; c < nc; c++) {
      const cam = cameras[c]!;
      cam.updateMatrixWorld();
      this.frustums[c]!.setFromProjectionMatrix(this.projView.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    }
    this.boxes.forEach((b, i) => {
      if (b.active && !this.shown[i]) this.pop[i] = 0;
      this.shown[i] = b.active ? 1 : 0;
      if (!b.active) return;
      this.pop[i]! += dt;
      this.sphere.center.set(b.x, b.y, b.z);
      this.sphere.radius = BOX_RADIUS;
      let d = Infinity, seen = false;
      for (let c = 0; c < nc; c++) {
        if (this.frustums[c]!.intersectsSphere(this.sphere)) { seen = true; d = Math.min(d, cameras[c]!.position.distanceToSquared(this.sphere.center)); }
      }
      if (seen) vis.push({ i, d });
    });
    vis.sort((a, b) => b.d - a.d);
    for (let k = 0; k < vis.length; k++) {
      const i = vis[k]!.i, b = this.boxes[i]!, t = this.pop[i]!;
      this.p.set(b.x, b.y + Math.sin(time * 2.4 + i) * 0.18, b.z);
      this.q.setFromAxisAngle(this.up, time * 1.6 + i);
      // reaparece crescendo com um leve passo do ponto (mola criticamente sub-amortecida, analítica)
      this.s.setScalar(t > 1.2 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(9 * t));
      this.m.compose(this.p, this.q, this.s);
      for (const part of this.parts) part.mesh.setMatrixAt(k, this.tmp.multiplyMatrices(this.m, part.local));
    }
    for (const part of this.parts) {
      part.mesh.count = vis.length;
      part.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const part of this.parts) part.mesh.dispose();
    this.root.removeFromParent();
  }
}
