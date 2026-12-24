// Equipamentos: o que cada peça faz, quem usa e onde se consegue.
import { PECAS } from './pecas-folha.js';
import { DESPENSA } from './despensa-folha.js';
/** nome | quem usa | espaço | bônus | preço (0 = só como prêmio) | cor do rastro */
const L = `adaga|Adaga do Cais|teo|arma|atk:4|180|#d8c8ff
alvorecer|Espada do Alvorecer|teo|arma|atk:9|750|#ffe9a8
marealta|Lâmina da Maré Alta|teo|arma|atk:15,tp:10|3200|#7fd8ff
trovao|Montante do Trovão|teo|arma|atk:22,hp:40|0|#5ff0ff
serpente|Lança da Serpente|sigrun|arma|atk:4|180|#9fc8ff
lancareal|Lança Real|sigrun|arma|atk:9|750|#bcd4ff
asgard|Alabarda de Asgard|sigrun|arma|atk:15,hp:40|3200|#ff9a7a
runico|Martelo Rúnico|sigrun|arma|atk:22,def:3|0|#6fe6ff
varinha|Varinha Estelar|iara|arma|atk:4,tp:10|180|#ffd86a
arcanista|Cajado Arcanista|iara|arma|atk:9,tp:20|750|#7fe0ff
freyja|Arco de Freyja|iara|arma|atk:15,tp:20|3200|#a7ff9a
dragao|Besta do Dragão|iara|arma|atk:22,tp:30|0|#ff7a6a
cimitarra|Cimitarra do Nilo|anubis|arma|atk:4|180|#a7ffb8
rochedo|Machado do Rochedo|anubis|arma|atk:9|750|#ffd06a
eclipse|Maça do Eclipse|anubis|arma|atk:15,def:2|3200|#c9a3ff
ra|Machado de Rá|anubis|arma|atk:22,hp:40|0|#ff8a5a
cacador|Gibão do Caçador||veste|def:4|120
marujo|Gibão do Marujo||veste|def:4,hp:30|200
floresta|Manto da Floresta||veste|def:6,tp:10|320
explorador|Capa do Explorador||veste|def:7,hp:40|450
astronomo|Robe do Astrônomo||veste|def:7,tp:30|600
corsario|Colete do Corsário||veste|def:8,atk:3|900
manto|Manto da Maré||veste|def:9,tp:25|1300
folhas|Capa das Folhas||veste|def:10,hp:70|1800
sentinela|Armadura do Sentinela||veste|def:15|2800
plumas|Plumas da Valquíria||veste|def:12,tp:40|3000
berserker|Pele do Berserker||veste|def:9,atk:8|3400
vazio|Manto do Vazio||veste|def:18,tp:60,atk:4|0
viking|Broquel do Viking||escudo|def:4|180
yggdrasil|Escudo de Yggdrasil||escudo|def:7,hp:50|800
leao|Escudo do Leão||escudo|def:11|2400
egide|Égide do Serafim||escudo|def:16,hp:90|0`;
export const EQ = {};
for (const l of L.split('\n')) {
  const [id, nome, quem, tipo, bon, preco, c] = l.split('|'), b = { atk: 0, def: 0, hp: 0, tp: 0 }; for (const q of bon.split(',')) { const [k, v] = q.split(':'); b[k] = +v; }
  EQ[id] = { id, nome, quem, tipo, preco: +preco, c, ...b };
}
/** coluna e linha de cada desenho na folha */
const POS = { alvorecer: [0, 0], marealta: [1, 0], trovao: [2, 0], cimitarra: [3, 0], adaga: [0, 1], serpente: [1, 1], lancareal: [2, 1], asgard: [3, 1], arcanista: [0, 2], varinha: [1, 2], rochedo: [2, 2], ra: [3, 2], runico: [0, 3], eclipse: [1, 3], freyja: [2, 3], dragao: [3, 3], manto: [4, 0], explorador: [5, 0], floresta: [6, 0], vazio: [7, 0], sentinela: [4, 1], cacador: [5, 1], marujo: [6, 1], corsario: [7, 1], plumas: [4, 2], folhas: [5, 2], berserker: [6, 2], astronomo: [7, 2], yggdrasil: [4, 3], leao: [5, 3], viking: [6, 3], egide: [7, 3] };
if (typeof document !== 'undefined') document.documentElement.style.setProperty('--pecas', `url(${PECAS})`), document.documentElement.style.setProperty('--despensa', `url(${DESPENSA})`);
export const peca = id => `<span class="peca" style="background-position:${POS[id][0] / 7 * 100}% ${POS[id][1] / 3 * 100}%"></span>`;
export const ESPACOS = { arma: 'Arma', veste: 'Veste', escudo: 'Escudo' };
/** soma do que o herói está usando */
export function bonus(p) { const o = { atk: 0, def: 0, hp: 0, tp: 0 }; for (const t in ESPACOS) { const e = EQ[p?.[t]]; if (e) for (const k in o) o[k] += val(e, k); } return o; }
/** reforços feitos na forja (S.ref): cada ponto soma um quarto do valor da peça */
let ref = {}; export const usaRef = o => { ref = o; }, refDe = id => ref[id] || 0, MAXREF = 10;
export const val = (e, k) => Math.round(e[k] * (1 + refDe(e.id) * .25)), custoRef = n => ({ ouro: Math.round((n + 1) ** 1.6 * 14) * 10, vidro: 1 + (n * 1.2 | 0) }), nomeDe = id => EQ[id].nome + (refDe(id) ? ` +${refDe(id)}` : '');
export const efeito = e => [['atk', 'Ataque'], ['def', 'Defesa'], ['hp', 'HP'], ['tp', 'TP']].filter(([k]) => e[k]).map(([k, n]) => `${n} +${val(e, k)}`).join(', ');
/** valor geral de uma peça, para comparar */
const valor = e => e ? (e.atk * 1.3 + e.def + e.hp * .06 + e.tp * .07) * (1 + refDe(e.id) * .25) : 0;
export const melhora = (p, id) => valor(EQ[id]) - valor(EQ[p[EQ[id].tipo]]);
export const serveEm = (k, id) => !EQ[id].quem || EQ[id].quem === k;
export const ganha = (S, id) => { S.bolsa[id] = (S.bolsa[id] || 0) + 1; };
export function veste(S, k, id) { const p = S.party[k], t = EQ[id].tipo; if (!S.bolsa[id] || !serveEm(k, id)) return false; tira(S, k, t); if (!--S.bolsa[id]) delete S.bolsa[id]; p[t] = id; return true; }
export function tira(S, k, t) { const p = S.party[k]; if (p[t]) { ganha(S, p[t]); delete p[t]; } }
/** veste cada um com o melhor que há na bolsa */
export function otimiza(S, team) { let n = 0; for (const k of team) for (const t in ESPACOS) { const m = Object.keys(S.bolsa).filter(id => EQ[id].tipo === t && serveEm(k, id)).sort((a, b) => melhora(S.party[k], b) - melhora(S.party[k], a))[0]; if (m && melhora(S.party[k], m) > 0 && veste(S, k, m)) n++; } return n; }
export const PREMIOS = { dourado: 'trovao', glacial: 'runico', rubro: 'dragao', noturno: 'ra', sombrio: 'vazio', serafim: 'egide' };
/** jogos salvos antes dos equipamentos: devolve o ouro da forja e entrega os prêmios já conquistados */
export function converte(S) {
  let ouro = 0; for (const p of Object.values(S.party)) { for (const k of ['arma', 'malha']) if (typeof p[k] === 'number') { ouro += [120, 240, 420, 680, 1000].slice(0, p[k]).reduce((a, b) => a + b, 0); delete p[k]; } }
  if (!S.premiado) { S.premiado = 1; for (const [k, id] of Object.entries(PREMIOS)) if (S.flags['v_' + k]) ganha(S, id); } S.gold += ouro; return ouro;
}
