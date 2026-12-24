// Desenha os andares das masmorras a partir de uma semente: salas, corredores, enigmas, baús e criaturas.
// O resultado é sempre o mesmo para a mesma semente, então o andar não muda entre uma visita e outra.
import { arDe } from './temas.js';
const dado = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = 29, CX = 14;
/** o: { sem, zonas: [tipo], enigmas: [tipo], tema: { chao, borda, oco }, bando, nv, bau: [itens], chefe, salva } */
export function gera(id, o) {
  const ar = arDe(id, o.tema), enf = ar.enfeite || o.tema.enfeite || ['crystal'], R = dado(o.sem * 7919 + 13), ri = (a, b) => a + (R() * (b - a + 1) | 0), F = o.tema.chao || 's', N = o.zonas.length, zs = o.zonas.map(t => ({ t, h: { lab: 9, ponte: 9, anel: ri(8, 9), sala: ri(6, 8), colunas: ri(7, 9), chefe: 9 }[t], w: { lab: 13, ponte: 13, anel: 13, sala: ri(4, 6) * 2 + 1, colunas: 13, chefe: 13 }[t] }));
  const H = zs.reduce((a, z) => a + z.h, 0) + (N - 1) * 3 + 6, g = Array.from({ length: H }, () => Array(W).fill(' ')), objs = [], deco = [], extras = [], por = (t, x, z, q = {}) => objs.push([{ t, ...q }, x, z]);
  const cava = (x, z, w, h, c = F) => { for (let j = z; j < z + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
  let z = H - 5; cava(CX - 1, z, 3, 5); let baus = [...(o.bau || [])];
  zs.forEach((q, k) => {
    z -= q.h; q.z = z; q.x = CX - (q.w >> 1); cava(q.x, z, q.w, q.h); const E = k < N - 1 ? o.enigmas[k] : null, espelho = E === 'espelho', lados = q.t === 'chefe' ? [] : E === 'braz' || E === 'alav' || E === 'guarda' || espelho ? [0, 1] : E === 'chave' ? [0, 1] : R() < .5 ? [0, 1] : [ri(0, 1)];
    const lv = o.tema.borda === 'T' || o.tema.borda === 'b' ? o.tema.borda : 'W';
    if (q.t === 'anel') cava(q.x + 3, z + 2, q.w - 6, q.h - 4, '#');
    if (q.t === 'ponte') { cava(q.x, z + 3, q.w, 3, '#'); cava(q.x + 1, z + 3, 2, 3, '='); cava(q.x + q.w - 3, z + 3, 2, 3, '='); if (R() < .5) cava(CX - 1, z + 3, 2, 3, '='); }
    if (q.t === 'sala' && q.w > 8) for (const [a, b] of [[1, 1], [q.w - 2, 1], [1, q.h - 2], [q.w - 2, q.h - 2]]) g[z + b][q.x + a] = 'P';
    if (q.t === 'colunas') for (let j = 1; j < q.h - 1; j += 2) for (let i = 1; i < q.w - 1; i += 3) if (Math.abs(q.x + i - CX) > 1 && R() < .8) g[z + j][q.x + i] = 'P';
    if (q.t === 'chefe') for (const [a, b] of [[1, 1], [q.w - 2, 1], [1, q.h - 2], [q.w - 2, q.h - 2], [1, 4], [q.w - 2, 4]]) g[z + b][q.x + a] = 'P';
    if (q.t === 'lab') { // labirinto de paredes baixas, com alguns atalhos
      cava(q.x, z + 1, 13, 7, lv); const v = new Set(), an = (i, j) => { v.add(i + ',' + j); g[z + 1 + j][q.x + i] = F; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => R() - .5)) { const c = i + a, d = j + b; if (c >= 0 && c < 13 && d >= 1 && d < 6 && !v.has(c + ',' + d)) { g[z + 1 + j + b / 2][q.x + i + a / 2] = F; an(c, d); } } }; an(6, 3);
      for (let i = 0; i < 5; i++) { const a = ri(1, 11), b = ri(1, 5); if ((a + b) % 2) g[z + 1 + b][q.x + a] = F; } for (const [a, b] of [[ri(0, 2) * 2, 0], [12 - ri(0, 2) * 2, 0], [ri(0, 2) * 2, 6], [12 - ri(0, 2) * 2, 6]]) { g[z + 1 + b][q.x + a] = F; }
    }
    const sala = lados.map(s => { const w = 5, h = ri(4, 5), x = s ? W - 6 : 1, y = z + ri(0, q.h - h), m = Math.min(q.h - 2, Math.max(0, y - z + 1)); cava(x, y, w, h); if (!espelho) { const a = z + m, x0 = s ? q.x + q.w : 6, x1 = s ? W - 7 : q.x - 1; cava(x0, a, x1 - x0 + 1, 2); if (q.t === 'lab') { cava(s ? q.x + 12 : q.x, a, 1, 2); } if (q.t === 'ponte') { cava(s ? q.x + q.w - 3 : q.x, a, 3, 2, g[a][s ? q.x + q.w - 2 : q.x + 1] === '#' ? '=' : undefined); } } return { s, x, y, w, h, fx: s ? x + w - 1 : x, cx: x + 2, cy: y + (h >> 1) }; });
    for (const r of sala) { extras.push([r.fx + .5, r.y + r.h - .5]); deco.push([enf[ri(0, enf.length - 1)], (r.s ? r.x + .5 : r.x + 4.5), r.y + .5, R() * 6, undefined, 0]); }
    const bau = r => { const it = baus.shift(); if (it) por('chest', r.fx, r.y, { item: it.slice(0, 2), ...(it[2] ? { morde: 1 } : {}) }); }, mon = (x, y, m = {}) => por('mon', x, y, { bando: o.bando, nv: o.nv, ...m }), gate = `${id}g${k}`;
    if (E) {
      por('gate', CX - 1, z - 2, { flag: gate, enigma: E });
      if (E === 'alav' || espelho) { sala.forEach((r, i) => { por('alav', r.fx, r.cy, { f: `${id}a${k}${i}`, abre: gate, conj: sala.map((_, j) => `${id}a${k}${j}`) }); bau(r); if (R() < .75) mon(r.cx, r.cy); }); if (espelho) sala.forEach((r, i) => { const a = [i ? q.x + q.w - 1 : q.x, z + q.h - 1], b = [i ? r.x + 1 : r.x + 3, r.y + r.h - 1], c = `${id}e${k}${i}`; por('espelho', ...a, { par: c + 'b', eu: c + 'a' }); por('espelho', ...b, { par: c + 'a', eu: c + 'b' }); }); }
      if (E === 'braz') { const P = [[sala[0].cx, sala[0].cy, 'a que arde onde o sol se põe'], [sala[1].cx, sala[1].cy, 'a que arde onde o sol nasce'], [q.x + (q.t === 'sala' ? 2 : 1), z + q.h - 1, 'a que recebe quem chega']], or = [0, 1, 2].sort(() => R() - .5), nm = ['Primeiro', 'depois', 'por fim']; or.forEach((p, n) => por('braz', P[p][0], P[p][1], { n, conj: `${id}b${k}`, abre: gate })); por('sign', CX + 2, z + q.h - 1, { texto: `“${or.map((p, n) => nm[n] + ' ' + P[p][2]).join(', ')}.”` }); sala.forEach(bau); const g1 = sala[ri(0, 1)]; mon(g1.cx, g1.cy + 1); }
      if (E === 'chave') { const a = ri(0, 1); por('chest', sala[a].fx, sala[a].cy, { chave: gate }); mon(sala[a].cx, sala[a].cy, { forte: 1 }); bau(sala[1 - a]); mon(sala[1 - a].cx, sala[1 - a].cy); }
      if (E === 'guarda') { sala.forEach((r, i) => { mon(r.cx, r.cy, { forte: 1, gone: `${id}m${k}${i}`, abre: gate, conj: sala.map((_, j) => `${id}m${k}${j}`) }); bau(r); }); }
      if (E === 'mem') { const y = z + q.h - 2, L = [[-3, -1], [3, -1], [-2, -4], [2, -4], [0, -5]].slice(0, 4 + (o.nv > 25 ? 1 : 0)); cava(CX - 4, z, 9, q.h); por('mem', CX, y, { flag: gate, runas: L.map(([a, b]) => [CX + a + .5, y + b + .5]), passos: 3 + (o.nv > 16) + (o.nv > 34) }); sala.forEach(r => { bau(r); mon(r.cx, r.cy); }); }
      if (E === 'charada') { por('charada', CX + 1, z - 1, { flag: gate, tema: o.charada }); sala.forEach(r => { bau(r); mon(r.cx, r.cy); }); }
    } else if (q.t !== 'chefe') { sala.forEach(r => { bau(r); if (R() < .8) mon(r.cx, r.cy); }); }
    if (q.t !== 'chefe' && E !== 'mem') { const y = q.t === 'lab' ? z : q.t === 'anel' ? z + 1 : z + (q.h >> 1) - (q.t === 'ponte' ? 3 : 0); mon(CX + (R() < .5 ? -1 : 1), y); if (q.t === 'anel' || q.t === 'colunas') mon(q.x + q.w - 2, z + q.h - 3); }
    if (k === N - 1) {
      if (o.chefe) por('mon', CX, z + 2, { who: o.chefe[0], foes: o.chefe[1] || [o.chefe[0]], boss: 1, gone: o.chefe[2], nv: o.nv && o.nv + 1 });
      if (o.sobe) { q.topo = q.t === 'lab' ? [CX - .5, z + .5] : [CX + .5, z + 1.7]; por('passa', CX, z, { to: o.sobe }); } for (const [m, x, y] of o.mais || []) objs.push([m, CX + x, z + y]);
    }
    if (o.salva === k) por('save', CX - 2, z + q.h - 1);
    if (k < N - 1) { cava(CX - 1, z - 3, 3, 3); z -= 3; }
  });
  const viz = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = g[y + b]?.[x + a]; if (c && c !== ' ' && c !== 'W' && c !== 'T' && c !== 'b' && c !== '#') return 1; } return 0; }, borda = [];
  if (o.tema.borda) for (let y = 0; y < H - 3; y++) for (let x = 0; x < W; x++) if (g[y][x] === ' ' && viz(x, y)) borda.push([x, y]); for (const [x, y] of borda) g[y][x] = o.tema.borda;
  // nada pode nascer em cima de coluna ou parede
  for (const [, x, y] of objs) if ('PWTb#'.includes(g[y]?.[x])) g[y][x] = F; const rows = g.map(l => l.join('').replaceAll('#', ' '));
  return { ...ar, rows, objs, deco, extras, marks: {}, entry: [CX + .5, H - 2.2], topo: zs[N - 1].topo || [CX + .5, zs[N - 1].z + 6.5], fundo: H - .9 };
}
/** caminho a pé entre dois pontos, usado nos testes (portões contam como chão) */
export function alcanca(def, de, fechados = []) {
  const T = def.tiles, G = def.rows.map(l => [...l].map(c => { const m = def.marks[c]; return T[m ? m.under : c] || null; })), H = G.length, solido = new Set();
  for (const [m, x, z] of def.objs || []) { if (m.t === 'gate' && fechados.includes(m.flag)) for (let i = 0; i < 3; i++) solido.add(x + i + ',' + z); if (m.t === 'house') for (let i = 0; i < m.w; i++) for (let j = 0; j < m.d; j++) solido.add(x + i + ',' + (z + j)); }
  const D = new Map(), q = [[de[0] | 0, de[1] | 0]]; D.set(q[0].join(), 0); const alt = (t, x, z, X, Z) => t.stair ? t.h + .5 * (t.stair === 2 ? X - x : z - Z) : t.h;
  while (q.length) { const [x, z] = q.shift(), t = G[z][x]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, u = G[Z]?.[X], k = X + ',' + Z; if (!u?.walk || solido.has(k) || D.has(k) || Math.abs(u.h - t.h) > .55) continue; D.set(k, D.get(x + ',' + z) + 1); q.push([X, Z]); } } return D;
}
