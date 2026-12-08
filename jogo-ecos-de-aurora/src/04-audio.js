// ===== Áudio procedural (WebAudio): trilha por mapa + efeitos sonoros =====
const Audio = {
  ctx: null, master: null, music: null, sfx: null, noiseBuf: null,
  musicOn: true, sfxOn: true, theme: null, nextTime: 0, step: 0, timer: null, song: null,
  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.7; this.master.connect(this.ctx.destination);
      this.music = this.ctx.createGain(); this.music.gain.value = this.musicOn ? 0.32 : 0; this.music.connect(this.master);
      this.sfx = this.ctx.createGain(); this.sfx.gain.value = this.sfxOn ? 0.55 : 0; this.sfx.connect(this.master);
      const len = this.ctx.sampleRate * 0.5; this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.timer = setInterval(() => this.tick(), 30);
    } catch (e) { this.ctx = null; }
  },
  setMusic(on) { this.musicOn = on; if (this.music) this.music.gain.setTargetAtTime(on ? 0.32 : 0, this.ctx.currentTime, 0.2); },
  setSfx(on) { this.sfxOn = on; if (this.sfx) this.sfx.gain.value = on ? 0.55 : 0; },
  THEMES: {
    vila: { bpm: 104, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], lead: 'triangle', drums: 1, seed: 3 },
    campo: { bpm: 118, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0, 5, 3, 1, 4], lead: 'square', drums: 2, seed: 7 },
    bosque: { bpm: 92, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 6], lead: 'triangle', drums: 1, seed: 13 },
    praia: { bpm: 112, root: 64, scale: [0, 2, 4, 7, 9], prog: [0, 3, 4, 3], lead: 'sine', drums: 2, seed: 17 },
    dunas: { bpm: 100, root: 59, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 0, 5, 4], lead: 'sawtooth', drums: 2, seed: 23 },
    caverna: { bpm: 80, root: 55, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 3, 4], lead: 'sine', drums: 0, seed: 29 },
    pico: { bpm: 96, root: 62, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 6, 5, 4], lead: 'triangle', drums: 1, seed: 31 },
    ruinas: { bpm: 88, root: 52, scale: [0, 1, 3, 5, 6, 8, 10], prog: [0, 1, 5, 4], lead: 'sawtooth', drums: 1, seed: 37 },
    titulo: { bpm: 84, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], lead: 'triangle', drums: 0, seed: 41 },
  },
  play(name) {
    if (this.theme === name) return;
    this.theme = name; const t = this.THEMES[name]; if (!t) return;
    const r = mulberry32(t.seed * 1000 + 7);
    // melodia: 8 compassos x 8 colcheias
    const steps = t.prog.length * 8, mel = [];
    let deg = 4;
    for (let i = 0; i < steps; i++) {
      const bar = Math.floor(i / 8), pos = i % 8;
      const chord = t.prog[bar % t.prog.length];
      if (pos === 0 || pos === 4) { const ct = [0, 2, 4][Math.floor(r() * 3)]; deg = chord + ct; mel.push(deg); continue; }
      if (r() < (t.drums ? 0.32 : 0.5)) { mel.push(null); continue; }
      deg += [-2, -1, -1, 1, 1, 2, 0][Math.floor(r() * 7)];
      deg = clamp(deg, chord - 3, chord + 9);
      mel.push(deg);
    }
    this.song = { t, mel, steps };
    this.step = 0; if (this.ctx) this.nextTime = this.ctx.currentTime + 0.1;
  },
  noteFreq(t, deg, oct = 0) {
    const sc = t.scale, n = sc.length;
    const o = Math.floor(deg / n), i = ((deg % n) + n) % n;
    return 440 * Math.pow(2, (t.root + sc[i] + 12 * (o + oct) - 69) / 12);
  },
  tone(freq, time, dur, type, vol, dest, attack = 0.01, cutoff = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, time); g.gain.linearRampToValueAtTime(vol, time + attack); g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    if (cutoff) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(dest); o.start(time); o.stop(time + dur + 0.05);
  },
  noise(time, dur, vol, dest, hp = 6000) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = this.noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, time); g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(time); s.stop(time + dur + 0.02);
  },
  tick() {
    if (!this.ctx || !this.song || this.ctx.state !== 'running') return;
    const { t, mel, steps } = this.song; const spb = 60 / t.bpm / 2;
    if (this.nextTime < this.ctx.currentTime - 0.05) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.2) {
      const i = this.step % steps, pos = i % 8, bar = Math.floor(i / 8), chord = t.prog[bar % t.prog.length], tm = this.nextTime;
      if (this.musicOn) {
        const m = mel[i];
        if (m != null) this.tone(this.noteFreq(t, m, 1), tm, spb * 1.8, t.lead, t.lead === 'square' || t.lead === 'sawtooth' ? 0.045 : 0.09, this.music, 0.01, t.lead === 'sawtooth' ? 1800 : t.lead === 'square' ? 2600 : 0);
        if (pos === 0 || pos === 4 || (t.drums === 2 && pos === 6)) this.tone(this.noteFreq(t, chord, -2), tm, spb * 3.5, 'triangle', 0.16, this.music, 0.01);
        if (pos === 0) for (const k of [0, 2, 4]) this.tone(this.noteFreq(t, chord + k, 0), tm, spb * 8, 'sine', 0.028, this.music, 0.3);
        if (pos % 2 === 1 && pos !== 7) this.tone(this.noteFreq(t, chord + [0, 2, 4][(pos >> 1) % 3], 1), tm, spb * 0.9, 'sine', 0.025, this.music);
        if (t.drums) {
          if (pos % 2 === 1) this.noise(tm, 0.04, 0.05, this.music, 7000);
          if (pos === 0 || (t.drums === 2 && pos === 4)) { this.tone(110, tm, 0.15, 'sine', 0.25, this.music, 0.002); }
          if (pos === 4 && t.drums === 1) this.noise(tm, 0.12, 0.06, this.music, 1500);
          if (t.drums === 2 && (pos === 2 || pos === 6)) this.noise(tm, 0.1, 0.06, this.music, 1800);
        }
      }
      this.nextTime += spb; this.step++;
    }
  },
  // ---- efeitos ----
  fx(name, opt) {
    if (!this.ctx || !this.sfxOn) return;
    const c = this.ctx, t = c.currentTime, d = this.sfx;
    switch (name) {
      case 'swing': this.noise(t, 0.08, 0.15, d, 2500); break;
      case 'hit': this.tone(180, t, 0.08, 'square', 0.12, d, 0.002, 900); this.noise(t, 0.06, 0.2, d, 1200); break;
      case 'crit': this.tone(260, t, 0.12, 'square', 0.14, d, 0.002, 1400); this.noise(t, 0.1, 0.25, d, 900); this.tone(880, t + 0.03, 0.15, 'triangle', 0.08, d); break;
      case 'miss': this.noise(t, 0.12, 0.06, d, 4000); break;
      case 'hurt': this.tone(140, t, 0.12, 'sawtooth', 0.1, d, 0.002, 700); break;
      case 'arrow': this.noise(t, 0.12, 0.12, d, 3000); this.tone(900, t, 0.06, 'triangle', 0.05, d); break;
      case 'magic': { const f = opt === 'fogo' ? 300 : opt === 'agua' ? 700 : opt === 'vento' ? 1000 : opt === 'sagrado' ? 1200 : 500;
        this.tone(f, t, 0.25, 'triangle', 0.1, d); this.tone(f * 1.5, t + 0.05, 0.25, 'sine', 0.08, d); this.noise(t, 0.2, 0.05, d, 2000); break; }
      case 'boom': this.tone(70, t, 0.4, 'sine', 0.35, d, 0.002); this.noise(t, 0.35, 0.3, d, 300); break;
      case 'heal': [0, 4, 7, 12].forEach((s, i) => this.tone(523 * Math.pow(2, s / 12), t + i * 0.06, 0.3, 'sine', 0.08, d)); break;
      case 'buff': [0, 7, 12].forEach((s, i) => this.tone(392 * Math.pow(2, s / 12), t + i * 0.07, 0.35, 'triangle', 0.08, d)); break;
      case 'levelup': [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => this.tone(523 * Math.pow(2, s / 12), t + i * 0.08, 0.5, 'triangle', 0.1, d)); break;
      case 'job': [0, 5, 9, 12].forEach((s, i) => this.tone(440 * Math.pow(2, s / 12), t + i * 0.08, 0.4, 'square', 0.04, d, 0.01, 2500)); break;
      case 'pickup': this.tone(880, t, 0.08, 'sine', 0.08, d); this.tone(1320, t + 0.05, 0.1, 'sine', 0.06, d); break;
      case 'coin': this.tone(1500, t, 0.06, 'square', 0.04, d, 0.002, 4000); this.tone(2000, t + 0.05, 0.12, 'square', 0.04, d, 0.002, 4000); break;
      case 'click': this.tone(660, t, 0.04, 'sine', 0.05, d); break;
      case 'die': [12, 7, 3, 0].forEach((s, i) => this.tone(330 * Math.pow(2, s / 12), t + i * 0.15, 0.4, 'triangle', 0.1, d)); break;
      case 'mobdie': this.tone(400, t, 0.15, 'sine', 0.08, d); this.tone(200, t + 0.05, 0.2, 'sine', 0.06, d); break;
      case 'portal': for (let i = 0; i < 6; i++) this.tone(300 + i * 120, t + i * 0.04, 0.3, 'sine', 0.05, d); break;
      case 'fail': this.tone(200, t, 0.3, 'sawtooth', 0.1, d, 0.002, 800); this.tone(150, t + 0.15, 0.4, 'sawtooth', 0.1, d, 0.002, 600); break;
      case 'boss': [0, 3, 6, 9].forEach((s, i) => this.tone(110 * Math.pow(2, s / 12), t + i * 0.2, 0.8, 'sawtooth', 0.08, d, 0.02, 900)); break;
      case 'step': this.noise(t, 0.03, 0.02, d, 2000); break;
    }
  },
};
