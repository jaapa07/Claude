// capa.js: abertura de 3 s de GRILO, O CRAQUE. O quadro 0 já é a capa pronta; ele chuta, a bola pega fogo verde e vem fechar a tela
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, easeOut, shake, speedLines, vignette, txt, rrect, blob, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { VE, AM, RX, VER, AZU, bola, trave, cabra, luva, embrulho, taca, luar, varal } from '../heroi/gollib.js';
const EP = ['', ['VAI PARA O GOL', '#e8762a', '#ffb86a', 'grilo'], ['O GOL SILENCIOSO', '#1c7a9a', '#4ac0d8', 'grilo'], ['A PENEIRA', '#5a2ab0', '#a87af0', 'grilo'], ['O BANCO', '#2f6ac8', '#8ad4ff', 'griloT'], ['O COFRINHO', '#d84a90', '#ffb0d8', 'griloC'], ['SÓ MAIS UM DRIBLE', '#7a1420', '#d8404a', 'griloC'], ['O NÚMERO TRINTA', '#1a2060', '#4a5ab8', 'grilo'], ['DE LUZ ACESA', '#c8861a', '#ffd86a', 'grilo'], ['A COPA DO PLANETA', '#1a4a9a', '#4a90e8', 'griloS'], ['A DEFESA NÚMERO 30', '#a81a50', '#ff6aa0', 'griloS']];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75, [nome, c1, c2, eu] = EP[n], lab = n < 10 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`;
  const logo = (t, h) => { const p = 1 + 0.025 * Math.sin(t * 9) + (h > 0 ? 0.12 * Math.exp(-h * 6) : 0); c.save(); c.translate(540, 350); c.scale(p, p); c.rotate(-0.03 + (h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0)); [['GRILO', 330, VE, -90], ['O MENOR CRAQUE DO MUNDO', 84, '#fff', 130]].forEach(([s, z, col, y], i) => { txt(c, s, 6, y + 10, z, OL, { stroke: i ? 34 : 60 }); txt(c, s, 0, y, z, col, { stroke: i ? 24 : 36 }); }); const l = Math.min(960, 130 + lab.length * 25); rrect(c, -l / 2, 206, l, 84, 42, VER, 10); txt(c, lab, 0, 250, 58, '#fff', { stroke: 0 }); c.restore(); };
  const fundo = (t, h) => { const on = h > 0, q = on ? easeOut(clamp(h / 1.2)) : 0, P = (who, x, y, s, o = {}) => A(who, Object.assign({ x, y, s, t: t + 1, expr: on ? 'shock' : 'smug', talk: on ? 0.8 : 0.3, noShadow: true, blink: false }, o)); c.save(); c.translate(780 + 50 * q, 1560); c.rotate(0.12 * q + (on ? 0.03 * Math.sin(h * 30) : 0));
    if (n === 1) { trave(c, 0, 60, 0.95, { pau: 1, fura: q }); P('jorjao', 30, 110, 1.75, { pose: 'point' }); }
    if (n === 2) cabra(c, -40, 90, 1.75, { t: t + 1, expr: on ? 'shock' : 'angry' });
    if (n === 3) { P('olga', 90, 60, 2.0, { expr: on ? 'happy' : 'angry', pose: 'hips' }); }
    if (n === 4) { P('treinador', 60, 90, 1.95, { pose: on ? 'up' : 'hips' }); }
    if (n === 5) { c.save(); c.translate(20, -330); blob(c, 0, 0, 230, 190, '#ff8ac0', 18); blob(c, 0, 30, 76, 56, '#ffc0e0', 13); for (const s of [-1, 1]) { blob(c, s * 26, 30, 11, 17, OL, 0); blob(c, s * 96, -40, 20, on ? 30 : 22, OL, 0); } rrect(c, -60, -176, 120, 20, 8, OL, 0); for (let i = 0; i < 5; i++) blob(c, -20 + (i - 2) * 70, -260 - 60 * Math.abs(Math.sin(t * 4 + i)), 34, 34, AM, 10); c.restore(); }
    if (n === 6 || n === 9) P('brutamonte', 40, 330, 1.5, { expr: on ? 'shock' : 'angry', pose: 'hips' });
    if (n === 7) { P('pai', 40, 140, 2.0, { expr: 'sad', chapeu: 0 }); embrulho(c, 0, -110, 0.9); }
    if (n === 8) { P('pai', 130, 80, 1.7, { expr: 'happy', chapeu: 0 }); P('jorjaoS', -90, 150, 1.35, { expr: 'happy', luvas: 1, pose: 'up' }); }
    if (n === 10) { P('brutamonte', 60, 230, 1.35, { expr: on ? 'panic' : 'angry' }); taca(c, -10, 260, 1.15, t); } c.restore(); };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 46 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.03 * t, fim = clamp((t - 2.2) / 0.6);
    c.save(); burst(c, t * (on ? 1.6 : 0.5), ...(on ? ['#1f8a4a', VE] : [c1, c2]), 540, 1050); if (on) speedLines(c, t, 540, 1050, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960); fundo(t, h); c.restore();
    const g = c.createLinearGradient(0, 1350, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.45)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(sh.sx, sh.sy);
    const pre = clamp((t - 0.45) / 0.3), pulo = on ? 120 * Math.sin(clamp(h / 0.9) * Math.PI) : 0;
    A(eu, { x: 330, y: 1850 - pulo, s: 3.6, t: t + 1, expr: on ? 'happy' : 'determined', talk: on ? 0.7 : 0.2, noShadow: true, blink: false, luvas: n === 10 || n === 7 ? 1 : 0, pose: on ? 'up' : 'hips', legR: on ? [1.6, 0] : [0.08 - 0.9 * pre, 0], lean: on ? -0.2 : 0.12 * pre });
    if (!on) bola(c, 610, 1800, 78, t * 2); else if (!fim) { const q = clamp(h / 1.4), a = -1.2 + q * 5; bola(c, 540 + 360 * Math.cos(a), 1180 + 330 * Math.sin(a), 84, t * 14, { fogo: 1, t, dir: a - 1.57, cf: VE }); } c.restore();
    if (on) sparkles(c, t, 540, 1000, 520, 12); logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.85 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) bola(c, 540, lerp(1180, 960, fim), 84 + 1500 * fim ** 2.2, t * 6, { fogo: fim < 0.7 ? 1 : 0, t, dir: 1.57, cf: VE });
    vignette(c, 0.25); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
