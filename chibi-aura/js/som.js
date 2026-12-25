// Sons gerados na hora, sem arquivos.
let ac, saida, mudo = false; try { mudo = localStorage.getItem('chibi-mudo') === '1'; } catch {}
export const estaMudo = () => mudo;
export function alternaSom() { mudo = !mudo; try { localStorage.setItem('chibi-mudo', mudo ? '1' : '0'); } catch {} if (saida) saida.gain.value = mudo ? 0 : .5; return mudo; }
export function ligaSom() { try { if (!ac) { ac = new AudioContext(); saida = ac.createGain(); saida.gain.value = mudo ? 0 : .5; const c = ac.createDynamicsCompressor(); saida.connect(c).connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch {} }
let ruido; const ult = {};
function tom(tipo, f0, f1, d, v, atraso = 0) { const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(saida); o.start(t); o.stop(t + d); }
function chia(f0, f1, d, v, q = 1, tipo = 'bandpass') { if (!ruido) { ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = ruido.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(saida); s.start(t, Math.random() * .5); s.stop(t + d); }
const S = {
  soco: () => { chia(1800, 300, .1, .7); tom('sine', 170, 50, .13, .8); },
  forte: () => { chia(2500, 120, .3, 1); tom('sine', 140, 30, .4, 1); },
  vento: () => chia(500, 1600, .12, .16),
  tiro: () => { tom('sawtooth', 700, 180, .16, .16); tom('sine', 1200, 300, .14, .2); },
  dash: () => { chia(900, 3800, .16, .3); tom('square', 1500, 2500, .05, .05); },
  carga: () => { tom('sawtooth', 90, 170, .22, .12); chia(300, 900, .22, .12); },
  feixe: () => { tom('sawtooth', 220, 160, .3, .2); chia(1400, 700, .3, .3); },
  raio: () => { chia(6000, 200, .45, .9); tom('square', 90, 30, .3, .25); },
  boom: () => { chia(900, 60, .6, 1, .6, 'lowpass'); tom('sine', 95, 25, .6, 1); },
  defende: () => { tom('triangle', 900, 500, .08, .35); chia(3000, 2000, .06, .3); },
  pega: () => { tom('sine', 780, 1180, .08, .18); },
  nivel: () => [523, 659, 784, 1046].forEach((f, i) => tom('triangle', f, f, .28, .3, i * .08)),
  clique: () => tom('triangle', 520, 760, .07, .25),
  fala: () => tom('triangle', 300 + Math.random() * 120, 260, .05, .2),
  perde: () => [392, 330, 262].forEach((f, i) => tom('triangle', f, f, .35, .3, i * .18)),
  gongo: () => { tom('sine', 196, 190, 1.4, .5); tom('sine', 293, 288, 1, .25); },
};
export function som(n) { if (!ac || mudo || ac.state !== 'running') return; const t = ac.currentTime; if (t - (ult[n] || 0) < .045) return; ult[n] = t; try { S[n](); } catch {} }
