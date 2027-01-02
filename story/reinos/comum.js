// comum.js: ferramentas de cena de "O LOBO E O TREVO"
import { run } from '../heroi/runner.js';
import { W, H, OL, CAST, clamp, lerp, ease, easeOut, spring, cam, shake, rng, speedLines, flowLines, vignette, sparkles, pop, txt, rrect, poly, blob, star } from '../heroi/anime.js';
import { kit, burst, smoke, debris } from '../heroi/tatlib.js';
import { kitN, fio, estouro } from '../heroi/natlib.js';
import * as R from './rlib.js';
export const AZ1 = '#1e5ad8', AZ2 = '#5ac0ff', VD1 = '#0f8a42', VD2 = '#6ae07a', VM1 = '#c01830', VM2 = '#ff6a4a', OU1 = '#f0a010', OU2 = '#ffe27a', RX1 = '#3a1a6a', RX2 = '#7a4ac0';
export const filme = (n, nome, subfim, final, cenas) => run({ ep: `EP ${n} · ${nome}`, title: 'O LOBO E O TREVO', freezeAt: ({ L1, T }) => L1(T.lines.length - 1) + (final ? 1.2 : 0.5), tail: 3.6, end: { big: final ? 'FIM' : 'CONTINUA…', sub: [`O LOBO E O TREVO · EP ${n}`, subfim], sepia: false, color: final ? '#ffcf3a' : '#5ac0ff' }, shots: ctx => {
  const { c, T, TK, w, L0, L1, at } = ctx, K = kit(ctx, { drain: () => 0 }), N = kitN(ctx, K), { A, S, soft, set } = K;
  const mola = (u, a = 11, b = 7) => clamp(spring(u, a, b), 0, 1.12), todo = f => { c.fillStyle = f; c.fillRect(0, 0, W, H); }, com = (f, o) => (x, t) => { R.ajR(o); f(x, t); };
  const P = (s, t, t0, o) => t > t0 && pop(c, s, t - t0, Object.assign({ y: 400, size: 200, life: 5, col: OU2 }, o));
  // brilho de borda: dramático e colorido
  const luzb = (col, k = 0.8) => { const g = c.createRadialGradient(540, 900, 420, 540, 900, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); c.save(); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); };
  // tela partida na diagonal: a(t,u) à esquerda, b(t,u) à direita
  const parte = (t, u, a, b, q = 1) => { const d = (1 - easeOut(clamp(u / 0.25 * q))) * 700; if (d > 0.5) burst(c, t, OU1, OU2); for (const [f, sd] of [[a, -1], [b, 1]]) { c.save(); c.translate(sd * d, 0); c.beginPath(); if (sd < 0) { c.moveTo(0, 0); c.lineTo(700, 0); c.lineTo(380, H); c.lineTo(0, H); } else { c.moveTo(700, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(380, H); } c.closePath(); c.clip(); f(t, u); c.restore(); } fio(c, [[706, -30], [374, H + 30]], 20, '#fff', 16); };
  const raio2 = (x, y, r, col, k = 1) => { const g = c.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha = k; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  // fala de perto com raios coloridos atrás (mais chamativo que o cenário desfocado)
  const grito = (i, who, a, b, o = {}) => { const um = (z, tl, sec) => (t, u) => { const oo = sec && o.b ? Object.assign({}, o, o.b) : o; burst(c, t * (oo.vel || 0.5), a, b, 540, 900); if (oo.lines !== 0) speedLines(c, t, 540, 860, 'rgba(255,255,255,0.55)', 50, 430); if (oo.under) oo.under(t, u); const ch = CAST[who], al = ch.cs || 1; cam(c, { x: 540, y: 960, z: z * (1 + 0.04 * u), r: tl, ...shake(t, (oo.shake ?? 10) * Math.exp(-u * 1.5)) }, () => A(who, Object.assign({ x: 540, y: 1830, s: 2.75 / al, t, noShadow: true, enter: sec ? null : u }, oo))); if (oo.over) oo.over(t, u); }; S(i, um(1, 0)); if (o.punch !== false && L1(i) - L0(i) > 2.3) at(K.mid(i) - 0.04, um(1.2, i % 2 ? 0.04 : -0.04, true)); };
  const perto = (i, who, bg, o = {}) => K.cu(i, who, bg, o);
  const medo = (x, y, s, t) => { for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const q = (t * 1.4 + i / 2) % 1; c.globalAlpha = 1 - q; blob(c, x + sd * (110 + 90 * q) * s, y - 60 * q * s + i * 30, 13 * s, 20 * s, '#8fd4ff', 7); c.globalAlpha = 1; } };
  const amor = (x, y, r, col = '#ff5a8a') => { c.save(); c.translate(x, y); for (const [k, f] of [[1.2, OL], [1, col]]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, r * k); c.bezierCurveTo(-r * 1.7 * k, -r * 0.1, -r * 0.9 * k, -r * 1.3 * k, 0, -r * 0.4 * k); c.bezierCurveTo(r * 0.9 * k, -r * 1.3 * k, r * 1.7 * k, -r * 0.1, 0, r * k); c.fill(); } c.restore(); };
  const clarao = (u, d = 0.14, col = '255,255,255') => { if (u >= 0 && u < d) { c.fillStyle = `rgba(${col},${1 - u / d})`; c.fillRect(0, 0, W, H); } };
  cenas({ ...ctx, ...K, ...N, ...R, W, H, OL, CAST, clamp, lerp, ease, easeOut, spring, cam, shake, rng, speedLines, flowLines, vignette, sparkles, pop, txt, rrect, poly, blob, star, burst, smoke, debris, fio, estouro, mola, todo, com, P, luzb, parte, raio2, grito, perto, medo, amor, clarao, AZ1, AZ2, VD1, VD2, VM1, VM2, OU1, OU2, RX1, RX2 });
} });
