// ===== Cenas em pixel art: retrato, CT com bonequinhos, estádio, partida 2D =====
'use strict';
const SKINS = ['#f1c9a5', '#e0ac85', '#c68863', '#a86b48', '#8a5332', '#5e3a22'];
const HAIRS = ['#1b1209', '#3b2412', '#6b4423', '#a8743c', '#d9b25b', '#111111', '#7a1f12'];
function pxCanvas(cv, w, h) { cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; return g; }
function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

const ATTR_SHORT = { ref: 'REF', pas: 'PAS', dri: 'DRI', fin: 'FIN', des: 'DES', cab: 'CAB', vel: 'VEL', res: 'RES', for: 'FOR', vis: 'VIS', pos: 'POS', det: 'GAR' };
function looksOf(id) {
  const h = hashN(id * 7919);
  return { skin: SKINS[h % SKINS.length], hair: HAIRS[(h >>> 4) % HAIRS.length], style: (h >>> 8) % 6, beard: ((h >>> 12) % 5) === 0 };
}
// Boneco chibi (cabeça grande). (x,y) = pés. o: {id, c1, c2, sc, step, dir, gk, emo, inj, pose}
function drawChibi(g, x, y, o) {
  const s = o.sc || 1, L = looksOf(o.id || 1);
  const r = (dx, dy, w, h, c) => rect(g, x + dx * s, y + dy * s, w * s, h * s, c);
  const c1 = o.c1 || '#c33', c2 = o.c2 || '#fff', st = o.step || 0, dir = o.dir || 0;
  r(-4, -1, 8, 2, 'rgba(0,0,0,.25)');
  // pernas / chuteiras
  if (o.pose === 'sit') { r(-3, -3, 6, 2, '#1d1d1d'); }
  else { r(-3, -4, 2, 3 + (st ? 0 : -1), c2 === '#111111' ? '#eee' : '#f4f4f4'); r(1, -4, 2, 3 + (st ? -1 : 0), '#f4f4f4'); r(-3, -2 + (st ? 0 : -1), 2, 1, '#222'); r(1, -2 + (st ? -1 : 0), 2, 1, '#222'); }
  r(-3, -5, 6, 2, o.gk ? '#222' : shade(c1, -0.45));
  // corpo
  r(-3, -9, 6, 4, c1); r(-1, -9, 2, 4, c2);
  const arm = st ? 1 : 0;
  r(-4, -9 + arm, 1, 3, o.gk ? '#ffe066' : L.skin); r(3, -9 + (1 - arm), 1, 3, o.gk ? '#ffe066' : L.skin);
  if (o.pose === 'cheer') { r(-5, -13, 1, 4, L.skin); r(4, -13, 1, 4, L.skin); }
  // cabeça grande
  r(-4, -17, 8, 8, L.skin); r(-5, -15, 1, 3, L.skin); r(4, -15, 1, 3, L.skin);
  const hc = L.hair;
  switch (L.style) {
    case 0: r(-4, -18, 8, 3, hc); r(-5, -17, 1, 3, hc); r(4, -17, 1, 3, hc); break;
    case 1: r(-4, -19, 8, 3, hc); r(-3, -20, 2, 1, hc); r(1, -20, 2, 1, hc); r(-5, -17, 1, 2, hc); r(4, -17, 1, 2, hc); break;
    case 2: r(-5, -19, 10, 4, hc); r(-5, -15, 1, 4, hc); r(4, -15, 1, 4, hc); break;
    case 3: r(-6, -20, 12, 5, hc); r(-6, -15, 2, 3, hc); r(4, -15, 2, 3, hc); break;
    case 4: r(-4, -18, 8, 1, hc); break;
    default: r(-4, -18, 8, 2, hc); r(-1, -20, 2, 2, hc); r(-5, -17, 1, 2, hc); r(4, -17, 1, 2, hc);
  }
  // rosto
  const ex = dir < 0 ? -1 : dir > 0 ? 1 : 0;
  if (o.emo === 'zz' || o.inj) { r(-3 + ex, -13, 2, 1, '#222'); r(1 + ex, -13, 2, 1, '#222'); }
  else { r(-3 + ex, -14, 2, 2, '#1a1a1a'); r(1 + ex, -14, 2, 2, '#1a1a1a'); if (s > 1) { r(-3 + ex, -14, 1, 1, '#fff'); r(1 + ex, -14, 1, 1, '#fff'); } }
  r(-4, -12, 1, 1, '#f08c8c'); r(3, -12, 1, 1, '#f08c8c');
  if (o.emo === 'happy' || o.pose === 'cheer') r(-1 + ex, -11, 2, 1, '#9b2d2d');
  if (L.beard) r(-3, -10, 6, 1, shade(hc, 0.1));
  if (o.inj) { r(-4, -16, 8, 1, '#fff'); r(-1, -16, 1, 1, '#d1121b'); }
  if (o.emo) drawEmo(g, x, y - 22 * s, o.emo, s, o.t || 0);
}
function drawEmo(g, x, y, emo, s, t) {
  const r = (dx, dy, w, h, c) => rect(g, x + dx * s, y + dy * s, w * s, h * s, c);
  const bob = Math.floor(t / 12) % 2;
  y -= bob * s;
  if (emo === 'heart') { r(-3, -3, 2, 1, '#e8436a'); r(1, -3, 2, 1, '#e8436a'); r(-3, -2, 6, 2, '#e8436a'); r(-2, 0, 4, 1, '#e8436a'); r(-1, 1, 2, 1, '#e8436a'); r(-2, -3, 1, 1, '#ff9bb3'); }
  else if (emo === 'sweat') { r(3, -2, 2, 3, '#7cc7f2'); r(4, -3, 1, 1, '#7cc7f2'); }
  else if (emo === 'zz') { g.fillStyle = '#fff'; g.font = `bold ${5 * s}px monospace`; g.textAlign = 'center'; g.fillText('z', x + 2 * s, y + bob * s); g.fillText('Z', x + 5 * s, y - 3 * s); }
  else if (emo === 'note') { r(0, -4, 1, 5, '#222'); r(-2, 0, 3, 2, '#222'); r(1, -4, 2, 1, '#222'); }
  else if (emo === 'bang') { r(-3, -5, 6, 8, '#fff'); r(-1, -4, 2, 4, '#d1121b'); r(-1, 1, 2, 1, '#d1121b'); }
  else if (emo === 'star') { r(-1, -3, 2, 6, '#ffd23f'); r(-3, -1, 6, 2, '#ffd23f'); }
}
function drawPortrait(cv, p, club) {
  const g = pxCanvas(cv, 24, 24);
  rect(g, 0, 0, 24, 24, club ? shade(club.c1, lum(club.c1) > 0.7 ? -0.15 : 0.35) : '#ccc');
  rect(g, 0, 18, 24, 6, 'rgba(0,0,0,.12)');
  drawChibi(g, 12, 41, { id: p.id, c1: club ? club.c1 : '#888', c2: club ? club.c2 : '#666', sc: 2, inj: p.inj > 0, gk: false });
  if (p.inj > 0) { rect(g, 17, 1, 6, 6, '#fff'); rect(g, 19, 2, 2, 4, '#d1121b'); rect(g, 18, 3, 4, 2, '#d1121b'); }
}

// ---------- CT ----------
const CT_LAYOUT = [
  ['campo', 0, 0, 2], ['academia', 2, 0], ['medico', 3, 0],
  ['fisio', 0, 1], ['video', 1, 1], ['base', 2, 1], ['aloj', 3, 1],
  ['olheiros', 0, 2], ['refeit', 1, 2], ['loja', 2, 2], ['hotel', 3, 2]
];
const ROOF = { academia: '#c0392b', medico: '#e8e8e8', fisio: '#2a9d8f', video: '#34495e', base: '#e8731b', aloj: '#8e5a2b', olheiros: '#5b2a86', refeit: '#d4a017', loja: '#1d3f8c', hotel: '#7a1f2b' };
const SIGN = { academia: 'GYM', medico: '+', fisio: 'FIS', video: 'TV', base: 'SUB', aloj: 'ALO', olheiros: 'OLH', refeit: 'REF', loja: 'LOJ', hotel: 'HTL' };
class CTScene {
  constructor(cv, onPick) {
    this.cv = cv; this.g = pxCanvas(cv, 320, 210); this.t = 0; this.onPick = onPick; this.hover = null;
    const c = UC();
    this.people = c.squad.map(id => S.players[id]).filter(p => p.clubId === c.id).slice(0, 24).map(p => ({ p, x: rf(20, 300), y: rf(30, 200), tx: 0, ty: 0, wait: ri(0, 60), job: null, dir: 1 }));
    this.floats = []; this.gi = 0;
    this.workers = [];
    cv.onclick = e => { const m = this.personAt(e); if (m && this.onPerson) return this.onPerson(m.p.id); const k = this.lotAt(e); if (k && this.onPick) this.onPick(k); };
    cv.onmousemove = e => { this.hover = this.lotAt(e); cv.style.cursor = this.hover ? 'pointer' : 'default'; };
  }
  lotRect(col, row, span = 1) { return { x: 10 + col * 77, y: 14 + row * 64, w: 72 * span + 5 * (span - 1), h: 54 }; }
  personAt(e) {
    const r = this.cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 320, y = (e.clientY - r.top) / r.height * 210;
    let best = null, bd = 9; for (const m of this.people) { const d = Math.hypot(m.x - x, m.y - 9 - y); if (d < bd) { bd = d; best = m; } } return best;
  }
  lotAt(e) {
    const r = this.cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 320, y = (e.clientY - r.top) / r.height * 210;
    for (const [k, col, row, span] of CT_LAYOUT) { const L = this.lotRect(col, row, span || 1); if (x >= L.x && x <= L.x + L.w && y >= L.y && y <= L.y + L.h) return k; }
    return null;
  }
  frame() {
    const g = this.g, c = UC(); this.t++;
    // grama com textura
    rect(g, 0, 0, 320, 210, '#3f8f3a');
    for (let i = 0; i < 260; i++) { const h = hashN(i * 31); rect(g, h % 320, (h >> 9) % 210, 1, 1, i % 2 ? '#4fa046' : '#357d31'); }
    // caminhos
    for (let r = 0; r < 4; r++) rect(g, 0, 10 + r * 64, 320, 4, '#cdb38a');
    for (let k = 0; k < 5; k++) rect(g, 6 + k * 77, 10, 4, 196, '#cdb38a');
    // cerca
    for (let x = 0; x < 320; x += 4) { rect(g, x, 0, 1, 4, '#e9e2cf'); rect(g, x, 206, 1, 4, '#e9e2cf'); } rect(g, 0, 1, 320, 1, '#e9e2cf'); rect(g, 0, 207, 320, 1, '#e9e2cf');
    for (const [k, col, row, span] of CT_LAYOUT) this.drawLot(k, this.lotRect(col, row, span || 1), c.fac[k] || 0, c.builds.find(b => b.k === k));
    // pessoas
    const lots = CT_LAYOUT.map(([k, col, row, span]) => ({ k, ...this.lotRect(col, row, span || 1) }));
    for (const m of this.people) {
      if (m.wait > 0) m.wait--;
      else {
        const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy);
        const sp = m.p.inj > 0 ? 0.25 : 0.6;
        if (d < 1) {
          let L;
          if (m.p.inj > 0) L = lots.find(l => l.k === 'medico');
          else L = chance(0.5) ? lots.find(l => l.k === 'campo') : pick(lots.filter(l => (c.fac[l.k] || 0) > 0)) || lots[0];
          m.tx = L.x + rf(6, L.w - 6); m.ty = L.y + rf(8, L.h - 4); m.wait = ri(20, 140);
        } else { m.x += dx / d * sp; m.y += dy / d * sp; m.dir = Math.sign(dx) || m.dir; }
      }
    }
    // floating "+1 FIN" das evoluções do último treino
    if (S.gains && S.gains.length && this.t % 45 === 0) {
      const [pid, k] = S.gains[this.gi++ % S.gains.length]; const m = this.people.find(q => q.p.id === pid);
      if (m) { this.floats.push({ m, txt: '+1 ' + ATTR_SHORT[k], life: 70 }); m.emo = 'star'; m.emoT = 70; }
    }
    if (this.t % 90 === 0) { const m = pick(this.people); if (m && !m.emoT) { m.emo = m.p.inj > 0 ? 'zz' : m.p.mor >= 75 ? pick(['heart', 'note']) : m.p.mor < 40 ? 'sweat' : m.p.fit < 60 ? 'sweat' : 'note'; m.emoT = 100; } }
    for (const m of this.people.slice().sort((a, b) => a.y - b.y)) {
      if (m.emoT > 0) m.emoT--; else m.emo = m.p.inj > 0 ? 'zz' : null;
      const moving = m.wait <= 0;
      drawChibi(this.g, m.x, m.y, { id: m.p.id, c1: c.c1, c2: c.c2, step: moving ? Math.floor((this.t + m.p.id) / 7) % 2 : 0, dir: m.dir, emo: m.emo, inj: m.p.inj > 0, gk: m.p.pos === 'GOL', t: this.t, pose: m.emo === 'star' ? 'cheer' : null });
    }
    for (const f of this.floats) {
      f.life--; const yy = f.m.y - 26 - (70 - f.life) * 0.25;
      g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(f.txt, f.m.x + 1, yy + 1); g.fillStyle = f.life > 20 || f.life % 4 < 2 ? '#ffe14d' : '#fff'; g.fillText(f.txt, f.m.x, yy);
    }
    this.floats = this.floats.filter(f => f.life > 0);
    if (this.hover) { const [k, col, row, span] = CT_LAYOUT.find(x => x[0] === this.hover); const L = this.lotRect(col, row, span || 1); g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(L.x - 1.5, L.y - 1.5, L.w + 3, L.h + 3); }
  }
  drawLot(k, L, lvl, build) {
    const g = this.g;
    if (k === 'campo') {
      const n = Math.max(1, Math.min(lvl, 3));
      const pw = (L.w - 4 * (n + 1)) / n;
      for (let i = 0; i < n; i++) {
        const x = L.x + 4 + i * (pw + 4), y = L.y + 4, w = pw, h = L.h - 8;
        const grass = lvl <= 1 ? '#8a9a4a' : lvl <= 2 ? '#5ca04e' : '#3fae4a';
        rect(g, x, y, w, h, grass);
        for (let s = 0; s < w; s += 8) rect(g, x + s, y, 4, h, shade(grass, 0.08));
        g.strokeStyle = '#f4f4f4'; g.lineWidth = 1; g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
        rect(g, x + w / 2, y + 3, 1, h - 6, '#f4f4f4');
        rect(g, x, y + h / 2 - 4, 2, 8, '#fff'); rect(g, x + w - 2, y + h / 2 - 4, 2, 8, '#fff');
      }
      if (lvl >= 4) for (const [fx, fy] of [[L.x + 1, L.y], [L.x + L.w - 3, L.y], [L.x + 1, L.y + L.h - 4], [L.x + L.w - 3, L.y + L.h - 4]]) { rect(g, fx, fy, 2, 4, '#555'); rect(g, fx - 1, fy - 1, 4, 2, '#fff7b0'); }
      if (lvl >= 5) rect(g, L.x + 10, L.y - 3, L.w - 20, 3, '#7b7b7b');
    } else if (lvl === 0 && !build) {
      rect(g, L.x + 4, L.y + 6, L.w - 8, L.h - 10, '#9b7a52');
      for (let i = 0; i < 18; i++) { const h = hashN(i * 13 + L.x); rect(g, L.x + 6 + h % (L.w - 12), L.y + 8 + (h >> 6) % (L.h - 14), 2, 1, '#7d5f3d'); }
      rect(g, L.x + L.w / 2 - 1, L.y + 14, 2, 12, '#5b3a1e'); rect(g, L.x + L.w / 2 - 10, L.y + 8, 20, 9, '#f4f0e6');
      g.fillStyle = '#5b3a1e'; g.font = '6px monospace'; g.textAlign = 'center'; g.fillText('LOTE', L.x + L.w / 2, L.y + 15);
    } else {
      const lv = Math.max(lvl, 1);
      const w = Math.min(L.w - 14, 26 + lv * 7), h = Math.min(L.h - 14, 16 + lv * 5);
      const x = Math.round(L.x + (L.w - w) / 2 - 2), y = Math.round(L.y + L.h - h - 6);
      // árvores e canteiros (decoração)
      const tree = (tx, ty) => { rect(g, tx - 1, ty, 2, 3, '#6b4423'); rect(g, tx - 3, ty - 5, 7, 5, '#2e7d32'); rect(g, tx - 2, ty - 7, 5, 2, '#2e7d32'); rect(g, tx - 2, ty - 6, 2, 2, '#4caf50'); };
      if (lvl >= 2) tree(L.x + L.w - 5, L.y + 18);
      if (lvl >= 3) tree(L.x + 5, L.y + L.h - 10);
      rect(g, x + 3, y + 3, w + 3, h, 'rgba(0,0,0,.28)');
      const wall = lv >= 5 ? '#dfe8ee' : '#efe3c6';
      rect(g, x, y, w, h, wall); rect(g, x + w, y + 2, 3, h - 2, shade(wall, -0.18));
      const rh = Math.max(6, Math.round(h * 0.32));
      rect(g, x - 2, y - 1, w + 4, rh, ROOF[k]); rect(g, x + w + 2, y + 1, 3, rh - 2, shade(ROOF[k], -0.3));
      for (let ry = y + 1; ry < y + rh - 1; ry += 2) rect(g, x - 2, ry, w + 4, 1, shade(ROOF[k], -0.12));
      rect(g, x - 2, y + rh - 1, w + 4, 1, shade(ROOF[k], -0.45));
      if (lv >= 3) { rect(g, x + 3, y - 4, 4, 3, '#9aa3ad'); rect(g, x + 4, y - 5, 2, 1, '#c8ced4'); }
      if (lv >= 4) { const c = UC(); rect(g, x + w - 5, y - 9, 1, 9, '#ddd'); rect(g, x + w - 4, y - 9 + (this.t >> 4) % 2, 6, 2, c.c1); rect(g, x + w - 4, y - 7 + (this.t >> 4) % 2, 6, 2, c.c2); }
      const rows = Math.max(1, Math.floor((h - rh - 8) / 6));
      for (let r = 0; r < rows; r++) for (let cx = x + 3; cx < x + w - 5; cx += 6) {
        const lit = (Math.floor(this.t / 50) + cx + r * 3) % 9 === 0;
        rect(g, cx - 1, y + rh + 2 + r * 6, 5, 5, shade(wall, -0.3)); rect(g, cx, y + rh + 3 + r * 6, 3, 3, lit ? '#ffe27a' : lv >= 5 ? '#6fb7e6' : '#8fc6e8'); rect(g, cx, y + rh + 3 + r * 6, 1, 1, '#fff');
      }
      rect(g, x + w / 2 - 3, y + h - 6, 6, 6, '#5b3a1e'); rect(g, x + w / 2 - 3, y + h - 6, 6, 1, '#3a2412'); rect(g, x + w / 2, y + h - 5, 1, 5, '#3a2412');
      rect(g, x + w / 2 - 4, y + h, 8, 1, '#bfb6a0');
      rect(g, x + w / 2 - 8, y + h - 3, 3, 3, '#3f9142'); rect(g, x + w / 2 + 5, y + h - 3, 3, 3, '#3f9142'); rect(g, x + w / 2 - 7, y + h - 3, 1, 1, '#e8436a'); rect(g, x + w / 2 + 6, y + h - 3, 1, 1, '#ffd23f');
      if (k === 'fisio' && lvl >= 2) { rect(g, L.x + 3, L.y + 13, 18, 10, '#d8f1f7'); rect(g, L.x + 4, L.y + 14, 16, 8, '#38b6e0'); rect(g, L.x + 5 + (this.t / 6 % 12), L.y + 16, 3, 1, '#fff'); }
      if (k === 'medico') { rect(g, x + w - 9, y + rh + 1, 7, 3, '#d1121b'); rect(g, x + w - 7, y + rh - 1, 3, 7, '#d1121b'); }
      if (k === 'hotel' && lvl >= 3) { rect(g, L.x + 4, L.y + 16, 14, 8, '#7fd3ff'); rect(g, L.x + 4, L.y + 16, 14, 1, '#fff'); }
      if (k === 'loja') { rect(g, x + 2, y + rh, w - 4, 2, '#ffd23f'); for (let i = x + 2; i < x + w - 2; i += 4) rect(g, i, y + rh, 2, 2, '#c0392b'); }
      if (k === 'academia') { rect(g, L.x + 4, L.y + L.h - 8, 6, 1, '#555'); rect(g, L.x + 3, L.y + L.h - 9, 1, 3, '#333'); rect(g, L.x + 10, L.y + L.h - 9, 1, 3, '#333'); }
      // placa com nível
      rect(g, L.x + 2, L.y + 2, 26, 9, 'rgba(10,25,15,.85)');
      g.fillStyle = '#ffd23f'; g.font = 'bold 6px monospace'; g.textAlign = 'left'; g.fillText(`${SIGN[k]} ${lvl}`, L.x + 4, L.y + 9);
    }
    if (k === 'campo') { rect(g, L.x + 2, L.y + 2, 26, 9, 'rgba(10,25,15,.85)'); g.fillStyle = '#ffd23f'; g.font = 'bold 6px monospace'; g.textAlign = 'left'; g.fillText(`CT ${lvl}`, L.x + 4, L.y + 9); }
    if (build) {
      // andaime + guindaste + operários
      g.strokeStyle = '#a0622d'; g.lineWidth = 1;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(L.x + 10 + i * 14 + 0.5, L.y + L.h - 4); g.lineTo(L.x + 10 + i * 14 + 0.5, L.y + 16); g.stroke(); }
      for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(L.x + 8, L.y + 20 + j * 10 + 0.5); g.lineTo(L.x + L.w - 8, L.y + 20 + j * 10 + 0.5); g.stroke(); }
      rect(g, L.x + L.w - 12, L.y + 4, 2, L.h - 8, '#f4c300'); rect(g, L.x + 20, L.y + 4, L.w - 30, 2, '#f4c300');
      const hook = L.x + 22 + (Math.sin(this.t / 30) * 0.5 + 0.5) * (L.w - 40); rect(g, hook, L.y + 6, 1, 10, '#333'); rect(g, hook - 2, L.y + 16, 5, 3, '#888');
      for (let i = 0; i < 3; i++) { const wx = L.x + 12 + ((this.t * 0.3 + i * 20) % (L.w - 24)); this.drawWorker(wx, L.y + L.h - 4, i); }
      const pct = 1 - build.left / build.total;
      rect(g, L.x + 4, L.y + L.h - 3, L.w - 8, 2, '#222'); rect(g, L.x + 4, L.y + L.h - 3, (L.w - 8) * pct, 2, '#ffd23f');
    }
  }
  drawWorker(x, y, i) { drawChibi(this.g, x, y, { id: 900 + i, c1: '#e8731b', c2: '#f4c300', step: Math.floor(this.t / 6 + i) % 2, sc: 1 }); rect(this.g, x - 4, y - 20, 8, 3, '#f4c300'); rect(this.g, x - 5, y - 18, 10, 1, '#d9a600'); }
}

// ---------- Estádio ----------
class StadiumScene {
  constructor(cv) { this.cv = cv; this.g = pxCanvas(cv, 320, 150); this.t = 0; }
  frame() {
    const g = this.g, c = UC(); this.t++;
    const lvl = c.stadLvl || 1, fill = S.lastAtt ? S.lastAtt.att / S.lastAtt.cap : 0.4;
    for (let i = 0; i < 10; i++) rect(g, 0, i * 9, 320, 9, shade('#5aa9e6', i * 0.06));
    rect(g, 0, 90, 320, 60, '#3f8f3a');
    const tiers = lvl + 1; const w = 170 + lvl * 22; const x0 = (320 - w) / 2;
    const th = 11;
    rect(g, x0 - 2, 88 - tiers * th - 2, w + 4, tiers * th + 2, '#5d6670');
    for (let t = 0; t < tiers; t++) {
      const y = 88 - (t + 1) * th; const inset = t * 6;
      rect(g, x0 + inset, y, w - inset * 2, th, '#9aa3ad'); rect(g, x0 + inset, y, w - inset * 2, 1, '#c8ced4');
      for (let x = x0 + inset + 2; x < x0 + w - inset - 2; x += 3) {
        const h = hashN((x | 0) * 97 + t * 13);
        if ((h % 1000) / 1000 < fill) { const bob = ((this.t >> 3) + h) % 6 === 0 ? 1 : 0; rect(g, x, y + 2 - bob, 2, 2, '#e0ac85'); rect(g, x, y + 4 - bob, 2, 4, h % 3 ? c.c1 : c.c2); }
        else rect(g, x, y + 4, 2, 4, '#6d7680');
      }
    }
    if (c.boxes) { const y = 88 - Math.ceil(tiers / 2) * th; rect(g, x0 + 30, y + 2, w - 60, 4, '#bfe8ff'); for (let i = 0; i < c.boxes * 4; i++) rect(g, x0 + 34 + i * ((w - 68) / (c.boxes * 4)), y + 2, 1, 4, '#456'); }
    if (lvl >= 5) { rect(g, x0 - 4, 88 - tiers * th - 6, w + 8, 4, '#d8dde2'); rect(g, x0 - 4, 88 - tiers * th - 2, w + 8, 1, '#7d868f'); }
    if (lvl >= 3) for (const fx of [x0 - 14, x0 + w + 10]) { rect(g, fx, 30, 3, 58, '#6d7680'); rect(g, fx - 5, 24, 13, 7, '#333'); for (let i = 0; i < 4; i++) rect(g, fx - 4 + i * 3, 25, 2, 2, (this.t >> 4) % 2 ? '#fff7b0' : '#fff'); }
    if (lvl >= 4) { const sy = Math.max(1, 88 - tiers * th - 16); rect(g, 145, sy, 30, 12, '#111'); g.fillStyle = '#ffd23f'; g.font = '6px monospace'; g.textAlign = 'center'; g.fillText(c.short, 160, sy + 8); }
    // campo
    for (let i = 0; i < 16; i++) rect(g, i * 20, 92, 10, 58, '#46993f');
    rect(g, 0, 92, 320, 1, '#fff'); rect(g, 159, 92, 1, 58, '#fff');
    g.strokeStyle = '#fff'; g.beginPath(); g.arc(160, 120, 14, 0, Math.PI * 2); g.stroke();
    // bandeira
    rect(g, 20, 70, 1, 20, '#ddd'); rect(g, 21, 70 + (this.t >> 4) % 2, 10, 6, c.c1); rect(g, 21, 72 + (this.t >> 4) % 2, 10, 2, c.c2);
  }
}

// ---------- Partida 2D: estádio em pixel art + jogadores pequenos ----------
function drawMini(g, X, Y, o) {
  const L = looksOf(o.id || 1), st = o.step || 0;
  rect(g, X - 3, Y, 7, 2, 'rgba(0,0,0,.28)');
  const sock = o.c2 === '#ffffff' || lum(o.c2) > 0.8 ? '#f4f4f4' : o.c2;
  rect(g, X - 2, Y - 3 + (st ? 1 : 0), 1, 3 - (st ? 1 : 0), sock); rect(g, X + 1, Y - 3 + (st ? 0 : 1), 1, 3 - (st ? 0 : 1), sock);
  rect(g, X - 2, Y - 4, 4, 1, o.gk ? '#222' : shade(o.c1, -0.5));
  rect(g, X - 2, Y - 7, 4, 3, o.c1);
  if (o.pat === 'listras') { rect(g, X - 1, Y - 7, 1, 3, o.c2); rect(g, X + 1, Y - 7, 1, 3, o.c2); }
  else if (o.pat === 'horiz' || o.pat === 'faixa') rect(g, X - 2, Y - 6, 4, 1, o.c2);
  else if (o.pat === 'metade') rect(g, X, Y - 7, 2, 3, o.c2);
  else { rect(g, X - 2, Y - 7, 1, 1, o.c2); rect(g, X + 1, Y - 7, 1, 1, o.c2); }
  rect(g, X - 2, Y - 10, 4, 3, L.skin);
  rect(g, X - 2, Y - 11, 4, 1, L.hair); rect(g, o.dir > 0 ? X - 2 : X + 1, Y - 10, 1, 1, L.hair);
  if (L.style === 3) { rect(g, X - 3, Y - 11, 6, 2, L.hair); }
  rect(g, o.dir > 0 ? X + 1 : X - 2, Y - 9, 1, 1, '#1a1a1a');
}
class MatchView {
  constructor(cv, m) {
    this.cv = cv; this.W = 400; this.H = 288; this.g = pxCanvas(cv, this.W, this.H); this.m = m; this.t = 0; this.pos = {};
    const hc = m.h, ac = m.a;
    this.col = { h: [hc.c1, hc.c2, hc.pattern], a: colorDist(hc.c1, ac.c1) < 110 ? [ac.c2, ac.c1, 'liso'] : [ac.c1, ac.c2, ac.pattern] };
    if (colorDist(this.col.h[0], this.col.a[0]) < 110) this.col.a = ['#f4f4f4', '#222', 'liso'];
    this.F = { x: 26, y: 52, w: 348, h: 186 };
    const sp = S.sponsor ? S.sponsor.n : 'Bancoverde';
    this.ads = [sp, 'Prancheta FM', 'Café Aurora', 'TurboNet', sp, 'Seguros Farol', 'Orbit Mobile', 'Pneus Rota'];
    this.bg = document.createElement('canvas'); this.drawStatic(pxCanvas(this.bg, this.W, this.H));
  }
  drawStatic(g) {
    const { W, H, F } = this, hc = this.m.h, ac = this.m.a;
    rect(g, 0, 0, W, H, '#2a2f38');
    // arquibancadas com torcida
    const crowd = (x0, y0, w, h) => {
      rect(g, x0, y0, w, h, '#4a525e');
      for (let y = y0 + 1; y < y0 + h - 3; y += 5) { rect(g, x0, y + 4, w, 1, '#3a414b');
        for (let x = x0 + 1; x < x0 + w - 2; x += 3) { const k = hashN(x * 131 + y * 17); if (k % 10 < 1) continue; const home = (k >> 4) % 100 < 68; const cc = home ? ((k >> 9) % 3 ? hc.c1 : hc.c2) : ((k >> 9) % 3 ? ac.c1 : ac.c2); rect(g, x, y, 2, 1, SKINS[k % SKINS.length]); rect(g, x, y + 1, 2, 2, cc); } }
    };
    crowd(0, 0, W, 40); crowd(0, 248, W, 40); crowd(0, 40, 20, 208); crowd(380, 40, 20, 208);
    // cobertura e refletores
    rect(g, 0, 0, W, 4, '#1c2026'); for (const fx of [40, 140, 260, 360]) { rect(g, fx, 0, 14, 4, '#d9dde2'); for (let i = 0; i < 4; i++) rect(g, fx + 1 + i * 3, 1, 2, 2, '#fff7b0'); }
    // banco de reservas
    rect(g, 160, 36, 30, 6, '#bfc6cf'); rect(g, 210, 36, 30, 6, '#bfc6cf'); rect(g, 160, 36, 30, 2, '#8fd0ff'); rect(g, 210, 36, 30, 2, '#8fd0ff');
    // placas de publicidade
    const board = (y) => { let x = 22; let i = 0; while (x < W - 22) { const w = 58; const bgc = ['#1d3f8c', '#c0392b', '#111', '#0f7a3d', '#d4a017', '#5b2a86'][i % 6]; rect(g, x, y, w - 2, 8, bgc); g.fillStyle = bgc === '#d4a017' ? '#111' : '#fff'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText(this.ads[i % this.ads.length].slice(0, 12).toUpperCase(), x + w / 2 - 1, y + 6); x += w; i++; } };
    board(42); board(240);
    // gramado listrado
    rect(g, F.x - 4, F.y - 2, F.w + 8, F.h + 4, '#2f8a35');
    for (let i = 0; i < 14; i++) rect(g, F.x + i * F.w / 14, F.y, F.w / 14 + 1, F.h, i % 2 ? '#3b9a3f' : '#45a647');
    for (let i = 0; i < 60; i++) { const k = hashN(i * 7 + 3); rect(g, F.x + k % F.w, F.y + (k >> 8) % F.h, 1, 1, '#53b354'); }
    g.strokeStyle = '#f2fbef'; g.lineWidth = 1;
    g.strokeRect(F.x + .5, F.y + .5, F.w - 1, F.h - 1);
    rect(g, F.x + F.w / 2, F.y, 1, F.h, '#f2fbef');
    g.beginPath(); g.arc(F.x + F.w / 2 + .5, F.y + F.h / 2, 24, 0, Math.PI * 2); g.stroke(); rect(g, F.x + F.w / 2 - 1, F.y + F.h / 2 - 1, 3, 3, '#fff');
    for (const sd of [0, 1]) {
      const bx = sd ? F.x + F.w - 52 : F.x, sx = sd ? F.x + F.w - 18 : F.x;
      g.strokeRect(bx + .5, F.y + F.h / 2 - 46 + .5, 52, 92); g.strokeRect(sx + .5, F.y + F.h / 2 - 20 + .5, 18, 40);
      rect(g, sd ? F.x + F.w - 38 : F.x + 37, F.y + F.h / 2, 2, 2, '#fff');
      g.beginPath(); g.arc(sd ? F.x + F.w - 52 : F.x + 52, F.y + F.h / 2, 14, sd ? Math.PI / 2 : -Math.PI / 2, sd ? Math.PI * 1.5 : Math.PI / 2); g.stroke();
      // gol com rede
      const gx = sd ? F.x + F.w : F.x - 7;
      rect(g, gx, F.y + F.h / 2 - 14, 7, 28, 'rgba(255,255,255,.18)');
      for (let y = 0; y < 28; y += 3) rect(g, gx, F.y + F.h / 2 - 14 + y, 7, 1, 'rgba(255,255,255,.45)');
      for (let x = 0; x < 7; x += 3) rect(g, gx + x, F.y + F.h / 2 - 14, 1, 28, 'rgba(255,255,255,.45)');
      rect(g, sd ? gx : gx + 6, F.y + F.h / 2 - 15, 1, 30, '#fff'); rect(g, gx, F.y + F.h / 2 - 15, 7, 1, '#fff'); rect(g, gx, F.y + F.h / 2 + 14, 7, 1, '#fff');
    }
    for (const [cx, cy] of [[F.x, F.y], [F.x + F.w, F.y], [F.x, F.y + F.h], [F.x + F.w, F.y + F.h]]) { rect(g, cx, cy - 6, 1, 6, '#ddd'); rect(g, cx + 1, cy - 6, 3, 2, '#ffd23f'); }
  }
  draw(ballPt, side, flash) {
    const g = this.g, { W, H, F } = this; this.t++;
    g.drawImage(this.bg, 0, 0);
    // torcida pulando
    for (let i = 0; i < 40; i++) { const k = hashN(i * 977 + (this.t >> 3)); const x = k % W, y = (k >> 10) % 2 ? 2 + (k >> 3) % 34 : 250 + (k >> 3) % 34; rect(g, x, y, 2, 1, '#f1c9a5'); }
    const bx = ballPt[0], by = ballPt[1]; const draws = []; let carrier = null, cd = 9;
    for (const sd of ['h', 'a']) {
      const L = this.m.L[sd]; const att = side === sd;
      for (const s of L.slots) {
        if (!s.pid || s.off) continue;
        let x = s.x, y = s.y;
        if (sd === 'a') x = 1 - x;
        if (s.role !== 'GOL') { const shift = (bx - 0.5) * 0.55 + (att ? (sd === 'h' ? 0.06 : -0.06) : 0); x = clamp(x + shift, 0.04, 0.96); y = y * 0.75 + by * 0.25; }
        else y = 0.5 + (by - 0.5) * 0.25;
        const k = sd + s.pid; const cur = this.pos[k] || [x, y];
        const nx = cur[0] + (x - cur[0]) * 0.08, ny = cur[1] + (y - cur[1]) * 0.08; this.pos[k] = [nx, ny];
        const X = Math.round(F.x + nx * F.w), Y = Math.round(F.y + ny * F.h);
        const mv = Math.hypot(x - cur[0], y - cur[1]) > 0.002;
        const [c1, c2, pat] = s.role === 'GOL' ? (sd === 'h' ? ['#f4c300', '#111', 'liso'] : ['#2a9d8f', '#111', 'liso']) : this.col[sd];
        if (att) { const d = Math.hypot(nx - bx, (ny - by) * 0.6); if (d < cd) { cd = d; carrier = { X, Y, pid: s.pid, sd }; } }
        draws.push([Y, X, { id: s.pid, c1, c2, pat, gk: s.role === 'GOL', step: mv ? Math.floor((this.t + s.pid) / 6) % 2 : 0, dir: (F.x + bx * F.w) > X ? 1 : -1 }]);
      }
    }
    draws.sort((a, b) => a[0] - b[0]).forEach(([Y, X, o]) => drawMini(g, X, Y, o));
    const BX = Math.round(F.x + bx * F.w), BY = Math.round(F.y + by * F.h);
    rect(g, BX - 1, BY + 1, 3, 1, 'rgba(0,0,0,.35)'); rect(g, BX - 1, BY - 2, 3, 3, '#fff'); rect(g, BX, BY - 1, 1, 1, '#333');
    if (carrier && cd < 0.12 && !flash) {
      const bob = (this.t >> 3) % 2; rect(g, carrier.X - 2, carrier.Y - 16 - bob, 5, 1, '#ffd23f'); rect(g, carrier.X - 1, carrier.Y - 15 - bob, 3, 1, '#ffd23f'); rect(g, carrier.X, carrier.Y - 14 - bob, 1, 1, '#ffd23f');
      const p = S.players[carrier.pid]; if (p) { const nm = p.n.split(' ').slice(-1)[0]; g.font = 'bold 7px monospace'; g.textAlign = 'left'; const w = g.measureText(nm).width + 8; rect(g, F.x + 3, F.y + F.h - 13, w + 6, 10, 'rgba(10,20,14,.78)'); rect(g, F.x + 5, F.y + F.h - 10, 4, 4, this.col[carrier.sd][0]); g.fillStyle = '#fff'; g.fillText(nm, F.x + 11, F.y + F.h - 5); }
    }
    if (flash) {
      const ev = this.m.events.filter(e => e.type === 'goal').slice(-1)[0]; const p = ev && S.players[ev.pid];
      rect(g, 0, H / 2 - 20, W, 40, 'rgba(17,17,17,.82)'); rect(g, 0, H / 2 - 20, W, 2, this.col[flash][0]); rect(g, 0, H / 2 + 18, W, 2, this.col[flash][0]);
      g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillStyle = this.col[flash][0]; g.fillText('GOOOL!', W / 2 + 2, H / 2 + 4); g.fillStyle = '#ffd23f'; g.fillText('GOOOL!', W / 2, H / 2 + 2);
      if (p) { g.font = 'bold 8px monospace'; g.fillStyle = '#fff'; g.fillText(p.n.toUpperCase(), W / 2, H / 2 + 14); }
      for (let i = 0; i < 30; i++) { const k = hashN(i * 31 + this.t); rect(g, k % W, (k >> 9) % H, 2, 2, ['#ffd23f', '#fff', this.col[flash][0], '#e8436a'][i % 4]); }
    }
  }
}

// ---------- Sala de troféus ----------
function trophyKind(x) {
  const id = x.id || '';
  if (id === 'MUN') return 'mun';
  if (id === 'CSUL' || id === 'CGIG') return 'big';
  if (['TSUL', 'TEUR', 'CNOR'].includes(id)) return 'cont';
  if (id.startsWith('EST_')) return 'state';
  if (x.league || /\d$/.test(id)) return S.comps[id] && S.comps[id].tier > 1 ? 'plate' : 'league';
  return 'cup';
}
function drawTrophy(g, x, y, kind, t) {
  const G = ['#ffe27a', '#f4c300', '#b8860b'], SV = ['#ffffff', '#c9d1d9', '#7d8790'], BR = ['#f1b27a', '#c87533', '#7a4314'];
  const [hi, mid, lo] = kind === 'cup' || kind === 'plate' ? SV : kind === 'state' ? BR : G;
  rect(g, x - 8, y - 4, 16, 4, '#5b3a1e'); rect(g, x - 7, y - 4, 14, 1, '#7d5530');
  if (kind === 'plate') { g.fillStyle = mid; g.beginPath(); g.arc(x, y - 14, 9, 0, 7); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(x - 2, y - 16, 4, 0, 7); g.fill(); rect(g, x - 1, y - 6, 2, 2, lo); return; }
  const big = kind === 'big' || kind === 'mun' || kind === 'league';
  rect(g, x - 2, y - 9, 4, 5, lo); rect(g, x - 4, y - 10, 8, 2, mid);
  if (kind === 'mun') { g.fillStyle = mid; g.beginPath(); g.arc(x, y - 19, 8, 0, 7); g.fill(); rect(g, x - 8, y - 19, 16, 1, lo); rect(g, x, y - 27, 1, 16, lo); g.fillStyle = hi; g.beginPath(); g.arc(x - 3, y - 22, 2.5, 0, 7); g.fill(); }
  else {
    const w = big ? 14 : 10, h = big ? 14 : 10;
    rect(g, x - w / 2, y - 10 - h, w, h, mid); rect(g, x - w / 2 + 2, y - 10 - h + 1, 2, h - 3, hi); rect(g, x - w / 2, y - 10 - h, w, 2, hi); rect(g, x - w / 2 + 2, y - 11, w - 4, 1, lo);
    if (kind !== 'state') { rect(g, x - w / 2 - 3, y - 8 - h, 3, 2, mid); rect(g, x - w / 2 - 3, y - 8 - h, 1, 6, mid); rect(g, x + w / 2, y - 8 - h, 3, 2, mid); rect(g, x + w / 2 + 2, y - 8 - h, 1, 6, mid); }
    if (kind === 'big') { rect(g, x - 3, y - 26, 6, 2, mid); rect(g, x - 1, y - 28, 2, 2, hi); }
  }
  if ((t >> 4) % 6 === 0) { rect(g, x + 3, y - 22, 1, 3, '#fff'); rect(g, x + 2, y - 21, 3, 1, '#fff'); }
}
function drawTrophyRoom(cv, list, t = 0) {
  const per = 9, rows = Math.max(1, Math.ceil(list.length / per)), W = 324, H = 14 + rows * 44;
  const g = pxCanvas(cv, W, H);
  rect(g, 0, 0, W, H, '#3b2a1f'); for (let i = 0; i < W; i += 18) rect(g, i, 0, 1, H, '#35251b');
  for (let r = 0; r < rows; r++) { const y = 12 + (r + 1) * 44 - 6; rect(g, 4, y, W - 8, 5, '#8e5a2b'); rect(g, 4, y, W - 8, 1, '#b07a43'); rect(g, 4, y + 5, W - 8, 2, 'rgba(0,0,0,.35)'); }
  if (!list.length) { g.fillStyle = '#e9dcc0'; g.font = '8px monospace'; g.textAlign = 'center'; g.fillText('Prateleira vazia… por enquanto!', W / 2, 34); return; }
  list.forEach((x, i) => { const r = Math.floor(i / per), c = i % per; drawTrophy(g, 22 + c * 35, 12 + (r + 1) * 44 - 6, trophyKind(x), t + i * 7); });
}

// Retrato de agente: terno, óculos escuros, cabelo arrumado
function drawAgent(cv, a) {
  if (!a) return; const g = pxCanvas(cv, 24, 24); const h = a.look;
  const skin = SKINS[h % SKINS.length], hair = HAIRS[(h >>> 5) % HAIRS.length], suit = ['#1f2a44', '#2b2b2b', '#5a3a22', '#3d4b5c', '#6b1f2b'][(h >>> 9) % 5];
  rect(g, 0, 0, 24, 24, '#d9cfb8'); rect(g, 0, 16, 24, 8, '#b9ae95');
  rect(g, 3, 18, 18, 6, suit); rect(g, 10, 18, 4, 6, '#f4f4f4'); rect(g, 11, 19, 2, 5, ['#c0392b', '#2a6fdb', '#d4a017'][(h >>> 3) % 3]);
  rect(g, 6, 5, 12, 12, skin); rect(g, 5, 9, 1, 4, skin); rect(g, 18, 9, 1, 4, skin);
  rect(g, 6, 3, 12, 4, hair); rect(g, 5, 5, 2, 4, hair); rect(g, 17, 5, 2, 3, hair); if ((h >>> 12) % 2) rect(g, 8, 2, 8, 1, hair);
  rect(g, 7, 9, 4, 2, '#111'); rect(g, 13, 9, 4, 2, '#111'); rect(g, 11, 9, 2, 1, '#111'); rect(g, 8, 9, 1, 1, '#6c7a89');
  rect(g, 10, 14, 4, 1, shade(skin, -0.35)); if ((h >>> 14) % 3 === 0) rect(g, 8, 13, 8, 1, shade(hair, 0.1));
  rect(g, 8, 18, 2, 3, '#fff'); rect(g, 14, 18, 2, 3, '#fff');
}

// ---------- Cena da tela inicial ----------
class TitleScene {
  constructor(cv) { this.g = pxCanvas(cv, 320, 120); this.t = 0; this.team = Array.from({ length: 7 }, (_, i) => ({ id: 31 + i * 17, x: 70 + i * 30 })); }
  frame() {
    const g = this.g; this.t++;
    for (let i = 0; i < 12; i++) rect(g, 0, i * 5, 320, 5, shade('#0b1f3a', i * 0.05));
    for (let i = 0; i < 26; i++) { const k = hashN(i * 53); if ((this.t >> 4) % 5 !== i % 5) rect(g, k % 320, (k >> 9) % 40, 1, 1, '#fff'); }
    rect(g, 0, 40, 320, 34, '#3a414b');
    for (let y = 42; y < 72; y += 4) for (let x = 0; x < 320; x += 3) { const k = hashN(x * 7 + y * 131); if (k % 9 === 0) continue; const jump = ((this.t >> 3) + k) % 7 === 0 ? 1 : 0; rect(g, x, y - jump, 2, 1, SKINS[k % 6]); rect(g, x, y + 1 - jump, 2, 2, ['#d1121b', '#ffd23f', '#1d4fa3', '#0f9b48', '#fff'][k % 5]); }
    for (const fx of [20, 290]) { rect(g, fx, 6, 3, 40, '#6d7680'); rect(g, fx - 7, 2, 17, 7, '#222'); for (let i = 0; i < 5; i++) rect(g, fx - 6 + i * 3, 3, 2, 2, '#fff7b0'); g.fillStyle = 'rgba(255,247,176,.07)'; g.beginPath(); g.moveTo(fx - 7, 9); g.lineTo(fx + 10, 9); g.lineTo(fx + 60 * (fx < 160 ? 1 : -1) + 20, 120); g.lineTo(fx - 40 * (fx < 160 ? 1 : -1), 120); g.fill(); }
    rect(g, 0, 74, 320, 46, '#3b9a3f'); for (let i = 0; i < 16; i++) rect(g, i * 20, 74, 10, 46, '#45a647'); rect(g, 0, 74, 320, 1, '#f2fbef');
    for (const [i, m] of this.team.entries()) {
      const cheer = ((this.t >> 4) + i) % 6 === 0;
      drawChibi(g, m.x, 112 - (cheer ? 2 : 0), { id: m.id, c1: '#d1121b', c2: '#ffffff', step: 0, sc: 1, pose: cheer ? 'cheer' : null, emo: cheer && i % 2 ? 'heart' : null, t: this.t, gk: i === 0 });
    }
    drawTrophy(g, 160, 103, 'big', this.t);
  }
}
