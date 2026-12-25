// Props from the glbpack repository -> light game versions. Run from the repo root: node tools/glbpack/props.mjs <path to glbpack>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { weld, dedup, prune, reorder, quantize, simplify, flatten, join, transformMesh, mergeDocuments } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const R = process.argv[2], S = R + '/feito_pelo_claude/leve/', W = R + '/gratis_da_internet/leve/', D = 'public/assets/models/props/';
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const tris = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);
async function finish(doc, name, ratio, error, size, noNormal) {
  const before = tris(doc);
  for (const m of doc.getRoot().listMaterials()) if (noNormal) m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null);
  await doc.transform(flatten(), join(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error }), prune(), dedup());
  for (const t of doc.getRoot().listTextures()) {
    const img = sharp(t.getImage()), md = await img.metadata();
    t.setImage(await img.resize(Math.min(size, md.width), null).webp({ quality: 82, effort: 4 }).toBuffer()).setMimeType('image/webp');
  }
  await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ pattern: /^(NORMAL|TEXCOORD)/, quantizeNormal: 10, quantizeTexcoord: 14 }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await io.write(D + name, doc);
  console.log(name, Math.round(before), '->', Math.round(tris(doc)), 'tris', (fs.statSync(D + name).size / 1024) | 0, 'KB');
}
// ---- racket: one model for every player. Alpha of the paint texture marks what takes the player's colour.
{
  const doc = await io.read(S + 'itens/tenis/raquete_azul.glb');
  const mats = Object.fromEntries(doc.getRoot().listMaterials().map((m) => [m.getName(), m]));
  const { data, info } = await sharp(mats.pintura.getBaseColorTexture().getImage()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const mx = Math.max(data[i], data[i + 1], data[i + 2]), mn = Math.min(data[i], data[i + 1], data[i + 2]);
    const k = Math.min(1, Math.max(0, ((mx - mn) / Math.max(1, mx) - 0.25) / 0.35)) * Math.min(1, Math.max(0, (mx - 40) / 50));
    const g = Math.min(255, mx * 1.12 + 10);
    for (let c = 0; c < 3; c++) data[i + c] = data[i + c] * (1 - k) + g * k;
    data[i + 3] = 255 - k * 127; // 0.5 = tinted, 1 = as is (never 0: webp keeps the colour)
  }
  mats.pintura.getBaseColorTexture().setImage(await sharp(data, { raw: info }).png().toBuffer()).setMimeType('image/png');
  // thin string geometry shimmers from far away: use the game's own string sheet, resized to this head
  const old = await io.readBinary(execFileSync('git', ['show', 'e47cdfb:' + D + 'racket.glb'], { maxBuffer: 1e8 }));
  for (const n of old.getRoot().listNodes()) if (n.getName() !== 'racket' && n.getName() !== 'strings') n.dispose();
  const b = [1e9, -1e9, 1e9, -1e9]; const sm = old.getRoot().listNodes().find((n) => n.getName() === 'strings').getMesh();
  { const p = sm.listPrimitives()[0].getAttribute('POSITION'), v = []; for (let i = 0; i < p.getCount(); i++) { p.getElement(i, v); b[0] = Math.min(b[0], v[0]); b[1] = Math.max(b[1], v[0]); b[2] = Math.min(b[2], v[1]); b[3] = Math.max(b[3], v[1]); } }
  const sg = [1e9, -1e9, 1e9, -1e9]; const cord = doc.getRoot().listMeshes().find((m) => m.getName() === 'cordas');
  { const p = cord.listPrimitives()[0].getAttribute('POSITION'), v = []; for (let i = 0; i < p.getCount(); i++) { p.getElement(i, v); sg[0] = Math.min(sg[0], v[0]); sg[1] = Math.max(sg[1], v[0]); sg[2] = Math.min(sg[2], v[1]); sg[3] = Math.max(sg[3], v[1]); } }
  const kx = (sg[1] - sg[0]) / (b[1] - b[0]), ky = (sg[3] - sg[2]) / (b[3] - b[2]);
  transformMesh(sm, [kx, 0, 0, 0, 0, ky, 0, 0, 0, 0, 1, 0, 0, (sg[2] + sg[3]) / 2 - ((b[2] + b[3]) / 2) * ky, 0, 1]);
  doc.getRoot().listNodes().find((n) => n.getMesh() === cord).dispose();
  mergeDocuments(doc, old);
  const [main, ...rest] = doc.getRoot().listScenes(); for (const s of rest) { for (const c of s.listChildren()) main.addChild(c); s.dispose(); }
  const [buf, ...bufs] = doc.getRoot().listBuffers(); for (const a of doc.getRoot().listAccessors()) a.setBuffer(buf); bufs.forEach((x) => x.dispose());
  // origin at the lower grip, as the previous racket
  for (const m of doc.getRoot().listMeshes()) if (m.listPrimitives().length) transformMesh(m, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.085, 0, 1]);
  await doc.transform(prune());
  await finish(doc, 'racket.glb', 0.38, 0.004, 512, true);
}
for (const [src, name, ratio, err, size, nn] of [
  [S + 'itens/tenis/trofeu.glb', 'trophy.glb', 0.5, 0.002, 512, false],
  [S + 'itens/tenis/garrafa.glb', 'bottle.glb', 0.12, 0.01, 256, true],
  [S + 'itens/tenis/cesto_bolas.glb', 'ball_basket.glb', 0.25, 0.01, 256, true],
  [W + 'cenarios/tenis/cadeira_juiz.glb', 'umpire_chair.glb', 0.5, 0.003, 1024, false],
  [W + 'itens/tenis/bone.glb', 'cap.glb', 0.35, 0.006, 512, false],
  [W + 'itens/tenis/viseira.glb', 'visor.glb', 0.5, 0.006, 512, false],
]) await finish(await io.read(src), name, ratio, err, size, nn);
