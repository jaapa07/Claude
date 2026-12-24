// Poses por alvo: em vez de ângulos, cada quadro-chave diz onde ficam as mãos, os pés e a ponta da arma; braços e pernas se resolvem sozinhos.
// Eixos de quem está parado olhando para a frente: x para a esquerda, y para cima, z para a frente.
// mD, mE: mãos, a partir do meio dos ombros, em braços esticados (1 = braço todo). ar: para onde a ponta da arma aponta. ae: para onde o escudo ou o arco olha.
// pE, pD: pés, a partir do pé parado, em metros. bc: bacia fora do lugar, em metros. gr, vi, la: corpo inteiro girando, virando cambalhota, tombando de lado.
// bg, bx: giro e inclinação da bacia. tx, ty, tz: tronco. cx, cy: cabeça. co: mão esquerda no cabo, a tantos metros da direita. ds: quanto a arma corre na mão.
// al: altura do corpo inteiro no ar. po, pO: cotovelo direito e esquerdo para fora.
// pesos: kB (bacia), kT (tronco e cabeça), kD, kE (mãos), kA (arma), kP (pernas), kS (escudo), cb (mão esquerda no cabo), es (1 = arma na bainha)
import * as THREE from 'three';
import { clamp } from './ruido.js';

const LUGAR = {}, NOMES = [['mD', 3], ['mE', 3], ['ar', 3], ['ae', 3], ['pE', 3], ['pD', 3], ['bc', 3], ...['gr', 'vi', 'la', 'bg', 'bx', 'tx', 'ty', 'tz', 'cx', 'cy', 'co', 'ds', 'al', 'po', 'pO', 'kB', 'kT', 'kD', 'kE', 'kA', 'kP', 'kS', 'cb', 'es'].map(n => [n, 1])]; let N = 0; for (const [n, q] of NOMES) { LUGAR[n] = [N, q]; N += q; }
export const TAM = N, I = Object.fromEntries(Object.entries(LUGAR).map(([k, v]) => [k, v[0]]));
const PADRAO = { mD: [-.4, -.85, .2], mE: [.4, -.85, .2], ar: [0, .5, .85], ae: [0, 0, 1], kB: 1, kT: 1, kD: 1, kA: 1, kP: 1 };
const enche = (o, a) => { for (const k in o) { const q = LUGAR[k]; if (!q) throw new Error('pose: ' + k); if (q[1] === 3) a.set(o[k], q[0]); else a[q[0]] = o[k]; } return a; };
export const pose = (o, base) => enche(o, enche(base || {}, enche(PADRAO, new Float32Array(N))));

// quadros-chave [tempo, { o que muda }, 1 = para ali]; o resto passa direto, em curva
export function clipe(K, base) {
  const T = K.map(q => q[0]), P = []; let a = pose({}, base); for (const [, o] of K) { a = enche(o, a.slice()); P.push(a); }
  const M = P.map((p, i) => { const m = new Float32Array(N); if (K[i][2] || !i || i === P.length - 1) return m; const b = P[i - 1], c = P[i + 1], h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i]; for (let k = 0; k < N; k++) { const d0 = (p[k] - b[k]) / h0, d1 = (c[k] - p[k]) / h1; if (d0 * d1 > 0) { const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; m[k] = (w0 + w1) / (w0 / d0 + w1 / d1); } } return m; });
  return { T, P, M, d: T.at(-1) };
}
// soma de duas camadas: `a` com peso wa por baixo, `b` com peso wb por cima; devolve o peso total
export function soma(out, a, wa, b, wb) { if (wa < 1e-4) { if (out !== b) out.set(b); return wb; } const w = 1 - (1 - wa) * (1 - wb); if (w < 1e-4) return 0; const k = wb / w; for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * k; return w; }
export function avalia(c, t, out) {
  const { T, P, M } = c; let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++; if (T.length < 2) { out.set(P[0]); return out; } const h = T[i + 1] - T[i], u = clamp((t - T[i]) / h), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, d = -2 * u3 + 3 * u2, e = u3 - u2, p = P[i], q = P[i + 1], m = M[i], n = M[i + 1];
  for (let k = 0; k < N; k++) out[k] = a * p[k] + b * h * m[k] + d * q[k] + e * h * n[k]; return out;
}

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), q0 = Q(), q1 = Q(), q2 = Q(), m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4(), eu = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0);
const base3 = (m, a, b) => { v4.copy(b).addScaledVector(a, -b.dot(a)); if (v4.lengthSq() < 1e-6) v4.set(a.y, a.z, a.x).addScaledVector(a, -(a.y * a.x + a.z * a.y + a.x * a.z)); v4.normalize(); v5.crossVectors(a, v4); return m.makeBasis(a, v4, v5); };
// gira `de` (eixo principal a, segundo eixo b) para `para` (A, B)
export const giraDois = (out, a, b, A, B) => { base3(m0, a, b).transpose(); base3(m1, A, B); return out.setFromRotationMatrix(m1.multiply(m0)); };

// dois ossos: leva a ponta (mao, medida no segundo osso) até o alvo, no espaço do pai. s = -1 dobra para a frente (cotovelo), 1 para trás (joelho)
function dobra(raiz, meio, ponta, alvo, polo, s, w) {
  const L1 = meio.position.length(), L2 = ponta.length(), d = v0.copy(alvo).sub(raiz.position), D = clamp(d.length(), Math.abs(L1 - L2) + .02, (L1 + L2) * .997), g = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
  v1.copy(ponta).applyAxisAngle(X, s * g).add(meio.position); v2.copy(v1).normalize(); v3.copy(meio.position); d.normalize(); giraDois(q0, v2, g < .04 ? v3.set(0, 0, -s) : v3, d, polo); raiz.quaternion.slerp(q0, w); meio.rotation.x += (s * g - meio.rotation.x) * w;
}

// põe a pose no corpo, com peso w sobre o que já está lá. c: Cavaleiro ou Heroi
const PE = V(), PD = V(), poloE = V(), poloD = V(), alvo = V(), meioO = V(), B = new THREE.Matrix4(), Bi = new THREE.Matrix4(), t3 = V(), eixo = V(), fio = V();
export function aplica(c, p, w, dt = .016) {
  const b = c.bacia, t = c.tronco, y0 = c.y0; w = clamp(w); const wB = p[I.kB] * w, wT = p[I.kT] * w;
  b.position.x += (p[I.bc] - b.position.x) * wB; b.position.y += (y0 + p[I.bc + 1] - b.position.y) * wB; b.position.z += (p[I.bc + 2] - b.position.z) * wB; q1.setFromEuler(eu.set(p[I.bx], p[I.bg], 0, 'YXZ')); b.quaternion.slerp(q1, wB);
  q1.setFromEuler(eu.set(p[I.tx], p[I.ty], p[I.tz], 'YXZ')); t.quaternion.slerp(q1, wT); c.cabeca.rotation.x += (p[I.cx] - c.cabeca.rotation.x) * wT; c.cabeca.rotation.y += (p[I.cy] - c.cabeca.rotation.y) * wT; c.cabeca.rotation.z *= 1 - wT;
  // pernas: o pé não tem osso, então a sola desce com a canela; se passar do chão, o tornozelo sobe
  const kP = p[I.kP] * w; if (kP > .002) { b.updateMatrix(); Bi.copy(b.matrix).invert(); q2.copy(b.quaternion).invert(); for (let i = 0; i < 2; i++) { const o = i ? I.pD : I.pE, r = c.pe0[i], qu = c.qu[i], jo = c.jo[i]; t3.set(r.x + p[o], r.y + p[o + 1], r.z + p[o + 2]); const chao = t3.y; poloE.set(i ? -.22 : .22, .1, 1).applyQuaternion(q2); for (let k = 0; k < 2; k++) { alvo.copy(t3).applyMatrix4(Bi); PE.copy(alvo); dobra(qu, jo, c.pe[i], PE, poloE, 1, kP); if (k || kP < .5) break; qu.updateMatrix(); jo.updateMatrix(); m0.multiplyMatrices(b.matrix, qu.matrix).multiply(jo.matrix); let baixo = 1e9; for (const z of [.15, -.07]) { PD.copy(c.pe[i]); PD.y -= r.y; PD.z += z; baixo = Math.min(baixo, PD.applyMatrix4(m0).y); } if (baixo > chao - r.y - .012) break; t3.y += Math.min(.16, chao - r.y - baixo); } } }
  // braços
  b.updateMatrix(); t.updateMatrix(); B.multiplyMatrices(b.matrix, t.matrix); Bi.copy(B).invert(); q2.setFromRotationMatrix(Bi); meioO.copy(c.om[0].position).add(c.om[1].position).multiplyScalar(.5).applyMatrix4(B); const A = c.braco;
  const kD = p[I.kD] * w; if (kD > .002) { alvo.set(p[I.mD], p[I.mD + 1], p[I.mD + 2]).multiplyScalar(A).add(meioO).applyMatrix4(Bi); poloD.set(-.55 - p[I.po] * 1.2, -.8 + p[I.po] * .9, -.35 - p[I.po] * .2).normalize().applyQuaternion(q2); dobra(c.om[1], c.co[1], c.mao[1], alvo, poloD, -1, kD); }
  eixo.set(p[I.ar], p[I.ar + 1], p[I.ar + 2]); if (eixo.lengthSq() < 1e-5) eixo.set(0, 1, 0); eixo.normalize();
  const cb = p[I.cb], kE = Math.max(p[I.kE], cb) * w; if (kE > .002) { alvo.set(p[I.mE], p[I.mE + 1], p[I.mE + 2]).multiplyScalar(A).add(meioO); if (cb > .002) { c.om[1].updateMatrix(); c.co[1].updateMatrix(); m0.multiplyMatrices(B, c.om[1].matrix).multiply(c.co[1].matrix); PD.copy(c.mao[1]).applyMatrix4(m0).addScaledVector(eixo, p[I.co]); alvo.lerp(PD, cb); } alvo.applyMatrix4(Bi); poloE.set(.55 + p[I.pO] * 1.2, -.8 + p[I.pO] * .9, -.35 - p[I.pO] * .2).normalize().applyQuaternion(q2); dobra(c.om[0], c.co[0], c.mao[0], alvo, poloE, -1, kE); }
  // arma: a ponta segue `ar`; o fio, a direção em que ela se move
  c.kA = p[I.kA] * w; c.kS = p[I.kS] * w; c.ds = p[I.ds] * w; c.es = p[I.es] * w; const E = c.o.eixo, F = c.o.fio; if (c.kA > .002 && E) { fio.copy(eixo).sub(c.ex ||= eixo.clone()); { const g = p[I.gr] - (c.grA ?? p[I.gr]); c.grA = p[I.gr]; if (Math.abs(g) < 1.5) { fio.x += eixo.z * g; fio.z -= eixo.x * g; } } if (fio.lengthSq() > dt * dt * 9 && dt > 0) (c.ef ||= V()).lerp(fio.normalize(), .6).normalize(); else c.ef ||= V().set(0, 0, 1); c.ex.copy(eixo); if (c.o.canhota) c.ef.set(p[I.ae], p[I.ae + 1], p[I.ae + 2]).normalize(); v1.copy(eixo).applyQuaternion(q2); v2.copy(c.ef).applyQuaternion(q2); (c.eixoT ||= V()).copy(v1); giraDois(c.qA ||= Q(), E, F, v1.clone(), v2.clone()); }
  if (c.kS > .002) { v1.set(p[I.ae], p[I.ae + 1], p[I.ae + 2]).normalize().applyQuaternion(q2); v2.set(0, 1, 0).applyQuaternion(q2); giraDois(c.qS ||= Q(), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), v1.clone(), v2.clone()); }
  // o corpo inteiro por cima de tudo
  if (p[I.al]) b.position.y += p[I.al] * w;
  if (p[I.gr] || p[I.vi] || p[I.la]) { q1.setFromEuler(eu.set(p[I.vi], p[I.gr], p[I.la], 'YXZ')); if (w < 1) q1.slerp(q2.identity(), 1 - w); b.quaternion.premultiply(q1); }
}
