// Pega os chibis do glbpack (malha parada), deixa leve e cria um esqueleto de 11 ossos.
// Uso: npm i @gltf-transform/core @gltf-transform/functions meshoptimizer sharp
//      node rig.mjs <pasta personagens_chibi> <pasta de saída>
import { NodeIO } from '@gltf-transform/core';
import { weld, simplify, textureCompress, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
const [, , ENT, SAI] = process.argv;
// medidas tiradas da vista de frente (metros); axila e quadril formam a linha que separa braço de tronco
const C = {
  barbaro:  { arq: 'chibi_barbaro', nuca: .70, ombro: [.155, .64], cotovelo: [.23, .53], punho: [.29, .42], axila: [.13, .59], vao: [.24, .33], quadril: .37, joelho: [.13, .22], pe: [.17, .06] },
  raio:     { arq: 'chibi_cavaleiro_do_raio', nuca: .70, ombro: [.165, .64], cotovelo: [.25, .52], punho: [.30, .42], axila: [.135, .57], vao: [.24, .31], quadril: .37, joelho: [.13, .22], pe: [.19, .06] },
  gelo:     { arq: 'chibi_cavaleiro_do_gelo', nuca: .71, ombro: [.16, .64], cotovelo: [.24, .52], punho: [.29, .42], axila: [.13, .57], vao: [.235, .32], quadril: .37, joelho: [.13, .21], pe: [.2, .06] },
  serpente: { arq: 'chibi_serpente', nuca: .70, ombro: [.14, .63], cotovelo: [.22, .52], punho: [.27, .42], axila: [.11, .56], vao: [.21, .32], quadril: .37, joelho: [.11, .2], pe: [.16, .06] },
  vulcao:   { arq: 'chibi_vulcao', nuca: .79, ombro: [.2, .71], cotovelo: [.29, .59], punho: [.34, .47], axila: [.165, .63], vao: [.275, .37], quadril: .41, joelho: [.14, .24], pe: [.21, .06] },
};
const N = ['quadril', 'peito', 'cabeca', 'bracoE', 'anteE', 'bracoD', 'anteD', 'coxaE', 'canelaE', 'coxaD', 'canelaD'];
const PAI = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
const lim = (v) => Math.min(1, Math.max(0, v)), rampa = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); };
await MeshoptSimplifier.ready;
for (const [id, c] of Object.entries(C)) {
  const io = new NodeIO(), d = await io.read(`${ENT}/${c.arq}.glb`);
  await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .3, error: .004 }), textureCompress({ encoder: sharp, targetFormat: 'jpeg', resize: [1024, 1024], quality: 82 }), prune());
  const raiz = d.getRoot(), no = raiz.listNodes().find((n) => n.getMesh()), prim = no.getMesh().listPrimitives()[0];
  const pos = prim.getAttribute('POSITION').getArray(), nv = pos.length / 3, idx = prim.getIndices().getArray();
  const J = [[0, c.quadril + .03, -.02], [0, c.quadril + .13, -.02], [0, c.nuca, -.02]];
  for (const s of [1, -1]) J.push([s * c.ombro[0], c.ombro[1], -.05], [s * c.cotovelo[0], c.cotovelo[1], -.06]);
  for (const s of [1, -1]) J.push([s * .075, c.quadril, -.03], [s * c.joelho[0], c.joelho[1], -.04]);
  let w = new Float32Array(nv * 11);
  for (let i = 0; i < nv; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(x), e = x > 0, W = (b, v) => { w[i * 11 + b] += v; };
    const cab = rampa(-.02, .02, y - (c.nuca + Math.max(0, ax - .1) * 1.3));
    W(2, cab); let r = 1 - cab;
    // linha da axila até o vão entre a mão e o saiote
    const t = (c.axila[1] - y) / (c.axila[1] - c.vao[1]), xl = c.axila[0] + (c.vao[0] - c.axila[0]) * Math.max(0, t);
    const br = y < c.vao[1] - .06 ? 0 : t > 0 ? rampa(-.008, .008, ax - xl) : rampa(-.02, .06, ax - xl);
    if (br > 0) {
      const dx = c.punho[0] - c.ombro[0], dy = c.punho[1] - c.ombro[1], L = dx * dx + dy * dy;
      const p = ((ax - c.ombro[0]) * dx + (y - c.ombro[1]) * dy) / L, pc = ((c.cotovelo[0] - c.ombro[0]) * dx + (c.cotovelo[1] - c.ombro[1]) * dy) / L;
      const a = rampa(pc - .13, pc + .13, p);
      W(e ? 3 : 5, r * br * (1 - a)); W(e ? 4 : 6, r * br * a); r *= 1 - br;
    }
    const pt = rampa(c.quadril + .04, c.quadril + .16, y); W(1, r * pt); r *= 1 - pt;
    // panos do meio e capas de trás acompanham o quadril
    let cx = rampa(c.quadril + .03, c.quadril - .13, y) * rampa(.0, .07, ax);
    if (y > c.pe[1] + .05 && z < -.13) cx *= .3;
    const ca = rampa(c.joelho[1] + .05, c.joelho[1] - .05, y);
    W(e ? 7 : 9, r * cx * (1 - ca)); W(e ? 8 : 10, r * cx * ca); W(0, r * (1 - cx));
  }
  // suaviza os pesos pela vizinhança da malha, juntando os vértices repetidos das costuras
  const g = new Int32Array(nv), M = new Map(); let ng = 0;
  for (let i = 0; i < nv; i++) { const k = [0, 1, 2].map((a) => Math.round(pos[i * 3 + a] * 2e4)).join(); if (!M.has(k)) M.set(k, ng++); g[i] = M.get(k); }
  let G = new Float32Array(ng * 11); for (let i = 0; i < nv; i++) for (let b = 0; b < 11; b++) G[g[i] * 11 + b] = w[i * 11 + b];
  for (let k = 0; k < 4; k++) {
    const S = G.slice(), n = new Float32Array(ng).fill(1);
    for (let f = 0; f < idx.length; f += 3) for (let a = 0; a < 3; a++) { const u = g[idx[f + a]], v = g[idx[f + (a + 1) % 3]]; for (let b = 0; b < 11; b++) { S[u * 11 + b] += G[v * 11 + b]; S[v * 11 + b] += G[u * 11 + b]; } n[u]++; n[v]++; }
    for (let i = 0; i < ng; i++) for (let b = 0; b < 11; b++) G[i * 11 + b] = S[i * 11 + b] / n[i];
  }
  const jo = new Uint8Array(nv * 4), we = new Float32Array(nv * 4);
  for (let i = 0; i < nv; i++) {
    const o = [...Array(11).keys()].sort((a, b) => G[g[i] * 11 + b] - G[g[i] * 11 + a]).slice(0, 4), s = o.reduce((q, b) => q + G[g[i] * 11 + b], 0);
    o.forEach((b, k) => { const v = G[g[i] * 11 + b] / s; jo[i * 4 + k] = v ? b : 0; we[i * 4 + k] = v; });
  }
  const buf = raiz.listBuffers()[0], acc = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf);
  prim.setAttribute('JOINTS_0', acc('VEC4', jo)).setAttribute('WEIGHTS_0', acc('VEC4', we));
  const ossos = N.map((n, i) => d.createNode(n).setTranslation(J[i].map((v, a) => v - (PAI[i] < 0 ? 0 : J[PAI[i]][a]))));
  const inv = new Float32Array(11 * 16); J.forEach((p, i) => inv.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p[0], -p[1], -p[2], 1], i * 16));
  const skin = d.createSkin(id).setSkeleton(ossos[0]).setInverseBindMatrices(acc('MAT4', inv));
  ossos.forEach((o, i) => { skin.addJoint(o); if (PAI[i] >= 0) ossos[PAI[i]].addChild(o); });
  raiz.listScenes()[0].addChild(ossos[0]); no.setSkin(skin);
  await io.write(`${SAI}/${id}.glb`, d); console.log(id, idx.length / 3, 'triângulos');
}
