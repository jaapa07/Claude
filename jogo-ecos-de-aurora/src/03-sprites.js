// ===== Arte procedural: sprites chibi de heróis, NPCs, monstros e ícones =====
const OUT = '#2a1e2e';
function P(ctx) { ctx.beginPath(); return ctx; }
function fillStroke(ctx, fill, stroke = OUT, lw = 2.4) {
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function grad(ctx, x, y, r, c) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, shade(c, 0.45)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.3));
  return g;
}
function circ(ctx, x, y, r, fill, stroke = OUT, lw) { P(ctx).arc(x, y, r, 0, TAU); fillStroke(ctx, fill, stroke, lw); }
function ell(ctx, x, y, rx, ry, fill, stroke = OUT, lw, rot = 0) { P(ctx).ellipse(x, y, rx, ry, rot, 0, TAU); fillStroke(ctx, fill, stroke, lw); }
function rrect(ctx, x, y, w, h, r, fill, stroke = OUT, lw) {
  P(ctx); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); fillStroke(ctx, fill, stroke, lw);
}
function poly(ctx, pts, fill, stroke = OUT, lw) {
  P(ctx); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); fillStroke(ctx, fill, stroke, lw);
}
function line(ctx, x1, y1, x2, y2, c = OUT, lw = 2.4) { P(ctx); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }
function eyes(ctx, x, y, gap, s, iris = '#2a1e2e', angry = false) {
  for (const dx of [-gap, gap]) {
    ell(ctx, x + dx, y, s * 0.8, s, iris, null);
    circ(ctx, x + dx - s * 0.25, y - s * 0.35, s * 0.32, '#fff', null);
    circ(ctx, x + dx + s * 0.2, y + s * 0.35, s * 0.15, 'rgba(255,255,255,.8)', null);
  }
  if (angry) { line(ctx, x - gap - s, y - s * 1.5, x - gap + s, y - s * 0.9, OUT, 2.2); line(ctx, x + gap + s, y - s * 1.5, x + gap - s, y - s * 0.9, OUT, 2.2); }
}
function blush(ctx, x, y, gap) { ell(ctx, x - gap, y, 4.5, 2.5, 'rgba(255,120,140,.45)', null); ell(ctx, x + gap, y, 4.5, 2.5, 'rgba(255,120,140,.45)', null); }
function smile(ctx, x, y, w = 4) { P(ctx).arc(x, y - 1, w, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); }
function glowEyes(ctx, x, y, gap, c) { for (const dx of [-gap, gap]) { ctx.shadowColor = c; ctx.shadowBlur = 8; ell(ctx, x + dx, y, 3.4, 2.4, c, null); ctx.shadowBlur = 0; } }

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------------- Chapéus ----------------
function drawHat(ctx, hat, hx, hy, r, back) {
  const s = r / 30;
  ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  switch (hat) {
    case 'bandana':
      P(ctx).ellipse(0, -10, 31, 12, 0, Math.PI, TAU); ctx.lineTo(31, -6); ctx.lineTo(-31, -6); fillStroke(ctx, '#d83a3a');
      for (let i = -20; i <= 20; i += 10) circ(ctx, i, -14, 1.8, '#fff', null);
      if (!back) { poly(ctx, [28, -8, 40, 2, 34, 6], '#d83a3a'); }
      break;
    case 'laco':
      poly(ctx, [0, -30, -22, -44, -24, -20], '#ff6fa8'); poly(ctx, [0, -30, 22, -44, 24, -20], '#ff6fa8'); circ(ctx, 0, -30, 6, '#ff9ac4');
      break;
    case 'palha':
      ell(ctx, 0, -18, 44, 10, '#f0d27a'); P(ctx).ellipse(0, -20, 24, 18, 0, Math.PI, TAU); fillStroke(ctx, '#f0d27a');
      P(ctx).rect(-24, -24, 48, 6); fillStroke(ctx, '#d84a3a', null);
      break;
    case 'bruxo':
      ell(ctx, 0, -18, 42, 10, '#5a3a9a'); poly(ctx, [-22, -22, 22, -22, 14, -50, 26, -74, 2, -52], '#5a3a9a');
      P(ctx).rect(-21, -27, 42, 6); fillStroke(ctx, '#ffd36b', null); circ(ctx, 0, -24, 3, '#ffd36b', null);
      break;
    case 'elmo':
      P(ctx).ellipse(0, -10, 33, 28, 0, Math.PI, TAU); ctx.lineTo(33, -4); ctx.lineTo(-33, -4); fillStroke(ctx, '#b8c4d0');
      P(ctx).rect(-3, -38, 6, 34); fillStroke(ctx, '#8a98a8', null);
      poly(ctx, [-6, -38, 6, -38, 0, -52], '#d83a3a');
      break;
    case 'flores':
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.32; const x = Math.cos(a) * 30, y = Math.sin(a) * 26 - 4; circ(ctx, x, y, 6, ['#ff8fb8', '#fff27a', '#ffffff', '#c59bff'][(i + 3) % 4]); circ(ctx, x, y, 2, '#ffb43b', null); }
      break;
    case 'raposa':
      poly(ctx, [-26, -16, -18, -48, -6, -24], '#ff8a3a'); poly(ctx, [26, -16, 18, -48, 6, -24], '#ff8a3a');
      poly(ctx, [-22, -20, -18, -40, -10, -24], '#fff0dc', null); poly(ctx, [22, -20, 18, -40, 10, -24], '#fff0dc', null);
      break;
    case 'coroa':
      poly(ctx, [-20, -20, -22, -42, -10, -30, 0, -46, 10, -30, 22, -42, 20, -20], '#ffd34a'); circ(ctx, 0, -28, 3.5, '#4fb0ff'); circ(ctx, -12, -26, 2.5, '#ff5a7a'); circ(ctx, 12, -26, 2.5, '#5ad67a');
      break;
    case 'pirata':
      P(ctx).moveTo(-40, -14); ctx.quadraticCurveTo(0, -60, 40, -14); ctx.quadraticCurveTo(0, -24, -40, -14); fillStroke(ctx, '#2a2a3a');
      if (!back) { circ(ctx, 0, -30, 5, '#f4f4f4', null); line(ctx, -5, -24, 5, -22, '#f4f4f4', 2); }
      P(ctx).moveTo(-36, -16); ctx.quadraticCurveTo(0, -26, 36, -16); ctx.strokeStyle = '#ffd34a'; ctx.lineWidth = 2.5; ctx.stroke();
      break;
    case 'gorro':
      P(ctx).ellipse(0, -10, 32, 26, 0, Math.PI, TAU); fillStroke(ctx, '#d84a5a'); rrect(ctx, -33, -14, 66, 10, 5, '#f4f4f4'); circ(ctx, 0, -38, 8, '#f4f4f4');
      break;
    case 'chifres':
      P(ctx).moveTo(-18, -22); ctx.quadraticCurveTo(-40, -30, -34, -56); ctx.quadraticCurveTo(-28, -36, -10, -28); fillStroke(ctx, '#3a2a4a');
      P(ctx).moveTo(18, -22); ctx.quadraticCurveTo(40, -30, 34, -56); ctx.quadraticCurveTo(28, -36, 10, -28); fillStroke(ctx, '#3a2a4a');
      break;
    case 'tiaraGelo':
      poly(ctx, [-18, -24, -14, -40, -6, -28, 0, -50, 6, -28, 14, -40, 18, -24], '#bff3ff'); circ(ctx, 0, -30, 3, '#4a7ad6', null);
      break;
  }
  ctx.restore();
}

// ---------------- Armas ----------------
function drawWeapon(ctx, wtype, color, x, y, ang, s = 1) {
  if (!wtype || wtype === 'punho') return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const c = color;
  switch (wtype) {
    case 'espada':
      rrect(ctx, -3, -46, 6, 40, 2, c || '#dfe8f0'); poly(ctx, [-3, -46, 3, -46, 0, -52], c || '#dfe8f0');
      rrect(ctx, -9, -7, 18, 4, 2, '#c9a23a'); rrect(ctx, -2, -3, 4, 10, 1, '#6a4a2a'); break;
    case 'adaga':
      poly(ctx, [-3, -6, 3, -6, 0, -28], c || '#dfe8f0'); rrect(ctx, -6, -7, 12, 3, 1, '#c9a23a'); rrect(ctx, -2, -4, 4, 8, 1, '#6a4a2a'); break;
    case 'cajado':
      rrect(ctx, -2.5, -50, 5, 62, 2, '#8a5a32'); circ(ctx, 0, -54, 7, c || '#7fe0ff'); circ(ctx, -2, -56, 2.5, '#fff', null); break;
    case 'arco':
      P(ctx).moveTo(0, -34); ctx.quadraticCurveTo(-20, 0, 0, 34); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = c || '#a8703a'; ctx.lineWidth = 3.5; ctx.stroke();
      line(ctx, 0, -34, 0, 34, '#f4f4f4', 1.2); break;
    case 'maca':
      rrect(ctx, -2.5, -30, 5, 38, 2, '#6a4a2a'); circ(ctx, 0, -34, 9, c || '#b8c4d0');
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; poly(ctx, [Math.cos(a) * 8, -34 + Math.sin(a) * 8, Math.cos(a + 0.3) * 13, -34 + Math.sin(a + 0.3) * 13, Math.cos(a + 0.5) * 8, -34 + Math.sin(a + 0.5) * 8], c || '#b8c4d0', OUT, 1.5); }
      break;
  }
  ctx.restore();
}

// ---------------- Herói / NPC ----------------
const OUTFITS = {
  aprendiz: { body: '#d9b77a', trim: '#7a5a34', legs: '#6a5040', boots: '#5a3a2a' },
  guardiao: { body: '#4f7bd6', trim: '#d6b45a', legs: '#5a6070', boots: '#3a3a4a', armor: '#c8d0dc' },
  arcanista: { body: '#7a45c6', trim: '#ffd36b', legs: '#5a3a8a', boots: '#3a2a4a', robe: true },
  patrulheiro: { body: '#3e9a5a', trim: '#c98b4a', legs: '#6a5040', boots: '#5a3a2a', cape: '#2f7a45' },
  clerigo: { body: '#f4f4f4', trim: '#e0b542', legs: '#d8d8e8', boots: '#8a6a4a', robe: true, emblem: true },
  mercador: { body: '#f08a3a', trim: '#fff0dc', legs: '#6a5040', boots: '#5a3a2a' },
  ferreiro: { body: '#7a5a3a', trim: '#3a2a22', legs: '#4a3a2a', boots: '#2a2020', armor: '#5a4a3a' },
  mestre: { body: '#3a5ad6', trim: '#ffd36b', legs: '#2a3a8a', boots: '#2a2a4a', robe: true },
  curandeira: { body: '#ffffff', trim: '#ff8fb8', legs: '#f0e0f0', boots: '#c08a9a', robe: true, emblem: true },
  guia: { body: '#2ab0b0', trim: '#ffffff', legs: '#1a7a8a', boots: '#2a4a5a', robe: true },
};
function drawHero(ctx, o, view, frame) {
  // espaço lógico 100x140, pés em y=136
  const out = OUTFITS[o.outfit] || OUTFITS.aprendiz;
  const back = view === 'back';
  const sit = frame === 4;
  const walkA = frame === 1, walkB = frame === 2, atk = frame === 3;
  const bob = (walkA || walkB) ? -2 : 0;
  const by = sit ? 14 : bob; // deslocamento vertical do corpo
  const hx = 50, hy = 56 + by, hr = 30;
  const hair = o.hair || '#3a2a22', skin = o.skin || '#ffe0c8';
  // sombra de cabelo traseiro (frente) / cabelo longo
  const longHair = o.hairStyle === 2 || o.hairStyle === 4;
  if (!back) {
    if (longHair) rrect(ctx, hx - 30, hy - 4, 60, 48, 14, hair);
    if (o.hairStyle === 3) { ell(ctx, hx + 30, hy + 8, 9, 16, hair, OUT, 2.4, 0.4); }
  }
  // capa
  if (out.cape) { poly(ctx, [32, 86 + by, 68, 86 + by, 74, 124 + by, 26, 124 + by], back ? out.cape : shade(out.cape, -0.2)); }
  // pernas
  if (sit) {
    rrect(ctx, 34, 120, 32, 12, 6, out.legs);
    ell(ctx, 32, 130, 7, 5, out.boots); ell(ctx, 68, 130, 7, 5, out.boots);
  } else if (!out.robe) {
    const l1 = walkA ? -5 : walkB ? 2 : 0, l2 = walkB ? -5 : walkA ? 2 : 0;
    rrect(ctx, 38, 110 + by + l1, 10, 22, 4, out.legs); rrect(ctx, 52, 110 + by + l2, 10, 22, 4, out.legs);
    ell(ctx, 43, 132 + by + l1, 7, 4.5, out.boots); ell(ctx, 57, 132 + by + l2, 7, 4.5, out.boots);
  } else {
    const l1 = walkA ? -3 : 0, l2 = walkB ? -3 : 0;
    ell(ctx, 42, 132 + by + l1, 7, 4.5, out.boots); ell(ctx, 58, 132 + by + l2, 7, 4.5, out.boots);
  }
  // arma atrás (vista de costas)
  const wy = 104 + by;
  if (back && o.weapon) drawWeapon(ctx, o.weapon, o.weaponColor, 24, wy, atk ? -1.2 : -0.3);
  // corpo
  if (out.robe) {
    poly(ctx, [36, 82 + by, 64, 82 + by, 72, (sit ? 130 : 132) + by * 0, 28, (sit ? 130 : 132)], out.body);
    if (!back) { P(ctx).moveTo(50, 84 + by); ctx.lineTo(50, 130); ctx.strokeStyle = out.trim; ctx.lineWidth = 3; ctx.stroke(); }
    rrect(ctx, 30, 126 + (sit ? 0 : 0), 40, 5, 2, out.trim, null);
  } else {
    rrect(ctx, 34, 82 + by, 32, 32, 9, out.body);
    rrect(ctx, 33, 104 + by, 34, 5, 2, out.trim, null);
    if (out.armor) { ell(ctx, 34, 88 + by, 9, 7, out.armor); ell(ctx, 66, 88 + by, 9, 7, out.armor); if (!back) rrect(ctx, 42, 86 + by, 16, 14, 4, out.armor); }
  }
  if (out.emblem && !back) { poly(ctx, [50, 88 + by, 54, 96 + by, 50, 104 + by, 46, 96 + by], out.trim, null); }
  // braços
  const armSwing = walkA ? 4 : walkB ? -4 : 0;
  if (atk && !back) {
    ell(ctx, 30, 94 + by, 6, 11, out.body, OUT, 2.4, 0.3); circ(ctx, 28, 104 + by, 5, skin);
    ell(ctx, 72, 86 + by, 6, 11, out.body, OUT, 2.4, -1.1); circ(ctx, 80, 80 + by, 5, skin);
  } else {
    ell(ctx, 30, 96 + by + armSwing * 0.3, 6, 11, out.body, OUT, 2.4, 0.15); circ(ctx, 29, 106 + by + armSwing * 0.5, 5, skin);
    ell(ctx, 70, 96 + by - armSwing * 0.3, 6, 11, out.body, OUT, 2.4, -0.15); circ(ctx, 71, 106 + by - armSwing * 0.5, 5, skin);
  }
  // cabeça
  circ(ctx, hx, hy, hr, skin);
  if (back) {
    // cabelo de costas
    P(ctx).arc(hx, hy, hr + 1, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(hx + hr, hy + 14); ctx.quadraticCurveTo(hx, hy + 30, hx - hr, hy + 14); ctx.closePath(); fillStroke(ctx, hair);
    if (longHair) rrect(ctx, hx - 24, hy + 10, 48, 34, 12, hair);
    if (o.hairStyle === 3) ell(ctx, hx, hy + 24, 8, 14, hair);
    if (o.hairStyle === 4) { ell(ctx, hx - 18, hy + 36, 6, 12, hair); ell(ctx, hx + 18, hy + 36, 6, 12, hair); }
  } else {
    // olhos e rosto
    eyes(ctx, hx, hy + 8, 11, 5.2, o.eye || '#3a5a9a');
    blush(ctx, hx, hy + 17, 17);
    if (atk) { ell(ctx, hx, hy + 21, 3, 2.5, '#9a3a4a', null); } else smile(ctx, hx, hy + 18, 3);
    if (o.beard) { P(ctx).moveTo(hx - 18, hy + 14); ctx.quadraticCurveTo(hx, hy + 52, hx + 18, hy + 14); ctx.quadraticCurveTo(hx, hy + 26, hx - 18, hy + 14); fillStroke(ctx, '#f0f0f0'); }
    // franja
    P(ctx); ctx.moveTo(hx - hr - 1, hy + 6);
    ctx.arc(hx, hy, hr + 1, Math.PI * 1.0, Math.PI * 2.0);
    if (o.hairStyle === 1) {
      ctx.lineTo(hx + hr + 4, hy - 4); ctx.lineTo(hx + 20, hy - 6); ctx.lineTo(hx + 14, hy + 2); ctx.lineTo(hx + 6, hy - 8); ctx.lineTo(hx - 4, hy + 2); ctx.lineTo(hx - 10, hy - 8); ctx.lineTo(hx - 18, hy + 2); ctx.lineTo(hx - 22, hy - 6);
    } else {
      ctx.lineTo(hx + hr, hy + 6); ctx.quadraticCurveTo(hx + 20, hy - 6, hx + 12, hy - 4); ctx.quadraticCurveTo(hx + 4, hy + 2, hx - 2, hy - 8); ctx.quadraticCurveTo(hx - 10, hy + 0, hx - 18, hy - 6); ctx.quadraticCurveTo(hx - 24, hy + 0, hx - hr, hy + 8);
    }
    ctx.closePath(); fillStroke(ctx, hair);
    if (o.hairStyle === 1) { poly(ctx, [hx - 20, hy - 22, hx - 30, hy - 40, hx - 8, hy - 28], hair); poly(ctx, [hx + 2, hy - 28, hx + 8, hy - 46, hx + 18, hy - 26], hair); }
    // brilho no cabelo
    P(ctx).arc(hx - 4, hy - 16, 14, Math.PI * 1.15, Math.PI * 1.5); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.stroke();
    if (o.hairStyle === 4) { ell(ctx, hx - 30, hy + 30, 6, 12, hair); ell(ctx, hx + 30, hy + 30, 6, 12, hair); }
  }
  if (o.hat) drawHat(ctx, o.hat, hx, hy, hr, back);
  // arma na frente
  if (!back && o.weapon) {
    if (atk) drawWeapon(ctx, o.weapon, o.weaponColor, 80, 82 + by, o.weapon === 'arco' ? 0 : 0.9);
    else drawWeapon(ctx, o.weapon, o.weaponColor, 74, wy + 2, o.weapon === 'arco' ? 0.15 : 0.35);
  }
}
// Gera atlas 6x2 (frames x vistas)
const HERO_FW = 100, HERO_FH = 140, HERO_SCALE = 1.4;
function makeHeroAtlas(o) {
  const fw = HERO_FW * HERO_SCALE, fh = HERO_FH * HERO_SCALE;
  const c = makeCanvas(fw * 6, fh * 2), ctx = c.getContext('2d');
  ['front', 'back'].forEach((v, vi) => {
    for (let f = 0; f < 6; f++) {
      ctx.save(); ctx.translate(f * fw, vi * fh); ctx.scale(HERO_SCALE, HERO_SCALE);
      drawHero(ctx, o, v, f === 5 ? 0 : f);
      ctx.restore();
    }
  });
  return c;
}

// ---------------- Monstros ----------------
function drawMonster(ctx, s) {
  const c = s.c, c2 = s.c2 || '#fff', d = shade(c, -0.35);
  switch (s.t) {
    case 'blob': {
      P(ctx).moveTo(14, 92); ctx.bezierCurveTo(8, 50, 30, 34, 50, 34); ctx.bezierCurveTo(70, 34, 92, 50, 86, 92); ctx.quadraticCurveTo(50, 100, 14, 92); fillStroke(ctx, grad(ctx, 50, 66, 40, c));
      ell(ctx, 36, 52, 9, 6, 'rgba(255,255,255,.75)', null, 0, -0.5);
      eyes(ctx, 50, 70, 11, 5); blush(ctx, 50, 78, 20); smile(ctx, 50, 79, 4);
      if (s.crown) { poly(ctx, [34, 40, 32, 18, 42, 28, 50, 12, 58, 28, 68, 18, 66, 40], '#ffd34a'); circ(ctx, 50, 32, 3.5, '#ff5a7a'); }
      break;
    }
    case 'sprout': {
      P(ctx).moveTo(50, 50); ctx.quadraticCurveTo(30, 30, 28, 18); ctx.quadraticCurveTo(46, 22, 50, 50); fillStroke(ctx, shade(c, 0.1));
      P(ctx).moveTo(50, 50); ctx.quadraticCurveTo(72, 30, 76, 20); ctx.quadraticCurveTo(54, 22, 50, 50); fillStroke(ctx, shade(c, 0.1));
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(ctx, 50 + Math.cos(a) * 6, 40 + Math.sin(a) * 6, 5, c2); } circ(ctx, 50, 40, 4, '#ffd34a');
      circ(ctx, 50, 72, 22, grad(ctx, 50, 72, 22, c)); eyes(ctx, 50, 72, 8, 4); blush(ctx, 50, 79, 14); smile(ctx, 50, 80, 3);
      ell(ctx, 40, 94, 6, 3, d); ell(ctx, 60, 94, 6, 3, d);
      break;
    }
    case 'bunny': {
      ell(ctx, 38, 34, 7, 20, c, OUT, 2.4, -0.2); ell(ctx, 38, 36, 3.5, 14, c2, null, 0, -0.2);
      ell(ctx, 62, 34, 7, 20, c, OUT, 2.4, 0.2); ell(ctx, 62, 36, 3.5, 14, c2, null, 0, 0.2);
      ell(ctx, 50, 72, 28, 23, grad(ctx, 50, 72, 28, c)); eyes(ctx, 50, 68, 10, 4.5); ell(ctx, 50, 76, 3, 2, '#ff8aa8', null); blush(ctx, 50, 77, 17);
      ell(ctx, 38, 93, 8, 4, c); ell(ctx, 62, 93, 8, 4, c); circ(ctx, 78, 80, 6, c2);
      break;
    }
    case 'bug': {
      for (let i = 0; i < 3; i++) { line(ctx, 32 + i * 14, 84, 26 + i * 16, 96, OUT, 3); line(ctx, 38 + i * 14, 84, 44 + i * 16, 96, OUT, 3); }
      circ(ctx, 50, 50, 14, c2 || '#2a2a2a'); line(ctx, 44, 38, 38, 26, OUT, 2); line(ctx, 56, 38, 62, 26, OUT, 2); circ(ctx, 38, 26, 3, OUT); circ(ctx, 62, 26, 3, OUT);
      if (s.scarab) poly(ctx, [50, 36, 46, 22, 54, 22], c);
      P(ctx).ellipse(50, 74, 34, 26, 0, Math.PI, TAU); ctx.lineTo(84, 82); ctx.quadraticCurveTo(50, 92, 16, 82); ctx.closePath(); fillStroke(ctx, grad(ctx, 50, 70, 34, c));
      line(ctx, 50, 48, 50, 88, OUT, 2.4);
      if (!s.scarab) { circ(ctx, 36, 66, 5, '#2a2a2a', null); circ(ctx, 64, 66, 5, '#2a2a2a', null); circ(ctx, 30, 80, 4, '#2a2a2a', null); circ(ctx, 70, 80, 4, '#2a2a2a', null); }
      else { line(ctx, 32, 62, 40, 84, shade(c, 0.4), 2); line(ctx, 68, 62, 60, 84, shade(c, 0.4), 2); }
      eyes(ctx, 50, 52, 6, 3, '#fff'); circ(ctx, 44, 52, 1.6, OUT, null); circ(ctx, 56, 52, 1.6, OUT, null);
      break;
    }
    case 'mushroom': {
      rrect(ctx, 34, 58, 32, 36, 12, c2); eyes(ctx, 50, 74, 7, 3.6); blush(ctx, 50, 80, 12); smile(ctx, 50, 82, 2.5);
      P(ctx).moveTo(12, 62); ctx.bezierCurveTo(12, 20, 88, 20, 88, 62); ctx.quadraticCurveTo(50, 70, 12, 62); fillStroke(ctx, grad(ctx, 50, 44, 40, c));
      circ(ctx, 34, 44, 6, '#fff', null); circ(ctx, 58, 36, 7, '#fff', null); circ(ctx, 74, 52, 4.5, '#fff', null); circ(ctx, 24, 56, 3.5, '#fff', null);
      break;
    }
    case 'beast': {
      // vista lateral, olhando para a esquerda
      if (s.tail === 'fox') { P(ctx).moveTo(76, 70); ctx.bezierCurveTo(100, 66, 98, 30, 84, 28); ctx.bezierCurveTo(90, 46, 80, 58, 70, 62); fillStroke(ctx, c); P(ctx).moveTo(84, 28); ctx.quadraticCurveTo(96, 34, 94, 46); ctx.quadraticCurveTo(88, 36, 84, 28); fillStroke(ctx, c2, null); }
      else { P(ctx).moveTo(76, 68); ctx.bezierCurveTo(96, 70, 98, 86, 92, 92); ctx.bezierCurveTo(88, 84, 80, 80, 72, 76); fillStroke(ctx, c); }
      rrect(ctx, 32, 76, 8, 18, 3, d); rrect(ctx, 66, 76, 8, 18, 3, d);
      ell(ctx, 54, 70, 28, 16, grad(ctx, 54, 70, 28, c));
      rrect(ctx, 40, 78, 8, 18, 3, c); rrect(ctx, 60, 78, 8, 18, 3, c);
      ell(ctx, 52, 76, 14, 7, c2, null);
      poly(ctx, [18, 44, 22, 22, 32, 38], c); poly(ctx, [32, 40, 40, 20, 44, 40], c); poly(ctx, [22, 40, 23, 28, 29, 38], c2, null);
      circ(ctx, 30, 52, 16, grad(ctx, 30, 52, 16, c)); ell(ctx, 18, 60, 10, 7, c2); circ(ctx, 10, 58, 3, OUT, null);
      eyes(ctx, 30, 50, 0, 3.6); if (s.tail === 'wolf') glowEyes(ctx, 30, 50, 0, '#7fe0ff');
      break;
    }
    case 'bird': {
      ell(ctx, 22, 58, 14, 22, shade(c, -0.15), OUT, 2.4, 0.5); ell(ctx, 78, 58, 14, 22, shade(c, -0.15), OUT, 2.4, -0.5);
      if (s.gull) { ell(ctx, 14, 70, 6, 8, '#6a7a8a', null, 0, 0.5); ell(ctx, 86, 70, 6, 8, '#6a7a8a', null, 0, -0.5); }
      circ(ctx, 50, 60, 26, grad(ctx, 50, 60, 26, c)); ell(ctx, 50, 70, 16, 14, c2, null);
      if (!s.gull) { poly(ctx, [30, 40, 28, 26, 40, 36], c); poly(ctx, [70, 40, 72, 26, 60, 36], c); circ(ctx, 40, 52, 9, '#fff4d0'); circ(ctx, 60, 52, 9, '#fff4d0'); }
      eyes(ctx, 50, 52, 10, 4.5); poly(ctx, [46, 60, 54, 60, 50, 68], s.gull ? c2 : '#ffb43b');
      line(ctx, 44, 86, 42, 94, '#ffb43b', 3); line(ctx, 56, 86, 58, 94, '#ffb43b', 3);
      break;
    }
    case 'bat': {
      poly(ctx, [50, 56, 6, 34, 14, 52, 4, 62, 20, 66, 16, 78, 46, 66], shade(c, -0.1)); poly(ctx, [50, 56, 94, 34, 86, 52, 96, 62, 80, 66, 84, 78, 54, 66], shade(c, -0.1));
      circ(ctx, 50, 60, 16, grad(ctx, 50, 60, 16, c)); poly(ctx, [38, 48, 36, 32, 46, 46], c); poly(ctx, [62, 48, 64, 32, 54, 46], c);
      poly(ctx, [50, 62, 46, 70, 50, 76, 54, 70], c2, OUT, 1.5); glowEyes(ctx, 50, 56, 6, c2);
      break;
    }
    case 'stump': {
      if (s.boss) {
        circ(ctx, 50, 26, 26, grad(ctx, 50, 26, 26, c2)); circ(ctx, 28, 36, 16, grad(ctx, 28, 36, 16, c2)); circ(ctx, 72, 36, 16, grad(ctx, 72, 36, 16, c2));
        circ(ctx, 40, 16, 3, '#ffd2e6', null); circ(ctx, 62, 22, 3, '#ffd2e6', null);
      }
      P(ctx).moveTo(26, 94); ctx.lineTo(32, 44); ctx.lineTo(68, 44); ctx.lineTo(74, 94); ctx.quadraticCurveTo(50, 100, 26, 94); fillStroke(ctx, grad(ctx, 50, 70, 30, c));
      if (!s.boss) { ell(ctx, 50, 44, 18, 6, '#d8b07a'); P(ctx).ellipse(50, 44, 10, 3, 0, 0, TAU); ctx.strokeStyle = '#a8804a'; ctx.lineWidth = 1.5; ctx.stroke(); }
      line(ctx, 32, 62, 14, 50, d, 5); line(ctx, 68, 62, 86, 48, d, 5); circ(ctx, 14, 48, 7, c2); circ(ctx, 86, 46, 7, c2);
      if (!s.boss) circ(ctx, 58, 40, 6, c2);
      ell(ctx, 41, 66, 5, 6, '#2a1a10', null); ell(ctx, 59, 66, 5, 6, '#2a1a10', null); glowEyes(ctx, 50, 66, 9, '#ffe27a');
      P(ctx).ellipse(50, 80, 7, 4, 0, 0, Math.PI); ctx.fillStyle = '#2a1a10'; ctx.fill();
      break;
    }
    case 'crab': {
      line(ctx, 30, 78, 18, 94, OUT, 3); line(ctx, 40, 80, 34, 96, OUT, 3); line(ctx, 60, 80, 66, 96, OUT, 3); line(ctx, 70, 78, 82, 94, OUT, 3);
      ell(ctx, 18, 56, 12, 10, c, OUT, 2.4, -0.4); poly(ctx, [10, 48, 2, 38, 16, 44], c); ell(ctx, 82, 56, 12, 10, c, OUT, 2.4, 0.4); poly(ctx, [90, 48, 98, 38, 84, 44], c);
      ell(ctx, 50, 72, 30, 18, grad(ctx, 50, 72, 30, c)); line(ctx, 42, 56, 40, 42, OUT, 3); line(ctx, 58, 56, 60, 42, OUT, 3);
      circ(ctx, 40, 40, 6, '#fff'); circ(ctx, 60, 40, 6, '#fff'); circ(ctx, 41, 41, 3, OUT, null); circ(ctx, 61, 41, 3, OUT, null);
      smile(ctx, 50, 76, 5); blush(ctx, 50, 72, 16);
      break;
    }
    case 'jelly': {
      for (let i = 0; i < 5; i++) { P(ctx).moveTo(30 + i * 10, 60); ctx.bezierCurveTo(24 + i * 10, 72, 36 + i * 10, 82, 28 + i * 10, 96); ctx.strokeStyle = shade(c, -0.1); ctx.lineWidth = 4; ctx.stroke(); }
      P(ctx).moveTo(20, 62); ctx.bezierCurveTo(18, 22, 82, 22, 80, 62); ctx.quadraticCurveTo(50, 70, 20, 62); ctx.globalAlpha = 0.9; fillStroke(ctx, grad(ctx, 50, 44, 32, c)); ctx.globalAlpha = 1;
      ell(ctx, 38, 38, 8, 5, 'rgba(255,255,255,.7)', null, 0, -0.5); eyes(ctx, 50, 50, 9, 4); blush(ctx, 50, 57, 16);
      break;
    }
    case 'turtle': {
      ell(ctx, 18, 72, 10, 9, c2); circ(ctx, 14, 70, 2.5, OUT, null);
      ell(ctx, 30, 90, 8, 5, c2); ell(ctx, 72, 90, 8, 5, c2);
      P(ctx).moveTo(22, 86); ctx.bezierCurveTo(22, 36, 88, 36, 88, 86); ctx.closePath(); fillStroke(ctx, grad(ctx, 55, 64, 34, c));
      for (const [x, y] of [[55, 58], [40, 72], [70, 72], [55, 80]]) poly(ctx, [x - 8, y, x - 4, y - 7, x + 4, y - 7, x + 8, y, x + 4, y + 7, x - 4, y + 7], shade(c, -0.15), shade(c, -0.4), 1.5);
      ell(ctx, 18, 72, 10, 9, c2); eyes(ctx, 16, 70, 0, 3);
      break;
    }
    case 'lizard': {
      P(ctx).moveTo(72, 74); ctx.quadraticCurveTo(94, 70, 96, 52); ctx.quadraticCurveTo(84, 70, 70, 66); fillStroke(ctx, c);
      ctx.shadowColor = '#ffb43b'; ctx.shadowBlur = 10; poly(ctx, [96, 52, 88, 38, 98, 42, 100, 30, 104, 48], '#ffd34a', null); ctx.shadowBlur = 0;
      ell(ctx, 30, 88, 6, 4, d); ell(ctx, 70, 88, 6, 4, d);
      ell(ctx, 52, 74, 26, 13, grad(ctx, 52, 74, 26, c)); ell(ctx, 50, 80, 16, 5, c2, null);
      for (let i = 0; i < 4; i++) poly(ctx, [40 + i * 9, 62, 44 + i * 9, 54, 48 + i * 9, 62], c2, OUT, 1.5);
      ell(ctx, 22, 66, 16, 11, grad(ctx, 22, 66, 16, c)); eyes(ctx, 22, 62, 0, 3.6); smile(ctx, 14, 70, 3);
      ell(ctx, 38, 88, 6, 4, c); ell(ctx, 62, 88, 6, 4, c);
      break;
    }
    case 'mummy': {
      rrect(ctx, 36, 70, 11, 26, 4, c); rrect(ctx, 53, 70, 11, 26, 4, c);
      rrect(ctx, 32, 50, 36, 30, 10, grad(ctx, 50, 64, 24, c));
      ell(ctx, 24, 60, 6, 13, c, OUT, 2.4, 1.2); ell(ctx, 76, 60, 6, 13, c, OUT, 2.4, -1.2);
      circ(ctx, 50, 36, 20, grad(ctx, 50, 36, 20, c));
      for (let i = 0; i < 6; i++) line(ctx, 32, 26 + i * 9 + (i > 2 ? 10 : 0), 68, 30 + i * 9 + (i > 2 ? 10 : 0), shade(c, -0.25), 1.6);
      ell(ctx, 50, 36, 14, 5, '#2a1a10', null); glowEyes(ctx, 50, 36, 6, '#ff5a3a');
      P(ctx).moveTo(66, 70); ctx.quadraticCurveTo(80, 82, 74, 96); ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.stroke();
      break;
    }
    case 'ghost': {
      P(ctx).moveTo(22, 90); ctx.bezierCurveTo(14, 20, 86, 20, 78, 90); ctx.quadraticCurveTo(72, 80, 66, 92); ctx.quadraticCurveTo(58, 80, 50, 92); ctx.quadraticCurveTo(42, 80, 34, 92); ctx.quadraticCurveTo(28, 80, 22, 90);
      ctx.globalAlpha = 0.88; fillStroke(ctx, grad(ctx, 50, 52, 36, c)); ctx.globalAlpha = 1;
      ell(ctx, 40, 50, 6, 8, '#1a1a3a', null); ell(ctx, 60, 50, 6, 8, '#1a1a3a', null); ell(ctx, 50, 66, 5, 6, '#1a1a3a', null);
      if (s.snow) { for (let i = 0; i < 5; i++) { const a = i * 1.3; line(ctx, 50 + Math.cos(a) * 30, 40 + Math.sin(a) * 30, 50 + Math.cos(a) * 40, 40 + Math.sin(a) * 40, '#fff', 2); } }
      else { line(ctx, 82, 52, 82, 62, OUT, 2); ctx.shadowColor = c2; ctx.shadowBlur = 14; rrect(ctx, 76, 62, 12, 16, 3, c2); ctx.shadowBlur = 0; }
      break;
    }
    case 'golem': {
      rrect(ctx, 30, 74, 16, 22, 4, d); rrect(ctx, 54, 74, 16, 22, 4, d);
      rrect(ctx, 22, 36, 56, 44, 12, grad(ctx, 50, 56, 32, c));
      rrect(ctx, 6, 44, 18, 36, 8, c); rrect(ctx, 76, 44, 18, 36, 8, c);
      rrect(ctx, 36, 16, 28, 24, 8, grad(ctx, 50, 26, 16, c)); glowEyes(ctx, 50, 28, 6, c2);
      poly(ctx, [20, 40, 14, 18, 30, 36], c2); poly(ctx, [80, 40, 86, 18, 70, 36], c2); poly(ctx, [44, 58, 50, 46, 56, 58, 50, 66], c2);
      break;
    }
    case 'crystal': {
      ctx.shadowColor = c; ctx.shadowBlur = 16;
      poly(ctx, [50, 16, 64, 46, 50, 86, 36, 46], grad(ctx, 50, 48, 30, c));
      poly(ctx, [28, 36, 36, 52, 28, 72, 18, 52], c); poly(ctx, [72, 36, 82, 52, 72, 72, 64, 52], c);
      ctx.shadowBlur = 0; line(ctx, 50, 18, 50, 84, 'rgba(255,255,255,.6)', 1.5);
      eyes(ctx, 50, 46, 6, 3.2, '#1a3a5a');
      break;
    }
    case 'yeti': {
      ell(ctx, 34, 92, 10, 6, '#8aa0b8'); ell(ctx, 66, 92, 10, 6, '#8aa0b8');
      ell(ctx, 16, 64, 10, 18, c, OUT, 2.4, 0.3); ell(ctx, 84, 64, 10, 18, c, OUT, 2.4, -0.3);
      P(ctx).moveTo(18, 90); ctx.bezierCurveTo(10, 20, 90, 20, 82, 90); ctx.closePath(); fillStroke(ctx, grad(ctx, 50, 56, 38, c));
      poly(ctx, [28, 32, 22, 18, 36, 28], '#e8e0d0'); poly(ctx, [72, 32, 78, 18, 64, 28], '#e8e0d0');
      ell(ctx, 50, 52, 18, 14, c2, null); eyes(ctx, 50, 50, 8, 3.8); smile(ctx, 50, 58, 4); blush(ctx, 50, 56, 14);
      break;
    }
    case 'knight': {
      if (!s.dark) poly(ctx, [32, 46, 68, 46, 76, 92, 24, 92], shade(c2, -0.5));
      else poly(ctx, [32, 46, 68, 46, 78, 94, 22, 94], '#2a1a3a');
      rrect(ctx, 36, 72, 11, 22, 4, shade(c, -0.25)); rrect(ctx, 53, 72, 11, 22, 4, shade(c, -0.25));
      rrect(ctx, 32, 46, 36, 32, 9, grad(ctx, 50, 60, 24, c)); ell(ctx, 30, 50, 10, 8, c); ell(ctx, 70, 50, 10, 8, c);
      drawWeapon(ctx, 'espada', s.c2, 80, 74, 0.3, 1);
      rrect(ctx, 34, 16, 32, 32, 12, grad(ctx, 50, 30, 20, c)); rrect(ctx, 38, 30, 24, 5, 2, '#1a1a2a', null);
      glowEyes(ctx, 50, 32, 6, s.c2); poly(ctx, [50, 16, 46, 4, 54, 4], s.dark ? '#b07cff' : '#d84a5a');
      break;
    }
    case 'imp': {
      poly(ctx, [40, 50, 8, 30, 16, 48, 6, 58, 36, 62], c2); poly(ctx, [60, 50, 92, 30, 84, 48, 94, 58, 64, 62], c2);
      P(ctx).moveTo(60, 80); ctx.quadraticCurveTo(84, 92, 84, 70); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke(); poly(ctx, [80, 70, 88, 70, 84, 62], c);
      ell(ctx, 50, 74, 16, 16, grad(ctx, 50, 74, 16, c)); circ(ctx, 50, 50, 18, grad(ctx, 50, 50, 18, c));
      poly(ctx, [36, 40, 30, 22, 44, 34], '#f0e0c0'); poly(ctx, [64, 40, 70, 22, 56, 34], '#f0e0c0');
      eyes(ctx, 50, 50, 7, 3.8, '#ffd34a', true); P(ctx).moveTo(44, 60); ctx.lineTo(56, 60); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); poly(ctx, [46, 60, 48, 64, 50, 60], '#fff', null);
      ell(ctx, 42, 92, 5, 3, c); ell(ctx, 58, 92, 5, 3, c);
      break;
    }
    case 'gargoyle': {
      poly(ctx, [36, 50, 2, 24, 10, 46, 0, 60, 30, 64], shade(c, -0.2)); poly(ctx, [64, 50, 98, 24, 90, 46, 100, 60, 70, 64], shade(c, -0.2));
      ell(ctx, 50, 74, 22, 20, grad(ctx, 50, 74, 22, c)); ell(ctx, 34, 92, 8, 5, c); ell(ctx, 66, 92, 8, 5, c);
      circ(ctx, 50, 46, 18, grad(ctx, 50, 46, 18, c)); poly(ctx, [36, 36, 28, 18, 44, 30], c); poly(ctx, [64, 36, 72, 18, 56, 30], c);
      glowEyes(ctx, 50, 46, 7, c2); poly(ctx, [44, 56, 56, 56, 50, 62], '#fff', OUT, 1.2);
      break;
    }
    case 'dragon': {
      poly(ctx, [56, 48, 96, 8, 92, 34, 100, 40, 84, 58, 70, 62], shade(c, -0.15)); line(ctx, 60, 50, 94, 12, d, 2);
      P(ctx).moveTo(72, 76); ctx.quadraticCurveTo(100, 84, 98, 96); ctx.quadraticCurveTo(86, 88, 68, 84); fillStroke(ctx, c);
      ell(ctx, 58, 74, 26, 18, grad(ctx, 58, 74, 26, c)); ell(ctx, 56, 82, 16, 8, c2, null);
      rrect(ctx, 40, 82, 9, 14, 3, d); rrect(ctx, 66, 82, 9, 14, 3, d);
      P(ctx).moveTo(40, 66); ctx.quadraticCurveTo(26, 50, 30, 34); ctx.lineTo(42, 38); ctx.quadraticCurveTo(40, 54, 50, 62); fillStroke(ctx, c);
      ell(ctx, 26, 30, 18, 12, grad(ctx, 26, 30, 18, c)); ell(ctx, 12, 34, 9, 6, c);
      poly(ctx, [30, 20, 40, 4, 38, 22], c2); poly(ctx, [22, 20, 26, 6, 30, 20], c2);
      for (let i = 0; i < 4; i++) poly(ctx, [48 + i * 8, 58, 52 + i * 8, 46, 56 + i * 8, 58], c2, OUT, 1.5);
      glowEyes(ctx, 24, 28, 0, '#ffffff'); circ(ctx, 6, 34, 1.6, OUT, null);
      break;
    }
    case 'octopus': {
      for (let i = 0; i < 6; i++) { const x = 20 + i * 12; P(ctx).moveTo(x, 62); ctx.bezierCurveTo(x - 10, 80, x + 12, 86, x + (i < 3 ? -8 : 8), 96); ctx.strokeStyle = OUT; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke(); }
      P(ctx).moveTo(16, 66); ctx.bezierCurveTo(10, 8, 90, 8, 84, 66); ctx.quadraticCurveTo(50, 74, 16, 66); fillStroke(ctx, grad(ctx, 50, 40, 36, c));
      circ(ctx, 34, 30, 4, c2, null); circ(ctx, 64, 24, 5, c2, null); circ(ctx, 72, 42, 3, c2, null);
      eyes(ctx, 50, 50, 12, 6, '#ffd34a', true);
      break;
    }
    case 'scorpion': {
      P(ctx).moveTo(70, 74); ctx.bezierCurveTo(96, 70, 98, 30, 74, 26); ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
      poly(ctx, [74, 20, 64, 30, 76, 34], c2);
      for (let i = 0; i < 3; i++) { line(ctx, 40 + i * 10, 80, 32 + i * 10, 94, OUT, 3); line(ctx, 46 + i * 10, 80, 54 + i * 10, 94, OUT, 3); }
      ell(ctx, 52, 74, 24, 13, grad(ctx, 52, 74, 24, c));
      ell(ctx, 16, 62, 10, 8, c, OUT, 2.4, -0.4); ell(ctx, 30, 58, 8, 6, c);
      ell(ctx, 30, 72, 12, 9, c); eyes(ctx, 30, 70, 5, 2.6, '#ffd34a', true);
      break;
    }
    case 'pharaoh': {
      poly(ctx, [34, 50, 66, 50, 74, 96, 26, 96], grad(ctx, 50, 72, 30, '#f4ecd8'));
      rrect(ctx, 30, 62, 40, 6, 2, c, null);
      ell(ctx, 26, 64, 6, 14, '#c49a6a', OUT, 2.4, 0.2); ell(ctx, 74, 64, 6, 14, '#c49a6a', OUT, 2.4, -0.2);
      rrect(ctx, 80, 20, 4, 76, 2, c); circ(ctx, 82, 18, 6, c2);
      poly(ctx, [26, 60, 32, 18, 68, 18, 74, 60, 62, 46, 38, 46], c);
      for (let i = 0; i < 4; i++) line(ctx, 30 + i * 2, 30 + i * 8, 70 - i * 2, 30 + i * 8, c2, 3);
      circ(ctx, 50, 36, 14, grad(ctx, 50, 36, 14, '#e8c04a')); glowEyes(ctx, 50, 36, 5, '#7fe0ff');
      rrect(ctx, 46, 46, 8, 12, 2, c);
      break;
    }
    case 'queen': {
      P(ctx).moveTo(36, 48); ctx.lineTo(64, 48); ctx.bezierCurveTo(70, 70, 92, 88, 90, 96); ctx.lineTo(10, 96); ctx.bezierCurveTo(8, 88, 30, 70, 36, 48); fillStroke(ctx, grad(ctx, 50, 72, 40, c));
      for (let i = 0; i < 5; i++) poly(ctx, [18 + i * 16, 96, 24 + i * 16, 84, 30 + i * 16, 96], c2, null);
      ell(ctx, 30, 58, 5, 12, '#e8f4ff', OUT, 2.4, 0.4); ell(ctx, 70, 58, 5, 12, '#e8f4ff', OUT, 2.4, -0.4);
      rrect(ctx, 76, 14, 4, 70, 2, '#e8f4ff'); ctx.shadowColor = c; ctx.shadowBlur = 12; poly(ctx, [78, 2, 86, 14, 78, 24, 70, 14], c); ctx.shadowBlur = 0;
      rrect(ctx, 32, 28, 36, 30, 12, '#e8f4ff', null);
      circ(ctx, 50, 32, 15, '#e8f4ff'); eyes(ctx, 50, 34, 6, 3, c2); smile(ctx, 50, 40, 2);
      poly(ctx, [36, 22, 38, 6, 44, 18, 50, 2, 56, 18, 62, 6, 64, 22], c);
      break;
    }
    case 'lord': {
      P(ctx).moveTo(30, 40); ctx.lineTo(70, 40); ctx.bezierCurveTo(80, 70, 96, 88, 92, 96); ctx.lineTo(8, 96); ctx.bezierCurveTo(4, 88, 20, 70, 30, 40); fillStroke(ctx, grad(ctx, 50, 70, 42, c));
      rrect(ctx, 84, 6, 4, 90, 2, '#2a2a2a'); P(ctx).moveTo(86, 8); ctx.quadraticCurveTo(60, 0, 56, 26); ctx.quadraticCurveTo(66, 12, 86, 16); fillStroke(ctx, '#c8c8d8');
      P(ctx).moveTo(28, 44); ctx.bezierCurveTo(26, 6, 74, 6, 72, 44); ctx.closePath(); fillStroke(ctx, shade(c, -0.3));
      ell(ctx, 50, 34, 14, 12, '#0a0510', null); glowEyes(ctx, 50, 34, 6, c2);
      P(ctx).moveTo(34, 20); ctx.quadraticCurveTo(18, 14, 20, -2); ctx.quadraticCurveTo(28, 10, 40, 14); fillStroke(ctx, '#1a1020');
      P(ctx).moveTo(66, 20); ctx.quadraticCurveTo(82, 14, 80, -2); ctx.quadraticCurveTo(72, 10, 60, 14); fillStroke(ctx, '#1a1020');
      break;
    }
    default: circ(ctx, 50, 60, 30, c);
  }
}
function makeMonsterCanvas(s, boss) {
  const S = boss ? 220 : 140;
  const c = makeCanvas(S, S + 10), ctx = c.getContext('2d');
  ctx.translate(0, 6);
  ctx.scale(S / 100, S / 100);
  if (s.t === 'dragon' || s.t === 'beast' || s.t === 'scorpion' || s.t === 'lizard') { ctx.translate(4, 0); ctx.scale(0.92, 0.92); }
  if (s.t === 'lord') { ctx.translate(0, 4); ctx.scale(1, 0.96); }
  drawMonster(ctx, s);
  return c;
}

// ---------------- Ícones de itens ----------------
const _iconCache = {}, _iconCanvas = {};
function itemIconCanvas(id) { if (!_iconCanvas[id]) itemIcon(id); return _iconCanvas[id]; }
function itemIcon(id) {
  if (_iconCache[id]) return _iconCache[id];
  const it = ITEMS[id]; const ic = it.icon || {};
  const c = makeCanvas(48, 48), ctx = c.getContext('2d');
  ctx.translate(24, 24);
  const col = ic.c;
  switch (ic.t) {
    case 'potion':
      rrect(ctx, -4, -18, 8, 6, 2, '#c9a26a'); P(ctx).moveTo(-5, -12); ctx.lineTo(5, -12); ctx.lineTo(5, -6); ctx.quadraticCurveTo(16, 0, 12, 12); ctx.quadraticCurveTo(0, 20, -12, 12); ctx.quadraticCurveTo(-16, 0, -5, -6); ctx.closePath();
      fillStroke(ctx, grad(ctx, 0, 4, 14, col)); ell(ctx, -5, 2, 3, 5, 'rgba(255,255,255,.7)', null, 0, 0.3); break;
    case 'fruit': circ(ctx, 0, 3, 13, grad(ctx, 0, 3, 13, col)); line(ctx, 0, -10, 2, -16, '#6a4a2a', 2.5); ell(ctx, 6, -14, 6, 3, '#5ab84a', OUT, 1.5, -0.4); break;
    case 'wing': P(ctx).moveTo(-14, 14); ctx.bezierCurveTo(-16, -10, 6, -20, 16, -16); ctx.bezierCurveTo(10, -6, 8, 6, -14, 14); fillStroke(ctx, grad(ctx, 0, 0, 16, col)); line(ctx, -12, 12, 10, -12, shade(col, -0.3), 1.5); break;
    case 'scroll': rrect(ctx, -12, -14, 24, 28, 3, col); line(ctx, -7, -6, 7, -6, '#8a6a4a', 1.5); line(ctx, -7, 0, 7, 0, '#8a6a4a', 1.5); line(ctx, -7, 6, 4, 6, '#8a6a4a', 1.5); circ(ctx, 0, 12, 4, '#d84a3a'); break;
    case 'armor': P(ctx).moveTo(-8, -16); ctx.lineTo(8, -16); ctx.lineTo(18, -10); ctx.lineTo(14, -2); ctx.lineTo(10, -4); ctx.lineTo(10, 16); ctx.lineTo(-10, 16); ctx.lineTo(-10, -4); ctx.lineTo(-14, -2); ctx.lineTo(-18, -10); ctx.closePath(); fillStroke(ctx, grad(ctx, 0, 0, 18, col)); break;
    case 'hat': ctx.save(); ctx.translate(0, 18); drawHat(ctx, ic.hat, 0, 0, 22, false); ctx.restore(); break;
    case 'ring': P(ctx).arc(0, 4, 11, 0, TAU); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#e8c04a'; ctx.lineWidth = 4; ctx.stroke(); circ(ctx, 0, -8, 6, grad(ctx, 0, -8, 6, col)); break;
    case 'essence': rrect(ctx, -13, -18, 26, 36, 4, '#f4ecd8'); rrect(ctx, -9, -14, 18, 18, 3, grad(ctx, 0, -5, 10, col), OUT, 1.5); line(ctx, -8, 9, 8, 9, '#8a6a4a', 1.5); line(ctx, -8, 13, 5, 13, '#8a6a4a', 1.5); break;
    case 'loot': {
      const k = ic.k || 0;
      if (k === 0) { P(ctx).moveTo(0, -16); ctx.quadraticCurveTo(14, 4, 0, 14); ctx.quadraticCurveTo(-14, 4, 0, -16); fillStroke(ctx, grad(ctx, 0, 2, 12, col)); }
      else if (k === 1) { P(ctx).moveTo(-14, 12); ctx.quadraticCurveTo(-12, -14, 14, -14); ctx.quadraticCurveTo(12, 12, -14, 12); fillStroke(ctx, grad(ctx, 0, 0, 14, col)); line(ctx, -12, 10, 10, -10, shade(col, -0.4), 1.5); }
      else if (k === 2) { poly(ctx, [0, -16, 10, -2, 4, 14, -6, 12, -10, -4], grad(ctx, 0, 0, 14, col)); }
      else if (k === 3) { ell(ctx, 0, 2, 14, 10, grad(ctx, 0, 2, 14, col)); ell(ctx, -4, -2, 4, 2, 'rgba(255,255,255,.6)', null); }
      else { rrect(ctx, -12, -12, 24, 24, 6, grad(ctx, 0, 0, 14, col)); }
      break;
    }
    default: {
      // armas
      const ang = ic.t === 'arco' ? 0.6 : 0.75;
      ctx.translate(-2, 12); drawWeapon(ctx, ic.t, col, 0, 0, ang, ic.t === 'adaga' ? 1 : ic.t === 'arco' ? 0.6 : 0.55);
    }
  }
  const url = c.toDataURL();
  _iconCache[id] = url; _iconCanvas[id] = c;
  return url;
}

// ---------------- Ícones de habilidades ----------------
const _skillIconCache = {};
function skillIcon(id) {
  if (_skillIconCache[id]) return _skillIconCache[id];
  const sk = SKILLS[id];
  const c = makeCanvas(48, 48), ctx = c.getContext('2d');
  const col = sk.elem ? ELEM[sk.elem].c : sk.type === 'passive' ? '#9ad08a' : sk.type === 'buff' ? '#ffb43b' : '#d8d8e8';
  const g = ctx.createLinearGradient(0, 0, 48, 48); g.addColorStop(0, shade(col, 0.3)); g.addColorStop(1, shade(col, -0.45));
  rrect(ctx, 2, 2, 44, 44, 8, g, OUT, 2);
  ctx.translate(24, 24); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const L = (a, b, c2, d) => { P(ctx).moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); };
  switch (sk.icon) {
    case 'heal': ctx.fillRect(-4, -12, 8, 24); ctx.fillRect(-12, -4, 24, 8); break;
    case 'slash': L(-12, 12, 12, -12); L(-6, 14, 14, -6); break;
    case 'eye': P(ctx).ellipse(0, 0, 13, 8, 0, 0, TAU); ctx.stroke(); P(ctx).arc(0, 0, 4, 0, TAU); ctx.fill(); break;
    case 'quake': L(-14, 8, -6, 0); L(-6, 0, 0, 8); L(0, 8, 6, -2); L(6, -2, 14, 8); L(-14, 13, 14, 13); break;
    case 'shield': P(ctx).moveTo(0, -13); ctx.lineTo(12, -8); ctx.quadraticCurveTo(12, 8, 0, 14); ctx.quadraticCurveTo(-12, 8, -12, -8); ctx.closePath(); ctx.stroke(); break;
    case 'fury': for (let i = 0; i < 3; i++) { P(ctx).moveTo(-8 + i * 8, 12); ctx.quadraticCurveTo(-14 + i * 8, 0, -6 + i * 8, -12); ctx.stroke(); } break;
    case 'dash': L(-12, 0, 12, 0); L(4, -8, 12, 0); L(4, 8, 12, 0); L(-12, -8, -4, -8); L(-12, 8, -4, 8); break;
    case 'fire': P(ctx).moveTo(0, -14); ctx.quadraticCurveTo(14, 2, 0, 14); ctx.quadraticCurveTo(-14, 2, 0, -14); ctx.fill(); break;
    case 'ice': P(ctx).moveTo(0, -14); ctx.lineTo(6, 0); ctx.lineTo(0, 14); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); break;
    case 'bolt': P(ctx).moveTo(4, -14); ctx.lineTo(-6, 2); ctx.lineTo(2, 2); ctx.lineTo(-4, 14); ctx.lineTo(8, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill(); break;
    case 'meteor': P(ctx).arc(4, 4, 7, 0, TAU); ctx.fill(); L(-12, -12, 0, 0); L(-6, -14, 4, -4); L(-14, -6, -4, 4); break;
    case 'arrow': L(-12, 12, 12, -12); L(12, -12, 4, -12); L(12, -12, 12, -4); L(-6, 12, 12, -6); break;
    case 'rain': for (let i = -2; i <= 2; i++) L(i * 6 - 3, -12, i * 6 + 3, 12); break;
    case 'pierce': L(-14, 0, 14, 0); L(6, -6, 14, 0); L(6, 6, 14, 0); P(ctx).arc(-4, 0, 5, 0, TAU); ctx.stroke(); break;
    case 'wind': for (let i = 0; i < 3; i++) { P(ctx).moveTo(-12, -8 + i * 8); ctx.quadraticCurveTo(6, -14 + i * 8, 12, -6 + i * 8); ctx.stroke(); } break;
    case 'bless': for (let i = 0; i < 8; i++) { const a = i * TAU / 8; L(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * 13, Math.sin(a) * 13); } break;
    case 'holy': P(ctx).arc(0, 0, 7, 0, TAU); ctx.fill(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78; L(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * 15, Math.sin(a) * 15); } break;
    default: P(ctx).arc(0, 0, 8, 0, TAU); ctx.fill();
  }
  const url = c.toDataURL();
  _skillIconCache[id] = url;
  return url;
}
