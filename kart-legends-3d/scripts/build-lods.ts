/**
 * Versões leves (LOD) dos karts e pilotos para os rivais distantes na qualidade Baixa e na tela dividida.
 * Uso: npx tsx scripts/build-lods.ts [id ...]   (rode depois de build-karts.ts / build-characters.ts)
 *
 * Lê os GLBs prontos de public/assets/karts e public/assets/characters e grava em `karts/lod/` e
 * `characters/lod/`:
 * - as texturas viram cor de vértice (média da textura × cor do vértice) e as primitivas opacas se juntam num
 *   só material `lod`; rugosidade e metal de cada material original seguem por vértice no atributo `_RM`
 *   (o jogo lê com `src/game/vehicles/racerLod.ts`). Ficam à parte só o que precisa: `paint` (a corrida
 *   repinta karts repetidos), `lod_ds` (dupla face), materiais emissivos e transparentes;
 * - kart: carroceria + volante numa malha só (`lod_body`, no espaço da cena do kart) e uma malha por roda
 *   (filha de `wheel_fl|fr|rl|rr`, no espaço do nó da roda, que gira e esterça como a original);
 * - piloto: o corpo inteiro numa malha com o mesmo skin (ossos com os mesmos nomes), sem o rosto (o jogo usa
 *   o rosto do modelo completo, com as expressões) e sem animações (o esqueleto animado é o do modelo completo);
 * - tudo simplificado com o meshoptimizer para ~30% dos triângulos.
 * Determinístico: mesma entrada, mesma saída.
 */
import { Document, Logger, type Accessor, type Material, type Node, type Primitive } from '@gltf-transform/core';
import { KHRMaterialsEmissiveStrength, type EmissiveStrength } from '@gltf-transform/extensions';
import { dedup, meshopt, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { createIO } from './lib/glb';
import { ASSETS_DIR } from './lib/textures';

/** Fração de triângulos buscada e erro máximo (relativo ao tamanho da malha) por parte. */
interface Budget { ratio: number; error: number }
const KART_BODY: Budget = { ratio: 0.3, error: 0.02 };
/** As rodas de longe têm ~10 px: o pneu vira um cilindro simples. */
const KART_WHEEL: Budget = { ratio: 0.2, error: 0.05 };
const CHARACTER: Budget = { ratio: 0.3, error: 0.02 };

type M4 = number[];
function mul(a: M4, b: M4): M4 {
  const o = new Array<number>(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r]! += a[k * 4 + r]! * b[c * 4 + k]!;
  return o;
}
function invert(m: M4): M4 {
  const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  const det = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
  return [
    (a11 * b11 - a12 * b10 + a13 * b09) * det, (a02 * b10 - a01 * b11 - a03 * b09) * det, (a31 * b05 - a32 * b04 + a33 * b03) * det, (a22 * b04 - a21 * b05 - a23 * b03) * det,
    (a12 * b08 - a10 * b11 - a13 * b07) * det, (a00 * b11 - a02 * b08 + a03 * b07) * det, (a32 * b02 - a30 * b05 - a33 * b01) * det, (a20 * b05 - a22 * b02 + a23 * b01) * det,
    (a10 * b10 - a11 * b08 + a13 * b06) * det, (a01 * b08 - a00 * b10 - a03 * b06) * det, (a30 * b04 - a31 * b02 + a33 * b00) * det, (a21 * b02 - a20 * b04 - a23 * b00) * det,
    (a11 * b07 - a10 * b09 - a12 * b06) * det, (a00 * b09 - a01 * b07 + a02 * b06) * det, (a31 * b01 - a30 * b03 - a32 * b00) * det, (a20 * b03 - a21 * b01 + a22 * b00) * det,
  ];
}
/** Matriz de `node` no espaço de `frame` (null = cena). */
function relMatrix(node: Node, frame: Node | null): M4 {
  const w = node.getWorldMatrix() as unknown as M4;
  return frame ? mul(invert(frame.getWorldMatrix() as unknown as M4), w) : w;
}

/** Geometria "solta" de uma primitiva, em float, pronta para juntar. */
interface Geo {
  pos: number[]; nrm: number[]; col: number[]; rm: number[]; joints: number[]; weights: number[]; idx: number[];
}
const emptyGeo = (): Geo => ({ pos: [], nrm: [], col: [], rm: [], joints: [], weights: [], idx: [] });

const textureAverage = new Map<Material, [number, number, number]>();
const srgbToLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
/** Cor média (linear) da textura base do material; branco se não houver. */
async function averageTexture(mat: Material): Promise<[number, number, number]> {
  const cached = textureAverage.get(mat);
  if (cached) return cached;
  let out: [number, number, number] = [1, 1, 1];
  const img = mat.getBaseColorTexture()?.getImage();
  if (img) {
    const { data, info } = await sharp(Buffer.from(img)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < info.width * info.height; i++) {
      const a = data[i * 4 + 3]! / 255;
      if (a < 0.5) continue;
      r += srgbToLinear(data[i * 4]! / 255); g += srgbToLinear(data[i * 4 + 1]! / 255); b += srgbToLinear(data[i * 4 + 2]! / 255); n++;
    }
    if (n) out = [r / n, g / n, b / n];
  }
  textureAverage.set(mat, out);
  return out;
}

const el = (a: Accessor, i: number, size: number): number[] => a.getElement(i, new Array<number>(size).fill(0));

/** Anexa a primitiva `p` (transformada por `m`, se houver) a `g`. */
async function append(g: Geo, p: Primitive, m: M4 | null): Promise<void> {
  const mat = p.getMaterial()!;
  const pos = p.getAttribute('POSITION')!, nrm = p.getAttribute('NORMAL'), col = p.getAttribute('COLOR_0');
  const joints = p.getAttribute('JOINTS_0'), weights = p.getAttribute('WEIGHTS_0');
  const base = mat.getBaseColorFactor();
  const tex = await averageTexture(mat);
  const tint = [base[0] * tex[0], base[1] * tex[1], base[2] * tex[2]];
  const rough = mat.getRoughnessFactor(), metal = mat.getMetallicFactor();
  const offset = g.pos.length / 3;
  // matriz normal = inversa transposta da parte 3×3
  const nm = m ? invert(m) : null;
  for (let i = 0; i < pos.getCount(); i++) {
    const [x, y, z] = el(pos, i, 3) as [number, number, number];
    if (m) g.pos.push(m[0]! * x + m[4]! * y + m[8]! * z + m[12]!, m[1]! * x + m[5]! * y + m[9]! * z + m[13]!, m[2]! * x + m[6]! * y + m[10]! * z + m[14]!);
    else g.pos.push(x, y, z);
    const [nx, ny, nz] = (nrm ? el(nrm, i, 3) : [0, 1, 0]) as [number, number, number];
    let ox = nx, oy = ny, oz = nz;
    if (nm) { ox = nm[0]! * nx + nm[1]! * ny + nm[2]! * nz; oy = nm[4]! * nx + nm[5]! * ny + nm[6]! * nz; oz = nm[8]! * nx + nm[9]! * ny + nm[10]! * nz; }
    const l = Math.hypot(ox, oy, oz) || 1;
    g.nrm.push(ox / l, oy / l, oz / l);
    const c = col ? el(col, i, col.getElementSize()) : [1, 1, 1];
    g.col.push(c[0]! * tint[0]!, c[1]! * tint[1]!, c[2]! * tint[2]!);
    g.rm.push(rough, metal);
    if (joints && weights) { g.joints.push(...el(joints, i, 4)); g.weights.push(...el(weights, i, 4)); }
  }
  const idx = p.getIndices();
  if (idx) for (let i = 0; i < idx.getCount(); i++) g.idx.push(idx.getScalar(i) + offset);
  else for (let i = 0; i < pos.getCount(); i++) g.idx.push(i + offset);
}

/** Simplifica (cor e normal pesam junto com a forma; peças miúdas somem) e compacta os vértices. */
function simplify(g: Geo, { ratio, error }: Budget): Geo {
  const n = g.pos.length / 3;
  const indices = new Uint32Array(g.idx);
  const positions = new Float32Array(g.pos);
  const attrs = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) { attrs[i * 6 + k] = g.col[i * 3 + k]!; attrs[i * 6 + 3 + k] = g.nrm[i * 3 + k]!; }
  }
  const target = Math.floor((indices.length * ratio) / 3) * 3;
  const [out] = MeshoptSimplifier.simplifyWithAttributes(indices, positions, 3, attrs, 6, [1, 1, 1, 0.5, 0.5, 0.5], null, target, error, ['Prune', 'Permissive']);
  // compacta: só os vértices usados, na ordem do primeiro uso
  const remap = new Map<number, number>();
  const r = emptyGeo();
  for (const v of out) {
    let k = remap.get(v);
    if (k === undefined) {
      k = remap.size; remap.set(v, k);
      r.pos.push(g.pos[v * 3]!, g.pos[v * 3 + 1]!, g.pos[v * 3 + 2]!);
      r.nrm.push(g.nrm[v * 3]!, g.nrm[v * 3 + 1]!, g.nrm[v * 3 + 2]!);
      r.col.push(g.col[v * 3]!, g.col[v * 3 + 1]!, g.col[v * 3 + 2]!);
      r.rm.push(g.rm[v * 2]!, g.rm[v * 2 + 1]!);
      if (g.joints.length) { for (let c = 0; c < 4; c++) { r.joints.push(g.joints[v * 4 + c]!); r.weights.push(g.weights[v * 4 + c]!); } }
    }
    r.idx.push(k);
  }
  return r;
}

/** Grupo de destino de uma primitiva no LOD. */
function groupOf(mat: Material, keepPaint: boolean): string {
  const name = mat.getName();
  if (mat.getAlphaMode() === 'BLEND') return name;
  const e = mat.getEmissiveFactor();
  if (e[0] + e[1] + e[2] > 0) return name;
  if (keepPaint && name === 'paint') return name;
  return mat.getDoubleSided() ? 'lod_ds' : 'lod';
}

/** Constrói os materiais e primitivas de uma malha LOD em `doc`. */
class Writer {
  readonly doc = new Document();
  readonly buffer = this.doc.createBuffer();
  readonly scene = this.doc.createScene('scene');
  private readonly mats = new Map<string, Material>();
  constructor() {
    this.doc.setLogger(new Logger(Logger.Verbosity.SILENT));
    this.doc.getRoot().getAsset().generator = 'Kart Legends 3D asset pipeline (scripts/build-lods.ts)';
    this.doc.getRoot().getAsset().copyright = 'Equipe Kart Legends 3D — asset original do projeto';
  }
  material(name: string, source: Material): Material {
    let m = this.mats.get(name);
    if (m) return m;
    m = this.doc.createMaterial(name);
    if (name === 'lod' || name === 'lod_ds') {
      // rugosidade/metal reais vêm por vértice (`_RM`), multiplicados por estes fatores
      m.setRoughnessFactor(1).setMetallicFactor(1).setDoubleSided(name === 'lod_ds');
    } else {
      m.setBaseColorFactor(source.getBaseColorFactor()).setRoughnessFactor(source.getRoughnessFactor()).setMetallicFactor(source.getMetallicFactor())
        .setEmissiveFactor(source.getEmissiveFactor()).setDoubleSided(source.getDoubleSided()).setAlphaMode(source.getAlphaMode());
      const strength = source.getExtension<EmissiveStrength>('KHR_materials_emissive_strength')?.getEmissiveStrength();
      if (strength && strength !== 1) {
        const ext = this.doc.createExtension(KHRMaterialsEmissiveStrength);
        m.setExtension('KHR_materials_emissive_strength', ext.createEmissiveStrength().setEmissiveStrength(strength));
      }
    }
    this.mats.set(name, m);
    return m;
  }
  acc(type: 'SCALAR' | 'VEC2' | 'VEC3' | 'VEC4', arr: Float32Array | Uint16Array | Uint32Array): Accessor {
    return this.doc.createAccessor().setType(type).setArray(arr).setBuffer(this.buffer);
  }
  primitive(g: Geo, mat: Material, rm: boolean): Primitive {
    const p = this.doc.createPrimitive().setMaterial(mat);
    p.setAttribute('POSITION', this.acc('VEC3', new Float32Array(g.pos)));
    p.setAttribute('NORMAL', this.acc('VEC3', new Float32Array(g.nrm)));
    p.setAttribute('COLOR_0', this.acc('VEC3', new Float32Array(g.col)));
    if (rm) p.setAttribute('_RM', this.acc('VEC2', new Float32Array(g.rm)));
    if (g.joints.length) {
      p.setAttribute('JOINTS_0', this.acc('VEC4', new Uint16Array(g.joints)));
      p.setAttribute('WEIGHTS_0', this.acc('VEC4', new Float32Array(g.weights)));
    }
    const n = g.pos.length / 3;
    p.setIndices(this.acc('SCALAR', n > 65535 ? new Uint32Array(g.idx) : new Uint16Array(g.idx)));
    return p;
  }
  /** Primitivas agrupadas → uma malha (cada grupo simplificado). */
  async mesh(name: string, groups: Map<string, { geo: Geo; source: Material }>, budget: Budget): Promise<{ mesh: ReturnType<Document['createMesh']>; tris: number; srcTris: number }> {
    const mesh = this.doc.createMesh(name);
    let tris = 0, srcTris = 0;
    for (const [key, { geo, source }] of [...groups].sort((a, b) => a[0].localeCompare(b[0]))) {
      srcTris += geo.idx.length / 3;
      // transparentes e emissivos são peças pequenas: ficam inteiras
      const merged = key === 'lod' || key === 'lod_ds' || key === 'paint';
      const g = merged ? simplify(geo, budget) : geo;
      if (!g.idx.length) continue;
      tris += g.idx.length / 3;
      mesh.addPrimitive(this.primitive(g, this.material(key, source), key === 'lod' || key === 'lod_ds'));
    }
    return { mesh, tris, srcTris };
  }
  async save(file: string): Promise<number> {
    const io = await createIO();
    await this.doc.transform(dedup(), prune({ keepLeaves: true, keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
    await mkdir(path.dirname(file), { recursive: true });
    await io.write(file, this.doc);
    return (await stat(file)).size;
  }
}

async function collect(groups: Map<string, { geo: Geo; source: Material }>, p: Primitive, m: M4 | null, keepPaint: boolean): Promise<void> {
  const mat = p.getMaterial()!;
  const key = groupOf(mat, keepPaint);
  let g = groups.get(key);
  if (!g) { g = { geo: emptyGeo(), source: mat }; groups.set(key, g); }
  await append(g.geo, p, m);
}

const WHEELS = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'];

async function buildKart(id: string): Promise<string> {
  const io = await createIO();
  const src = await io.read(path.join(ASSETS_DIR, 'karts', `${id}.glb`));
  const nodes = src.getRoot().listNodes();
  const wheelNodes = new Set(WHEELS.map((w) => nodes.find((n) => n.getName() === w)!));
  const underWheel = (n: Node): Node | null => {
    for (let p: Node | null = n; p; p = p.getParentNode()) if (wheelNodes.has(p)) return p;
    return null;
  };
  const w = new Writer();
  const body = new Map<string, { geo: Geo; source: Material }>();
  /** Rodas: uma malha LOD por malha original (dianteira/traseira são compartilhadas entre os lados). */
  const wheelMeshes = new Map<object, { groups: Map<string, { geo: Geo; source: Material }>; nodes: Node[] }>();
  for (const n of nodes) {
    const mesh = n.getMesh();
    if (!mesh) continue;
    const wheel = underWheel(n);
    if (wheel) {
      if (n.getParentNode() !== wheel) throw new Error(`${id}: malha de roda fora do padrão (${n.getName()})`);
      let e = wheelMeshes.get(mesh);
      if (!e) {
        e = { groups: new Map(), nodes: [] };
        wheelMeshes.set(mesh, e);
        // as rodas dos rivais nunca são repintadas: a pintura do aro entra no material comum
        for (const p of mesh.listPrimitives()) await collect(e.groups, p, null, false);
      }
      e.nodes.push(n);
      continue;
    }
    for (const p of mesh.listPrimitives()) await collect(body, p, relMatrix(n, null), true);
  }
  const b = await w.mesh('lod_body', body, KART_BODY);
  const lodBody = w.doc.createNode('lod_body');
  w.scene.addChild(lodBody);
  lodBody.addChild(w.doc.createNode('lod_body_mesh').setMesh(b.mesh));
  let tris = b.tris, srcTris = b.srcTris;
  const wheelOut = new Map<Node, Node>();
  for (const name of WHEELS) {
    const node = [...wheelNodes].find((n) => n.getName() === name)!;
    const wn = w.doc.createNode(name).setTranslation(node.getTranslation()).setRotation(node.getRotation()).setScale(node.getScale());
    w.scene.addChild(wn);
    wheelOut.set(node, wn);
  }
  for (const [, e] of wheelMeshes) {
    const r = await w.mesh(`${e.nodes[0]!.getName()}_lod`, e.groups, KART_WHEEL);
    for (const n of e.nodes) {
      tris += r.tris; srcTris += r.srcTris;
      // mesma transformação local do nó original da malha (lado direito girado 180°)
      wheelOut.get(n.getParentNode()!)!.addChild(w.doc.createNode(`${n.getName()}_lod`).setMesh(r.mesh)
        .setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale()));
    }
  }
  const bytes = await w.save(path.join(ASSETS_DIR, 'karts', 'lod', `${id}.glb`));
  const prims = w.doc.getRoot().listMeshes().reduce((a, m) => a + m.listPrimitives().length, 0);
  return `kart ${id.padEnd(11)} ${String(srcTris).padStart(6)} → ${String(tris).padStart(5)} tris, ${prims} primitivas, ${(bytes / 1024).toFixed(1)} kB`;
}

async function buildCharacter(id: string): Promise<string> {
  const io = await createIO();
  const doc = await io.read(path.join(ASSETS_DIR, 'characters', `${id}.glb`));
  doc.setLogger(new Logger(Logger.Verbosity.SILENT));
  const root = doc.getRoot();
  root.getAsset().generator = 'Kart Legends 3D asset pipeline (scripts/build-lods.ts)';
  const isFace = (n: Node): boolean => n.getName() === 'face' || !!n.getMesh()?.listPrimitives().some((p) => p.getMaterial()?.getName().startsWith('face_'));
  const meshNodes = root.listNodes().filter((n) => n.getMesh());
  const bodies = meshNodes.filter((n) => !isFace(n));
  const skin = bodies[0]?.getSkin();
  if (!skin || bodies.some((n) => n.getSkin() !== skin)) throw new Error(`${id}: malhas do corpo com skins diferentes`);
  const groups = new Map<string, { geo: Geo; source: Material }>();
  let srcTris = 0;
  for (const n of bodies) for (const p of n.getMesh()!.listPrimitives()) await collect(groups, p, null, false);
  for (const g of groups.values()) srcTris += g.geo.idx.length / 3;
  // a malha nova vai num documento novo que reaproveita os ossos por cópia
  const w = new Writer();
  const map = new Map<Node, Node>();
  const copy = (n: Node, parent: Node | null): void => {
    if (n.getMesh() || isFace(n)) return;
    const c = w.doc.createNode(n.getName()).setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale());
    map.set(n, c);
    if (parent) parent.addChild(c); else w.scene.addChild(c);
    for (const k of n.listChildren()) copy(k, c);
  };
  for (const n of root.listScenes()[0]!.listChildren()) copy(n, null);
  const r = await w.mesh('lod_body', groups, CHARACTER);
  const ibm = skin.getInverseBindMatrices()!;
  const newSkin = w.doc.createSkin(skin.getName());
  for (const j of skin.listJoints()) newSkin.addJoint(map.get(j)!);
  newSkin.setInverseBindMatrices(w.doc.createAccessor().setType('MAT4').setArray(new Float32Array(ibm.getArray()!)).setBuffer(w.buffer));
  const sk = skin.getSkeleton();
  if (sk && map.has(sk)) newSkin.setSkeleton(map.get(sk)!);
  const body = bodies[0]!;
  const node = w.doc.createNode('lod_body').setMesh(r.mesh).setSkin(newSkin)
    .setTranslation(body.getTranslation()).setRotation(body.getRotation()).setScale(body.getScale());
  w.scene.addChild(node);
  const bytes = await w.save(path.join(ASSETS_DIR, 'characters', 'lod', `${id}.glb`));
  return `piloto ${id.padEnd(9)} ${String(srcTris).padStart(6)} → ${String(r.tris).padStart(5)} tris, ${r.mesh.listPrimitives().length} primitivas, ${(bytes / 1024).toFixed(1)} kB`;
}

await MeshoptSimplifier.ready;
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const ids = async (dir: string): Promise<string[]> =>
  (await readdir(path.join(ASSETS_DIR, dir))).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).filter((i) => !only.length || only.includes(i)).sort();
for (const id of await ids('karts')) console.log(await buildKart(id));
for (const id of await ids('characters')) console.log(await buildCharacter(id));
