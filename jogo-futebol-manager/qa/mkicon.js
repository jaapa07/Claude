const { chromium } = require('playwright'); const fs = require('fs');
const OUT = '/home/user/Claude/jogo-futebol-manager/game/icons/';
(async () => { const b = await chromium.launch(); const pg = await b.newPage();
  const res = await pg.evaluate(() => {
    const N = 32; const g = document.createElement('canvas'); g.width = g.height = N; const x = g.getContext('2d');
    const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    // gramado listrado
    for (let i = 0; i < N; i += 4) R(0, i, N, 4, (i / 4) % 2 ? '#2f9a45' : '#38ad50');
    // linha do meio-campo e círculo
    R(0, 15, N, 1, 'rgba(255,255,255,.35)');
    // sombra da prancheta
    R(7, 6, 18, 22, 'rgba(0,0,0,.28)');
    // prancheta (madeira)
    R(5, 4, 18, 22, '#7a4a22'); R(6, 5, 16, 20, '#9a6230'); R(5, 4, 18, 1, '#b87a3e');
    // papel
    R(7, 7, 14, 16, '#f6f1e3'); R(7, 22, 14, 1, '#d9d0bb');
    // prendedor metálico
    R(10, 2, 8, 4, '#5d6670'); R(11, 2, 6, 3, '#c3ccd5'); R(12, 1, 4, 2, '#8f99a3');
    // jogada: bolinhas azuis (meu time), X vermelhos (rival) e seta
    const dot = (a, b) => R(a, b, 2, 2, '#2b6fdb');
    dot(9, 9); dot(9, 16); dot(15, 12);
    const X = (a, b) => { for (const [u, v] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) R(a + u, b + v, 1, 1, '#d23b3b'); };
    X(17, 8); X(12, 18);
    for (let a = 11; a <= 15; a += 2) R(a, 10, 1, 1, '#3a3a3a');
    R(16, 9, 1, 1, '#3a3a3a'); R(17, 10, 1, 1, '#3a3a3a'); R(16, 11, 1, 1, '#3a3a3a'); R(17, 10, 1, 1, '#3a3a3a');
    // bola
    const cx = 22.5, cy = 22.5, r = 6;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cy); if (d <= r + .5) R(i, j, 1, 1, '#141414'); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cy); if (d <= r - .5) R(i, j, 1, 1, '#ffffff'); }
    // gomo central (pentágono) e gomos da borda
    R(21, 21, 3, 3, '#141414'); R(22, 20, 1, 1, '#141414');
    R(18, 20, 1, 2, '#141414'); R(26, 20, 1, 2, '#141414'); R(19, 25, 2, 1, '#141414'); R(24, 25, 2, 1, '#141414'); R(22, 17, 1, 1, '#141414');
    // sombreado e brilho
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cy); if (d <= r - .5 && d > r - 1.6 && i + j > 47) R(i, j, 1, 1, '#c9ced4'); }
    R(19, 18, 2, 1, '#ffffff');
    const out = {};
    for (const [n, s] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180], ['favicon-32.png', 32], ['icon-1024.png', 1024]]) {
      const c = document.createElement('canvas'); c.width = c.height = s; const y = c.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(g, 0, 0, s, s); out[n] = c.toDataURL('image/png').split(',')[1];
    }
    return out;
  });
  for (const [n, d] of Object.entries(res)) fs.writeFileSync(OUT + n, Buffer.from(d, 'base64'));
  console.log(Object.keys(res).join(' ')); await b.close(); })();
