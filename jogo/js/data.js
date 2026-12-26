// Conteúdo: mapas, falas, criaturas, itens. Dá para mudar o jogo inteiro por aqui.
const grass = { k: 'grass', c: '#79b956', side: '#9a6b4c', walk: true }, path = { k: 'path', c: '#dfc08e', side: '#9a6b4c', walk: true };
const st = { k: 'stone', mat: 's', c: '#a9bcc6', side: '#5d7fa8', walk: true };
export const NAT = {
  '.': { ...grass, h: 0 }, ',': { ...path, h: 0 }, 'f': { ...grass, h: 0, flower: 1 }, 'T': { ...grass, h: 0, prop: 'tree', solid: 1, walk: false },
  'A': { ...grass, h: 1 }, 'a': { ...path, h: 1 }, 'F': { ...grass, h: 1, flower: 1 }, 't': { ...grass, h: 1, prop: 'tree', solid: 1, walk: false },
  'b': { ...grass, h: 1, prop: 'rock', solid: 1, walk: false }, '/': { ...path, h: .5, stair: 1 }, '=': { k: 'wood', c: '#b98150', side: '#7b4a30', walk: true, wood: 1, h: 0 },
};
export const STONE = {
  's': { ...st, h: 0 }, 'S': { ...st, c: '#c3b6da', h: 1 }, '>': { ...st, h: .5, stair: 2 }, '=': { ...st, c: '#a98fd6', h: 0 },
  'P': { ...st, h: 0, prop: 'pillar', walk: false }, 'W': { ...st, h: 0, prop: 'wall', walk: false },
};
export const dye = (T, g, w, side) => Object.fromEntries(Object.entries(T).map(([k, t]) => [k, t.k === 'grass' ? { ...t, c: g, side } : t.k === 'path' ? { ...t, c: w, side } : { ...t }]));
const NEVE = dye(NAT, '#ffffff', '#cdd8ec', '#7f8db0'), sand = { k: 'stone', mat: 's', c: '#f0cf94', side: '#b98a58', walk: true, h: 0 };
const AREIA = { ...dye(NAT, '#f3dfb6', '#fbe9c4', '#c09468'), s: sand, P: { ...sand, prop: 'pillar', walk: false }, W: { ...sand, prop: 'wall', walk: false }, r: { ...sand, c: '#e0a860', rune: 1 } };
/** onde os bichos aparecem no mapa-múndi; os seis de baixo são chefes opcionais */
const MONSMUNDO = [...Object.entries({ praia: [[-14, 6], [-10, 4], [-17, 13], [-6, 4]], campo: [[3, -1], [9, -3], [15, -10], [24, -4], [21, 4], [-14, -8]], neve: [[-7, -8], [2, -10], [-9, -16]], areia: [[5, 9.5], [10, 13], [11, 19]] }).flatMap(([bando, l]) => l.map(([x, z]) => ({ t: 'mon', x, z, bando }))),
  ...Object.entries({ glacial: [3, -20, 8], rubro: [13, 17, 8], noturno: [17.5, -21.5, 10], dourado: [29, 0, 12], sombrio: [-19, -14, 14], serafim: [27, 10, 15] }).map(([who, [x, z, nv]]) => ({ t: 'mon', x, z, nv, who, foes: [who], fixo: 1, gone: 'v_' + who }))];
export const MAPS = {
  vila: {
    name: 'Vila do Farol', vida: { bichos: [['galinha', 7.4, 12.4], ['galinha', 6.6, 13.2], ['galinha', 5.6, 11], ['gato', 14.8, 9.6], ['gato', 8.2, 5]], borb: [[8, 15.6], [15.6, 12.4], [6, 16], [16, 15.4], [14, 4.6]], vaga: [[17, 13.8], [18.8, 11.6], [5, 14.4], [16, 16.4]], gaiv: 3, peixes: 1 }, look: { amb: '#f6e8d8', cloud: .5, shade: [.86, .92, 1.16], high: [1.05, 1.01, .93], sat: 1.05, mist: ['#ffe2bc', -1.6, -.6, .16, .8], dof: [9, 13, 6, 13, .8, .75] }, ground: { way: 'cobble', wayColor: '#e9d2ac', ks: .19, tint: ['#fff3c4', '#bfe8c0'] }, music: 'vila', sky: '#1d7f9c', hemi: ['#fff3d6', '#7a8fb8', 1.9], sun: ['#ffe0a8', 2.3], sunDir: [-9, 15, 5], sea: 1, depth: 2.6, tiles: NAT,
    rows: [
      '      tttttttttttt      ', '    ttAAAAAAAAAAAAtt    ', '   tAAAAAALAAAAAAAAAt   ', '   tAAFAAAAAAAAAAFAAt   ', '   tAAAAAAAAAAAAAAAAt   ', '   tAAAAAAAaaIABAAAAt   ',
      '   T.......//.......T   ', '  T........,,........T  ', '  .1.......,,....2....  ', '  .........,,.........  ', '  .........,,.........  ', ' f...Z.....,,.........f ',
      ' ..,,,,,,,,,,,,,,,,,,.. ', ' ....f..N..,,..G....... ', '  T....3...,,.....f..T  ', '  .........,,.O.......  ', '  T........,,........T  ', '    TT.....,,.....TT    ', '         ..,,..         ', '           ==           ', '           ==           ', '           ==           '],
    marks: {
      L: { t: 'farol', under: 'A' }, B: { t: 'npc', who: 'bere', id: 'bere', under: 'A' }, I: { t: 'npc', who: 'iara', id: 'iara', under: 'A', until: 'iara' },
      1: { t: 'house', w: 4, d: 3, roof: '#c2503d', under: '.' }, 2: { t: 'house', w: 4, d: 3, roof: '#4f78b8', under: '.' }, 3: { t: 'house', w: 3, d: 2, roof: '#5a9a58', under: '.' },
      Z: { t: 'npc', who: 'zito', id: 'zito', under: '.' }, N: { t: 'npc', who: 'nino', id: 'nino', under: '.', wander: 1 }, O: { t: 'npc', who: 'tonho', id: 'tonho', under: '.' }, G: { t: 'save', under: '.' },
    },
    air: 'petala', deco: [['well', 8.6, 14.6, 0], ['stall', 8.6, 10.4, 0], ['barrel', 3.2, 11.6, 0], ['barrel', 3.8, 11.9, 0], ['crate', 10.4, 10.5, .3, 1], ['crate', 7.6, 8.6, .2], ['barrel', 14.4, 8.4, 0], ['line', 17.5, 14.6, .2], ['post', 10.2, 13.6, 0], ['post', 13.9, 8.9, 0], ['post', 10.2, 17.4, 0], ['post', 13.8, 19, 0], ['fence', 5.2, 17.6, 0, 3], ['fence', 17.4, 17.6, 0, 3], ['boat', 15.2, 21, 1.2, 0, 0], ['moinho', 17.4, 3.4, 0], ['lago', 17.7, 12.5, 0, 1.1], ['horta', 4.4, 9.2, 0], ['festao', 12, 14.6, 0, 3.4], ['feno', 18.6, 10.3, .4], ['festao', 12, 17.9, 0, 3.2], ['ilhota', -1.6, 17.6, 0, 1.3, 0], ['ilhota', 21.6, 20.6, 0, 1, 0], ['ilhota', 3.4, 21.6, 0, .8, 0], ['boat', 7.6, 21.2, .5, 0, 0], ['crate', 13.6, 19.9, .5, 1], ['bush', 10.1, 5.6, 0], ['bush', 13.7, 6.4, 0, .6, 0], ['bush', 8.6, 8.4, 0, .7, 0]],
    start: [11.8, 8.5], exits: [{ z0: 20.6, to: 'mundo', at: [-19.6, 11], needs: 'iara' }], entry: [12, 19.4],
  },
  mundo: {
    name: 'Ilha de Areluz', vida: { bichos: [['lebre', -12, 5.4, 2], ['lebre', 5, -5.5, 2], ['lebre', -5.6, -5.4, 2], ['galinha', -19.4, 14.6]], borb: [[-16, 11.6], [-9, 4], [0, 3.6], [8, -4], [13, -9.4], [-2, .6]], gaiv: 4 }, look: { amb: '#fffaf0', cloud: .55, shade: [.88, .95, 1.14], high: [1.04, 1.01, .95], sat: 1.12, mist: ['#e4f3f8', .2, 1.5, .16, 1.4], dof: [5.4, 7.4, 16, 60, .9, .5] }, music: 'trilha', world: 1, sky: '#a9dff0', haze: '#cfe9f2', hemi: ['#ffffff', '#8fae8a', 1.9], sun: ['#fff0cf', 2.2], sunDir: [-10, 17, 8],
    roads: [[[-22, 13], [-14, 9], [-8, 1], [2, 2], [9, -6], [17, -8], [21, -14]], [[-8, 1], [-8, -6], [-4, -11], [-3, -16]], [[2, 2], [4.5, 8], [7, 15]]],
    places: [{ kind: 'vila', x: -23, z: 14.5, r: 3.1, to: 'vila', name: 'Vila do Farol' }, { kind: 'templo', x: 21.5, z: -16, r: 3.2, to: 'santuario', name: 'Santuário da Maré' },
      { kind: 'norte', x: -3, z: -17, r: 1.25, to: 'norte', name: 'Fiorde de Eira', color: '#6fdcff' }, { kind: 'sol', x: 7, z: 16, r: 1.25, to: 'sol', name: 'Vale do Sol Poente', color: '#ffb84a' }],
    mons: MONSMUNDO,
    things: [{ t: 'chest', x: -9, z: 7, item: ['gelL', 1] }, { t: 'chest', x: 12, z: -1.5, item: ['viking', 1] }, { t: 'save', x: 17, z: -11.4 }, { t: 'save', x: -5.6, z: -1.6 }, { t: 'chest', x: -1.2, z: -12.4, item: ['gelL', 1] }, { t: 'chest', x: 8.8, z: 12.6, item: ['gelM', 2] }],
  },
  santuario: {
    name: 'Santuário da Maré', vida: { cardume: [[8, 2.2, 15.5, 2, '#ffb35c', 9], [20, 1.4, 14.6, 2, '#ff8296', 9], [13.5, 3.4, 9, 3.4, '#8fe6ff', 10]] }, look: { amb: '#c3cbe6', caustic: .5, shade: [.86, .88, 1.16], high: [1.03, 1.02, .98], sat: .92, mist: ['#1f78b4', -5, -.8, .5, 2.2], dof: [9, 13, 7, 14, .8, .7] }, music: 'santuario', sky: '#081a3a', hemi: ['#d6e2ff', '#6f5aa6', 1.8], sun: ['#ffeccf', 1.9], sunDir: [-8, 16, 6], depth: 3, tiles: STONE, biome: 'mar', air: 'bolha', arena: 'santuario', tint: '#cfe0ff', water: ['#0a2a5e', '#14508c', '#2f8fc0'], deco: [['naufragio', 6.2, 17.6, .5, 0, 0], ['ossada', 21, 17.8, -.4, 0, 0], ['crystal', 11.4, 16.5, 0, 3], ['crystal', 15.6, 1.5, 0, 6], ['crystal', 11.4, 1.5, 0, 8], ['coral', 6.4, 8.5, 0, '#ff8296'], ['coral', 3.4, 12.4, 0, '#ffb35c'], ['kelp', 11.4, 9.4, 0], ['kelp', 15.5, 13.5, 0], ['kelp', 19.5, 12.4, 0]],
    rows: [
      '          WWWWWWW          ', '          WsssssW          ', '          PsssssP          ', '          WsskssW          ', '          PsssssP          ', '          WsssssW          ', '          WWYssWW          ',
      '  WWWWWW  WWsssWW  WWWWWWW ', ' WWs$sWW  WsssssW  WSSS$SW ', ' WssqssW  PisssgW  WSSuSSW ', ' WsssssW  WsssssW  WSSSSSW ', ' Wsssmss==sssssss==>SSmSSW ', ' WsssssW  WssssgW  WSSSSSW ', ' WWWWWWW  PsssssP  WWWWWWW ', '          WsssssW          ', '          WsvssGW          ', '          WsssssW          ', '          WWsssWW          ', '            sss            ', '            sss            '],
    marks: {
      k: { t: 'mon', who: 'guardiao', boss: 1, foes: ['guardiao'], gone: 'boss', under: 's' }, Y: { t: 'gate', under: 's' }, $: { t: 'chest', item: ['gelG', 1], under: 's' }, i: { t: 'sign', under: 's' },
      q: { t: 'braz', n: 0, under: 's' }, u: { t: 'braz', n: 1, under: 'S' }, v: { t: 'braz', n: 2, under: 's' }, G: { t: 'save', under: 's' },
      m: { t: 'mon', bando: 'ruina', under: 's' }, g: { t: 'mon', bando: 'ruina', under: 's' },
    },
    exits: [{ z0: 19.3, to: 'mundo', at: [19.4, -11.6] }], entry: [13.5, 18.2],
  },
  norte: {
    name: 'Fiorde de Eira', vida: { bichos: [['lebre', 16.4, 12.4, 2.4], ['lebre', 6, 16.6, 2], ['lebre', 16.4, 8.6, 1.6]], gaiv: 2, peixes: 1 }, look: { amb: '#a3b0d6', cloud: .25, aurora: .42, shade: [.88, .95, 1.12], high: [1.06, 1.01, .95], sat: 1, mist: ['#b9d2f4', -1.8, -.3, .3, 1.2], dof: [9, 13, 6, 13, .8, .75] }, ground: { field: 'snow', way: 'dirt', wayColor: '#b9bccb', ks: .26, tint: ['#ffffff', '#d5e4ff'] }, music: 'norte', sky: '#3f6f9f', hemi: ['#f4f7ff', '#a9b8e0', 2.35], sun: ['#fff0dc', 2.3], sunDir: [-9, 14, 6], sea: 1, depth: 2.8, tiles: NEVE, biome: 'neve', air: 'neve', arena: 'norte', water: ['#123f73', '#2f7fae', '#a9e6ee'], grade: [.97, 1, 1.05],
    rows: [
      '      tttttttttttt      ', '     ttAAAAAAAAAAtt     ', '     tAAAAAaKAAAAAt     ', '     tAAAAAaaAAAAAt     ', '     ttAAAAaaAAAAbb     ', '      tttttYaabbbb      ', '    ttAAAALaaaAAAAbt    ', '   tAAdAAAAaaaAAAAAAt   ', '   tAAAAA$AaaaAAAeAAt   ',
      '   T.......//.......T   ', '  ..1......,,....2....  ', '  .........,,.........  ', '  .........,,.........  ', '  T........,,........T  ', ' ..,,,,,,,,,,,,,,,,,,.. ', ' .....H.S..,,....d..... ', '  .........,,.........  ', '  T..G.....,,........T  ', '    TT.....,,.....TT    ', '         ..,,..         ', '           ==           ', '           ==           '],
    marks: {
      K: { t: 'mon', who: 'jotun', boss: 1, foes: ['jotun'], gone: 'norte', under: 'a' }, Y: { t: 'gate', flag: 'vento', under: 'a' }, L: { t: 'npc', who: 'loki', id: 'loki', under: 'A' }, H: { t: 'npc', who: 'thor', id: 'thor', under: '.' }, S: { t: 'npc', who: 'sigrun', id: 'thor', under: '.', until: 'sigrun' },
      d: { t: 'mon', bando: 'neve', under: '.' }, e: { t: 'mon', bando: 'neve', under: 'A' }, $: { t: 'chest', item: ['gelG', 1], under: 'A' }, G: { t: 'save', under: '.' },
      1: { t: 'house', kind: 'norte', w: 5, d: 3, under: '.' }, 2: { t: 'house', kind: 'norte', w: 4, d: 3, under: '.' },
    },
    deco: [['lobo', 8.4, 6.7, 0], ['lobo', 15.2, 8.4, 0], ['rune', 8.6, 3.2, 0, 1.9], ['rune', 15.4, 2.4, 0, 1.9], ['rune', 14.6, 11.2, 0, 1.5], ['barrel', 9.4, 12.6, 0], ['crate', 9.5, 11.5, .3], ['barrel', 16.4, 12.6, 0], ['post', 10.3, 13.5, 0], ['post', 13.8, 17.4, 0], ['fence', 17.4, 17.4, 0, 3], ['drakkar', 6.4, 21.4, .5, 0, 0], ['fogueira', 8.3, 13.6, 0], ['secador', 17.6, 14.9, .1], ['estandarte', 10.5, 9.2, 0, '#b8443a'], ['estandarte', 13.5, 9.2, 0, '#3f6fb8'], ['floco', 16.4, 21, 0, 1.1, 0], ['floco', 19.4, 20.4, 0, .8, 0], ['floco', 1.4, 19.2, 0, 1.2, 0], ['floco', -.8, 15.6, 0, .7, 0], ['floco', 25.2, 13.6, 0, 1, 0], ['rock', 19.4, 16.6, 0, .7], ['rock', 3.6, 16.2, 0, .6]],
    exits: [{ z0: 20.6, to: 'mundo', at: [-3.4, -13.4] }], entry: [12, 19.4],
  },
  sol: {
    name: 'Vale do Sol Poente', vida: { bichos: [['ibis', 7.8, 16.2, 1], ['ibis', 8.6, 17, 1], ['gato', 6.6, 14.3], ['gato', 16.4, 10.4]], gaiv: 2, peixes: 1 }, look: { amb: '#f6e6d6', cloud: .3, shade: [.98, .9, 1.1], high: [1.04, 1.01, .92], sat: .94, mist: ['#ffdcae', -1.6, -.5, .18, .8], dof: [9, 13, 6, 13, .8, .75] }, ground: { field: 'dune', way: 'cobble', wayColor: '#ffe6b4', ks: .15, tint: ['#fff6e0', '#f6d2ae'] }, music: 'sol', sky: '#d98f5a', hemi: ['#fff0d2', '#c98a72', 1.8], sun: ['#ffd08a', 2.5], sunDir: [-11, 13, 5], sea: 1, depth: 2.4, tiles: AREIA, biome: 'areia', air: 'areia', arena: 'sol', water: ['#0f6a86', '#2fa6a8', '#a5ecc8'], grade: [1.05, 1, .95],
    rows: [
      '      WWWWWWWWWWWW      ', '      WssrssssrssW      ', '      PsssssKssssP      ', '      WssrssssrssW      ', '      PssssssssssP      ', '      WWWWWYssWWWW      ', '   T......P,,,P.....T   ', '  .........,,,........  ', ' ..m.......,,N......... ', '  T........,,........T  ',
      '  ..1......,,....2....  ', '  .........,,.........  ', '  .........,,.........  ', ' ..,,,,,,,,,,,,,,,,,,.. ', ' ....B....I,,.......... ', '  ...    ..,,.G.......  ', '  T..    f.,,...n.....  ', '  T.f...f..,,........T  ', '    TT.....,,...$.TT    ', '         ..,,..         ', '           ==           ', '           ==           '],
    marks: {
      K: { t: 'mon', who: 'apofis', boss: 1, foes: ['apofis'], gone: 'sol', under: 's' }, Y: { t: 'gate', flag: 'balanca', under: 's' }, N: { t: 'npc', who: 'anubis', id: 'anubis', under: '.', until: 'anubis' }, B: { t: 'npc', who: 'bastet', id: 'bastet', under: '.' }, I: { t: 'npc', who: 'isis', id: 'isis', under: '.' },
      m: { t: 'mon', bando: 'areia', under: '.' }, n: { t: 'mon', bando: 'areia', under: '.' }, $: { t: 'chest', item: ['corsario', 1], under: '.' }, G: { t: 'save', under: '.' },
      1: { t: 'house', kind: 'sol', w: 4, d: 3, under: '.' }, 2: { t: 'house', kind: 'sol', w: 4, d: 3, under: '.' },
    },
    deco: [['esfinge', 8.2, 7.4, 0], ['esfinge', 16.4, 7.4, 0], ['obelisk', 9.8, 10.4, 0, 2.6], ['obelisk', 15.6, 9.2, 0, 2.6], ['stall', 5.2, 13, 0], ['crate', 7, 13.2, .3, 1], ['barrel', 3.5, 13.3, 0], ['post', 10.3, 17.2, 0], ['post', 13.8, 17.4, 0], ['bush', 8.6, 15.4, 0, .6, 0], ['bush', 3.8, 16.2, 0, .6, 0], ['boat', 15.4, 21, 1.1, 0, 0], ['colosso', 18.9, 12.6, 0], ['tenda', 4.2, 9.2, 0, '#c9433a'], ['vasos', 7.7, 12.6, 0], ['vasos', 15.5, 13.4, .8], ['vasos', 4.6, 14.9, 2], ['estandarte', 10.4, 7, 0, '#2f7fa8'], ['estandarte', 13.9, 7, 0, '#c9433a'], ['rock', 19.6, 16.6, 0, .6]],
    exits: [{ z0: 20.6, to: 'mundo', at: [5.8, 12.2] }], entry: [12, 19.4],
  },
};
/** hp, atk, def, spd, xp, gold | alcance, preparo, altura | jeito de atacar | extras */
export const BICHO = (hp, atk, def, spd, xp, gold, reach, wind, h, kind, mais) => ({ hp, atk, def, spd, xp, gold, reach, wind, h, kind, ...mais });
export const MONS = {
  gotejo: { name: 'Gotejo', ...BICHO(400, 40, 6, 2.2, 24, 18, 1.5, .55, 1.1, 'hop') },
  gosma: { name: 'Gosma Risonha', ...BICHO(420, 41, 6, 2, 25, 20, 1.5, .55, 1.25, 'hop') },
  azulim: { name: 'Gotejo Azul', ...BICHO(440, 42, 6, 2.1, 26, 20, 1.5, .55, 1.1, 'hop') },
  abelha: { name: 'Zangão', ...BICHO(360, 46, 5, 2.5, 28, 20, 2, .5, 1.1, 'claw', { fly: .6 }) },
  planta: { name: 'Boca-de-Mata', ...BICHO(520, 48, 8, .9, 32, 24, 2, .65, 1.35, 'claw') },
  javali: { name: 'Javali Bravo', ...BICHO(620, 52, 12, 2.3, 38, 26, 2.2, .7, 1.25, 'hop') },
  goblin: { name: 'Goblin Lanceiro', ...BICHO(520, 50, 8, 1.9, 36, 30, 2.2, .6, 1.5, 'claw') },
  duende: { name: 'Duende do Brejo', ...BICHO(540, 52, 8, 2.1, 38, 32, 2.1, .55, 1.55, 'claw') },
  morcego: { name: 'Morcego da Gruta', ...BICHO(420, 52, 6, 2.7, 38, 26, 1.9, .45, 1.2, 'claw', { fly: .8 }) },
  lobo: { name: 'Lobo Cinzento', ...BICHO(440, 50, 7, 2.6, 34, 22, 2, .5, 1.15, 'hop') },
  aranha: { name: 'Aranha Púrpura', ...BICHO(460, 52, 8, 2.3, 36, 24, 1.8, .55, 1.1, 'hop') },
  louva: { name: 'Louva-a-deus', ...BICHO(540, 56, 9, 2, 42, 28, 2.2, .55, 1.5, 'claw') },
  ladrao: { name: 'Ladrão das Dunas', ...BICHO(520, 58, 8, 2.5, 44, 48, 1.9, .45, 1.5, 'claw') },
  zumbi: { name: 'Afogado', ...BICHO(640, 54, 7, 1.2, 42, 26, 1.7, .8, 1.65, 'claw') },
  pinca: { name: 'Pinçudo', ...BICHO(620, 58, 14, 1.6, 40, 30, 1.9, .7, 1.2, 'claw', { armor: 1 }) },
  arvore: { name: 'Velho Carvalho', ...BICHO(900, 60, 14, 1, 62, 44, 2.2, .85, 2.1, 'claw', { armor: 1 }) },
  ogro: { name: 'Ogro do Brejo', ...BICHO(860, 64, 12, 1.4, 60, 46, 2.1, .8, 1.95, 'claw') },
  esqueleto: { name: 'Esqueleto', ...BICHO(520, 58, 9, 1.9, 46, 34, 2.2, .6, 1.55, 'claw') },
  arqueiro: { name: 'Arqueiro de Ossos', ...BICHO(560, 64, 8, 1.5, 56, 44, 6.5, .8, 1.65, 'zap', { c: '#ffe9b8' }) },
  draugr: { name: 'Draugr', ...BICHO(640, 62, 12, 1.7, 52, 40, 2, .7, 1.65, 'claw') },
  gelinho: { name: 'Gelinho', ...BICHO(480, 56, 12, 2, 44, 32, 1.5, .6, 1.2, 'hop') },
  lobisomem: { name: 'Ulfhednar', ...BICHO(760, 66, 11, 2.3, 62, 46, 2.2, .6, 1.75, 'claw') },
  troll: { name: 'Troll de Pedra', ...BICHO(1050, 68, 18, 1.2, 74, 58, 2.2, .85, 2, 'claw', { armor: 1 }) },
  geleira: { name: 'Golem de Gelo', ...BICHO(1000, 68, 18, 1.2, 74, 58, 2.2, .85, 2, 'claw', { armor: 1 }) },
  nevasco: { name: 'Dragãozinho de Neve', ...BICHO(760, 66, 12, 1.9, 66, 52, 6, .7, 1.6, 'zap', { fly: .35, c: '#9fe6ff' }) },
  valquiria: { name: 'Valquíria Caída', ...BICHO(780, 70, 14, 2.1, 70, 60, 2.2, .55, 1.8, 'claw') },
  fantasma: { name: 'Fantasma do Fiorde', ...BICHO(520, 62, 6, 1.6, 52, 36, 6, .8, 1.7, 'zap', { fly: .3, c: '#8fdcff' }) },
  mumia: { name: 'Múmia', ...BICHO(700, 64, 10, 1.4, 56, 44, 1.7, .75, 1.6, 'claw') },
  escorpiao: { name: 'Escorpião Rubro', ...BICHO(560, 66, 14, 2, 54, 42, 2, .6, 1.4, 'claw', { armor: 1 }) },
  brasa: { name: 'Brasinha', ...BICHO(500, 60, 8, 2.1, 48, 34, 1.5, .55, 1.3, 'hop') },
  chama: { name: 'Chama Solar', ...BICHO(560, 64, 9, 1.7, 56, 42, 6, .75, 1.6, 'zap', { c: '#ff9a3c' }) },
  harpia: { name: 'Harpia', ...BICHO(540, 64, 8, 2.4, 56, 42, 2.1, .5, 1.6, 'claw', { fly: .5 }) },
  diabrete: { name: 'Diabrete', ...BICHO(700, 68, 11, 1.8, 66, 54, 6, .75, 1.7, 'zap', { c: '#ff7a2c' }) },
  chifrudo: { name: 'Dragonete Chifrudo', ...BICHO(820, 68, 14, 1.7, 72, 60, 2.2, .7, 1.6, 'claw') },
  magma: { name: 'Casca de Magma', ...BICHO(900, 68, 18, 1.1, 72, 56, 2, .85, 1.6, 'claw', { armor: 1 }) },
  igneo: { name: 'Golem Ígneo', ...BICHO(1000, 70, 16, 1.3, 78, 62, 2.2, .8, 2, 'claw') },
  lume: { name: 'Lume-d’água', ...BICHO(540, 62, 8, 1.7, 46, 36, 6, .8, 1.6, 'zap', { c: '#6fd8ff' }) },
  sombra: { name: 'Gota Sombria', ...BICHO(560, 66, 10, 2.1, 52, 38, 1.5, .55, 1.2, 'hop') },
  cavaleiro: { name: 'Armadura Vazia', ...BICHO(720, 68, 18, 1.6, 66, 52, 2.3, .65, 1.6, 'claw', { armor: 1 }) },
  naga: { name: 'Naga', ...BICHO(780, 70, 12, 1.8, 70, 56, 2.3, .65, 1.8, 'claw') },
  espectro: { name: 'Espectro', ...BICHO(620, 70, 8, 1.9, 64, 48, 2.1, .6, 1.7, 'claw', { fly: .3 }) },
  olho: { name: 'Olho Abissal', ...BICHO(640, 68, 9, 1.4, 64, 50, 6, .75, 1.5, 'zap', { fly: .5, c: '#ff6fb0' }) },
  sacerdote: { name: 'Sacerdote do Vazio', ...BICHO(640, 72, 9, 1.4, 70, 60, 6, .85, 1.8, 'zap', { c: '#c98cff' }) },
  gargula: { name: 'Gárgula', ...BICHO(840, 70, 18, 1.6, 72, 56, 2.1, .7, 1.75, 'claw', { armor: 1 }) },
  automato: { name: 'Autômato Antigo', ...BICHO(980, 72, 18, 1.4, 80, 66, 2.2, .75, 1.9, 'claw', { armor: 1 }) },
  canhao: { name: 'Canhão Ambulante', ...BICHO(820, 74, 18, 1, 78, 64, 6.5, .95, 1.4, 'zap', { armor: 1, c: '#ffb35c' }) },
  sonda: { name: 'Sonda Dupla', ...BICHO(560, 66, 12, 1.9, 58, 46, 6, .7, 1.5, 'zap', { fly: .2, c: '#7ff0e0' }) },
  golem: { name: 'Golem Rúnico', ...BICHO(1100, 72, 20, 1.2, 84, 68, 2.2, .85, 2.1, 'claw', { armor: 1 }) },
  fagulha: { name: 'Fagulha Viva', ...BICHO(600, 68, 8, 2, 62, 48, 6, .7, 1.6, 'zap', { fly: .5, c: '#8fb8ff' }) },
  prisma: { name: 'Golem de Cristal', ...BICHO(1080, 72, 20, 1.2, 84, 70, 2.2, .85, 2.1, 'claw', { armor: 1 }) },
  mimico: { name: 'Baú Mordedor', ...BICHO(1500, 74, 16, 1.7, 170, 260, 2.2, .6, 1.75, 'claw', { armor: 1 }) },
  draco: { name: 'Draco Azul', ...BICHO(860, 72, 13, 1.9, 78, 64, 2.3, .65, 1.65, 'claw') },
  jotun: { name: 'Hrym, o Gigante de Gelo', hp: 7600, atk: 86, def: 14, spd: 1.6, xp: 380, gold: 420, reach: 3.2, wind: .8, h: 3.3, kind: 'boss', boss: 1, sup: 'Avalanche', c: '#bfeaff' },
  apofis: { name: 'Apófis, a Serpente do Caos', hp: 12500, atk: 130, def: 15, spd: 1.5, xp: 420, gold: 480, reach: 3.4, wind: .72, h: 3.4, kind: 'boss', boss: 1, sup: 'Noite Eterna', c: '#c98cff', golpes: ['laser'] },
  guardiao: { name: 'Guardião Abissal', sup: 'Maré Cheia', c: '#6fd8ff', hp: 14500, atk: 220, def: 16, spd: 1.7, xp: 400, gold: 500, reach: 3.2, wind: .75, h: 3.4, kind: 'boss', boss: 1, golpes: ['laser', 'salto'] },
  rubro: { name: 'Fafnir, o Dragão Rubro', ...BICHO(6200, 82, 16, 1.5, 560, 900, 3.5, 0.8, 3.5, 'boss', { boss: 1, sup: 'Chuva de Brasas', c: '#ff8a3c' }) },
  glacial: { name: 'Nidhogg, o Dragão Glacial', ...BICHO(6200, 82, 16, 1.5, 560, 900, 3.6, 0.8, 3.1, 'boss', { boss: 1, sup: 'Nevasca', c: '#9fe6ff' }) },
  noturno: { name: 'Dragão da Meia-Noite', ...BICHO(7000, 86, 17, 1.6, 640, 1000, 3.6, 0.75, 3.1, 'boss', { boss: 1, sup: 'Eclipse', c: '#8fa0ff' }) },
  dourado: { name: 'Dragão Celeste', ...BICHO(8000, 90, 18, 1.7, 760, 1300, 3.5, 0.75, 3.2, 'boss', { boss: 1, sup: 'Luz Cadente', c: '#ffe08a' }) },
  sombrio: { name: 'Senhor do Vazio', ...BICHO(9000, 94, 18, 1.5, 900, 1600, 3.4, 0.75, 3.3, 'boss', { boss: 1, sup: 'Vazio Sem Fim', c: '#c98cff' }) },
  serafim: { name: 'Serafim de Ouro', ...BICHO(10500, 98, 20, 1.7, 1200, 2200, 3.5, 0.7, 3.5, 'boss', { boss: 1, sup: 'Juízo Final', c: '#ffe9a8' }) },
};
/** uma escala só para todos: na luta, herói em guarda tem uns 2 de altura; gente e monstro de duas pernas ficam iguais a ele, bicho pequeno bate na cintura e golem passa da cabeça */
const PORTE = { 1.35: 'gotejo azulim abelha aranha gelinho brasa sombra', 1.45: 'gosma pinca morcego', 1.6: 'lobo javali planta', 1.75: 'goblin duende escorpiao canhao olho sonda', 1.95: 'louva ladrao diabrete chifrudo magma nevasco lume fagulha chama draco mimico', 2.1: 'esqueleto arqueiro mumia zumbi harpia fantasma espectro', 2.2: 'draugr valquiria cavaleiro naga sacerdote gargula', 2.35: 'lobisomem', 2.5: 'automato', 2.7: 'ogro troll geleira igneo golem prisma arvore' };
for (const h in PORTE) for (const id of PORTE[h].split(' ')) MONS[id].h = +h;
/** grupos de cada região; o mapa sorteia um para cada bicho que aparece */
export const BANDOS = Object.fromEntries(Object.entries({
  praia: 'gotejo gotejo|azulim gotejo|abelha abelha|planta gotejo|gotejo azulim gotejo|gosma gotejo|gosma gosma',
  campo: 'pinca gotejo|goblin goblin|javali abelha|louva abelha|goblin lobo|aranha aranha|ladrao goblin|arvore planta|zumbi zumbi|ogro goblin|pinca pinca|duende duende|duende gosma|morcego morcego',
  neve: 'draugr draugr|lobo lobo lobo|gelinho gelinho gelinho|lobisomem lobo|troll gelinho|geleira gelinho|valquiria esqueleto|fantasma draugr|esqueleto esqueleto|nevasco gelinho|arqueiro esqueleto',
  areia: 'mumia mumia|escorpiao escorpiao|chama brasa|mumia escorpiao|diabrete brasa|igneo brasa|chifrudo escorpiao|magma brasa|harpia harpia|ladrao mumia|arqueiro mumia',
  ruina: 'lume pinca|lume lume|naga lume|cavaleiro cavaleiro|espectro fantasma|olho sombra|sacerdote sombra|gargula sombra|automato sonda|canhao sonda|golem lume|draco draco|morcego morcego sombra|fagulha sonda|prisma lume',
}).map(([k, v]) => [k, v.split('|').map(g => g.split(' '))]));
export const sorteia = b => { const g = BANDOS[b][Math.random() * BANDOS[b].length | 0]; return { who: g[0], foes: g }; };
export const ITEMS = {
  gelM: { name: 'Gel de maçã', desc: 'Recupera 40% do HP do grupo.', price: 40, hp: .4 }, gelL: { name: 'Gel de laranja', desc: 'Recupera 40% do TP do grupo.', price: 60, tp: .4 }, gelG: { name: 'Gel dourado', desc: 'Recupera tudo e levanta quem caiu.', price: 220, hp: 1, tp: 1 },
};
/** quantos géis de cada tipo cabem na mochila (o que se acha ou ganha passa disso) */
export const CABE = { gelM: 15, gelL: 15, gelG: 5 };
export const NAMES = { teo: 'Téo', iara: 'Iara', bere: 'Dona Berê', zito: 'Zito', nino: 'Nino', tonho: 'Seu Tonho', thor: 'Thor', loki: 'Loki', sigrun: 'Sigrún', anubis: 'Anúbis', isis: 'Ísis', bastet: 'Bastet', hrym: 'Hrym', apofis: 'Apófis', aviso: '' };
export const goal = f => !f.iara ? 'Fale com Dona Berê, no alto da escada' : !f.norte ? (!f.sigrun ? 'Cruze o portal azul, ao norte da ilha, e fale com Thor' : !f.vento ? 'Suba a escada e responda ao enigma de Loki' : 'Enfrente Hrym e recupere o martelo') : !f.sol ? (!f.anubis ? 'Cruze o portal dourado, ao sul da ilha, e fale com Anúbis' : 'Entre no templo e enfrente Apófis') : !f.portao ? 'Siga a estrada até o Santuário da Maré e abra o portão' : !f.boss ? 'Enfrente o Guardião Abissal' : !f.fim ? 'Leve as três centelhas para Dona Berê' : (n => n < 6 ? `Vença os grandes adversários da ilha: ${n} de 6` : 'Tudo vencido. Explore à vontade')(Object.keys(f).filter(k => k.startsWith('v_')).length);
export const TALK = {
  intro: [['teo', 'O farol... apagou? Em cem anos isso nunca aconteceu.'], ['teo', 'Dona Berê deve estar lá em cima. É melhor eu correr.']],
  bere0: [['bere', 'Téo! A Chama saiu voando da lanterna, como se alguém a chamasse.'], ['teo', 'Quem chama uma chama?'], ['bere', 'Ela é a última brasa do primeiro sol. E se partiu em três centelhas.'], ['bere', 'Uma caiu no gelo dos nórdicos, outra nas areias do Egito. A terceira foi para o Santuário da Maré.'], ['bere', 'Sem a luz do farol, o mar vai subir até cobrir a vila.'], ['iara', 'Eu tenho o mapa dos portais. E um cajado. E pouca paciência.'], ['teo', 'Iara! Você vem junto?'], ['iara', 'Alguém precisa cuidar de você. Vamos pela ponte, ao sul.']],
  bere1: [['bere', 'A ponte fica ao sul, descendo a rua. Na ilha, siga primeiro para o portal azul. Voltem inteiros!']],
  bereFim: [['teo', 'Vó Berê, trouxemos as três centelhas!'], ['bere', 'Estão mais quentes do que antes. O que vocês viram?'], ['iara', 'Um gigante, uma serpente e um guardião. Só o guardião queria proteger a Chama.'], ['bere', 'Os nórdicos dizem que o lobo Sköll corre atrás do sol. No Egito, é Apófis quem tenta engolir a luz toda noite.'], ['bere', 'Dois povos, a mesma fome. Alguém ainda quer esta Chama. Mas hoje, crianças, hoje temos luz.']],
  thor0: [['thor', 'Pelas barbas de Odin! Mjölnir sumiu DE NOVO! Este aqui é emprestado da cozinha.'], ['teo', 'De novo? Isso já aconteceu?'], ['thor', 'O gigante Thrym o roubou uma vez e só devolvia em troca da mão de Freyja. Então eu... coloquei um véu e fui no lugar da noiva.'], ['iara', 'Você se vestiu de noiva?'], ['thor', 'E comi um boi inteiro na festa! Quando trouxeram o martelo, acabou o casamento.'], ['sigrun', 'Desta vez foi Hrym. Ele pegou o martelo e uma centelha que caiu do céu.'], ['teo', 'É da nossa Chama!'], ['sigrun', 'Sou Sigrún, valquíria. Eu escolho quem merece lutar ao meu lado. Hoje, são vocês.']],
  thor1: [['thor', 'Hrym está lá em cima, depois do portão. Loki fica rondando por ali. Não confie nele. Bem... confie um pouco.']],
  thor2: [['thor', 'Mjölnir voltou para casa! Agora, quando vocês fecharem uma sequência, o trovão cai junto.'], ['thor', 'E sobre o véu de noiva... fica entre nós.']],
  loki0: [['loki', 'Visitas! O ruivo barulhento lá embaixo está chorando por um martelo. Fale com ele antes.']],
  lokiQ: [['loki', 'Este portão é meu, e ele só abre com uma boa risada.'], ['loki', 'Responda: quando Thrym quis casar com Freyja, quem foi que entrou na festa de véu e vestido?']],
  lokiOk: [['loki', 'Há! O deus do trovão, corando debaixo do véu! E eu de dama de honra. Que dia lindo.'], ['loki', 'Podem passar. O gigante sopra gelo quando está perdendo. De nada.']],
  lokiNao: [['loki', 'Errado! Pergunte ao Thor. E olhe bem para a cara dele quando responder.']],
  loki1: [['loki', 'Eu não roubei nada desta vez. Está vendo? Também me surpreendo.']],
  loki2: [['loki', 'Uma chama que nasceu do primeiro sol... Conheço um lobo que pagaria caro por ela. Brincadeira. Talvez.']],
  chefe_norte: [['hrym', 'O inverno que não acaba está chegando. Para que serve um sol?'], ['sigrun', 'Ele levanta a clava antes de bater. Defendam e contra-ataquem!']],
  venceu_norte: [['sigrun', 'O martelo! E a primeira centelha.'], ['thor', 'ISSO! Senti o trovão voltar daqui de baixo! Levem a minha bênção!'], ['iara', 'Uma. Faltam duas. O portal dourado fica ao sul da ilha.']],
  anubis0: [['anubis', 'Parem. Eu sou Anúbis, guia dos mortos e guardião da balança.'], ['anubis', 'Aqui, o coração é pesado contra a pena de Maat, a deusa da verdade. Só passa quem não carrega mentira.'], ['teo', 'E quem não passa?'], ['anubis', 'Ammit devora o coração. Mas hoje ela já almoçou. Responda sem medo.']],
  anubisNao: [['aviso', 'A balança pende para o lado do coração. A pena sobe.'], ['anubis', 'Pesado. Essa resposta não era verdade. Respire e tente outra vez.']],
  anubisOk: [['aviso', 'A balança para no meio. O portão do templo se abre.'], ['anubis', 'Leve como a pena. Faz muito tempo que eu não via isso.'], ['anubis', 'Apófis está lá dentro, enrolada na centelha. Toda noite ela ataca a barca de Rá para engolir o sol. Vou com vocês.']],
  isis0: [['isis', 'Vocês têm cara de quem procura algo que se partiu. Eu conheço essa dor.'], ['isis', 'Set, por inveja, cortou meu marido Osíris em catorze pedaços e espalhou tudo pelo Egito.'], ['iara', 'E o que você fez?'], ['isis', 'Procurei um por um, pelo Nilo inteiro. Juntei os pedaços, abri minhas asas e soprei vida nele.'], ['isis', 'O que se parte pode ser reunido. Levem isto e não desistam da Chama.']],
  isis1: [['isis', 'Anúbis parece severo, mas foi ele quem me ajudou a cuidar de Osíris. Diga a verdade e ele será seu amigo.']],
  isis2: [['isis', 'O sol vai nascer amanhã por causa de vocês. Minhas asas agora protegem o grupo: uma vez por luta, quem cair se levanta.']],
  chefe_sol: [['apofis', 'Sssem luz, sssem dia, sssem nomes. Só o esscuro.'], ['anubis', 'Ela recua a cabeça antes do bote. Defendam nessa hora!']],
  venceu_sol: [['anubis', 'Ela volta amanhã à noite. Ela sempre volta. Mas hoje Rá navega em paz.'], ['isis', 'E a segunda centelha é de vocês. Minhas asas vão junto.'], ['iara', 'Só falta uma, no Santuário da Maré. É seguir a estrada até o fim.']],
  bere2: [['bere', 'Olhe só esse facho. Dá para ver do outro lado do mundo.']],
  nino: [['nino', 'Quando o bicho pisca um “!”, ele vai atacar. Aí é só defender!'], ['nino', 'E golpe comum emendado em arte dá um montão de acertos.']], ninoFim: [['nino', 'Você lutou com um gigante DE VERDADE?']],
  tonho: [['tonho', 'O mar anda nervoso. Peguei três peixes e um deles pediu desculpa.'], ['tonho', 'As lanternas azuis curam e guardam o seu progresso. Use sem dó.'], ['tonho', 'E eu pago bem por bicho vencido! A lista de caçadas está no seu menu, em Missões.']],
  trava: [['teo', 'Não posso sair sem falar com Dona Berê.']],
  placa: [['aviso', '“A primeira dorme onde o sol se põe. A segunda vê do alto. A última recebe quem chega.”'], ['iara', 'São os três braseiros. O sol se põe a oeste... à esquerda no mapa.']],
  erro: [['iara', 'Apagou tudo. A ordem importa. Vamos reler a pedra no salão.']], abriu: [['teo', 'O portão abriu!'], ['iara', 'E tem alguma coisa grande respirando lá dentro. Prepare os géis.']],
  chefe: [['teo', 'Ele está com a Chama no peito!'], ['iara', 'Ele se arma antes de cada golpe. Defenda, depois ataque!']],
  venceu: [['teo', 'A Chama... ela veio até a minha mão.'], ['iara', 'Você ouviu? Antes de cair, ele disse “escondam-na”.'], ['teo', 'De quem?'], ['iara', 'Vamos para casa, Téo. Agora.']],
};
/** humor do retrato em cada fala: n neutro, f feliz, b bravo, t triste, s susto */
export const CLIMA = { intro: 'sb', bere0: 'snttttfb', bereFim: 'fftnf', thor0: 'ssfsfbsf', thor1: 'b', thor2: 'fs', loki0: 'f', lokiQ: 'nf', lokiOk: 'fn', lokiNao: 'b', loki1: 'n', loki2: 'f', chefe_norte: 'nb', venceu_norte: 'sfn', anubis0: 'nnsn', anubisNao: 'nb', anubisOk: 'nnb', isis0: 'ttsnf', isis1: 'f', isis2: 'f', chefe_sol: 'nb', venceu_sol: 'nfb', bere2: 'f', nino: 'bf', ninoFim: 's', tonho: 'nf', trava: 't', erro: 't', abriu: 'fs', chefe: 'sb', venceu: 'stst' };
