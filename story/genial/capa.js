// capa.js: abertura de 3 s de PEIDÃO GENIAL. O quadro 0 já é a capa pronta; depois a lâmpada acende, o gás estoura e a nuvem fecha a tela
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, easeOut, shake, speedLines, vignette, txt, rrect, blob, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { jato } from '../heroi/pumlib.js';
import { VM, OU, EL, G1, G2, G3, fofa, trovao, feijao, lampada, raio, vulcao, lata, turbo, carteira, pacoca, fedorao } from '../heroi/genlib.js';
const EP = ['', ['A PROVA', '#2a7a5a', '#4ab080'], ['O EXPERIMENTO', '#1c7a9a', '#4ac0d8'], ['A FEIRA', '#d8562a', '#ff9a4a'], ['O APAGÃO', '#1a2060', '#3a4aa8'], ['O CONTRATO', '#1f5a3a', '#3a9a5a'], ['A FÁBRICA', '#5a3a7a', '#8a6ab0'], ['FUI EU', '#c82a4a', '#ff7a8a']];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75, [nome, c1, c2] = EP[n], lab = n < 7 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`;
  const logo = (t, h) => { const p = 1 + 0.025 * Math.sin(t * 9) + (h > 0 ? 0.12 * Math.exp(-h * 6) : 0); c.save(); c.translate(540, 336); c.scale(p * 0.94, p * 0.94); c.rotate(-0.03 + (h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0)); fofa(c, -430, 210, 84, { t, id: 2 }); [['PEIDÃO', 250, '#fff', -130], ['GENIAL', 270, OU, 104]].forEach(([s, z, col, y]) => { txt(c, s, 6, y + 10, z, OL, { stroke: 56 }); txt(c, s, 0, y, z, col, { stroke: 34 }); }); const l = 150 + lab.length * 25; rrect(c, -l / 2, 256, l, 84, 42, VM, 10); txt(c, lab, 0, 300, 60, '#fff', { stroke: 0 }); c.restore(); };
  const fundo = (t, h) => { const on = h > 0, q = on ? easeOut(clamp(h / 1.3)) : 0, ex = on ? 'shock' : 'smug', P = (who, x, y, s, o = {}) => A(who, Object.assign({ x, y, s, t: t + 1, talk: on ? 0.8 : 0.3, noShadow: true, blink: false }, o)); c.save(); c.translate(780 + q * 60, 1560 - q * 40); c.rotate(q * 0.14 + (on ? 0.04 * Math.sin(h * 30) : 0));
    if (n === 1) { P('valtinho', 20, 80, 2.35, { expr: on ? 'shock' : 'happy', armL: [1.5, 0] }); }
    if (n === 2) { turbo(c, 60, 60, 1.15, t, { on, carga: 0.7 }); P('duda', -90, 160, 1.7, { expr: on ? 'sparkle' : 'happy' }); }
    if (n === 3) { for (const [x, y, s] of [[-200, -130, 1.0], [150, -150, 1.0], [0, 80, 1.7]]) vulcao(c, x, y, s, t, { on }); }
    if (n === 4) { for (let i = 0; i < 4; i++) { rrect(c, -370 + i * 180, -560 + (i % 2) * 130, 160, 900, 6, '#2a3266', 12); for (let a = 0; a < 2; a++) for (let b = 0; b < 8; b++) { c.fillStyle = on ? '#ffe88a' : '#141838'; c.fillRect(-345 + i * 180 + a * 62, -530 + (i % 2) * 130 + b * 82, 40, 48); } } P('duda', 10, 130, 2.0, { expr: on ? 'sparkle' : 'shock' }); }
    if (n === 5) { P('cifrao', 40, 190, 2.0, { expr: on ? 'shock' : 'smug', pose: on ? 'up' : 'fists' }); }
    if (n === 6) fedorao(c, 0, 20, 1.02, { t: t + 1, expr: on ? 'shock' : 'angry', talk: on ? 0.8 : 0.3, up: 1 });
    if (n === 7) { fedorao(c, 0, -120, 0.8, { t: t + 1, expr: on ? 'shock' : 'angry', talk: 0.4 }); P('valtinho', 120, 170, 1.6, { expr: on ? 'happy' : 'sad', armR: [2.6, 0.1] }); P('duda', -120, 200, 1.5, { expr: 'happy' }); } c.restore(); };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 46 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.03 * t, fim = clamp((t - 2.25) / 0.62);
    c.save(); burst(c, t * (on ? 1.6 : 0.5), ...(on ? ['#e8a01a', '#ffe07a'] : [c1, c2]), 540, 1000); if (on) speedLines(c, t, 540, 1050, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960); fundo(t, h); c.restore();
    const g = c.createLinearGradient(0, 1350, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(sh.sx, sh.sy); const jy = on ? 70 * Math.exp(-h * 3) : 0;
    if (on) { jato(c, t, 330, 1760, -0.4, clamp(h * 6), { L: 700, n: 11, v: 2.4 }); jato(c, t, 180, 1760, Math.PI + 0.3, clamp(h * 6) * 0.6, { n: 6 }); } else for (const sd of [-1, 1]) fofa(c, 330 + sd * 230, 1800, 56 + 10 * Math.sin(t * 5), { t, id: sd });
    A('beto', { x: 330, y: 1860 - jy, s: 2.35, t: t + 1, expr: on ? 'happy' : 'determined', talk: on ? 0.7 : 0.2, noShadow: true, blink: false, capacete: 1, luz: on ? 1 : 0.15, pose: on ? 'up' : 'fists' }); if (on) for (let i = 0; i < 3; i++) raio(c, 330, 1080, 330 + Math.cos(i * 2 + 4) * 420, 1080 + Math.sin(i * 2 + 4) * 300, t + i);
    pacoca(c, 900, 1880, 0.92, { t: t + 1, expr: on ? 'dead' : 'panic', pregador: on ? 0 : 1, desmaio: on ? clamp((h - 0.2) / 0.2) : 0 }); c.restore();
    if (on && h < 0.7) trovao(c, h, 640, 1450, { R: 420, d: 0.4, f: 0.12 }); if (on) sparkles(c, t, 540, 900, 520, 12);
    logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.85 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) trovao(c, fim * 0.9, 540, 1250, { R: 1500, d: 0.85, f: 9 });
    vignette(c, 0.25); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
