// capa.js: abertura de 3 s dos especiais de Natal. O quadro 0 já é a capa pronta (miniatura); depois vem o golpe e a neve que emenda no filme
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, ease, easeOut, shake, speedLines, vignette, txt, rrect, blob, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { VM, VD, OU, gorro, corrente, cenoura, pisca, peru, passa, floco, caramelo, verao, churras, fila, estouro } from '../heroi/natlib.js';
const T1 = [['NOITE', 250, '#fff'], ['INFELIZ', 272, OU]], T2 = [['NATAL A', 226, '#fff'], ['40 GRAUS', 206, OU]];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75;
  const logo = (t, h) => { const p = 1 + 0.025 * Math.sin(t * 9) + (h > 0 ? 0.12 * Math.exp(-h * 6) : 0); c.save(); c.translate(540, 330); c.scale(p, p); c.rotate(-0.03 + (h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0)); (n === 1 ? T1 : T2).forEach(([s, z, col], i) => { txt(c, s, 6, -100 + i * 232 + 10, z, OL, { stroke: 58 }); txt(c, s, 0, -100 + i * 232, z, col, { stroke: 34 }); }); rrect(c, -300, 262, 600, 80, 40, n === 1 ? VD : VM, 10); txt(c, 'ESPECIAL DE NATAL', 0, 304, 56, '#fff', { stroke: 0 }); c.save(); c.translate(n === 1 ? -330 : -392, -150); c.rotate(-0.3); gorro(c, 84, t); c.restore(); c.restore(); };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 46 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.03 * t, ex = on ? 'shock' : 'angry', tk = on ? 0.7 : 0.35, sw = on ? 0.1 * Math.sin(h * 11) * Math.exp(-h * 0.5) : 0.012 * Math.sin(t * 6), o = { t: t + 1, talk: tk, expr: ex, up: 1, rot: sw }, fim = clamp((t - 2.35) / 0.6);
    c.save(); burst(c, t * (on ? 1.6 : 0.5), ...(n === 1 ? (on ? [VM, '#ff6a5a'] : ['#0f5a3a', '#17804e']) : on ? ['#1c86c8', '#8adcff'] : ['#e8541a', '#ff9a2a']), 540, 1000); if (on) speedLines(c, t, 540, 1050, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960);
    if (n === 1) { pisca(c, 200, 1390, 0.88, o); peru(c, 890, 1420, 0.84, o); passa(c, 540, 1590, 1.16, o); }
    else { verao(c, 540, 1050, 1.12, { t: t + 1, talk: tk }); churras(c, 170, 1560, 0.72, o); fila(c, 930, 1590, 0.78, { ...o, expr: on ? 'shock' : 'smug' }); }
    c.restore(); const g = c.createLinearGradient(0, 1300, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const f = clamp((t - 0.45) / (G - 0.45)), jy = 60 * Math.abs(Math.sin(clamp(t / 0.45) * Math.PI)); c.save(); c.translate(sh.sx, sh.sy);
    if (n === 1) { const a = on ? -0.5 + h * 7 : lerp(-1.1, -0.5, f * f), R = on ? 560 : lerp(330, 560, f * f); A('cleide', { x: 880, y: 1850, s: 1.25, t, expr: on ? 'happy' : 'tired', pose: 'hips', talk: 0.3, noShadow: true, blink: false }); corrente(c, 545, 1465 - jy, 545 + Math.cos(a) * R, 1465 - jy + Math.sin(a) * R * 0.8, t, 7, 50, 0.72); A('lila', { x: 420, y: 1850 - jy, s: 1.6, t, gorro: 1, expr: on ? 'happy' : 'angry', armR: [2.4, 0.1], armL: [0.95, -1.9], talk: 0.5, noShadow: true, blink: false }); }
    else { caramelo(c, 850, 1850 - 30 * Math.abs(Math.sin(t * 7)), 1.25, { t: t + 1, expr: on ? 'happy' : 'smug', gorro: 1, talk: 0.4 }); floco(c, 400, 1850 - jy, 1.3, { t: t + 1, arma: 1, expr: 'angry', talk: 0.4, rot: on ? 0.12 * Math.exp(-h * 2) : -0.1 * f }); if (h > -0.1 && h < 0.5) { const q = clamp((h + 0.1) / 0.3); c.globalAlpha = 1 - clamp((h - 0.2) / 0.3); c.strokeStyle = '#fff'; c.lineWidth = 60 * (1 - q * 0.6); c.lineCap = 'round'; c.beginPath(); c.arc(420, 1500, 560, -2.4, -2.4 + 2.6 * easeOut(q)); c.stroke(); c.globalAlpha = 1; } }
    c.restore(); if (on && h < 0.4) { c.globalAlpha = 1 - h / 0.4; estouro(c, 620, 1050, 260 + 800 * h, '#fff', n === 1 ? OU : '#8adcff'); c.globalAlpha = 1; }
    for (let i = 0; i < 40; i++) blob(c, (i * 197 + t * 120) % 1200 - 60, (i * 131 + t * 420) % 2000 - 40, 7 + i % 7, 7 + i % 7, '#fff', 3);
    logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.85 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) { ['#bfe6fa', '#e2f5ff', '#ffffff'].forEach((col, j) => { const q = easeOut(clamp(fim * 1.3 - j * 0.12)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + j * 0.2, d = lerp(1500, 260 - j * 60, q); blob(c, 540 + Math.cos(a) * d * 0.75, 960 + Math.sin(a) * d * 1.1, 330 + 30 * Math.sin(i * 3 + t * 6), 330, col, 0); } if (q > 0.85) { c.globalAlpha = clamp((q - 0.85) / 0.13); c.fillStyle = col; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } }); }
    vignette(c, 0.25); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
