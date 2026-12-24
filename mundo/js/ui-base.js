// Peças comuns da interface: nomes dos botões em cada aparelho, textos seguros e o desenho do cata-vento.
export const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// o que cada tecla faz, para a aba Controles: [tecla, no teclado e no controle, no toque quando é diferente]
export const TECLAS = [
  ['Andar e voar', [['W A S D', 'Andar, escalar e dirigir a pipa'], ['Mouse', 'Girar a câmera'], ['Zoom', 'Aproximar e afastar', ''], ['Espaço', 'Pular. No ar, abre ou fecha a pipa'], ['Shift', 'Correr. Planando, mergulha'], ['C', 'Rolar para escapar. Solta da parede e da pipa, e guarda a vara e a câmera']]],
  ['Fazer coisas', [['E', 'Conversar, usar e adiantar a fala'], ['Q', 'Pedir para o Caramelo farejar'], ['T', 'Golpear, também com o clique. Vários toques emendam a sequência; segure e solte para o golpe forte', 'Golpear. Vários toques emendam a sequência; segure e solte para o golpe forte'], ['F', 'Abrir a câmera', 'Abrir a câmera. Dentro dela aparecem Foto e Selfie'], ['V', 'Lançar a linha de pesca'], ['G', 'Assobiar para a Rapadura']]],
  ['Com a câmera na mão', [['E', 'Fotografar', ''], ['Q', 'Virar para uma selfie', ''], ['W A S D', 'Para cima aproxima, para baixo afasta']]],
  ['Menus', [['M', 'Mapa', ''], ['Esc', 'Pausa', ''], ['H', 'Esconder tudo para tirar foto da tela', '']]],
];
export const DEDO = { 'W A S D': 'Lado esquerdo', Mouse: 'Lado direito', 'Espaço': 'Pular', Shift: 'Correr', E: 'Agir', Q: 'Farejar', F: 'Câmera', V: 'Pescar', G: 'Assobiar', T: 'Golpe', C: 'Rolar ou Soltar', M: 'Mapa', Esc: 'Menu', Enter: 'Toque' };
// controle: a mesma posição tem outro nome em cada marca (números do mapeamento padrão do navegador)
const PAD = { 'W A S D': 'Analógico esquerdo', Mouse: 'Analógico direito', 'Espaço': 0, C: 1, E: 2, Q: 3, F: 4, Shift: 5, T: 6, M: 8, Esc: 9, G: 'Direcional ↑', V: 'Direcional ↓', Zoom: 'Direcional ← →', Enter: 0, Voltar: 1, Abas: [4, 5] }, NOMES = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options'], nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+'] }; let marca = 'xbox';
export const marcaPad = id => { marca = /054c|dualsense|dualshock|playstation/i.test(id) ? 'ps' : /057e|nintendo|joy-?con|pro controller/i.test(id) ? 'nintendo' : 'xbox'; };
const bot = i => NOMES[marca][i], TECLADO = { Zoom: 'Roda', Voltar: 'Esc', Abas: 'Q E' };
export const fonte = () => document.body.dataset.entrada || (document.body.classList.contains('toque') ? 'toque' : 'teclado'), noToque = () => fonte() === 'toque';
// nome do botão no aparelho em uso (ou no que for pedido); vazio quando não existe nele
export const tecla = (k, onde = fonte()) => { if (onde === 'toque') { const m = document.body.classList.contains('canhoto'); return m && k === 'W A S D' ? DEDO.Mouse : m && k === 'Mouse' ? DEDO['W A S D'] : DEDO[k]; } if (onde === 'controle') { const b = PAD[k]; return Array.isArray(b) ? b.map(bot).join(' ') : typeof b === 'number' ? bot(b) : b; } return TECLADO[k] || k; };
export const cv = (a, b, extra = '') => `<svg class="cv ${extra}" style="--a:${a};--b:${b}" aria-hidden="true"><use href="#cv"/></svg>`;
export const horas = s => { const m = Math.floor((s || 0) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
export function catavento(g, x, y, r, c1, c2, giro = 0) { for (let i = 0; i < 8; i++) { const a = giro + i / 8 * Math.PI * 2; g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.quadraticCurveTo(x + Math.cos(a + .5) * r * 1.05, y + Math.sin(a + .5) * r * 1.05, x + Math.cos(a + .78) * r * .62, y + Math.sin(a + .78) * r * .62); g.fill(); } }
