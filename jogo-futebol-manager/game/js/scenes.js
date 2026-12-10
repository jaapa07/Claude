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
      const w = Math.min(L.w - 6, 26 + lv * 8), h = Math.min(L.h - 12, 16 + lv * 5);
      const x = L.x + (L.w - w) / 2, y = L.y + L.h - h - 6;
      rect(g, x + 2, y + 2, w, h, 'rgba(0,0,0,.25)');
      rect(g, x, y, w, h, '#e9dcc0');
      rect(g, x, y, w, Math.max(5, h * 0.3), ROOF[k]); rect(g, x, y + Math.max(5, h * 0.3), w, 1, shade(ROOF[k], -0.35));
      const rows = Math.max(1, Math.floor((h * 0.7 - 6) / 6));
      for (let r = 0; r < rows; r++) for (let cx = x + 3; cx < x + w - 4; cx += 6) rect(g, cx, y + h * 0.3 + 3 + r * 6, 3, 3, (Math.floor(this.t / 40) + cx + r) % 7 ? '#8fc6e8' : '#ffe27a');
      rect(g, x + w / 2 - 2, y + h - 5, 4, 5, '#6b4423');
      if (k === 'fisio' && lvl >= 2) { rect(g, L.x + 3, L.y + 3, 18, 10, '#d8f1f7'); rect(g, L.x + 4, L.y + 4, 16, 8, '#38b6e0'); rect(g, L.x + 5 + (this.t / 6 % 12), L.y + 6, 3, 1, '#fff'); }
      if (k === 'medico') { rect(g, x + w - 8, y + 1, 6, 2, '#d1121b'); rect(g, x + w - 6, y - 1, 2, 6, '#d1121b'); }
      if (k === 'hotel' && lvl >= 3) rect(g, x - 3, y + h - 8, 3, 8, '#2e6b2a');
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

// ---------- Partida 2D ----------
class MatchView {
  constructor(cv, m) { this.cv = cv; this.g = pxCanvas(cv, 360, 232); this.m = m; this.ball = [0.5, 0.5]; this.side = 'h'; this.t = 0;
    const hc = m.h, ac = m.a;
    this.col = { h: [hc.c1, hc.c2], a: colorDist(hc.c1, ac.c1) < 110 ? [ac.c2, ac.c1] : [ac.c1, ac.c2] };
    if (colorDist(this.col.h[0], this.col.a[0]) < 110) this.col.a = ['#f4f4f4', '#222'];
    this.pos = {}; }
  draw(ballPt, side, flash) {
    const g = this.g, W = 360, H = 232, px = 14, py = 12, fw = W - px * 2, fh = H - py * 2;
    this.t++;
    rect(g, 0, 0, W, H, '#2f7d32');
    for (let i = 0; i < 12; i++) rect(g, px + i * fw / 12, py, fw / 24, fh, '#38893a');
    g.strokeStyle = '#eaf5e6'; g.lineWidth = 1;
    g.strokeRect(px + .5, py + .5, fw, fh); g.beginPath(); g.moveTo(W / 2 + .5, py); g.lineTo(W / 2 + .5, py + fh); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, 24, 0, Math.PI * 2); g.stroke();
    for (const s of [0, 1]) { const x = s ? px + fw - 50 : px; g.strokeRect(x + .5, H / 2 - 50 + .5, 50, 100); g.strokeRect((s ? px + fw - 18 : px) + .5, H / 2 - 22 + .5, 18, 44); rect(g, s ? px + fw : px - 4, H / 2 - 14, 4, 28, '#fff'); }
    const bx = ballPt[0], by = ballPt[1]; const draws = [];
    for (const sd of ['h', 'a']) {
      const L = this.m.L[sd]; const att = side === sd;
      for (const s of L.slots) {
        if (!s.pid || s.off) continue;
        let x = s.x, y = s.y;
        if (sd === 'a') x = 1 - x;
        if (s.role !== 'GOL') {
          const shift = (bx - 0.5) * 0.55 + (att ? (sd === 'h' ? 0.06 : -0.06) : 0);
          x = clamp(x + shift, 0.04, 0.96); y = y * 0.75 + by * 0.25;
        } else y = 0.5 + (by - 0.5) * 0.25;
        const k = sd + s.pid; const cur = this.pos[k] || [x, y];
        const nx = cur[0] + (x - cur[0]) * 0.08, ny = cur[1] + (y - cur[1]) * 0.08;
        this.pos[k] = [nx, ny];
        const X = px + nx * fw, Y = py + ny * fh;
        const [c1, c2] = s.role === 'GOL' ? (sd === 'h' ? ['#f4c300', '#111'] : ['#2a9d8f', '#111']) : this.col[sd];
        const st = Math.floor((this.t + s.pid) / 6) % 2;
        const mv = Math.hypot(x - cur[0], y - cur[1]) > 0.002;
        draws.push([Y, { id: s.pid, c1, c2, step: mv ? st : 0, dir: bx * fw + px > X ? 1 : -1, gk: s.role === 'GOL', t: this.t, pose: flash && flash === sd ? 'cheer' : null, emo: flash && flash === sd && s.pid % 3 === 0 ? 'heart' : null }, X]);
      }
    }
    draws.sort((a, b) => a[0] - b[0]).forEach(([Y, o, X]) => drawChibi(g, X, Y + 6, o));
    const BX = px + bx * fw, BY = py + by * fh;
    rect(g, BX - 2, BY + 2, 4, 2, 'rgba(0,0,0,.35)'); rect(g, BX - 2, BY - 2, 4, 4, '#fff'); rect(g, BX - 1, BY - 1, 2, 2, '#222');
    if (flash) { g.fillStyle = 'rgba(255,210,63,' + (0.10 + 0.08 * Math.sin(this.t / 3)) + ')'; g.fillRect(0, 0, W, H); rect(g, 0, H / 2 - 16, W, 30, 'rgba(17,17,17,.75)'); g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillStyle = this.col[flash][0]; g.fillText('GOOOL!', W / 2 + 2, H / 2 + 8); g.fillStyle = '#ffd23f'; g.fillText('GOOOL!', W / 2, H / 2 + 6); }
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
