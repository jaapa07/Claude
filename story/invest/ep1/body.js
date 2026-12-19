// CASO 1 · o celular na cama
const phone = (H, x, y, w, h, k) => { H.path([[x + 30, y], [x + w - 30, y], [x + w, y + 30], [x + w, y + h - 30], [x + w - 30, y + h], [x + 30, y + h], [x, y + h - 30], [x, y + 30], [x + 30, y]], k); H.path([[x + w / 2 - 30, y + h - 40], [x + w / 2 + 30, y + h - 40]], clamp(k * 2 - 1)); };
const D = [
  // 0 · a phone glowing in the dark, z z z, and a question mark
  (H, k, t) => { phone(H, 330, 820, 240, 420, clamp(k / 1.0)); const g = clamp((k - 0.9) / 0.4); if (g > 0) { H.c.save(); H.c.globalAlpha *= g * (0.5 + 0.2 * Math.sin(t * 6)); H.c.fillStyle = 'rgba(159,227,196,0.25)'; H.c.fillRect(350, 850, 200, 330); H.c.restore(); }
    ['z', 'z', 'Z'].forEach((s, i) => H.hand(s, 620 + i * 50, 900 - i * 60, 60 + i * 14, COL.chalk, clamp((k - 1.1 - i * 0.2) / 0.2)));
    if (t > H.Ls(1) - 0.2) H.qmark(800, 1060, 1); },
  // 1 · light at night pushes melatonin later
  (H, k, t) => { const at = H.Wt('atrasa', 3), sh = ease(clamp((t - at) / 1.0)) * 0.22;
    const curve = d => [[0, 0.05], [0.25 + d, 0.08], [0.45 + d, 0.6], [0.6 + d, 0.9], [0.8 + d, 0.95]].map(([a, b]) => [Math.min(a, 1), b]);
    H.chart(150, 1290, 780, 380, curve(0), clamp(k / 1.6), { col: sh > 0 ? 'rgba(242,201,76,0.35)' : COL.yellow, xl: [[0.1, '20h'], [0.45, '22h'], [0.8, '0h']] });
    if (sh > 0) H.path(curve(sh).map(([a, b]) => [150 + a * 780, 1290 - b * 380]), 1, COL.yellow, 8);
    H.hand('melatonina', 300, 880, 46, COL.mint, clamp((k - 1.0) / 0.4));
    if (t > at) { H.path([[530, 1010], [530 + sh * 780, 1010]], 1, COL.chalk, 6); H.path([[530 + sh * 780 - 24, 994], [530 + sh * 780, 1010], [530 + sh * 780 - 24, 1026]], 1, COL.chalk, 6); H.hand('atrasa', 620, 960, 44, COL.chalk, clamp((t - at) / 0.4)); } },
  // 2 · endless feed; the clock keeps running
  (H, k, t) => { H.c.save(); H.c.beginPath(); H.c.rect(160, 820, 420, 480); H.c.clip(); const off = (t * 160) % 160; for (let i = -1; i < 4; i++) { const y = 840 + i * 160 - off; H.rect(190, y, 360, 130, 1, COL.chalk, 6); H.path([[220, y + 40], [420, y + 40]], 1, COL.dim, 6); H.path([[220, y + 80], [480, y + 80]], 1, COL.dim, 6); } H.c.restore();
    H.rect(160, 820, 420, 480, clamp(k / 0.8), COL.chalk, 7); H.clock(800, 960, 120, t * 2.4, clamp((k - 0.6) / 0.6)); H.hand('mais um...', 800, 1160, 48, COL.yellow, clamp((k - 1.2) / 0.4)); },
  // 3 · a notification breaks the night into pieces
  (H, k, t) => { const br = H.Wt('pedaços', 7) - 0.3, b = ease(clamp((t - br) / 0.5)); H.hand('sono', 160, 920, 46, COL.mint, clamp(k / 0.4), 'left');
    if (b <= 0) H.rect(160, 960, 760, 110, clamp(k / 1.0), COL.chalk, 7); else [0, 1, 2, 3].forEach(i => { const w = 760 / 4 - 24, x = 160 + i * (760 / 4) + (i - 1.5) * 18 * b, y = 960 + Math.sin(i * 2.3) * 30 * b; H.c.save(); H.c.translate(x + w / 2, y + 55); H.c.rotate((i % 2 ? 0.08 : -0.08) * b); H.rect(-w / 2, -55, w, 110, 1, COL.chalk, 7); H.c.restore(); });
    H.hand('23h', 160, 1130, 40, COL.chalk, clamp(k / 0.6), 'left'); H.hand('7h', 920, 1130, 40, COL.chalk, clamp(k / 0.6), 'right');
    const bell = H.Wt('aviso', 7); if (t > bell) { const s = 1 + 0.1 * Math.sin(t * 30) * clamp(1 - (t - bell)); H.c.save(); H.c.translate(540, 1270); H.c.scale(s, s); H.arc(0, 0, 60, Math.PI, Math.PI * 2, 1, COL.yellow, 8); H.path([[-60, 0], [-60, 40], [60, 40], [60, 0]], 1, COL.yellow, 8); H.dot(0, 62, 12, COL.yellow); H.c.restore(); H.hand('!', 640, 1220, 80, COL.yellow); } },
  // 4 · verdict
  (H, k, t) => { H.stamp('Em parte.', 540, 1030, clamp((t - H.Ls(9) + 0.1) / 0.8)); if (t > H.Ls(9) + 0.6) H.wave(330, 1200, 420, 14, 4, clamp((t - H.Ls(9) - 0.6) / 0.5), COL.mint, 6); },
  // 5 · one-week test: phone away 30 min before bed
  (H, k, t) => { for (let i = 0; i < 7; i++) H.check(130 + i * 120, 940, 96, clamp((t - H.Ls(11) - i * 0.35) / 0.3), clamp((k - i * 0.08) / 0.4)); H.hand('7 dias', 130, 1090, 44, COL.chalk, clamp((k - 0.6) / 0.4), 'left');
    H.clock(820, 1220, 80, Math.PI, clamp((k - 0.4) / 0.5)); H.hand('-30 min', 620, 1220, 50, COL.yellow, clamp((k - 0.9) / 0.4)); },
];
film({ caso: 'CASO 1', draw: D, ctaHead: 'O seu celular fica na cama ou longe dela?', next: 'PRÓXIMO CASO: o açúcar e a criançada agitada',
  cover: (H, c) => coverPage(H, c, { caso: 'CASO 1', title: 'Foi o celular na cama que tirou seu sono?', tag: '3 PISTAS · 1 VEREDITO', draw: H => { phone(H, 380, 900, 220, 380, 1); ['z', 'z', 'Z'].forEach((s, i) => H.hand(s, 650 + i * 50, 960 - i * 60, 60 + i * 14)); H.qmark(820, 1140, 1); } }) });
