// audio.js — the episode's sound: procedural ASMR foley + adaptive music, rendered offline and deterministically.
// Every cue the episode emits ({t, type, pos, gain, len, seed, who, ...}) maps to a small synth in SFX below.
// Cues with a 3D `pos` are placed in stereo from where the camera is at that moment (pan + distance falloff).
// Music follows episode.music [{t, mood}] with one generator per mood (MOODS), ducked under the voices.
// Returns { wavBase64 (48 kHz 16-bit stereo), cues }. Dialogue is added later by render/voices.py + render/mix.py.
import * as THREE from 'three';
import { rng, clamp } from './util.js';

const SR = 48000;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

export async function renderEpisodeAudio(episode, engine) {
  const dur = episode.duration, ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -10; master.ratio.value = 4; master.attack.value = 0.003; master.release.value = 0.15;
  master.connect(ctx.destination);
  const sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
  const musicBus = ctx.createGain(); musicBus.gain.value = 0.5; musicBus.connect(master);
  // a small warm room: synthetic impulse (decaying stereo noise, darker as it fades)
  const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 1.6, 2.6); const verbOut = ctx.createGain(); verbOut.gain.value = 0.32; verb.connect(verbOut); verbOut.connect(master);
  const noise = noiseBuffer(ctx, 3);

  // duck the music under each line of dialogue
  for (const v of episode.voices || []) {
    const len = 0.5 + v.text.length * 0.065, g = musicBus.gain;
    g.setTargetAtTime(0.24, Math.max(0, v.t - 0.15), 0.06); g.setTargetAtTime(0.5, v.t + len, 0.25);
  }

  /* ---------------- spatial placement (camera at the cue's time) ---------------- */
  const cam = engine.camera, camCache = new Map(), tmp = new THREE.Vector3();
  const place = (t, pos) => {
    if (!pos) return { pan: 0, g: 1 };
    const k = Math.round(t * 20); let m = camCache.get(k);
    if (!m) { engine.seek(k / 20); cam.updateMatrixWorld(); m = cam.matrixWorldInverse.clone(); camCache.set(k, m); }
    tmp.fromArray(pos).applyMatrix4(m);                              // view space: x right, -z forward
    const d = tmp.length(), fwd = Math.max(-tmp.z, 0.4);
    return { pan: clamp(tmp.x / fwd * 0.9, -0.85, 0.85), g: clamp(1.4 / (0.6 + d * 0.55), 0.12, 1.0) };
  };

  /* ---------------- building blocks ---------------- */
  const out = (t, pos, gain = 1, wet = 0.25) => {
    const p = place(t, pos), g = ctx.createGain(), pan = ctx.createStereoPanner();
    g.gain.value = gain * p.g; pan.pan.value = p.pan; g.connect(pan); pan.connect(sfxBus);
    if (wet > 0) { const s = ctx.createGain(); s.gain.value = wet; pan.connect(s); s.connect(verb); }
    return g;
  };
  const env = (param, t, a, hold, rel, peak = 1, floor = 0.0001) => {
    param.setValueAtTime(floor, t); param.linearRampToValueAtTime(peak, t + a);
    if (hold > 0) param.setValueAtTime(peak, t + a + hold);
    param.exponentialRampToValueAtTime(floor, t + a + hold + rel); return t + a + hold + rel;
  };
  const osc = (t, type, f, dst, a, hold, rel, peak = 1) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    const end = env(g.gain, t, a, hold, rel, peak); o.connect(g); g.connect(dst); o.start(t); o.stop(end + 0.05); return o;
  };
  const nz = (t, dst, a, hold, rel, peak, filt = 'bandpass', f = 1000, q = 1, seed = 0) => {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; fl.type = filt; fl.frequency.value = f; fl.Q.value = q;
    const end = env(g.gain, t, a, hold, rel, peak); s.connect(fl); fl.connect(g); g.connect(dst);
    s.start(t, (seed * 0.137) % 2.5); s.stop(end + 0.05); return fl;
  };
  const glide = (param, t, f0, f1, d, exp = true) => { param.setValueAtTime(f0, t); exp ? param.exponentialRampToValueAtTime(f1, t + d) : param.linearRampToValueAtTime(f1, t + d); };
  // cartoon "voice" blip: a buzzy source through two vowel formants
  const vox = (t, dst, f0, d, vowel = 'a', peak = 0.5, bend = 1) => {
    const F = { a: [800, 1250], e: [500, 2000], i: [320, 2600], o: [500, 900], u: [350, 800] }[vowel];
    const o = ctx.createOscillator(); o.type = 'sawtooth'; glide(o.frequency, t, f0, f0 * bend, d);
    const g = ctx.createGain(); const end = env(g.gain, t, 0.012, d * 0.5, d * 0.5, peak);
    for (const [i, f] of F.entries()) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 6; const bg = ctx.createGain(); bg.gain.value = i ? 0.5 : 1; o.connect(b); b.connect(bg); bg.connect(g); }
    g.connect(dst); o.start(t); o.stop(end + 0.05);
  };
  const clink = (t, dst, R, peak = 0.4, base = 2900) => {          // small metal coin: inharmonic partials, short ring
    const f = base * (0.85 + R() * 0.35);
    for (const [m, a, d] of [[1, 1, 0.22], [1.53, 0.6, 0.15], [2.31, 0.45, 0.1], [3.17, 0.25, 0.07]]) osc(t, 'sine', f * m, dst, 0.001, 0, d * (0.7 + R() * 0.6), peak * a);
    nz(t, dst, 0.001, 0, 0.02, peak * 0.5, 'highpass', 5000, 0.7);
  };

  // slow motion pitches everything down while it lasts
  const slow = t => (t > 38.2 && t < 40.8) ? 0.55 : 1;
  const VOICE_PITCH = { Bao: 1.0, Kiko: 0.85, Tami: 1.2 };

  /* ---------------- foley ---------------- */
  const SFX = {
    bell(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.5, 0.5); for (const k of [0, 0.18]) for (const [m, a, r] of [[1, 1, 1.6], [2.76, 0.5, 0.9], [5.4, 0.25, 0.5], [8.9, 0.12, 0.3]]) osc(t + k, 'sine', 1560 * m, d, 0.002, 0, r, a * 0.3); },
    pop(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.7); const o = osc(t, 'sine', 600, d, 0.002, 0.02, 0.09, 0.8); glide(o.frequency, t, 700 + R() * 200, 180, 0.1); nz(t, d, 0.001, 0, 0.03, 0.3, 'bandpass', 3000, 2); },
    tap(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.6); osc(t, 'triangle', 820 + R() * 120, d, 0.001, 0, 0.06, 0.6); nz(t, d, 0.001, 0, 0.025, 0.25, 'bandpass', 2200, 3); },
    squish(c, t, R) {                                              // plush squeezed: soft fabric crunch + air + a low squelch
      const d = out(t, c.pos, (c.gain ?? 0.8) * 0.6, 0.15), L = Math.max(0.18, c.len ?? 0.3);
      const f = nz(t, d, 0.03, L * 0.4, L * 0.6, 0.55, 'lowpass', 1800, 1.5, c.seed ?? R() * 20); glide(f.frequency, t, 2600, 500, L);
      nz(t, d, 0.01, L * 0.3, L * 0.5, 0.25, 'highpass', 6000, 0.7, 7);                   // fibre crackle
      const o = osc(t, 'sine', 140, d, 0.02, L * 0.3, L * 0.5, 0.35); glide(o.frequency, t, 190, 95, L);
      nz(t + L + 0.02, d, 0.02, 0.05, 0.18, 0.3, 'lowpass', 900, 1, 3);                     // the plush breathing back out
      if (c.squeak) SFX.squeak({ pos: c.pos, gain: 0.5, pitch: 0.9 + R() * 0.3 }, t + L * 0.3, R);
    },
    squeak(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.55, 0.2), p = c.pitch ?? 1; const o = osc(t, 'sine', 1000, d, 0.01, 0.08, 0.12, 0.45); o.frequency.setValueAtTime(900 * p, t); o.frequency.linearRampToValueAtTime(1500 * p, t + 0.07); o.frequency.linearRampToValueAtTime(1150 * p, t + 0.2);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 32; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.3); },
    giggle(c, t, R) { const d = out(t, c.pos, 0.55); const p = VOICE_PITCH[c.who || 'Bao']; for (let i = 0; i < 4; i++) vox(t + i * 0.12, d, (520 - i * 25) * p, 0.08, 'i', 0.5, 1.15); },
    chuckle(c, t, R) { const d = out(t, c.pos, 0.55); const p = VOICE_PITCH[c.who || 'Kiko']; for (let i = 0; i < 3; i++) vox(t + i * 0.14, d, (330 - i * 15) * p, 0.09, 'e', 0.5, 0.92); },
    gasp(c, t, R) { const d = out(t, c.pos, 0.6); const f = nz(t, d, 0.05, 0.12, 0.15, 0.4, 'bandpass', 1400, 2); glide(f.frequency, t, 900, 2200, 0.25); vox(t + 0.05, d, 480 * (VOICE_PITCH[c.who] || 1), 0.22, 'o', 0.4, 1.4); },
    wow(c, t, R) { const d = out(t, c.pos, 0.6); vox(t, d, 560, 0.45, 'o', 0.45, 1.35); },
    sparkle(c, t, R) { const d = out(t, c.pos, 0.35, 0.7); const sc = [84, 88, 91, 96, 100, 103]; for (let i = 0; i < 9; i++) osc(t + i * 0.045, 'sine', mtof(sc[i % 6] + (i > 5 ? 12 : 0)), d, 0.002, 0, 0.35, 0.3); },
    hug(c, t, R) { const d = out(t, c.pos, 0.6, 0.3); nz(t, d, 0.15, 0.4, 0.5, 0.4, 'lowpass', 900, 0.8, 11); vox(t + 0.1, d, 300, 0.7, 'u', 0.25, 1.1); },
    shifty(c, t, R) { const d = out(t, c.pos, 0.5); for (const [k, f] of [[0, 1200], [0.35, 1000], [0.7, 1200]]) osc(t + k, 'square', f, d, 0.001, 0, 0.04, 0.2); },
    whistle(c, t, R) {                                              // an innocent little tune
      const d = out(t, c.pos, 0.38, 0.4), tune = [79, 81, 83, 86, 83, 81, 79, 76, 79, 81, 79], L = c.len ?? 3.5, step = L / tune.length;
      const o = ctx.createOscillator(); o.type = 'sine'; const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
      tune.forEach((m, i) => { const ti = t + i * step; o.frequency.setTargetAtTime(mtof(m), ti, 0.02); g.gain.setTargetAtTime(0.42, ti, 0.02); g.gain.setTargetAtTime(0.12, ti + step * 0.75, 0.03); });
      g.gain.setTargetAtTime(0, t + L, 0.05);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.5; lg.gain.value = 14; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + L + 0.4);
      o.connect(g); g.connect(d); o.start(t); o.stop(t + L + 0.4); nz(t, d, 0.05, L, 0.1, 0.04, 'bandpass', 2400, 1.5);
    },
    grr(c, t, R) { const d = out(t, c.pos, 0.5); const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 120; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = ctx.createGain(); env(g.gain, t, 0.04, 0.4, 0.2, 0.45);
      const tr = ctx.createOscillator(), tg = ctx.createGain(); tr.frequency.value = 28; tg.gain.value = 0.25; tr.connect(tg); tg.connect(g.gain); o.connect(f); f.connect(g); g.connect(d); o.start(t); o.stop(t + 0.8); tr.start(t); tr.stop(t + 0.8); },
    busted(c, t, R) { const d = out(t, null, 0.75, 0.5); for (const m of [43, 50, 55]) osc(t, 'sawtooth', mtof(m), d, 0.005, 0.1, 0.7, 0.18); nz(t, d, 0.002, 0.05, 1.0, 0.25, 'highpass', 4000, 0.7); },
    whoosh(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.6, 0.15); const f = nz(t, d, 0.12, 0.05, 0.25, 0.55, 'bandpass', 600, 2.5, R() * 20); glide(f.frequency, t, 400, 2400, 0.3); },
    spin(c, t, R) { const L = c.len ?? 2.5; for (let i = 0; i * 0.22 < L; i++) SFX.whoosh({ pos: c.pos, gain: 0.35 }, t + i * 0.22, R); },
    boing(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.7, 0.2); const o = osc(t, 'sine', 200, d, 0.004, 0.05, 0.5, 0.55); const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 16; glide(lg.gain, t, 90, 2, 0.55);
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.6); glide(o.frequency, t, 150, 330, 0.5); },
    land(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.7); const o = osc(t, 'sine', 120, d, 0.002, 0.02, 0.15, 0.7); glide(o.frequency, t, 140, 55, 0.15); nz(t, d, 0.002, 0, 0.12, 0.3, 'lowpass', 1200, 0.8); },
    thud(c, t, R) { const d = out(t, c.pos, 1.0, 0.3); const o = osc(t, 'sine', 90, d, 0.002, 0.04, 0.35, 0.9); glide(o.frequency, t, 110, 38, 0.3); nz(t, d, 0.002, 0.02, 0.3, 0.5, 'lowpass', 700, 1);
      for (let i = 0; i < 3; i++) osc(t + 0.15 + i * 0.12, 'sine', mtof(96 - i * 3), d, 0.002, 0, 0.3, 0.12); },   // little "stars" ringing
    dash(c, t, R) { SFX.whoosh({ pos: c.pos, gain: 0.8 }, t, R); const d = out(t, c.pos, 0.35); const o = osc(t, 'square', 300, d, 0.003, 0.05, 0.12, 0.25); glide(o.frequency, t, 300, 1400, 0.16); },
    taunt(c, t, R) { const d = out(t, c.pos, 0.55); vox(t, d, 420, 0.18, 'e', 0.45, 1.25); vox(t + 0.2, d, 470, 0.35, 'a', 0.45, 0.8);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 110; const g = ctx.createGain(); env(g.gain, t + 0.55, 0.01, 0.35, 0.1, 0.2); const tr = ctx.createOscillator(), tg = ctx.createGain(); tr.frequency.value = 38; tg.gain.value = 0.2; tr.connect(tg); tg.connect(g.gain);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; o.connect(f); f.connect(g); g.connect(d); o.start(t + 0.5); o.stop(t + 1.1); tr.start(t + 0.5); tr.stop(t + 1.1); },
    trip(c, t, R) { const d = out(t, c.pos, 0.8); nz(t, d, 0.005, 0.06, 0.1, 0.5, 'bandpass', 1800, 1.2); const o = osc(t + 0.05, 'triangle', 800, d, 0.005, 0.1, 0.2, 0.35); glide(o.frequency, t + 0.05, 900, 300, 0.3); },
    slowmo(c, t, R) { const d = out(t, null, 0.5, 0.6), L = c.len ?? 2.5; const o = osc(t, 'sawtooth', 110, d, 0.4, L - 0.6, 0.6, 0.18); glide(o.frequency, t, 160, 55, 0.8);
      const f = nz(t - 0.2, d, 0.4, 0.1, 0.5, 0.5, 'bandpass', 900, 1.5); glide(f.frequency, t - 0.2, 3000, 200, 0.9); osc(t, 'sine', 45, d, 0.3, L - 0.5, 0.6, 0.5); },
    pouchThud(c, t, R) { SFX.land({ pos: c.pos, gain: 0.5 }, t, R); const d = out(t, c.pos, 0.5); for (let i = 0; i < 6; i++) clink(t + 0.02 + R() * 0.12, d, R, 0.15, 2200); },
    skid(c, t, R) { const d = out(t, c.pos, 0.6); const f = nz(t, d, 0.01, 0.2, 0.2, 0.5, 'bandpass', 2500, 4); glide(f.frequency, t, 3200, 900, 0.4); const o = osc(t, 'triangle', 1600, d, 0.01, 0.15, 0.15, 0.1); glide(o.frequency, t, 1800, 900, 0.3); },
    coin(c, t, R) { const d = out(t, c.pos, (c.gain ?? 0.5) * 0.5, 0.35); clink(t, d, R, 0.45, 3000 * slow(t)); },
    coinIn(c, t, R) { const d = out(t, c.pos, c.gain ?? 0.5, 0.15); clink(t, d, R, 0.25, 2300); nz(t, d, 0.002, 0, 0.05, 0.12, 'lowpass', 1500, 1); },
    pick(c, t, R) { const d = out(t, c.pos, 0.6); nz(t, d, 0.03, 0.08, 0.12, 0.3, 'bandpass', 1500, 1.2); for (let i = 0; i < 5; i++) clink(t + 0.03 + R() * 0.15, d, R, 0.13, 2400); },
    coinJingle(c, t, R) { const d = out(t, c.pos, 0.7, 0.3); for (let i = 0; i < 12; i++) clink(t + R() * 0.45, d, R, 0.18, 2600); },
    party(c, t, R) { const d = out(t, c.pos, 0.6, 0.3); nz(t, d, 0.001, 0.01, 0.15, 0.7, 'highpass', 1500, 0.7);                // popper
      const o = osc(t + 0.12, 'sawtooth', 500, d, 0.02, 0.5, 0.1, 0.18); o.frequency.setValueAtTime(420, t + 0.12); o.frequency.linearRampToValueAtTime(560, t + 0.35); o.frequency.linearRampToValueAtTime(520, t + 0.7); },
    kaching(c, t, R) { const d = out(t, c.pos, 0.7, 0.4); nz(t, d, 0.002, 0.05, 0.08, 0.3, 'bandpass', 1800, 2); for (let i = 0; i < 6; i++) clink(t + 0.05 + i * 0.03, d, R, 0.12, 2500);
      for (const [m, a] of [[1, 1], [2.76, 0.4], [5.4, 0.2]]) osc(t + 0.2, 'sine', 2093 * m, d, 0.002, 0, 1.0, a * 0.35); },
    toss(c, t, R) { const d = out(t, c.pos, 0.35); const f = nz(t, d, 0.05, 0.03, 0.12, 0.4, 'bandpass', 900, 2, R() * 9); glide(f.frequency, t, 600, 1800, 0.2); },
    plop(c, t, R) { const d = out(t, c.pos, 0.5); const o = osc(t, 'sine', 300, d, 0.003, 0.02, 0.1, 0.6); glide(o.frequency, t, 380 + R() * 120, 150, 0.12); nz(t, d, 0.005, 0, 0.1, 0.2, 'lowpass', 1100, 1); },
    bunPlop(c, t, R) { SFX.plop({ pos: c.pos }, t, R); SFX.squish({ pos: c.pos, gain: 0.4, len: 0.15 }, t + 0.03, R); },
    step(c, t, R) {                                                // little padded paws
      const run = (c.speed || 0) > 1.6, d = out(t, c.pos, (run ? 0.32 : 0.2) * slow(t), 0.08), p = { Bao: 1, Kiko: 0.85, Tami: 1.15 }[c.who] || 1;
      nz(t, d, 0.003, 0, run ? 0.07 : 0.05, 0.6, 'lowpass', (900 + R() * 300) * p * slow(t), 1.2, R() * 30);
      const o = osc(t, 'sine', 160 * p, d, 0.002, 0, 0.05, 0.4); glide(o.frequency, t, 190 * p, 90, 0.05);
    },
  };

  const missing = new Set();
  episode.cues.forEach((c, i) => {
    if (c.t < 0 || c.t >= dur) return;
    const f = SFX[c.type]; if (!f) { missing.add(c.type); return; }
    f(c, c.t, rng(1000 + (c.seed ?? i) * 7 + i));
  });
  if (missing.size) console.warn('[audio] no sound for cue types: ' + [...missing].join(', '));

  /* ---------------- ambience: a quiet market street ---------------- */
  {
    const g = ctx.createGain(); g.gain.value = 0.06; g.connect(master);
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    s.connect(f); f.connect(g); s.start(0); s.stop(dur);
    g.gain.setValueAtTime(0.06, 38.0); g.gain.linearRampToValueAtTime(0.015, 38.4); g.gain.setValueAtTime(0.015, 40.8); g.gain.linearRampToValueAtTime(0.06, 41.4);
    const R = rng(77);                                              // distant birds and wind chimes
    for (let t = 1.5; t < dur - 1; t += 2.5 + R() * 4) {
      const d = out(t, null, 0.12, 0.6);
      if (R() < 0.6) { for (let k = 0; k < 2 + (R() * 3 | 0); k++) { const o = osc(t + k * 0.09, 'sine', 3200, d, 0.005, 0.02, 0.05, 0.3); glide(o.frequency, t + k * 0.09, 3400 + R() * 800, 2600, 0.07); } }
      else for (let k = 0; k < 3; k++) osc(t + k * 0.2 + R() * 0.1, 'sine', mtof([88, 91, 93, 96][R() * 4 | 0]), d, 0.002, 0, 1.2, 0.25);
    }
  }

  /* ---------------- music ---------------- */
  renderMusic(ctx, episode, musicBus, verb, noise);

  const buf = await ctx.startRendering();
  return { wavBase64: wavBase64(buf), cues: episode.cues };
}

/* =================================================================== music */
// Pentatonic, light, "small shop" flavour: plucked zither, marimba, woodblocks, soft pads. One generator per mood.
function renderMusic(ctx, episode, bus, verb, noise) {
  const send = ctx.createGain(); send.gain.value = 0.35; send.connect(verb);
  const mb = ctx.createGain(); mb.connect(bus); mb.connect(send);
  const ksCache = new Map();
  const ks = (midi, dec = 0.996) => {                                // Karplus-Strong pluck, rendered once per note
    const key = midi + ':' + dec; if (ksCache.has(key)) return ksCache.get(key);
    const f = mtof(midi), n = Math.round(SR / f), len = SR * 2.2, b = ctx.createBuffer(1, len, SR), d = b.getChannelData(0), R = rng(midi);
    const line = new Float32Array(n); for (let i = 0; i < n; i++) line[i] = R() * 2 - 1;
    let p = 0, prev = 0; for (let i = 0; i < len; i++) { const v = line[p]; const nv = dec * 0.5 * (v + prev); prev = v; line[p] = nv; d[i] = v; p = (p + 1) % n; }
    ksCache.set(key, b); return b;
  };
  const pluck = (t, m, g = 0.3, dec) => { const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = ks(m, dec); a.gain.value = g; s.connect(a); a.connect(mb); s.start(t); s.stop(t + 2.2); };
  const ar = (p, t, a, r, peak) => { p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(peak, t + a); p.exponentialRampToValueAtTime(0.0001, t + a + r); return t + a + r; };
  const marimba = (t, m, g = 0.25) => { const f = mtof(m); for (const [k, a, r] of [[1, 1, 0.45], [4, 0.25, 0.08], [10, 0.06, 0.03]]) { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = f * k; const end = ar(e.gain, t, 0.003, r, g * a); o.connect(e); e.connect(mb); o.start(t); o.stop(end + 0.02); } };
  const bass = (t, m, d, g = 0.35) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'triangle'; o.frequency.value = mtof(m); const end = ar(e.gain, t, 0.01, d, g); o.connect(e); e.connect(mb); o.start(t); o.stop(end + 0.02); };
  const hit = (t, kind, g = 0.3) => {
    if (kind === 'kick' || kind === 'taiko') { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.setValueAtTime(kind === 'taiko' ? 120 : 150, t); o.frequency.exponentialRampToValueAtTime(kind === 'taiko' ? 50 : 45, t + 0.15); const end = ar(e.gain, t, 0.002, kind === 'taiko' ? 0.45 : 0.25, g * 1.4); o.connect(e); e.connect(mb); o.start(t); o.stop(end + 0.02); if (kind !== 'taiko') return; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = noise;
    const P = { block: ['bandpass', 1700, 8, 0.05], shaker: ['highpass', 6500, 0.7, 0.05], clap: ['bandpass', 1400, 1.2, 0.12], taiko: ['lowpass', 400, 1, 0.3], hat: ['highpass', 8000, 0.7, 0.03], kick: ['lowpass', 200, 1, 0.01] }[kind];
    f.type = P[0]; f.frequency.value = P[1]; f.Q.value = P[2]; const end = ar(e.gain, t, 0.001, P[3], g); s.connect(f); f.connect(e); e.connect(mb); s.start(t, (t * 0.731) % 2.5); s.stop(end + 0.02);
    if (kind === 'block') { const o = ctx.createOscillator(), e2 = ctx.createGain(); o.frequency.value = 900; const end2 = ar(e2.gain, t, 0.001, 0.04, g * 0.8); o.connect(e2); e2.connect(mb); o.start(t); o.stop(end2 + 0.02); }
  };
  const pad = (t, d, ms, g = 0.08) => { for (const m of ms) for (const det of [-6, 6]) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), e = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det; f.type = 'lowpass'; f.frequency.value = 1100;
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + Math.min(0.8, d * 0.4)); e.gain.setValueAtTime(g, t + d - Math.min(0.8, d * 0.3)); e.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(f); f.connect(e); e.connect(mb); o.start(t); o.stop(t + d + 0.05); } };
  const gong = (t, g = 0.3) => { for (const [k, a] of [[1, 1], [1.48, 0.6], [2.03, 0.4], [2.68, 0.3], [3.4, 0.2]]) { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = 110 * k; const end = ar(e.gain, t, 0.01, 2.5, g * a * 0.5); o.connect(e); e.connect(mb); o.start(t); o.stop(end + 0.02); } };
  const erhu = (t, notes, step, g = 0.12) => {                       // bowed lead: sawtooth, soft filter, vibrato, legato
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), e = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 1800; f.Q.value = 2; lfo.frequency.value = 5.2; lg.gain.value = 0; lfo.connect(lg); lg.connect(o.detune);
    e.gain.setValueAtTime(0, t);
    notes.forEach((m, i) => { const ti = t + i * step; if (m == null) { e.gain.setTargetAtTime(0, ti, 0.05); return; } o.frequency.setTargetAtTime(mtof(m), ti, 0.03); e.gain.setTargetAtTime(g, ti, 0.06); lg.gain.setValueAtTime(0, ti); lg.gain.linearRampToValueAtTime(18, ti + step * 0.8); });
    const end = t + notes.length * step; e.gain.setTargetAtTime(0, end, 0.1);
    o.connect(f); f.connect(e); e.connect(mb); o.start(t); o.stop(end + 0.6); lfo.start(t); lfo.stop(end + 0.6);
  };

  // C major pentatonic in midi; melodies are generated from a seeded walk so every episode can reuse the moods
  const PENT = [0, 2, 4, 7, 9], deg = (root, i) => root + PENT[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
  const walk = (R, n, start = 5, range = [2, 10]) => { const out = []; let x = start; for (let i = 0; i < n; i++) { x = clamp(x + [-2, -1, -1, 0, 1, 1, 2][R() * 7 | 0], range[0], range[1]); out.push(x); } return out; };

  const MOODS = {
    market(t0, t1) {                                                 // bright, bouncy, 104 bpm
      const b = 60 / 104, R = rng(1), mel = walk(R, 16, 6);
      for (let k = 0, t = t0; t < t1; k++, t += b) {
        const bar = Math.floor(k / 4) % 4, root = [48, 53, 55, 48][bar];
        bass(t, root - (k % 2 ? -7 : 0), b * 0.8, 0.28); if (k % 2) hit(t, 'block', 0.12); hit(t + b / 2, 'shaker', 0.06);
        marimba(t + b / 2, root + 12 + [4, 7][k % 2], 0.12);
        if (R() < 0.85) pluck(t, deg(60, mel[k % 16]), 0.28); if (R() < 0.3) pluck(t + b / 2, deg(60, mel[(k + 3) % 16] + 1), 0.18);
      }
    },
    curious(t0, t1) {                                                // a sly little stranger, 96 bpm, sparser
      const b = 60 / 96, R = rng(2);
      for (let k = 0, t = t0; t < t1; k++, t += b) {
        const root = [45, 45, 50, 52][Math.floor(k / 4) % 4]; bass(t, root, b * 0.4, 0.3); if (k % 4 === 2) hit(t, 'block', 0.14);
        if (k % 2 === 0) pluck(t + b * 0.5, deg(57, 5 + (R() * 5 | 0)), 0.22); if (R() < 0.4) marimba(t + b * 0.75, deg(69, R() * 5 | 0), 0.1);
      }
    },
    sneak(t0, t1) {                                                  // tiptoe pizzicato, staccato bass on the beat
      const b = 60 / 92, R = rng(3), line = [45, 48, 50, 52, 50, 48, 45, 43];
      for (let k = 0, t = t0; t < t1; k++, t += b / 2) {
        if (k % 2 === 0) bass(t, line[(k / 2) % 8], 0.12, 0.35); else pluck(t, line[((k - 1) / 2) % 8] + 24, 0.2, 0.985);
        if (k % 4 === 3) hit(t, 'block', 0.1); if (k % 8 === 7 && R() < 0.7) marimba(t, 81, 0.08);
      }
    },
    chase(t0, t1) {                                                  // fast and frantic, 160 bpm, taiko + running zither
      const b = 60 / 160, R = rng(4), mel = walk(R, 32, 7, [3, 12]);
      for (let k = 0, t = t0; t < t1; k++, t += b) {
        const root = [45, 45, 48, 50][Math.floor(k / 8) % 4];
        if (k % 4 === 0) hit(t, 'taiko', 0.35); if (k % 4 === 2) hit(t, 'clap', 0.15); hit(t, 'hat', 0.05); hit(t + b / 2, 'shaker', 0.05);
        bass(t, root + (k % 2 ? 12 : 0), b * 0.7, 0.3);
        pluck(t, deg(57, mel[k % 32]), 0.22, 0.99); pluck(t + b / 2, deg(57, mel[(k + 5) % 32] + 2), 0.14, 0.99);
      }
      erhu(t0 + 1.5, [69, 72, 74, 76, 74, 72, 69, null, 72, 74, 76, 79, 81, 79, 76, null], b * 2, 0.08);
    },
    slowmo(t0, t1) { pad(t0, t1 - t0 + 0.4, [33, 40, 45], 0.07); for (let t = t0 + 0.3; t < t1; t += 0.9) marimba(t, 81 + (t * 7 | 0) % 3 * 2, 0.05); },
    hush(t0, t1) {                                                   // the quiet after the fall
      pad(t0, t1 - t0 + 0.6, [45, 52, 57], 0.05);
      for (let t = t0 + 0.8; t < t1 - 0.5; t += 1.6) marimba(t, [81, 79, 76, 74][Math.round((t - t0) / 1.6) % 4], 0.07);
    },
    tender(t0, t1) {                                                 // warm and kind, 72 bpm, bowed melody
      const b = 60 / 72; pad(t0, t1 - t0 + 0.6, [48, 55, 64], 0.05);
      for (let k = 0, t = t0; t < t1; k++, t += b) { bass(t, [48, 45, 41, 43][Math.floor(k / 2) % 4], b * 1.6, 0.2); pluck(t + b / 2, [67, 72, 76, 74][k % 4], 0.12); }
      erhu(t0 + 0.5, [72, 74, 76, 79, 76, 74, 72, 69, 72, 74, 72], b, 0.09);
    },
    party(t0, t1) {                                                  // celebration! 128 bpm, gong + claps
      const b = 60 / 128, R = rng(8), mel = [12, 11, 10, 11, 12, 14, 12, 10, 9, 10, 11, 12, 14, 15, 14, 12];
      gong(t0, 0.25);
      for (let k = 0, t = t0; t < t1; k++, t += b) {
        const root = [48, 53, 55, 48][Math.floor(k / 4) % 4]; hit(t, k % 2 ? 'clap' : 'kick', k % 2 ? 0.2 : 0.3); hit(t + b / 2, 'shaker', 0.07);
        bass(t, root, b * 0.6, 0.3); marimba(t + b / 2, root + 24 + (k % 2 ? 4 : 7), 0.12);
        pluck(t, deg(60, mel[k % 16] - 4), 0.26); if (R() < 0.5) pluck(t + b / 2, deg(60, mel[(k + 1) % 16] - 3), 0.16);
      }
    },
  };

  const plan = [...episode.music].sort((a, b) => a.t - b.t);
  plan.forEach((m, i) => {
    const t0 = m.t, t1 = i + 1 < plan.length ? plan[i + 1].t : episode.duration;
    if (!MOODS[m.mood]) { console.warn('[audio] unknown mood ' + m.mood); return; }
    MOODS[m.mood](t0, t1);
  });
  // short crossfades: dip the music bus at each change, and end with a fade
  plan.forEach(m => { if (m.t > 0) { mb.gain.setValueAtTime(1, m.t - 0.12); mb.gain.linearRampToValueAtTime(0.5, m.t - 0.01); mb.gain.linearRampToValueAtTime(1, m.t + 0.2); } });
  mb.gain.setValueAtTime(1, episode.duration - 1.2); mb.gain.linearRampToValueAtTime(0.0001, episode.duration - 0.05);
}

/* =================================================================== utils */
function noiseBuffer(ctx, secs) { const b = ctx.createBuffer(1, secs * SR, SR), d = b.getChannelData(0), R = rng(99); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; return b; }
function impulse(ctx, secs, decay) {
  const n = secs * SR, b = ctx.createBuffer(2, n, SR), R = rng(5);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n, a = 0.15 + 0.8 * k; lp = lp * a + (R() * 2 - 1) * (1 - a); d[i] = lp * Math.pow(1 - k, decay) * (i < 0.004 * SR ? 0 : 1); } }
  return b;
}
function wavBase64(buf) {
  const n = buf.length, ch = buf.numberOfChannels, bytes = new Uint8Array(44 + n * ch * 2), v = new DataView(bytes.buffer);
  const s = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { v.setInt16(o, clamp(data[c][i], -1, 1) * 32767, true); o += 2; }
  let bin = ''; const CH = 0x8000; for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(bin);
}
