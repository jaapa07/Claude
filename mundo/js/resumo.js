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
// o que mostrar para quem volta ao jogo: { titulo, texto }
export function resumo(jogo) { const C = jogo.camp; if (C?.on) { const S = C.S; return S.fim ? { titulo: 'Campanha completa', texto: RESUMOS[8] } : { titulo: `Capítulo ${S.c + 1}: ${C.caps[S.c].nome}`, texto: RESUMOS[S.c] }; } const n = Object.keys(jogo.E.moinhos).length; return { titulo: 'Ilha livre', texto: jogo.E.fase ? `O vento já voltou em ${n} de 6 lugares.` : RESUMOS[0] }; }
