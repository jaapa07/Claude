// ad.js: shared engine for the two 30 s commercials. Page contract: window.READY, window.TOTAL, window.seek(t), canvas#film 1080x1920.
// A page sets window.AD = { total, lines: [display text per line], scenes: (T) => [...] } and loads timing.js before this file.
(() => {
  const W = 1080, H = 1920;
  const C = { navy: '#0b1633', blue: '#1d4fb0', blue2: '#2b63d6', clay: '#c79a6a', gold: '#f5b942', red: '#e0483a', cream: '#f6f1e7', ink: '#0d1220' };
  const cv = document.getElementById('film'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const AD = window.AD, TM = window.TIMING;

  // ---------- timing helpers ----------
  const lines = TM.lines.map((l, i) => ({ s: l.words[0].s, e: l.words[l.words.length - 1].e, words: l.words, text: AD.lines[i] }));
  const T = {
    s: i => lines[i].s, e: i => lines[i].e,
    w: (i, j) => lines[i].words[Math.min(j, lines[i].words.length - 1)].s,   // start of display word j in line i
  };

  // ---------- captions: display words, grouped into short chunks ----------
  const FUNC = new Set('o os a as um uma de do da dos das em no na nos nas pra para por com sem e ou mas que se ao não é eu você'.split(' '));
  const CHUNKS = [];
  lines.forEach((l, li) => {
    if ((AD.skipCaption || []).includes(li)) return;           // the call to action shows its own title
    let cur = [];
    l.words.forEach((w, k) => {
      cur.push(w);
      const bare = w.w.toLowerCase().replace(/[.,!?:;]/g, '');
      const punct = /[.,!?:;]$/.test(w.w);
      const last = k === l.words.length - 1;
      if (last || ((punct || cur.length >= 3) && !FUNC.has(bare))) { CHUNKS.push({ s: cur[0].s, e: cur[cur.length - 1].e, words: cur }); cur = []; }
    });
  });
  window.CHUNKS = CHUNKS;

  // ---------- easing / math ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const back = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const prog = (t, a, d) => clamp((t - a) / d);

  // ---------- assets ----------
  const IMG = {}, BLUR = {};
  const files = new Set(); AD.images.forEach(f => files.add(f));
  function loadImg(f) { return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('image ' + f)); im.src = '../img/' + f; }); }
  function blurOf(im) {
    const c = document.createElement('canvas'); c.width = 270; c.height = 480; const x = c.getContext('2d');
    x.filter = 'blur(14px) saturate(1.3) brightness(0.55)';
    cover(x, im, -40, -40, 350, 560, 1, .5, .5);
    return c;
  }
  // draw image to cover rect (x,y,w,h) with zoom z and focal point (fx,fy) in 0..1
  function cover(x, im, rx, ry, rw, rh, z = 1, fx = .5, fy = .5) {
    const s = Math.max(rw / im.width, rh / im.height) * z;
    const dw = im.width * s, dh = im.height * s;
    x.drawImage(im, rx + (rw - dw) * fx, ry + (rh - dh) * fy, dw, dh);
  }
  function rrect(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

  // ---------- drawing primitives ----------
  function bgImage(f, t, a = 1) {
    g.save(); g.globalAlpha = a;
    const z = 1.08 + 0.04 * Math.sin(t * .3);
    g.drawImage(BLUR[f], (W - W * z) / 2, (H - H * z) / 2, W * z, H * z);
    g.restore();
  }
  function bgNavy(t) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#13265a'); gr.addColorStop(1, C.navy);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 2;
    const off = (t * 30) % 90;
    for (let x = -90 + off; x < W; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = -90 + off; y < H; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
  }
  function card(f, cx, cy, w, t, o = {}) {
    const im = IMG[f]; const h = o.h || w * (o.aspect || im.height / im.width);
    g.save(); g.translate(cx, cy); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(o.s ?? 1, o.s ?? 1);
    g.globalAlpha = o.a ?? 1;
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 50; g.shadowOffsetY = 24;
    g.fillStyle = o.frame || '#fff'; rrect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 30); g.fill();
    g.shadowColor = 'transparent';
    rrect(-w / 2, -h / 2, w, h, 22); g.clip();
    g.fillStyle = o.fill || '#000'; g.fillRect(-w / 2, -h / 2, w, h);
    const z = lerp(o.z0 ?? 1.04, o.z1 ?? 1.16, o.kt ?? 0);
    if (o.contain) { const s = Math.min(w / im.width, h / im.height) * z; g.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); }
    else cover(g, im, -w / 2, -h / 2, w, h, z, o.fx ?? .5, o.fy ?? .5);
    g.restore();
    return h;
  }
  function font(px, fam = 'Oswald', wt = 700) { g.font = `${wt} ${px}px ${fam}`; }
  function text(s, x, y, o = {}) {
    font(o.px || 100, o.fam, o.wt); g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic';
    g.save(); g.globalAlpha = o.a ?? 1;
    if (o.shadow !== false) { g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 24; g.shadowOffsetY = 6; }
    if (o.stroke) { g.lineWidth = o.stroke; g.strokeStyle = o.strokeColor || C.ink; g.lineJoin = 'round'; g.strokeText(s, x, y); }
    g.fillStyle = o.color || '#fff'; g.fillText(s, x, y); g.restore();
  }
  function fit(s, px, maxw, fam, wt) { font(px, fam, wt); while (g.measureText(s).width > maxw && px > 20) { px -= 4; font(px, fam, wt); } return px; }
  // a headline that pops in word by word: words = [{w, at, color}]
  function headline(words, y, t, px = 120, maxw = 980) {
    const full = words.map(w => w.w).join(' '); px = fit(full, px, maxw);
    font(px); const sp = g.measureText(' ').width;
    let x = W / 2 - g.measureText(full).width / 2;
    words.forEach(w => {
      const ww = g.measureText(w.w).width, p = back(prog(t, w.at, .28));
      if (p > 0) {
        g.save(); g.translate(x + ww / 2, y); g.scale(lerp(.6, 1, p), lerp(.6, 1, p)); g.globalAlpha = clamp(p * 1.5);
        text(w.w, 0, 0, { px, color: w.color || '#fff', stroke: 10 }); g.restore();
      }
      x += ww + sp;
    });
  }
  function pill(s, cx, cy, o = {}) {
    const px = o.px || 44; font(px, 'Oswald', 700);
    const w = g.measureText(s).width + px * 1.1, h = px * 1.55;
    g.save(); g.translate(cx, cy); g.scale(o.s ?? 1, o.s ?? 1); g.globalAlpha = o.a ?? 1;
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
    g.fillStyle = o.bg || C.gold; rrect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = o.color || C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, px * 0.04);
    g.restore();
  }

  // ---------- scene renderers ----------
  const R = {};
  // full-bleed blurred image + framed card + headline on top + optional label pill
  R.shot = (sc, t, lt, d) => {
    bgImage(sc.img, t);
    const pin = ease(lt / .35);
    const cy = sc.cy ?? 900;
    card(sc.img, W / 2, cy + (1 - pin) * 120, sc.w || 980, t, { rot: (sc.rot || 0) * pin, s: lerp(.9, 1, pin), a: clamp(pin * 2), kt: lt / d, z0: sc.z0, z1: sc.z1, fx: sc.fx, fy: sc.fy, contain: sc.contain, fill: sc.fill, aspect: sc.aspect });
    if (sc.head) headline(sc.head, sc.hy ?? 390, t, sc.hpx ?? 120);
    if (sc.label) pill(sc.label, W / 2, (sc.ly ?? 1270), { px: 64, s: back(prog(lt, .12, .3)), bg: sc.lbg || C.gold });
  };
  // game names: quick cuts, one per word time
  R.names = (sc, t) => {
    let k = 0; sc.items.forEach((it, i) => { if (t >= it.at) k = i; });
    const it = sc.items[k], lt = t - it.at, nx = sc.items[k + 1] ? sc.items[k + 1].at : sc.end;
    bgImage(it.img, t);
    const p = ease(lt / .2);
    card(it.img, W / 2, 880, 1000, t, { s: lerp(1.08, 1, p), kt: clamp(lt / (nx - it.at)), z0: 1.0, z1: 1.12, rot: (k % 2 ? 1.5 : -1.5), fx: it.fx, fy: it.fy });
    pill(it.name.toUpperCase(), W / 2, 1290, { px: 84, s: back(prog(lt, .02, .22)), bg: k % 2 ? C.cream : C.gold });
    font(40, 'Oswald', 500); text(`${k + 1} / ${sc.items.length}`, W / 2, 420, { px: 46, wt: 500, color: C.cream, a: .85 });
    if (sc.head) headline(sc.head, 360 - 0, t, 96);
  };
  // stacked numbers that count up at word times
  R.stats = (sc, t, lt) => {
    bgNavy(t);
    sc.items.forEach((it, i) => {
      const p = prog(t, it.at, .5), pe = ease(p);
      if (p <= 0) return;
      const y = 470 + i * 360;
      g.save(); g.globalAlpha = clamp(p * 2); g.translate((1 - pe) * -200, 0);
      g.fillStyle = i === sc.items.length - 1 ? C.red : C.blue; rrect(90, y - 150, 900, 290, 36); g.fill();
      const n = it.count ? Math.round(lerp(0, it.n, easeIO(prog(t, it.at, .9)))) : it.n;
      const num = (it.pre || '') + n.toLocaleString('pt-BR') + (it.suf || '');
      text(num, 140, y + 40, { px: 170, align: 'left', color: '#fff', shadow: false });
      text(it.label, 140, y + 105, { px: 52, wt: 500, align: 'left', color: C.cream, shadow: false });
      g.restore();
    });
  };
  // a document window with items that tick in
  R.doc = (sc, t, lt) => {
    bgImage(sc.bg, t, 1);
    const p = ease(lt / .35), x = 90, y = 420 + (1 - p) * 80, w = 900, h = 860;
    g.save(); g.globalAlpha = clamp(p * 2);
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 30;
    g.fillStyle = C.cream; rrect(x, y, w, h, 34); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = C.navy; rrect(x, y, w, 110, [34, 34, 0, 0]); g.fill();
    ['#e0483a', '#f5b942', '#4fbf6a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 60 + i * 46, y + 55, 15, 0, 7); g.fill(); });
    font(44, 'Oswald', 500); g.fillStyle = C.cream; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(sc.title, x + 210, y + 57);
    sc.items.forEach((it, i) => {
      const q = prog(t, it.at, .3); if (q <= 0) return;
      const iy = y + 250 + i * (sc.gap || 210);
      g.save(); g.globalAlpha = clamp(q * 2); g.translate((1 - ease(q)) * 60, 0);
      g.fillStyle = it.color || C.blue; rrect(x + 60, iy - 48, 96, 96, 22); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
      const c = ease(prog(t, it.at + .1, .25));
      g.beginPath(); g.moveTo(x + 84, iy + 2); g.lineTo(x + 84 + 18 * clamp(c * 2), iy + 2 + 18 * clamp(c * 2));
      if (c > .5) g.lineTo(x + 102 + 34 * clamp(c * 2 - 1), iy + 20 - 40 * clamp(c * 2 - 1));
      g.stroke();
      text(it.text, x + 200, iy + 26, { px: it.px || 72, align: 'left', color: C.ink, shadow: false });
      if (it.sub) text(it.sub, x + 202, iy + 82, { px: 36, fam: 'Literata', wt: 400, align: 'left', color: '#55607a', shadow: false });
      g.restore();
    });
    g.restore();
    if (sc.head) headline(sc.head, 300, t, 110);
  };
  // three tiles stacked, each with a label, at word times
  R.trio = (sc, t) => {
    bgNavy(t);
    if (sc.head) headline(sc.head, 250, t, 100);
    sc.items.forEach((it, i) => {
      const p = prog(t, it.at, .35); if (p <= 0) return;
      const cy = 520 + i * 390;
      card(it.img, W / 2 + (i % 2 ? 20 : -20), cy, 840, t, { h: 330, s: lerp(.7, 1, back(p)), a: clamp(p * 2), rot: i % 2 ? 2 : -2, kt: clamp((t - it.at) / 3), fx: it.fx, fy: it.fy, contain: it.contain, fill: it.fill });
      pill(it.label, W / 2 + (i % 2 ? 300 : -300), cy + 150, { px: 50, s: back(prog(t, it.at + .15, .3)), bg: it.bg || C.gold, color: it.color });
    });
  };
  // before / after with a wipe
  R.ba = (sc, t, lt, d) => {
    bgNavy(t);
    const p = easeIO(prog(t, sc.wipe, .7));
    const x = 70, y = 470, w = 940, h = 760;
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 24;
    g.fillStyle = '#fff'; rrect(x - 10, y - 10, w + 20, h + 20, 30); g.fill(); g.restore();
    g.save(); rrect(x, y, w, h, 22); g.clip();
    g.fillStyle = '#f3ead8'; g.fillRect(x, y, w, h);
    cover(g, IMG[sc.before], x, y, w, h, 1.0 + .06 * lt / d, .5, .4);
    g.save(); g.beginPath(); g.rect(x + w * (1 - p), y, w * p + 2, h); g.clip();
    g.fillStyle = '#141018'; g.fillRect(x, y, w, h);
    cover(g, IMG[sc.after], x, y, w, h, 1.02 + .06 * lt / d, .5, .5);
    g.restore();
    if (p > 0 && p < 1) { g.fillStyle = C.gold; g.fillRect(x + w * (1 - p) - 6, y, 12, h); }
    g.restore();
    pill(sc.bl, 300, y + h + 90, { px: 50, bg: C.cream, a: 1 - p * .6 });
    pill(sc.al, 780, y + h + 90, { px: 50, bg: C.gold, a: .4 + p * .6, s: lerp(.9, 1, p) });
    if (sc.head) headline(sc.head, 330, t, 100);
  };
  // typographic slam: lines appear at times
  R.slam = (sc, t) => {
    g.fillStyle = sc.bgc || C.cream; g.fillRect(0, 0, W, H);
    sc.items.forEach(it => {
      const p = prog(t, it.at, .22); if (p <= 0) return;
      const px = fit(it.w, it.px || 150, 960);
      g.save(); g.translate(W / 2, it.y); const s = lerp(1.6, 1, ease(p)); g.scale(s, s); g.globalAlpha = clamp(p * 2);
      if (it.bar) { font(px); const tw = g.measureText(it.w).width; g.fillStyle = it.bar; g.fillRect(-tw / 2 - 30, -px * .95, tw + 60, px * 1.2); }
      text(it.w, 0, 0, { px, color: it.color || C.ink, shadow: false }); g.restore();
    });
  };
  // a broken prototype: jitter, RGB split, red stamp
  R.glitch = (sc, t, lt, d) => {
    bgImage(sc.img, t);
    const on = t >= (sc.gAt ?? 0), jit = on ? (Math.sin(t * 91) > .6 ? 1 : 0) * 18 : 0;
    const pin = ease(lt / .3);
    if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5;
    card(sc.img, W / 2 - 10 - jit, 900, 960, t, { kt: lt / d, rot: -2, frame: '#f22' });
    card(sc.img, W / 2 + 10 + jit, 900, 960, t, { kt: lt / d, rot: -2, frame: '#2af' });
    g.restore(); }
    card(sc.img, W / 2, 900 + (1 - pin) * 100, 960, t, { kt: lt / d, rot: -2 });
    for (let i = 0; i < 6; i++) {                    // tearing bands
      const y = 600 + ((i * 137 + Math.floor(t * 12) * 53) % 600), hh = 10 + (i * 7) % 30;
      if (on && (Math.floor(t * 12) + i) % 3 === 0) { g.drawImage(cv, 0, y, W, hh, (i % 2 ? 1 : -1) * 30, y, W, hh); }
    }
    const sp = back(prog(t, sc.stampAt ?? sc.from + .5, .25));
    if (sp > 0) {
      g.save(); g.translate(W / 2, 1290); g.rotate(-6 * Math.PI / 180); g.scale(lerp(2, 1, sp), lerp(2, 1, sp)); g.globalAlpha = clamp(sp * 2);
      font(110); const tw = g.measureText(sc.stamp).width;
      g.lineWidth = 12; g.strokeStyle = C.red; rrect(-tw / 2 - 40, -100, tw + 80, 140, 18); g.stroke();
      text(sc.stamp, 0, 12, { px: 110, color: C.red, shadow: false }); g.restore();
    }
    if (sc.head) headline(sc.head, 380, t, 110);
  };
  // a generic broken prototype drawn in code: grey boxes, a missing texture, console errors
  R.broken = (sc, t, lt, d) => {
    bgNavy(t);
    const on = t >= (sc.gAt ?? 0), jit = on && Math.sin(t * 91) > .5 ? 14 : 0;
    const pin = ease(lt / .3), x = 70 + jit, y = 560 + (1 - pin) * 100, w = 940, h = 640;
    g.save(); g.globalAlpha = clamp(pin * 2);
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 24;
    g.fillStyle = '#2a2f3a'; rrect(x - 10, y - 70, w + 20, h + 80, 26); g.fill(); g.shadowColor = 'transparent';
    ['#e0483a', '#f5b942', '#4fbf6a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 30 + i * 36, y - 32, 11, 0, 7); g.fill(); });
    text('meu-jogo-v1.html', x + 150, y - 20, { px: 34, wt: 500, align: 'left', color: '#aab', shadow: false });
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#9aa3ad'); sky.addColorStop(1, '#5d646d'); g.fillStyle = sky; g.fillRect(x, y, w, h);
    g.fillStyle = '#6d747c'; g.beginPath(); g.moveTo(x, y + h * .62); g.lineTo(x + w, y + h * .55); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill();
    const box = (bx, by, s, c1, c2) => { g.fillStyle = c1; g.fillRect(bx, by, s, s); g.fillStyle = c2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + s * .3, by - s * .25); g.lineTo(bx + s * 1.3, by - s * .25); g.lineTo(bx + s, by); g.fill(); };
    box(x + 120, y + 330, 120, '#8b9199', '#a7adb4'); box(x + 620, y + 300, 160, '#80868e', '#a0a6ad');
    const tx = x + 360 + Math.sin(t * 40) * (on ? 6 : 0), ty = y + 250;                 // the "player": magenta-black missing texture
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#ff00e6'; g.fillRect(tx + i * 40, ty + j * 40, 40, 40); }
    if (on) { g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(x, y + h - 210, w, 210);
      ['Uncaught TypeError: player is undefined', 'Failed to load texture: hero.png (404)', 'FPS: 3'].forEach((l, i) => {
        if (t >= sc.gAt + i * .18) text('✖ ' + l, x + 30, y + h - 150 + i * 56, { px: 34, fam: 'Literata', wt: 600, align: 'left', color: i === 2 ? '#f5b942' : '#ff6b5e', shadow: false });
      }); }
    g.restore(); g.restore();
    for (let i = 0; i < 6; i++) {
      const by = y + ((i * 137 + Math.floor(t * 12) * 53) % h), hh = 8 + (i * 7) % 26;
      if (on && (Math.floor(t * 12) + i) % 3 === 0) g.drawImage(cv, 0, by, W, hh, (i % 2 ? 1 : -1) * 26, by, W, hh);
    }
    const sp = back(prog(t, sc.stampAt, .25));
    if (sp > 0) {
      g.save(); g.translate(W / 2, 1390); g.rotate(-6 * Math.PI / 180); g.scale(lerp(2, 1, sp), lerp(2, 1, sp)); g.globalAlpha = clamp(sp * 2);
      font(110); const tw = g.measureText(sc.stamp).width;
      g.fillStyle = 'rgba(11,22,51,.85)'; rrect(-tw / 2 - 40, -100, tw + 80, 140, 18); g.fill();
      g.lineWidth = 12; g.strokeStyle = C.red; rrect(-tw / 2 - 40, -100, tw + 80, 140, 18); g.stroke();
      text(sc.stamp, 0, 12, { px: 110, color: C.red, shadow: false }); g.restore();
    }
    if (sc.head) headline(sc.head, 380, t, 110);
  };
  // six games in a grid
  R.mosaic = (sc, t, lt) => {
    bgNavy(t);
    const cw = 470, ch = 300;
    sc.imgs.forEach((f, i) => {
      const p = back(prog(lt, i * .09, .35)); if (p <= 0) return;
      const cx = W / 2 + (i % 2 ? 1 : -1) * 250, cy = 560 + Math.floor(i / 2) * 340;
      card(f, cx, cy, cw, t, { h: ch, s: p, rot: (i % 3 - 1) * 2, kt: clamp(lt / 3) });
    });
    if (sc.head) headline(sc.head, 300, t, 110);
    if (sc.label) pill(sc.label, W / 2, 1470, { px: 60, s: back(prog(t, sc.labelAt ?? sc.from + .6, .3)), bg: C.red, color: '#fff' });
  };
  // rows of label + value (prices, steps) appearing at word times
  R.rows = (sc, t, lt) => {
    bgNavy(t);
    if (sc.head) headline(sc.head, 330, t, 104);
    const n = sc.items.length, gap = sc.gap || 190, y0 = 520 + (4 - n) * gap / 2;
    sc.items.forEach((it, i) => {
      const p = prog(t, it.at, .35); if (p <= 0) return;
      const y = y0 + i * gap, pe = ease(p);
      g.save(); g.globalAlpha = clamp(p * 2); g.translate((1 - pe) * 160, 0);
      g.fillStyle = it.bg || C.cream; rrect(80, y - 70, 920, 150, 28); g.fill();
      g.fillStyle = it.bar || C.blue; rrect(80, y - 70, 22, 150, [28, 0, 0, 28]); g.fill();
      text(it.label, 135, y + (it.sub ? 0 : 22), { px: fit(it.label, 60, it.value ? 520 : 820), align: 'left', color: C.ink, shadow: false });
      if (it.sub) text(it.sub, 137, y + 50, { px: 34, fam: 'Literata', wt: 400, align: 'left', color: '#55607a', shadow: false });
      if (it.value) text(it.value, 965, y + 24, { px: fit(it.value, 72, 380), align: 'right', color: it.vc || C.red, shadow: false });
      g.restore();
    });
  };
  // a big number with crossed-out items
  R.big = (sc, t, lt) => {
    g.fillStyle = C.navy; g.fillRect(0, 0, W, H); bgNavy(t);
    const p = back(prog(lt, 0, .4));
    g.save(); g.translate(W / 2, 760); g.scale(p, p);
    text(sc.n, 0, 0, { px: 520, color: C.red, stroke: 0, shadow: true });
    g.restore();
    text(sc.label, W / 2, 900, { px: 80, color: C.cream, a: clamp(prog(lt, .25, .3) * 2) });
    sc.items.forEach((s, i) => {
      const q = prog(lt, .45 + i * .32, .25); if (q <= 0) return;
      const y = 1040 + i * 110;
      g.save(); g.globalAlpha = clamp(q * 2);
      text(s, W / 2, y, { px: 54, fam: 'Literata', wt: 600, color: '#fff', shadow: false });
      font(54, 'Literata', 600); const tw = g.measureText(s).width, c = ease(prog(lt, .6 + i * .32, .25));
      if (sc.strike !== false) { g.strokeStyle = C.red; g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2 - tw / 2 - 20, y - 18); g.lineTo(W / 2 - tw / 2 - 20 + (tw + 40) * c, y - 18); g.stroke(); }
      g.restore();
    });
  };
  // the call to action
  R.cta = (sc, t, lt) => {
    bgNavy(t);
    const glow = g.createRadialGradient(W / 2, 800, 50, W / 2, 800, 700); glow.addColorStop(0, 'rgba(245,185,66,.35)'); glow.addColorStop(1, 'rgba(245,185,66,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    const p = back(prog(lt, 0, .5)), fl = Math.sin(t * 2) * 10;
    card(sc.cover || 'capa.jpg', W / 2, 820 + fl, 820, t, { h: 820, s: lerp(.6, 1, p), a: clamp(p * 2), rot: lerp(-8, -2, ease(prog(lt, 0, .6))), z0: 1, z1: 1, frame: C.cream });
    const tp = ease(prog(lt, .25, .4));
    text(sc.title || 'JOGOS COM IA', W / 2, 300 - (1 - tp) * 40, { px: 130, color: '#fff', a: tp, stroke: 0 });
    text(sc.sub || 'do prompt ao frame', W / 2, 380 - (1 - tp) * 40, { px: 64, fam: 'Literata', wt: 600, color: C.gold, a: tp });
    const ba = sc.bAt ?? sc.from + .7, bp = back(prog(t, ba, .35)), pulse = 1 + .04 * Math.sin(Math.max(0, t - ba - .4) * 6);
    if (bp > 0) pill(sc.button, W / 2, 1380, { px: 80, s: bp * pulse, bg: C.gold });
    if (sc.small) text(sc.small, W / 2, 1530, { px: 46, fam: 'Literata', wt: 400, color: C.cream, a: ease(prog(t, ba + .3, .4)), shadow: false });
  };

  // the call to action, second beat: games behind, the cover smaller, a big button and an arrow
  R.cta2 = (sc, t, lt) => {
    bgNavy(t);
    (sc.imgs || []).forEach((f, i) => {
      const cx = W / 2 + (i % 2 ? 1 : -1) * 270, cy = 360 + Math.floor(i / 2) * 520 + (i % 2 ? 120 : 0);
      card(f, cx, cy + Math.sin(t * 1.5 + i) * 8, 500, t, { h: 320, a: .22, rot: (i % 3 - 1) * 5, z0: 1, z1: 1 });
    });
    const glow = g.createRadialGradient(W / 2, 1180, 50, W / 2, 1180, 600); glow.addColorStop(0, 'rgba(245,185,66,.3)'); glow.addColorStop(1, 'rgba(245,185,66,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    const p = back(prog(lt, 0, .35));
    card(sc.cover || 'capa.jpg', W / 2, 640, 600, t, { h: 600, s: lerp(.85, 1, p), rot: -3 + Math.sin(t * 2) * 1, z0: 1, z1: 1, frame: C.cream });
    text(sc.title || 'JOGOS COM IA', W / 2, 250, { px: 110, color: '#fff' });
    const pulse = 1 + .05 * Math.sin(lt * 6);
    pill(sc.button, W / 2, 1180, { px: 96, s: back(prog(lt, .05, .3)) * pulse, bg: C.gold });
    const ay = 1350 + Math.abs(Math.sin(lt * 4)) * 40, ap = ease(prog(lt, .3, .3));
    if (ap > 0) { g.save(); g.globalAlpha = ap; g.fillStyle = C.gold; g.beginPath(); g.moveTo(W / 2 - 60, ay); g.lineTo(W / 2 + 60, ay); g.lineTo(W / 2, ay + 80); g.fill(); g.restore(); }
    if (sc.small) text(sc.small, W / 2, 1560, { px: fit(sc.small, 50, 960, 'Literata', 600), fam: 'Literata', wt: 600, color: C.cream, a: ease(prog(lt, .4, .4)) });
  };

  // ---------- frame ----------
  // words the scene already shows on screen: a caption that repeats them is left out
  const norm = w => String(w).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$]/g, '');
  function shown(sc) {
    if (sc._shown) return sc._shown;
    const out = new Set(), add = v => { if (typeof v === 'string' || typeof v === 'number') String(v).split(/\s+/).forEach(w => { const n = norm(w); if (n) out.add(n); }); };
    [sc.head, sc.items].forEach(list => (list || []).forEach(x => typeof x === 'object' ? [x.w, x.text, x.label, x.name, x.sub, x.n, x.value].forEach(add) : add(x)));
    [sc.label, sc.n, sc.title].forEach(add);
    return (sc._shown = out);
  }
  function repeats(ch, sc) {
    const set = shown(sc), all = ch.words.map(w => norm(w.w)).filter(Boolean);
    const content = all.filter(w => !FUNC.has(w)), ws = content.length ? content : all;
    return ws.length && ws.filter(w => set.has(w)).length / ws.length >= .5;
  }
  function captions(t, sc) {
    const ch = CHUNKS.find(c => t >= c.s - .05 && t < c.e + .25);
    if (!ch || AD.noCaptionsAfter && t >= AD.noCaptionsAfter) return;
    if (sc && repeats(ch, sc)) return;
    const y = 1640, px = 74;
    font(px, 'Oswald', 700);
    const ws = ch.words.map(w => w.w.toUpperCase()), sp = g.measureText(' ').width;
    const tw = ws.reduce((a, w) => a + g.measureText(w).width, 0) + sp * (ws.length - 1);
    let x = W / 2 - tw / 2;
    g.save(); g.fillStyle = 'rgba(8,12,26,.78)'; rrect(W / 2 - tw / 2 - 36, y - 78, tw + 72, 112, 26); g.fill(); g.restore();
    ch.words.forEach((w, i) => {
      const on = t >= w.s - .03, ww = g.measureText(ws[i]).width;
      text(ws[i], x + ww / 2, y, { px, color: on ? (t < w.e + .05 ? C.gold : '#fff') : 'rgba(255,255,255,.45)', shadow: false });
      x += ww + sp;
    });
  }
  function brand(t) {
    g.save(); g.globalAlpha = .9; g.fillStyle = C.gold; rrect(60, 70, 18, 64, 4); g.fill();
    text('JOGOS COM IA', 96, 122, { px: 46, align: 'left', color: '#fff', shadow: true });
    g.restore();
  }
  let SC = [];
  function seek(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
    g.fillStyle = C.navy; g.fillRect(0, 0, W, H);
    let sc = SC[0]; for (const s of SC) if (t >= s.from) sc = s;
    const lt = t - sc.from + (sc.pre || 0), d = Math.max(.1, sc.to - sc.from);
    R[sc.type](sc, t, lt, d);
    const fl = 1 - clamp(lt / .12);                                     // a short white flash on every cut
    if (fl > 0 && sc.from > 0) { g.fillStyle = `rgba(255,255,255,${fl * .35})`; g.fillRect(0, 0, W, H); }
    if (!/^cta|slam/.test(sc.type)) brand(t);
    if (!/^cta/.test(sc.type)) captions(t, sc);
    const fo = clamp((t - (AD.total - .5)) / .5);                         // fade out at the very end
    if (fo > 0) { g.fillStyle = `rgba(0,0,0,${fo})`; g.fillRect(0, 0, W, H); }
  }
  (async () => {
    await Promise.all(['700 10px Oswald', '500 10px Oswald', '400 10px Literata', '600 10px Literata'].map(f => document.fonts.load(f)));
    await Promise.all([...files].map(async f => { IMG[f] = await loadImg(f); BLUR[f] = blurOf(IMG[f]); }));
    SC = AD.scenes(T).sort((a, b) => a.from - b.from);
    SC.forEach((s, i) => { s.to = SC[i + 1] ? SC[i + 1].from : AD.total; });
    window.CUTS = SC.map(s => s.from).filter(x => x > 0); const c2 = SC.find(s => s.type === 'cta2'), c1 = SC.find(s => s.type === 'cta'); window.CTA = c2 ? c2.from : c1 && (c1.bAt ?? c1.from);   // the hit lands with the button
    window.TOTAL = AD.total; window.seek = seek; seek(0); window.READY = true;
  })().catch(e => { console.error(String(e)); });
})();
