// Inimigos egípcios e nórdicos. Todos olham para +x, têm uns 1,7 de altura e são simétricos ou espelhados no mundo.js.
(function () {
'use strict';
const T = THREE, { C, geo, mat4, mats } = Arte;
const OURO = [C('#b8741a'), C('#ffd65a')], LAPIS = [C('#123a86'), C('#2f7fe0')], FAIXA = [C('#a8946a'), C('#f3e6c0')], PRETO = [C('#0d0b12'), C('#3a3546')], ACO = [C('#3c464e'), C('#b9c6cf')], RUBRO = [C('#7d1016'), C('#e8382a')], COURO = [C('#3a2113'), C('#8a5530')], PELE = [C('#c07a52'), C('#f0b58a')], GELO = [C('#5d86a8'), C('#e6f6ff')], MORTO = [C('#4a6a72'), C('#9cc4c4')];
const B = (m, x, y, z, a, b, c, k, rx = 0, ry = 0, rz = 0) => Bola(m, x, y, z, a, b, c, k[0], k[1], rx, ry, rz);
const cx = (m, x, y, z, a, b, c, k, rx = 0, ry = 0, rz = 0) => m.add(geo.bloco(.1), mat4(x, y, z, rx, ry, rz, a, b, c), k[0], k[1]);
const cn = (m, x, y, z, a, b, c, k, rx = 0, ry = 0, rz = 0) => m.add(geo.cone(7), mat4(x, y, z, rx, ry, rz, a, b, c), k[0], k[1]);
const cl = (m, x, y, z, a, b, c, k, rx = 0, ry = 0, rz = 0, t = 1) => m.add(geo.cil(t, 10), mat4(x, y, z, rx, ry, rz, a, b, c), k[0], k[1]);
const anel = (m, x, y, z, r, g, k, rx = Math.PI / 2, rz = 0) => m.add(geo.toro(g), mat4(x, y, z, rx, 0, rz, r), k[0], k[1]);
const olhos = (m, x, y, z, r, cor) => { for (const s of [-1, 1]) Bola(m, x, y, z * s, r, r * .8, r, cor, cor) };

// cada receita: corpo(m), luz(m) para o que brilha, perna e braço (repetidos dos dois lados), arma no braço da frente
const RECEITA = {
  mumia: { quadril: .52, ombro: [.05, 1.02, .34], bracoZ: 1.35, passo: .55,
    corpo(m) { cl(m, 0, .78, 0, .33, .62, .27, FAIXA, 0, 0, 0, 1.1); B(m, .03, 1.38, 0, .33, .36, .32, FAIXA); for (let i = 0; i < 9; i++) { const y = .54 + i * .13, r = y > 1.1 ? .335 * Math.sqrt(Math.max(.1, 1 - Math.pow((y - 1.38) / .4, 2))) : .345; if (i !== 6) anel(m, .02, y, 0, r, .1, [C('#8a764e'), C('#fff4d4')], Math.PI / 2 + (i % 2 ? .22 : -.18), .1) } B(m, .25, 1.36, 0, .13, .09, .24, [C('#1a120c'), C('#1a120c')]); for (const z of [-1, 1]) cx(m, -.3 - z * .05, .95 + z * .25, z * .16, .5, .1, .03, FAIXA, 0, z * .3, .35 + z * .3); cx(m, .3, .98, 0, .1, .16, .2, OURO) },
    luz(m) { olhos(m, .35, 1.37, .11, .062, C('#8dff4a').multiplyScalar(2)) }, perna(m) { cl(m, 0, -.24, 0, .13, .5, .13, FAIXA); anel(m, 0, -.2, 0, .13, .2, [C('#8a764e'), C('#fff4d4')]); B(m, .08, -.47, 0, .19, .09, .13, FAIXA) }, braco(m) { cl(m, 0, -.26, 0, .1, .5, .1, FAIXA); anel(m, 0, -.3, 0, .1, .25, [C('#8a764e'), C('#fff4d4')]); B(m, 0, -.54, 0, .12, .13, .12, FAIXA) } },
  anubis: { quadril: .62, ombro: [0, 1.22, .38], bracoZ: .25, passo: .4,
    corpo(m) { cl(m, 0, 1, 0, .36, .55, .27, PRETO, 0, 0, 0, 1.25); cl(m, 0, .62, 0, .4, .4, .32, [C('#d8c9a0'), C('#fff8e4')], 0, 0, 0, .72); cx(m, .33, .55, 0, .06, .42, .16, LAPIS); anel(m, 0, .8, 0, .31, .16, OURO); anel(m, .02, 1.26, 0, .32, .3, OURO); anel(m, .02, 1.22, 0, .4, .16, LAPIS);
      B(m, .04, 1.62, 0, .25, .26, .23, PRETO); B(m, .34, 1.55, 0, .27, .1, .11, PRETO, 0, 0, -.12); B(m, .58, 1.53, 0, .06, .05, .06, [C('#000'), C('#222')]); for (const z of [-1, 1]) { cn(m, -.04, 2.04, z * .13, .1, .62, .07, PRETO, z * .1, 0, .06); cn(m, .01, 2, z * .15, .05, .42, .05, OURO, z * .1, 0, .06); cx(m, -.05, 1.38, z * .25, .2, .62, .1, LAPIS, z * -.12); for (let i = 0; i < 3; i++) cx(m, -.05, 1.2 + i * .18, z * .262, .22, .06, .1, OURO, z * -.12) } },
    luz(m) { olhos(m, .2, 1.66, .16, .055, C('#ffb52a').multiplyScalar(2.2)) }, perna(m) { cl(m, 0, -.28, 0, .11, .56, .11, PRETO); anel(m, 0, -.42, 0, .11, .3, OURO); B(m, .1, -.57, 0, .2, .07, .12, PRETO) }, braco(m) { cl(m, 0, -.26, 0, .09, .52, .09, PRETO); anel(m, 0, -.12, 0, .1, .3, OURO); anel(m, 0, -.44, 0, .1, .3, OURO); B(m, 0, -.56, 0, .11, .11, .11, PRETO) },
    arma(m) { cl(m, .05, -.2, .02, .035, 2.3, .035, OURO, 0, 0, -.25); cx(m, .34, .94, .02, .34, .1, .1, OURO, 0, 0, .3); cn(m, .3, 1.12, .02, .1, .35, .06, LAPIS, 0, 0, -.25) } },
  draugr: { quadril: .55, ombro: [.02, 1.1, .38], bracoZ: .9, passo: .5,
    corpo(m) { cl(m, 0, .86, 0, .36, .6, .29, [C('#2b2f33'), C('#5d6a70')], 0, 0, 0, 1.1); for (let i = 0; i < 4; i++) cx(m, .3, .74 + i * .12, 0, .07, .045, .36, MORTO); cx(m, 0, .56, 0, .74, .16, .6, COURO); B(m, .04, 1.42, 0, .28, .3, .27, MORTO); cx(m, .2, 1.24, 0, .22, .1, .26, MORTO); for (let i = 0; i < 4; i++) cn(m, .24, 1.16 - (i % 2) * .05, -.12 + i * .08, .05, .3, .05, GELO, Math.PI); B(m, .01, 1.58, 0, .33, .32, .32, [C('#4a3a34'), C('#a88f7c')]); cn(m, .01, 1.95, 0, .05, .22, .05, ACO); for (const z of [-1, 1]) cn(m, -.02, 1.84, z * .3, .07, .34, .07, FAIXA, z * .8); anel(m, .01, 1.56, 0, .3, .14, COURO); cx(m, .31, 1.48, 0, .05, .24, .07, ACO); for (const z of [-1, 1]) for (let i = 0; i < 3; i++) cn(m, -.1 - i * .07, 1.28 + i * .05, z * (.36 - i * .05), .08, .38, .08, GELO, z * .7, 0, .5) },
    luz(m) { olhos(m, .28, 1.46, .11, .06, C('#ff5a2a').multiplyScalar(2.2)) }, perna(m) { cl(m, 0, -.24, 0, .12, .5, .12, COURO); B(m, .08, -.49, 0, .2, .09, .13, COURO) }, braco(m) { cl(m, 0, -.26, 0, .09, .5, .09, MORTO); anel(m, 0, -.4, 0, .1, .28, COURO); B(m, 0, -.55, 0, .11, .11, .11, MORTO) },
    arma(m) { cx(m, .5, -.56, 0, .95, .13, .035, ACO); cx(m, .02, -.56, 0, .07, .34, .1, COURO) } },
  viking: { quadril: .5, ombro: [0, 1.08, .46], bracoZ: .35, passo: .45,
    corpo(m) { B(m, 0, .84, 0, .46, .46, .42, COURO); cx(m, 0, .62, 0, .9, .15, .78, [C('#1c120c'), C('#4a2c1a')]); cx(m, .43, .62, 0, .08, .2, .2, OURO); for (let i = 0; i < 9; i++) { const a = i * .7; B(m, Math.cos(a) * .36, 1.16, Math.sin(a) * .38, .17, .13, .17, [C('#8d8478'), C('#e6ddd0')]) } B(m, .06, 1.42, 0, .29, .29, .28, PELE); B(m, .35, 1.4, 0, .1, .08, .09, PELE); B(m, .24, 1.2, 0, .24, .34, .27, RUBRO, 0, 0, .25); for (const z of [-1, 1]) { B(m, .32, 1.31, z * .1, .11, .07, .13, RUBRO, z * .3); cn(m, .28, .86, z * .09, .08, .34, .08, RUBRO, Math.PI); cx(m, .31, 1.54, z * .12, .06, .06, .16, RUBRO, z * -.3) }
      m.add(geo.cil(.45, 12), mat4(.02, 1.7, 0, 0, 0, 0, .33, .3, .32), ...ACO); anel(m, .02, 1.56, 0, .32, .16, OURO); for (const z of [-1, 1]) { cl(m, 0, 1.7, z * .38, .1, .26, .1, FAIXA, z * 1.3, 0, 0, .8); cn(m, 0, 1.92, z * .52, .08, .44, .08, FAIXA, z * .15) } },
    luz(m) { olhos(m, .32, 1.48, .11, .04, C('#fff')) }, perna(m) { cl(m, 0, -.22, 0, .15, .46, .15, [C('#26303a'), C('#5a6b7a')]); B(m, .08, -.45, 0, .22, .1, .15, COURO) }, braco(m) { cl(m, 0, -.24, 0, .12, .46, .12, PELE); anel(m, 0, -.36, 0, .12, .25, OURO); B(m, 0, -.5, 0, .13, .13, .13, PELE) },
    arma(m) { cl(m, .1, -.5, 0, .04, 1.5, .04, COURO, 0, 0, -1.2); cx(m, .7, -.26, 0, .16, .3, .1, ACO, 0, 0, .37); B(m, .8, -.08, 0, .32, .13, .04, ACO, 0, 0, .37) },
    escudo(m) { m.add(geo.cil(1, 18), mat4(.1, -.42, 0, 0, 0, -Math.PI / 2, .52, .08, .52), ...RUBRO); for (const a of [0, Math.PI / 2]) cx(m, .16, -.42, 0, .03, .16, 1, [C('#e0d2ac'), C('#fff4d4')], a); anel(m, .1, -.42, 0, .52, .1, ACO, 0); B(m, .18, -.42, 0, .12, .14, .14, ACO) } }
};
// cobra naja: enrolada num vaso, incha o capuz antes de cuspir
function cobra(k) {
  const VS = [C('#1f5a3a'), C('#8fce4a')], BG = [C('#b8a04a'), C('#fff0b0')]; k.add(Peca(m => { for (let i = 0; i < 3; i++) m.add(geo.toro(.3), mat4(0, .18 + i * .24, 0, Math.PI / 2, 0, 0, .52 - i * .12, .52 - i * .12, .62), ...(i % 2 ? BG : VS)) }, mats.ator));
  const p = new T.Group(); p.add(Peca(m => { for (let i = 0; i < 6; i++) B(m, Math.sin(i * .8) * .09, i * .14, 0, .17, .14, .17, i % 2 ? VS : [C('#2c7a48'), C('#a8de5a')]); B(m, .02, .86, 0, .13, .42, .46, VS); B(m, .12, .84, 0, .08, .34, .3, BG); for (const z of [-1, 1]) B(m, .02, .92, z * .3, .15, .09, .09, OURO); B(m, .16, 1.24, 0, .27, .17, .2, VS); cx(m, .38, 1.16, 0, .2, .05, .16, BG); cn(m, .4, 1.1, .06, .03, .14, .03, [C('#fff'), C('#fff')], Math.PI); cn(m, .4, 1.1, -.06, .03, .14, .03, [C('#fff'), C('#fff')], Math.PI) }, mats.ator), Peca(m => olhos(m, .27, 1.29, .13, .05, C('#ff4a2a').multiplyScalar(2.2)), mats.luz)); p.position.y = .5; k.add(p);
  return (t, g) => { const a = g ? g.av : 0, c = g && g.u < .12 ? 1 : 0; p.rotation.z = Math.sin(t * 2) * .1 + a * .35 - c * .5; p.scale.set(1, 1 + Math.sin(t * 2.4) * .04, 1 + a * .5) };
}
// corvo: mergulha batendo asas
function corvo(k) {
  const NG = [C('#0c1018'), C('#3f4a66')]; k.add(Peca(m => { B(m, 0, .6, 0, .48, .27, .25, NG, 0, 0, .15); B(m, .42, .82, 0, .23, .21, .2, NG); cn(m, .74, .78, 0, .08, .38, .08, [C('#8a6a2a'), C('#ffcf5a')], 0, 0, -1.7); for (let i = -1; i < 2; i++) cx(m, -.62, .55, i * .1, .5, .05, .13, NG, 0, i * -.25, .2); for (const z of [-1, 1]) cn(m, .05, .28, z * .1, .04, .26, .04, OURO, Math.PI) ; for (let i = 0; i < 4; i++) cn(m, .3 - i * .1, 1.02 - i * .03, 0, .05, .24, .05, NG, 0, 0, .7) }, mats.ator), Peca(m => olhos(m, .54, .88, .14, .05, C('#5ff0ff').multiplyScalar(2)), mats.luz));
  const as = [-1, 1].map(z => { const g = new T.Group(); g.add(Peca(m => { for (let i = 0; i < 5; i++) cx(m, .12 - i * .13, -.02 * i, z * (.55 - i * .03 + (i < 2 ? .1 : 0)), .17, .05, .95 - i * .12, NG, 0, z * (.1 + i * .14)) }, mats.ator)); g.position.set(0, .74, z * .15); k.add(g); return g });
  return t => as.forEach((g, i) => g.rotation.x = (i ? -1 : 1) * (.15 + Math.sin(t * 11) * .75));
}
window.Projetil = {
  viking(m) { cl(m, 0, 0, 0, .05, 1.1, .05, COURO); cx(m, 0, .42, 0, .2, .3, .12, ACO); B(m, .22, .42, 0, .3, .34, .05, ACO); B(m, -.16, .42, 0, .14, .2, .05, ACO) },
  cobra(m) { Bola(m, 0, 0, 0, .3, .26, .26, C('#6fe02a').multiplyScalar(1.5), C('#e6ff8a').multiplyScalar(1.7)); Bola(m, .28, .05, 0, .16, .14, .14, C('#6fe02a').multiplyScalar(1.5), C('#e6ff8a').multiplyScalar(1.5)) },
  anubis(m) { cl(m, -1.1, 0, 0, .05, 2.2, .05, OURO, 0, 0, Math.PI / 2); cn(m, .15, 0, 0, .16, .7, .09, [C('#8fb8ff'), C('#fff')], 0, 0, -Math.PI / 2); cx(m, -.2, 0, 0, .12, .34, .12, LAPIS) }
};
// lobo de gelo e escaravelho têm corpo próprio
function lobo(k) {
  k.add(Peca(m => { B(m, -.1, .72, 0, .56, .3, .27, GELO); B(m, .3, .82, 0, .33, .34, .3, GELO); B(m, .62, 1.04, 0, .27, .25, .24, GELO); B(m, .9, .97, 0, .22, .11, .12, GELO); B(m, 1.1, 1, 0, .055, .05, .06, PRETO); for (const z of [-1, 1]) { cn(m, .52, 1.36, z * .14, .09, .32, .07, GELO, z * .15); cn(m, .86, .84, z * .07, .03, .12, .03, [C('#fff'), C('#fff')], Math.PI) } for (let i = 0; i < 7; i++) cn(m, .38 - i * .15, 1.08 - i * .025, (i % 2 - .5) * .14, .08, .36, .08, [C('#6fa8d0'), C('#fff')], 0, 0, .7) }, mats.ator));
  k.add(Peca(m => olhos(m, .8, 1.1, .14, .05, C('#ff5a2a').multiplyScalar(2.2)), mats.luz));
  const p = [[.34, 1], [.34, -1], [-.42, 1], [-.42, -1]].map(([x, z], i) => { const g = new T.Group(); g.add(Peca(m => { cl(m, 0, -.25, 0, .085, .52, .085, GELO, 0, 0, 0, 1.3); B(m, .06, -.5, 0, .14, .07, .1, GELO) }, mats.ator)); g.position.set(x, .56, z * .17); k.add(g); return g });
  const r = new T.Group(); r.add(Peca(m => { B(m, -.28, .08, 0, .36, .14, .14, GELO, 0, 0, -.35); cn(m, -.62, .24, 0, .12, .3, .12, [C('#6fa8d0'), C('#fff')], 0, 0, 1.2) }, mats.ator)); r.position.set(-.6, .82, 0); k.add(r);
  return t => { p.forEach((g, i) => g.rotation.z = Math.sin(t * 11 + (i === 0 || i === 3 ? 0 : 2.4)) * .75); r.rotation.y = Math.sin(t * 7) * .4 };
}
function escaravelho(k) {
  k.add(Peca(m => { B(m, -.08, .6, 0, .5, .34, .42, LAPIS); B(m, .4, .6, 0, .22, .24, .3, [C('#0d5a6a'), C('#35d0c0')]); cx(m, -.1, .93, 0, .72, .04, .05, OURO); anel(m, .24, .62, 0, .33, .12, OURO, 0, 0); for (let i = 0; i < 5; i++) cn(m, .64, .62, -.2 + i * .1, .045, .24, .045, OURO, 0, 0, -1.5 + Math.abs(i - 2) * .1); for (const z of [-1, 1]) for (let i = 0; i < 3; i++) cl(m, .22 - i * .28, .28, z * .32, .035, .42, .035, OURO, z * -.7) ; B(m, .62, .98, 0, .2, .2, .2, OURO) }, mats.ator));
  k.add(Peca(m => { olhos(m, .54, .62, .2, .075, C('#ff5a2a').multiplyScalar(2.2)); Bola(m, .62, .98, .05, .17, .17, .19, C('#ffb52a').multiplyScalar(1.6), C('#fff0a0').multiplyScalar(1.8)) }, mats.luz));
  const as = [-1, 1].map(z => { const g = new T.Group(); g.add(Peca(m => { for (let i = 0; i < 4; i++) B(m, -.16 - i * .1, .02 * i, z * (.62 - i * .1), .13, .03, .6 - i * .1, i % 2 ? OURO : [C('#1f8f9a'), C('#6ff0e0')], 0, z * -.35 * i) }, mats.ator)); g.position.set(0, .85, z * .1); k.add(g); return g });
  return t => as.forEach((g, i) => g.rotation.x = (i ? -1 : 1) * (.25 + Math.sin(t * 26) * .6));
}
window.Personagem = function (tipo, k) {
  if (tipo === 'lobo') return lobo(k); if (tipo === 'cobra') return cobra(k); if (tipo === 'corvo') return corvo(k); if (tipo === 'escaravelho') return escaravelho(k); const r = RECEITA[tipo]; if (!r) return null;
  const c = new T.Group(); c.add(Peca(r.corpo, mats.ator), Peca(r.luz, mats.luz)); k.add(c);
  const pr = [-1, 1].map(z => { const g = new T.Group(); g.add(Peca(r.perna, mats.ator)); g.position.set(0, r.quadril, z * .17); k.add(g); return g });
  let arma = null; const br = [-1, 1].map(z => { const g = new T.Group(); g.add(Peca(m => { r.braco(m) }, mats.ator)); if (z > 0 && r.arma) { arma = Peca(r.arma, mats.ator); g.add(arma) } if (z < 0 && r.escudo) g.add(Peca(r.escudo, mats.ator)); g.position.set(r.ombro[0], r.ombro[1], z * r.ombro[2]); c.add(g); return g });
  return (t, gp) => { const f = t * 6; let av = 0; if (arma && gp) { av = gp.av; arma.visible = !(gp.r > 0 || gp.k > 0) } pr.forEach((g, i) => g.rotation.z = Math.sin(f + i * Math.PI) * r.passo); br.forEach((g, i) => { g.rotation.z = r.bracoZ + Math.sin(f + (1 - i) * Math.PI) * .22; if (i && av) g.rotation.z = r.bracoZ + av * (tipo === 'viking' ? 2.4 : -.7) }); c.position.y = Math.abs(Math.cos(f)) * .05; c.rotation.x = Math.sin(f) * .06 };
};
})();
