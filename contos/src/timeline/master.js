// Cada conto é uma parte única de 90 s. Tudo é função do tempo absoluto T (0–90 s).
export const FPS = 60, DURATION = 90, FRAMES = DURATION * FPS;
export const STORIES = [
  { id: 'dragao', n: 1, title: 'O Milésimo Dragão' },
  { id: 'farol', n: 2, title: 'O Farol no Fim do Mundo' },
  { id: 'gota', n: 3, title: 'O Reino Dentro da Gota' },
  { id: 'ninja', n: 4, title: 'O Garoto da Raposa de Fogo' },
  ...['O Dia em que Meu Irmão Perdeu o Rosto', 'A Voz na Máscara', 'A Garota da Máscara de Raposa', 'A Primeira Rachadura', 'O Capitão Sem Rachaduras',
    'Mil Rostos', 'A Torre do Silêncio', 'Dentro da Máscara do Tigre', 'O Festival das Máscaras', 'Máscara em Branco'].map((title, i) => ({ id: 'mascara' + String(i + 1).padStart(2, '0'), n: 5 + i, title })),
];
