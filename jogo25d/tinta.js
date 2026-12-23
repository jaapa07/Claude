// A cor que volta: um mapa (posição no caminho × altura) guarda onde a luz do Caju já passou.
// O shader consulta esse mapa para saber se cada ponto do mundo está apagado ou colorido.
(function () {
'use strict';
const T = THREE, U = Arte.U, RES = .4, clamp = Sim.clamp;
window.Tinta = function (L, M) {
  const s0 = -40, s1 = L.fim + 70, a = M.P(s0, 0), b = M.P(s1, 0), x0 = a.x, larg = b.x - a.x, nx = Math.ceil(larg / RES);
  let y0 = 1e9, y1 = -1e9; for (let s = s0; s < s1; s += 3) { const h = M.altMed(s); y0 = Math.min(y0, h); y1 = Math.max(y1, h) } y0 -= 14; y1 += 18;
  const ny = Math.ceil((y1 - y0) / RES), px = new Uint8Array(nx * ny);
  // caminho visto pelo eixo x do mundo: profundidade, direção e altura do chão
  const via = new Uint16Array(nx * 4), chao = new Float32Array(nx), meio = new Float32Array(nx), hf = T.DataUtils.toHalfFloat, p = a.clone(); let s = s0;
  for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * RES; while (s < s1 && M.P(s, 0, 0, p).x < x) s += .1; chao[i] = M.altMed(s); meio[i] = s; via.set([hf(p.z), hf(M.th(s)), hf(chao[i]), 0], i * 4) }
  const tv = new T.DataTexture(via, nx, 1, T.RGBAFormat, T.HalfFloatType); tv.minFilter = tv.magFilter = T.LinearFilter; tv.needsUpdate = true;
  const tm = new T.DataTexture(px, nx, ny, T.RedFormat, T.UnsignedByteType); tm.minFilter = tm.magFilter = T.LinearFilter; tm.unpackAlignment = 1; tm.needsUpdate = true;
  // só conta o que dá para alcançar: a faixa perto do chão, do começo ao fim da fase
  const alvo = []; for (let i = 0; i < nx; i++) if (meio[i] > 0 && meio[i] < L.fim) for (let j = 0; j < ny; j++) { const h = y0 + (j + .5) * RES - chao[i]; if (h > -.5 && h < 5.5) alvo.push(j * nx + i) }
  let sujo = false, espera = 0, viz = 0;
  const X = { alvo: 0,
    passa(s, y, r) { // pincel de borda macia
      const c = M.P(s, y, 0, p), ci = (c.x - x0) / RES, cj = (y - y0) / RES, k = r / RES;
      for (let j = Math.max(0, Math.floor(cj - k)); j <= Math.min(ny - 1, cj + k); j++) for (let i = Math.max(0, Math.floor(ci - k)); i <= Math.min(nx - 1, ci + k); i++) {
        const v = 255 * clamp((k - Math.hypot(i - ci, j - cj)) / (k * .45), 0, 1), q = j * nx + i; if (v > px[q]) { px[q] = v; sujo = true } } },
    fracao() { let n = 0; for (const q of alvo) if (px[q] > 110) n++; return n / alvo.length },
    perto(s, dt) { // quanto do que aparece na tela já tem cor: pinta o céu e o fundo
      const i0 = Math.round((M.P(s, 0, 0, p).x - x0) / RES); let n = 0, t = 0; for (let i = i0 - 30; i <= i0 + 30; i += 6) if (i >= 0 && i < nx) for (const h of [.6, 2.4, 4.4]) { n += px[clamp(Math.round((chao[i] + h - y0) / RES), 0, ny - 1) * nx + i] / 255; t++ }
      viz += (clamp((t ? n / t : 0) * 1.75, 0, 1) - viz) * Math.min(1, dt * 2.2); return viz },
    manda(dt) { espera -= dt; if (sujo && espera <= 0) { tm.needsUpdate = true; sujo = false; espera = .04 } },
    solta() { tv.dispose(); tm.dispose() } };
  U.uMapa.value = tm; U.uVia.value = tv; U.uMapaR.value.set(x0, y0, larg, y1 - y0); return X;
};
})();
