// Conteúdo: mapas, falas, criaturas, itens. Dá para mudar o jogo inteiro por aqui.
const grass = { k: 'grass', c: '#79b956', side: '#9a6b4c', walk: true }, path = { k: 'path', c: '#dfc08e', side: '#9a6b4c', walk: true };
const st = { k: 'stone', mat: 's', c: '#6fa3c8', side: '#3f6a98', walk: true };
const NAT = {
  '.': { ...grass, h: 0 }, ',': { ...path, h: 0 }, 'f': { ...grass, h: 0, flower: 1 }, 'T': { ...grass, h: 0, prop: 'tree', solid: 1, walk: false },
  'A': { ...grass, h: 1 }, 'a': { ...path, h: 1 }, 'F': { ...grass, h: 1, flower: 1 }, 't': { ...grass, h: 1, prop: 'tree', solid: 1, walk: false },
  '/': { ...path, h: .5, stair: 1 }, '=': { k: 'wood', c: '#b98150', side: '#7b4a30', walk: true, wood: 1, h: 0 },
};
const STONE = {
  's': { ...st, h: 0 }, 'S': { ...st, c: '#86a6d8', h: 1 }, '>': { ...st, h: .5, stair: 2 }, '=': { ...st, c: '#a98fd6', h: 0 },
  'P': { ...st, h: 0, prop: 'pillar', walk: false }, 'W': { ...st, h: 0, prop: 'wall', walk: false },
};
export const MAPS = {
  vila: {
    name: 'Vila do Farol', music: 'vila', sky: '#1d7f9c', hemi: ['#fff3d6', '#7a8fb8', 1.9], sun: ['#ffe0a8', 2.3], sunDir: [-9, 15, 5], sea: 1, depth: 2.6, tiles: NAT,
    rows: [
      '      tttttttttttt      ', '    ttAAAAAAAAAAAAtt    ', '   tAAAAAALAAAAAAAAAt   ', '   tAAFAAAAAAAAAAFAAt   ', '   tAAAAAAAAAAAAAAAAt   ', '   tAAAAAAAaaIABAAAAt   ',
      '   T.......//.......T   ', '  T........,,........T  ', '  .1.......,,....2....  ', '  .........,,.........  ', '  .........,,.........  ', ' f...Z.....,,.........f ',
      ' ..,,,,,,,,,,,,,,,,,,.. ', ' ....f..N..,,..G....... ', '  T....3...,,.....f..T  ', '  .........,,.O.......  ', '  T........,,........T  ', '    TT.....,,.....TT    ', '         ..,,..         ', '           ==           ', '           ==           ', '           ==           '],
    marks: {
      L: { t: 'farol', under: 'A' }, B: { t: 'npc', who: 'bere', id: 'bere', under: 'A' }, I: { t: 'npc', who: 'iara', id: 'iara', under: 'A', until: 'iara' },
      1: { t: 'house', w: 4, d: 3, roof: '#ffffff', under: '.' }, 2: { t: 'house', w: 4, d: 3, roof: '#8fc4ff', under: '.' }, 3: { t: 'house', w: 3, d: 2, roof: '#d8f0a0', under: '.' },
      Z: { t: 'npc', who: 'zito', id: 'zito', under: '.' }, N: { t: 'npc', who: 'nino', id: 'nino', under: '.', wander: 1 }, O: { t: 'npc', who: 'tonho', id: 'tonho', under: '.' }, G: { t: 'save', under: '.' },
    },
    start: [11.8, 8.5], exits: [{ z0: 20.6, to: 'mundo', at: [-21, 11.5], needs: 'iara' }], entry: [12, 19.4],
  },
  mundo: {
    name: 'Ilha de Areluz', music: 'trilha', world: 1, sky: '#a9dff0', hemi: ['#ffffff', '#8fae8a', 1.9], sun: ['#fff0cf', 2.2], sunDir: [-10, 17, 8],
    road: [[-22, 13], [-14, 9], [-8, 1], [2, 2], [9, -6], [17, -8], [21, -14]],
    places: [{ kind: 'vila', x: -23, z: 14.5, r: 3.1, to: 'vila', name: 'Vila do Farol' }, { kind: 'templo', x: 21.5, z: -16, r: 3.2, to: 'santuario', name: 'Santuário da Maré' }],
    mons: [[-14, 6, 'gotejo', ['gotejo', 'gotejo']], [-6, 4, 'gotejo', ['gotejo', 'gotejo']], [3, -1, 'pinca', ['pinca', 'gotejo']], [9, -3, 'gotejo', ['gotejo', 'gotejo', 'gotejo']], [15, -10, 'pinca', ['pinca', 'pinca']]].map(([x, z, who, foes]) => ({ t: 'mon', x, z, who, foes })),
    things: [{ t: 'chest', x: -9, z: 7, item: ['gelL', 1] }, { t: 'chest', x: 12, z: -1.5, item: ['gelM', 2] }, { t: 'save', x: 17, z: -11.4 }],
  },
  santuario: {
    name: 'Santuário da Maré', music: 'santuario', sky: '#081a3a', hemi: ['#a9c8ff', '#5b3f9c', 2], sun: ['#9fd8ff', 1.7], sunDir: [-8, 16, 6], depth: 3, tiles: STONE,
    rows: [
      '          WWWWWWW          ', '          WsssssW          ', '          PsssssP          ', '          WsskssW          ', '          PsssssP          ', '          WsssssW          ', '          WWYssWW          ',
      '  WWWWWW  WWsssWW  WWWWWWW ', ' WWs$sWW  WsssssW  WSSS$SW ', ' WssqssW  PisssgW  WSSuSSW ', ' WsssssW  WsssssW  WSSSSSW ', ' Wsssmss==sssssss==>SSmSSW ', ' WsssssW  WssssgW  WSSSSSW ', ' WWWWWWW  PsssssP  WWWWWWW ', '          WsssssW          ', '          WsvssGW          ', '          WsssssW          ', '          WWsssWW          ', '            sss            ', '            sss            '],
    marks: {
      k: { t: 'mon', who: 'guardiao', boss: 1, foes: ['guardiao'], gone: 'boss', under: 's' }, Y: { t: 'gate', under: 's' }, $: { t: 'chest', item: ['gelG', 1], under: 's' }, i: { t: 'sign', under: 's' },
      q: { t: 'braz', n: 0, under: 's' }, u: { t: 'braz', n: 1, under: 'S' }, v: { t: 'braz', n: 2, under: 's' }, G: { t: 'save', under: 's' },
      m: { t: 'mon', who: 'lume', foes: ['lume', 'pinca'], under: 's' }, g: { t: 'mon', who: 'pinca', foes: ['lume', 'lume'], under: 's' },
    },
    exits: [{ z0: 19.3, to: 'mundo', at: [19.4, -11.6] }], entry: [13.5, 18.2],
  },
};
export const MONS = {
  gotejo: { name: 'Gotejo', hp: 400, atk: 40, def: 6, spd: 2.2, xp: 24, gold: 18, reach: 1.5, wind: .55, h: 1.1, kind: 'hop' },
  pinca: { name: 'Pinçudo', hp: 620, atk: 58, def: 14, spd: 1.6, xp: 40, gold: 30, reach: 1.9, wind: .7, h: 1.2, kind: 'claw', armor: 1 },
  lume: { name: 'Lume-d’água', hp: 540, atk: 62, def: 8, spd: 1.7, xp: 46, gold: 36, reach: 6, wind: .8, h: 1.6, kind: 'zap', fly: .7 },
  guardiao: { name: 'Guardião Abissal', hp: 5200, atk: 78, def: 16, spd: 1.7, xp: 400, gold: 500, reach: 3.2, wind: .75, h: 3.4, kind: 'boss', boss: 1 },
};
export const ITEMS = {
  gelM: { name: 'Gel de maçã', desc: 'Recupera 40% do HP de Téo e Iara.', price: 40, hp: .4 }, gelL: { name: 'Gel de laranja', desc: 'Recupera 40% do TP de Téo e Iara.', price: 60, tp: .4 }, gelG: { name: 'Gel dourado', desc: 'Recupera tudo e levanta Iara.', price: 220, hp: 1, tp: 1 },
};
export const NAMES = { teo: 'Téo', iara: 'Iara', bere: 'Dona Berê', zito: 'Zito', nino: 'Nino', tonho: 'Seu Tonho', aviso: '' };
export const goal = f => !f.iara ? 'Fale com Dona Berê, no alto da escada' : !f.portao ? 'Siga a estrada até o Santuário da Maré e abra o portão' : !f.boss ? 'Enfrente o Guardião Abissal' : !f.fim ? 'Leve a Chama de volta para Dona Berê' : 'Capítulo 1 completo. Explore à vontade';
export const TALK = {
  intro: [['teo', 'O farol... apagou? Em cem anos isso nunca aconteceu.'], ['teo', 'Dona Berê deve estar lá em cima. É melhor eu correr.']],
  bere0: [['bere', 'Téo! A Chama saiu voando da lanterna, como se alguém a chamasse.'], ['teo', 'Quem chama uma chama?'], ['bere', 'O Santuário da Maré. Sem a luz do farol, o mar vai subir até cobrir a vila.'], ['iara', 'Eu tenho o mapa da estrada. E um cajado. E pouca paciência.'], ['teo', 'Iara! Você vem junto?'], ['iara', 'Alguém precisa cuidar de você. Vamos pela ponte, ao sul.']],
  bere1: [['bere', 'A ponte fica ao sul, descendo a rua. Voltem inteiros, os dois.']],
  bereFim: [['teo', 'Dona Berê, trouxemos a Chama!'], ['bere', 'Ela está mais quente do que antes. O que vocês viram lá embaixo?'], ['iara', 'Um guardião. Ele não roubou a Chama. Estava escondendo ela de alguém.'], ['bere', 'Então o pior ainda não chegou. Mas hoje, crianças, hoje temos luz.']],
  bere2: [['bere', 'Olhe só esse facho. Dá para ver do outro lado do mundo.']],
  nino: [['nino', 'Quando o bicho pisca um “!”, ele vai atacar. Aí é só defender!'], ['nino', 'E golpe comum emendado em arte dá um montão de acertos.']], ninoFim: [['nino', 'Você lutou com um gigante DE VERDADE?']],
  tonho: [['tonho', 'O mar anda nervoso. Peguei três peixes e um deles pediu desculpa.'], ['tonho', 'As lanternas azuis curam e guardam o seu progresso. Use sem dó.']],
  trava: [['teo', 'Não posso sair sem falar com Dona Berê.']],
  placa: [['aviso', '“A primeira dorme onde o sol se põe. A segunda vê do alto. A última recebe quem chega.”'], ['iara', 'São os três braseiros. O sol se põe a oeste... à esquerda no mapa.']],
  erro: [['iara', 'Apagou tudo. A ordem importa. Vamos reler a pedra no salão.']], abriu: [['teo', 'O portão abriu!'], ['iara', 'E tem alguma coisa grande respirando lá dentro. Prepare os géis.']],
  chefe: [['teo', 'Ele está com a Chama no peito!'], ['iara', 'Ele se arma antes de cada golpe. Defenda, depois ataque!']],
  venceu: [['teo', 'A Chama... ela veio até a minha mão.'], ['iara', 'Você ouviu? Antes de cair, ele disse “escondam-na”.'], ['teo', 'De quem?'], ['iara', 'Vamos para casa, Téo. Agora.']],
};
