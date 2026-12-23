// Todo o som é sintetizado na hora: não há arquivos de áudio.
const Som = (() => {
  let ac, mestre, eco, mudo = false, nota = 0, tNota = 0, tSino = 0;
  const escala = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  function liga() {
    if (ac) { ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const comp = ac.createDynamicsCompressor();
    mestre = ac.createGain(); mestre.gain.value = mudo ? 0 : .55;
    mestre.connect(comp).connect(ac.destination);
    const n = ac.sampleRate * 2.2 | 0, buf = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    const conv = ac.createConvolver(); conv.buffer = buf;
    eco = ac.createGain(); eco.gain.value = .35; eco.connect(conv).connect(mestre);
    // Fundo: duas notas graves e um chiado de água.
    for (const [f, v] of [[55, .05], [82.6, .028]]) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(mestre); o.start();
    }
    chiado(1e9, 320, .7, .02, 'lowpass');
  }

  function chiado(dur, f, q, v, tipo = 'bandpass', f2) {
    if (!ac) return;
    const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = b; s.loop = true; fl.type = tipo; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(v, t);
    s.connect(fl).connect(g).connect(mestre); s.start();
    if (dur < 60) { g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.stop(t + dur); }
  }

  // Um sino é uma soma de parciais fora da série harmônica.
  function sino(f, v, dur) {
    if (!ac) return;
    const t = ac.currentTime;
    for (const [r, a, k] of [[.5, .5, 1.2], [1, 1, 1], [1.19, .55, .8], [1.5, .35, .6], [2, .5, .5], [2.74, .22, .3], [4.1, .12, .18]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f * r; g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(.0006, t + dur * k);
      o.connect(g); g.connect(mestre); g.connect(eco); o.start(t); o.stop(t + dur * k);
    }
  }

  function tom(f, f2, v, dur, tipo = 'sine') {
    if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(mestre); o.start(); o.stop(t + dur);
  }

  const fx = {
    golpe() { chiado(.11, 1500, 1.2, .16, 'bandpass', 3600); },
    // Acertos seguidos sobem a escala: o combate vira melodia.
    acerto() { const t = ac ? ac.currentTime : 0; nota = t - tNota < 1.6 ? (nota + 1) % escala.length : 0; tNota = t; sino(escala[nota], .16, .7); chiado(.06, 900, .8, .3); },
    pulo() { tom(210, 380, .07, .12); },
    pouso() { chiado(.07, 240, .8, .22, 'lowpass'); },
    repique() { chiado(.24, 700, .9, .28, 'bandpass', 2800); sino(587, .07, .4); },
    dor() { tom(260, 70, .3, .28, 'sawtooth'); sino(155, .3, .9); },
    cura() { sino(523.25, .13, 1.2); sino(783.99, .1, 1.4); },
    carrega() { tom(180, 420, .05, .8); },
    onda() { sino(293.66, .28, 1.1); chiado(.3, 500, .7, .25, 'bandpass', 1600); },
    quebra() { chiado(.4, 700, .6, .5, 'lowpass', 120); tom(120, 45, .3, .3); },
    pedra() { sino(1318, .06, .2); chiado(.05, 2500, 2, .15); },
    buzio() { tom(1250 + Math.random() * 300, 1900, .04, .07); },
    aviso() { tom(130, 170, .16, .35, 'sawtooth'); },
    baque() { tom(95, 34, .6, .4); chiado(.32, 200, .7, .6, 'lowpass'); },
    morte() { sino(98, .5, 3.2); tom(220, 40, .3, 1.1); },
    banco() { [392, 523.25, 659.25].forEach((f, i) => setTimeout(() => sino(f, .11, 1.8), i * 150)); },
    poder() { [293.66, 440, 587.33, 880].forEach((f, i) => setTimeout(() => sino(f, .18, 2.4), i * 190)); },
    acorda() { sino(73.4, .75, 4); chiado(1.2, 140, .7, .5, 'lowpass'); },
    final() { [0, 2100, 4200].forEach((d, i) => setTimeout(() => { sino(98, .75, 5); sino(196, .3, 4); if (i === 2) sino(294, .3, 5); }, d)); },
    fala() { tom(330 + Math.random() * 70, 280, .035, .06, 'triangle'); },
  };

  return {
    liga,
    toca(n) { if (ac && !mudo) fx[n]?.(); },
    // Um sino distante de vez em quando.
    ambiente(dt) { if (!ac || mudo) return; tSino -= dt; if (tSino <= 0) { if (tSino > -5) sino([98, 110, 146.8][Math.random() * 3 | 0], .05, 4); tSino = 8 + Math.random() * 9; } },
    alterna() { mudo = !mudo; if (mestre) mestre.gain.value = mudo ? 0 : .55; return mudo; },
    pausa(p) { if (ac) p ? ac.suspend() : ac.resume(); },
  };
})();
