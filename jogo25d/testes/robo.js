// Uso: node testes/robo.js [fase 0-2]. Prova que cada fase tem solução: busca jogadas até a chegada usando só os controles do jogador.
require('../sim.js'); require('../fases.js');
const { novo, copia, passo } = Sim;
const AC = [[1, 0, 0, 0], [1, 1, 1, 0], [1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 0, 0], [-1, 1, 1, 0], [-1, 0, 0, 0], [0, 1, 1, 0], [-1, 1, 0, 0]];
const N = 8;
function busca(L, marco, alvo) {
  const S0 = novo(L, marco), vis = new Set(), pilha = []; let best = null, nos = 0;
  const custo = n => n.S.t + (alvo - n.S.s) / 7.5 - (n.S.boss ? (5 - n.S.boss.hp) * 7 : 0) + (4 - n.S.hp) * 3;
  const poe = n => { n.f = custo(n); let i = pilha.length; pilha.push(n); while (i) { const p = (i - 1) >> 1; if (pilha[p].f <= n.f) break; pilha[i] = pilha[p]; i = p } pilha[i] = n };
  const tira = () => { const r = pilha[0], u = pilha.pop(); if (pilha.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= pilha.length) break; if (c + 1 < pilha.length && pilha[c + 1].f < pilha[c].f) c++; if (pilha[c].f >= u.f) break; pilha[i] = pilha[c]; i = c } pilha[i] = u } return r };
  poe({ S: S0, p: null, a: -1 });
  while (pilha.length && nos < 400000) {
    const n = tira(); nos++; if (!best || n.S.s > best.S.s) best = n;
    for (let a = 0; a < AC.length; a++) {
      const S = copia(n.S), A = AC[a]; let ok = true;
      for (let i = 0; i < N && ok; i++) { passo(S, { x: A[0], pulo: !!A[1], puloP: !!A[2] && i === 0, raboP: !!A[3] && i === 0 }); if (S.modo === 'x' || S.hp < 3) ok = false }
      if (!ok) continue; const m = { S, p: n, a };
      if (S.marco > marco || S.venceu) return { fim: m, nos };
      const k = [Math.round(S.s * 2.5), Math.round(S.y * 2.5), Math.round(S.vs / 5), Math.round(S.vy / 5), Math.round(S.t * 3), S.modo, S.boss ? S.boss.hp + S.boss.st : ''].join();
      if (vis.has(k)) continue; vis.add(k); poe(m);
    }
  }
  return { best, nos };
}
// O chefe pede reação, não busca: um jogador por regras, com 0,2 s de atraso para ficar perto de uma pessoa.
function luta(L, marco) {
  const S = novo(L, marco), seq = [], hist = []; let ant = false, C = L.chefe;
  while (S.t < 150 && !S.venceu) {
    const B = S.boss; hist.push({ st: B.st, t: B.t, alvo: B.alvo, lado: B.lado, n: B.n }); const b = hist[Math.max(0, hist.length - 13)];
    let x = 0, pulo = false, rabo = false; const meio = (C.s0 + C.s1) / 2;
    if (b.st === 'dorme' || B.hp <= 0) x = 1;
    else if (b.st === 'mira') x = b.t > .5 ? (S.s < meio ? 1 : -1) : 0;
    else if (b.st === 'soco' && b.t > .3) { x = Math.sign(b.alvo - S.s); rabo = Math.abs(b.alvo - S.s) < 2.6 }
    else if (b.st === 'raio') { const p = Sim.raioEm(L, b); pulo = (b.lado > 0 ? p - S.s : S.s - p) > -1 && Math.abs(p - S.s) < 5.2 }
    else if (b.st === 'chuva') { for (let i = 0; i < 5; i++) { const q = b.t - .9 - i * .28, c = Sim.chuvaDe(L, b.n, i); if (q > -.6 && q < .5 && Math.abs(c - S.s) < 1.5) x = S.s < c ? -1 : 1 } }
    passo(S, { x, pulo, puloP: pulo && !ant, raboP: rabo && S.rcd <= 0 }); ant = pulo; if (S.modo === 'x' && S.mt < .02) seq.push('queda');
  }
  return S.venceu ? { fim: { S, p: null }, nos: seq.length + ' quedas' } : { best: { S }, nos: 0 };
}
let falhou = 0; const rotas = {};
Fases.forEach((fz, k) => {
  const L = fz(); if (process.argv[2] && +process.argv[2] !== k) return; rotas[k] = [];
  let tot = 0; console.log(`\n${L.nome}: ${Math.round(L.fim)} m, ${L.luzes.length} luzes, ${L.sementes.length} sementes, ${L.marcos.length} marcos`);
  for (let m = 0; m < L.marcos.length; m++) {
    const alvo = m + 1 < L.marcos.length ? L.marcos[m + 1].s : L.fim, r = L.chefe && m === L.marcos.length - 1 ? luta(L, m) : busca(L, m, alvo);
    if (!r.fim) { falhou++; console.log(`  marco ${m} (s=${L.marcos[m].s.toFixed(1)}) NAO chega em ${alvo.toFixed(1)}; parou em s=${r.best.S.s.toFixed(1)} y=${r.best.S.y.toFixed(1)}, ${r.nos} nos`); continue }
    tot += r.fim.S.t; const seq = []; for (let n = r.fim; n.p; n = n.p) seq.unshift(n.a); rotas[k].push(seq);
    console.log(`  marco ${m} -> ok em ${r.fim.S.t.toFixed(1)} s, vida ${r.fim.S.hp}, ${r.nos} nos`);
  }
  // as sementes também precisam ser alcançáveis
  L.sementes.forEach((se, i) => {
    let m = 0; L.marcos.forEach((x, j) => { if (x.s < se.s - 4) m = j });
    const L2 = Object.assign({}, L), r = buscaPonto(L2, m, i); if (!r) falhou++;
    console.log(`  semente ${i} (${se.s.toFixed(1)}, ${se.y.toFixed(1)}) ${r ? 'ok' : 'INALCANCAVEL'}`) });
  console.log(`  melhor tempo ~${tot.toFixed(0)} s`);
});
function buscaPonto(L, marco, i) {
  const se = L.sementes[i]; let fr = [novo(L, marco)]; const vis = new Set();
  for (let g = 0; g < 170; g++) { const nx = [];
    for (const S0 of fr) for (const A of AC) { const S = copia(S0); let ok = true;
      for (let q = 0; q < N && ok; q++) { passo(S, { x: A[0], pulo: !!A[1], puloP: !!A[2] && q === 0, raboP: !!A[3] && q === 0 }); if (S.modo === 'x') ok = false; if (S.sem[i]) return true }
      if (!ok) continue; const k = [Math.round(S.s * 2), Math.round(S.y * 2), Math.round(S.vs / 6), Math.round(S.vy / 6), S.modo].join(); if (vis.has(k)) continue; vis.add(k); nx.push(S) }
    nx.sort((a, b) => Math.hypot(a.s - se.s, a.y - se.y) - Math.hypot(b.s - se.s, b.y - se.y)); fr = nx.slice(0, 260) }
  return false;
}
process.exit(falhou ? 1 : 0);
