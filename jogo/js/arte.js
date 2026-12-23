// Arte em estilo de xilogravura de cordel: massas de tinta escura com cortes claros.
// Cada sala é desenhada uma vez em telas auxiliares (camadas de fundo + terreno) e depois só copiada.
const T = 32, VW = 768, VH = 432;
const FONTE = '"Londrina Solid", "Arial Narrow", Impact, sans-serif';
const TEMAS = {
  vila: { ceu: ['#b5d6bf', '#5b9a90', '#1f5253'], cam: ['#74aaa0', '#417c78', '#27595a'], tinta: '#0e2326', corte: '#ecdfbc', pedra: '#5d8580', sombra: '14,35,38' },
  barro: { ceu: ['#f3bd70', '#cf7040', '#74301f'], cam: ['#d58550', '#a65233', '#74321f'], tinta: '#260f0c', corte: '#f8d49a', pedra: '#a9562f', sombra: '38,15,12' },
  igreja: { ceu: ['#ec8573', '#b53343', '#4f122b'], cam: ['#c04a4c', '#8f253b', '#62162f'], tinta: '#1d0913', corte: '#f8debe', pedra: '#8a3143', sombra: '29,9,19' },
};
const CREME = '#f6ecd2', TINTA = '#10191b', RUBRO = '#dd3f2b';

const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const lim = (v, a, b) => v < a ? a : v > b ? b : v;

function forma(c, cor, pts, traco, larg = 2) {
  c.beginPath(); pts(c); if (cor) { c.fillStyle = cor; c.fill(); }
  if (traco) { c.strokeStyle = traco; c.lineWidth = larg; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
const bola = (c, x, y, rx, ry, cor, traco, l) => forma(c, cor, p => p.ellipse(x, y, rx, ry ?? rx, 0, 0, 7), traco, l);
const risco = (c, x0, y0, x1, y1, cor, l) => forma(c, null, p => { p.moveTo(x0, y0); p.lineTo(x1, y1); }, cor, l);

// Corte de goiva: um risco que afina nas pontas.
function goiva(c, x, y, comp, ang, esp) {
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-comp / 2, 0); c.quadraticCurveTo(0, -esp, comp / 2, 0); c.quadraticCurveTo(0, esp, -comp / 2, 0); c.fill(); c.restore();
}

/* ---------- Fundos ---------- */
function casa(c, x, b, w, h, cor, esc, luz, r) {
  forma(c, cor, p => p.rect(x, b - h, w, h));
  forma(c, esc, p => { p.moveTo(x - 11, b - h + 5); p.quadraticCurveTo(x + 4, b - h - 2, x + w * .2, b - h - 26); p.lineTo(x + w * .8, b - h - 26); p.quadraticCurveTo(x + w - 4, b - h - 2, x + w + 11, b - h + 5); });
  c.fillStyle = cor; for (let i = 1; i < w / 11; i++) goiva(c, x + i * 11, b - h - 10, 17, 1.57, 1);
  const n = Math.max(1, w / 36 | 0), passo = w / n;
  for (let a = 0; a < (h > 100 ? 2 : 1); a++) for (let i = 0; i < n; i++) {
    const jx = x + passo * (i + .5), jy = b - h + 22 + a * 52, porta = !a && h <= 100 && i === (n >> 1) || a && i === (n >> 1), al = porta ? b - jy : 27;
    forma(c, r() < .3 ? luz : esc, p => { p.moveTo(jx - 8, jy + al); p.lineTo(jx - 8, jy + 5); p.quadraticCurveTo(jx, jy - 5, jx + 8, jy + 5); p.lineTo(jx + 8, jy + al); });
    risco(c, jx, jy, jx, jy + al, cor, 1.5); if (!porta) risco(c, jx - 11, jy + al + 2, jx + 11, jy + al + 2, esc, 3);
  }
}
function matriz(c, x, b, k, cor, esc) {
  c.save(); c.translate(x, b); c.scale(k, k);
  forma(c, cor, p => p.rect(-62, -150, 124, 150));
  forma(c, cor, p => { p.moveTo(-40, -148); p.bezierCurveTo(-34, -186, -14, -168, 0, -204); p.bezierCurveTo(14, -168, 34, -186, 40, -148); });
  for (const l of [-1, 1]) {
    forma(c, cor, p => p.rect(l * 72 - 23, -196, 46, 196));
    forma(c, cor, p => { p.moveTo(l * 72 - 27, -194); p.bezierCurveTo(l * 72 - 27, -236, l * 72 - 6, -226, l * 72, -258); p.bezierCurveTo(l * 72 + 6, -226, l * 72 + 27, -236, l * 72 + 27, -194); });
    forma(c, esc, p => { p.moveTo(l * 72 - 10, -146); p.lineTo(l * 72 - 10, -172); p.arc(l * 72, -172, 10, Math.PI, 0); p.lineTo(l * 72 + 10, -146); });
    risco(c, l * 72 - 26, -136, l * 72 + 26, -136, esc, 3);
  }
  risco(c, 0, -204, 0, -226, cor, 4); risco(c, -8, -218, 8, -218, cor, 4);
  bola(c, 0, -140, 13, 13, esc); forma(c, esc, p => { p.moveTo(-18, 0); p.lineTo(-18, -48); p.arc(0, -48, 18, Math.PI, 0); p.lineTo(18, 0); });
  for (const l of [-1, 1]) forma(c, esc, p => { p.moveTo(l * 38 - 8, -74); p.lineTo(l * 38 - 8, -100); p.arc(l * 38, -100, 8, Math.PI, 0); p.lineTo(l * 38 + 8, -74); });
  c.restore();
}
function raiz(c, x, y, comp, cor, r, esp) {
  c.strokeStyle = cor; c.lineCap = 'round';
  let px = x, py = y; const n = 7;
  for (let i = 0; i < n; i++) { const nx = px + (r() - .5) * 26, ny = py + comp / n; c.lineWidth = esp * (1 - i / n) + 1; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + (r() - .5) * 18, (py + ny) / 2, nx, ny); c.stroke(); if (r() < .4 && i < 5) { c.lineWidth = 1.4; c.beginPath(); c.moveTo(nx, ny); c.quadraticCurveTo(nx + 9, ny + 12, nx + (r() - .5) * 44, ny + 30); c.stroke(); } px = nx; py = ny; }
}
function pote(c, x, b, k, cor, esc, traco) {
  forma(c, cor, p => { p.moveTo(x - 8 * k, b); p.bezierCurveTo(x - 25 * k, b - 14 * k, x - 19 * k, b - 34 * k, x - 8 * k, b - 38 * k); p.lineTo(x - 11 * k, b - 45 * k); p.lineTo(x + 11 * k, b - 45 * k); p.lineTo(x + 8 * k, b - 38 * k); p.bezierCurveTo(x + 19 * k, b - 34 * k, x + 25 * k, b - 14 * k, x + 8 * k, b); }, traco, 2.2);
  forma(c, null, p => { for (let i = -2; i < 3; i++) { p.moveTo(x + i * 6 * k, b - 24 * k); p.lineTo(x + (i * 6 + 3) * k, b - 20 * k); } }, esc, 1.6 * k);
}
function coluna(c, x, topo, b, l, cor, esc) { // coluna torsa, barroca
  forma(c, cor, p => p.rect(x - l / 2, topo, l, b - topo));
  c.fillStyle = esc; for (let y = topo + 26; y < b - 24; y += 21) goiva(c, x, y, l * 1.25, -.55, 3.2);
  forma(c, cor, p => { p.rect(x - l * .85, b - 20, l * 1.7, 20); p.rect(x - l * .7, topo, l * 1.4, 14); });
}

function camada(tema, k, w, h, r) {
  const c0 = tela(w, h), c = c0.getContext('2d'), tm = TEMAS[tema], cor = tm.cam[k], esc = k < 2 ? tm.cam[k + 1] : tm.tinta, luz = tm.corte;
  const linhas = Math.max(1, Math.round((h - VH) / 230) + 1);
  if (tema === 'vila') {
    for (let l = 0; l < linhas; l++) {
      const b = h - 26 + k * 16 - (linhas - 1 - l) * 230, ondul = x => b + Math.sin(x / 130 + l * 2 + k) * 9;
      if (k === 0) { forma(c, cor, p => { p.moveTo(0, h); p.lineTo(0, b - 60); for (let x = 0; x <= w; x += 40) p.lineTo(x, b - 74 - Math.sin(x / 170 + l) * 30 - r() * 6); p.lineTo(w, h); }); if (l === linhas - 1) matriz(c, w * .64, b - 40, 1.05, cor, tm.cam[1]); }
      for (let x = -30 + r() * 60; x < w;) {
        const lw = [70, 92, 116][r() * 3 | 0] * (1 + k * .22), lh = (62 + (r() < .45 ? 56 : r() * 16)) * (1 + k * .16);
        if (r() < (k === 2 ? .45 : .82)) casa(c, x, ondul(x) + 6, lw, lh, cor, esc, luz, r);
        else if (k > 0) { risco(c, x + 30, ondul(x), x + 30, ondul(x) - 96, cor, 5); forma(c, cor, p => p.rect(x + 22, ondul(x) - 116, 16, 20)); bola(c, x + 30, ondul(x) - 106, 5, 6, luz); }
        x += lw + 16 + r() * 34;
      }
      forma(c, cor, p => { p.moveTo(0, b + 60); for (let x = 0; x <= w; x += 30) p.lineTo(x, ondul(x)); p.lineTo(w, b + 60); });
    }
    forma(c, cor, p => p.rect(0, h - 26 + k * 16, w, 60));
  } else if (tema === 'barro') {
    forma(c, cor, p => { p.moveTo(0, 0); for (let x = 0; x <= w; x += 36) p.quadraticCurveTo(x - 18, 34 + k * 12 + r() * 62, x, 26 + k * 10 + r() * 24); p.lineTo(w, 0); });
    forma(c, cor, p => { p.moveTo(0, h); for (let x = 0; x <= w; x += 44) p.quadraticCurveTo(x - 22, h - 62 - r() * 46, x, h - 34 - r() * 30); p.lineTo(w, h); });
    for (let x = 40 + r() * 80; x < w; x += 150 + r() * 160) {
      const l = 20 + r() * 26 + k * 8;
      if (r() < .6) forma(c, cor, p => { p.moveTo(x - l * 2, 0); p.bezierCurveTo(x - l * .6, h * .3, x - l * .5, h * .6, x - l * 1.9, h); p.lineTo(x + l * 1.9, h); p.bezierCurveTo(x + l * .5, h * .6, x + l * .7, h * .3, x + l * 2, 0); });
      else { risco(c, x - 34, 0, x - 34, h, cor, 11); risco(c, x + 34, 0, x + 34, h, cor, 11); for (let y = 70; y < h; y += 200) { risco(c, x - 50, y, x + 50, y, cor, 12); risco(c, x - 34, y + 34, x, y, cor, 6); } }
      c.fillStyle = esc; c.globalAlpha = .5; for (let y = 40; y < h; y += 26) goiva(c, x + (r() - .5) * l, y, 26, 1.4 + r() * .3, 1.6); c.globalAlpha = 1;
      if (k) pote(c, x + 74, h - 44, .9 + r() * .8, cor, esc);
      raiz(c, x + 60, 20, 90 + r() * 170, k ? esc : cor, r, 6);
    }
  } else {
    const vao = 176 - k * 8, l = 22 + k * 7;
    if (k < 2) for (let x = vao / 2 - 20; x < w + vao; x += vao) {
      forma(c, cor, p => { p.rect(x - vao / 2, 0, vao, h); p.moveTo(x - vao / 2 + l, h); p.lineTo(x - vao / 2 + l, h - 190); p.arc(x, h - 190, vao / 2 - l, Math.PI, 0); p.lineTo(x + vao / 2 - l, h); });
      c.globalCompositeOperation = 'destination-out';
      forma(c, '#000', p => { p.moveTo(x - vao / 2 + l, h); p.lineTo(x - vao / 2 + l, h - 190 - k * 30); p.arc(x, h - 190 - k * 30, vao / 2 - l, Math.PI, 0); p.lineTo(x + vao / 2 - l, h); });
      if (h > 330) bola(c, x, h - 342, 19, 26, '#000');
      c.globalCompositeOperation = 'source-over';
      forma(c, null, p => p.arc(x, h - 190 - k * 30, vao / 2 - l + 6, Math.PI, 0), esc, 2.5);
      if (h > 330) { bola(c, x, h - 342, 25, 32, null, esc, 2.5); risco(c, x, h - 368, x, h - 316, cor, 3); risco(c, x - 19, h - 342, x + 19, h - 342, cor, 3); }
      coluna(c, x - vao / 2, 60, h, l, cor, esc);
    }
    else for (let x = 110; x < w; x += 330 + r() * 120) {
      coluna(c, x, 0, h, 40, cor, esc);
      const lx = x + 150, ly = 100 + r() * 60; risco(c, lx, 0, lx, ly, cor, 3); forma(c, cor, p => { p.moveTo(lx - 12, ly); p.lineTo(lx + 12, ly); p.lineTo(lx + 7, ly + 30); p.lineTo(lx - 7, ly + 30); }); bola(c, lx, ly + 14, 5, 8, luz);
    }
    if (k === 0) forma(c, cor, p => p.rect(0, h - 30, w, 30));
  }
  return c0;
}

/* ---------- Terreno ---------- */
function terreno(s, E, r) {
  const c0 = tela(s.w * T * E, s.h * T * E), c = c0.getContext('2d'), tm = TEMAS[s.tema], cheio = (x, y) => s.g0[lim(y, 0, s.h - 1)][lim(x, 0, s.w - 1)] === '#';
  c.scale(E, E);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const X = x * T, Y = y * T, v = s.g0[y][x];
    if (v === '#') {
      c.fillStyle = tm.tinta; c.fillRect(X - .5, Y - .5, T + 1, T + 1);
      const e = !cheio(x - 1, y), d = !cheio(x + 1, y), b = !cheio(x, y + 1), a = !cheio(x, y - 1);
      c.beginPath();
      for (let i = 0; i < 3; i++) { const o = i * 11 + 5 + r() * 4; if (e) c.ellipse(X, Y + o, 2 + r() * 4, 7, 0, 0, 7); if (d) c.ellipse(X + T, Y + o, 2 + r() * 4, 7, 0, 0, 7); c.closePath(); if (b) { const q = s.tema === 'igreja' ? 3 : 4 + r() * 9; c.moveTo(X + o - 7, Y + T - 1); c.quadraticCurveTo(X + o, Y + T + q * 2, X + o + 7, Y + T - 1); } }
      c.fill();
      // Cortes: mais densos perto da borda, somem no miolo.
      const borda = e || d || b || a, perto = borda || !cheio(x, y - 2) || !cheio(x - 2, y) || !cheio(x + 2, y) || !cheio(x, y + 2);
      c.fillStyle = tm.pedra; c.globalAlpha = borda ? .75 : perto ? .4 : .13;
      const ang = e || d ? 1.5 : .06;
      for (let i = 0; i < (borda ? 4 : 2); i++) goiva(c, X + 5 + r() * 22, Y + 9 + r() * 19, 9 + r() * 13, ang + (r() - .5) * .35, 1.1 + r() * .7);
      c.globalAlpha = 1;
      if (e) risco(c, X + 1, Y + 3, X + 1, Y + T - 5, tm.pedra, 1.5);
      if (d) risco(c, X + T - 1, Y + 3, X + T - 1, Y + T - 5, tm.pedra, 1.5);
      if (a) topo(c, X, Y, tm, s.tema, r, x);
    } else if (v === '^') {
      c.fillStyle = tm.tinta; c.fillRect(X, Y + T - 7, T, 8);
      for (let i = 0; i < 3; i++) { const px = X + 5 + i * 11, al = 18 + r() * 9; forma(c, tm.corte, p => { p.moveTo(px - 6, Y + T - 4); p.lineTo(px + (r() - .5) * 6, Y + T - al); p.lineTo(px + 6, Y + T - 4); }, tm.tinta, 2); forma(c, RUBRO, p => { p.moveTo(px - 2.5, Y + T - al + 8); p.lineTo(px, Y + T - al + 1); p.lineTo(px + 2.5, Y + T - al + 8); }); }
    } else if (v === '=') {
      forma(c, tm.tinta, p => p.roundRect(X - 1, Y, T + 2, 9, 2)); c.fillStyle = tm.corte; c.fillRect(X, Y + .5, T, 2.5);
      c.globalAlpha = .5; goiva(c, X + 10 + r() * 12, Y + 6, 15, 0, 1); c.globalAlpha = 1;
      if (x % 2) risco(c, X + 8, Y + 9, X + 2, Y + 21, tm.tinta, 4);
    }
  }
  return c0;
}
function topo(c, X, Y, tm, tema, r, x) {
  if (tema === 'vila') { // pé de moleque
    for (let i = 0, px = X; i < 3; i++) { const l = 9 + r() * 3; forma(c, tm.pedra, p => p.roundRect(px + .8, Y - 3 + r() * 1.5, l - .6, 9, 4), tm.tinta, 1.6); c.fillStyle = tm.corte; goiva(c, px + l / 2, Y - .8, l - 3, 0, 1.3); px += T / 3; }
    if (r() < .12) for (let i = 0; i < 4; i++) risco(c, X + 10 + i * 4, Y - 2, X + 5 + i * 7, Y - 12 - r() * 9, tm.tinta, 2);
  } else if (tema === 'barro') {
    forma(c, tm.pedra, p => { p.moveTo(X - 1, Y - 3); p.lineTo(X + T + 1, Y - 3); p.lineTo(X + T + 1, Y + 5); for (let i = 3; i >= 0; i--) p.quadraticCurveTo(X + i * 8 + 4, Y + 8 + r() * 13, X + i * 8, Y + 4); });
    c.fillStyle = tm.corte; c.fillRect(X - .5, Y - 3.5, T + 1, 2.4);
    if (r() < .16) raiz(c, X + 16, Y + 6, 26, tm.pedra, r, 3);
  } else {
    c.fillStyle = tm.pedra; c.fillRect(X - .5, Y - 3, T + 1, 9); c.fillStyle = tm.corte; c.fillRect(X - .5, Y - 3.5, T + 1, 2.6); c.fillStyle = tm.tinta; c.fillRect(X - .5, Y + 6, T + 1, 2);
    forma(c, x % 2 ? tm.corte : RUBRO, p => { p.moveTo(X + 16, Y + 10); p.lineTo(X + 25, Y + 18); p.lineTo(X + 16, Y + 26); p.lineTo(X + 7, Y + 18); }); bola(c, X + 16, Y + 18, 3, 3, tm.tinta);
  }
}

const cacheArte = {};
function arteDaSala(id, s, E) {
  const ch = id + '@' + E; if (cacheArte[ch]) return cacheArte[ch];
  for (const k in cacheArte) if (Object.keys(cacheArte).length > 3) delete cacheArte[k];
  const r = sorteio(id.length * 977 + id.charCodeAt(0) * 31), W = s.w * T, H = s.h * T, tm = TEMAS[s.tema];
  const camadas = [.14, .32, .56].map((p, k) => ({ p, cv: camada(s.tema, k, VW + (W - VW) * p + 20, VH + (H - VH) * p + 10, r) }));
  const ceu = tela(8, VH), g = ceu.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, VH); tm.ceu.forEach((x, i) => gr.addColorStop(i / 2, x)); g.fillStyle = gr; g.fillRect(0, 0, 8, VH);
  // Primeiro plano: vultos quase pretos, em baixa resolução para parecerem desfocados.
  const pf = 1.3, fr = tela((VW + (W - VW) * pf) / 5, VH / 5), f = fr.getContext('2d'); f.scale(.2, .2);
  for (let x = 120; x < fr.width * 5; x += 420 + r() * 380) {
    if (s.tema === 'vila') { for (let i = 0; i < 9; i++) risco(f, x + i * 13, VH + 6, x + i * 13 + (i - 4) * 5 + r() * 14, VH - 24 - r() * 38, tm.tinta, 9); }
    else if (s.tema === 'barro') { raiz(f, x, -10, 74 + r() * 30, tm.tinta, r, 16); raiz(f, x + 40, -10, 56, tm.tinta, r, 12); }
    else { risco(f, x, -5, x, 74, tm.tinta, 6); forma(f, tm.tinta, p => { p.moveTo(x - 30, 118); p.quadraticCurveTo(x - 18, 108, x - 16, 84); p.quadraticCurveTo(x, 58, x + 16, 84); p.quadraticCurveTo(x + 18, 108, x + 30, 118); }); }
  }
  return cacheArte[ch] = { ceu, camadas, terreno: terreno(s, E, r), frente: fr, pf };
}

let _luz = {};
function vinheta(rgb) { // escuridão com um claro no meio, centrada no jogador
  if (_luz[rgb]) return _luz[rgb];
  const c0 = tela(VW / 2, VW / 2), c = c0.getContext('2d'), m = VW / 4, g = c.createRadialGradient(m, m, 20, m, m, m);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.35, `rgba(${rgb},.12)`); g.addColorStop(1, `rgba(${rgb},.72)`); c.fillStyle = g; c.fillRect(0, 0, VW, VW);
  return _luz[rgb] = c0;
}
let _halo;
function halo(c, x, y, r, a = 1) {
  if (!_halo) { _halo = tela(128, 128); const g = _halo.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,240,200,.55)'); q.addColorStop(.4, 'rgba(255,232,180,.2)'); q.addColorStop(1, 'rgba(255,232,180,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
  c.globalAlpha = a; c.drawImage(_halo, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
}

/* ---------- Personagens (origem: centro da base, virados para a direita) ---------- */
const perfilSino = (p, l, h, b = 0) => { p.moveTo(-l, b); p.bezierCurveTo(-l * .62, b - h * .16, -l * .72, b - h * .55, -l * .55, b - h * .8); p.quadraticCurveTo(-l * .4, b - h, 0, b - h); p.quadraticCurveTo(l * .4, b - h, l * .55, b - h * .8); p.bezierCurveTo(l * .72, b - h * .55, l * .62, b - h * .16, l, b); p.quadraticCurveTo(0, b + h * .13, -l, b); };

function desSininho(c, j, t) {
  const chao = j.noChao, anda = Math.abs(j.vx) > 20 && chao, f = t * 17;
  c.save(); c.translate(j.x + j.w / 2, j.y + j.h);
  if (j.tInv > 0 && (t * 14 | 0) % 2) c.globalAlpha = .4;
  c.scale(j.face, 1);
  let sx = 1, sy = 1, rot = 0;
  if (j.tRepique > 0) { sx = 1.3; sy = .78; rot = .5; } else if (!chao) { sy = 1 + lim(Math.abs(j.vy) / 4200, 0, .13); sx = 2 - sy; rot = lim(j.vy / 3800, -.13, .13); } else if (j.tPouso > 0) { sy = 1 - j.tPouso * 1.7; sx = 1 + j.tPouso * 1.5; } else if (anda) rot = Math.sin(f) * .09 + .06; else sy = 1 + Math.sin(t * 2.6) * .018;
  if (j.curando) { const k = Math.sin(t * 60) * 1.1; c.translate(k, 0); sy = .92; sx = 1.05; }
  if (j.sentado) c.translate(0, -2);
  // pés
  for (const l of [0, Math.PI]) { const px = anda ? Math.sin(f + l) * 6 : (l ? 4 : -4), py = anda ? Math.max(0, Math.cos(f + l)) * -4 : chao ? 0 : 2 - (l ? 3 : 0); risco(c, l ? 3 : -3, -9, px, py - 1.5, TINTA, 4); bola(c, px + 1.5, py - 1.5, 3.6, 2, TINTA); }
  c.scale(sx, sy); c.rotate(rot);
  forma(c, null, p => p.arc(0, -31, 3.6, 0, 7), TINTA, 5); forma(c, null, p => p.arc(0, -31, 3.6, 0, 7), '#d9b76a', 2);
  forma(c, CREME, p => perfilSino(p, 12.5, 23, -6), TINTA, 2.4);
  c.save(); c.beginPath(); perfilSino(c, 12.5, 23, -6); c.clip();
  c.fillStyle = '#d3b98a'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-14, -32); c.lineTo(-3, -32); c.quadraticCurveTo(-7, -16, -5, 0); c.fill();
  forma(c, null, p => { p.moveTo(-14, -10.5); p.quadraticCurveTo(0, -7.6, 14, -10.5); }, RUBRO, 2.6); c.restore();
  bola(c, 4, -18, 3.4, 5, TINTA); bola(c, 4.9, -18.4 + (t % 4 < .1 ? 9 : 0), 1.5, t % 4 < .1 ? .1 : 2, '#ffe9a8');
  c.restore();
}

function desFita(c, pts, cor) {
  c.lineCap = c.lineJoin = 'round';
  for (const [k, l] of [[TINTA, 6], [cor, 3.4]]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.stroke(); }
}

function desGolpe(c, j) { // meia-lua do badalo
  if (j.tGolpe <= 0) return;
  const p = 1 - j.tGolpe / .24, r = j.alcance + 6, base = j.dirGolpe === 'cima' ? -Math.PI / 2 : j.dirGolpe === 'baixo' ? Math.PI / 2 : 0, s = j.golpePar ? 1 : -1;
  c.save(); c.translate(j.x + j.w / 2, j.y + j.h / 2 - 2); if (j.dirGolpe === 'lado') c.scale(j.face, 1); c.rotate(base); c.scale(1, s);
  const a0 = -1.25, a1 = -1.25 + 2.5 * Math.min(1, p * 2.4), a = p < .4 ? 1 : 1 - (p - .4) / .6;
  c.globalAlpha = Math.max(0, a);
  forma(c, CREME, q => { q.arc(0, 0, r, a0, a1); q.arc(-9, 0, r * .74 + p * 9, a1, a0, true); }, TINTA, 2);
  c.globalAlpha = 1; const bx = Math.cos(a1) * r * .9, by = Math.sin(a1) * r * .9; risco(c, 4, 0, bx, by, TINTA, 2.5); bola(c, bx, by, 6.5, 6.5, '#d9b76a', TINTA, 2.4);
  c.restore();
}

const pisca = (e, cor) => e.tDor > 0 ? '#fff8e6' : cor;
const DESENHO = {
  lodo(c, e, t) {
    const o = Math.sin(t * 7 + e.x * .1) * 2, cor = pisca(e, '#3f5a3c');
    forma(c, cor, p => { p.moveTo(-17 - o, 0); p.bezierCurveTo(-18, -13, -10, -21 - o, 0, -20 - o); p.bezierCurveTo(12, -21 - o, 18, -10, 17 + o, 0); }, TINTA, 2.4);
    for (const x of [-9, -3, 3]) risco(c, x, -17 - o, x - 4 + o, -28 - o, TINTA, 2.5);
    c.fillStyle = CREME; goiva(c, -7, -8, 10, -.8, 1.4); goiva(c, -1, -5, 8, -.6, 1.2);
    bola(c, 9, -10 - o / 2, 4, 4.6, CREME, TINTA, 2); bola(c, 10.4, -10 - o / 2, 1.6, 2.2, TINTA);
  },
  candeia(c, e, t) { // peixe-lanterna com corpo de lampião
    const o = Math.sin(t * 9 + e.x * .02); halo(c, 0, -14, 58, e.estado === 'persegue' ? .95 : .6);
    forma(c, pisca(e, '#a83c30'), p => { p.moveTo(-11, -14); p.quadraticCurveTo(-24, -26 + o * 5, -27, -23 + o * 6); p.quadraticCurveTo(-21, -14, -27, -5 + o * 6); p.quadraticCurveTo(-22, -4, -11, -14); }, TINTA, 2.2);
    forma(c, pisca(e, e.estado === 'alerta' || e.estado === 'persegue' ? '#ffd67a' : '#f0dfae'), p => p.ellipse(0, -14, 14, 12, 0, 0, 7), TINTA, 2.4);
    for (const x of [-5, 1]) forma(c, null, p => p.ellipse(x, -14, 2, 11.5, 0, 0, 7), TINTA, 1.5);
    forma(c, pisca(e, '#a83c30'), p => { p.moveTo(-8, -25); p.quadraticCurveTo(-2, -35 + o * 2, 6, -25); }, TINTA, 2.2);
    bola(c, 8, -16, 2.6, 3.2, TINTA); forma(c, null, p => { p.moveTo(6, -8); p.lineTo(13, -9); }, TINTA, 2);
  },
  carranca(c, e, t) { // figura de proa do São Francisco
    const av = e.estado === 'aviso', inv = e.estado === 'investida', tr = av ? Math.sin(t * 70) * 1.6 : 0, boca = av || inv ? 9 : 4;
    c.translate(tr, 0); c.rotate(inv ? .2 : e.estado === 'tonto' ? -.18 + Math.sin(t * 9) * .06 : av ? -.12 : 0);
    const mad = pisca(e, '#8c4a26');
    forma(c, pisca(e, '#2b1713'), p => { p.moveTo(-8, 0); p.bezierCurveTo(-34, -6, -32, -52, -4, -55); p.quadraticCurveTo(4, -56, 6, -48); p.lineTo(4, 0); }, TINTA, 2.4);
    c.fillStyle = CREME; for (let i = 0; i < 5; i++) goiva(c, -17 + i * 1.5, -44 + i * 9, 17, .5 - i * .12, 1.4);
    forma(c, mad, p => { p.moveTo(-9, 0); p.lineTo(-9, -46); p.quadraticCurveTo(4, -56, 18, -44); p.lineTo(20, -30); p.quadraticCurveTo(31, -26, 27, -19); p.lineTo(22, -17); p.lineTo(24, -4); p.quadraticCurveTo(12, 3, -9, 0); }, TINTA, 2.6);
    forma(c, pisca(e, RUBRO), p => { p.moveTo(3, -17); p.lineTo(25, -18); p.lineTo(24, -18 + boca + 3); p.lineTo(4, -14 + boca); }, TINTA, 2);
    c.fillStyle = CREME; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(6 + i * 5, -17); c.lineTo(8.5 + i * 5, -11); c.lineTo(11 + i * 5, -17.5); c.fill(); }
    bola(c, 10, -34, 6.5, 7, CREME, TINTA, 2.2); bola(c, 12, -33, 2.6, 3, e.estado === 'tonto' ? '#9a8a6a' : TINTA);
    risco(c, 1, -44, 19, -39, TINTA, 4.5); risco(c, -9, -8, 22, -6, CREME, 1.6);
  },
  eco(c, e, t) { // o que sobra do sininho depois de uma queda
    c.globalAlpha = .72 + Math.sin(t * 5) * .14; halo(c, 0, -16, 60, .8); c.globalAlpha = .82; c.translate(0, Math.sin(t * 3) * 3);
    forma(c, pisca(e, '#2f6f74'), p => perfilSino(p, 14, 25, -5), CREME, 2); bola(c, 4, -17, 3, 5, CREME); c.globalAlpha = 1;
  },
  sineiro(c, e, t) {
    const est = e.estado, resp = Math.sin(t * 2.2) * 2, manto = pisca(e, '#3a1020'), agach = est === 'preparaSalto' ? 16 : est === 'tonto' || est === 'dorme' || est === 'cai' ? 24 : 0, ira = e.fase === 2;
    c.save(); c.translate(0, agach * .5); c.scale(1 + agach / 160, 1 - agach / 130);
    if (est === 'varre' || est === 'recolhe') c.rotate(.1);
    // braço de trás e corda
    forma(c, manto, p => { p.moveTo(-18, -92); p.quadraticCurveTo(-54, -76, -48, -44); p.lineTo(-36, -42); p.quadraticCurveTo(-34, -66, -8, -72); }, TINTA, 3);
    bola(c, -42, -42, 8, 8, '#caa27a', TINTA, 2.5);
    // manto
    forma(c, manto, p => { p.moveTo(-42, 0); p.bezierCurveTo(-40, -44, -40, -96, -12, -112 + resp); p.lineTo(16, -112 + resp); p.bezierCurveTo(40, -96, 38, -44, 44, 0); for (let i = 5; i >= 0; i--) p.quadraticCurveTo(-42 + i * 14.4 + 7, i % 2 ? -9 : 3, -42 + i * 14.4, 0); }, TINTA, 3.4);
    c.fillStyle = '#b5434a'; for (let i = 0; i < 9; i++) goiva(c, -30 + i * 3, -88 + i * 8, 26, 1.25, 1.8); for (let i = 0; i < 6; i++) goiva(c, 20 + i * 1.5, -76 + i * 11, 20, 1.8, 1.5);
    c.fillStyle = CREME; for (let i = 0; i < 6; i++) { c.beginPath(); const x = -34 + i * 13.5; c.moveTo(x, -17); c.lineTo(x + 5, -23); c.lineTo(x + 10, -17); c.lineTo(x + 5, -11); c.fill(); }
    risco(c, -39, -27, 40, -27, CREME, 2); risco(c, -41, -7, 43, -7, CREME, 2);
    // cabeça: um sino rachado
    c.save(); c.translate(6, -100 + resp); c.rotate(est === 'tonto' ? .3 : est === 'dorme' ? .22 : Math.sin(t * 1.7) * .04);
    forma(c, null, p => p.arc(0, -58, 7, 0, 7), TINTA, 7); forma(c, null, p => p.arc(0, -58, 7, 0, 7), '#b98f4a', 3);
    forma(c, pisca(e, '#c79b50'), p => perfilSino(p, 34, 54), TINTA, 3.4);
    c.save(); c.beginPath(); perfilSino(c, 34, 54); c.clip(); c.fillStyle = '#8e6430'; c.beginPath(); c.moveTo(-40, 10); c.lineTo(-40, -60); c.lineTo(-9, -60); c.quadraticCurveTo(-17, -24, -12, 10); c.fill();
    forma(c, null, p => { p.moveTo(-36, -10); p.quadraticCurveTo(0, -3, 36, -10); p.moveTo(-30, -40); p.quadraticCurveTo(0, -35, 30, -40); }, TINTA, 2); c.restore();
    forma(c, null, p => { p.moveTo(-6, 5); p.lineTo(-2, -8); p.lineTo(-9, -18); p.lineTo(-3, -29); }, TINTA, 3);
    const olho = est === 'dorme' ? '#5b3b22' : ira ? '#ff5a3a' : '#ffe9a8';
    for (const x of [6, 20]) { bola(c, x, -23, 5, est === 'dorme' || est === 'tonto' ? 1.6 : 8, TINTA); bola(c, x + 1, -23, 2.4, est === 'dorme' ? .8 : est === 'tonto' ? 1 : 4, olho); }
    c.restore();
    c.restore();
    // braço da frente com o sino na corda
    let ax = 30, ay = -58, bx = 46, by = -20;
    if (est === 'preparaVarre') { const k = Math.min(1, e.tEst / .3); ax = -20 * k + 30 * (1 - k); ay = -104; bx = -76 * k + 46 * (1 - k); by = -92 + Math.sin(t * 30) * 3; }
    else if (est === 'varre') { const k = lim(e.tEst / .3, 0, 1), an = 2.5 - 2.5 * k; ax = 44; ay = -48; bx = 40 + Math.cos(an) * 132; by = -14 - Math.sin(an) * 70; }
    else if (est === 'recolhe') { const k = lim(e.tEst / .4, 0, 1); ax = 40; ay = -50; bx = 172 - 126 * k; by = -14; }
    else if (est === 'chamaChuva' || est === 'chuva') { ax = 26; ay = -140; bx = 26 + Math.sin(t * 16) * 26; by = -186; }
    else if (est === 'salto') { ax = 32; ay = -116; bx = 20; by = -160; }
    else if (est === 'dorme' || est === 'tonto' || est === 'cai') { ax = 42; ay = -20; bx = 66; by = -13; }
    forma(c, null, p => { p.moveTo(12, -84 + agach); p.quadraticCurveTo(ax + 12, (ay - 84) / 2 - 4, ax, ay); }, TINTA, 22); forma(c, null, p => { p.moveTo(12, -84 + agach); p.quadraticCurveTo(ax + 12, (ay - 84) / 2 - 4, ax, ay); }, manto, 16);
    if (est === 'varre' || est === 'recolhe' && e.tEst < .12) { // rastro da varrida
      const k = est === 'varre' ? lim(e.tEst / .3, 0, 1) : 1; c.globalAlpha = est === 'varre' ? .85 : .85 - e.tEst * 7;
      forma(c, CREME, p => { for (let a = 0; a <= 12; a++) { const n = 2.5 - 2.5 * k * a / 12; p.lineTo(40 + Math.cos(n) * 146, -8 - Math.sin(n) * 82); } for (let a = 12; a >= 0; a--) { const n = 2.5 - 2.5 * k * a / 12; p.lineTo(40 + Math.cos(n) * (140 - a * 4), -8 - Math.sin(n) * (76 - a * 3)); } }, TINTA, 2); c.globalAlpha = 1;
    }
    risco(c, ax, ay, bx, by - 14, TINTA, 5); risco(c, ax, ay, bx, by - 14, '#d8bd8a', 2.2); bola(c, ax, ay, 8.5, 8.5, '#caa27a', TINTA, 2.5);
    c.save(); c.translate(bx, by + 14); if (est === 'varre') c.rotate(-1.1); forma(c, '#c79b50', p => perfilSino(p, 19, 28), TINTA, 3); risco(c, -13, -7, 13, -7, TINTA, 2); c.fillStyle = CREME; goiva(c, 6, -17, 13, 1.5, 1.6); c.restore();
  },
};

function desTaipa(c, x, y, s) {
  const X = x * T, Y = y * T, tm = TEMAS[s.tema], r = sorteio(x * 71 + y * 13);
  forma(c, '#c98a55', p => p.rect(X, Y, T, T)); c.fillStyle = '#e8b57c'; for (let i = 0; i < 4; i++) goiva(c, X + r() * T, Y + r() * T, 14, r() * 3, 2);
  risco(c, X + 10, Y, X + 9, Y + T, '#6b3a1e', 3); risco(c, X, Y + 21, X + T, Y + 20, '#6b3a1e', 3);
  forma(c, null, p => { p.moveTo(X + 20, Y); p.lineTo(X + 15 + r() * 8, Y + 10); p.lineTo(X + 24, Y + 17); p.lineTo(X + 16 + r() * 6, Y + T); p.moveTo(X + 24, Y + 17); p.lineTo(X + T, Y + 13); }, tm.tinta, 2.6);
  const lados = [[-1, 0], [1, 0]]; for (const [d] of lados) if (tile(s, x + d, y) !== 'T' && tile(s, x + d, y) !== '#') risco(c, X + (d > 0 ? T : 0), Y, X + (d > 0 ? T : 0), Y + T, tm.tinta, 3);
}

const OBJETO = {
  banco(c, o, t, tm) { // banco de igreja com uma vela
    halo(c, 26, -44, 90, .8 + Math.sin(t * 7) * .06);
    forma(c, '#7a4526', p => p.roundRect(-34, -34, 68, 10, 3), TINTA, 2.4); forma(c, '#94582f', p => p.roundRect(-37, -17, 74, 7, 2), TINTA, 2.4);
    for (const x of [-32, 32]) forma(c, '#5d321b', p => { p.moveTo(x - 4, 0); p.lineTo(x - 4, -36); p.quadraticCurveTo(x, -43, x + 4, -36); p.lineTo(x + 4, 0); }, TINTA, 2.2);
    c.fillStyle = CREME; for (let i = 0; i < 4; i++) goiva(c, -21 + i * 14, -29, 10, 0, 1.2);
    forma(c, CREME, p => p.rect(23, -46, 6, 12), TINTA, 1.8); bola(c, 26, -51 - Math.sin(t * 11), 2.4, 4.4, '#ffd67a');
  },
  zefa(c, o, t) { // a lavadeira
    const b = Math.sin(t * 1.8) * 1.2;
    forma(c, '#2d6a70', p => { p.moveTo(-17, 0); p.bezierCurveTo(-15, -20, -11, -32, -7, -38 + b); p.lineTo(7, -38 + b); p.bezierCurveTo(11, -32, 15, -20, 17, 0); }, TINTA, 2.6);
    forma(c, CREME, p => { p.moveTo(-8, -28 + b); p.lineTo(8, -28 + b); p.lineTo(11, -5); p.lineTo(-11, -5); }, TINTA, 2);
    c.fillStyle = RUBRO; for (let i = 0; i < 3; i++) goiva(c, 0, -21 + i * 6, 13 + i * 2, 0, 1.3);
    bola(c, 0, -46 + b, 9, 10, '#7b4a2e', TINTA, 2.4); bola(c, -4.5, -46 + b, 1.3, 1.8, TINTA); bola(c, 2, -46 + b, 1.3, 1.8, TINTA); forma(c, null, p => p.arc(-1.2, -43 + b, 3, .3, 2.6), TINTA, 1.6);
    bola(c, 0, -63 + b, 20, 11, CREME, TINTA, 2.6); c.fillStyle = '#c9b68c'; for (let i = 0; i < 4; i++) goiva(c, -11 + i * 7, -61 + b, 13, 1.2, 1.4); forma(c, RUBRO, p => p.roundRect(-9, -55 + b, 18, 5, 2), TINTA, 1.8);
  },
  poder(c, o, t) {
    halo(c, 0, -44, 110, .9); forma(c, '#5d321b', p => { p.moveTo(-26, 0); p.lineTo(-20, -18); p.lineTo(20, -18); p.lineTo(26, 0); }, TINTA, 2.6); risco(c, -21, -13, 21, -13, CREME, 1.6);
    if (!dados.poder) { c.translate(0, -46 + Math.sin(t * 2.4) * 4); c.rotate(Math.sin(t * 1.6) * .3); risco(c, 0, -14, 0, 8, TINTA, 6); risco(c, 0, -14, 0, 8, '#d9b76a', 3); bola(c, 0, 12, 9, 9, '#f2cf7c', TINTA, 2.6); bola(c, -3, 9, 2.4, 2.4, '#fff6da'); }
  },
  vida(c, o, t) { halo(c, 0, -16, 60, .9); c.translate(0, -6 + Math.sin(t * 2.6) * 3); forma(c, RUBRO, p => perfilSino(p, 12, 21), TINTA, 2.6); forma(c, null, p => p.arc(0, -23, 3, 0, 7), TINTA, 2.6); c.fillStyle = CREME; goiva(c, 3, -11, 10, 1.4, 1.5); },
  pote(c) { pote(c, 0, 0, .66, '#c4693a', CREME, TINTA); forma(c, null, p => { p.moveTo(-12, -14); p.quadraticCurveTo(-13, -22, -5, -24); }, TINTA, 2); },
  corda(c, o, t) { halo(c, 0, -60, 130, .8); risco(c, 0, -400, Math.sin(t) * 3, -30, TINTA, 6); risco(c, 0, -400, Math.sin(t) * 3, -30, '#e2c890', 3); forma(c, RUBRO, p => { p.moveTo(-5, -34); p.lineTo(5, -34); p.lineTo(9, -12); p.lineTo(-9, -12); }, TINTA, 2.4); },
};
