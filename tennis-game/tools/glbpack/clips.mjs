// Tennis moves from the glbpack repository -> the game's skeleton. node tools/glbpack/clips.mjs <path to glbpack>
// Bone axes match, so rotations copy over; joint offsets stay the game's own, and the pelvis is shifted so the feet
// touch the ground. Swings are time-warped so racket and ball meet at the instant the game's rules already use.
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { reorder, resample, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import fs from 'node:fs';
const F = process.argv[2] + '/feito_pelo_claude/';
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const pack = await io.read(F + 'animacoes/tenis.glb'), game = await io.read('public/assets/models/anims.glb');
const clipOf = (doc, name) => {
  const a = doc.getRoot().listAnimations().find((x) => x.getName() === name), out = {};
  for (const c of a.listChannels()) {
    const s = c.getSampler(), k = c.getTargetNode().getName() + '.' + c.getTargetPath(), T = s.getInput().getArray(), n = s.getOutput().getElementSize(), V = [];
    for (let i = 0; i < T.length; i++) V.push(s.getOutput().getElement(i, []));
    const quat = c.getTargetPath() === 'rotation';
    out[k] = (t) => {
      if (t <= T[0]) return V[0]; if (t >= T[T.length - 1]) return V[T.length - 1];
      let i = 1; while (T[i] < t) i++;
      const u = (t - T[i - 1]) / (T[i] - T[i - 1]);
      if (quat) return new THREE.Quaternion().fromArray(V[i - 1]).slerp(new THREE.Quaternion().fromArray(V[i]), u).toArray();
      return Array.from({ length: n }, (_, j) => V[i - 1][j] * (1 - u) + V[i][j] * u);
    };
    out.end = Math.max(out.end ?? 0, T[T.length - 1]);
  }
  return out;
};
const bones = game.getRoot().listNodes().filter((n) => pack.getRoot().listNodes().some((x) => x.getName() === n.getName())).map((n) => n.getName()).filter((b, i, a) => a.indexOf(b) === i);
const rig = (doc) => { const o = {}; for (const n of doc.getRoot().listNodes()) { const b = (o[n.getName()] = new THREE.Object3D()); b.position.fromArray(n.getTranslation()); b.quaternion.fromArray(n.getRotation()); } for (const n of doc.getRoot().listNodes()) for (const c of n.listChildren()) if (o[c.getName()]) o[n.getName()].add(o[c.getName()]); return o; };
const G = rig(game), P = rig(pack), ready = clipOf(game, 'ready');
for (const b of bones) if (b !== 'pelvis' && ready[b + '.translation']) G[b].position.fromArray(ready[b + '.translation'](0));
const restP = P.pelvis.position.clone(), restG = new THREE.Vector3().fromArray(game.getRoot().listNodes().find((n) => n.getName() === 'pelvis').getTranslation());
const low = (r) => { r.root.updateMatrixWorld(true); const v = new THREE.Vector3(); return Math.min(...['ball_l', 'ball_r', 'foot_l', 'foot_r'].map((b) => r[b].getWorldPosition(v).y - (b[0] === 'f' ? 0.07 : 0))); };
for (const b of bones) if (ready[b + '.rotation']) G[b].quaternion.fromArray(ready[b + '.rotation'](0));
G.pelvis.position.fromArray(ready['pelvis.translation'](0)); const groundG = low(G);
const legs = (r) => ['calf_l', 'foot_l'].reduce((s, b) => s + r[b].position.length(), 0), scale = legs(G) / legs(P);
// name in the game, source clip, [[game time, source time]...], fps
const L = 0.245;
const swing = (src, pre, lead, post, rate) => [src, [[0, null, -pre], [lead, null, 0], [lead + post, null, post * rate]]];
const JOBS = {
  slice: swing('slice', 0.4, L, 0.27, 1.5), lunge_fh: swing('lunge_fh', 0.36, L, 0.3, 1.5), lunge_bh: swing('lunge_bh', 0.36, L, 0.3, 1.5), volley_bh: swing('volley_bh', 0.3, 0.255, 0.22, 1.4),
  // same start / hold / impact times as the clip it replaces, so the serve rhythm is unchanged
  tserve: ['serve', [[0, 0.62], [0.3, 1.18], [0.385, 1.533], [1.2, 2.45]]],
  split_step: ['split_step', null], bounce_ball: ['bounce_ball', null], trophy: ['trophy', null], sad: ['sad', null], wave: ['wave', null], clap: ['clap', null],
};
const meta = Object.fromEntries(pack.getRoot().listAnimations().map((a) => [a.getName(), a.getExtras()]));
const out = new Document(), buf = out.createBuffer(), scene = out.createScene(), nodes = {};
for (const b of bones) nodes[b] = out.createNode(b).setTranslation(G[b].position.toArray()).setRotation(G[b].quaternion.toArray());
for (const b of bones) { const p = G[b].parent?.parent !== undefined && Object.keys(G).find((k) => G[k] === G[b].parent); if (p && nodes[p]) nodes[p].addChild(nodes[b]); else scene.addChild(nodes[b]); }
let ballTrack = [];
for (const [name, [src, map]] of Object.entries(JOBS)) {
  const c = clipOf(pack, src), hit = meta[src].contato, M = map ? map.map(([g, s, d]) => [g, s ?? Math.max(0, hit + d)]) : [[0, 0], [c.end, c.end]];
  const end = M[M.length - 1][0], fps = 30, n = Math.max(2, Math.round(end * (map ? 60 : fps)) + 1), T = Array.from({ length: n }, (_, i) => (i / (n - 1)) * end);
  const at = (t) => { let i = 1; while (i < M.length - 1 && M[i][0] < t) i++; return M[i - 1][1] + ((t - M[i - 1][0]) / (M[i][0] - M[i - 1][0])) * (M[i][1] - M[i - 1][1]); };
  const an = out.createAnimation(name), ti = out.createAccessor().setType('SCALAR').setArray(new Float32Array(T)).setBuffer(buf);
  const add = (b, path, type, arr, inp = ti) => { const s = out.createAnimationSampler().setInput(inp).setOutput(out.createAccessor().setType(type).setArray(new Float32Array(arr)).setBuffer(buf)); an.addSampler(s).addChannel(out.createAnimationChannel().setTargetNode(nodes[b]).setTargetPath(path).setSampler(s)); };
  const rot = {}, pel = []; let lowest = 1e9, contact = null;
  for (const t of T) {
    const s = at(t);
    for (const b of bones) {
      let q = b !== 'root' && c[b + '.rotation'] ? c[b + '.rotation'](s) : G[b].quaternion.toArray();
      if (b === 'root') q = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];
      G[b].quaternion.fromArray(q); (rot[b] ??= []).push(q);
    }
    const p = c['pelvis.translation'](s).map((v, i) => (v - restP.getComponent(i)) * scale + restG.getComponent(i));
    G.pelvis.position.fromArray(p); pel.push(p); lowest = Math.min(lowest, low(G));
    if (map && Math.abs(t - M[M.length > 3 ? 2 : 1][0]) < 0.009) { // racket head at contact, same grip offsets as athlete.ts
      const r = new THREE.Object3D(); r.rotation.set(Math.PI / 2, Math.PI / 2, 0); r.position.set(-0.02, 0.075, -0.07); const h = new THREE.Object3D(); h.position.set(0, 0.525, 0); r.add(h); G.hand_r.add(r); G.root.updateMatrixWorld(true); contact = h.getWorldPosition(new THREE.Vector3()); G.hand_r.remove(r);
    }
  }
  const dy = groundG - lowest; for (const p of pel) p[2] += dy; // pelvis z is up (root is rotated)
  let bytes = 0;
  const two = out.createAccessor().setType('SCALAR').setArray(new Float32Array([0, end])).setBuffer(buf);
  for (const b of bones) {
    for (let i = 1; i < rot[b].length; i++) if (rot[b][i].reduce((s, v, j) => s + v * rot[b][i - 1][j], 0) < 0) rot[b][i] = rot[b][i].map((v) => -v);
    add(b, 'rotation', 'VEC4', rot[b].flat());
    if (b === 'pelvis') add(b, 'translation', 'VEC3', pel.flat()); else add(b, 'translation', 'VEC3', [...G[b].position.toArray(), ...G[b].position.toArray()], two);
    add(b, 'scale', 'VEC3', [1, 1, 1, 1, 1, 1], two);
  }
  if (name === 'bounce_ball') ballTrack = T.map((t) => c['socket_ball.translation'](t));
  console.log(name.padEnd(12), end.toFixed(2) + 's', 'chão', dy.toFixed(3), contact ? `contato: direita ${(-contact.x).toFixed(2)} frente ${contact.z.toFixed(2)} altura ${(contact.y + dy).toFixed(2)}` : '');
}
fs.writeFileSync('src/data/bounce.ts', `/** Ball height (m) through the "bounce_ball" loop (30 per second), at x = left, z = forward of the feet. Generated by tools/glbpack/clips.mjs. */
export const BOUNCE = { x: ${ballTrack[0][0].toFixed(2)}, z: ${(-ballTrack[0][1]).toFixed(2)}, y: [${ballTrack.map((p) => +p[2].toFixed(3)).join(', ')}] };\n`);

await out.transform(resample({ tolerance: 2e-4 }));
out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
await io.write('public/assets/models/tennis_clips.glb', out);
console.log((fs.statSync('public/assets/models/tennis_clips.glb').size / 1024) | 0, 'KB', bones.length, 'ossos, escala', scale.toFixed(3));
