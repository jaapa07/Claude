// Poses do esqueleto. POSES é a base; JEITO dá a cada herói sua postura e seu modo de golpear.
import { P0, LOOKS } from './elenco.js';
const TAU = Math.PI * 2, N = 8;
const P = Math.PI;
export const POSES = {
  idle: { hy: 3, ax: 9, bx: -8, lean: .1, rx: 7, ry: 9, lx: 9, ly: 8, w: -.55, ang: 1, head: -.05 }, idleB: { hy: 4.4, ax: 9, bx: -8, lean: .13, rx: 7, ry: 10, lx: 9, ly: 9, w: -.5, ang: 1, head: -.04, wave: 2 },
  w1: { hy: 3, ax: 10, bx: -10, lean: -.14, rx: -12, ry: -10, lx: 11, ly: 5, w: -2.5, ang: 1, wave: 2, sk: -2 }, s1: { hx: 5, hy: 7, ax: 18, bx: -13, lean: .38, rx: 18, ry: 6, lx: -9, ly: 11, w: .42, ang: 1, yell: 1, wave: -4, sk: 6, toeb: .5 }, f1: { hx: 5, hy: 7, ax: 18, bx: -12, lean: .34, rx: 5, ry: 17, lx: -8, ly: 11, w: 1.3, ang: 1, wave: -2, sk: 4, toeb: .5 },
  w2: { hx: 3, hy: 6, ax: 15, bx: -10, lean: .22, rx: -9, ry: 15, lx: 12, ly: 6, w: 2.5, ang: 1, sk: 1 }, s2: { hx: 5, hy: 3, ax: 17, bx: -12, lean: .08, rx: 16, ry: -9, lx: -10, ly: 8, w: -.75, ang: 1, yell: 1, wave: -4, sk: 6, toeb: .6 }, f2: { hx: 5, hy: 3, ax: 17, bx: -11, lean: -.02, rx: 6, ry: -18, lx: -9, ly: 9, w: -1.8, ang: 1, wave: -1, sk: 3, toeb: .4 },
  w3: { hx: -4, hy: 8, ax: 10, bx: -13, lean: -.05, rx: -16, ry: 4, lx: 15, ly: 2, w: -.1, ang: 1, wave: 3, sk: -2 }, s3: { hx: 11, hy: 11, ax: 25, bx: -17, lean: .55, rx: 20, ry: 1, lx: -14, ly: 5, w: .02, ang: 1, yell: 1, wave: -5, sk: 9, toeb: .8 }, f3: { hx: 10, hy: 10, ax: 25, bx: -15, lean: .48, rx: 18, ry: 4, lx: -12, ly: 7, w: .12, ang: 1, wave: -2, sk: 6, toeb: .7 },
  guard: { hy: 7, ax: 9, bx: -11, lean: -.06, rx: 13, ry: 5, lx: 12, ly: 4, w: -1.75, ang: 1, head: .08 }, hurt: { hx: -4, hy: 5, ax: 9, bx: -5, lean: -.42, head: -.2, rx: -8, ry: 12, lx: -5, ly: 14, w: 2.2, shut: 1, yell: 1, wave: 5, sk: -6 },
  jump: { hy: -2, ax: 7, ay: -11, bx: -7, by: -3, lean: .08, rx: 13, ry: -4, lx: -9, ly: 4, w: -1, ang: 1, wave: 5, sk: -3, toe: .3, toeb: .7 }, fall: { hy: -1, ax: 6, ay: -6, bx: -8, by: -6, lean: .14, rx: 12, ry: -10, lx: -10, ly: -5, w: -1.3, ang: 1, wave: 7, sk: -5, toe: .3, toeb: .6 },
  cast: { hy: 1, ax: 6, bx: -6, lean: -.04, rx: 10, ry: -4, lx: 12, ly: -1, w: -P / 2, shut: 1, wave: 4, sk: 3 }, castB: { hy: 0, ax: 6, bx: -6, lean: -.06, rx: 10, ry: -7, lx: 12, ly: -4, w: -P / 2, shut: 1, wave: -3, sk: 5 },
  win: { ax: 5, bx: -5, lean: -.05, rx: 7, ry: -17, lx: -6, ly: 13, w: -P / 2 - .15, happy: 1, shut: 1, wave: 3 }, dead: { hx: 0, hy: 21, ax: 17, bx: -10, ay: 0, lean: .7, head: .5, rx: 14, ry: 15, lx: 12, ly: 14, w: .3, shut: 1, sk: 2, toeb: 1.1 },
};
export const mix = (a, b, t) => { const r = {}; a = { ...P0, ...a }; b = { ...P0, ...b }; for (const k in P0) r[k] = a[k] === null || b[k] === null ? (t < .5 ? a[k] : b[k]) : a[k] + (b[k] - a[k]) * t; for (const k of ['shut', 'yell', 'happy', 'ang']) r[k] = t < .5 ? a[k] : b[k]; return r; };

function walk(v, i, run) {
  const f = i / N * TAU, s = Math.sin, c = Math.cos; if (v !== 's') { const l = Math.max(0, s(f)), m = Math.max(0, -s(f)), q = c(f); return { hy: -Math.abs(s(f)) * 1.6 + 1, ax: 0, ay: -l * 6 + q * 1.4, bx: 0, by: -m * 6 - q * 1.4, rx: 5, ry: 16.4 + q * 2.4, lx: 5, ly: 16.4 - q * 2.4, wave: s(f * 2) * 1.4, head: s(f) * .03, sk: s(f) * .8 }; }
  const R = run ? 1.75 : 1, foot = p => [c(p) * 10 * R + (run ? -1 : 0), -Math.max(0, s(p)) * (run ? 12 : 6), Math.max(0, s(p)) * (run ? .9 : .45)], A = foot(-f), B = foot(-f + P);
  return { hy: (run ? 3 : 1) - Math.abs(s(f)) * (run ? 4 : 2), hx: run ? 2 : 0, ax: A[0], ay: A[1], toe: A[2], bx: B[0], by: B[1], toeb: B[2], lean: run ? .34 : .06, head: run ? -.12 : 0, rx: run ? -11 + c(f) * 4 : -c(f) * 8 + 1, ry: run ? 9 : 16, lx: c(f) * 8 * R + 2, ly: run ? 11 : 16, wave: s(f * 2) * (run ? 3 : 1.6) - (run ? 2 : 0), sk: run ? 5 : 1.4 + s(f), ang: run ? 1 : 0, w: run ? 2.75 + s(f * 2) * .06 : null };
}
const pi = Math.PI, lanca = { ang: 1 };
export const JEITO = {
  sigrun: {
    idle: { hy: 3.4, ax: 10, bx: -9, lean: .08, rx: -2, ry: 11, lx: 13, ly: 7, w: .12, ang: 1, head: -.04 }, idleB: { hy: 4.6, ax: 10, bx: -9, lean: .1, rx: -2, ry: 12, lx: 13, ly: 8, w: .1, ang: 1, head: -.03, wave: 2 },
    w1: { hx: -4, hy: 5, ax: 9, bx: -12, lean: -.1, rx: -15, ry: 6, lx: 12, ly: 3, w: -.04, ang: 1, wave: 2, sk: -2 }, s1: { hx: 7, hy: 8, ax: 21, bx: -14, lean: .42, rx: 19, ry: 2, lx: -12, ly: 8, w: .02, ang: 1, yell: 1, wave: -4, sk: 7, toeb: .6 }, f1: { hx: 6, hy: 7, ax: 21, bx: -13, lean: .34, rx: 10, ry: 5, lx: -8, ly: 10, w: -.1, ang: 1, wave: -2, sk: 4, toeb: .5 },
    w2: { hx: 2, hy: 6, ax: 15, bx: -10, lean: .2, rx: -8, ry: 14, lx: 10, ly: 9, w: 1.1, ang: 1, sk: 1 }, s2: { hx: 5, hy: 2, ax: 16, bx: -12, lean: .02, rx: 14, ry: -9, lx: -8, ly: 9, w: -.8, ang: 1, yell: 1, wave: -4, sk: 6, toeb: .6 }, f2: { hx: 4, hy: 2, ax: 16, bx: -11, lean: -.06, rx: 5, ry: -16, lx: -8, ly: 9, w: -1.7, ang: 1, wave: -1, sk: 3 },
    guard: { hy: 7, ax: 9, bx: -11, lean: -.08, rx: 10, ry: 6, lx: 14, ly: -2, w: -1.15, ang: 1, head: .08 }, win: { ax: 4, bx: -4, lean: -.04, rx: 11, ry: 4, lx: -6, ly: 13, w: -pi / 2, happy: 1, shut: 1, wave: 3 },
  },
  iara: {
    idle: { hy: 1, ax: 5, bx: -5, lean: .03, rx: 10, ry: 7, lx: 7, ly: 10, w: -1.32, ang: 1 }, idleB: { hy: 1.8, ax: 5, bx: -5, lean: .05, rx: 10, ry: 8, lx: 7, ly: 11, w: -1.28, ang: 1, wave: 2 },
    cast: { hy: -.5, ax: 5, bx: -6, lean: -.06, rx: 12, ry: -7, lx: 13, ly: 0, w: -1.2, shut: 1, wave: 5, sk: 4 }, castB: { hy: -1.5, ax: 5, bx: -6, lean: -.08, rx: 12, ry: -10, lx: 13, ly: -3, w: -1.25, shut: 1, wave: -4, sk: 6, toeb: .3 }, guard: { hy: 6, ax: 7, bx: -9, lean: -.12, rx: 12, ry: 3, lx: 12, ly: 9, w: -1.5, shut: 1, head: .1 },
  },
  anubis: {
    idle: { hy: 6.4, ax: 13, bx: -11, lean: .17, rx: -9, ry: 9, lx: 14, ly: 3, w: 2.75, ang: 1, head: -.1 }, idleB: { hy: 7.6, ax: 13, bx: -11, lean: .2, rx: -9, ry: 10, lx: 14, ly: 4, w: 2.8, ang: 1, head: -.1, wave: 2 },
    w1: { hx: -1, hy: 8, ax: 13, bx: -12, lean: .02, rx: -14, ry: -6, lx: 14, ly: 4, w: -2.7, ang: 1, wave: 2, sk: -2 }, win: { ax: 5, bx: -5, lean: 0, rx: 5, ry: 10, lx: 3, ly: 9, w: .9, wave: 2 },
  },
  teo: { win: { ax: 6, bx: -6, lean: -.08, rx: 8, ry: -18, lx: -7, ly: 12, w: -pi / 2 - .1, happy: 1, yell: 1, wave: 4 } },
};
const de = (id, n) => JEITO[id]?.[n] || POSES[n] || JEITO[id]?.idle || POSES.idle;
/** nome do quadro → [vista, pose]. "~" no fim: olhos fechados */
export function pose(id, k) {
  let m, v = 's', o, pisca = k.endsWith('~'); if (pisca) k = k.slice(0, -1); const L = LOOKS[id];
  if (m = /^([dus])_(\d)$/.exec(k)) { v = m[1]; const t = Math.sin(m[2] / 6 * TAU), f = v !== 'u' && L.fica || {}; o = { hy: .5 + t * .7, wave: t * 1.5, ax: v === 's' ? 4 : 0, bx: v === 's' ? -3.4 : 0, rx: v === 's' ? 1 : 5, lx: v === 's' ? 4 : 5, ry: 17, ly: 17, sk: t * .4, head: Math.sin(m[2] / 6 * TAU - .8) * .02, ...f }; o.ry += t * .6; o.ly += t * .6; }
  else if (m = /^([dus])\.(\d)$/.exec(k)) { v = m[1]; o = walk(v, +m[2]); if (L.fica?.w !== undefined && v !== 'u') o = { ...o, rx: L.fica.rx, ry: L.fica.ry, w: L.fica.w }; }
  else if (m = /^run(\d)$/.exec(k)) { o = walk('s', +m[1], 1); if (id === 'iara') o = { ...o, rx: 9, ry: 8, w: -.95 + o.w * 0, lean: .24 }; }
  else if (m = /^(\w+)>(\w+):(\d)$/.exec(k)) o = mix(de(id, m[1]), de(id, m[2]), m[3] / 4); else o = de(id, k);
  return [v, pisca ? { ...o, shut: 1 } : o];
}
