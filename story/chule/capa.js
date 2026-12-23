// capa.js: abertura de 3 s. O quadro 0 já é a capa pronta (miniatura); depois vem o golpe e a nuvem que emenda no episódio
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, ease, easeOut, spring, shake, speedLines, vignette, pop, txt, rrect, blob } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { VD, CEN, setar, fedor, onda, sola, fungo, ventosa, joelho, kitC } from '../heroi/chulib.js';
const EPS = {
  1: ['A BOTA', '#5a2a8a', '#7a3ab0', 'noite', 0], 2: ['O CONDE', '#8a1030', '#c02048', 'noite', 0.25], 3: ['OS MORTOS', '#1f5a5a', '#2f8078', 'cemiterio', 0.4], 4: ['O FARO', '#26346a', '#3a4c98', 'floresta', 0.5],
  5: ['O LAGO', '#0f5aa0', '#2a86d0', 'lago', 0.6], 6: ['O BANHO', '#0f7a78', '#20a8a0', 'noite', 0.5], 7: ['O ÚLTIMO CHULÉ', '#6a1040', '#a01c58', 'fim', 0.95] };
export async function capa(n) {
  const canvas = document.getElementById('film'), c = canvas.getContext('2d'), ctx = { c, canvas, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} };
  const K = kit(ctx, { drain: () => 0 }), { A } = K, { logo } = kitC(ctx, K), [nome, c1, c2, , caos] = EPS[n], G = 0.75;
  setar({ caos });
  const monstro = (t, h) => { const e = h <= 0 ? 'angry' : h < 0.45 ? 'shock' : 'panic', p = h <= 0 ? 'hips' : 'up', sw = h > 0 ? 0.10 * Math.sin(h * 11) * Math.exp(-h * 0.5) : 0.015 * Math.sin(t * 6), y = 1700 - (h > 0 ? 60 * Math.exp(-h * 5) : 0);
    c.save(); c.translate(540, y); c.rotate(sw); c.translate(-540, -y); const M = (w, x, yy, s, o = {}) => A(w, Object.assign({ x, y: yy, s, t, expr: e, pose: p, talk: h > 0 ? 0.7 : 0.35, noShadow: true, blink: false }, o));
    if (n === 1) M('ogro', 540, y, 2.3); if (n === 2) M('conde', 540, y, 2.15); if (n === 4) M('lobo', 540, y, 1.95); if (n === 6) M('lixa', 540, y, 1.85, { bruxa: 1 });
    if (n === 3) { M('zumbi', 190, y - 90, 1.7, { id: 1, armR: [1.5, 0], armL: [1.5, 0] }); M('zumbi', 890, y - 90, 1.7, { id: 2 }); M('zumbi', 540, y, 2.15, { id: 3 }); }
    if (n === 5) ventosa(c, 540, y - 90, 1.4, { t, expr: h > 0 ? 'shock' : 'angry', up: 1, talk: 0.4 });
    if (n === 7) { joelho(c, 90, y - 60, 1.0, { t }); M('ogro', 200, y - 60, 1.6, { id: 1 }); M('conde', 890, y - 60, 1.6, { id: 2 }); M('rei', 540, y, 1.85); }
    c.restore(); };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, sh = h > 0 ? shake(t, 46 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.05 * Math.sin(clamp(t / 0.35) * Math.PI) + 0.03 * t;
    c.save(); burst(c, t * (h > 0 ? 1.6 : 0.5), h > 0 ? '#5a9a1a' : c1, h > 0 ? VD : c2, 540, 900); if (h > 0) speedLines(c, t, 540, 1000, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960); monstro(t, h); c.restore();
    const g = c.createLinearGradient(0, 1300, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (h > 0) onda(c, h * 0.8, 540, 1500, { R: 1300 });
    const f = clamp((t - 0.45) / (G - 0.45)), k = f * f, fim = clamp((t - 2.4) / 0.58);   // a sola sobe e bate na tela
    c.save(); c.translate(sh.sx, sh.sy); const jy = 1800 - 40 * Math.abs(Math.sin(clamp(t / 0.45) * Math.PI)); fedor(c, t, 290, 1790, 1, { w: 330, h: 330, lw: 1.3, moscas: 5 }); A('juca', { x: 280, y: jy, s: 1.45, t, pe: 'nu', expr: h > 0 ? 'happy' : 'determined', pose: h > 0 ? 'up' : 'hips', talk: 0.5, noShadow: true, blink: false });
    fungo(c, 850, 1800 - 30 * Math.abs(Math.sin(t * 7)), 1.25, { t, oculos: 1, expr: 'smug', up: h > 0 ? 1 : 0, talk: 0.6 });
    if (k > 0) sola(c, lerp(700, 560, k), lerp(2300, 1520, k) - 500 * ease(fim), lerp(0.3, 0.84, k) * (1 + 0.06 * Math.exp(-Math.max(0, h) * 8) * Math.cos(h * 30)) * (1 + 1.6 * ease(fim)), { t, fungo: false, rot: 0.12 * Math.sin(t * 6) }); c.restore();
    c.save(); const p = 0.98 + 0.05 * Math.sin(t * 9) * (h > 0 ? 1.4 : 0.5); c.translate(540, 370); c.scale(p, p); c.rotate(h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0); c.translate(-540, -450); logo(1.6 + t * 0.4, n === 7 ? 'FINAL' : 'EP ' + n, nome); c.restore();
    if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.85 * (1 - clamp(h / 0.13)); c.fillStyle = '#f4ffb0'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) { const cor = ['#6aa81e', '#8fd03a', '#b6e65a'], R = [0, 1, 2]; for (const j of R) { const q = easeOut(clamp(fim * 1.3 - j * 0.12)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + j * 0.2, d = lerp(1500, 260 - j * 60, q); blob(c, 540 + Math.cos(a) * d * 0.75, 960 + Math.sin(a) * d * 1.1, 330 + 30 * Math.sin(i * 3 + t * 6), 330, cor[j], 0); } if (q > 0.85) { c.globalAlpha = clamp((q - 0.85) / 0.13); c.fillStyle = cor[j]; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } } }
    vignette(c, 0.3); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
