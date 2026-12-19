// CASO 2 · o açúcar e a criançada agitada
const cube = (H, x, y, s, k) => { H.rect(x, y, s, s, k); H.path([[x, y], [x + s * 0.3, y - s * 0.3], [x + s * 1.3, y - s * 0.3], [x + s, y]], clamp(k * 2 - 1)); H.path([[x + s * 1.3, y - s * 0.3], [x + s * 1.3, y + s * 0.7], [x + s, y + s]], clamp(k * 2 - 1)); };
const kid = (H, x, y, k, col) => { H.circle(x, y, 50, k, col); H.path([[x, y + 50], [x, y + 200]], clamp(k * 2 - 0.5), col); H.path([[x - 70, y + 110], [x, y + 90], [x + 70, y + 110]], clamp(k * 2 - 0.8), col); H.path([[x - 50, y + 300], [x, y + 200], [x + 50, y + 300]], clamp(k * 2 - 1), col); };
const bolt = (H, x, y, k) => H.path([[x + 20, y], [x - 20, y + 60], [x + 15, y + 60], [x - 15, y + 130]], k, COL.yellow, 8);
const cup = (H, x, y, k) => H.path([[x, y], [x + 20, y + 200], [x + 140, y + 200], [x + 160, y]], k);
const D = [
  // 0 · a sugar cube and a kid with lightning
  (H, k, t) => { cube(H, 230, 1000, 150, clamp(k / 0.8)); kid(H, 650, 860, clamp((k - 0.5) / 1.0)); bolt(H, 790, 820, clamp((k - 1.3) / 0.3)); bolt(H, 520, 830, clamp((k - 1.5) / 0.3)); if (t > H.Ls(1) - 0.2) H.qmark(880, 1140, 1, 200); },
  // 1 · blind test: sugar vs sweetener, same behaviour
  (H, k, t) => { cup(H, 200, 860, clamp(k / 0.6)); cup(H, 640, 860, clamp((k - 0.3) / 0.6)); H.hand('açúcar', 280, 1110, 46, COL.yellow, clamp((k - 0.6) / 0.4)); H.hand('adoçante', 720, 1110, 46, COL.mint, clamp((k - 0.8) / 0.4));
    const m = H.Wt('mesmo', 3); const b = ease(clamp((t - m + 0.8) / 0.8)); H.rect(220, 1260 - 90 * b, 120, 90 * b, b > 0 ? 1 : 0, COL.yellow, 7); H.rect(660, 1260 - 90 * b, 120, 90 * b, b > 0 ? 1 : 0, COL.mint, 7); if (t > m) H.hand('=', 500, 1220, 110, COL.chalk); },
  // 2 · the parents' eyes changed
  (H, k, t) => { const e = clamp(k / 1.0); H.path([[220, 1000], [380, 900], [540, 870], [700, 900], [860, 1000]], e); H.path([[220, 1000], [380, 1100], [540, 1130], [700, 1100], [860, 1000]], e); H.circle(540, 1000, 80, clamp((k - 0.8) / 0.5), COL.yellow); H.dot(540, 1000, 30 * clamp((k - 1.2) / 0.3), COL.yellow);
    const a = H.Wt('adoçante', 5); if (t > a) { H.hand('era adoçante', 540, 1250, 56, COL.mint, clamp((t - a) / 0.5)); } else if (t > H.Wt('agitado', 5)) H.hand('"tá agitado!"', 540, 1250, 56, COL.chalk); },
  // 3 · the real culprit: the party
  (H, k, t) => { [[300, 900, COL.yellow], [470, 860, COL.red], [640, 910, COL.mint]].forEach(([x, y, col], i) => { const kk = clamp((k - i * 0.3) / 0.6); H.c.save(); H.c.translate(0, Math.sin(t * 2 + i) * 10); H.circle(x, y, 70, kk, col); H.path([[x, y + 70], [x + 10, y + 120], [x - 10, y + 170], [x, y + 330]], clamp(kk * 2 - 1), COL.chalk, 4); H.c.restore(); });
    for (let i = 0; i < 26; i++) { const kk = clamp((k - 1.2 - i * 0.04) / 0.3); if (kk <= 0) continue; const x = 160 + (i * 137) % 760, y = 1080 + ((i * 89 + t * 120) % 260); H.c.save(); H.c.globalAlpha *= kk; H.c.fillStyle = [COL.yellow, COL.mint, COL.red, COL.chalk][i % 4]; H.c.fillRect(x, y, 16, 26); H.c.restore(); } H.hand('FESTA!', 820, 1220, 64, COL.yellow, clamp((k - 1.6) / 0.4)); },
  // 4 · verdict: innocent (of the agitation)
  (H, k, t) => { H.stamp('Inocente.', 540, 1000, clamp((t - H.Ls(9) + 0.1) / 0.8)); const d = H.Wt('dentes', 9); if (t > d - 0.2) { const kk = clamp((t - d + 0.2) / 0.6); H.path([[460, 1160], [480, 1280], [510, 1220], [540, 1280], [570, 1220], [600, 1280], [620, 1160], [540, 1140], [460, 1160]], kk, COL.red, 7); H.hand('cáries: culpado', 760, 1220, 40, COL.red, kk, 'left'); } },
  // 5 · one-week test: write down where the kid was
  (H, k, t) => { for (let i = 0; i < 7; i++) H.check(130 + i * 120, 940, 96, clamp((t - H.Ls(11) - i * 0.35) / 0.3), clamp((k - i * 0.08) / 0.4)); H.hand('7 dias', 130, 1090, 44, COL.chalk, clamp((k - 0.6) / 0.4), 'left');
    ['festa', 'escola', 'casa'].forEach((s, i) => H.hand(s, 380 + i * 220, 1220, 48, i === 0 ? COL.yellow : COL.chalk, clamp((t - H.Ls(11) - 0.5 - i * 0.3) / 0.4))); },
];
film({ caso: 'CASO 2', draw: D, ctaHead: 'Na sua casa, a culpa sempre cai no doce?', next: 'PRÓXIMO CASO: o frio e a gripe',
  cover: (H, c) => coverPage(H, c, { caso: 'CASO 2', title: 'Foi o açúcar que deixou a criançada agitada?', tag: '3 PISTAS · 1 VEREDITO', draw: H => { cube(H, 250, 1080, 140, 1); kid(H, 620, 960, 1); bolt(H, 760, 930, 1); H.qmark(860, 1240, 1, 200); } }) });
