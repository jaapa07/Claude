// Prova que o mapa funciona: explora cada sala com a física real do jogador (sem inimigos)
// e confere o que dá para alcançar com e sem o repique. Uso: node testes/alcance.js
const { chromium } = require('playwright'), path = require('path');
// [sala, porta de entrada, tem repique, o que deve alcançar, o que NÃO pode alcançar]
const CASOS = [
  ['poco', 'P', 0, 'A', ''], ['poco', 'A', 0, 'P', ''],
  ['largo', 'A', 0, 'BDNZ', 'C'], ['largo', 'B', 0, 'ADNZ', 'C'], ['largo', 'D', 1, 'ABCN', ''], ['largo', 'C', 1, 'ABDN', ''],
  ['ladeira', 'B', 0, 'E', ''], ['ladeira', 'E', 0, 'B', ''],
  ['barro', 'E', 0, 'F', 'H'], ['barro', 'F', 0, 'E', 'H'], ['barro', 'F', 1, 'EH', ''],
  ['oficina', 'F', 0, 'K', 'D'], ['oficina', 'F', 1, 'DK', ''], ['oficina', 'D', 0, '', 'FK'], ['oficina', 'D', 1, 'FK', ''],
  ['adro', 'C', 1, 'GN', ''], ['adro', 'G', 1, 'CN', ''], ['adro', 'C', 0, '', 'GN'], ['nave', 'G', 1, 'S', ''],
];
function explora([id, de, repique, sim, nao]) { // roda dentro da página
  dados = novosDados(); if (repique) dados.taipas = []; j = novoJogador(); entra(id, null === de ? null : 'ABCDEFG'.includes(de) ? de : null);
  const s = sala; s.trancada = false; const o0 = s.itens.find(o => o.c === de); if (o0) { j.x = o0.x - 9; j.y = o0.y - 28; }
  if (repique) s.g = s.g.map(l => l.map(v => v === 'T' ? '.' : v));
  const alvos = {}; for (const p in s.portas) alvos[p] = null; for (const o of s.itens) if ('NZKHSP'.includes(o.c)) alvos[o.c] = o;
  const vistos = new Set(), achou = new Set([de]), base = { ...j, poder: !!repique, fita: null, acertos: null, seguro: null, vx: 0, noChao: true };
  let pilha = [base], n = 0; const t0 = performance.now(), ev = [];
  const falta = () => [...sim].some(k => !achou.has(k));
  while (pilha.length && performance.now() - t0 < 40000) {
    if (nao === '' && !falta()) break;
    const prox = [];
    for (const e of pilha) for (const d of [-1, 0, 1]) for (const p of [0, 1, 2]) for (const r of repique && e.temAr && e.tRec <= 0 ? [0, 1] : [0]) {
      if (p === 2 && !(e.noChao || e.tCoiote > 0)) continue;
      const q = { ...e }; let morto = false;
      for (let k = 0; k < 8 && !morto; k++) { ev.length = 0; fisicaJogador(q, { esq: d < 0, dir: d > 0, pulo: p > 0, puloP: p === 2 && !k, repiqueP: r && !k }, PASSO, s, ev); if (noCaco(s, q)) morto = true; const v = tile(s, Math.floor((q.x + 9) / T), Math.floor((q.y + 14) / T)); if (LETRAS.includes(v)) { achou.add(v); morto = true; } }
      n++; if (morto) continue;
      for (const a in alvos) if (alvos[a] && Math.abs(alvos[a].x - q.x - 9) < 30 && Math.abs(alvos[a].y - q.y - 28) < 30) achou.add(a);
      const ch = [q.x / 7 | 0, q.y / 7 | 0, Math.round(q.vx / 110), Math.round(q.vy / 90), +q.noChao, +q.temAr, +q.pulando, q.tRepique > 0 ? 1 : 0, q.tRec > 0 ? 1 : 0].join();
      if (!vistos.has(ch)) { vistos.add(ch); prox.push(q); }
    }
    pilha = prox;
  }
  return { achou: [...achou].join(''), n, esgotou: !pilha.length, ok: !falta() && ![...nao].some(k => achou.has(k)) && (nao === '' || !pilha.length) };
}
(async () => {
  const b = await chromium.launch(), fila = [...CASOS]; let falhas = 0;
  await Promise.all(Array.from({ length: Math.min(4, require('os').cpus().length) }, async () => {
    const p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => { quadro = () => {}; });
    for (let k; k = fila.shift();) { const r = await p.evaluate(explora, k); if (!r.ok) falhas++; console.log(r.ok ? 'ok   ' : 'FALHA', k[0].padEnd(8), 'de', k[1], k[2] ? 'com repique' : 'sem repique', '| alcança', r.achou, k[4] ? '| fechado ' + k[4] : '', `| ${r.n} passos${r.esgotou ? ', busca completa' : ''}`); }
  }));
  await b.close(); console.log(falhas ? falhas + ' falha(s)' : 'Todos os caminhos conferem'); process.exit(falhas ? 1 : 0);
})();
