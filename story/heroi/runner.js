// runner.js: the page runner of an episode. film.html calls run({ ep, title, shots: ctx => {...}, end: { big, sub } })
import { chunkCaptions, loadFonts } from '../engine/stage.js';
import { W, H, OL, CAST, clamp, lerp, ease, easeOut, talker, subtitle, txt, rrect, poly } from './anime.js';
export async function run(cfg) {
  const canvas = document.getElementById('film'), c = canvas.getContext('2d');
  const T = window.TIMING, TK = talker(T);
  const bare = s => s.toLowerCase().replace(/[^\p{L}0-9]/gu, '');
  const w = (li, word, n = 0) => { let k = 0; for (const x of T.lines[li].words) if (bare(x.w) === bare(word) && k++ === n) return x.s; throw new Error(`"${word}" not in line ${li}: ${T.lines[li].text}`); };
  const L0 = i => T.lines[i].words[0].s, L1 = i => T.lines[i].end;
  const HY = (y, s = 1, chibi = 0) => y - lerp(437, 263, chibi) * s;
  const SH = [], at = (t0, f) => SH.push([t0, f]);
  const ctx = { c, canvas, T, TK, w, L0, L1, HY, at, K: CAST };
  cfg.shots(ctx);
  SH.sort((a, b) => a[0] - b[0]);
  const tF = cfg.freezeAt(ctx);
  const CHUNKS = chunkCaptions(T); window.CHUNKS = CHUNKS; window.TOTAL = Math.ceil(tF + (cfg.tail || 4.6));
  const LOGO = () => { c.save(); c.globalAlpha = 0.92; rrect(c, 36, 96, 600, 92, 20, 'rgba(14,12,24,0.78)', 0); txt(c, cfg.title || 'O HERÓI QUE SÓ QUERIA UM EMPREGO', 336, 128, 34, '#ffcc33', { stroke: 0 }); txt(c, cfg.ep, 336, 166, 24, '#ffffff', { stroke: 0, font: '"JetBrains Mono"' }); c.restore(); };
  const frame = t => { let i = 0; while (i + 1 < SH.length && t >= SH[i + 1][0]) i++; c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); SH[i][1](t, t - SH[i][0]); c.restore(); };
  window.seek = t => {
    if (t >= tF && cfg.end.credits) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const k = clamp((t - tF) / 0.3); c.save(); c.globalAlpha = k; txt(c, cfg.end.big, 540, 760, 220, '#ffffff', { stroke: 0 }); cfg.end.credits.forEach((s, i) => txt(c, s, 540, 1000 + i * 64 - (t - tF) * 40, 40, i % 2 ? '#ffcc33' : '#bbbbbb', { stroke: 0, font: '"JetBrains Mono"' })); c.restore(); return; }
    if (t >= tF) {
      frame(tF + 0.01); if (cfg.end.sepia !== false) { c.save(); c.filter = 'sepia(0.85) contrast(1.15) saturate(1.2)'; c.drawImage(canvas, 0, 0); c.restore(); } LOGO();
      const k = easeOut(clamp((t - tF - 0.25) / 0.45)); c.save(); c.translate(lerp(-900, 0, k), 0);
      c.font = '700 110px Oswald'; const bw = c.measureText(cfg.end.big).width + 120;
      poly(c, [[40, 1430], [40 + bw, 1430], [140 + bw, 1520], [40 + bw, 1610], [40, 1610]], cfg.end.color || '#f2c230', 10); txt(c, cfg.end.big, 40 + bw / 2, 1522, 110, OL, { stroke: 0 }); c.restore();
      const k2 = clamp((t - tF - 0.9) / 0.4); c.save(); c.globalAlpha = k2; (Array.isArray(cfg.end.sub) ? cfg.end.sub : [cfg.end.sub]).forEach((s, i) => txt(c, s, 540, 1700 + i * 70, 54, '#ffffff', { stroke: 10 })); c.restore();
      return; }
    frame(t); LOGO();
    const ch = CHUNKS.find(x => t >= x.s && t < x.e); if (ch) subtitle(c, ch, T.lines[ch.li].voice);
  };
  await loadFonts(); await document.fonts.load('700 40px "JetBrains Mono"');
  window.seek(0); window.READY = true;
}
