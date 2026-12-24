// Regras da luta que não dependem da tela: elementos, jeitos dos inimigos, golpes em dupla e missões secretas dos chefes.
export const ELEM = { agua: ['Água', '#6fd8ff'], fogo: ['Fogo', '#ff8a3c'], gelo: ['Gelo', '#cfeaff'], raio: ['Raio', '#ffe14d'], luz: ['Luz', '#fff3b8'], sombra: ['Sombra', '#b57bff'] };
/** bicho | fraco contra | resiste a | jeitos: voa, escudo, cura, investe, explode, enterra, veneno, frio */
const L = `gotejo|raio|agua
azulim|raio|agua
gosma|raio|agua
duende|fogo|agua|veneno
morcego|luz|sombra|voa,investe
nevasco|fogo|gelo|frio
arqueiro|luz|sombra
fagulha|gelo|raio|explode
prisma|sombra|luz|escudo
mimico|fogo|sombra|investe
abelha|fogo||voa,veneno
planta|fogo|agua|veneno
javali|gelo||investe
goblin|fogo|
lobo|fogo|gelo|investe
aranha|fogo|sombra|veneno
louva|gelo|
ladrao|raio|
zumbi|luz|sombra
pinca|raio|agua|escudo
arvore|fogo|agua|cura
ogro|gelo|
esqueleto|luz|sombra
draugr|fogo|gelo
gelinho|fogo|gelo|frio
lobisomem|fogo|gelo|investe
troll|raio|
geleira|fogo|gelo|frio
valquiria|sombra|luz|escudo
fantasma|luz|gelo|frio
mumia|fogo|sombra|enterra
escorpiao|gelo|fogo|enterra,veneno
brasa|agua|fogo|explode
chama|agua|fogo
harpia|raio||voa
diabrete|agua|fogo
chifrudo|gelo|fogo|investe
magma|agua|fogo
igneo|agua|fogo
lume|raio|agua|cura
sombra|luz|sombra|explode
cavaleiro|luz|sombra|escudo
naga|raio|agua|veneno
espectro|luz|sombra|enterra
olho|luz|sombra|voa
sacerdote|luz|sombra|cura
gargula|agua||escudo
automato|raio|fogo
canhao|raio|
sonda|raio|luz|voa
golem|agua|raio
draco|raio|gelo|investe
jotun|fogo|gelo|frio
apofis|luz|sombra
guardiao|raio|agua
rubro|gelo|fogo
glacial|fogo|gelo|frio
noturno|luz|sombra
dourado|sombra|luz
sombrio|luz|sombra
serafim|sombra|luz
fornalha|agua|fogo
espirito|raio|agua
ninhada|raio|
fenrir|fogo|gelo
filhote|fogo|gelo|frio
garm|luz|sombra
valvidro|sombra|luz
escriba|raio|fogo
ninguem1|luz|sombra
serket|gelo|sombra|veneno
ammit|gelo|fogo
apofis2|luz|sombra
ninguem2|raio|sombra
prova_teo|agua|sombra
prova_sig|sombra|luz
prova_anu|luz|sombra
prova_iar|fogo|agua
eco|raio|sombra
ninguem3|luz|sombra
mar|raio|agua
mar2|raio|agua
reitroll|raio|
senhoranilo|raio|agua|veneno
campeao|fogo|gelo|frio
sineiro|luz|sombra
reflexo1|raio|agua
aves_teo|raio|agua
aves_iara|gelo|fogo|cura
aves_sigrun|sombra|gelo
aves_anubis|luz|sombra
mascara|luz|sombra
mascara2|sombra|luz`;
export const FICHA = Object.fromEntries(L.split('\n').map(l => { const [id, fraco, forte, j] = l.split('|'); return [id, { fraco, forte, jeito: new Set(j ? j.split(',') : []) }]; }));
const NADA = { jeito: new Set() };
export const ficha = id => FICHA[id] || NADA;
export const JEITO = { voa: 'Voa alto. Pule, use Cima + Arte ou espere ele descer.', escudo: 'Defende de frente. Artes quebram a defesa mais rápido.', cura: 'Cura os outros. Derrube primeiro.', investe: 'Atravessa a arena correndo. Esquive ou pule.', explode: 'Explode quando está quase caindo. Afaste-se ou termine logo.', enterra: 'Some e aparece embaixo de você. Saia do lugar.', veneno: 'Pode envenenar. Qualquer gel cura.', frio: 'Os golpes deixam você lento.' };

/** golpes em dupla: a chave é o par em ordem */
export const ORDEM = ['teo', 'iara', 'sigrun', 'anubis'];
export const par = (a, b) => [a, b].sort((x, y) => ORDEM.indexOf(x) - ORDEM.indexOf(y)).join('+');
export const DUPLAS = {
  'teo+iara': { name: 'Maré de Fogo', c: '#ff9a4d', el: 'fogo', desc: 'A onda de Téo pega fogo no meio do caminho.' },
  'teo+sigrun': { name: 'Aurora do Farol', c: '#ffe9a8', el: 'luz', desc: 'Lança e espada giram juntas, como a luz do farol.' },
  'teo+anubis': { name: 'Eclipse da Maré', c: '#a98cff', el: 'sombra', desc: 'O mar escurece e sobe de uma vez.' },
  'iara+sigrun': { name: 'Inverno em Chamas', c: '#9fe6ff', el: 'gelo', desc: 'Neve e brasa caindo ao mesmo tempo.' },
  'iara+anubis': { name: 'Noite das Páginas', c: '#c98cff', el: 'raio', desc: 'Cada página solta vira um relâmpago.' },
  'sigrun+anubis': { name: 'Ponte de Dois Mundos', c: '#fff0c0', el: 'luz', desc: 'Valhalla e o Duat abrem a porta juntos.' },
};
/** laços: pontos entre dois heróis e o nível que eles dão (0 a 5) */
export const LACOS = [6, 16, 32, 55, 85];
export const nivelLaco = n => LACOS.filter(v => (n || 0) >= v).length;
export function estreita(S, a, b, n = 1) { if (a === b) return 0; const k = par(a, b), L = S.lacos ||= {}, antes = nivelLaco(L[k]); L[k] = (L[k] || 0) + n; const d = nivelLaco(L[k]); return d > antes ? d : 0; }

/** missão secreta de cada chefe: [o que conta, quanto] */
export const SECRETAS = {
  jotun: ['aparo', 3], apofis: ['fraco', 12], guardiao: ['dupla', 1], fornalha: ['fraco', 14], espirito: ['pe', 1], ninhada: ['esquiva', 3], fenrir: ['quebra', 2], filhote: ['semgel', 1], garm: ['aparo', 5], valvidro: ['combo', 25],
  sineiro: ['esquiva', 2], reflexo1: ['aparo', 4], aves_teo: ['dupla', 2], mascara: ['fraco', 20], escriba: ['quebra', 2], ninguem1: ['esquiva', 4], serket: ['pe', 1], ammit: ['dupla', 2], apofis2: ['fraco', 25], ninguem2: ['aparo', 6], prova_teo: ['aparo', 5], prova_sig: ['esquiva', 6], prova_anu: ['semgel', 1], prova_iar: ['fraco', 20], eco: ['combo', 30], ninguem3: ['dupla', 2], mar: ['supremo', 1],
  rubro: ['fraco', 20], glacial: ['semgel', 1], noturno: ['esquiva', 5], dourado: ['aparo', 6], sombrio: ['quebra', 3], serafim: ['combo', 35], reitroll: ['combo', 20], senhoranilo: ['pe', 1], campeao: ['dupla', 2],
};
export const FEITO = { aparo: n => `Faça ${n} defesas perfeitas`, esquiva: n => `Faça ${n} esquivas perfeitas`, fraco: n => `Acerte a fraqueza ${n} vezes`, combo: n => `Faça uma sequência de ${n} acertos`, quebra: n => `Deixe o chefe atordoado ${n} vezes`, dupla: n => n > 1 ? `Use ${n} golpes em dupla` : 'Use um golpe em dupla', semgel: () => 'Vença sem usar gel', pe: () => 'Vença sem ninguém cair', supremo: () => 'Dê o último golpe com um golpe supremo' };
/** a missão foi cumprida? c = contagem da luta */
export const cumpriu = ([t, n], c) => t === 'semgel' ? !c.gel : t === 'pe' ? !c.quedas : c[t] >= n;
/** estrelas ganhas numa luta, pelo jeito de lutar */
export function estrelas(b) { const c = b.conta; let n = 1; if (c.combo >= 10) n++; if (c.combo >= 25) n++; if (c.aparo + c.esquiva > 0) n++; if (c.dupla) n++; if (!c.quedas && !c.gel) n++; if (c.quedas > 1) n--; return Math.max(0, n) * (b.boss ? 3 : 1); }
