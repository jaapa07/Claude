// CASO 4 · o chocolate e a espinha
const bar = (H, x, y, k) => { H.rect(x, y, 300, 180, k); if (k >= 0.8) { H.path([[x + 100, y], [x + 100, y + 180]], clamp(k * 5 - 4)); H.path([[x + 200, y], [x + 200, y + 180]], clamp(k * 5 - 4)); H.path([[x, y + 90], [x + 300, y + 90]], clamp(k * 5 - 4)); } };
const face = (H, x, y, k) => { H.circle(x, y, 130, k); H.dot(x - 45, y - 25, 10 * (k >= 1)); H.dot(x + 45, y - 25, 10 * (k >= 1)); H.arc(x, y + 20, 50, 0.3, Math.PI - 0.3, clamp(k * 2 - 1)); };
const D = [
  // 0 · chocolate bar and a face with a pimple
  (H, k, t) => { bar(H, 160, 960, clamp(k / 0.8)); face(H, 720, 1050, clamp((k - 0.5) / 0.8)); if (k > 1.4) H.dot(770, 1000, 16, COL.red); if (t > H.Ls(1) - 0.2) H.qmark(900, 900, 1, 180); },
  // 1 · it starts inside the pore
  (H, k, t) => { H.path([[160, 960], [400, 960], [440, 1260], [640, 1260], [680, 960], [920, 960]], clamp(k / 1.0)); const f = ease(clamp((k - 0.9) / 1.2));
    for (let i = 0; i < 14; i++) { const x = 450 + (i % 5) * 42, y = 1240 - Math.floor(i / 5) * 40 - 0; if (i / 14 < f) H.dot(x, y, 14, i % 3 ? COL.yellow : COL.chalk); }
    H.hand('óleo', 300, 1080, 42, COL.yellow, clamp((t - H.Wt('Óleo', 3)) / 0.4)); H.hand('células', 790, 1080, 42, COL.chalk, clamp((t - H.Wt('células', 3)) / 0.4)); H.hand('hormônios', 540, 1340, 46, COL.mint, clamp((t - H.Wt('hormônios', 3)) / 0.4)); },
  // 2 · weak evidence: the scale barely tips
  (H, k, t) => { H.path([[540, 900], [540, 1300]], clamp(k / 0.5)); H.path([[440, 1300], [640, 1300]], clamp(k / 0.5)); const tilt = 0.06 * Math.sin(t * 1.5); H.c.save(); H.c.translate(540, 920); H.c.rotate(tilt); H.path([[-300, 0], [300, 0]], clamp((k - 0.4) / 0.5));
    H.arc(-300, 60, 90, 0, Math.PI, clamp((k - 0.8) / 0.4)); H.arc(300, 60, 90, 0, Math.PI, clamp((k - 0.8) / 0.4)); H.c.restore(); H.hand('provas?', 240, 1100, 44, COL.chalk, clamp((k - 1.2) / 0.4)); H.hand('açúcar + leite + cacau', 540, 1380, 40, COL.dim, clamp((t - H.Wt('misturam', 5)) / 0.4)); },
  // 3 · the whole diet weighs more
  (H, k, t) => { const days = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']; days.forEach((d, i) => { const h = 120 + (i * 53 % 160), x = 170 + i * 110, kk = clamp((k - i * 0.12) / 0.4); H.rect(x, 1260 - h * kk, 70, h * kk, kk > 0 ? 1 : 0, COL.yellow, 6); H.hand(d, x + 35, 1300, 38, COL.chalk, kk); });
    H.hand('açúcar todo dia', 540, 900, 50, COL.mint, clamp((k - 0.9) / 0.4)); },
  // 4 · verdict: almost innocent
  (H, k, t) => { H.stamp('Quase inocente.', 540, 1000, clamp((t - H.Ls(9) + 0.1) / 0.8), 96); const q = H.Wt('quadradinho', 9); if (t > q - 0.2) { const kk = clamp((t - q + 0.2) / 0.5); H.rect(480, 1170, 120, 90, kk); H.hand('ok ✓', 680, 1215, 48, COL.mint, kk, 'left'); } },
  // 5 · one-week test: photos on day 1 and day 7
  (H, k, t) => { for (let i = 0; i < 7; i++) H.check(130 + i * 120, 940, 96, clamp((t - H.Ls(11) - i * 0.35) / 0.3), clamp((k - i * 0.08) / 0.4)); H.hand('7 dias', 130, 1090, 44, COL.chalk, clamp((k - 0.6) / 0.4), 'left');
    const f = H.Wt('Fotografa', 11); [[300, 'dia 1'], [780, 'dia 7']].forEach(([x, s], i) => { const kk = clamp((t - f - i * 0.4) / 0.5); H.rect(x - 90, 1150, 180, 140, kk); H.circle(x, 1220, 34, kk); H.hand(s, x, 1330, 40, COL.chalk, kk); }); },
];
film({ caso: 'CASO 4', draw: D, ctaHead: 'Você já botou a culpa no chocolate?', next: 'PRÓXIMO CASO: o pão à noite',
  cover: (H, c) => coverPage(H, c, { caso: 'CASO 4', title: 'Foi o chocolate que te deu espinha?', tag: '3 PISTAS · 1 VEREDITO', draw: H => { bar(H, 160, 1060, 1); face(H, 720, 1150, 1); H.dot(770, 1100, 16, COL.red); H.qmark(900, 990, 1, 180); } }) });
