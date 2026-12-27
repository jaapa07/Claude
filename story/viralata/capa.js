// capa.js: abertura de 3 s de VIRA-LATA. O quadro 0 já é a capa pronta; depois o sapato abre a boca, a turma ri e a boca do sapato fecha a tela
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, ease, easeOut, shake, speedLines, vignette, txt, rrect, blob, poly, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { VM, AZ, OU, sapato, pastel, pombo, cavalo, celular, farofa, holofote, gibi } from '../heroi/virlib.js';
const EP = ['', ['O SAPATO COM FOME', '#1b8f88', '#46c4b8'], ['CHEIRO DE PASTEL', '#c8562a', '#ff9a5a'], ['A FESTA', '#2a6ab8', '#5ab4e8'], ['O POMBO', '#8a2f22', '#c85a3a'], ['QUEM RI PRIMEIRO', '#c83a7a', '#ff8ab8'], ['RI DIREITO', '#b8501a', '#ff9a3a'], ['A PIADA ERRADA', '#4a1a7a', '#8a3ac8'], ['AU AU AU', '#33507a', '#6a8ab8'], ['A VOZ', '#2a2458', '#5a4aa8'], ['O PALCO', '#8a1a30', '#d8445a']];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75, [nome, c1, c2] = EP[n], lab = n < 10 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`;
  const logo = (t, h) => { const p = 1 + 0.02 * Math.sin(t * 9) + (h > 0 ? 0.12 * Math.exp(-h * 6) : 0); c.save(); c.translate(540, 330); c.scale(p, p); c.rotate(-0.03 + (h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0)); [['VIRA', 270, '#fff', -120], ['LATA', 290, OU, 126]].forEach(([s, z, col, y], i) => { const x = i ? 60 : -60; txt(c, s, x + 8, y + 12, z, OL, { stroke: 58 }); txt(c, s, x, y, z, col, { stroke: 36 }); }); const l = 130 + lab.length * 27; rrect(c, -l / 2, 286, l, 88, 44, VM, 10); txt(c, lab, 0, 332, 60, '#fff', { stroke: 0 }); c.restore(); };
  const fundo = (t, h) => { const on = h > 0, ri = on ? 0.55 + 0.45 * Math.sin(t * 15) : 0.15, ex = on ? 'happy' : 'smug', P = (who, x, y, s, o = {}) => A(who, Object.assign({ x, y, s, t: t + 1, expr: ex, talk: ri, noShadow: true, blink: false, bob: on ? -26 * Math.abs(Math.sin(t * 9 + x)) : 0 }, o));
    if (n === 1) { P('valentina', 880, 1330, 1.7); P('enrico', 640, 1360, 1.75, { armR: [1.4, 0.1] }); }
    if (n === 2) { for (let i = 0; i < 5; i++) pastel(c, [860, 640, 930, 450, 760][i], [870, 930, 1130, 1090, 1090][i] - (on ? 40 * Math.abs(Math.sin(t * 6 + i)) : 0), 0.85, 0.3 * Math.sin(i + t)); }
    if (n === 3) { cavalo(c, 760, 1430, 1.5, { t, touca: 1, oculos: on ? 1 : 0 }); }
    if (n === 4) { holofote(c, 540, -100, 640, 1500, 460, 0.3); pombo(c, 720, 1130, 2.1, { t: t * (on ? 3 : 1), triste: on ? 0 : 1, talk: on ? 0.8 : 0 }); }
    if (n === 5) { for (let i = 0; i < 4; i++) pombo(c, [560, 860, 640, 930][i], [900, 960, 1180, 1230][i], 0.9, { t: t * 3 + i, talk: ri, flip: i % 2 }); }
    if (n === 6) { holofote(c, 540, -100, 640, 1500, 460, 0.3); P('antenor', 740, 1400, 1.75, { show: 1, pose: on ? 'up' : 'open' }); }
    if (n === 7) { P('falcao', 720, 1400, 1.95, { expr: 'smug', pose: on ? 'open' : 'chin' }); }
    if (n === 8) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) farofa(c, 180 + i * 250 + (r % 2) * 90, 1080 + r * 170, 0.85, { t: t + i + r, coleira: 0, semSombra: 1, expr: ['happy', 'neutral', 'smug', 'shock'][(i + r) % 4], talk: on ? ri : 0 }); }
    if (n === 9) { P('helena', 700, 1370, 1.95, { expr: on ? 'happy' : 'sparkle', armR: [1.0, -1.7], hold: (cc, r) => celular(cc, r[0] + 6, r[1] - 26, 0.2) }); }
    if (n === 10) { holofote(c, 540, -100, 640, 1500, 520, 0.3); P('maeC', 860, 1360, 1.55, { expr: on ? 'happy' : 'sparkle' }); P('enrico', 560, 1340, 1.5, { expr: 'happy' }); } };
  // a boca do sapato: em cima a borracha creme com dentes, embaixo a sola, e as duas se encontram
  const boca = q => { const y1 = lerp(-160, 985, q), y2 = lerp(H + 160, 985, q), D = 9, dw = W / D; for (const [y, s] of [[y1, 1], [y2, -1]]) { const P = [[-40, y - s * 40]]; for (let i = 0; i < D; i++) { const x = i * dw + (s < 0 ? dw / 2 : 0) - (s < 0 ? dw / 2 : 0); P.push([x, y - s * 40], [x + dw / 2, y + s * (i % 2 ? 80 : 110) * (1 - 0.55 * q)], [x + dw, y - s * 40]); } P.push([W + 40, y - s * 40]); poly(c, P, '#fff', 12); c.fillStyle = s > 0 ? VM : '#f4e8cc'; c.fillRect(-20, s > 0 ? -400 : y + 20, W + 40, s > 0 ? y + 380 : H + 400); c.fillStyle = OL; c.fillRect(-20, y - s * 20 - 7, W + 40, 14); } if (q > 0.4) for (const x of [350, 730]) { blob(c, x, y1 - 360, 120, 132, '#fff', 16); blob(c, x + 14, y1 - 330, 50, 58, OL, 0); } };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 40 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.025 * t, fim = clamp((t - 2.25) / 0.6);
    c.save(); burst(c, t * (on ? 1.4 : 0.4), ...(on ? ['#e8a01a', '#ffe07a'] : [c1, c2]), 540, 1050); if (on) speedLines(c, t, 540, 1050, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960 + (n === 7 ? 130 : n === 8 ? 0 : 75)); fundo(t, h); c.restore();
    const g = c.createLinearGradient(0, 1350, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(sh.sx, sh.sy); const jy = on ? 60 * Math.exp(-h * 3) : 0, who = n === 5 ? 'tomasP' : n === 7 ? 'tomasT' : 'tomas', triste = n === 8 || n === 7;
    A(who, { x: 320, y: 1900 - jy, s: 2.45, t: t + 1, expr: on ? (triste ? 'cry' : 'happy') : (triste ? 'sad' : 'smug'), talk: on ? 0.75 : 0.2, noShadow: true, blink: false, pose: on ? 'up' : 'hips' });
    farofa(c, 850, 1870 - (on ? 30 * Math.abs(Math.sin(h * 8)) * Math.exp(-h) : 0), 1.35, { t: t + 1, coleira: n === 1 || n === 8 ? 0 : 1, semSombra: 1, expr: on ? (n === 7 ? 'sad' : 'shock') : (triste ? 'sad' : 'smug'), talk: on ? 0.5 + 0.5 * Math.sin(t * 14) : 0, pata: on ? 1 : 0, velho: 0 });
    sapato(c, 560, 1860 - jy * 1.6, 1.15 + (on ? 0.25 * Math.min(1, h * 4) : 0), { t, boca: on ? 0.55 + 0.45 * Math.abs(Math.sin(h * 8)) : 0.3, rot: on ? 0.08 * Math.sin(t * 16) : 0, cara: 1 }); c.restore();
    if (on) sparkles(c, t, 540, 900, 520, 10);
    logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.8 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    gibi(c); if (fim > 0) boca(ease(fim)); vignette(c, 0.22); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
