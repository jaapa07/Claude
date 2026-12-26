// Uso: node testes/robo.js [fase 0-4]. Prova que cada trecho entre marcos tem solução, que as sementes são
// alcançáveis, que dá para vencer os chefes e que cair num buraco nunca prende o Caju, usando só os controles do jogador. Roda um processo por núcleo.
require('../sim.js'); require('../fases.js');
const { fork } = require('child_process'), { novo, copia, passo } = Sim;
const ES = [[1, 0, 0, 0, 1], [0, 0, 0, 0, 1]]; // nas fases escuras o robô também pode soltar o clarão
const AC0 = [[1, 0, 0, 0], [1, 1, 1, 0], [1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 0, 0], [-1, 1, 1, 0], [-1, 0, 0, 0], [0, 1, 1, 0], [-1, 1, 0, 0], [0, 1, 0, 0]], N = 8, chave = S => S.L.escuro ? [Math.floor(S.chama / 25), S.ace.reduce((a, v, i) => a + (v > S.t || v && S.L.caixas[i].tipo === 'porta' ? 1 << i % 30 : 0), 0)].join() : '';
function busca(L, marco, alvo) {
  const AC = L.escuro ? AC0.concat(ES) : AC0;
  const vis = new Set(), pilha = []; let best = null, nos = 0;
  const poe = n => { n.f = n.S.t + (alvo - n.S.s) / 6.8 + (4 - n.S.hp) * 3; let i = pilha.length; pilha.push(n); while (i) { const p = (i - 1) >> 1; if (pilha[p].f <= n.f) break; pilha[i] = pilha[p]; i = p } pilha[i] = n };
  const tira = () => { const r = pilha[0], u = pilha.pop(); if (pilha.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= pilha.length) break; if (c + 1 < pilha.length && pilha[c + 1].f < pilha[c].f) c++; if (pilha[c].f >= u.f) break; pilha[i] = pilha[c]; i = c } pilha[i] = u } return r };
  poe({ S: novo(L, marco) });
  while (pilha.length && nos < 130000) {
    const n = tira(); nos++; if (!best || n.S.s > best.S.s) best = n;
    for (const A of AC) {
      const S = copia(n.S); let ok = true;
      for (let i = 0; i < N && ok; i++) { passo(S, { x: A[0], pulo: !!A[1], puloP: !!A[2] && i === 0, raboP: !!A[3] && i === 0, luzP: !!A[4] && i === 0 }); if (S.modo === 'x' || S.hp < 3) ok = false }
      if (!ok) continue; if (S.marco > marco || S.venceu) return { S, nos };
      const k = [Math.round(S.s * 2), Math.round(S.y * 2), Math.round(S.vs / 6), Math.round(S.vy / 6), Math.round(S.t * 2), S.modo, chave(S)].join();
      if (vis.has(k)) continue; vis.add(k); poe({ S });
    }
  }
  return { best: best.S, nos };
}
// O chefe pede reação, não busca: um jogador por regras, com 0,2 s de atraso para ficar perto de uma pessoa.
function luta(L, marco) {
  const S = novo(L, marco), hist = [], C = L.chefe, meio = (C.s0 + C.s1) / 2; let ant = false, seg = 0;
  while (S.t < 200 && !S.venceu) {
    const B = S.boss; hist.push(Object.assign({}, B)); const b = hist[Math.max(0, hist.length - 13)]; let x = 0, pulo = false, rabo = false;
    if (b.st === 'dorme' || B.hp <= 0) x = 1;
    else if (b.st === 'mira') { x = b.t > .5 ? (S.s < meio ? 1 : -1) : 0; if (C.onda && b.t > 1) pulo = true }
    else if (b.st === 'soco') { if (b.t > .3) { x = Math.sign(b.alvo - S.s); rabo = Math.abs(b.alvo - S.s) < 2.6 } if (C.onda && b.t < .5) pulo = true }
    else if (b.st === 'chuva') { for (let i = 0; i < 5; i++) { const q = b.t - .9 - i * .28, c = Sim.chuvaDe(L, b.n, i); if (q > -.6 && q < .5 && Math.abs(c - S.s) < 1.5) x = S.s < c ? -1 : 1 } }
    if (b.st === 'raio') { const v = (C.s1 - C.s0) / 2.1; for (const [p, sg] of [[Sim.raioEm(L, b), -b.lado]].concat(b.duplo ? [[C.s0 + C.s1 - Sim.raioEm(L, b), b.lado]] : [])) { const falta = (S.s - p) * sg / v; if (falta > -.1 && falta < .5) pulo = true } if (seg > 0) pulo = true }
    seg = pulo && !ant ? .28 : seg - Sim.DT; passo(S, { x, pulo, puloP: pulo && !ant, raboP: rabo && S.rcd <= 0 }); ant = pulo;
  }
  return S.venceu ? { S, nos: S.tombos + ' tombos' } : { best: S, nos: 'hp chefe ' + S.boss.hp + ', tombos ' + S.tombos };
}
function buscaPonto(L, marco, i) {
  const AC = L.escuro ? AC0.concat(ES) : AC0;
  const se = L.sementes[i], vis = new Set(); let fr = [novo(L, marco)];
  for (let g = 0; g < 170; g++) { const nx = [];
    for (const S0 of fr) for (const A of AC) { const S = copia(S0); let ok = true;
      for (let q = 0; q < N && ok; q++) { passo(S, { x: A[0], pulo: !!A[1], puloP: !!A[2] && q === 0, raboP: !!A[3] && q === 0, luzP: !!A[4] && q === 0 }); if (S.modo === 'x') ok = false; if (S.sem[i]) return true }
      if (!ok) continue; const k = [Math.round(S.s * 2), Math.round(S.y * 2), Math.round(S.vs / 6), Math.round(S.vy / 6), S.modo, chave(S)].join(); if (vis.has(k)) continue; vis.add(k); nx.push(S) }
    nx.sort((a, b) => Math.hypot(a.s - se.s, a.y - se.y) - Math.hypot(b.s - se.s, b.y - se.y)); fr = nx.slice(0, 220) }
  return false;
}
// Cair com um coração só, em cada ponto de cada buraco, parado, planando e andando: o Caju tem que voltar logo, com a vida cheia.
function quedas(L) {
  let n = 0; const vao = s => !L.chaos.some(g => s > g.s0 - .3 && s < g.s1 + .3);
  for (let s = 1; s < L.fim; s += 1) { if (!vao(s)) continue; let m = 0; L.marcos.forEach((q, j) => { if (q.s < s) m = j });
    for (const [x, pulo] of [[0, false], [0, true], [1, true], [-1, true]]) { const S = novo(L, m); Object.assign(S, { s, y: Sim.altMed(L, s) - 2, hp: 1, chao: false }); n++; let fora = 0, resta = 1;
      for (let q = 0; q < 60 * 12; q++) { passo(S, { x, pulo }); const onde = `s=${s} x=${x} pulo=${pulo} t=${S.t.toFixed(1)}`;
        fora = S.modo === 'x' || S.y < Sim.aguaEm(L, S.s) ? fora + Sim.DT : 0; if (fora > 1.6) return [false, `queda: sumiu por mais de 1,6 s em ${onde}`];
        if (S.modo === 'n' && S.hp < 1) return [false, `queda: voltou sem vida em ${onde}`];
        if (S.ev.some(e => e[0] === 'volta')) { const certo = resta > 0 ? resta : S.hpM; if (S.hp !== certo) return [false, `queda: vida ${S.hp} em vez de ${certo} em ${onde}`]; break }
        if (S.chao) break; S.ev = []; resta = S.hp } } }
  return [true, `quedas: ${n} ok`, 0];
}
function tarefa([k, tipo, i]) {
  const L = Fases[k](); if (tipo === 'q') return quedas(L);
  if (tipo === 's') { const se = L.sementes[i]; let m = 0; L.marcos.forEach((x, j) => { if (x.s < se.s - 4) m = j }); let ok = buscaPonto(L, m, i); if (!ok && m) ok = buscaPonto(L, m - 1, i); return [ok, `semente ${i} (${se.s.toFixed(1)}, ${se.y.toFixed(1)}) ${ok ? 'ok' : 'INALCANCAVEL'}`, 0] }
  const alvo = i + 1 < L.marcos.length ? L.marcos[i + 1].s : L.fim, r = L.chefe && i === L.marcos.length - 1 ? luta(L, i) : busca(L, i, alvo);
  return r.S ? [true, `marco ${i} ok em ${r.S.t.toFixed(1)} s, vida ${r.S.hp}, ${L.escuro ? `luz ${Math.round(r.S.chama)}, ${r.S.usos} clarões, ` : ''}${r.nos} nos`, r.S.t] : [false, `marco ${i} (s=${L.marcos[i].s.toFixed(1)}) NAO chega em ${alvo.toFixed(1)}; parou em s=${r.best.s.toFixed(1)} y=${r.best.y.toFixed(1)}, ${r.nos} nos`, 0];
}
if (process.send) process.on('message', m => process.send([m, tarefa(m)]));
else {
  const fila = [], res = {}; Fases.forEach((f, k) => { if (process.argv[2] && +process.argv[2] !== k) return; const L = f(); res[k] = [];
    console.log(`${L.nome}: ${Math.round(L.fim)} m, ${L.luzes.length} luzes, ${L.inimigos.length} inimigos, ${L.marcos.length} marcos`); L.marcos.forEach((_, i) => fila.push([k, 'm', i])); L.sementes.forEach((_, i) => fila.push([k, 's', i])); fila.push([k, 'q', 0]) });
  let falta = fila.length, falhas = 0; for (let w = 0; w < Math.min(4, require('os').cpus().length); w++) { const p = fork(__filename); const vai = () => fila.length ? p.send(fila.shift()) : p.kill(); p.on('message', ([m, r]) => { res[m[0]].push(r); if (!r[0]) { falhas++; console.log(Fases[m[0]]().nome, r[1]) } if (process.argv[2]) console.log(r[1]); if (!--falta) { for (const k in res) console.log(`${Fases[k]().nome}: ${res[k].filter(x => x[0]).length}/${res[k].length} ok, melhor tempo ~${res[k].reduce((a, b) => a + b[2], 0).toFixed(0)} s`); process.exitCode = falhas ? 1 : 0 } vai() }); vai() }
}
