// Geografia do jogo. x cresce para leste, z para sul. Unidade: metro.
export const N = 1536, CEL = 2, MEIO = 1536;

export const REGIOES = {
  vila: 'Vila da Barra', campo: 'Campo Dourado', lencois: 'Lençóis Brancos', chapada: 'Chapada Vermelha',
  araucaria: 'Serra das Araucárias', mata: 'Mata do Sussurro', pico: 'Pico do Silêncio', mar: 'Mar aberto',
};
// o que se lê ao entrar em cada região
export const FRASE_REGIAO = {
  vila: 'Cada casa tem a cara de quem mora nela', campo: 'Capim alto, ipês e lagoas', lencois: 'Dunas brancas com água no meio', chapada: 'Paredão vermelho. Dá para escalar',
  araucaria: 'Neblina, pinheiros e frio', mata: 'Sombra, rio e pedras que cantam', pico: 'Subida longa. Descanse nos degraus de pedra', mar: 'Longe da areia, nadar cansa',
};

// raio: até onde o vento devolvido alcança
export const MOINHOS = [
  { id: 'colina', nome: 'Cata-vento da Colina', x: -170, z: 830, raio: 930, cor: ['#ffcf33', '#ff5a3c'], desafio: null },
  { id: 'lencois', nome: 'Cata-vento dos Lençóis', x: 900, z: 300, raio: 820, cor: ['#27c4d6', '#fff4dc'], desafio: 'sinos' },
  { id: 'chapada', nome: 'Cata-vento da Chapada', x: -880, z: -150, raio: 820, cor: ['#ff7a2f', '#ffe08a'], desafio: 'argolas' },
  { id: 'araucaria', nome: 'Cata-vento da Serra', x: 720, z: -760, raio: 840, cor: ['#2fae72', '#d8f07a'], desafio: 'pas' },
  { id: 'mata', nome: 'Cata-vento da Mata', x: -800, z: 700, raio: 640, cor: ['#e8468f', '#ffd1e3'], desafio: 'pedras' },
  { id: 'pico', nome: 'Cata-vento do Pico', x: -130, z: -930, raio: 1100, cor: ['#4a6cf0', '#ffffff'], desafio: null },
];

// Lugares com nome. r: raio em que conta como descoberto; pad: terreno aplainado [raio, transição, altura?]; frase: o que se lê ao chegar (fraseLugar escolhe a de depois, quando a história muda o lugar)
export const LUGARES = [
  { id: 'vila', nome: 'Vila da Barra', x: 60, z: 975, r: 90, pad: [78, 60, 5], frase: 'Um chafariz, seis ruas e gente que sabe o nome de todo mundo.' },
  { id: 'colina', nome: 'Colina do Primeiro Vento', x: -170, z: 830, r: 40, pad: [15, 26], frase: 'O primeiro cata-vento da ilha foi erguido aqui. Dele se vê a vila inteira.' },
  { id: 'cais', nome: 'Cais da Barra', x: 95, z: 1088, r: 34, frase: 'Daqui saíam as jangadas. Seu Tião conhece cada nó e cada peixe.' },
  { id: 'farol', nome: 'Farol do Cabo', x: 790, z: 985, r: 55, pad: [20, 34], frase: 'A lâmpada está apagada, mas Bento ainda limpa o vidro.' },
  { id: 'ipe', nome: 'Ipê da Encruzilhada', x: 60, z: 60, r: 45, pad: [20, 40], frase: 'Os caminhos da ilha se cruzam debaixo desta árvore.' },
  { id: 'ponte', nome: 'Ponte Velha', x: -303, z: 330, r: 34, frase: 'Do outro lado, a chapada fica à direita e a mata, à esquerda.' },
  { id: 'veu', nome: 'Cachoeira do Véu', x: -512, z: 26, r: 60, frase: 'O rio inteiro cai da chapada e segue até o mar.' },
  { id: 'espelho', nome: 'Lagoa do Espelho', x: -742, z: -52, r: 62, frase: 'Água parada no alto da pedra. O céu cabe todo nela.' },
  { id: 'mesa', nome: 'Mirante da Chapada', x: -880, z: -150, r: 45, pad: [16, 24], frase: 'O chão vermelho acaba aqui. Depois, só ar.' },
  { id: 'equilibrio', nome: 'Pedra do Equilíbrio', x: -430, z: -330, r: 45, pad: [12, 24], frase: 'Uma pedra em cima da outra, e ninguém segurando.' },
  { id: 'dunas', nome: 'Duna do Cata-vento', x: 900, z: 300, r: 45, pad: [15, 38, 15], frase: 'Três sinos nas cristas em volta. A areia cobre e descobre coisas.' },
  { id: 'barco', nome: 'Barco Encalhado', x: 720, z: 520, r: 45, pad: [14, 26, 2.6], frase: 'Estrela d’Alva, diz a popa. O mar fica longe daqui.' },
  { id: 'cabana', nome: 'Cabana da Neblina', x: 560, z: -930, r: 45, pad: [16, 26], frase: 'A última casa antes da neblina. Íris não espera visita.' },
  { id: 'serra', nome: 'Clareira das Araucárias', x: 720, z: -760, r: 40, pad: [18, 26], frase: 'Pinheiros altos, chão de pinhão e silêncio.' },
  { id: 'ruinas', nome: 'Ruínas da Mata', x: -745, z: 765, r: 50, pad: [30, 26], frase: 'Quatro pedras que cantam. Quem as pôs aqui deixou a música.' },
  { id: 'sussurro', nome: 'Cata-vento do Sussurro', x: -800, z: 700, r: 32, pad: [14, 20], frase: 'A torre quase some no meio das copas.' },
  { id: 'circulo', nome: 'Círculo das Pedras', x: 330, z: -120, r: 40, pad: [18, 30], frase: 'Nove pedras em roda. Ninguém sabe quem dançava aqui.' },
  { id: 'acampamento', nome: 'Acampamento do Alpinista', x: -40, z: -690, r: 36, pad: [14, 22], frase: 'Fogo aceso, duas barracas e o Pico inteiro pela frente.' },
  { id: 'cume', nome: 'Pico do Silêncio', x: -130, z: -930, r: 34, pad: [12, 16, 432], frase: 'O ponto mais alto da ilha. Dá para ver o mar dos dois lados.' },
  { id: 'ilhota', nome: 'Ponta da Palhoça', x: 470, z: 1380, r: 60, frase: 'Um abrigo de palha e uma fogueira, longe de tudo.' },
  { id: 'torto', nome: 'Ilha do Coqueiro Torto', x: 1235, z: 1225, r: 80, frase: 'Um coqueiro que o vento dobrou e não quebrou.' },
  { id: 'tartaruga', nome: 'Ilha das Tartarugas', x: -1190, z: 1215, r: 62, frase: 'Elas atravessam o mar e voltam sempre para a mesma areia.' },
  { id: 'papagaios', nome: 'Ilhéu dos Papagaios', x: 1300, z: -1230, r: 62, frase: 'Daqui a ilha é uma sombra azul e um barulho de asas.' },
];

const DEPOIS = { farol: E => E.farol && 'A luz voltou. Os barcos passam por aqui de novo.', colina: E => E.moinhos.colina && 'Aqui o vento voltou primeiro. Da borda se vê a vila inteira.', cabana: E => E.moinhos.araucaria && 'A última casa antes da neblina. Os pinheiros voltaram a conversar.' };
export const fraseLugar = (l, E) => DEPOIS[l.id]?.(E) || l.frase || '';

// Ilhas soltas no mar: [x, z, raio, altura do morrinho]
export const ILHAS = [[1235, 1225, 66, 9], [-1190, 1215, 52, 6], [1300, -1230, 50, 16]];

export const RIO = [[-512, 26, 30], [-462, 66, 13], [-395, 130, 11], [-312, 235, 11], [-303, 330, 11], [-322, 450, 12], [-385, 590, 13], [-405, 760, 14], [-345, 930, 17], [-300, 1090, 22], [-290, 1330, 44]];
export const LAGO = { x: -742, z: -52, r: 46 };

// Estradas: [x, z, altura?]. Com altura, viram rampa.
// Calçamento da vila: praça redonda, um anel na frente dos sobrados e seis ruas. As mesmas contas valem no gerador e no sombreador.
export const RUAS = [[0, -1, 46], [-.707, -.707, 46], [.65, -.76, 47], [-1, 0, 37], [.998, .06, 38], [.36, .933, 74]], RAIO_PRACA = 21, ANEL = 33;
const sua = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function calcada(x, z) { const px = x - 60, pz = z - 975, d = Math.hypot(px, pz); if (d > 80) return 0; let m = Math.max(sua(RAIO_PRACA + .6, RAIO_PRACA - .6, d), sua(2.5, 1.7, Math.abs(d - ANEL)), sua(5.6, 4.4, Math.hypot(px - 10, pz + 34))); for (const [a, b, L] of RUAS) { const t = px * a + pz * b; if (t > 0) m = Math.max(m, sua(2.6, 1.9, Math.abs(px * b - pz * a)) * sua(L, L - 7, t)); } return m; }

export const ESTRADAS = [
  [[40, 955], [-20, 905], [-85, 868], [-152, 836]],
  [[60, 930], [48, 800], [10, 640], [36, 470], [20, 300], [52, 170], [60, 60]],
  [[60, 60], [80, -90], [30, -250], [-40, -400], [-70, -540], [-40, -672]],
  [[36, 400], [180, 350], [330, 385], [470, 345], [590, 330]],
  [[20, 300], [-110, 330], [-220, 328], [-290, 330], [-316, 330], [-420, 336], [-540, 345], [-640, 338, 20], [-770, 330, 48], [-915, 268, 82], [-1005, 140, 108], [-985, 20, 131], [-930, -70, 146], [-892, -132, 146]],
  [[60, 60], [170, -40], [262, -170], [330, -300], [440, -440], [560, -590], [660, -700], [705, -748]],
  [[-420, 336], [-500, 470], [-600, 590], [-690, 690], [-745, 745]],
  [[90, 940], [230, 880], [400, 905], [560, 975], [690, 990], [772, 988]],
  [[660, -700], [610, -800], [572, -905]],
];

// Colunas de ar quente: só sobem depois que o vento volta ali
export const TERMICAS = [
  [-120, 760], [150, 720], [-60, 520], [210, 180], [-150, 150], [100, -330], [-230, -520], [40, -780], [-290, -880],
  [-450, 190], [-600, -330], [-960, 40], [-760, 160], [470, 210], [700, 330], [980, 460], [840, 120],
  [400, -330], [610, -620], [840, -900], [520, -780], [-560, 640], [-880, 600], [620, 900], [330, 640], [-60, 1130], [430, 1290],
];
