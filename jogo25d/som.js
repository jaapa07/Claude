// Trilha e efeitos, tudo sintetizado na hora.
(function () {
'use strict';
let ac, mix, mus, efe, tema = null, passoN = 0, prox = 0, cor = 0, ligado = true, tenso = false, ruido;
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const MUS = {
  mata: { bpm: 112, esc: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 60], [55, 59, 62, 67]], mel: [76, 0, 79, 76, 0, 72, 74, 0, 76, 0, 72, 69, 0, 67, 69, 0, 72, 0, 74, 76, 0, 79, 81, 0, 79, 0, 76, 74, 0, 72, 74, 0], lead: 'triangle', bat: 1 },
  areias: { bpm: 100, esc: [[50, 57, 62, 66], [51, 58, 63, 67], [50, 57, 62, 66], [48, 55, 60, 63]], mel: [74, 0, 75, 78, 0, 75, 74, 0, 72, 74, 0, 0, 70, 69, 0, 0, 74, 0, 78, 79, 0, 81, 79, 78, 75, 0, 78, 75, 74, 0, 0, 0], lead: 'square', bat: 4 },
  fiorde: { bpm: 92, esc: [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [45, 52, 57, 60]], mel: [74, 0, 0, 77, 76, 0, 74, 0, 72, 0, 0, 69, 0, 0, 0, 0, 70, 0, 0, 74, 72, 0, 70, 0, 69, 0, 67, 0, 69, 0, 0, 0], lead: 'sine', bat: 5 },
  usina: { bpm: 72, esc: [[45, 52, 57, 60], [41, 48, 53, 60], [43, 50, 55, 58], [40, 47, 52, 59]], mel: [69, 0, 0, 0, 0, 0, 68, 0, 0, 0, 0, 0, 64, 0, 0, 0, 65, 0, 0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0], lead: 'sine', bat: 2 },
  cidade: { bpm: 126, esc: [[52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 62], [47, 50, 54, 57]], mel: [76, 0, 76, 78, 0, 79, 0, 74, 0, 71, 0, 74, 76, 0, 0, 0, 79, 0, 78, 76, 0, 74, 0, 71, 0, 69, 0, 71, 74, 0, 71, 0], lead: 'sawtooth', bat: 3 }
};
function inicia() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return }
  const K = window.AudioContext || window.webkitAudioContext; if (!K) return; ac = new K();
  mix = ac.createDynamicsCompressor(); mix.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .34; efe = ac.createGain(); efe.gain.value = .5; mus.connect(mix); efe.connect(mix);
  const eco = ac.createDelay(1), g = ac.createGain(); eco.delayTime.value = .27; g.gain.value = .28; mus.connect(eco); eco.connect(g); g.connect(eco); g.connect(mix);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  mix.gain; volume(); setInterval(agenda, 60);
}
function volume() { if (ac) { mus.gain.value = ligado ? .34 : 0; efe.gain.value = ligado ? .5 : 0 } }
function nota(f, t, d, v, tipo = 'triangle', para = mus, f2, corte) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  if (corte) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = corte; o.connect(b); b.connect(g) } else o.connect(g); g.connect(para); o.start(t); o.stop(t + d + .03);
}
function chia(t, d, v, f, tipo = 'highpass', para = mus) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; b.type = tipo; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(para); s.start(t, Math.random() * .5); s.stop(t + d + .02) }
function agenda() {
  if (!tema || ac.state !== 'running') return; const M = MUS[tema], d = 60 / (M.bpm * (tenso ? 1.14 : 1)) / 4; if (prox < ac.currentTime - .2) prox = ac.currentTime + .05;
  while (prox < ac.currentTime + .16) { const n = passoN++, q = n % 16, c = M.esc[Math.floor(n / 16) % 4], t = prox; prox += d;
    if (M.bat === 1) { if (q % 2 === 0) nota(hz(c[[0, 2, 1, 3, 2, 1, 3, 2][q / 2]] + 12), t, .35, .13, 'triangle'); if (q % 8 === 0 || q === 6) nota(hz(c[0] - 12), t, .4, .3, 'sine'); if (q === 0 || q === 10) nota(120, t, .16, .5, 'sine', mus, 45); if (q === 4 || q === 12) chia(t, .09, .13, 1900, 'bandpass'); if (q % 2) chia(t, .03, .045, 7000); const m = M.mel[(n >> 1) % 32]; if (n % 2 === 0 && m && Math.floor(n / 64) % 3 !== 2) { nota(hz(m), t, .4, .13, 'triangle'); nota(hz(m + 12), t, .16, .035, 'sine') } }
    if (M.bat === 4) { if (q === 0 || q === 6 || q === 10) nota(105, t, .22, .55, 'sine', mus, 48); if (q === 3 || q === 4 || q === 12 || q === 14) { nota(310, t, .07, .16, 'triangle', mus, 180); chia(t, .05, .09, 2600, 'bandpass') } if (q % 2) chia(t, .03, .03, 7500); if (q === 0 || q === 8) nota(hz(c[0] - 12), t, .7, .2, 'triangle'); if (q % 4 === 2) nota(hz(c[1 + (q >> 2) % 3]), t, .3, .07, 'triangle'); const m = M.mel[(n >> 1) % 32]; if (n % 2 === 0 && m && Math.floor(n / 64) % 3 !== 2) { nota(hz(m), t, .34, .06, 'square', mus, 0, 1500); if (q % 8 === 6) nota(hz(m + 1), t + .05, .08, .04, 'square', mus, 0, 1500) } }
    if (M.bat === 5) { if (q === 0 || q === 8 || q === 11) { nota(82, t, .4, .6, 'sine', mus, 38); chia(t, .1, .1, 300, 'lowpass') } if (q === 4 || q === 14) nota(150, t, .16, .22, 'triangle', mus, 80); if (q === 0) { nota(hz(c[0] - 12), t, 2.4, .16, 'sawtooth', mus, 0, 300); nota(hz(c[1]), t, 2.4, .08, 'sawtooth', mus, 0, 500) } if (q % 4 === 0) nota(hz(c[(q >> 2) % 4] + 12), t, .5, .07, 'triangle'); const m = M.mel[(n >> 1) % 32]; if (n % 2 === 0 && m) { nota(hz(m), t, .7, .12, 'sine'); nota(hz(m - 5), t, .6, .05, 'triangle') } }
    if (M.bat === 2) { if (q === 0) { c.forEach(k => nota(hz(k), t, 3.2, .1, 'sawtooth', mus, 0, 420)); nota(hz(c[0] - 12), t, 2.6, .28, 'sine') } if (q === 0 || q === 3) nota(58, t, .3, .5, 'sine', mus, 32); if (q === 8) { chia(t, .35, .1, 420, 'bandpass'); nota(190, t, .4, .04, 'square', mus, 170, 700) } const m = M.mel[(n >> 1) % 32]; if (n % 2 === 0 && m) nota(hz(m), t, 1.6, .15, 'sine');
      // a usina é muda: a música volta junto com a cor
      if (cor > .12 && q % 4 === 2) nota(hz(c[1 + (q >> 2) % 3] + 12), t, .6, .07, 'triangle'); if (cor > .3) { if (q % 2 === 0) nota(hz(c[[0, 2, 3, 1, 2, 3, 1, 2][q / 2]] + 24), t, .4, .045, 'triangle'); if (q === 4 || q === 12) chia(t, .08, .08, 2400, 'bandpass') }
      if (cor > .5) { if (q % 4 === 0) nota(110, t, .18, .32, 'sine', mus, 44); if (q % 4 === 2) chia(t, .04, .05, 7500); const k = [81, 0, 84, 83, 0, 81, 79, 0, 76, 0, 77, 79, 0, 0, 0, 0, 81, 0, 84, 86, 0, 84, 83, 0, 81, 0, 0, 79, 76, 0, 0, 0][(n >> 1) % 32]; if (n % 2 === 0 && k) { nota(hz(k), t, .5, .09, 'triangle'); nota(hz(k - 12), t, .4, .05, 'sine') } } }
    if (M.bat === 3) { if (q % 4 === 0) nota(140, t, .17, .6, 'sine', mus, 40); if (q === 4 || q === 12) chia(t, .13, .2, 1500, 'bandpass'); if (q % 4 === 2) chia(t, .05, .09, 8000); if (q % 2 === 0 || q === 7) nota(hz(c[0] - 12 + (q % 8 === 6 ? 12 : 0)), t, .16, .22, 'sawtooth', mus, 0, 620); if (q % 4 !== 0) nota(hz(c[q % 4] + 12), t, .13, .055, 'square', mus, 0, 1900); const m = M.mel[(n >> 1) % 32]; if (n % 2 === 0 && m && Math.floor(n / 64) % 2) nota(hz(m), t, .28, .075, 'sawtooth', mus, 0, 2300) }
  }
}
let col = 0, colT = 0;
const FX = {
  clarao: t => { chia(t, .5, .28, 1800, 'bandpass', efe); [64, 71, 76, 83, 88].forEach((n, i) => nota(hz(n), t + i * .025, .9, .1, 'triangle', efe)); nota(110, t, .5, .4, 'sine', efe, 440) }, semluz: t => { nota(150, t, .09, .25, 'square', efe, 90, 700); nota(120, t + .1, .1, .2, 'square', efe, 80, 600) }, porta: t => { chia(t, .5, .3, 320, 'bandpass', efe); nota(75, t, .5, .4, 'sawtooth', efe, 130, 500); [72, 79].forEach((n, i) => nota(hz(n), t + .3 + i * .08, .5, .12, 'triangle', efe)) },
  gela: t => [96, 91, 100].forEach((n, i) => nota(hz(n), t + .05 + i * .05, .5, .06, 'sine', efe)), breu: t => { nota(70, t, 1.2, .5, 'sawtooth', efe, 38, 260); chia(t, 1, .2, 180, 'lowpass', efe) }, batida: t => { nota(62, t, .16, .7, 'sine', efe, 36); nota(56, t + .17, .16, .5, 'sine', efe, 34) }, recua: t => { nota(200, t, .6, .25, 'sawtooth', efe, 60, 600); chia(t, .4, .2, 500, 'bandpass', efe) },
  golpe: t => chia(t, .16, .16, 1700, 'bandpass', efe), caca: t => { nota(60, t, 1, .7, 'sine', efe, 34); chia(t, .8, .4, 260, 'lowpass', efe) }, ronco: t => chia(t, .3, .3, 150, 'lowpass', efe), cacafim: t => { nota(70, t, .7, .8, 'sine', efe, 26); chia(t, .7, .5, 500, 'lowpass', efe) }, agua: t => { chia(t, .5, .4, 900, 'bandpass', efe); nota(300, t, .3, .1, 'sine', efe, 90) },
  pulo: t => nota(300, t, .16, .22, 'triangle', efe, 640), parede: t => nota(380, t, .15, .22, 'triangle', efe, 820), rabo: t => { chia(t, .22, .3, 1100, 'bandpass', efe); nota(240, t, .2, .1, 'sine', efe, 520) }, pousa: t => chia(t, .07, .18, 500, 'lowpass', efe),
  luz: t => { if (t - colT > .7) col = 0; colT = t; const n = [76, 79, 81, 84, 86, 88, 91, 93][Math.min(7, col++)]; nota(hz(n), t, .22, .13, 'sine', efe); nota(hz(n + 12), t + .03, .2, .06, 'sine', efe) },
  semente: t => [72, 76, 79, 84, 88].forEach((n, i) => nota(hz(n), t + i * .07, .4, .17, 'triangle', efe)), mola: t => nota(170, t, .35, .3, 'sine', efe, 720), flor: t => { nota(140, t, .6, .3, 'sine', efe, 900); chia(t, .4, .2, 900, 'bandpass', efe) },
  abate: t => { nota(420, t, .14, .22, 'square', efe, 90, 1500); chia(t, .1, .25, 900, 'lowpass', efe) }, ai: t => nota(520, t, .3, .22, 'sawtooth', efe, 130, 1500), morre: t => [69, 65, 60, 53].forEach((n, i) => nota(hz(n), t + i * .1, .25, .17, 'triangle', efe)), marco: t => [67, 74, 79].forEach((n, i) => nota(hz(n), t + i * .08, .5, .15, 'sine', efe)),
  trilho: t => { chia(t, .3, .14, 4200, 'bandpass', efe); nota(700, t, .3, .07, 'sine', efe, 1200) }, racha: t => chia(t, .22, .25, 700, 'bandpass', efe), visto: t => { nota(880, t, .09, .12, 'square', efe, 0, 2200); nota(880, t + .13, .09, .12, 'square', efe, 0, 2200) },
  fim: t => [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => nota(hz(n), t + i * .09, .9, .15, 'triangle', efe)), chefe: t => { nota(52, t, 1.6, .5, 'sawtooth', efe, 78, 420); chia(t, 1.2, .2, 200, 'lowpass', efe) }, soco: t => { nota(95, t + .08, .35, .8, 'sine', efe, 30); chia(t + .08, .25, .5, 350, 'lowpass', efe) }, raio: t => nota(160, t, 1.4, .14, 'sawtooth', efe, 520, 900), dano: t => { nota(260, t, .4, .3, 'square', efe, 60, 1200); chia(t, .3, .4, 1200, 'bandpass', efe) }, derrota: t => { for (let i = 0; i < 6; i++) { chia(t + i * .24, .4, .4, 300 + i * 90, 'lowpass', efe); nota(130 - i * 9, t + i * .24, .4, .4, 'sine', efe, 30) } }, menu: t => nota(660, t, .1, .13, 'sine', efe, 880)
};
let ult = {};
window.Som = { inicia, toca(n) { if (!ac || !ligado || ac.state !== 'running' || !FX[n]) return; const t = ac.currentTime; if (t - (ult[n] || 0) < .025) return; ult[n] = t; FX[n](t) }, musica(n) { if (n !== tema) { tema = n; passoN = 0; prox = 0 } tenso = false }, tenso(v) { tenso = v }, cor(v) { cor = v }, pausa(v) { if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}) }, get ligado() { return ligado }, set ligado(v) { ligado = v; volume() } };
})();
