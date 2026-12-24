// O jeito de cada herói quando não está golpeando: como para, o que faz para passar o tempo, como leva a arma ao andar e correr, como freia e aterrissa.
import { clamp, lerp, amortece } from './ruido.js';
import { pose, clipe, avalia, soma, aplica, TAM, I } from './corpo.js';

const SO = { kB: 0, kP: 0, kT: 0 }, P2 = Math.PI * 2, volta = (K, b) => { K.push([K[0][2] ?? 4, { ...K[0][1] }, 1]); K[0].length = 2; return clipe(K, b); };
// passo: ajustes do andar comum (inclina, ginga, pula, torce, passada). para: a pose de parado, em volta. gestos: [chance de vir, clipe]. anda e corre: braços e arma. ba: quanto as mãos balançam
export const JEITOS = {
  teo: {
    passo: { inclina: 1.05, ginga: .8, pula: 1.2, torce: 1.1, passada: 1, quadril: .14 },
    para: volta([[0, { mD: [-.52, -.9, .16], ar: [-.2, -.86, .5], kE: 1, mE: [.46, -.74, .26], kS: .8, ae: [.75, 0, .66], ty: -.12, tx: .02, bg: -.1, cy: .2, bc: [-.015, -.012, 0], pE: [.05, 0, .1], pD: [-.07, 0, -.07] }, 3.6], [1.8, { bc: [-.015, -.004, 0], tx: -.015, mE: [.47, -.72, .26] }, 1]]),
    gestos: [
      clipe([[0, { mD: [-.4, -.4, .5], ar: [-.1, -.6, .8], ty: 0, pE: [.08, 0, .04], pD: [-.09, 0, 0] }], [.5, { mD: [-.05, -.52, .62], ar: [0, -1, .02], kE: 1, mE: [.06, -.46, .6], kS: 0, bg: 0, bc: [0, -.02, 0], tx: .1, cx: -.05 }, 1], [1.6, { cy: .7 }, 1], [2.4, {}, 1], [3.4, { cy: -.7 }, 1], [4.3, {}, 1], [5.2, { cy: 0, mD: [-.4, -.6, .4], ar: [-.1, -.8, .5], kE: .6 }, 1]]),
      clipe([[0, { mD: [-.5, -.8, .2], ar: [-.2, -.86, .5], pE: [.05, 0, .1], pD: [-.07, 0, -.07] }], [.45, { kE: 1, mE: [.3, .35, .45], cx: -.1, tx: -.05 }, 1], [.8, { mE: [.12, .72, .28], cx: .2 }, 1], [1, { mE: [.18, .66, .24] }], [1.2, { mE: [.1, .74, .28] }], [1.4, { mE: [.18, .66, .24] }], [1.6, { mE: [.1, .74, .28] }, 1], [2.2, { mE: [.45, -.7, .26], cx: 0, tx: 0 }, 1]]),
      clipe([[0, { mD: [-.5, -.7, .3], ar: [-.2, -.5, .8] }], [.5, { mD: [-.35, -.1, .75], ar: [-.1, 1, .2], tx: -.04, kE: 1, mE: [.4, -.6, .3], cx: -.12 }, 1], [1, { ar: [.55, .85, .1] }, 1], [1.5, { ar: [-.5, .85, .1] }, 1], [2.1, { ar: [0, 1, .1] }, 1], [2.7, { mD: [-.52, -.9, .16], ar: [-.2, -.86, .5], cx: 0 }, 1]])],
    freia: { mE: [.35, -.2, .7], kE: 1, kS: .7, mD: [-.75, -.4, .1], ar: [-.6, .3, .7] },
  },
  aurora: {
    passo: { inclina: .7, ginga: 1.5, pula: .95, torce: .85, passada: 1.03, quadril: .24 },
    para: volta([[0, { mD: [-.82, -.3, .3], ar: [-.04, 1, .02], ds: 0, kE: 1, mE: [.5, -.72, .02], pO: 1.5, bg: .14, ty: .02, tx: -.03, cy: -.12, bc: [.03, -.012, 0], pE: [.02, 0, -.02], pD: [-.1, 0, .12] }, 4.4], [2.2, { bc: [.036, -.005, 0], tx: -.05, cy: .06 }, 1]]),
    gestos: [
      clipe([[0, { mD: [-.6, -.1, .45], ar: [0, 1, 0], kE: 1, mE: [.5, -.72, .02], pO: 1.5, ds: -.15 }], [.35, { ar: [-.25, .95, .1] }, 1], [.55, { ar: [.95, .1, .2] }], [.75, { ar: [.1, -.95, .25] }], [.95, { ar: [-.95, .05, .2] }], [1.15, { ar: [0, .95, .25] }], [1.35, { ar: [.95, .1, .2] }], [1.55, { ar: [.1, -.95, .2] }], [1.75, { ar: [-.95, .05, .2] }], [2, { ar: [0, 1, .05], mD: [-.7, -.2, .4] }, 1], [2.25, { mD: [-.82, -.36, .3], ds: 0, bc: [0, -.03, 0] }, 1], [2.6, { bc: [0, 0, 0] }, 1]]),
      clipe([[0, { mD: [-.75, -.3, .3], ar: [0, 1, 0] }], [.6, { kE: 1, mE: [.2, .62, .4], pO: .8, tx: -.08, cx: -.15, bc: [0, .02, .03], cy: .3 }, 1], [1.8, { cy: -.5 }, 1], [2.6, {}, 1], [3.2, { mE: [.5, -.72, .02], cx: 0, tx: 0, cy: 0 }, 1]]),
      clipe([[0, { mD: [-.7, -.3, .35], ar: [0, 1, 0], kE: 1, mE: [.5, -.6, .1] }], [.5, { mD: [-.3, .5, .2], ar: [-1, .05, 0], cb: 1, co: .4, tz: 0 }, 1], [1, { mD: [-.36, .86, 0], tx: -.16, cx: -.15, bc: [0, .02, 0] }, 1], [1.5, { tz: .22 }, 1], [2.2, { tz: -.22 }, 1], [2.8, { tz: 0, mD: [-.6, 0, .3], ar: [-.3, 1, 0], cb: 0 }, 1], [3.3, { mD: [-.82, -.3, .3], ar: [0, 1, 0], tx: 0, cx: 0 }, 1]])],
    corre: { mD: [-.6, -.66, -.08], ar: [.1, .2, 1], ds: .1 }, ba: .16, freia: { mD: [-.8, -.2, .3], ar: [-.15, 1, -.1], kE: 1, mE: [.75, -.2, .2] },
  },
  lis: {
    passo: { inclina: 1.15, ginga: 1.25, pula: 1.5, torce: 1.1, passada: .9, quadril: .2, solta: 1 },
    para: volta([[0, { kE: 1, mE: [.5, -.94, .1], ar: [0, .5, .86], ae: [.2, -.86, .5], mD: [-.36, -.82, .1], po: .7, bg: -.12, ty: .1, cy: .1, tx: .01, bc: [-.03, -.012, 0], pE: [.05, 0, .14], pD: [-.01, 0, -.02] }, 3.2], [1.6, { bc: [-.034, -.002, 0], mE: [.5, -.92, .1] }, 1]]),
    gestos: [
      clipe([[0, { kE: 1, mE: [.4, -.8, .3], ar: [0, .5, .86], ae: [.2, -.86, .5], mD: [-.4, -.7, .2] }], [.6, { mD: [-.12, .6, .42], po: .9, bc: [0, .05, .03], pE: [.03, .05, .02], pD: [-.03, .05, -.02], tx: .06, cy: .5, cx: -.05 }, 1], [1.7, { cy: -.6 }, 1], [2.5, {}, 1], [3, { mD: [-.36, -.82, .1], bc: [0, -.03, 0], pE: [.05, 0, .1], pD: [-.03, 0, -.02], cy: 0, tx: 0 }, 1]]),
      clipe([[0, { kE: 1, mE: [.3, -.5, .6], ar: [0, .8, .5], ae: [.2, -.5, .86] }], [.5, { mE: [.12, -.22, .85], ar: [.5, .85, 0], ae: [0, -.2, 1], mD: [0, -.25, .6], cx: .2, ty: -.2 }, 1], [.9, { mD: [-.1, -.22, .35] }, 1], [1.05, { mD: [.02, -.25, .62] }, 1], [1.5, { mD: [-.1, -.22, .32] }, 1], [1.62, { mD: [.02, -.25, .62] }, 1], [2.3, { mE: [.5, -.9, .1], ar: [0, .5, .86], ae: [.2, -.86, .5], mD: [-.36, -.82, .1], cx: 0, ty: 0 }, 1]]),
      clipe([[0, { kE: 1, mE: [.5, -.8, .2], ar: [0, .5, .86], ae: [.2, -.86, .5], mD: [-.4, -.8, .1] }], [.4, { bc: [0, -.05, 0], tx: .05 }, 1], [.6, { al: .14, pE: [.03, -.05, 0], pD: [-.03, .12, -.2], mE: [.8, -.3, .1], mD: [-.8, -.3, .1], tx: -.05, tz: .1 }, 1], [.8, { al: 0, bc: [0, -.05, 0], pE: [.05, 0, .06], pD: [-.05, 0, -.04], tz: 0 }], [1, { al: .14, pE: [.03, .12, -.2], pD: [-.03, -.05, 0], tz: -.1 }, 1], [1.2, { al: 0, bc: [0, -.05, 0], pE: [.05, 0, .06], pD: [-.05, 0, -.04], tz: 0 }], [1.7, { mE: [.5, -.94, .1], mD: [-.36, -.82, .1], bc: [0, 0, 0], tx: 0 }, 1]])],
    corre: { kD: 0, ar: [.1, .3, .95], ae: [.35, -.9, .25] }, anda: { kD: 0, ar: [.05, .3, .95], ae: [.2, -.9, .35] }, freia: { mD: [-.7, 0, .2], kE: 1, mE: [.7, 0, .3], ar: [0, .4, .9], ae: [1, 0, 0] },
  },
  celeste: {
    passo: { inclina: .55, ginga: 1.15, pula: .45, torce: .75, passada: 1.12, quadril: .18 },
    para: volta([[0, { mD: [-.42, -.36, .6], ar: [-.05, 1, .04], ds: 0, kE: 1, mE: [.06, -.5, .5], pO: .3, bg: .1, ty: -.12, tx: -.02, cy: .1, bc: [.02, -.006, 0], pE: [.01, 0, .02], pD: [-.05, 0, .13] }, 5], [2.5, { bc: [.012, .004, 0], tx: -.04, cy: -.12, mD: [-.42, -.33, .6] }, 1]]),
    gestos: [
      clipe([[0, { mD: [-.42, -.3, .6], ar: [0, 1, 0] }], [.7, { mD: [-.3, .32, .6], ar: [.25, 1, .1], cx: -.28, tx: -.05, kE: 1, mE: [.2, .1, .75] }, 1], [1.6, { ar: [.1, 1, .16], mE: [.05, .5, .7] }, 1], [2.4, { mE: [.25, .55, .6] }, 1], [3.2, { mE: [.06, -.5, .5], mD: [-.42, -.36, .6], ar: [-.05, 1, .04], cx: 0, tx: 0 }, 1]]),
      clipe([[0, { gr: 0, mD: [-.5, -.2, .5], ar: [0, 1, 0], kE: 1, mE: [.4, -.4, .4] }], [.5, { al: .05, gr: .8, mD: [-.75, .15, .2], mE: [.8, .1, .1], pE: [.02, -.04, 0], pD: [-.02, .04, -.16] }], [1.3, { al: .12, gr: 5.4, tx: -.08 }], [1.8, { al: 0, gr: P2, pE: [.03, 0, .04], pD: [-.05, 0, -.03], bc: [0, -.03, 0], tx: .08 }, 1], [2.3, { mD: [-.42, -.36, .6], mE: [.06, -.5, .5], tx: 0, bc: [0, 0, 0] }, 1]]),
      clipe([[0, { mD: [-.45, -.4, .55], ar: [-.05, 1, .04] }], [.6, { kE: 1, mE: [.1, -.02, .3], cx: .18, cy: .2, tx: .05 }, 1], [1.2, { mE: [.08, .08, .28], cy: .35 }, 1], [2.6, { cy: -.2 }, 1], [3.1, { mE: [.06, -.5, .5], cx: 0, cy: 0, tx: 0 }, 1]])],
    corre: { mD: [-.66, -.42, -.12], ar: [-.3, .72, -.62], kE: .85, mE: [.72, -.5, -.3], kT: .35, tx: .14, cx: -.06 }, ba: .1, anda: { mD: [-.55, -.36, .4], ar: [-.08, 1, .05] }, freia: { mD: [-.6, .1, .5], ar: [-.1, 1, -.1], kE: 1, mE: [.6, .1, .5] },
  },
  caio: {
    passo: { inclina: 1.35, ginga: .8, pula: .8, torce: .55, passada: 1.06, quadril: .1, guarda: 1 },
    para: volta([[0, { es: 1, mD: [-.44, -.86, .12], po: .3, kE: 1, mE: [.36, -.8, .14], pO: .5, bg: .2, ty: -.14, cy: -.1, tx: .02, bc: [.03, -.014, 0], pE: [.01, 0, -.04], pD: [-.1, 0, .13] }, 4], [2, { bc: [.03, -.004, 0], tx: -.01 }, 1]]),
    pronto: volta([[0, { mD: [-.3, -.42, .62], ar: [.25, .1, 1], kE: 1, mE: [.5, -.6, .25], bg: -.3, ty: -.2, cy: .45, tx: .1, bc: [0, -.09, 0], pE: [.05, 0, .26], pD: [-.1, 0, -.22] }, 1.8], [.9, { bc: [0, -.075, 0], mD: [-.3, -.39, .62] }, 1]]),
    gestos: [
      clipe([[0, { es: 1, mD: [-.44, -.8, .2], kE: 1, mE: [.4, -.8, .2] }], [.6, { mD: [-.12, .95, .05], mE: [.12, .95, .05], tx: -.14, cx: -.25, bc: [0, .025, 0] }, 1], [1.2, { tz: .2 }, 1], [1.9, { tz: -.2 }, 1], [2.5, { tz: 0, mD: [-.5, .1, -.1], mE: [.5, .1, -.1] }, 1], [3, { mD: [-.44, -.86, .12], mE: [.36, -.8, .14], tx: 0, cx: 0, bc: [0, 0, 0] }, 1]]),
      clipe([[0, { es: 1, mD: [-.2, -.55, .32], ar: [.35, -.6, -.5], kE: 1, mE: [.3, -.7, .2] }], [.3, { tx: .1 }, 1], [.36, { es: 0, mD: [-.2, -.2, .7], ar: [.2, .5, .8] }], [.55, { mD: [-.5, -.05, .6], ar: [-.3, .9, .2] }, 1], [.75, { ar: [-.9, 0, .3] }], [.9, { ar: [0, -.95, .2] }], [1.05, { ar: [.9, .1, .3] }], [1.2, { ar: [-.1, .95, .2] }], [1.35, { ar: [-.9, 0, .3] }], [1.5, { ar: [0, -.95, .2] }], [1.65, { ar: [.8, .3, .3] }], [1.85, { ar: [0, 1, .1], tx: 0 }, 1], [2.3, { mD: [-.2, -.4, .5], ar: [.2, .1, .5] }, 1], [2.65, { es: 1, mD: [-.2, -.55, .32], ar: [.35, -.6, -.5], cx: .15 }, 1], [3.1, { mD: [-.44, -.86, .12], cx: 0 }, 1]]),
      clipe([[0, { es: 1, mD: [-.4, -.7, .3], kE: 1, mE: [.36, -.7, .3] }], [.5, { mD: [.22, -.5, .42], mE: [-.2, -.42, .5], po: .8, pO: .8, tx: -.04, cx: -.05, bc: [.02, 0, 0] }, 1], [1.6, { cy: .5 }, 1], [3, { cy: -.3, cx: .08 }, 1], [3.8, {}, 1], [4.4, { mD: [-.44, -.86, .12], mE: [.36, -.8, .14], cx: 0, cy: 0, tx: 0 }, 1]])],
    corre: { es: 1, mD: [-.55, -.62, -.62], kE: 1, mE: [.55, -.62, -.62], ar: [0, -1, 0] }, ba: .06, anda: { es: 1, kD: 0, kA: 0 }, correP: { mD: [-.62, -.6, -.6], ar: [-.3, -.12, -1], kE: 1, mE: [.55, -.62, -.62] }, andaP: { mD: [-.5, -.7, .3], ar: [-.25, -.35, .9] },
    freia: { es: 1, mD: [-.5, -.1, .4], kE: 1, mE: [.3, -.95, .5], ar: [0, -1, 0] },
  },
};
for (const id in JEITOS) { const J = JEITOS[id]; for (const k of ['anda', 'corre', 'andaP', 'correP']) if (J[k]) J[k] = pose({ ...SO, ...J[k] }); J.freia = pose({ tx: -.2, cx: .1, bc: [0, -.14, -.1], pE: [.04, 0, .42], pD: [-.06, 0, .02], ...J.freia }); }
const POUSO = pose({ kD: 0, kA: 0, kT: 0, bc: [0, 0, 0], pE: [.06, 0, .08], pD: [-.06, 0, -.08] });

const cam = () => ({ v: new Float32Array(TAM), w: 0 });
export class Jeito {
  constructor(id) { this.J = JEITOS[id]; this.L = cam(); this.t = Math.random() * 3; this.tg = 6 + Math.random() * 6; this.ge = null; this.wp = this.wm = this.wf = this.wc = 0; this.cai = 0; this.vA = 0; this.quente = 0; this.b = new Float32Array(TAM); this.wg = 0; this.tmp = new Float32Array(TAM); this.r = 0; }
  // devolve a camada { v, w } que fica por baixo dos golpes. e: o mesmo que anima recebe
  passo(c, dt, e, mao) {
    const J = this.J, L = this.L, v = e.vel || 0, chao = e.modo === 'chao', golpe = e.pose && e.pose.w > .5; this.t += dt; if (golpe) { this.quente = 3.2; this.ge = null; this.tg = 7; } else this.quente = Math.max(0, this.quente - dt); const pr = this.quente > 0 && J.pronto;
    const quieto = mao && chao && v < .35 && !e.fala && !e.acena; this.wp = amortece(this.wp, quieto ? 1 : 0, quieto ? 7 : 16, dt); if (this.wp < .004) this.wp = 0;
    // passatempo: de vez em quando, quem está parado faz alguma coisa
    if (quieto && this.wp > .9 && !golpe && !pr && !e.olha) { if (!this.ge && (this.tg -= dt) < 0) { let i = Math.random() * J.gestos.length | 0; if (i === this.r) i = (i + 1) % J.gestos.length; this.r = i; this.ge = { c: J.gestos[i], t: 0 }; } } else if (this.ge) { this.ge = null; this.tg = 5; }
    if (this.ge && (this.ge.t += dt) > this.ge.c.d) { this.ge = null; this.tg = 7 + Math.random() * 8; }
    const b = this.b; let w = 0; const mistura = (p, k) => { if (k > .002) w = soma(L.v, L.v, w, p, k); };
    if (w === 0 && this.wp > 0) { const q = pr ? J.pronto : J.para; avalia(q, this.t % q.d, b); this.kp = amortece(this.kp ?? 0, pr ? 1 : 0, 6, dt); if (J.pronto && this.kp > .01 && this.kp < .99) { avalia(pr ? J.para : J.pronto, this.t % (pr ? J.para : J.pronto).d, this.tmp); const k = pr ? this.kp : 1 - this.kp; for (let i = 0; i < TAM; i++) b[i] = this.tmp[i] + (b[i] - this.tmp[i]) * k; } if (this.ge) { const g = this.ge, k = clamp(Math.min(g.t, g.c.d - g.t) / .35), s = k * k * (3 - 2 * k); avalia(g.c, g.t, this.tmp); while (this.tmp[I.gr] > Math.PI) this.tmp[I.gr] -= P2; for (let i = 0; i < TAM; i++) b[i] += (this.tmp[i] - b[i]) * s; } mistura(b, this.wp); }
    // andando e correndo: só braços e arma, balançando com a passada
    const cc = clamp((v - 4) / 2.6), move = mao && chao && v > .35 && !e.fala; for (const [k, n, q] of [['wm', pr && J.andaP || J.anda, 1 - cc], ['wc', pr && J.correP || J.corre, cc]]) { this[k] = amortece(this[k], move && n ? q : 0, 9, dt); if (n && this[k] > .004) { b.set(n); const s = Math.sin(c.fase + .55) * (J.ba || 0) * clamp(v / 6); b[I.mD + 2] += s; b[I.mE + 2] -= s; b[I.mD + 1] += Math.abs(s) * .3; mistura(b, this[k]); } }
    // freada: corria e parou
    const mag = e.mag ?? 1; if (move && this.vA > 6.4 && mag < .1 && !(this.tf > 0)) this.tf = .34; this.vA = amortece(this.vA, v, v > this.vA ? 5 : 14, dt); if (this.tf > 0) this.tf -= dt; this.wf = amortece(this.wf, this.tf > 0 && mao && chao && mag < .3 ? 1 : 0, 16, dt); mistura(J.freia, this.wf);
    // aterrissagem: joelhos cedem e voltam
    if (this.cai > .01 && chao) { this.cai *= Math.exp(-7.5 * dt); const k = clamp(this.cai); b.set(POUSO); b[I.bc + 1] = -.3 * k; b[I.kT] = .5 * k; b[I.tx] = .4 * k; b[I.kP] = v < 1.2 ? 1 : 0; mistura(b, clamp(k * 3)); } else if (!chao) this.cai = 0;
    L.w = w; return L;
  }
}
// ajusta a passada comum ao jeito de cada um (chamado por gente.js com a pose P quase pronta)
export function passada(j, P, s, cc) { P.tx *= j.inclina; P.bz *= j.ginga; P.by *= j.pula; P.ty *= j.torce; P.bg = -j.quadril * s * lerp(.8, 1, cc); P.ty -= P.bg; P.cy += -(P.ty + P.bg) * .8; P.cx -= (j.inclina - 1) * .2; }
