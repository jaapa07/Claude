// capa.js: abertura de 3 s de O GUERREIRO TROVOADA. O quadro 0 já é a capa pronta; depois o trovão varre o monstro e a nuvem fecha a tela
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, easeOut, shake, speedLines, vignette, txt, rrect, blob, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { VM, OU, G1, G2, G3, fofa, jato, trovao, zeca, canario, arbusto, repolho, nariz, lula, rolha, maquina } from '../heroi/pumlib.js';
const EP = ['', ['A MOITA', '#1a7ac8', '#4ab8f0'], ['O REPOLHO', '#7a3ac8', '#b07af0'], ['O NARIZ', '#1c8a7a', '#5ad8c0'], ['A LULA', '#1a5ab8', '#4a9af0'], ['A ROLHA', '#d83a6a', '#ff8ab0'], ['O SILENCIOSO', '#3a2a7a', '#6a5ac8'], ['O ÚLTIMO TROVÃO', '#c82a2a', '#ff7a3a']];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75, [nome, c1, c2] = EP[n], lab = n < 7 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`;
  const logo = (t, h) => { const p = 1 + 0.025 * Math.sin(t * 9) + (h > 0 ? 0.12 * Math.exp(-h * 6) : 0); c.save(); c.translate(540, 300); c.scale(p, p); c.rotate(-0.03 + (h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0)); fofa(c, 420, -190, 90, { t, id: 1 }); fofa(c, -430, 220, 84, { t, id: 2 }); [['O GUERREIRO', 172, '#fff', -142], ['TROVOADA', 236, G2, 96]].forEach(([s, z, col, y]) => { txt(c, s, 6, y + 10, z, OL, { stroke: 56 }); txt(c, s, 0, y, z, col, { stroke: 34 }); }); const l = 150 + lab.length * 25; rrect(c, -l / 2, 242, l, 84, 42, VM, 10); txt(c, lab, 0, 286, 60, '#fff', { stroke: 0 }); c.restore(); };
  const vil = (t, h) => { const on = h > 0, q = on ? easeOut(clamp(h / 1.3)) : 0, ex = on ? 'shock' : 'angry', o = { t: t + 1, talk: on ? 0.8 : 0.35, expr: ex, up: 1 }; c.save(); c.translate(q * 90, -q * 60); c.translate(740, 1500); c.rotate(q * 0.22 + (on ? 0.05 * Math.sin(h * 30) : 0.012 * Math.sin(t * 6)));
    if (n === 1) for (const [x, y, s, i] of [[-240, -240, 1.1, 1], [170, -260, 1.1, 2], [0, 40, 1.9, 0]]) arbusto(c, x + q * x * 0.5, y - q * 120, s, { ...o, id: i, pelada: on && h > 0.3 });
    if (n === 2) repolho(c, 0, 60, 1.3, o); if (n === 3) nariz(c, 30, 60, 1.25, { ...o, puxa: 0.9, cor: on ? '#b8c84a' : undefined, lagrima: on });
    if (n === 4) lula(c, 0, 120, 1.25, { ...o, expr: on ? 'shock' : 'smug' }); if (n === 5) { A('general', { x: 60, y: 90, s: 2.1, t: t + 1, expr: ex, talk: o.talk, noShadow: true, blink: false, armL: [1.3, -0.4] }); rolha(c, -230 + q * 500, -500 - q * 500, 1.25, -0.2 + h * (on ? 9 : 0)); }
    if (n === 6) A('ninja', { x: 60, y: 90, s: 2.2, t: t + 1, expr: on ? 'shock' : 'smug', talk: 0, noShadow: true, blink: false, pose: on ? 'up' : 'look' });
    if (n === 7) { maquina(c, 100, 60, 1.15, t, { on: !on, quebra: on }); A('general', { x: -40, y: 120, s: 1.75, t: t + 1, expr: ex, talk: o.talk, noShadow: true, blink: false, pose: on ? 'up' : 'hips' }); } c.restore(); };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 46 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.03 * t, fim = clamp((t - 2.25) / 0.62);
    c.save(); burst(c, t * (on ? 1.6 : 0.5), ...(on ? [G3, G1] : [c1, c2]), 540, 1000); if (on) speedLines(c, t, 540, 1050, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960); vil(t, h); c.restore();
    const g = c.createLinearGradient(0, 1350, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(sh.sx, sh.sy); const jy = on ? 60 * Math.exp(-h * 3) : 0, inc = on ? 0.3 * Math.exp(-h * 5) : 0.12 + 0.18 * clamp(t / G);
    if (on) { jato(c, t, 420, 1700, -0.45, clamp(h * 6), { L: 700, n: 12, s: 1.0, v: 2.4 }); jato(c, t, 180, 1720, Math.PI + 0.3, clamp(h * 6) * 0.6, { n: 6 }); } else for (const sd of [-1, 1]) fofa(c, 300 + sd * 250, 1760, 56 + 10 * Math.sin(t * 5), { t, id: sd });
    zeca(c, 310, 1870 - jy, 1.3, { t: t + 1, expr: on ? 'happy' : 'angry', iris: '#7aa81a', pose: on ? 'up' : 'forca', talk: 0.5, incha: inc, treme: on ? 0 : 0.6 }); canario(c, 880, 1870, 1.0, { t: t + 1, desmaio: on ? clamp((h - 0.2) / 0.2) : 0, expr: 'shock', talk: 0.3 }); c.restore();
    if (on && h < 0.7) trovao(c, h, 640, 1350, { R: 420, d: 0.4, f: 0.12 }); if (on) sparkles(c, t, 540, 900, 520, 12);
    logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.85 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) trovao(c, fim * 0.9, 540, 1250, { R: 1500, d: 0.85, f: 9 });
    vignette(c, 0.25); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
