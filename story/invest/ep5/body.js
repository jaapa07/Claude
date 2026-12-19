// CASO 5 · o pão à noite
const bread = (H, x, y, k) => { H.path([[x, y + 120], [x, y + 40], [x + 40, y], [x + 260, y], [x + 300, y + 40], [x + 300, y + 120], [x, y + 120]], k); for (let i = 1; i < 4; i++) H.path([[x + i * 70, y + 20], [x + i * 70 + 30, y + 60]], clamp(k * 2 - 1)); };
const moon = (H, x, y, r, k) => { H.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65, k, COL.yellow, 8); H.arc(x + r * 0.45, y, r * 0.8, Math.PI * 1.45, Math.PI * 0.55, k, COL.yellow, 8); };
const D = [
  // 0 · bread under the moon
  (H, k, t) => { bread(H, 200, 1060, clamp(k / 0.9)); moon(H, 700, 920, 90, clamp((k - 0.6) / 0.6)); if (t > H.Ls(1) - 0.2) H.qmark(860, 1200, 1, 200); },
  // 1 · the body counts the whole day: in vs out
  (H, k, t) => { H.path([[540, 880], [540, 1300]], clamp(k / 0.5)); H.path([[440, 1300], [640, 1300]], clamp(k / 0.5)); H.path([[240, 920], [840, 920]], clamp((k - 0.3) / 0.5)); H.arc(240, 980, 90, 0, Math.PI, clamp((k - 0.7) / 0.4)); H.arc(840, 980, 90, 0, Math.PI, clamp((k - 0.7) / 0.4));
    H.hand('come', 240, 1140, 46, COL.yellow, clamp((t - H.Wt('come', 3)) / 0.4)); H.hand('gasta', 840, 1140, 46, COL.mint, clamp((t - H.Wt('gasta', 3)) / 0.4)); const r = H.Wt('relógio', 3); if (t > r - 0.4) { H.clock(540, 1200, 60, 0, 1, COL.dim); H.path([[470, 1130], [610, 1270]], clamp((t - r + 0.4) / 0.4), COL.red, 7); } },
  // 2 · what comes with it
  (H, k, t) => { bread(H, 380, 1140, clamp(k / 0.6)); [['manteiga', 'manteiga', 340, 980], ['frios', 'frios', 540, 900], ['refrigerante', 'refrigerante', 760, 980]].forEach(([w, s, x, y]) => { const kk = clamp((t - H.Wt(w, 5)) / 0.4); H.hand('+ ' + s, x, y, 46, COL.yellow, kk); });
    const p = H.Wt('porção', 5); if (t > p - 0.3) { const g = 1 + 0.25 * ease(clamp((t - p + 0.3) / 0.6)); H.c.save(); H.c.translate(530, 1200); H.c.scale(g, g); H.c.translate(-530, -1200); H.rect(360, 1120, 340, 160, 1, COL.mint, 5); H.c.restore(); } },
  // 3 · late heavy dinner -> bad sleep -> hungrier
  (H, k, t) => { moon(H, 260, 960, 70, clamp(k / 0.6)); H.hand('z z z', 400, 940, 56, COL.chalk, clamp((k - 0.5) / 0.4)); const m = H.Wt('mal', 7); if (t > m - 0.3) { H.path([[360, 900], [520, 980]], clamp((t - m + 0.3) / 0.3), COL.red, 7); H.path([[520, 900], [360, 980]], clamp((t - m) / 0.3), COL.red, 7); }
    const f = H.Wt('fome', 7); if (t > f - 0.3) { const kk = clamp((t - f + 0.3) / 0.6); H.path([[150, 1150], [900, 1150]], kk, COL.chalk, 6); H.path([[880, 1135], [900, 1150], [880, 1165]], kk, COL.chalk, 6); H.hand('dia seguinte: mais fome', 540, 1240, 48, COL.yellow, kk); } },
  // 4 · verdict: innocent (the full package is guilty)
  (H, k, t) => { H.stamp('Inocente.', 540, 1000, clamp((t - H.Ls(9) + 0.1) / 0.8)); const p = H.Wt('pacote', 9); if (t > p - 0.2) { const kk = clamp((t - p + 0.2) / 0.5); H.rect(380, 1150, 320, 170, kk, COL.red, 6); H.hand('pão + tudo', 540, 1235, 50, COL.red, kk); } },
  // 5 · one-week test: keep the bread, change the rest
  (H, k, t) => { for (let i = 0; i < 7; i++) H.check(130 + i * 120, 940, 96, clamp((t - H.Ls(11) - i * 0.35) / 0.3), clamp((k - i * 0.08) / 0.4)); H.hand('7 dias', 130, 1090, 44, COL.chalk, clamp((k - 0.6) / 0.4), 'left');
    H.hand('pão ✓', 330, 1220, 50, COL.mint, clamp((k - 0.8) / 0.4)); H.hand('acompanhamento ?', 730, 1220, 50, COL.yellow, clamp((k - 1.2) / 0.4)); },
];
film({ caso: 'CASO 5', draw: D, ctaHead: 'O pão da noite é sagrado na sua casa?', next: 'SIGA PRA MAIS CASOS',
  cover: (H, c) => coverPage(H, c, { caso: 'CASO 5', title: 'Foi o pão à noite que te engordou?', tag: '3 PISTAS · 1 VEREDITO', draw: H => { bread(H, 200, 1120, 1); moon(H, 700, 990, 90, 1); H.qmark(870, 1250, 1, 200); } }) });
