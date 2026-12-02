import * as THREE from 'three';
import type { GLTF } from 'three-stdlib';
import { injectRim, rimEnabled, rimWeight } from './rimLight';

/**
 * Versões leves (LOD) dos rivais distantes, geradas por `scripts/build-lods.ts` em `karts/lod/<id>.glb` e
 * `characters/lod/<id>.glb`: poucas primitivas (as texturas viraram cor de vértice) e ~30% dos triângulos.
 *
 * Os materiais `lod`/`lod_ds` juntam vários materiais originais: a rugosidade e o metal de cada um seguem por
 * vértice no atributo `_rm` (x = rugosidade, y = metal, z = peso da luz de recorte), multiplicados pelos fatores
 * do material (1 e 1). Nos arquivos LOD o atributo tem 2 componentes (z = 0: sem recorte ao longe).
 */
const patched = new WeakSet<THREE.Material>();
export const LOD_MATERIAL = /^lod(_ds)?$/;

export function patchLodMaterial(mat: THREE.Material): void {
  if (patched.has(mat) || !LOD_MATERIAL.test(mat.name) || !(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
  patched.add(mat);
  const rim = rimEnabled();
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 _rm;\nvarying vec3 vLodRm;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLodRm = _rm;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLodRm;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * vLodRm.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * vLodRm.y;');
    if (rim) injectRim(shader, 'vLodRm.z');
  };
  mat.customProgramCacheKey = () => (rim ? 'lod-rm-rim' : 'lod-rm');
  mat.needsUpdate = true;
}

/** Materiais das malhas juntadas de perto (um por lado de face e estado da luz de recorte). */
const mergedMaterials = new Map<string, THREE.MeshStandardMaterial>();
function mergedMaterial(side: THREE.Side): THREE.MeshStandardMaterial {
  const key = `${side}/${rimEnabled()}`;
  let m = mergedMaterials.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ name: side === THREE.DoubleSide ? 'lod_ds' : 'lod', vertexColors: true, roughness: 1, metalness: 1, side });
    patchLodMaterial(m);
    mergedMaterials.set(key, m);
  }
  return m;
}

/** Material que pode entrar na junção sem mudar a aparência: padrão, opaco, sem texturas nem brilho próprio. */
function mergeable(mesh: THREE.Mesh): boolean {
  const mat = mesh.material as THREE.MeshStandardMaterial;
  if (Array.isArray(mesh.material) || !mat.isMeshStandardMaterial || (mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) return false;
  if (mat.transparent || mat.alphaTest > 0 || mat.map || mat.emissiveMap || mat.normalMap || mat.roughnessMap || mat.metalnessMap || mat.aoMap || mat.alphaMap || mat.lightMap) return false;
  if (mat.emissive.r + mat.emissive.g + mat.emissive.b > 0 || mat.flatShading || mat.wireframe || mat.envMapIntensity !== 1 || mat.side === THREE.BackSide) return false;
  if (mat.name.startsWith('face_') || mesh.name === 'face' || mesh.parent?.name === 'face') return false;
  if (mesh.morphTargetInfluences?.length) return false;
  const g = mesh.geometry;
  return !!g.index && !!g.getAttribute('position') && !!g.getAttribute('normal');
}

/**
 * Junta, sem mudar a aparência, as primitivas irmãs (mesma malha do glTF) de materiais simples numa só: a cor do
 * material vai para a cor de vértice e a rugosidade/metal/recorte para `_rm`. Texturizadas, emissivas e
 * transparentes ficam como estão. Malhas com esqueleto continuam ligadas ao mesmo esqueleto.
 * Devolve as malhas novas e as substituídas (que saem da cena).
 */
export function mergeSiblings(root: THREE.Object3D): { added: THREE.Mesh[]; removed: THREE.Mesh[] } {
  const byParent = new Map<THREE.Object3D, THREE.Mesh[]>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.parent || !mergeable(m)) return;
    // só irmãs com a mesma transformação local (as primitivas de uma malha do glTF ficam na identidade)
    if (!m.position.equals(new THREE.Vector3()) || m.quaternion.w !== 1 || !m.scale.equals(new THREE.Vector3(1, 1, 1))) return;
    let list = byParent.get(m.parent);
    if (!list) { list = []; byParent.set(m.parent, list); }
    list.push(m);
  });
  const added: THREE.Mesh[] = [], removed: THREE.Mesh[] = [];
  for (const [parent, meshes] of byParent) {
    for (const side of [THREE.FrontSide, THREE.DoubleSide] as THREE.Side[]) {
      const group = meshes.filter((m) => (m.material as THREE.Material).side === side);
      const skinned = group.filter((m) => (m as THREE.SkinnedMesh).isSkinnedMesh) as THREE.SkinnedMesh[];
      // esqueletos diferentes ou mistura com malhas comuns: não junta
      if (group.length < 2 || (skinned.length && (skinned.length !== group.length || skinned.some((m) => m.skeleton !== skinned[0]!.skeleton || !m.bindMatrix.equals(skinned[0]!.bindMatrix))))) continue;
      let verts = 0, idx = 0;
      for (const m of group) { verts += m.geometry.getAttribute('position').count; idx += m.geometry.index!.count; }
      const pos = new Float32Array(verts * 3), nrm = new Float32Array(verts * 3), col = new Float32Array(verts * 3), rm = new Float32Array(verts * 3);
      const si = skinned.length ? new Uint16Array(verts * 4) : null, sw = skinned.length ? new Float32Array(verts * 4) : null;
      const index = verts > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
      let vo = 0, io = 0;
      for (const m of group) {
        const g = m.geometry, mat = m.material as THREE.MeshStandardMaterial;
        const p = g.getAttribute('position'), n = g.getAttribute('normal'), c = mat.vertexColors ? g.getAttribute('color') : undefined;
        const a = g.getAttribute('skinIndex'), w = g.getAttribute('skinWeight');
        const rw = rimWeight(mat.name);
        for (let i = 0; i < p.count; i++) {
          const k = vo + i;
          pos[k * 3] = p.getX(i); pos[k * 3 + 1] = p.getY(i); pos[k * 3 + 2] = p.getZ(i);
          nrm[k * 3] = n.getX(i); nrm[k * 3 + 1] = n.getY(i); nrm[k * 3 + 2] = n.getZ(i);
          col[k * 3] = (c ? c.getX(i) : 1) * mat.color.r; col[k * 3 + 1] = (c ? c.getY(i) : 1) * mat.color.g; col[k * 3 + 2] = (c ? c.getZ(i) : 1) * mat.color.b;
          rm[k * 3] = mat.roughness; rm[k * 3 + 1] = mat.metalness; rm[k * 3 + 2] = rw;
          if (si && sw && a && w) for (let j = 0; j < 4; j++) { si[k * 4 + j] = a.getComponent(i, j); sw[k * 4 + j] = w.getComponent(i, j); }
        }
        const gi = g.index!;
        for (let i = 0; i < gi.count; i++) index[io + i] = gi.getX(i) + vo;
        vo += p.count; io += gi.count;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('_rm', new THREE.BufferAttribute(rm, 3));
      if (si && sw) { geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
      geo.setIndex(new THREE.BufferAttribute(index, 1));
      geo.computeBoundingSphere();
      const mat = mergedMaterial(side);
      let mesh: THREE.Mesh;
      if (skinned.length) {
        const sm = new THREE.SkinnedMesh(geo, mat);
        sm.bind(skinned[0]!.skeleton, skinned[0]!.bindMatrix);
        sm.bindMode = skinned[0]!.bindMode;
        mesh = sm;
      } else mesh = new THREE.Mesh(geo, mat);
      mesh.name = `${parent.name}_merged`;
      mesh.castShadow = group.some((m) => m.castShadow);
      mesh.receiveShadow = group.some((m) => m.receiveShadow);
      mesh.renderOrder = group[0]!.renderOrder;
      parent.add(mesh);
      for (const m of group) { m.removeFromParent(); removed.push(m); }
      added.push(mesh);
    }
  }
  return { added, removed };
}

/**
 * Esfera de recorte (frustum) de uma malha com esqueleto, na pose atual e com folga para as poses dos clipes
 * (braços erguidos, batida, acessórios balançando). Sem ela o three desenha a malha mesmo fora da tela.
 * A árvore precisa estar com as matrizes do mundo atualizadas.
 */
export function fitSkinnedBounds(mesh: THREE.SkinnedMesh): void {
  mesh.computeBoundingSphere();
  const s = mesh.boundingSphere!;
  s.radius = s.radius * 1.3 + 0.5;
}

export interface LodParts {
  /** Peças do LOD (começam ocultas). */
  lod: THREE.Object3D[];
  /** Peças do modelo completo que o LOD substitui. */
  full: THREE.Object3D[];
}

/**
 * Monta o LOD de um kart (e do piloto, se houver) ao lado do modelo completo:
 * - carroceria + volante (`lod_body`) dentro de `kartScene` (mesmo espaço da cena do kart);
 * - a malha de cada roda dentro do nó da roda original (gira e esterça junto);
 * - o corpo do piloto ligado ao MESMO esqueleto do piloto completo (a animação é uma só; o rosto completo,
 *   com as expressões, continua visível).
 */
export function attachLod(
  kartScene: THREE.Object3D, wheels: readonly THREE.Object3D[], lodKart: GLTF,
  charScene: THREE.Object3D | null, lodChar: GLTF | null,
): LodParts {
  const parts: LodParts = { lod: [], full: [] };
  const add = (parent: THREE.Object3D, o: THREE.Object3D): void => {
    o.visible = false;
    parent.add(o);
    parts.lod.push(o);
  };

  // carroceria: tudo o que tem malha na cena do kart, fora o assento (onde fica o piloto)
  const seat = kartScene.getObjectByName('seat');
  for (const c of kartScene.children) {
    if (c === seat || (seat && c.getObjectById(seat.id))) continue;
    let mesh = false;
    c.traverse((o) => { mesh ||= (o as THREE.Mesh).isMesh === true; });
    if (mesh) parts.full.push(c);
  }
  const body = lodKart.scene.getObjectByName('lod_body');
  if (body) add(kartScene, body.clone());
  for (const w of wheels) {
    const src = lodKart.scene.getObjectByName(w.name);
    if (!src) continue;
    parts.full.push(...w.children);
    for (const c of src.children) add(w, c.clone());
  }

  if (charScene && lodChar) {
    charScene.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      const mat = m.material as THREE.Material;
      const face = o.name === 'face' || o.parent?.name === 'face' || mat.name.startsWith('face_');
      if (!face) parts.full.push(m);
    });
    const bones = new Map<string, THREE.Bone>();
    charScene.traverse((o) => { if ((o as THREE.Bone).isBone) bones.set(o.name, o as THREE.Bone); });
    lodChar.scene.updateMatrixWorld(true);
    const inv = new THREE.Matrix4();
    lodChar.scene.traverse((o) => {
      const src = o as THREE.SkinnedMesh;
      if (!src.isSkinnedMesh) return;
      const list = src.skeleton.bones.map((b) => bones.get(b.name));
      if (list.some((b) => !b)) return;
      const mesh = new THREE.SkinnedMesh(src.geometry, src.material);
      mesh.name = src.name;
      // mesma posição relativa à raiz da cena que no arquivo do LOD
      inv.copy(lodChar.scene.matrixWorld).invert().multiply(src.matrixWorld);
      inv.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.bind(new THREE.Skeleton(list as THREE.Bone[], src.skeleton.boneInverses), src.bindMatrix);
      add(charScene, mesh);
    });
  }

  for (const p of parts.lod) {
    p.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) patchLodMaterial(mat);
    });
  }
  return parts;
}
