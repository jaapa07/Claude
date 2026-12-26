// capa.js: abertura de 3 s de O GUERREIRO PELUDO. O quadro 0 já é a capa pronta; depois o pelo amarra o monstro do episódio e fecha a tela
import { loadFonts } from '../engine/stage.js';
import { W, H, OL, clamp, lerp, easeOut, cam, shake, speedLines, vignette, txt, rrect, blob, sparkles } from '../heroi/anime.js';
import { burst, kit } from '../heroi/tatlib.js';
import { estouro } from '../heroi/natlib.js';
import { P1, P2, VM, OU, tufo, claudio, pulga, piolho, tesoura, ralo, cera, secador, peruca, mecha, voltas, laco } from '../heroi/pellib.js';
const EP = ['', ['O NÓ', '#1a7ac8', '#4ab8f0'], ['O TESOURÃO', '#7a3ac8', '#b07af0'], ['OS PIOLHOS', '#2a8a4a', '#6ad06a'], ['O RALO', '#1c7a8a', '#5ad0d8'], ['A CERA', '#d83a8a', '#ff9ac8'], ['PELADO', '#e8641a', '#ffb03a'], ['O ÚLTIMO FIO', '#c82a3a', '#ff7a3a']];
export async function capa(n) {
  const c = document.getElementById('film').getContext('2d'), { A } = kit({ c, T: { lines: [] }, TK: () => 0, w: () => 0, L0: () => 0, L1: () => 0, at: () => {} }, { drain: () => 0 }), G = 0.75, [nome, c1, c2] = EP[n], nu = n > 5;
  const logo = (t, h) => { const p = 1 + 0.025 * Math.sin(t * 9) + (h > 0 ? 0.12 * Math.exp(-h * 6) : 0); c.save(); c.translate(540, 300); c.scale(p, p); c.rotate(-0.03 + (h > 0 ? 0.03 * Math.sin(t * 20) * Math.exp(-h) : 0)); [['O GUERREIRO', 172, '#fff', -142], ['PELUDO', 290, OU, 104]].forEach(([s, z, col, y]) => { txt(c, s, 6, y + 10, z, OL, { stroke: 56 }); txt(c, s, 0, y, z, col, { stroke: 34 }); }); const l = 150 + (n < 7 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`).length * 25; rrect(c, -l / 2, 262, l, 84, 42, VM, 10); txt(c, n < 7 ? `EP ${n} · ${nome}` : `FINAL · ${nome}`, 0, 306, 60, '#fff', { stroke: 0 }); laco(c, 432, 218, 0.72, VM, { rot: 0.25 }); c.restore(); };
  const vil = (t, h) => { const on = h > 0, k = on ? clamp(h / 0.45) : 0, o = { t: t + 1, talk: on ? 0.8 : 0.35, expr: on ? 'shock' : 'angry', rot: on ? 0.08 * Math.sin(h * 12) * Math.exp(-h * 0.6) : 0.012 * Math.sin(t * 6) }, V = (x, y, w, hh, z = {}) => voltas(c, x, y, w, hh, k, Object.assign({ n: 5, ls: 1.5 }, z));
    if (n === 1) { A('ogro', { x: 760, y: 1590, s: 2.05, t: t + 1, expr: on ? 'shock' : 'angry', talk: o.talk, blink: false, noShadow: true, pose: on ? 'up' : 'point', flip: true }); V(760, 1230, 285, 190); }
    if (n === 2) { tesoura(c, 750, 1560, 1.55, { ...o, preso: k > 0.7, corta: !on, expr: on ? 'shock' : 'smug' }); }
    if (n === 3) { for (let i = 0; i < 6; i++) piolho(c, 470 + (i % 3) * 230, 1330 + Math.floor(i / 3) * 210 - (on ? 40 * Math.abs(Math.sin(h * 9 + i)) : 0), 1.05, { ...o, id: i, cartola: i === 1, faixa: i === 1, up: 1 }); V(720, 1390, 360, 120, { n: 3, lw: 40 }); }
    if (n === 4) { ralo(c, 740, 1570, 1.6, { ...o, boca: on ? 1 : 0.8, up: 1 }); V(740, 1200, 340, 110, { n: 3, lw: 40, laco: 1 }); }
    if (n === 5) { cera(c, 790, 1570, 1.3, { ...o, up: on, expr: on ? 'shock' : 'smug' }); V(790, 1290, 240, 150); }
    if (n === 6) { secador(c, 720, 1570, 1.4, { ...o, vento: !on, vel: 3 }); V(720, 1310, 185, 170, { col: VM, lw: 24, n: 7 }); }
    if (n === 7) { peruca(c, 540, 1480, 1.62, { ...o, up: 1, laco: k > 0.7 ? 1 : 0 }); } };
  window.TOTAL = 3; window.CHUNKS = [];
  window.seek = t => { const h = t - G, on = h > 0, sh = on ? shake(t, 46 * Math.exp(-h * 3)) : { sx: 0, sy: 0 }, z = 1 + 0.03 * t, fim = clamp((t - 2.3) / 0.62);
    c.save(); burst(c, t * (on ? 1.6 : 0.5), ...(on ? [VM, OU] : [c1, c2]), 540, 1000); if (on) speedLines(c, t, 540, 1050, 'rgba(255,255,255,0.45)', 50, 430);
    c.save(); c.translate(540 + sh.sx, 960 + sh.sy); c.scale(z, z); c.translate(-540, -960); vil(t, h); c.restore();
    const g = c.createLinearGradient(0, 1350, 0, H); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,0.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const jy = 50 * Math.abs(Math.sin(clamp(t / 0.45) * Math.PI)); c.save(); c.translate(sh.sx, sh.sy); const hx = n === 7 ? 540 : 330;
    if (on && !nu) for (let i = 0; i < 4; i++) mecha(c, hx + 60, 1480 + i * 50, [0, 640, 650, 560, 540, 660][n], 1180 + i * 90, t, { k: clamp(h / 0.16), id: i, lw: 40, amp: 40, ponta: 0 });
    if (!nu) tufo(c, hx, 1870 - jy, 1.42, { t: t + 1, expr: 'angry', pose: on ? 'point' : 'up', solta: on ? 0.9 : 0.75, talk: 0.5, pulga: n !== 3, fofo: n === 5 }); if (n === 3) pulga(c, 830, 1870 - jy, 1.15, { t: t + 1, capa: 1, expr: 'angry', up: 1, talk: 0.4 });
    if (nu) { if (n === 7) claudio(c, hx, 1560 - jy, on ? 720 : 420, t, { lw: 22, col: OU, brilho: 1 }); A('pelado', { x: hx, y: 1880 - jy, s: 1.75, t: t + 1, cueca2: n === 7, claudio: n === 7 ? 0 : 1, expr: 'angry', yell: 0.5, pose: 'hips', noShadow: true, blink: false }); if (n === 6) { const P = 26; for (let i = 0; i < 2; i++) mecha(c, hx + (i ? 120 : -120), 1660 - jy, on ? 720 : hx + (i ? 260 : -230), on ? 1300 : 1300, t, { col: VM, lw: P, amp: 50, id: i, ponta: 0 }); } pulga(c, 900, 1870, 0.72, { t: t + 1, expr: on ? 'happy' : 'smug', up: on, talk: 0.4 }); }
    c.restore(); if (on && h < 0.4) { c.globalAlpha = 1 - h / 0.4; estouro(c, 680, 1200, 240 + 800 * h, '#fff', OU); c.globalAlpha = 1; } if (on) sparkles(c, t, 540, 900, 520, 14);
    logo(t, h); if (h > -0.02 && h < 0.13) { c.globalAlpha = 0.85 * (1 - clamp(h / 0.13)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (fim > 0) for (let i = 0; i < 34; i++) { const y = -20 + i * 60, k = easeOut(clamp(fim * 1.7 - (i * 13 % 34) / 34 * 0.6)); if (k > 0) { const sd = i % 2 ? 1 : -1; mecha(c, sd < 0 ? -160 : 1240, y, sd < 0 ? -160 + 1500 * k : 1240 - 1500 * k, y + 30, t, { lw: 84, amp: 60, id: i * 1.7 }); } }
    vignette(c, 0.25); c.restore(); };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"'); window.seek(0); window.READY = true; }
