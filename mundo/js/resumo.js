import { LUGARES } from './lugares.js';

// "Até aqui": a história resumida por capítulo, sem contar o que ainda não aconteceu.
export const RESUMOS = [
  'O vento sumiu há três dias, e o barco que levaria Téo para casa está preso no cais. Dona Zefa tem um plano.',
  'O cata-vento da Colina voltou a girar. O freio estava amarrado com uma corda azul: alguém travou os seis de propósito.',
  'Uma garrafa trouxe um bilhete. O capitão Anísio, sumido na Ventania Grande, está vivo e sem vento para voltar. O barco dele encalhou nos Lençóis.',
  'No diário de bordo do Anísio apareceu um nome: Íris, a irmã dele. Ela mora na Cabana da Neblina e também sabe dar o nó da corda azul.',
  'Foi a Íris que travou os cata-ventos, com medo de o mar levar mais alguém. Agora ela sabe que o irmão está vivo. Ele deixou um mapa escondido na mata.',
  'Você achou a luneta do Anísio. Na tampa: do alto do farol se vê tudo o que o mar esconde. Antes, falta aprender a voar de verdade.',
  'Há fumaça de fogueira na Ilha do Coqueiro Torto: é o Anísio. A jangada só chega lá se o cata-vento do Pico girar.',
  'Os seis cata-ventos giram, e a Ventania voltou. A ilha do Anísio alaga até de manhã.',
  'O capitão voltou e o farol está aceso. A ilha é sua.',
];
// no meio do capítulo a história já andou: a partir do passo [p], vale este texto no lugar do resumo de abertura
const MEIO = [
  { 1: 'O vento sumiu há três dias. Dona Zefa desconfia que não foi ferrugem, e mandou você subir a Colina com uma pipa nas costas.', 2: 'O cata-vento da Colina voltou a girar. No freio havia uma corda azul com arame por dentro. Alguém travou de propósito.' },
  { 1: 'Seu Tião reconheceu o nó da corda azul. Só que ele lembra melhor de barriga cheia.', 3: 'Dentro da garrafa havia um bilhete. Alguém que assina A. está vivo, numa ilha sem vento, e toda noite procura a luz do farol.' },
  { 1: 'Moacir conhece o segredo da torre das dunas. Ele troca por uma foto da capivara do tamanho de um cavalo.', 3: 'A capivara gigante existe, se chama Rapadura e aceita carona. Na torre das dunas, o freio só abre quando três sinos tocam juntos.', 6: 'O vento voltou às dunas e varreu a areia de cima do baú do capitão.' },
  { 1: 'Íris, a irmã do capitão, vive na Cabana da Neblina. Ela não abre a porta para café frio.', 2: 'Íris aceitou o café, disse que nunca viu a corda azul e pediu ajuda: a tempestade arrancou quatro pás da torre da serra.', 4: 'A corda azul da serra tinha a ponta nova, cortada faz pouco tempo. Íris não contou tudo.' },
  { 1: 'As pedras das ruínas cantaram, e o freio da mata se abriu. O capitão escondeu alguma coisa por ali.', 2: 'Na alavanca da mata havia um mapa enrolado. Onde nove pedras dançam em roda, a luneta do capitão dorme.' },
  { 1: 'Nina contou o segredo da Chapada: cada argola empurra para cima. Entre uma e outra, dá para mergulhar.', 2: 'Só falta o Pico. Com a luneta do Anísio, do alto do farol se vê o que o mar esconde.', 4: 'Tem fumaça de fogueira numa ilha a sudeste. Bento precisa ver essa foto.' },
  { 1: 'O cata-vento do Pico puxa o vento do mar aberto. Quando ele girar, avisou Íris, volta tudo de uma vez.' },
  { 2: 'O farol está aceso. A jangada espera na praia, e o capitão, numa ilha que alaga até de manhã.', 4: 'Você achou o capitão no meio da tempestade. Agora é mirar na luz do farol e levar Anísio para casa.', 6: 'Anísio voltou, e os dois irmãos fizeram as pazes na praia. A vila inteira subiu pipa.' },
];
const ROSTO = ['zefa', 'tiao', 'moacir', 'iris', 'nina', 'bento', 'iris', 'anisio'];
const doPasso = (c, p) => { let t = RESUMOS[c]; for (const k in MEIO[c]) if (p >= +k) t = MEIO[c][k]; return t; };
const conta = (n, um, dois) => `${n} ${n === 1 ? um : dois}`;
// o que mostrar para quem volta ao jogo: { titulo, texto, agora, rodape, quem }. `quem` é o id de um rosto (js/retratos.js)
export function resumo(jogo) {
  const C = jogo.camp, E = jogo.E, S = C?.on ? C.S : null, n = Object.keys(E.moinhos).length, nf = E.fitas.filter(Boolean).length, tf = jogo.fitas?.pts.length || 50, nl = Object.keys(E.lugares).length, tl = LUGARES.length, ob = (jogo.objetivo?.() || []).filter(Boolean), r = { agora: ob.join(ob[0]?.includes(':') ? '. ' : ': '), rodape: `${n} de 6 cata-ventos · ${nf} de ${tf} fitinhas · ${nl} de ${tl} lugares`, quem: 'teo' };
  if (S && !S.fim) return { ...r, titulo: `Capítulo ${S.c + 1}: ${C.caps[S.c].nome}`, texto: doPasso(S.c, S.p), quem: Object.keys(C.passoAtual?.com || {})[0] || ROSTO[S.c] || 'teo' };
  const falta = [[tf - nf, 'fitinha', 'fitinhas'], [tl - nl, 'lugar', 'lugares'], [6 - Object.keys(E.capi).length, 'família de capivaras', 'famílias de capivaras']].filter(q => q[0] > 0).map(q => conta(...q)), lista = falta.length > 1 ? `${falta.slice(0, -1).join(', ')} e ${falta.at(-1)}` : falta[0];
  if (S) return { ...r, titulo: 'Campanha completa', texto: `${RESUMOS[8]} ${lista ? `Ainda falta achar ${lista}.` : 'E você já conhece cada canto dela.'}` };
  if (E.fase < 3) return { ...r, titulo: 'Ilha livre', texto: E.fase ? E.fase === 1 ? 'Alguém travou os seis cata-ventos. O mais perto é o da Colina, a oeste da vila, e a escada fica atrás da torre.' : 'O cata-vento da Colina voltou a girar, e as bandeirinhas da vila já se mexem. Dona Zefa vai querer saber.' : RESUMOS[0], quem: E.fase === 1 ? 'teo' : 'zefa' };
  if (E.fase >= 4) return { ...r, titulo: 'Ilha livre', texto: `O vento voltou para a ilha inteira. ${lista ? `Ainda falta achar ${lista}.` : 'E você já conhece cada canto dela.'}`, quem: E.fase === 4 ? 'zefa' : 'teo' };
  const m = jogo.rumoPerto?.(); return { ...r, titulo: 'Ilha livre', texto: `O vento já voltou em ${n} de 6 lugares.${m ? ` O mais perto ainda parado é o ${m.nome}.` : ''}`, quem: E.cafe === 1 ? 'iris' : 'teo' };
}
