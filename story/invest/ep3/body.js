// CASO 3 · o frio e a gripe
const thermo = (H, x, y, k) => { H.path([[x - 25, y], [x - 25, y - 300], [x + 25, y - 300], [x + 25, y]], k); H.circle(x, y + 35, 50, clamp(k * 2 - 1)); H.path([[x, y + 30], [x, y - 60]], clamp(k * 2 - 1.2), COL.mint, 14); };
const flake = (H, x, y, r, k, col = COL.mint) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; H.path([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], clamp(k * 3 - i), col, 7); } };
const virus = (H, x, y, r, k, col = COL.yellow) => { H.circle(x, y, r, k, col, 7); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; H.path([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45]], clamp(k * 2 - 1), col, 6); if (k >= 1) H.dot(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, 8, col); } };
const D = [
  // 0 · a thermometer and snowflakes
  (H, k, t) => { thermo(H, 360, 1200, clamp(k / 1.0)); flake(H, 600, 930, 60, clamp((k - 0.8) / 0.5)); flake(H, 720, 1080, 40, clamp((k - 1.1) / 0.5)); if (t > H.Ls(1) - 0.2) H.qmark(820, 1180, 1, 200); },
  // 1 · it takes a virus
  (H, k, t) => { virus(H, 540, 1040, 110, clamp(k / 1.2)); H.hand('vírus', 540, 1270, 50, COL.yellow, clamp((k - 1.0) / 0.4)); const w = H.Wt('molhado', 3); if (t > w - 0.3) { H.hand('cabelo molhado', 160, 880, 40, COL.dim, 1, 'left'); H.path([[150, 900], [450, 860]], clamp((t - w + 0.3) / 0.4), COL.red, 6); } const p = H.Wt('gelado', 3); if (t > p - 0.3) { H.hand('piso gelado', 920, 880, 40, COL.dim, 1, 'right'); H.path([[700, 900], [930, 860]], clamp((t - p + 0.3) / 0.4), COL.red, 6); } },
  // 2 · closed window, everyone inside, the virus jumps
  (H, k, t) => { H.path([[200, 960], [540, 760], [880, 960], [880, 1300], [200, 1300], [200, 960]], clamp(k / 1.0)); H.rect(680, 1020, 140, 140, clamp((k - 0.8) / 0.4)); H.path([[750, 1020], [750, 1160]], clamp((k - 1.0) / 0.3)); H.path([[680, 1090], [820, 1090]], clamp((k - 1.0) / 0.3));
    const xs = [300, 420, 540]; xs.forEach((x, i) => { H.circle(x, 1150, 32, clamp((k - 0.9 - i * 0.15) / 0.3)); H.path([[x, 1182], [x, 1290]], clamp((k - 1.0 - i * 0.15) / 0.3)); });
    const j = clamp((t - H.Wt('passa', 5)) / 1.2); if (j > 0) { const x = 300 + 240 * j, y = 1080 - Math.sin(j * Math.PI) * 80; virus(H, x, y, 22, 1); } },
  // 3 · cold dry air helps the virus
  (H, k, t) => { H.hand('umidade', 200, 880, 46, COL.mint, clamp(k / 0.4), 'left'); const lv = 1 - 0.6 * ease(clamp((k - 0.6) / 1.2)); H.rect(200, 920, 120, 360, clamp(k / 0.6)); H.c.save(); H.c.fillStyle = 'rgba(159,227,196,0.5)'; H.c.fillRect(206, 1280 - 354 * lv, 108, 354 * lv); H.c.restore();
    virus(H, 560, 1040, 70, clamp((k - 0.8) / 0.8)); virus(H, 720, 1180, 50, clamp((k - 1.1) / 0.8)); const n = H.Wt('nariz', 7); if (t > n) { H.path([[820, 900], [870, 1000], [830, 1010]], clamp((t - n) / 0.4), COL.chalk, 8); flake(H, 920, 940, 30, clamp((t - n - 0.3) / 0.4)); } },
  // 4 · verdict: accomplice
  (H, k, t) => { H.stamp('Cúmplice.', 540, 1000, clamp((t - H.Ls(9) + 0.1) / 0.8)); const p = H.Wt('porta', 9); if (t > p - 0.2) { const kk = clamp((t - p + 0.2) / 0.6); H.rect(470, 1140, 140, 220, kk); H.c.save(); H.c.translate(470, 1140); H.c.transform(0.6, -0.15, 0, 1, 0, 0); H.rect(0, 0, 140, 220, kk, COL.yellow, 7); H.c.restore(); virus(H, 700, 1250, 26, kk); } },
  // 5 · one-week test: open window, wash hands
  (H, k, t) => { for (let i = 0; i < 7; i++) H.check(130 + i * 120, 940, 96, clamp((t - H.Ls(11) - i * 0.35) / 0.3), clamp((k - i * 0.08) / 0.4)); H.hand('7 dias', 130, 1090, 44, COL.chalk, clamp((k - 0.6) / 0.4), 'left');
    H.hand('janela aberta', 330, 1220, 46, COL.mint, clamp((k - 0.8) / 0.4)); H.hand('mão limpa', 760, 1220, 46, COL.yellow, clamp((t - H.Wt('mãos', 11)) / 0.4)); },
];
film({ caso: 'CASO 3', draw: D, ctaHead: 'Você também levava bronca por sair de cabelo molhado?', next: 'PRÓXIMO CASO: o chocolate e a espinha',
  cover: (H, c) => coverPage(H, c, { caso: 'CASO 3', title: 'Foi o frio que te deixou gripado?', tag: '3 PISTAS · 1 VEREDITO', draw: H => { thermo(H, 360, 1250, 1); flake(H, 600, 1000, 60, 1); flake(H, 720, 1150, 40, 1); H.qmark(840, 1230, 1, 200); } }) });
