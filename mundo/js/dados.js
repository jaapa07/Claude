// Tabelas das atividades: peixes, cartões-postais, tesouros, vendinha, roupas e provas.
import { LUGARES } from './lugares.js';

const LG = Object.fromEntries(LUGARES.map(l => [l.id, l]));
// nome, onde, tamanho em cm, força, preço, cores, corpo [comprimento, altura], raridade, condição
export const PEIXES = {
  sardinha: ['Sardinha', 'praia', 12, 24, 1, 4, ['#4a7a9a', '#e8eef0'], [1, .26], 10], pampo: ['Pampo', 'praia', 25, 55, 2, 9, ['#8aa0a8', '#ffe28a'], [1, .62], 7], robalo: ['Robalo', 'praia', 35, 90, 3, 15, ['#7d8a6a', '#f2efe0'], [1, .3], 5], baiacu: ['Baiacu', 'praia', 12, 30, 2, 8, ['#7a6a3a', '#fff6d8'], [1, .85], 4],
  arraia: ['Arraia', 'praia', 60, 140, 4, 28, ['#5a4a42', '#e8dfd4'], [1, .16], 9, 'noite'], cavala: ['Cavala', 'fundo', 40, 90, 3, 16, ['#2f5f86', '#eef2f2'], [1, .25], 9], dourado: ['Dourado-do-mar', 'fundo', 60, 150, 4, 30, ['#1f9a8a', '#ffd23a'], [1, .32], 6], atum: ['Atum', 'fundo', 80, 200, 5, 42, ['#1d2f4a', '#dfe6ea'], [1, .38], 4], marlim: ['Marlim-azul', 'fundo', 200, 390, 5, 90, ['#1a3f8a', '#dfe8f2'], [1, .24], 6, 'chuva'],
  lambari: ['Lambari', 'doce', 6, 14, 1, 3, ['#9aa6a0', '#ffb347'], [1, .36], 10], traira: ['Traíra', 'doce', 25, 55, 3, 11, ['#5a5236', '#b8a878'], [1, .28], 7], tucunare: ['Tucunaré', 'doce', 35, 80, 4, 20, ['#c9a42a', '#fff0b0'], [1, .4], 5], surubim: ['Surubim', 'doce', 70, 150, 4, 34, ['#7a7466', '#f0ece0'], [1, .24], 9, 'noite'],
  piraputanga: ['Piraputanga', 'lago', 30, 60, 3, 18, ['#b0563a', '#ffb08a'], [1, .38], 9], pirarara: ['Pirarara', 'lago', 80, 130, 5, 45, ['#3a3632', '#ff7a2f'], [1, .34], 3],
};
export const ONDE = { praia: 'Mar, da areia ou do cais', fundo: 'Mar aberto, de jangada', doce: 'Rio e lagoas', lago: 'Lagoa do Espelho, na chapada' };
export const CARTOES = { farol: ['Farol do Cabo', 14, 13], ponte: ['Ponte Velha', 3, 15], veu: ['Cachoeira do Véu', 50, 34], equilibrio: ['Pedra do Equilíbrio', 7, 7], barco: ['Barco Encalhado', 3, 8], ipe: ['Ipê da Encruzilhada', 10, 9], ruinas: ['Ruínas da Mata', 4, 11], cabana: ['Cabana da Neblina', 3, 5], cume: ['Cata-vento do Pico', 22, 12], torto: ['O Coqueiro Torto', 7, 7] };
// tesouros: onde boia a garrafa, onde fica o X e o prêmio
export const TES = [
  { g: [150, 1092], x: [60 - 22, 60 + 13], n: 'à sombra do maior ipê da ilha', p: 60 }, { g: [470, 1322], x: [LG.equilibrio.x + 15, LG.equilibrio.z - 12], n: 'ao pé da pedra que não cai', p: 70, item: 'chapeu' }, { g: [842, 1086], x: [1242, 1236], n: 'na ilha do coqueiro torto', p: 90, pipa: 4 },
  { g: [-1102, 62], x: [-1190, 1208], n: 'entre as tartarugas', p: 90, vela: 3 }, { g: [1190, -300], x: [1296, -1226], n: 'no ninho dos papagaios', p: 120, item: 'capa_arara' }, { g: [-1180, -900], x: [LG.circulo.x + 1, LG.circulo.z + 13], n: 'do lado de fora do círculo de pedras', p: 70 },
];
export const LOJA = [
  { id: 'isca', nome: 'Isca caprichada', sub: 'O peixe morde na metade do tempo', preco: 45 }, { id: 'lente', nome: 'Lente comprida', sub: 'A câmera aproxima o dobro', preco: 60 }, { id: 'garrafao', nome: 'Garapa da Dora', sub: 'Mais 24 de fôlego, para sempre', preco: 80 },
  { id: 'capa_mar', nome: 'Capa Maré', sub: 'Pano azul para a capa e a túnica', preco: 50, roupa: ['#1d8fb8', '#fff6ea'] }, { id: 'capa_ipe', nome: 'Capa Ipê-roxo', sub: 'Pano rosa para a capa e a túnica', preco: 50, roupa: ['#d65aa8', '#7a4fa3'] }, { id: 'capa_mata', nome: 'Capa Mata', sub: 'Pano verde para a capa e a túnica', preco: 50, roupa: ['#3f9a5a', '#ffcf33'] }, { id: 'chapeu', nome: 'Chapéu de palha', sub: 'Faz sombra até de noite', preco: 70 },
  { id: 'pipa5', nome: 'Pipa Noite', sub: 'Azul-escura com estrela dourada', preco: 110, pipa: 5 }, { id: 'vela1', nome: 'Vela Sol e Mar', sub: 'Pano novo para a jangada', preco: 60, vela: 1 }, { id: 'vela2', nome: 'Vela Flor', sub: 'Pano novo para a jangada', preco: 60, vela: 2 },
];
export const ICO = { peixe: '<path fill="#ff8a5a" d="M6 20c5-8 15-9 21-2l7-6v16l-7-6c-6 7-16 6-21-2z"/><circle cx="13" cy="18.5" r="1"/>', isca: '<path d="M22 6v17a6 6 0 0 1-12 0v-3l4 3"/><circle cx="22" cy="6" r="2.4" fill="#ff5a3c"/><path stroke="#c2475a" stroke-width="4" d="M27 17c5 1 1 7 5 8s1 6-3 7"/>', lente: '<path fill="#27c4d6" d="M5 15l15-4v18L5 25z"/><path fill="#ffcf33" d="M20 9h6v22h-6z"/><path fill="#cfeef2" d="M26 7c7 6 7 20 0 26z"/>', garrafao: '<path fill="#9ad06a" d="M16 6h8v7l5 6v14H11V19l5-6z"/><path d="M11 23h18M16 6h8"/>', chapeu: '<ellipse cx="20" cy="26" rx="15" ry="5" fill="#e8c987"/><path fill="#e8c987" d="M12 25c0-12 3-15 8-15s8 3 8 15c-4 3-12 3-16 0z"/><path stroke="#d1495b" stroke-width="3" d="M12.4 22c4 3 11 3 15.200 0"/>' };
export const ROUPAS = { capa_arara: ['#2b57c9', '#ffc42e'], ...Object.fromEntries(LOJA.filter(i => i.roupa).map(i => [i.id, i.roupa])) };
export const PROVAS = { lencois: 'Prova das Dunas', araucaria: 'Prova dos Pinheiros', mata: 'Prova da Mata', pico: 'A Descida do Pico' }, MEDALHA = ['', 'Bronze', 'Prata', 'Ouro'];
