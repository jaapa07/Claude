// INVESTIGAÇÃO: a chalkboard explainer. Three clues, one verdict, a one-week test.
// Page contract (engine/render.js): canvas#film 1080x1920, window.TOTAL, window.seek(t), window.READY.
// Each episode's film.html calls film({...}) with its own drawings; the timing comes from timing.js (voice.py).
const CW = 1080, CH = 1920;
export const COL = { bg: '#134530', chalk: '#f3efe2', dim: 'rgba(243,239,226,0.55)', yellow: '#f2c94c', mint: '#9fe3c4', red: '#ff8a7a' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const HAND = '"Kalam", cursive', SANS = '"Inter", sans-serif';
const GROUPS = [[0, 1, 'INVESTIGAÇÃO'], [2, 3, 'PISTA 1'], [4, 5, 'PISTA 2'], [6, 7, 'PISTA 3'], [8, 9, 'VEREDITO'], [10, 11, 'TESTE DE UMA SEMANA'], [12, 12, 'CASO ENCERRADO?']];
const strip = s => s.replace(/^(Pista (um|dois|três):|Teste de uma semana:)\s*/i, '').replace(/^Veredito:\s*culpado\?/i, 'Culpado?').replace(/^./, m => m.toUpperCase());

export async function film(cfg) {
  const T = window.TIMING;
  const canvas = document.getElementById('film'), c = canvas.getContext('2d');
  await Promise.all([document.fonts.load(`700 80px ${HAND}`), document.fonts.load(`500 40px ${SANS}`)]);
  const Ls = i => T.lines[i].start, Le = i => T.lines[i].end;
  const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const Wt = (w, i) => { const x = T.lines[i].words.find(v => bare(v.w) === bare(w)); return x ? x.s : Ls(i); };
  const END = T.voice_end + 3.0; window.TOTAL = END; window.CHUNKS = [];
  const COVER = location.hash === '#cover';

  // a chalkboard: flat green, a faint grid, chalk dust
  const board = document.createElement('canvas'); board.width = CW; board.height = CH;
  { const g = board.getContext('2d'); g.fillStyle = COL.bg; g.fillRect(0, 0, CW, CH);
    g.strokeStyle = 'rgba(255,255,255,0.025)'; g.lineWidth = 2; for (let x = 0; x < CW; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CH); g.stroke(); } for (let y = 0; y < CH; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); }
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.05})`; g.fillRect(R() * CW, R() * CH, 2, 2); }
    const vg = g.createRadialGradient(CW / 2, CH / 2, 300, CW / 2, CH / 2, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, CW, CH); }

  // ---------- chalk drawing helpers (k = 0..1 drawn) ----------
  const H = {
    c, COL, clamp, ease, Ls, Le, Wt,
    pen(col = COL.chalk, w = 8) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; },
    path(pts, k = 1, col, w) { if (k <= 0 || pts.length < 2) return; H.pen(col, w); let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
      let left = L * clamp(k); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); left -= seg[i - 1]; } c.stroke(); },
    arc(cx, cy, r, a0, a1, k = 1, col, w) { const n = 48, pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } H.path(pts, k, col, w); },
    circle(cx, cy, r, k = 1, col, w) { H.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5, k, col, w); },
    rect(x, y, w, h, k = 1, col, lw) { H.path([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], k, col, lw); },
    wave(x, y, w, amp, n, k = 1, col, lw) { const pts = []; for (let i = 0; i <= 80; i++) pts.push([x + w * i / 80, y + Math.sin(i / 80 * n * Math.PI * 2) * amp]); H.path(pts, k, col, lw); },
    hand(s, x, y, size, col = COL.chalk, k = 1, align = 'center') { if (k <= 0) return; c.font = `700 ${size}px ${HAND}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; const n = Math.ceil(s.length * clamp(k)); c.fillText(s.slice(0, n), x, y); },
    note(s, x, y, size = 34, col = COL.dim, align = 'center') { c.font = `500 ${size}px ${SANS}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); },
    dot(x, y, r = 10, col = COL.chalk) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); },
    // a line chart drawn left to right: pts are [x 0..1, y 0..1]
    chart(x, y, w, h, pts, k, opts = {}) { H.path([[x, y - h], [x, y], [x + w, y]], clamp(k * 3), COL.chalk, 6); const P = pts.map(([a, b]) => [x + a * w, y - b * h]); H.path(P, clamp(k * 1.4 - 0.3), opts.col || COL.yellow, 8);
      (opts.marks || []).forEach(m => { const kk = clamp((k - m.at) * 5); if (kk <= 0) return; c.globalAlpha *= kk; const px = x + m.x * w, py = y - m.y * h; if (m.drop) { H.path([[px, py], [px, y]], 1, COL.mint, 4); } H.dot(px, py, 10); if (m.label) H.hand(m.label, px + (m.dx || 0), py - 44, 44, COL.yellow); c.globalAlpha /= kk; });
      (opts.xl || []).forEach(([a, s]) => H.hand(s, x + a * w, y + 46, 40, COL.chalk, clamp(k * 2))); },
    clock(cx, cy, r, ang, k = 1, col) { H.circle(cx, cy, r, k, col || COL.chalk, 7); if (k < 1) return; for (let i = 0; i < 12; i += 3) { const a = i / 12 * Math.PI * 2; H.path([[cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78], [cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92]], 1, col || COL.chalk, 6); }
      H.path([[cx, cy], [cx + Math.cos(ang - Math.PI / 2) * r * 0.7, cy + Math.sin(ang - Math.PI / 2) * r * 0.7]], 1, col || COL.chalk, 8); },
    check(x, y, s, on, k = 1) { H.rect(x, y, s, s, k, COL.chalk, 6); if (on > 0) H.path([[x + s * 0.2, y + s * 0.55], [x + s * 0.42, y + s * 0.78], [x + s * 0.85, y + s * 0.2]], on, COL.yellow, 9); },
    stamp(s, cx, cy, k, size = 120) { if (k <= 0) return; c.save(); c.translate(cx, cy); c.rotate(-0.035); const sc = 1 + 0.25 * (1 - ease(clamp(k * 3))); c.scale(sc, sc); c.font = `700 ${size}px ${HAND}`; const w = c.measureText(s).width + 110, h = size * 1.5;
      H.rect(-w / 2, -h / 2, w, h, clamp(k * 2.5), COL.yellow, 9); H.rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, clamp(k * 2.5 - 0.4), COL.yellow, 5); H.hand(s, 0, 6, size, COL.yellow, clamp(k * 3 - 0.8)); c.restore(); },
    qmark(x, y, k, size = 260) { H.hand('?', x, y, size, COL.yellow, k > 0 ? 1 : 0); },
  };

  function wrapLines(s, font, max) { c.font = font; const out = []; let cur = ''; for (const w of s.split(' ')) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > max && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
  function headline(s, t0, t, y = 430) { const font = `700 84px ${HAND}`, L = wrapLines(s, font, 900); const total = s.length, rev = clamp((t - t0) / Math.max(0.6, total * 0.03)); let shown = Math.ceil(total * rev);
    c.font = font; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; L.forEach((ln, i) => { const n = clamp(shown, 0, ln.length); c.fillStyle = COL.chalk; c.fillText(ln.slice(0, n), 90, y + i * 100); if (n < ln.length) { c.fillStyle = 'rgba(243,239,226,0.28)'; c.fillText(ln.slice(n, n + 6), 90 + c.measureText(ln.slice(0, n)).width, y + i * 100); } shown -= ln.length + 1; });
    return y + L.length * 100; }
  function sub(s, t0, t, y = 1400) { const k = clamp((t - t0) / 0.35); if (k <= 0) return; c.save(); c.globalAlpha *= k; const L = wrapLines(s, `500 42px ${SANS}`, 900); L.forEach((ln, i) => { c.font = `500 42px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(243,239,226,0.9)'; c.fillText(ln, 90, y + i * 58); }); c.restore(); }
  function label(s, t, t0) { c.save(); c.globalAlpha *= clamp((t - t0) / 0.3); c.font = `500 34px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = COL.mint; c.fillText(s.split('').join(String.fromCharCode(8202)), 90, 330); c.restore(); }

  function group(t) { let g = 0; while (g + 1 < GROUPS.length && t >= Ls(GROUPS[g + 1][0]) - 0.15) g++; return g; }
  function drawGroup(gi, t, alpha = 1) {
    const [a, b, lab] = GROUPS[gi], t0 = Ls(a) - 0.15; c.save(); c.globalAlpha = alpha;
    label(gi === 0 ? `${lab} · ${cfg.caso}` : lab, t, t0);
    let txt = strip(T.lines[a].text); if (gi === 6) txt = cfg.ctaHead || txt.replace(/\s*Comenta aí\.?$/i, '');
    const yEnd = headline(txt, t0, t);
    const d = cfg.draw[gi]; if (d) { c.save(); d(H, t - t0, t, yEnd); c.restore(); }
    if (gi === 0) sub('Três pistas. Um veredito.', Ls(1), t);
    else if (gi === 6) { const k = clamp((t - Ls(12) - 0.4) / 0.4); c.save(); c.globalAlpha *= k; H.hand('COMENTA 👇', CW / 2, 1180, 110, COL.yellow); c.restore(); if (t > Ls(12) + 1.2) H.note(cfg.next, CW / 2, 1420, 40, COL.mint); }
    else if (b !== a) sub(T.lines[b].text, Ls(b) - 0.1, t);
    c.restore(); }

  window.seek = t => {
    c.drawImage(board, 0, 0);
    if (COVER) { cfg.cover(H, c); return; }
    const gi = group(t), nextAt = gi + 1 < GROUPS.length ? Ls(GROUPS[gi + 1][0]) - 0.15 : 1e9;
    const out = clamp((nextAt - t) / 0.2); drawGroup(gi, t, out);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 0, CW, 8); c.fillStyle = COL.yellow; c.fillRect(0, 0, CW * t / END, 8);
    const fade = clamp((t - (END - 0.6)) / 0.6); if (fade > 0) { c.fillStyle = `rgba(0,0,0,${fade})`; c.fillRect(0, 0, CW, CH); }
  };
  window.seek(0); window.READY = true;
}

// the cover: case number, the question, a big question mark and the drawing of the intro
export function coverPage(H, c, { caso, title, draw, tag }) {
  c.font = '500 40px "Inter", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COL.mint; c.fillText(`INVESTIGAÇÃO · ${caso}`, 540, 300);
  c.font = '700 110px "Kalam", cursive'; const words = title.split(' '); const lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > 940 && cur) { lines.push(cur); cur = w; } else cur = n; } lines.push(cur);
  lines.forEach((l, i) => { c.fillStyle = COL.chalk; c.fillText(l, 540, 450 + i * 125); });
  c.save(); draw(H); c.restore();
  c.save(); c.translate(540, 1560); c.rotate(-0.035); c.font = '700 70px "Kalam", cursive'; const w = c.measureText(tag).width + 90; c.strokeStyle = COL.yellow; c.lineWidth = 8; c.strokeRect(-w / 2, -70, w, 140); c.fillStyle = COL.yellow; c.fillText(tag, 0, 6); c.restore();
}
