// Cozinha: ingredientes, receitas, a panela que cura o grupo e o cozinheiro que vive disfarçado.
/** id | nome | preço | cor | desenho */
const I = `peixe|Peixe|18|#8fd0ff|peixe
legume|Legumes|14|#8fd86a|folha
ovo|Ovos|14|#fff0d0|ovo
carne|Carne de caça|26|#ff8f7a|carne
trigo|Trigo|12|#f0cf7a|trigo
leite|Leite|18|#ffffff|leite
mel|Mel|30|#ffb83a|mel
cogumelo|Cogumelo|22|#d79a7a|cogu
fruta|Fruta|20|#ff6f8f|fruta
pimenta|Pimenta|28|#ff4a3a|pimenta
gelo|Gelo limpo|24|#c8f0ff|gelo
tamara|Tâmara|32|#a8683a|fruta`;
export const ING = Object.fromEntries(I.split('\n').map(l => { const [id, nome, preco, c, d] = l.split('|'); return [id, { nome, preco: +preco, c, d }]; }));
/** id | nome | ingredientes | HP | TP | reforço | dura (lutas) | quem ama | descrição | origem (vazio = já sabe) */
const R = `torrada|Torrada do Farol|trigo:1,ovo:1|.3|0||0|teo|Queima de um lado só. É tradição.|
salada|Salada da Vó Berê|legume:2|.15|.25||0|iara|Tem um segredo. O segredo é limão.|
grelhado|Peixe na Brasa|peixe:1,legume:1|.4|0|atk:.08|2|sigrun|Do anzol para a grelha.|
omelete|Omelete da Maré|ovo:2,leite:1|.45|.1||0|anubis|Fofinha como espuma.|
ensopado|Ensopado do Norte|carne:1,legume:2|.6|0|def:.12|3|sigrun|Esquenta até armadura.|c
sopagelo|Sopa Gelada|gelo:1,legume:1,leite:1|.35|.35||0|iara|Para dias quentes e dragões tristes.|c
pao|Pão de Centeio|trigo:2,mel:1|.4|.2|reg:.004|4|teo|Hilda leva um até a beira do vidro.|c
espeto|Espeto do Deserto|carne:1,pimenta:1|.5|0|atk:.16|3|anubis|Bastet cobra caro por esse segredo.|c
cogu|Cogumelos na Manteiga|cogumelo:2,leite:1|.5|.3||0|iara|Nenhum deles faz falar com árvores.|c
doce|Doce de Tâmara|tamara:1,mel:1,leite:1|.2|.6||0|anubis|Meio pedaço basta. Ninguém come meio.|c
curry|Caldo de Fogo|carne:1,pimenta:1,legume:1|.7|0|atk:.12,def:.08|3|teo|Chore antes, durante e depois.|c
torta|Torta de Frutas|fruta:2,trigo:1,ovo:1|.55|.45||0|iara|A janela esfria, o vizinho rouba.|c
moqueca|Moqueca de Areluz|peixe:2,pimenta:1,legume:1|.8|.2|def:.14,reg:.003|4|teo|Receita de Caetano. Está escrita na parede do farol.|c
banquete|Banquete de Valhalla|carne:2,cogumelo:1,mel:1|1|.2|atk:.18|4|sigrun|Para quem voltou da luta.|c
nuvem|Bolo de Nuvem|ovo:2,mel:1,fruta:1,gelo:1|.7|.9||0|iara|Pesa menos que uma pena. Anúbis conferiu.|c
primeiro|Prato do Primeiro Sol|peixe:1,carne:1,tamara:1,mel:1|1|1|atk:.15,def:.15|5|anubis|O cozinheiro diz que inventou. Rá diz que não.|c`;
export const REC = Object.fromEntries(R.split('\n').map(l => { const [id, nome, ing, hp, tp, ef, dura, ama, desc, de] = l.split('|'); return [id, { id, nome, ing: ing.split(',').map(q => q.split(':')).map(([k, n]) => [k, +n]), hp: +hp, tp: +tp, ef: Object.fromEntries(ef ? ef.split(',').map(q => q.split(':')).map(([k, v]) => [k, +v]) : []), dura: +dura, ama, desc, de }]; }));
export const INICIO = ['torrada', 'salada', 'grelhado', 'omelete'];
/** onde o cozinheiro se esconde: mapa → [x, z, disfarce, receita, fala, só depois de] */
export const DISFARCE = {
  vila: [[18.5, 15.5, 'barril', 'pao', 'Um barril que cheira a manjericão. Barril não cheira a manjericão.'], [6.5, 14.5, 'barril', 'primeiro', 'Um barril de óculos escuros. Agora ele nem tenta.', 'c8fim']],
  norte: [[8.5, 18.5, 'neve', 'ensopado', 'Este boneco de neve está suando.']],
  sol: [[16.5, 17.5, 'vaso', 'espeto', 'O vaso espirrou.']],
  brisa: [[9.5, 15.5, 'neve', 'sopagelo', 'Um boneco de neve de avental. Suspeito.'], [16.5, 12.5, 'barril', 'banquete', 'Do barril sai uma fumaça com cheiro de carne assada.', 'psig']],
  urd: [[8.5, 12.5, 'cogu', 'cogu', 'Um cogumelo desse tamanho saberia guardar segredo?']],
  menfis: [[8.5, 14.5, 'vaso', 'doce', 'O vaso está cantarolando uma receita.'], [15.5, 11.5, 'vaso', 'nuvem', 'Um vaso com farinha na borda. E no bigode.', 'panu']],
  barca: [[9.5, 11.5, 'barril', 'curry', 'Como foi que ele embarcou aqui?']],
  caco: [[8.5, 14.5, 'barril', 'torta', 'O barril tem bigode.']],
  vidro: [[18.5, 15.5, 'barril', 'moqueca', 'O único barril da vila que não virou vidro.']],
};
/** o que ele diz quando é achado, em rodízio */
export const FALA_CHEF = [
  [['chef', 'AHÁ! Vocês me acharam! E olha que hoje eu caprichei no disfarce.', 'f'], ['teo', 'Quem é o senhor?', 's'], ['chef', 'Sou o Mestre Fubá! Cozinheiro andante, mestre do disfarce e campeão de cochilo em barril. Quem me encontra aprende um prato.', 'f'], ['chef', 'Panela boa cura mais que gel, e ainda deixa o braço forte. Cozinhem em Menu, Cozinha, sempre que o grupo cansar.', 'n']],
  [['chef', 'De novo vocês! Quem foi que contou?', 's'], ['iara', 'O cheiro. O cheiro contou.', 'f'], ['chef', 'Traído pelo próprio alho. Tomem, isto aqui é bom.', 'f']],
  [['chef', 'Psiu. Estou de folga. Finjam que sou um objeto.', 'n'], ['anubis', 'Um objeto que está comendo pão.', 'n'], ['chef', 'Está bem, está bem. Anotem aí.', 'f']],
  [['chef', 'Impossível! Este era o meu melhor disfarce!', 's'], ['sigrun', 'O chapéu estava para fora.', 'f'], ['chef', 'O chapéu nunca sai. É questão de honra. Aqui, a receita é sua.', 'f']],
];
const POOL = { agua: ['peixe', 'peixe', 'legume'], bicho: ['carne', 'carne', 'ovo'], mata: ['cogumelo', 'legume', 'fruta', 'mel'], neve: ['gelo', 'leite', 'carne'], areia: ['tamara', 'pimenta', 'trigo'], gente: ['trigo', 'leite', 'ovo', 'pimenta'], outro: ['fruta', 'mel', 'cogumelo', 'trigo'] };
const DE = { gosma: 'agua', duende: 'mata', morcego: 'bicho', nevasco: 'neve', arqueiro: 'gente', mimico: 'gente', gotejo: 'agua', azulim: 'agua', pinca: 'agua', naga: 'agua', lume: 'agua', abelha: 'mata', planta: 'mata', arvore: 'mata', louva: 'mata', aranha: 'mata', javali: 'bicho', lobo: 'bicho', harpia: 'bicho', chifrudo: 'bicho', draco: 'bicho', gelinho: 'neve', geleira: 'neve', troll: 'neve', lobisomem: 'neve', draugr: 'neve', escorpiao: 'areia', mumia: 'areia', gargula: 'areia', sacerdote: 'areia', goblin: 'gente', ladrao: 'gente', cavaleiro: 'gente', ogro: 'gente' };
/** o que os vencidos deixam para a panela */
export function colhe(S, foes, boss) { const g = {}; for (const f of foes) { const p = POOL[DE[f] || 'outro']; for (let i = 0; i < (boss ? 4 : 1); i++) if (boss || Math.random() < .55) { const k = p[Math.random() * p.length | 0]; g[k] = (g[k] || 0) + 1; } } for (const k in g) S.ing[k] = Math.min(20, (S.ing[k] || 0) + g[k]); return Object.entries(g).map(([k, n]) => `${ING[k].nome}${n > 1 ? ' ×' + n : ''}`); }
export const sabe = (S, id) => INICIO.includes(id) || !!S.receitas[id];
export const da4 = (S, r) => r.ing.every(([k, n]) => (S.ing[k] || 0) >= n);
/** estrelas de prática: 0 a 3 */
export const pratica = (S, id) => [3, 8, 18].filter(n => (S.feitas[id] || 0) >= n).length;
export const forca = (S, r) => 1 + pratica(S, r.id) * .12;
/** cozinha para o grupo; stats vem de battle.js. Devolve null se faltar algo */
export function cozinha(S, id, team, stats) {
  const r = REC[id]; if (!sabe(S, id) || !da4(S, r)) return null; for (const [k, n] of r.ing) S.ing[k] -= n; const antes = pratica(S, id), f = forca(S, r); S.feitas[id] = (S.feitas[id] || 0) + 1; S.rec.prato = (S.rec.prato || 0) + 1;
  const cura = {}; for (const k of team) { const p = S.party[k], s = stats(k, p.lv, p), g = f * (r.ama === k ? 1.4 : 1), h = p.hp; p.hp = Math.min(s.hp, Math.round(p.hp + s.hp * r.hp * g)); p.tp = Math.min(s.tp, Math.round(p.tp + s.tp * r.tp * g)); cura[k] = p.hp - h; }
  if (r.dura) S.prato = { id, n: r.dura, ef: Object.fromEntries(Object.entries(r.ef).map(([k, v]) => [k, +(v * f).toFixed(3)])) }; return { r, cura, subiu: pratica(S, id) > antes, amou: team.includes(r.ama) ? r.ama : null };
}
/** a panela automática: cozinha sozinha quando o grupo sai machucado de uma luta */
export function panela(S, team, stats) { if (!S.panela) return null; const pior = Math.min(...team.map(k => S.party[k].hp / stats(k, S.party[k].lv, S.party[k]).hp)); if (pior > .55) return null; const ids = [S.panela !== 'qualquer' && S.panela, ...Object.keys(REC)].filter(id => id && sabe(S, id) && da4(S, REC[id])); return ids.length ? cozinha(S, ids[0], team, stats) : null; }
const EF = { atk: 'Ataque', def: 'Defesa' };
export const textoPrato = (r, f = 1) => [r.hp && `HP +${Math.round(Math.min(1, r.hp * f) * 100)}%`, r.tp && `TP +${Math.round(Math.min(1, r.tp * f) * 100)}%`, r.dura && Object.entries(r.ef).map(([k, v]) => k === 'reg' ? 'Recupera HP aos poucos' : `${EF[k]} +${Math.round(v * f * 100)}%`).join(', ') + ` por ${r.dura} lutas`].filter(Boolean).join(' · ');
