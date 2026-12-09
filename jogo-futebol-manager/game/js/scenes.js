// ===== Cenas em pixel art: retrato, CT com bonequinhos, estádio, partida 2D =====
'use strict';
const SKINS = ['#f1c9a5', '#e0ac85', '#c68863', '#a86b48', '#8a5332', '#5e3a22'];
const HAIRS = ['#1b1209', '#3b2412', '#6b4423', '#a8743c', '#d9b25b', '#111111', '#7a1f12'];
function pxCanvas(cv, w, h) { cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; return g; }
function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

function drawPortrait(cv, p, club) {
  const g = pxCanvas(cv, 16, 16); const h = hashN(p.id * 7919);
  const skin = SKINS[h % SKINS.length], hair = HAIRS[(h >> 4) % HAIRS.length], style = (h >> 8) % 5, beard = ((h >> 12) % 4) === 0;
  rect(g, 0, 0, 16, 16, club ? shade(club.c1, lum(club.c1) > 0.7 ? -0.15 : 0.35) : '#ccc');
  rect(g, 3, 13, 10, 3, club ? club.c1 : '#888'); rect(g, 6, 13, 4, 1, club ? club.c2 : '#666');
  rect(g, 6, 11, 4, 2, skin);
  rect(g, 4, 4, 8, 8, skin); rect(g, 3, 6, 1, 3, skin); rect(g, 12, 6, 1, 3, skin);
  if (style === 0) rect(g, 4, 3, 8, 2, hair);
  if (style === 1) { rect(g, 3, 2, 10, 3, hair); rect(g, 3, 4, 1, 3, hair); rect(g, 12, 4, 1, 3, hair); }
  if (style === 2) { rect(g, 4, 2, 8, 2, hair); rect(g, 5, 1, 6, 1, hair); }
  if (style === 3) { rect(g, 3, 1, 10, 4, hair); rect(g, 2, 3, 2, 4, hair); rect(g, 12, 3, 2, 4, hair); }
  if (style === 4) rect(g, 5, 3, 6, 1, hair);
  rect(g, 6, 7, 1, 1, '#1a1a1a'); rect(g, 9, 7, 1, 1, '#1a1a1a');
  rect(g, 7, 9, 2, 1, shade(skin, -0.3));
  if (beard) { rect(g, 5, 10, 6, 2, hair); rect(g, 7, 9, 2, 1, shade(skin, -0.3)); }
  if (p.inj > 0) { rect(g, 11, 2, 4, 4, '#fff'); rect(g, 12, 3, 2, 2, '#d1121b'); }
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
    this.people = c.squad.map(id => S.players[id]).filter(p => p.clubId === c.id).slice(0, 22).map(p => ({ p, x: rf(20, 300), y: rf(20, 200), tx: 0, ty: 0, wait: ri(0, 60), job: null }));
    this.workers = [];
    cv.onclick = e => { const k = this.lotAt(e); if (k && this.onPick) this.onPick(k); };
    cv.onmousemove = e => { this.hover = this.lotAt(e); cv.style.cursor = this.hover ? 'pointer' : 'default'; };
  }
  lotRect(col, row, span = 1) { return { x: 10 + col * 77, y: 14 + row * 64, w: 72 * span + 5 * (span - 1), h: 54 }; }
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
        } else { m.x += dx / d * sp; m.y += dy / d * sp; }
      }
      this.drawPerson(m.x, m.y, c, m.p.inj > 0, this.t + m.p.id);
    }
    if (this.hover) { const [k, col, row, span] = CT_LAYOUT.find(x => x[0] === this.hover); const L = this.lotRect(col, row, span || 1); g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(L.x - 1.5, L.y - 1.5, L.w + 3, L.h + 3); }
  }
  drawPerson(x, y, c, injured, t) {
    const g = this.g; const step = Math.floor(t / 8) % 2;
    rect(g, x - 1, y - 7, 3, 3, '#e0ac85');
    rect(g, x - 2, y - 4, 5, 4, c.c1); rect(g, x - 2, y - 4, 1, 4, c.c2);
    rect(g, x - 2, y, 2, 2 + step, injured ? '#fff' : '#222'); rect(g, x + 1, y, 2, 3 - step, '#222');
    if (injured) rect(g, x + 3, y - 4, 1, 6, '#8e5a2b');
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
      for (let i = 0; i < 3; i++) { const wx = L.x + 12 + ((this.t * 0.3 + i * 20) % (L.w - 24)); this.drawWorker(wx, L.y + L.h - 6); }
      const pct = 1 - build.left / build.total;
      rect(g, L.x + 4, L.y + L.h - 3, L.w - 8, 2, '#222'); rect(g, L.x + 4, L.y + L.h - 3, (L.w - 8) * pct, 2, '#ffd23f');
    }
  }
  drawWorker(x, y) { const g = this.g; rect(g, x - 1, y - 8, 3, 1, '#f4c300'); rect(g, x - 1, y - 7, 3, 2, '#e0ac85'); rect(g, x - 2, y - 5, 5, 4, '#e8731b'); rect(g, x - 2, y - 1, 5, 2, '#1d3f8c'); }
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
    const bx = ballPt[0], by = ballPt[1];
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
        rect(g, X - 2, Y - 8, 4, 3, '#e0ac85');
        rect(g, X - 3, Y - 5, 6, 5, c1); rect(g, X - 3, Y - 5, 2, 5, c2);
        rect(g, X - 3, Y, 2, 2 + st, '#111'); rect(g, X + 1, Y, 2, 3 - st, '#111');
      }
    }
    const BX = px + bx * fw, BY = py + by * fh;
    rect(g, BX - 2, BY + 2, 4, 2, 'rgba(0,0,0,.35)'); rect(g, BX - 2, BY - 2, 4, 4, '#fff'); rect(g, BX - 1, BY - 1, 2, 2, '#222');
    if (flash) { g.fillStyle = 'rgba(255,210,63,' + (0.25 + 0.2 * Math.sin(this.t / 3)) + ')'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillText('GOOOL!', W / 2, H / 2 + 8); }
  }
}
