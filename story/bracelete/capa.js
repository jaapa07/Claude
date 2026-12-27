// capa.js: abertura de 3 s de O BRACELETE DA VOVÓ. O quadro 0 já é a capa pronta; depois o guizo toca, o bracelete brilha e a lã fecha a tela
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, easeOut, shake, speedLines, vignette, txt, rrect, blob, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { fio } from '../heroi/natlib.js';
import { RS, RC, OU, VI, ponto, pompom, genoveva, bracelete, artefato, chinelo, casaco, coroa, bolo, caixa, cofre, apagador, fuba, barata, espelho, jacare, geladeira } from '../heroi/bralib.js';
const EP = ['', ['A HERANÇA', '#6a2a9a', '#b86ae0'], ['O COFRE', '#3a2a8a', '#8a6ae0'], ['O CHINELO', '#3a5a2a', '#9ac04a'], ['OS ÓCULOS', '#1a2a6a', '#5a6ad8'], ['A DENTADURA', '#0f6a8a', '#5ad0d8'], ['A COLHER DE PAU', '#1f4a8a', '#7ac8f0'], ['A FESTA', '#5a1080', '#e04ac0'], ['O BOLO DE FUBÁ', '#7a8498', '#c8d0dc'], ['O CASACO', '#1a3a9a', '#5a9af0'], ['O REI', '#b8206a', '#ffb03a']];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75, [nome, c1, c2] = EP[n], lab = n < 10 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`;
  // etiqueta de crochê com o nome da série
  const logo = (t, h) => { const p = 1 + (h > 0 ? 0.1 * Math.exp(-h * 5) : 0.012 * Math.sin(t * 7)); c.save(); c.translate(540, 330); c.scale(p, p); c.rotate(-0.025 + (h > 0 ? 0.04 * Math.sin(h * 22) * Math.exp(-h * 2) : 0)); rrect(c, -480, -236, 960, 440, 70, RS, 20); c.save(); c.beginPath(); c.roundRect(-480, -236, 960, 440, 70); c.clip(); ponto(c, -486, -240, 980, 450, 'rgba(150,25,90,0.3)', 48, 8); c.restore(); c.setLineDash([30, 22]); c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(-452, -208, 904, 384, 50); c.stroke(); c.setLineDash([]); for (const [a, b, col] of [[-476, -230, OU], [476, -230, '#5ac8c0'], [-476, 196, '#5ac8c0'], [476, 196, OU]]) pompom(c, a, b, 48, col, t); txt(c, 'O BRACELETE', 0, -112, 168, '#fff', { stroke: 40 }); txt(c, 'DA VOVÓ', 0, 92, 186, OU, { stroke: 40 }); const l = 130 + lab.length * 27; rrect(c, -l / 2, 190, l, 88, 44, '#2a1a4a', 11); txt(c, lab, 0, 236, 62, '#fff', { stroke: 0 }); c.restore(); };
  const fundo = (t, h) => { const on = h > 0, q = on ? easeOut(clamp(h / 1.2)) : 0, tt = t + 1, tk = on ? 0.8 : 0.3, P = (who, x, y, s, o = {}) => A(who, Object.assign({ x, y, s, t: tt, talk: tk, noShadow: true, blink: false }, o)); c.save(); c.translate(790 + 20 * q, 1500); c.rotate(on ? 0.05 * Math.sin(h * 26) * Math.exp(-h) + 0.04 * q : 0);
    if (n === 1) P('murilo', 0, 60, 2.2, { expr: on ? 'shock' : 'happy', pose: on ? 'face' : 'point', flip: false });
    if (n === 2) cofre(c, -10, -200, 0.62, tt, { n: 0, k: on ? 0.25 * q : 0, gira: q * 2 });
    if (n === 3) barata(c, 0, 40, 0.92, { t: tt, expr: on ? 'panic' : 'angry', asas: 1, talk: tk });
    if (n === 4) espelho(c, 0, 60, 0.95, { t: tt, expr: on ? 'shock' : 'neutral', racha: on ? 1 : 0, talk: tk });
    if (n === 5) { jacare(c, -30, 60, 0.95, { t: tt, expr: on ? 'shock' : 'angry', abre: 0.7 }); }
    if (n === 6) geladeira(c, 0, 80, 1.0, { t: tt, expr: 'angry', up: 1, talk: tk, aberta: 1 });
    if (n === 7) { if (on) apagador(c, 0, 80, 0.92, { t: tt, expr: 'angry', talk: 0.8, up: 1 }); else P('alan', 0, 60, 2.2, { expr: 'smug', pose: 'open' }); }
    if (n === 8) { bolo(c, 30, -430, 1.35, { velho: 1 }); P('marina', 60, 170, 1.55, { expr: on ? 'sparkle' : 'determined', pose: 'up' }); }
    if (n === 9) { apagador(c, 40, 60, 0.95, { t: tt, expr: on ? 'shock' : 'angry', talk: tk, up: 1 }); }
    if (n === 10) { P('vo', 0, 60, 2.2, { expr: 'happy', pose: 'open' }); } c.restore(); };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 40 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.03 * t, fim = clamp((t - 2.2) / 0.62);
    c.save(); burst(c, t * (on ? 1.5 : 0.4), ...(on ? ['#d8307a', '#ffb0d8'] : [c1, c2]), 540, 1100); if (on) speedLines(c, t, 540, 1100, 'rgba(255,255,255,0.45)', 50, 440);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960); fundo(t, h); c.restore();
    const g = c.createLinearGradient(0, 1400, 0, H); g.addColorStop(0, 'rgba(20,6,40,0)'); g.addColorStop(1, 'rgba(20,6,40,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(sh.sx, sh.sy); const jy = on ? 80 * Math.sin(clamp(h / 0.5) * Math.PI) : 0, sem = n === 7;
    A('davi', { x: 320, y: 1840 - jy, s: 2.3, t: t + 1, expr: on ? (sem ? 'shock' : 'sparkle') : ['', 'panic', 'shock', 'determined', 'smug', 'dead', 'determined', 'happy', 'neutral', 'angry', 'happy'][n], talk: on ? 0.7 : 0.2, noShadow: true, blink: false, pose: on ? 'up' : 'hips', sem: sem || n === 8 ? 1 : 0, coroa: n === 10 ? 1 : 0, oculos: n === 4 ? 1 : 0, luz: on ? 1 : 0 });
    // o bracelete em primeiro plano (no 7 ele está apagado)
    bracelete(c, 800, 1690 - jy * 0.6, 0.86 + (on ? 0.1 * Math.exp(-h * 4) : 0), t + 1, { la: sem || (n === 8 && !on) ? 1 : 0, luz: on && !sem ? 0.9 : 0.35, rot: on ? 0.16 * Math.sin(h * 24) * Math.exp(-h * 1.6) : 0.02 * Math.sin(t * 4), talk: on ? Math.abs(Math.sin(t * 14)) : 0, n: n > 1 ? [0, 0, 0, 1, 2, 3, 4, 0, 0, 4, 5][n] : null, g: { expr: on ? 'happy' : 'smug', up: on } });
    if (n === 3) chinelo(c, on ? 200 + 900 * q2(h) : 150, 1180 - (on ? 260 * Math.sin(h * 2) : 0), 0.8, { rot: on ? t * 14 : 0.3 }); if (n === 9) casaco(c, 130, 1690, 0.9, { m: 2, rot: -0.12 }); c.restore();
    if (on) for (let i = 0; i < 6; i++) { const q = clamp(h * 0.95 - i * 0.12); if (q > 0 && q < 1) { c.globalAlpha = 1 - q; txt(c, 'PLIM!', 800 + Math.cos(i * 1.1 + 2.4) * 640 * q, 1500 - (0.35 + (i % 3) * 0.4) * 760 * q, 84, [OU, '#fff', RC][i % 3], { stroke: 22 }); c.globalAlpha = 1; } } if (on) sparkles(c, t, 700, 1400, 460, 14);
    logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.8 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) for (let i = 0; i < 9; i++) { const q = clamp(fim * 1.7 - i * 0.075); if (q <= 0) continue; const y = 90 + i * 220, x0 = i % 2 ? W + 160 : -160, x1 = i % 2 ? -160 : W + 160, x = lerp(x0, x1, easeOut(q)), col = [RS, OU, '#5ac8c0', VI][i % 4]; fio(c, [[x0, y], [x, y]], 236, col, 16); c.save(); c.beginPath(); c.rect(Math.min(x0, x), y - 118, Math.abs(x - x0), 236); c.clip(); ponto(c, -200, y - 118, 1500, 236, 'rgba(60,10,60,0.22)', 66, 11); c.restore(); }
    vignette(c, 0.22); c.restore(); };
  const q2 = h => clamp(h / 1.1);
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
