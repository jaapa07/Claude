// Música e efeitos sintetizados na hora (WebAudio). Composições originais.
let ac, master, music, timer, cur, step = 0, next = 0;
export let muted = false;
const f = n => 440 * 2 ** ((n - 69) / 12);
const _ = 0;
const SONGS = {
  vila: { bpm: 96, lead: 'triangle', ch: [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], mel: [76, _, 72, 74, 76, _, 79, _, 77, _, 76, 74, 72, _, _, _, 71, _, 72, _, 76, _, 74, 72, 74, _, _, 71, 67, _, _, _], b: [[[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]], [81, _, _, 79, 77, _, 76, 77, 79, _, _, 77, 74, _, _, _, 76, _, 79, _, 83, _, 81, 79, 81, _, _, _, 76, _, 74, _]] },
  trilha: { bpm: 118, lead: 'triangle', ch: [[50, 57, 65], [48, 55, 64], [46, 53, 62], [57, 61, 64]], mel: [74, _, 77, 81, _, 79, 77, _, 76, _, 79, 84, _, 81, 79, _, 77, _, 74, 70, _, 74, 77, _, 76, 73, 76, _, 81, _, _, _], b: [[[53, 57, 65], [55, 60, 64], [50, 57, 62], [57, 61, 64]], [81, _, 84, 86, _, 84, 81, _, 79, _, 83, 86, _, 83, 79, _, 77, 79, 81, _, 86, _, 81, 77, 76, _, 73, _, 69, _, _, _]] },
  santuario: { bpm: 72, lead: 'sine', ch: [[45, 52, 60], [44, 52, 59], [43, 50, 58], [40, 52, 56]], mel: [76, _, _, 72, _, _, 71, _, 75, _, _, 71, _, _, 68, _, 74, _, _, 70, _, 69, 67, _, 68, _, 71, _, 76, _, _, _], b: [[[41, 48, 57], [43, 50, 59], [45, 52, 60], [40, 47, 56]], [81, _, _, 77, _, _, 76, _, 79, _, _, 74, _, _, _, _, 76, _, 81, _, 84, _, 83, _, 80, _, _, 76, _, _, _, _]] },
  norte: { bpm: 84, lead: 'triangle', ch: [[45, 52, 57], [43, 50, 59], [41, 48, 57], [40, 47, 55]], mel: [69, _, _, 71, 72, _, 71, 69, 67, _, _, 62, 67, _, _, _, 69, _, 72, _, 76, _, 74, 72, 71, _, 67, _, 64, _, _, _], b: [[[41, 48, 57], [43, 50, 59], [45, 52, 60], [45, 52, 60]], [77, _, _, 76, 77, _, 81, _, 79, _, _, 74, 71, _, _, _, 72, _, 76, _, 81, _, 79, 76, 72, _, 71, _, 69, _, _, _]] },
  sol: { bpm: 100, lead: 'triangle', ch: [[50, 57, 62], [51, 58, 63], [50, 57, 62], [48, 55, 60]], mel: [74, _, 75, 78, _, 79, 78, 75, 74, _, _, 70, 72, _, _, _, 74, 75, 78, 79, 81, _, 79, 78, 75, _, 78, _, 74, _, _, _], b: [[[46, 53, 62], [48, 55, 63], [50, 57, 62], [50, 57, 66]], [82, _, 81, 79, _, 77, 79, _, 75, _, 79, 82, 84, _, _, _, 81, 82, 81, 78, 74, _, 78, 81, 78, _, 75, _, 74, _, _, _]] },
  brisa: { bpm: 88, lead: 'triangle', ch: [[48, 55, 64], [45, 52, 60], [53, 57, 65], [43, 50, 59]], mel: [67, _, 72, _, 71, 67, 64, _, 69, _, 72, 74, 72, _, _, _, 77, _, 76, 74, 72, _, 69, _, 71, _, 74, _, 67, _, _, _], b: [[[45, 52, 60], [53, 57, 65], [48, 55, 64], [43, 50, 59]], [76, _, _, 74, 72, _, 69, _, 77, _, 76, 74, _, 72, 69, _, 79, _, 76, 72, 74, _, 76, _, 74, _, _, _, 71, _, _, _]] },
  midgard: { bpm: 112, lead: 'triangle', ch: [[45, 52, 60], [41, 48, 57], [48, 55, 64], [43, 50, 59]], mel: [69, _, 76, _, 74, 72, 74, 76, 77, _, 72, _, 69, _, _, _, 76, _, 79, _, 77, 76, 74, 72, 74, _, 71, _, 67, _, 71, _], b: [[[53, 57, 65], [55, 59, 62], [45, 52, 60], [52, 56, 59]], [81, _, 84, _, 81, 79, 77, _, 79, 81, 83, _, 79, _, _, _, 81, _, 76, _, 72, 74, 76, _, 80, _, 76, _, 71, _, _, _]] },
  mina: { bpm: 104, lead: 'triangle', ch: [[40, 47, 55], [43, 50, 58], [45, 52, 60], [47, 54, 63]], mel: [64, _, 64, 67, _, 71, _, 67, 70, _, 70, 67, _, 62, _, _, 72, _, 71, 69, _, 67, 69, _, 71, _, 66, _, 63, _, _, _], b: [[[45, 52, 60], [48, 55, 63], [43, 50, 58], [47, 54, 63]], [76, _, 76, 72, _, 69, _, 72, 75, _, 75, 72, _, 67, _, _, 74, _, 70, 67, _, 70, 74, _, 75, 74, 71, _, 66, _, _, _]] },
  raiz: { bpm: 76, lead: 'sine', ch: [[50, 57, 65], [46, 53, 62], [43, 50, 58], [45, 52, 61]], mel: [74, _, _, 77, _, _, 76, 74, 70, _, _, 74, _, _, _, _, 67, _, 70, _, 74, _, 72, 70, 69, _, _, 73, _, 76, _, _], b: [[[41, 48, 57], [48, 55, 64], [46, 53, 62], [45, 52, 61]], [81, _, _, 77, _, _, 72, _, 76, _, _, 79, _, 76, _, _, 77, _, 74, _, 70, _, _, 74, 73, _, 76, _, 69, _, _, _]] },
  kemet: { bpm: 108, lead: 'triangle', ch: [[50, 57, 66], [51, 58, 67], [48, 55, 63], [50, 57, 66]], mel: [74, 75, 78, _, 79, 78, 75, 74, 75, _, 79, _, 82, _, 81, 79, 78, _, 75, _, 72, _, 75, 74, _, _, 78, _, 74, _, _, _], b: [[[43, 50, 58], [48, 55, 63], [51, 58, 67], [50, 57, 66]], [82, _, 79, _, 74, 75, 79, _, 84, _, 82, 79, 75, _, _, _, 79, 82, 87, _, 86, 84, 82, 79, 78, _, 81, 78, 74, _, _, _]] },
  duat: { bpm: 80, lead: 'sine', ch: [[45, 52, 60], [46, 53, 62], [45, 52, 60], [44, 51, 59]], mel: [69, _, _, _, 72, _, 76, _, 77, _, _, 74, 70, _, _, _, 69, _, _, 72, _, _, 81, _, 80, _, 77, _, 71, _, _, _], b: [[[41, 48, 57], [40, 47, 56], [45, 52, 60], [46, 53, 62]], [81, _, _, _, 77, _, _, _, 80, _, _, 76, 71, _, _, _, 72, _, 76, _, 81, _, 84, _, 82, _, _, 77, 74, _, _, _]] },
  vidro: { bpm: 92, lead: 'sine', ch: [[48, 55, 64], [47, 54, 62], [45, 52, 60], [53, 57, 64]], mel: [79, _, 83, _, 76, _, _, _, 78, _, 81, _, 74, _, _, _, 76, _, 79, _, 72, _, 71, _, 69, _, 72, _, 76, _, _, _], b: [[[45, 52, 60], [52, 55, 59], [53, 57, 60], [55, 59, 62]], [84, _, _, 83, _, 81, _, _, 79, _, 83, _, 71, _, _, _, 81, _, 77, _, 72, _, 76, _, 74, _, _, 79, _, _, _, _]] },
  mar: { bpm: 60, lead: 'sine', ch: [[45, 52, 59], [41, 48, 55], [38, 45, 52], [40, 47, 54]], mel: [76, _, _, _, _, _, 74, _, 72, _, _, _, _, _, _, _, 69, _, _, _, 71, _, _, _, 67, _, _, _, _, _, _, _], b: [[[41, 48, 55], [43, 50, 57], [45, 52, 59], [45, 52, 59]], [81, _, _, _, _, _, 79, _, 74, _, _, _, 71, _, _, _, 72, _, _, _, 76, _, _, _, 81, _, _, _, _, _, _, _]] },
  luta: { bpm: 156, lead: 'square', drum: 1, ch: [[45, 52, 57], [41, 48, 57], [43, 50, 59], [40, 47, 56]], mel: [69, _, 72, 76, _, 74, 72, 71, 72, _, 69, 65, _, 69, 72, _, 74, _, 71, 67, _, 71, 74, 79, 76, _, 75, 76, _, 80, 83, _], b: [[[41, 48, 57], [43, 50, 59], [45, 52, 60], [40, 47, 56]], [77, _, 81, 84, _, 81, 77, _, 79, _, 83, 86, _, 83, 79, _, 81, 79, 76, _, 72, 76, 81, _, 80, _, 76, 80, 83, _, 88, _]] },
  chefe: { bpm: 172, lead: 'sawtooth', drum: 1, ch: [[40, 47, 55], [41, 48, 57], [40, 47, 55], [39, 46, 54]], mel: [76, 75, 76, _, 71, _, 67, _, 77, 76, 77, _, 72, _, 69, _, 76, 75, 76, _, 79, _, 83, _, 82, _, 78, _, 75, 78, 82, _], b: [[[43, 50, 58], [45, 52, 60], [46, 53, 61], [47, 54, 63]], [79, _, 82, 79, _, 74, 79, _, 81, _, 84, 81, _, 76, 81, _, 82, 81, 82, _, 85, _, 82, _, 83, _, 87, 83, 78, _, 75, _]] },
  luta2: { bpm: 164, lead: 'square', drum: 1, ch: [[38, 45, 53], [41, 48, 57], [36, 43, 52], [45, 52, 61]], mel: [74, 77, _, 81, _, 77, 74, _, 77, 81, _, 84, _, 81, 77, _, 76, 79, _, 84, _, 79, 76, _, 73, 76, 81, _, 79, 76, 73, _], b: [[[46, 53, 62], [48, 55, 64], [38, 45, 53], [45, 52, 61]], [82, _, 81, 77, _, 74, 77, _, 84, _, 82, 79, _, 76, 79, _, 81, 86, _, 84, 81, _, 77, 74, 76, _, 73, 76, 81, _, _, _]] },
  final: { bpm: 176, lead: 'sawtooth', drum: 1, ch: [[45, 52, 60], [41, 48, 57], [43, 50, 59], [40, 47, 56]], mel: [81, _, 76, 81, 84, _, 83, 81, 77, _, 81, _, 84, 86, 84, 81, 79, _, 83, _, 86, _, 84, 83, 80, _, 83, 80, 76, _, 71, _], b: [[[41, 48, 57], [43, 50, 59], [45, 52, 60], [48, 55, 64]], [84, _, _, 81, 77, _, 81, 84, 86, _, _, 83, 79, _, 83, 86, 88, _, 86, 84, 81, _, 84, _, 79, _, 84, _, 88, _, _, _]] },
};
/** cada música passa por quatro voltas antes de repetir: tema, tema com segunda voz, segunda parte, tema cheio */
const FORMA = ['a', 'a2', 'b', 'a3'];
export function start() {
  if (ac) { ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination); music = ac.createGain(); music.gain.value = .5; music.connect(master);
  timer = setInterval(tick, 60);
}
export function mute(v) { muted = v; if (master) master.gain.value = v ? 0 : .5; }
export function play(n) { if (cur !== n) { cur = n; step = 0; if (ac) next = ac.currentTime + .1; } }
function note(n, t, d, type, g, out = music) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f(n); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .015); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(out); o.start(t); o.stop(t + d + .02); }
let nb; function noise(t, d, g, hz, out = music, type = 'highpass') { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = nb.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = nb; s.loop = true; q.type = type; q.frequency.value = hz; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q).connect(a).connect(out); s.start(t); s.stop(t + d); }
function tick() {
  const s = SONGS[cur]; if (!s || document.hidden) return; const dt = 60 / s.bpm / 2;
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .2) {
    const i = step % 32, bar = step / 8 | 0, fo = FORMA[(step / 32 | 0) % 4], parteB = fo === 'b' && s.b, c = (parteB ? s.b[0] : s.ch)[bar % 4], mel = parteB ? s.b[1] : s.mel, m = mel[i], suave = s.lead === 'sine' || s.lead === 'triangle';
    if (m) note(m, next, dt * 2.4, s.lead, suave ? .2 : .055);
    if (fo !== 'a' && m && i % 4 === 0) { const h = c.map(n => n % 12), v = [3, 4, 5, 7, 8, 9].find(k => h.includes((m - k) % 12)); if (v) note(m - v, next, dt * 2.2, 'sine', .085); }
    if (fo === 'a3' && m && i % 2 === 0) note(m + 12, next, dt * 1.4, 'sine', suave ? .045 : .03);
    if (parteB && i % 8 === 0) for (const n of c) note(n + 12, next, dt * 7.5, 'sine', .05);
    note(c[i % 3] + 12, next, dt * 1.5, 'triangle', .07);
    if (i % 4 === 0) note(c[0] - 12, next, dt * 3.5, 'triangle', .24); else if (s.drum && i % 2 === 0) note(c[0] - 12, next, dt, 'triangle', .16);
    if (s.drum) { if (i % 4 === 0) { noise(next, .09, .3, 160, music, 'lowpass'); } if (i % 8 === 4) noise(next, .13, .14, 1800); noise(next, .03, .045, 7000); }
    step++; next += dt;
  }
}
const sweep = (a, b, d, type, g) => { const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v).connect(master); o.start(t); o.stop(t + d); };
const seq = (ns, d, g = .16, ty = 'triangle') => ns.forEach((n, i) => note(n, ac.currentTime + i * d, d * 3, ty, g, master));
const FX = {
  swing: () => noise(ac.currentTime, .1, .14, 2200, master, 'bandpass'), hit: () => { noise(ac.currentTime, .12, .4, 900, master, 'lowpass'); sweep(240, 70, .12, 'square', .12); }, block: () => sweep(900, 500, .08, 'square', .08),
  jump: () => sweep(260, 520, .14, 'triangle', .16), art: () => sweep(300, 1200, .25, 'sawtooth', .07), heal: () => seq([72, 76, 79, 84], .07), boom: () => { noise(ac.currentTime, .5, .5, 300, master, 'lowpass'); sweep(120, 35, .4, 'sine', .4); },
  talk: () => note(79 + Math.random() * 3, ac.currentTime, .04, 'square', .02, master), ok: () => seq([76, 83], .05, .1), no: () => sweep(200, 120, .15, 'square', .08), chest: () => seq([67, 71, 74, 79, 83], .08), enter: () => { sweep(180, 1400, .4, 'sawtooth', .09); noise(ac.currentTime, .4, .16, 1500, master); },
  uivo: () => { sweep(180, 520, .5, 'sawtooth', .1); setTimeout(() => ac && sweep(520, 210, .9, 'sawtooth', .1), 420); noise(ac.currentTime, 1.1, .08, 500, master, 'bandpass'); }, quebra: () => { noise(ac.currentTime, .35, .3, 5200); seq([96, 91, 98, 88, 94], .035, .07, 'sine'); }, onda: () => { noise(ac.currentTime, 1.8, .3, 480, master, 'lowpass'); }, vento: () => noise(ac.currentTime, 2.2, .2, 900, master, 'bandpass'),
  aparo: () => { seq([88, 95], .03, .16, 'square'); noise(ac.currentTime, .1, .25, 4200); }, esquiva: () => { sweep(400, 1500, .16, 'sine', .14); noise(ac.currentTime, .18, .1, 3000, master, 'bandpass'); }, dupla: () => seq([79, 84, 91], .06, .14), carga: () => sweep(70, 320, 1.4, 'sawtooth', .1),
  win: () => seq([67, 67, 67, 72, 71, 72, 76, 79], .13, .18), fire: () => { noise(ac.currentTime, .5, .25, 700, master, 'bandpass'); seq([64, 71, 76], .09, .1); }, lose: () => seq([64, 62, 59, 52], .24), zap: () => sweep(1800, 200, .18, 'sawtooth', .08),
};
export function sfx(n) { if (ac && !muted) try { FX[n](); } catch { } }
