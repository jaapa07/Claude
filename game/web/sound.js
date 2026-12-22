// Todo o som é sintetizado na hora; nenhum arquivo de áudio.
let C, out, wet, noise, lpf;
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
export function initSound() {
  if (C) { C.resume(); return; }
  C = new (window.AudioContext || window.webkitAudioContext)();
  const comp = C.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = .002; comp.release.value = .18;
  out = C.createGain(); out.gain.value = .8; lpf = C.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 20000; out.connect(lpf); lpf.connect(comp); comp.connect(C.destination);
  noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  // resposta de impulso de um galpão: ecos iniciais das paredes + cauda que escurece
  const len = C.sampleRate * 2.4, ir = C.createBuffer(2, len, C.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < len; i++) { const t = i / C.sampleRate, k = Math.exp(-t * 9) * .8 + .08; lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * Math.exp(-t * 2.6) * (t < .012 ? 0 : 1); }
    for (const [t, v] of [[.021, .8], [.034, .6], [.057, .7], [.083, .45], [.11, .4]]) d[Math.floor((t + c * .004) * C.sampleRate)] += v; }
  const cv = C.createConvolver(); cv.buffer = ir; wet = C.createGain(); wet.gain.value = .55; wet.connect(cv); cv.connect(out);
  const w = C.createBufferSource(); w.buffer = noise; w.loop = true; w.playbackRate.value = .4; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; const g = C.createGain(); g.gain.value = .09;
  const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = .11; lg.gain.value = .045; lfo.connect(lg); lg.connect(g.gain); lfo.start(); w.connect(f); f.connect(g); g.connect(out); w.start();
}
export function muffle(k) { if (!C) return; const t = C.currentTime; lpf.frequency.cancelScheduledValues(t); lpf.frequency.setValueAtTime(20000 - 19300 * k, t); lpf.frequency.exponentialRampToValueAtTime(20000, t + .6 + 2.2 * k); const g = C.createGain(), o = C.createOscillator(); o.frequency.value = 3900; env(g, t, .02, 1.6 * k, .05 * k); o.connect(g); g.connect(C.destination); o.start(t); o.stop(t + 2); }
export const setVolume = v => out && out.gain.setTargetAtTime(v, C.currentTime, .05);
export function listener(p, f) { if (!C) return; const l = C.listener; if (l.positionX) { const t = C.currentTime; l.positionX.setTargetAtTime(p.x, t, .02); l.positionY.setTargetAtTime(p.y, t, .02); l.positionZ.setTargetAtTime(p.z, t, .02); l.forwardX.setTargetAtTime(f.x, t, .02); l.forwardY.setTargetAtTime(f.y, t, .02); l.forwardZ.setTargetAtTime(f.z, t, .02); } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0); } }
function dest(pos, send = .5) {
  const g = C.createGain(), s = C.createGain(); s.gain.value = send; let n = g;
  if (pos) { const p = C.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 3; p.rolloffFactor = 1; p.positionX ? (p.positionX.value = pos.x, p.positionY.value = pos.y, p.positionZ.value = pos.z) : p.setPosition(pos.x, pos.y, pos.z); g.connect(p); n = p; }
  n.connect(out); n.connect(s); s.connect(wet); return g;
}
function hiss(d, t, dur, type, freq, q, v, a = .001, f2) { const s = C.createBufferSource(); s.buffer = noise; const f = C.createBiquadFilter(), g = C.createGain(); f.type = type; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q; env(g, t, a, dur, v); s.connect(f); f.connect(g); g.connect(d); s.start(t, Math.random()); s.stop(t + dur + .1); }
function tone(d, t, dur, type, f1, f2, v, a = .001) { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, a, dur, v); o.connect(g); g.connect(d); o.start(t); o.stop(t + dur + .1); }
const r = (a, b) => a + Math.random() * (b - a);
export const sfx = {
  shot() { if (!C) return; const t = C.currentTime, d = dest(null, .55), k = r(.94, 1.06); hiss(d, t, .012, 'highpass', 2500, .5, 1.6); hiss(d, t, .13, 'lowpass', 5200 * k, .6, 1.5, .001, 420); hiss(d, t, .05, 'bandpass', 1350 * k, .9, 1.4); tone(d, t, .16, 'sine', 170 * k, 42, 1.5); hiss(d, t + .028, .03, 'bandpass', 4300, 5, .22); tone(d, t + .03, .03, 'square', 900, 500, .05); },
  shotgun() { if (!C) return; const t = C.currentTime, d = dest(null, .8); hiss(d, t, .016, 'highpass', 1800, .5, 2); hiss(d, t, .3, 'lowpass', 3600, .5, 2.4, .001, 180); hiss(d, t, .1, 'bandpass', 800, .8, 1.8); tone(d, t, .26, 'sine', 130, 30, 2.4); },
  pump() { if (!C) return; const t = C.currentTime, d = dest(null, .3); for (const [o, f] of [[0, 1500], [.05, 900], [.2, 1900], [.25, 1100]]) { hiss(d, t + o, .035, 'bandpass', f * 1.6, 2.5, .9); tone(d, t + o, .03, 'square', f * .5, f * .25, .1); } },
  slide() { if (!C) return; const t = C.currentTime, d = dest(null, .2); hiss(d, t, .6, 'bandpass', 900, .6, .5, .03, 350); },
  throw() { if (!C) return; const t = C.currentTime; hiss(dest(null, .1), t, .18, 'bandpass', 700, 1, .5, .05, 1800); },
  clink(p) { if (!C) return; const t = C.currentTime, d = dest(p, .4); tone(d, t, .09, 'triangle', 1250, 900, .8); tone(d, t, .05, 'sine', 2700, 2300, .4); hiss(d, t, .03, 'bandpass', 2000, 1, .6); },
  beep(p, x) { if (!C) return; const t = C.currentTime, d = dest(p, .3); tone(d, t, .055, 'square', x < 5 ? 2100 : 1650, x < 5 ? 2100 : 1650, .5); },
  whiz(p) { if (!C) return; const t = C.currentTime; hiss(dest(p, .1), t, .13, 'bandpass', 3400, 3, 1.3, .02, 900); },
  pick() { if (!C) return; const t = C.currentTime, d = dest(null, .15); tone(d, t, .07, 'triangle', 620, 640, .3); tone(d, t + .07, .12, 'triangle', 930, 940, .3); },
  up() { if (!C) return; const t = C.currentTime, d = dest(null, .5); [392, 523, 659, 784].forEach((f, i) => tone(d, t + i * .06, .28, 'triangle', f, f, .22, .01)); },
  heart() { if (!C) return; const t = C.currentTime, d = dest(null, 0); tone(d, t, .12, 'sine', 62, 42, .9, .01); tone(d, t + .2, .12, 'sine', 55, 38, .6, .01); },
  enemyShot(p, hv) { if (hv && C) { const t = C.currentTime, d = dest(p, .8); hiss(d, t, .12, 'lowpass', 2200, 1, 2, .001, 300); tone(d, t, .1, 'sawtooth', 210, 55, 1); return; } if (!C) return; const t = C.currentTime, d = dest(p, .8); hiss(d, t, .1, 'bandpass', 1900, 1, 1.8, .001, 500); tone(d, t, .12, 'sawtooth', 520, 90, .7); },
  charge(p) { if (!C) return; const t = C.currentTime, d = dest(p, .5); tone(d, t, .42, 'triangle', 500, 1700, .5, .3); },
  hit(p, m) { if (!C) return; const t = C.currentTime + .01, d = dest(p, .5); if (m === 'metal') { for (const f of [r(1500, 2100), r(2900, 3700), r(4700, 6000)]) tone(d, t, r(.08, .25), 'sine', f, f * .97, .5); hiss(d, t, .04, 'highpass', 3000, .7, .9); } else if (m === 'wood') { tone(d, t, .07, 'triangle', 330, 130, 1.1); hiss(d, t, .06, 'bandpass', 900, 1, 1.1); } else if (m === 'glass') { for (let i = 0; i < 9; i++) tone(d, t + r(0, .22), r(.05, .2), 'sine', r(2800, 8500), r(2800, 8000), .35); hiss(d, t, .15, 'highpass', 4500, .7, .9); } else { hiss(d, t, .09, 'bandpass', 1500, .8, 1.5, .001, 400); tone(d, t, .05, 'sine', 240, 80, .8); } },
  mark(kill) { if (!C) return; const t = C.currentTime, d = dest(null, .05); tone(d, t, .035, 'square', kill ? 1500 : 2300, kill ? 700 : 1900, .11); if (kill) tone(d, t + .06, .09, 'triangle', 950, 420, .22); },
  boom(p) { if (!C) return; const t = C.currentTime, d = dest(p, 1); hiss(d, t, .9, 'lowpass', 2600, .5, 4, .002, 70); tone(d, t, .6, 'sine', 95, 26, 4); hiss(d, t, .07, 'highpass', 1500, .5, 1.6); for (let i = 0; i < 7; i++) tone(d, t + r(.15, .9), .08, 'sine', r(1300, 4200), r(1000, 3000), .25); },
  shell(p) { if (!C) return; const t = C.currentTime, d = dest(p, .3); for (let i = 0; i < 3; i++) tone(d, t + i * r(.07, .12), .07, 'sine', r(4300, 6300), 4200, .13 / (i + 1)); },
  step(run, met) { if (met && C) { const t = C.currentTime, d = dest(null, .5); tone(d, t, .09, 'triangle', r(210, 260), 150, run ? .3 : .16); tone(d, t, .16, 'sine', r(700, 900), 640, .06); } if (!C) return; const t = C.currentTime, d = dest(null, .22), v = run ? .34 : .2; hiss(d, t, .07, 'lowpass', r(380, 560), .7, v * 1.6); hiss(d, t + .012, .07, 'bandpass', r(2200, 3400), .8, v * .35); },
  click(k) { if (!C) return; const t = C.currentTime, d = dest(null, .22); const m = { out: [900, .4], in: [620, .7], bolt: [1500, .6], dry: [2600, .22], pin: [3200, .35], sw: [700, .4], shell: [1100, .6] }[k]; hiss(d, t, .03, 'bandpass', m[0] * 2.4, 3, m[1]); tone(d, t, .04, 'square', m[0], m[0] * .5, m[1] * .2); if (k === 'bolt') { hiss(d, t + .1, .03, 'bandpass', 3000, 2, .8); tone(d, t + .1, .05, 'triangle', 420, 200, .5); } },
  hurt() { if (!C) return; const t = C.currentTime, d = dest(null, .1); tone(d, t, .16, 'sine', 120, 50, 1.3); hiss(d, t, .1, 'lowpass', 900, .5, .9); },
  wave() { if (!C) return; const t = C.currentTime, d = dest(null, 1.1); for (const [i, f] of [[0, 233], [.42, 196]]) { tone(d, t + i, .4, 'sawtooth', f, f * .995, .13, .03); tone(d, t + i, .4, 'sawtooth', f * 1.5, f * 1.49, .07, .03); } },
};
export function hum() { if (!C) return null; const g = dest(null, 0); g.disconnect(); const p = C.createPanner(); p.panningModel = 'HRTF'; p.refDistance = 2; p.rolloffFactor = 1.4; g.connect(p); p.connect(out); const s = C.createGain(); s.gain.value = .15; p.connect(s); s.connect(wet);
  const o = [], f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.connect(g); g.gain.value = .16; for (const [t, q] of [['sawtooth', 148], ['sawtooth', 151.5], ['square', 297]]) { const a = C.createOscillator(); a.type = t; a.frequency.value = q; a.connect(f); a.start(); o.push([a, q]); }
  return { set(x, k) { const t = C.currentTime; if (p.positionX) { p.positionX.setTargetAtTime(x.x, t, .03); p.positionY.setTargetAtTime(x.y, t, .03); p.positionZ.setTargetAtTime(x.z, t, .03); } else p.setPosition(x.x, x.y, x.z); for (const [a, q] of o) a.frequency.setTargetAtTime(q * k, t, .08); }, stop() { g.gain.setTargetAtTime(0, C.currentTime, .05); for (const [a] of o) a.stop(C.currentTime + .4); } }; }
