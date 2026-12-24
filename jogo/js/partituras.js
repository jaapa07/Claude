// Partituras: todas as músicas do jogo, em texto. Composições originais.
//   S: partes da música → [acordes (um por compasso; "F,G" divide o compasso), melodia, contracanto opcional]
//   nota = letra, oitava e duração em colcheias: "f#52" é fá sustenido 5 por duas colcheias; "r2" é pausa
//   forma: uma linha por volta: parte (com ^n para subir n semitons) e quem toca o quê:
//     m melodia · t segunda voz · k contracanto · c acordes longos · r acordes em ritmo · a dedilhado · b baixo · p percussão
//     instrumento + ou - muda a oitava, ~ enfeita, > repete em eco, /desenho, *volume
//   c: colcheias por compasso (8 ou 6) · volta: de que linha a música recomeça · sala: quanto eco
/** desenhos de um compasso; dedilhado e baixo usam números, acordes usam x (forte) e o (fraco); - segura, . cala */
export const TRACOS = {
  // dedilhado: 0 é a nota mais grave do acorde aberto
  onda: '01234321', larga: '0-2-4-3-', cascata: '0123456765432123', brilho: '4567654345676543', roda: '012321', roda2: '024342', cai: '654321', gotas: '5..3..4.|6..4..2.', gotas6: '5..3.4|4..2.3', ponto: '02120212', canon: '03240324', mare: '02345432', mare6: '023432', corre: '0213021302130213', tear: '024024024024', sobe6: '012345',
  // acordes em ritmo
  xote: '..x...x.', valsa: '..x.x.', chote6: '..xx..', stab: 'x.......', stab2: 'x..x..x.', tremulo: 'oooooooooooooooo', tremulo6: 'oooooooooooo', galope: 'x.xxx.xxx.xxx.xx', galope6: 'x.xxx.x.xxx.', chug: 'x.oox.oox.oox.xo', chug2: 'x.xx.xx.x.xx.xx.', chug6: 'x.oox.oxx.oo', contra: '.x.x.x.x', marcha: 'x..xx.x.', pulso: 'x-x-x-x-', pulso6: 'x-x-x-', longe: '....x---', cheio: 'x-------', cheio6: 'x-----', tango: 'x..xx.x.', bossa: 'x..x..x...x..x..',
  // baixo: 0 raiz, 1 quinta, 2 oitava, 3 terça, 4 passagem para o próximo acorde
  longo: '0-------', longo6: '0-----', meio: '0---1---', meio6: '0--1--', xoteb: '0--.0-1-', anda: '0-3-1-4-', valsab: '0-....', oit: '0.0.2.0.0.0.2.4.', corre8: '00000000', corre16: '0.00.00.0.00.024', salta: '0..00.2.0..00.4.', galopeb: '0.00.00.00.4', deserto: '0--0--1-', tangob: '0..11.4.', pesado: '0---0-4-', furia: '0000002200000014', pedal: '0-0-0-0-', pedal6: '0-0-0-', baiao: '0..0..1.', bater: '0..0....',
};
/** batidas de um compasso: x forte, o fraco. vira = último compasso da parte */
export const RITMOS = {
  xote: { dum: 'x.....o.x..o....', tek: '....x.......x..o', triangulo: 'x.oxx.oxx.oxx.ox', xequere: 'o.o.o.o.o.o.o.o.' }, xote1: { dum: 'x.......x..o....', triangulo: 'x.o.x.o.x.o.x.o.' },
  leve: { xequere: 'o.xoo.xoo.xoo.xo', bodhran: 'x.......o.....o.' }, marcha: { bodhran: 'x...o.x.x...o...', xequere: 'o.o.x.o.o.o.x.o.', pandeiro: '....x.......x...' },
  heroi: { taiko: 'x.....x.x.......', bodhran: 'x.xoo.xox.xoo.xo', pandeiro: '....x.......x.o.', vira: { taiko: 'x...x...x.x.xxxx' } }, mar: { taiko: 'x...........o...', prato: 'o...............|................' }, coracao: { taiko: 'x..o............' }, coracao6: { taiko: 'x.o.........' },
  norte6: { bodhran: 'x..o.ox..o.o', xequere: 'o.o.x.o.o.x.' }, valsa: { bodhran: 'x...........', pandeiro: '....o...o...', triangulo: 'o...........' }, valsa2: { bodhran: 'x.......o...', vassoura: '....x...x...', pandeiro: '....o...o.o.' },
  deserto: { dum: 'x.......x.......', tek: '..x...x.....x.oo', xequere: 'o.o.o.o.o.o.o.o.' }, caravana: { dum: 'x..o....x.....o.', tek: '..x...x...oox...', xequere: 'oxoooxoooxoooxoo', palma: '....x.......x...' }, noite: { dum: 'x.........o.....', tek: '......o.....o...', relogio: 'x...x...x...x...' },
  mina: { bigorna: 'x.....x.....x...|x.......x.x.....', taiko: 'x.......x.......', madeira: '..o...o...o...o.', xequere: 'o.o.o.o.o.o.o.o.' }, mina1: { bigorna: 'x...........x...', bodhran: 'x.......x.......' }, relogio: { relogio: 'x...o...x...o...' },
  teatro: { bumbo: 'x...........', vassoura: '....x...x...', pandeiro: '....o...o.o.', madeira: '..........o.' }, teatro2: { bumbo: 'x.......o...', caixa: '....o...o.oo', pandeiro: '....x...x...', vira: { caixa: 'x.xxx.xxxxxx', prato: '............' } },
  entra: { bumbo: 'x..x..x.x..x..x.', caixa: 'x..x..x.x.x.xxxx', prato: 'x...............|................' }, rock: { bumbo: 'x.....x.x.x.....', caixa: '....x..o.o..x...', chimbal: 'x.o.x.o.x.o.x.o.', vira: { bumbo: 'x.......x.......', caixa: '....x...x.xxx...', tom: '............xxxx' } }, rock2: { bumbo: 'x.x...x.x.xx..x.', caixa: '....x..o....x..o', chimbal: 'x.xxx.xxx.xxx.xx', pandeiro: '....x.......x...', vira: { bumbo: 'x...x...x...x...', caixa: 'x.xxx.xx....xx..', tom: '........xxxx..xx' } },
  calma: { bumbo: 'x.......o.......', aberto: 'o...............', chimbal: '..o...o...o...o.' }, furia: { bumbo: 'x.xxx.x.x.xxx.x.', caixa: '....x.......x...', chimbal: 'x.x.x.x.x.x.x.x.', taiko: 'x.......x.....x.', vira: { bumbo: 'x.x.x.x.x.x.x.x.', caixa: 'x..xx..xx.xxxxxx', tom: 'xxxx....xxxx....' } },
  guerra: { taiko: 'x..x..x.x.xx....', bodhran: 'x.oox.oox.oox.oo', caixa: '............x.xx', vira: { taiko: 'x.x.x.x.x.xxxxxx', caixa: 'x.......x.xxxxxx' } }, guerra6: { taiko: 'x.....x..x..', bodhran: 'x.oxo.x.oxox', pandeiro: '......x.....', vira: { taiko: 'x..x..x.xxxx', caixa: 'x.....x.xxxx' } }, guerra6b: { bumbo: 'x.....x..x..', taiko: 'x.....x.....', caixa: '......x....o', chimbal: 'x.o.x.x.o.x.', bodhran: 'x.oxo.x.oxox', vira: { taiko: 'x..x..x.xxxx', caixa: 'x..x..xxxxxx' } },
  serpente: { dum: 'x..x....x.x.....', tek: '..o..ox...o.x.xo', taiko: 'x.......x.......', palma: '....x.......x...', xequere: 'oxooxoooxoooxoox', vira: { dum: 'x.x.x.x.x.x.x.x.', tek: '.x.x.x.x.xxxxxxx' } }, serpente2: { bumbo: 'x..x....x.x.....', dum: 'x..x....x.x...x.', tek: '..o..ox...o.x.xo', caixa: '....x.......x...', chimbal: 'x.o.x.o.x.o.x.o.', vira: { dum: 'x.x.x.x.x.x.x.x.', caixa: 'x..x..x.xxxxxxxx' } },
  valsaf: { bumbo: 'x.......x...', caixa: '....x...o...', chimbal: 'x.x.x.x.x.x.', vira: { caixa: 'x.xxx.xxxxxx', tom: '......x.x.x.' } }, valsaf2: { bumbo: 'x.x...x.x...', caixa: '....x.....xo', chimbal: 'x.xxx.xxx.xx', taiko: 'x...........', vira: { caixa: 'x.xxx.xxxxxx', tom: '......xxxxxx' } },
  festa: { bumbo: 'x.....x.x.......', palma: '....x.......x...', xequere: 'o.xoo.xoo.xoo.xo', triangulo: '..x...x...x...x.' },
};

export const MUSICAS = {
  // ----- o tema da Maré: título, lembranças e créditos -----
  titulo: { bpm: 76, S: {
    A: ['C G/B Am Em/G F C/E Dm7 Gsus,G', 'e52 c5 d5 e52 g52 | g53 f5 e5 d53 | c52 a4 b4 c52 e52 | e53 d5 c5 b43 | a42 f4 g4 a42 c52 | g42 c52 e54 | d52 e5 f5 a52 f52 | g56 r2', 'r4 g44 | b44 g44 | a46 g42 | g44 e44 | f46 g42 | c54 g44 | a44 c54 | c54 b44'],
    B: ['F G Em Am F G Ab Bb', 'a52 c6 b5 a52 f52 | b52 d6 c6 b52 g52 | g53 a5 b52 e62 | c66 b5 a5 | a52 c6 b5 a52 f52 | g52 b5 a5 g52 d52 | c62 eb62 d6 c62 ab5 | bb54 d64', 'c54 a44 | d54 b44 | e54 g44 | e54 c54 | c54 f54 | d54 b44 | eb56 c52 | d54 f54'],
  }, forma: ['A a:harpa/larga c:taca*.7 m:caixinha>', 'A a:harpa/onda c:cordas b:contra/longo m:flauta', 'B a:harpa/onda c:cordas c:vozes b:contra/longo m:violino k:trompa p:mar', 'A a:harpa/cascata*.8 c:cordas c:coro b:contra/longo m:violino m:flauta+*.7 k:trompa p:mar', 'B a:harpa/cascata*.8 c:cordas c:coro b:contra/meio m:trompa m:violino k:flauta p:mar'] },
  lembranca: { bpm: 70, S: { A: 'titulo.A', B: 'titulo.B' }, forma: ['A a:piano-/larga m:piano c:taca*.5', 'A a:piano/onda*.8 c:cordas*.8 b:contra/longo m:flauta', 'B a:harpa/onda c:cordas b:contra/longo m:violino k:cello', 'A a:piano/onda*.8 c:cordas c:vozes*.8 b:contra/longo m:oboe k:flauta'] },
  creditos: { bpm: 84, S: {
    A: 'titulo.A', B: 'titulo.B', V: 'vila.A', W: 'vila.B',
    C: ['F C/E Dm Am Bb F/A Gm7 C', 'c62 a5 bb5 c62 f62 | e62 c6 d6 e62 g52 | f62 a5 bb5 d62 f62 | e64 c64 | d62 bb5 c6 d62 f62 | c62 a5 bb5 c62 a52 | bb52 g5 a5 bb52 d62 | c64 e64'],
  }, forma: ['A a:piano-/larga m:piano', 'A a:piano/onda c:cordas b:contra/longo m:flauta', 'B a:harpa/onda c:cordas c:vozes b:contra/longo m:violino k:trompa p:mar', 'V r:violao/xote c:cordas b:baixo/xoteb m:sanfona k:flauta p:xote', 'W a:harpa/onda c:cordas b:baixo/xoteb m:flauta t:clarinete p:xote', 'C a:harpa/cascata*.8 c:cordas c:coro b:contra/meio m:violino m:trompa- p:heroi', 'A^2 a:harpa/cascata*.8 c:cordas c:coro b:contra/meio m:metais m:flauta+ k:violino p:heroi', 'B^2 a:harpa/cascata*.8 c:cordas c:coro b:contra/meio m:metais m:violino k:trompa p:heroi'] },
  // ----- Areluz -----
  vila: { bpm: 98, S: {
    A: ['C F C/E G Am F Dm7,G C', 'e52 c5 d5 e52 g52 | f52 e5 d5 c54 | e52 c5 d5 e52 c62 | b53 a5 g54 | c62 a5 b5 c62 e52 | f52 a5 g5 f52 c52 | d52 f5 e5 d52 b42 | c56 r2', 'g44 c54 | a44 f42 a42 | g44 e42 g42 | d54 b44 | e54 a44 | a44 c54 | f44 g44 | e44 g42 c52'],
    B: ['F G Em Am F G Dm7 G', 'a52 g5 a5 c62 a52 | b52 a5 g5 d54 | g52 f5 e5 b44 | c52 b4 c5 e54 | f52 e5 f5 a52 c62 | b52 g5 a5 b5 c6 d62 | a52 f5 g5 a52 d52 | g54 r g4 b4 d5'],
  }, forma: ['A r:violao/xote b:baixo/xoteb m:flauta p:xote1', 'A r:violao/xote b:baixo/xoteb m:sanfona k:flauta p:xote', 'B a:harpa/onda c:cordas*.7 b:baixo/xoteb m:flauta t:clarinete p:xote', 'A r:violao/xote c:cordas*.7 b:baixo/xoteb m:sanfona m:marimba*.6 k:violino p:xote', 'B a:harpa/onda c:cordas b:baixo/xoteb m:violino t:flauta p:xote'] },
  // capítulo 9: o tema da vila em menor, com um buraco onde faltaria a quarta nota
  quarto: { bpm: 80, c: 6, sala: 1.3, S: {
    A: ['Am G F E Am Dm F,G Am', 'c52 a4 b4 r2 | d52 b4 g4 r2 | c52 a4 f4 r2 | b43 r3 | c52 a4 b4 c5 e5 | f52 d5 a4 r2 | c52 a4 b42 d5 | a43 r3'],
    B: ['F G Am Em F C/E Dm E', 'a53 c62 b5 | g53 d53 | e53 a52 g5 | e53 b43 | f53 a52 g5 | e53 c53 | d52 f5 a52 f5 | g#53 e53'],
  }, forma: ['A a:caixinha-/gotas6*.7 m:caixinha>', 'A a:piano/mare6*.7 m:caixinha> c:vozes*.8 b:contra/longo6*.8', 'B a:piano/mare6*.8 c:cordas*.9 b:contra/longo6 m:violino k:cello', 'A a:harpa/roda2 c:cordas*.8 b:contra/longo6 m:flauta k:cello'] },
  trilha: { bpm: 126, S: {
    A: ['D C G/B D D C G A', 'd52 a5 g5 a53 f#5 | g52 e5 g5 c62 b5 a5 | b53 a5 g52 d52 | f#52 g5 a54 r | d52 a5 g5 a53 d6 | e62 d6 c6 g53 e5 | d62 b52 g5 a5 b52 | a56 r2'],
    B: ['Bm G D A Bm G Em7 A', 'b52 c#6 d6 f#52 b52 | a52 g5 a5 b54 | a52 f#5 g5 a52 d62 | c#63 b5 a54 | d62 c#6 b5 f#62 d62 | b52 d6 c#6 b52 g52 | e52 g5 b5 e62 d62 | c#62 d6 c#6 a54'],
    C: ['Bb F C Gm Bb F G A', 'd64 f62 d62 | c66 a52 | g52 c6 d6 e62 c62 | d66 bb52 | d62 c6 bb5 f52 bb52 | a52 c6 bb5 a52 f52 | g52 b5 d6 g62 f6 d6 | e64 c#64'],
  }, forma: ['A r:arcos/galope*.6 b:contra/pedal m:trompa p:leve', 'A r:arcos/galope*.6 a:harpa/onda b:baixo/salta m:violino k:trompa p:heroi', 'B c:cordas a:harpa/onda b:baixo/salta m:flauta t:violino p:marcha', 'C c:cordas c:coro r:arcos/galope*.6 b:baixo/salta m:metais k:violino p:heroi', 'A r:arcos/galope*.6 a:harpa/cascata*.7 c:cordas*.8 b:baixo/salta m:metais m:flauta+*.7 k:trompa p:heroi'] },
  santuario: { bpm: 72, sala: 1.6, S: {
    A: ['Am E/G# Gm6 F#ø F Am/E Dm6 E', 'e52 c5 d5 e54 | e52 b4 c5 d52 b42 | d52 bb4 c5 d54 | c52 a42 e54 | f52 a5 g5 f52 c52 | e52 a52 c62 b5 a5 | b52 a5 f5 d54 | e54 g#54'],
    B: ['F G Em Am F G E E', 'a52 c6 b5 a52 f52 | b52 d62 b52 g52 | g52 b5 a5 g52 e52 | c62 a5 b5 c64 | f52 a5 g5 f5 e5 c52 | d52 g5 f5 d52 b42 | e52 g#52 b52 d62 | c62 b5 a5 g#54'],
  }, forma: ['A a:harpa/larga c:taca m:celesta>', 'A a:harpa/onda c:vozes b:contra/longo*.8 m:flauta>', 'B a:harpa/onda c:taca c:vozes b:contra/longo m:oboe k:celesta+', 'A a:harpa/cascata*.7 c:coro*.8 b:contra/longo m:flauta m:celesta+*.5 k:cello p:coracao'] },
  norte: { bpm: 100, c: 6, sala: 1.1, S: {
    A: ['Am G F Am Am G Em Am', 'a42 c5 b4 a42 | g42 b42 d52 | c53 d5 c5 a4 | e56 | a52 g5 e5 d5 e5 | d52 b4 d5 g42 | b42 g4 a4 b42 | a46'],
    B: ['F C G Am F C E Am', 'c52 f52 a52 | g53 e5 c52 | b42 d52 g52 | e54 r2 | f52 a5 g5 f5 e5 | e52 g52 c52 | b42 g#4 b4 e52 | a46'],
  }, forma: ['A c:vozes*.8 b:contra/longo6 m:rabeca', 'A a:harpa/roda c:cordas*.7 b:contra/meio6 m:rabeca k:cello p:norte6', 'B a:harpa/mare6 c:cordas c:homens*.5 b:contra/meio6 m:flauta t:rabeca p:norte6', 'A a:harpa/mare6 c:cordas c:coro*.7 b:contra/meio6 m:trompa m:rabeca*.7 k:flauta p:norte6', 'B a:harpa/mare6 c:cordas c:coro*.7 b:contra/meio6 m:rabeca k:trompa p:norte6'] },
  sol: { bpm: 102, S: {
    A: ['D Eb D Cm D Eb Cm D', 'd52 eb5 f#5 g52 f#5 eb5 | g53 f5 eb5 d5 eb52 | d52 f#5 g5 a53 bb5 | g52 eb5 f5 g52 c52 | a52 bb5 a5 g5 f#5 a52 | bb53 a5 g52 eb52 | c52 d5 eb5 g52 eb52 | d56 r2'],
    B: ['Gm D Eb D Gm Cm Eb D', 'bb52 a5 g5 d62 bb52 | a52 f#5 g5 a54 | g52 bb5 a5 g52 eb52 | f#54 a54 | g52 bb5 c6 d62 g52 | eb62 d6 c6 g54 | bb5 a5 g5 f5 eb52 g52 | f#53 eb5 d54'],
  }, forma: ['A a:alaude/ponto b:contra/deserto m:duduk~ p:noite', 'A a:alaude/ponto b:contra/deserto m:oboe~ k:duduk p:deserto', 'B a:alaude/onda c:cordas*.8 b:contra/deserto m:duduk~ t:oboe p:deserto', 'A a:alaude/ponto c:cordas*.7 b:contra/deserto m:oboe~ m:violino*.7 k:clarinete p:caravana', 'B a:harpa/onda c:cordas c:vozes*.7 b:contra/deserto m:violino t:flauta p:caravana'] },
  // ----- Midgard -----
  brisa: { bpm: 138, c: 6, S: {
    A: ['G D/F# Em Bm C G/B Am7 D', 'd52 g5 a5 b52 | a53 g5 f#52 | g52 e5 f#5 g52 | f#54 d52 | e52 c5 d5 e52 | d52 g52 b52 | c6 b5 a5 g5 e52 | a54 r2'],
    B: ['Em C G D Em C Am7,D G', 'b52 e62 d6 b5 | c62 b5 a5 g52 | b52 d62 g52 | a54 f#52 | g52 b5 a5 g5 f#5 | e52 g52 c62 | c6 b5 a5 a5 f#52 | g56'],
    C: ['C D Bm Em C D G G7', 'e52 g5 a5 c62 | d63 c6 a52 | b52 f#5 g5 a5 b5 | g54 e52 | e52 g5 a5 c62 | f#52 a52 d62 | b52 d6 c6 b5 a5 | g54 f52'],
  }, forma: ['A r:violao/valsa b:baixo/valsab m:rabeca p:valsa', 'A r:sanfona/valsa*.6 r:violao/valsa b:baixo/valsab m:flauta k:rabeca p:valsa', 'B r:violao/valsa c:cordas*.7 b:baixo/valsab m:rabeca t:flauta p:valsa2', 'C a:harpa/roda c:cordas b:baixo/meio6 m:sanfona k:flauta p:valsa', 'A r:violao/valsa c:cordas*.7 b:baixo/valsab m:rabeca m:flauta+*.7 k:sanfona p:valsa2', 'B r:sanfona/valsa*.6 r:violao/valsa b:baixo/valsab m:flauta t:rabeca p:valsa2'] },
  midgard: { bpm: 108, S: {
    A: ['Am F C G Am F G Am', 'a43 b4 c52 e52 | f53 e5 c54 | g53 e5 c52 e52 | d54 b42 g42 | a42 e52 e5 f5 g52 | a53 g5 f52 c52 | d52 e5 f5 g52 b42 | a46 r2'],
    B: ['Dm Am F C Dm Am F,G E', 'd52 f5 a5 a52 g5 f5 | e53 c5 a44 | a42 c5 f5 f52 e5 d5 | e54 g54 | a52 d6 c6 a52 f52 | c62 a5 b5 c62 e52 | f52 a52 g52 b52 | g#54 b54'],
  }, forma: ['A c:cordas*.7 b:contra/meio m:trompa p:marcha', 'A r:arcos/galope*.5 b:contra/salta m:trompa m:violino k:cello p:heroi', 'B c:cordas a:harpa/onda b:contra/anda m:rabeca k:trompa p:marcha', 'A r:arcos/galope*.5 c:coro b:contra/salta m:metais t:trompa p:heroi', 'B c:cordas c:coro a:harpa/onda b:contra/salta m:violino m:trompa- k:flauta p:heroi'] },
  mina: { bpm: 108, sala: 1.3, S: {
    A: ['Em Em C B7 Em G Am B7', 'e52 e5 g5 b52 a5 g5 | b53 a5 g5 f#5 e52 | c62 c6 b5 a5 g5 e52 | f#53 d#5 b44 | e52 e5 g5 b52 d62 | d63 b5 g54 | c62 b5 a5 e52 a52 | b52 a5 f#5 d#54'],
    B: ['Am Em Am Em C G Am B7', 'a52 c6 b5 a52 e52 | g52 b5 a5 g54 | a52 c6 b5 a5 b5 c62 | b56 r2 | e62 d6 c6 g52 c62 | d62 b5 d6 g54 | a52 c6 b5 a52 f#52 | b54 d#54'],
  }, forma: ['A r:pizz/contra b:fagote/bater m:fagote p:mina1', 'A r:pizz/contra b:contra/anda m:clarinete t:fagote p:mina', 'B r:arcos/marcha*.6 c:homens*.6 b:contra/anda m:trompa k:clarinete p:mina', 'A r:arcos/marcha*.6 c:homens*.7 b:contra/anda m:metais- m:marimba*.6 k:trompa p:mina'] },
  raiz: { bpm: 78, sala: 1.4, S: {
    A: ['Dm Bb F C Dm Bb Gm7 A', 'a52 f5 g5 a54 | bb52 a5 f5 d54 | c62 a5 bb5 c62 f52 | g56 r2 | a52 d62 c6 a5 f52 | d53 f5 bb52 a5 g5 | f52 g5 a5 bb52 d52 | e54 c#54'],
    B: ['Bb C Am Dm Bb C Dm A', 'd62 bb5 c6 d62 f52 | e52 g5 a5 c64 | c62 e62 c62 a52 | f54 a54 | bb52 d6 c6 bb5 a5 f52 | g52 c6 bb5 g5 a5 e52 | f52 a52 d62 a52 | c#64 a54'],
  }, forma: ['A a:harpa/larga c:vozes*.8 m:ocarina>', 'A a:harpa/onda c:vozes b:contra/longo m:ocarina k:cello p:coracao', 'B a:harpa/onda c:cordas b:contra/longo m:flauta t:clarinete p:leve', 'A a:harpa/cascata*.7 c:cordas c:coro*.8 b:contra/longo m:oboe m:flauta+*.6 k:trompa p:leve'] },
  hel: { bpm: 64, sala: 1.6, S: {
    A: ['Cm Ab Fm G Cm Ab Db G', 'g52 eb5 f5 g54 | ab53 g5 eb54 | f52 c5 d5 f52 ab52 | g56 r2 | c62 g5 ab5 g52 eb52 | c53 eb5 ab52 g5 f5 | f52 ab5 f5 db54 | d54 b44'],
    B: ['Eb Bb Cm Gm Ab Eb Fm G', 'bb52 g5 ab5 bb52 eb62 | d63 c6 bb54 | c62 g5 ab5 g52 eb52 | d52 g5 f5 bb44 | c52 eb5 ab5 ab52 g5 f5 | g52 eb52 bb44 | ab42 c5 f5 f52 eb5 d5 | g54 b44'],
  }, forma: ['A c:homens*.6 b:contra/longo m:cello+ p:coracao', 'A a:harpa/larga c:vozes b:contra/longo m:violino k:cello p:coracao', 'B a:harpa/onda c:cordas b:contra/longo m:violino k:trompa', 'A a:harpa/onda c:coro b:contra/longo m:violino m:sinos*.4 k:cello p:coracao'] },
  // ----- Kemet -----
  kemet: { bpm: 112, S: {
    A: ['A Bb A Gm Dm Gm Bb A', 'a42 c#5 d5 e53 f5 | f52 e5 d5 bb42 d52 | c#52 e5 d5 c#5 bb4 a42 | g42 bb42 d54 | a52 g5 f5 e5 f5 a52 | g52 f5 e5 d52 bb42 | f5 e5 d5 f5 e5 d5 bb42 | a46 r2'],
    B: ['Dm C Bb A Dm C Bb A', 'd62 a5 bb5 a52 f52 | e52 g52 c62 bb5 g5 | f52 d5 f5 bb52 a5 g5 | a54 e54 | f52 a5 bb5 a5 g5 f52 | g52 e5 f5 g5 a5 g52 | bb52 a5 g5 f5 e5 d52 | c#54 e52 a42'],
  }, forma: ['A a:alaude/ponto b:contra/deserto m:oboe~ p:deserto', 'A a:alaude/ponto r:arcos/tango*.5 b:contra/deserto m:violino~ k:duduk p:caravana', 'B a:alaude/onda c:cordas b:contra/baiao m:flauta~ t:oboe p:caravana', 'A a:alaude/ponto r:arcos/tango*.5 c:coro*.6 b:contra/deserto m:oboe~ m:trompa*.7 k:violino p:caravana', 'B a:alaude/onda c:cordas c:vozes*.6 b:contra/baiao m:violino m:oboe*.7 k:trompa p:caravana'] },
  duat: { bpm: 80, sala: 1.6, S: {
    A: ['Am Bb Am E Am Bb F E', 'a42 r2 c52 e52 | f53 e5 d52 bb42 | a42 c52 e52 a52 | g#56 r2 | a52 g#5 a5 e54 | d52 f5 e5 d52 bb42 | c52 e5 d5 c5 b4 a42 | b44 g#44'],
    B: ['Dm Am Bb Am Dm Gm Bb E', 'd52 f5 a5 d62 c6 a5 | e52 c5 e5 a54 | bb52 a5 f5 d52 f52 | e56 r2 | a52 d6 c6 bb5 a5 f52 | g52 bb5 a5 g52 d52 | f52 e5 d5 bb42 d52 | e54 g#54'],
  }, forma: ['A c:homens*.5 a:pizz/gotas b:contra/longo m:duduk p:noite', 'A c:vozes a:harpa/larga b:contra/longo m:duduk~ k:celesta+ p:noite', 'B c:cordas a:harpa/onda b:contra/bater m:oboe~ k:cello p:noite', 'A c:coro*.8 c:homens*.5 a:harpa/onda b:contra/bater m:violino k:duduk p:deserto'] },
  // ----- Mar Partido e o Mar de Antes -----
  vidro: { bpm: 92, sala: 1.4, S: {
    A: ['C^ D/C Bm7 Em C^ D G Bm', 'b52 g5 a5 b52 e62 | d62 a5 b5 a54 | f#52 a5 b5 d62 a52 | b56 r2 | g52 e5 f#5 g52 b52 | a52 f#5 g5 a52 d62 | b52 d6 c6 b5 a5 g52 | f#54 d54'],
    B: ['Am7 D G^ C^ Am7 B7 Em D', 'c62 b5 a5 e52 g52 | f#52 a5 b5 c62 a52 | b52 d62 f#62 d62 | e64 b54 | c62 e6 d6 c62 a52 | b52 d#62 f#62 d#62 | e62 b5 a5 g52 e52 | f#54 a54'],
  }, forma: ['A a:caixinha/onda*.6 c:taca m:celesta>', 'A a:harpa/onda c:taca c:cordas*.6 b:baixo/meio m:flauta k:celesta p:leve', 'B a:caixinha/onda*.5 c:cordas b:baixo/meio m:violino k:celesta+ p:leve', 'A a:harpa/cascata*.7 c:cordas*.8 c:vozes*.7 b:baixo/meio m:flauta m:caixinha*.6 k:cello p:leve', 'B a:harpa/cascata*.7 c:cordas c:vozes*.7 b:baixo/meio m:oboe k:violino p:leve'] },
  mar: { bpm: 60, sala: 2, S: {
    A: ['Am9 F^ Dm9 Em7 Am9 F^ G6 Am', 'c54 a42 b42 | c52 e56 | d54 c52 b42 | b48 | c54 a42 b42 | c52 g56 | d54 e52 b42 | a48'],
    B: ['F^ G6 Em7 Am F^ G6 Am Am', 'a54 c62 b52 | g56 d52 | e54 g52 d52 | c58 | a44 c52 e52 | d56 b42 | a48 | r8'],
  }, forma: ['A c:taca b:contra/longo*.6 m:piano>', 'A c:vozes b:contra/longo*.7 m:taca+ a:piano/gotas*.5', 'B c:vozes c:taca*.6 b:contra/longo*.8 m:cello k:celesta', 'A c:coro*.7 b:contra/longo*.8 a:harpa/larga*.6 m:violino*.8 k:taca+'] },
  nau: { bpm: 104, c: 6, sala: 1.3, S: {
    A: ['Dm C Dm A Bb F Gm A', 'a43 d53 | e53 c53 | f52 e5 d53 | c#53 a43 | d52 f5 bb53 | a53 f53 | g52 f5 g52 bb5 | a56'],
    B: ['F C Dm Am Bb F Gm,A Dm', 'a53 c63 | g52 a5 g52 e5 | f52 g5 a52 d5 | e53 c53 | d52 f5 bb52 a5 | a52 g5 f53 | g5 a5 bb5 a5 g5 e5 | d56'],
  }, forma: ['A c:taca*.6 b:contra/longo6 m:sanfona>', 'A r:sanfona/chote6*.5 b:contra/meio6 m:rabeca k:clarinete p:coracao6', 'B a:harpa/roda2 c:homens*.5 b:contra/meio6 m:sanfona t:clarinete p:valsa', 'A a:harpa/roda2 c:homens*.6 r:sanfona/chote6*.4 b:contra/meio6 m:cello+ m:clarinete*.7 k:rabeca p:valsa'] },
  // ----- capítulo 9: o Teatro Vazio -----
  palco: { bpm: 176, c: 6, sala: 1.2, S: {
    A: ['Am Am E E E E Am Am', 'e5 f5 e5 d#5 e52 | a52 e52 c52 | d5 e5 d5 c#5 d52 | g#52 e52 b42 | b4 c5 d5 e5 f52 | g#52 f52 d52 | c5 d5 c5 b4 a42 | e54 r2'],
    D: ['F C Dm Am B7 E Am E', 'c62 a5 b5 c62 | g52 e52 c52 | d5 e5 f5 g5 a52 | c62 b5 a5 e52 | d#5 e5 f#5 a5 b52 | g#5 a5 b5 d6 e62 | c6 b5 a5 g5 f5 e5 | b43 g#43'],
    B: ['Dm Am B7 E Dm Am F,E Am', 'f52 a52 d62 | c63 b5 a52 | d#52 f#52 a52 | g#54 b52 | d6 c6 b5 a5 f52 | e52 a52 c62 | c6 a5 f5 b5 g#5 e5 | a54 r2'],
    C: ['Am G F E Am G F E', 'c62 a5 b5 c6 e6 | d62 c6 b5 g52 | c62 a5 g5 a52 | g#54 r2 | c62 a5 b5 c6 e6 | d62 c6 b5 d62 | c62 b5 a5 f52 | e54 g#52'],
  }, forma: ['A r:pizz/valsa b:pizz/valsab m:clarinete p:teatro', 'D r:pizz/valsa b:pizz/valsab m:cravo t:clarinete p:teatro', 'A r:cravo/valsa*.6 b:fagote/valsab m:violino t:clarinete p:teatro2', 'B r:sanfona/valsa*.6 c:cordas*.6 b:contra/meio6 m:violino k:fagote p:teatro2', 'C a:caixinha-/roda*.5 c:taca m:caixinha>', 'D r:cravo/valsa*.6 c:coro*.5 b:contra/meio6 m:violino m:flauta+*.6 k:trompa p:teatro2', 'B r:sanfona/valsa*.6 c:coro*.6 b:contra/meio6 m:cravo m:violino k:clarinete p:teatro2'] },
  // ----- lutas -----
  luta: { bpm: 160, volta: 1, S: {
    I: ['Am F,G', 'a5 a5 r a5 r g5 a52 | c6 c6 r a5 b5 b5 d62'],
    A: ['Am F G Em Am F Dm E', 'a52 a5 b5 c62 b5 a5 | c62 a5 f5 a54 | b52 b5 c6 d62 c6 b5 | b52 g5 e5 g54 | a5 e5 a5 b5 c62 e62 | f62 e6 c6 a54 | d6 c6 a5 f5 a52 d62 | b54 g#52 e52'],
    B: ['F G Am C F G E E', 'c63 d6 c62 a52 | b53 c6 d62 g52 | e63 d6 c62 a52 | g52 c6 d6 e64 | f63 e6 c62 a52 | d63 c6 b52 g52 | e5 g#5 b5 e6 d6 b5 g#5 b5 | e64 d64'],
    C: ['Dm G C F Bø E Am E', 'f56 a52 | g54 d54 | e56 g52 | a56 c62 | b54 f54 | e54 g#54 | a52 c6 b5 a52 e52 | g#54 b54'],
  }, forma: ['I r:guitarra/stab2 r:metais/stab2*.7 b:baixao/stabb m:metais p:entra', 'A r:guitarra/chug r:orgao/contra*.5 b:baixao/oit m:violino m:sint*.6 p:rock', 'A r:guitarra/chug a:orgao/corre*.4 b:baixao/oit m:sint k:metais p:rock2', 'B r:guitarra/chug c:cordas b:baixao/oit m:metais m:violino*.8 k:trompa p:rock2', 'C r:guitarra/stab c:coro*.8 a:harpa/corre*.6 b:baixao/pesado m:violino k:cello p:calma', 'A r:guitarra/chug c:cordas*.7 a:orgao/corre*.4 b:baixao/oit m:sint m:violino t:metais*.7 p:rock2'] },
  luta2: { bpm: 168, volta: 1, S: {
    I: ['Dm Bb,C', 'd5 d5 r f5 r d5 a52 | f5 g5 a5 bb5 g5 a5 bb5 c6'],
    A: ['Dm Dm Bb C Gm Dm Eb A', 'd5 d5 f5 a52 g5 f52 | a53 f5 d54 | bb5 bb5 a5 g52 f5 d52 | e52 g5 c62 bb5 g52 | bb52 a5 g5 d62 bb52 | a52 f5 a5 d64 | eb62 d6 bb5 g52 bb52 | a54 c#64'],
    B: ['Bb F Gm Dm Bb C A A', 'f62 d6 bb5 d62 f62 | c63 a5 f54 | d62 bb5 g5 bb52 d62 | a53 bb5 a54 | bb52 c6 d6 f62 d62 | e62 c6 g5 c62 e62 | c#6 d6 e6 c#6 a52 e52 | a54 c#64'],
    C: ['Gm C F Bb Eø A Dm A', 'd66 bb52 | c66 g52 | a56 f52 | d56 f52 | g54 bb54 | a54 c#64 | d62 a5 f5 d52 f52 | e54 a54'],
  }, forma: ['I r:guitarra/stab2 b:baixao/corre8 m:metais m:sint*.6 p:entra', 'A r:guitarra/chug2 r:arcos/galope*.4 b:baixao/corre16 m:metais p:rock2', 'A r:guitarra/chug2 a:orgao/corre*.4 b:baixao/corre16 m:sint k:trompa p:rock2', 'B r:guitarra/chug c:cordas c:coro*.6 b:baixao/oit m:violino m:metais*.7 k:trompa p:furia', 'C r:guitarra/stab c:coro a:harpa/corre*.6 b:baixao/pesado m:cello+ k:flauta p:calma', 'A r:guitarra/chug2 c:coro*.6 r:arcos/galope*.4 b:baixao/corre16 m:sint m:metais*.8 k:violino p:furia'] },
  avesso: { bpm: 152, sala: 1.4, S: {
    A: ['Am Am G E7 F F C E7', 'c62 c6 b5 a52 b5 c6 | a52 c6 e6 c64 | b52 b5 a5 g52 a5 b5 | b52 d6 e6 d64 | c6 f6 c6 b5 a52 f52 | e52 f5 a5 c64 | g5 a5 c6 e6 c62 g52 | b54 d64'],
    B: ['Dm Am E Am Dm Am B7 E', 'a53 g5 a52 d62 | c63 b5 a52 e52 | g#53 a5 b52 e62 | c64 a54 | f63 e6 d62 a52 | e63 d6 c62 a52 | b5 d#6 f#6 d#6 b52 a52 | g#54 b54'],
  }, forma: ['A a:cravo/corre*.5 r:arcos/galope*.5 b:baixao/oit m:celesta m:taca*.6 p:rock', 'A a:cravo/corre*.5 r:guitarra/chug*.8 b:baixao/oit m:violino m:celesta+*.4 p:rock2', 'B c:vozes c:cordas a:harpa/corre*.6 b:baixao/oit m:sint k:celesta+ p:rock', 'A a:cravo/corre*.5 r:guitarra/chug*.8 c:coro*.7 b:baixao/oit m:sint m:violino*.8 p:rock2'] },
  chefe: { bpm: 172, volta: 1, S: {
    I: ['Em F', 'e5 e5 r e5 r f5 e52 | f5 f5 r f5 a5 g5 f52'],
    A: ['Em Em F F Em G C B', 'e5 e5 g5 b52 bb5 a5 g5 | b54 e54 | f5 f5 a5 c62 b5 a5 f5 | c64 a54 | e62 b5 g5 b52 e62 | d62 b5 g5 d54 | c62 b5 a5 g52 c62 | b54 d#64'],
    B: ['Am Em Am B C D B B', 'e63 d6 c62 a52 | b56 g52 | c63 b5 a52 e52 | f#54 b54 | e62 c6 g5 c62 e62 | f#62 d6 a5 d62 f#62 | d#62 b5 f#5 b52 d#62 | f#64 b54'],
    C: ['Em F Em F Am G F# B', 'b46 e52 | c56 f52 | e56 g52 | f54 a54 | c56 e52 | d56 g52 | e54 c#54 | d#54 f#54'],
  }, forma: ['I r:guitarra/stab2 c:homens b:baixao/corre8 m:metais p:entra', 'A r:guitarra/chug2 c:homens*.7 b:baixao/corre16 m:metais t:trompa p:guerra', 'A r:guitarra/chug2 a:orgao/corre*.4 b:baixao/corre16 m:sint m:violino*.7 k:metais p:furia', 'B r:guitarra/chug c:cordas c:coro*.8 b:baixao/oit m:violino m:metais*.7 k:trompa p:furia', 'C r:arcos/tremulo*.6 c:homens c:coro*.6 b:contra/pesado m:trompa k:cello p:guerra', 'A r:guitarra/chug2 c:coro b:baixao/corre16 m:metais m:sint*.6 k:violino p:furia'] },
  // Fenrir, Garm, as valquírias: guerra do norte em seis por oito
  lobo: { bpm: 200, c: 6, volta: 1, S: {
    I: ['Dm Dm C A', 'd53 r3 | d5 d5 d5 f53 | e53 c53 | a43 c#53'],
    A: ['Dm Dm C Dm Bb C Dm A Dm Dm C Am Bb C Dm Dm', 'd53 a4 d5 e5 | f53 e5 d52 | e53 c5 d5 e5 | d56 | d52 f5 bb53 | g52 e5 c63 | a53 f5 g5 a5 | e53 c#53 | d53 a4 d5 e5 | f53 g5 a52 | c62 b5 g53 | a56 | bb52 a5 f53 | g52 a5 c63 | a52 f5 e52 c5 | d56'],
    B: ['F C Gm Dm Bb F Gm A F C Gm Dm Bb C A A', 'a53 c63 | g53 e53 | bb52 a5 g52 d5 | f53 a53 | d62 c6 bb53 | a52 bb5 c63 | bb52 a5 g52 bb5 | a53 c#63 | c63 f63 | e63 c63 | d62 c6 bb52 g5 | a53 d63 | d62 bb5 f53 | e52 g5 c63 | c#62 a5 e52 a5 | c#66'],
  }, forma: ['I c:homens b:contra/longo6 m:trompa p:guerra6', 'A r:arcos/galope6*.6 c:homens*.7 b:contra/galopeb m:rabeca m:trompa*.7 p:guerra6', 'B r:arcos/galope6*.6 c:coro b:contra/galopeb m:trompa m:violino*.7 p:guerra6b', 'A r:guitarra/chug6 c:homens*.8 b:baixao/galopeb m:metais m:rabeca*.8 k:trompa p:guerra6b', 'B r:guitarra/chug6 c:cordas c:coro b:baixao/galopeb m:violino t:metais k:trompa p:guerra6b'] },
  // Apófis, Serket, Ammit: o deserto com raiva
  serpente: { bpm: 146, volta: 1, S: {
    I: ['A Bb', 'a4 bb4 c#5 d5 e54 | f5 e5 d5 c#5 bb44'],
    A: ['A A Bb A Dm Gm Bb A', 'a5 bb5 a5 g5 a52 e52 | a5 g5 f5 g5 e54 | f5 g5 bb5 a5 f52 d52 | e56 r2 | a52 d6 c#6 d62 a52 | bb52 a5 g5 d54 | f5 e5 d5 f5 bb52 a5 g5 | a54 c#64'],
    B: ['Dm Dm Gm Gm Bb Gm A A', 'd63 e6 f62 d62 | a53 bb5 a54 | g52 bb5 d6 g52 bb52 | d64 bb54 | d62 c6 bb5 f52 bb52 | bb52 a5 g5 d52 g52 | a5 bb5 c#6 d6 e62 c#62 | a54 e64'],
    C: ['A Bb A Bb Gm Bb A A', 'e56 f5 e5 | d56 f52 | e54 c#54 | d56 bb42 | d54 g54 | f54 bb54 | a52 g5 f5 e5 d5 c#5 bb4 | a44 e54'],
  }, forma: ['I r:arcos/stab2 c:homens b:contra/bater m:oboe m:trompa p:serpente', 'A a:alaude/ponto r:arcos/tango*.6 c:homens*.6 b:contra/deserto m:oboe~ p:serpente', 'A r:guitarra/chug*.8 a:alaude/ponto b:baixao/oit m:violino~ m:oboe*.7 k:trompa p:serpente2', 'B r:guitarra/chug*.8 c:coro c:cordas*.8 b:baixao/oit m:metais m:violino k:trompa p:serpente2', 'C r:arcos/tremulo*.6 c:homens c:vozes*.7 b:contra/bater m:duduk~ k:cello p:serpente', 'A r:guitarra/chug*.8 c:coro*.8 b:baixao/oit m:oboe~ m:sint*.6 t:metais*.7 p:serpente2'] },
  // Ninguém: uma valsa que nunca chega em casa
  ninguem: { bpm: 176, c: 6, sala: 1.3, volta: 1, S: {
    I: ['Bm F# Bm F#', 'f#56 | c#56 | d56 | a#46'],
    A: ['Bm F# Bm F# G D Em F#', 'f#52 d5 c#5 f#52 | e52 c#5 a#4 e52 | d5 b4 c#5 d5 f#52 | c#56 | b52 a5 g5 d52 | f#52 d52 a52 | g5 f#5 e5 d5 e5 g5 | f#56'],
    B: ['G A F#m Bm G A F# F#', 'd62 b5 a5 g52 | c#62 a5 g5 e52 | c#62 b5 a5 f#52 | d64 b52 | b5 a5 g5 b5 d62 | c#6 b5 a5 c#6 e62 | d6 c#6 a#5 f#52 a#5 | c#66'],
    C: ['Em Bm C G Am Em F# F#', 'g53 b52 g5 | f#53 d53 | e53 g52 c6 | b53 d63 | c62 b5 a52 e5 | g53 b53 | a#52 c#6 e62 c#6 | f#53 a#53'],
  }, forma: ['I c:taca m:caixinha>', 'A r:tubos/valsa*.5 b:tubos/longo6*.7 m:caixinha m:violino*.6 p:valsaf', 'A r:tubos/valsa*.5 a:cravo/sobe6*.6 b:baixao/galopeb m:violino k:cello p:valsaf2', 'B r:guitarra/chug6*.8 c:coro c:cordas*.8 b:baixao/galopeb m:metais m:violino*.7 p:valsaf2', 'C c:vozes a:harpa/sobe6 b:contra/longo6 m:cello+ k:caixinha p:valsaf', 'A r:guitarra/chug6*.8 c:coro c:tubos*.6 b:baixao/galopeb m:sint m:violino*.7 k:metais p:valsaf2'] },
  // as provas do capítulo 7: medo que vira coragem (a parte B é o tema da Maré, inteiro)
  prova: { bpm: 156, volta: 1, S: {
    I: ['Cm Ab,Bb', 'c5 c5 r c5 r d5 eb52 | eb5 f5 g5 ab5 f5 g5 ab5 bb5'],
    A: ['Cm Ab Bb Gm Cm Ab Fm G', 'c52 d5 eb5 g53 f5 | eb52 c5 eb5 ab54 | f52 g5 ab5 bb53 ab5 | g56 d52 | eb52 f5 g5 c63 bb5 | ab52 g5 f5 eb52 c52 | f5 g5 ab5 c6 ab52 f52 | g54 b54'],
    B: ['Eb Bb/D Cm Gm Ab Eb/G Fm7 Bb,G', 'g52 eb5 f5 g52 bb52 | bb53 ab5 g5 f53 | eb52 c5 d5 eb52 g52 | g53 f5 eb5 d53 | c52 ab4 bb4 c52 eb52 | bb42 eb5 f5 g52 bb52 | ab52 g5 f5 c62 ab52 | bb54 b54'],
  }, forma: ['I r:guitarra/stab2 b:baixao/corre8 m:metais m:trompa p:entra', 'A r:guitarra/chug r:arcos/galope*.4 b:baixao/oit m:violino k:trompa p:rock2', 'A r:guitarra/chug c:coro*.7 b:baixao/oit m:metais m:sint*.5 k:cello p:rock2', 'B r:arcos/galope*.5 c:cordas c:coro*.8 b:baixao/salta m:trompa+ m:violino k:flauta p:heroi', 'B^2 r:guitarra/chug*.8 c:cordas c:coro b:baixao/oit m:metais m:violino k:trompa p:furia'] },
  // o Mar de Antes: o tema da Maré virado do avesso, com coro
  final: { bpm: 164, volta: 1, S: {
    I: ['Am F Dm E', 'a48 | c56 a42 | d54 f54 | e54 g#54'],
    A: ['Am Dm,E Am G F C/E Dm E', 'c62 a5 b5 c62 e62 | d62 c6 a5 b54 | c62 a5 b5 c6 d6 e62 | d64 b52 g52 | a52 f5 g5 a52 c62 | g52 e5 f5 g52 c62 | f52 a5 d6 f62 e6 d6 | e64 g#54'],
    B: ['F G Em Am F G C E7', 'a52 c6 b5 a52 f62 | e62 d6 c6 b52 g52 | g52 b5 a5 g52 e62 | d62 c6 b5 c64 | a52 c6 b5 a52 f62 | g62 f6 e6 d62 b52 | c62 g5 a5 c62 e62 | e64 d64'],
    C: ['Am E/G# G F# F E Dm E', 'e56 c52 | e54 b44 | d56 g52 | c#54 f#54 | f56 a52 | e54 g#54 | f52 a5 d6 f62 d62 | e64 b54'],
  }, forma: ['I c:homens c:coro*.7 b:contra/longo m:trompa p:coracao', 'A r:guitarra/chug c:coro b:baixao/oit m:violino m:metais*.7 p:furia', 'A r:guitarra/chug2 c:homens a:orgao/corre*.4 b:baixao/corre16 m:sint k:trompa p:rock2', 'B r:guitarra/chug c:cordas c:coro b:baixao/oit m:metais m:violino k:trompa p:furia', 'C r:arcos/tremulo*.6 c:homens c:coro b:contra/pesado m:violino k:cello p:guerra', 'B^2 r:guitarra/chug c:cordas c:coro b:baixao/oit m:sint m:metais k:violino p:furia', 'A^2 r:guitarra/chug2 c:coro a:orgao/corre*.4 b:baixao/corre16 m:metais m:violino k:trompa p:furia'] },
  // capítulo 9, a Máscara Vazia: valsa de circo com órgão de tubos; a parte C é o tema da Maré na caixinha
  mascara: { bpm: 196, c: 6, sala: 1.3, volta: 1, S: {
    I: ['Dm Dm A A', 'd5 e5 f5 e5 d5 c#5 | d5 e5 f5 g5 a52 | c#6 bb5 a5 g5 f5 e5 | a56'],
    A: ['Dm Dm A A Gm Dm A Dm Dm Dm Gm Gm Eø A Dm A', 'd5 e5 f5 e5 d52 | a52 f52 d52 | c#5 d5 e5 d5 c#52 | a52 g52 e52 | bb5 a5 g5 a5 bb52 | a5 g5 f5 g5 a52 | g5 f5 e5 d5 c#5 e5 | d54 a42 | d5 e5 f5 g5 a52 | d62 a52 f52 | bb5 c6 d6 c6 bb52 | g52 bb52 d62 | e6 d6 bb5 a5 g52 | c#6 bb5 a5 g5 e52 | f5 e5 d5 f5 a5 d6 | c#64 a52'],
    B: ['Bb F Gm D Bb C A A', 'd64 bb52 | c64 a52 | bb52 a5 g5 d52 | f#52 a54 | d62 f62 d62 | e62 c62 g52 | c#6 d6 e6 c#6 a52 | e6 c#6 a54'],
    C: ['F C/E Dm Am Bb F Gm A', 'a52 f5 g5 a5 c6 | c62 bb5 a5 g52 | f52 d5 e5 f5 a5 | a52 g5 f5 e52 | d52 bb4 c5 d5 f5 | c52 f5 g5 a52 | bb52 a5 g5 d52 | e54 c#52'],
  }, forma: ['I m:tubos m:tubos- c:homens p:guerra6', 'A r:tubos/valsa*.6 b:fagote/valsab m:cravo m:violino*.8 p:teatro2', 'A r:guitarra/chug6*.8 c:coro*.7 b:baixao/galopeb m:tubos*.8 m:violino k:trompa p:valsaf2', 'B r:guitarra/chug6*.8 c:cordas c:coro b:baixao/galopeb m:metais m:tubos*.6 k:violino p:valsaf2', 'C c:taca a:harpa/sobe6*.7 m:caixinha> k:cello p:coracao6', 'A r:tubos/valsa*.5 r:guitarra/chug6*.8 c:coro b:baixao/galopeb m:metais m:cravo k:violino p:valsaf2', 'B^2 r:guitarra/chug6*.8 c:cordas c:coro c:tubos*.5 b:baixao/galopeb m:sint m:metais k:violino p:valsaf2'] },
  // ----- depois da luta -----
  vitoria: { bpm: 138, volta: 1, S: {
    I: ['C F,G C C', 'g4.5 c5.5 e5 g52 e5 g52 r | a5 a5 c62 b5 b5 d62 | c66 r2 | r8'],
    A: ['F G Em Am Dm7 G C C7', 'a52 c6 a5 f52 r2 | g52 b5 g5 d52 r2 | g5 a5 b5 g5 e54 | c62 b5 a5 e54 | f5 g5 a5 f5 d52 a52 | g5 f5 e5 d5 b42 d52 | c5 e5 g5 c62 g5 e52 | g54 bb54'],
  }, forma: ['I m:metais t:trompa c:cordas b:baixo/bater p:entra*.6 a:harpa/cascata*.7', 'A r:violao/bossa b:baixo/baiao m:marimba k:flauta p:festa', 'A r:violao/bossa c:cordas*.6 b:baixo/baiao m:flauta t:clarinete p:festa'] },
  derrota: { bpm: 60, sala: 1.4, S: { A: ['Am F Dm E Am G F E', 'e54 c52 a42 | c56 a42 | f52 e5 d5 a44 | g#48 | c54 b42 a42 | b44 g44 | a42 g4 f4 c52 a42 | b48'] }, forma: ['A a:piano/larga*.8 m:cello+ c:vozes*.6', 'A a:piano/onda*.7 m:violino c:cordas*.8 b:contra/longo'] },
  // ----- cenas -----
  lagrima: { bpm: 64, sala: 1.3, S: {
    A: ['F C/E Dm F/C Bb F/A Gm7 Csus,C', 'c53 d5 c52 a42 | g44 c54 | f52 a52 g5 f52 e5 | f54 c54 | d53 f5 bb52 a5 g5 | a54 f52 c52 | d52 f5 e5 d52 bb42 | c54 r4'],
    B: ['Bbm F/A Gm7 C Dm A/C# Bb C', 'f53 eb5 db52 bb42 | c54 a44 | bb42 c5 d5 f52 d52 | e54 g52 c52 | f52 e5 f5 a52 f52 | e54 c#52 a42 | d52 f5 g5 a5 bb52 a5 | g54 c54'],
  }, forma: ['A a:piano-/larga m:piano', 'A a:piano/onda*.8 c:cordas b:contra/longo m:violino k:cello', 'B a:piano/onda*.8 c:cordas b:contra/longo m:violino k:trompa', 'A a:harpa/onda c:cordas c:vozes b:contra/longo m:oboe k:cello'] },
  misterio: { bpm: 104, sala: 1.2, S: {
    A: ['Dm Dm Gm A Dm Bb Eø A', 'd5 r e5 f5 r e5 d5 r | a52 g#5 a5 r4 | bb5 r a5 g5 r f5 e5 r | c#52 e52 a42 r2 | d5 r e5 f5 r g5 a5 r | bb52 a5 g5 f52 d52 | g5 f5 e5 d5 bb42 e52 | c#54 r4'],
    B: ['Bb F Gm Dm Bb C A A', 'd52 f5 d5 bb42 r2 | c52 f5 c5 a42 r2 | bb42 d5 g5 f5 d5 g52 | a54 f52 d52 | f52 bb5 a5 f52 d52 | e52 g5 c6 g54 | a5 g#5 a5 bb5 a5 g5 e5 c#5 | a44 r4'],
  }, forma: ['A r:pizz/contra b:pizz/bater m:clarinete p:relogio', 'A r:pizz/contra b:pizz/bater m:celesta k:fagote p:relogio', 'B a:pizz/ponto c:taca*.7 b:contra/longo m:clarinete t:celesta p:relogio', 'A r:pizz/contra c:vozes*.5 b:pizz/bater m:fagote+ k:celesta+ p:relogio'] },
  tensao: { bpm: 84, sala: 1.4, S: { A: ['Dm Dm Bb Bb Gm Gm A A', 'd46 e4 f4 | e48 | d46 f4 g4 | f48 | bb46 a4 g4 | a48 | e54 g44 | c#58'] }, forma: ['A c:homens*.6 b:contra/longo m:cello*1.5 p:coracao', 'A r:arcos/tremulo*.5 c:homens*.8 b:contra/longo m:trompa p:coracao', 'A r:arcos/tremulo*.6 c:homens c:coro*.6 b:contra/pesado m:trompa*1.3 m:cello*1.3 k:violino p:guerra*.5'] },
  conversa: { bpm: 112, S: {
    A: ['G Em Am7 D G Em C,D G', 'b5 r g5 a5 b5 r d62 | b5 a5 g52 e52 r2 | c6 r a5 b5 c6 r e62 | d62 c6 a5 f#52 r2 | b5 r g5 a5 b5 r d62 | e62 d6 b5 g52 e52 | e5 g5 c6 b5 a5 f#5 d52 | g54 r4'],
    B: ['C G Am Em C G A7 D', 'e52 g5 c6 e62 d6 c6 | b52 d62 g54 | a52 c6 b5 a52 e52 | g54 b54 | e52 g5 c6 e62 c62 | d62 b5 g5 b54 | c#62 a5 b5 c#62 e62 | d64 c62 a52'],
  }, forma: ['A r:pizz/contra b:pizz/meio m:clarinete p:leve', 'A r:violao/bossa b:baixo/meio m:marimba k:clarinete p:leve', 'B r:violao/bossa c:cordas*.6 b:baixo/meio m:flauta t:clarinete p:leve', 'A r:violao/bossa b:baixo/meio m:sanfona m:marimba*.5 k:flauta p:leve'] },
};
// variações: mesma partitura, outro andamento e outros instrumentos
MUSICAS.sineiro = { bpm: 212, c: 6, volta: 0, S: MUSICAS.nau.S, forma: ['A c:homens m:sinos m:trompa*.6 b:contra/pedal6 p:guerra6', 'A r:arcos/galope6*.6 b:contra/galopeb m:sanfona m:trompa*.7 p:guerra6', 'B r:arcos/galope6*.6 c:homens c:coro*.6 b:contra/galopeb m:rabeca m:sanfona*.7 k:trompa p:guerra6b', 'A r:guitarra/chug6*.8 c:homens b:baixao/galopeb m:metais m:sinos*.6 k:rabeca p:guerra6b', 'B r:guitarra/chug6*.8 c:coro b:baixao/galopeb m:rabeca t:metais k:trompa p:guerra6b'] };
MUSICAS.mascara2 = { ...MUSICAS.mascara, bpm: 210, volta: 0, forma: MUSICAS.mascara.forma.slice(2) };
TRACOS.stabb = '0..0..0.';

/** volume de cada música, medido para todas soarem no mesmo nível */
const GANHO = { titulo: 0.8, lembranca: 0.71, creditos: 0.8, vila: 0.79, quarto: 0.74, trilha: 0.76, santuario: 0.68, norte: 0.81, sol: 0.86, brisa: 0.8, midgard: 0.75, mina: 0.87, raiz: 0.63, hel: 0.73, kemet: 0.83, duat: 0.88, vidro: 0.8, mar: 0.66, nau: 0.84, palco: 0.75, luta: 1, luta2: 0.98, avesso: 0.98, chefe: 0.92, lobo: 0.85, serpente: 1.04, ninguem: 0.93, prova: 0.92, final: 0.88, mascara: 0.85, vitoria: 0.83, derrota: 0.64, lagrima: 0.74, misterio: 0.87, tensao: 0.76, conversa: 0.77, sineiro: 0.87, mascara2: 0.87 }; for (const k in GANHO) MUSICAS[k].v = GANHO[k];

/** toques curtos: [instrumento, notas, volume]; a música abaixa enquanto eles soam */
export const TOQUES = {
  item: { bpm: 168, L: [['harpa', 'g4 c5 e5 g5 c65'], ['celesta', 'r4 e65', .7], ['trompa', 'r4 g44', .5]] },
  nivel: { bpm: 150, L: [['metais', 'c5.5 c5.5 c5 e5 g5 c64', .9], ['trompa', 'e4.5 e4.5 e4 g4 c5 e54', .8], ['harpa', 'r3 c5.5 e5.5 g5.5 c6.5 e6.5 g63', .8], ['timpano', 'r4 c34', .7]] },
  missao: { bpm: 144, L: [['violao', 'g4 b4 d53', .8], ['flauta', 'g5 a5 b5 d63', .9], ['clarinete', 'r2 g5 b43', .6]] },
  cumprida: { bpm: 144, L: [['metais', 'g4.5 g4.5 c5 e5 d5 e5 g54', .9], ['trompa', 'r2 g4 f4 g4 c54', .8], ['cordas', 'c42 c42 g32 c44', .6], ['harpa', 'r5 c5.5 e5.5 g5.5 c6.5 e63', .8]] },
  // pista: três notas que perguntam
  pista: { bpm: 126, L: [['celesta', 'e5.5 b5.5 f#62', .9], ['pizz', 'e4 r.5 f#4', .7], ['taca', 'r1 b53', .7]] },
  // mistério resolvido: a mesma pergunta, agora respondida
  misterio: { bpm: 120, L: [['celesta', 'e5.5 b5.5 f#6 e6.5 f#6.5 g#6 b64', .9], ['harpa', 'r2 e4.5 g#4.5 b4.5 e5.5 g#5.5 b5.5 e63', .9], ['cordas', 'r2 b32 e44', .7], ['flauta', 'r4 g#54', .6], ['sinos', 'r4 e54', .5]] },
  equipe: { bpm: 132, L: [['metais', 'g4 c5 d5 e53 d5 g54', .9], ['trompa', 'e4 g4 b4 c53 b4 d54', .8], ['cordas', 'c43 c43 g34', .7], ['timpano', 'r3 c33 g24', .7]] },
  capitulo: { bpm: 84, L: [['sinos', 'c55', .5], ['harpa', 'c4.5 g4.5 c5.5 e5.5 g5.5 c63', .8], ['cordas', 'c42 f42 c44', .8], ['vozes', 'g42 a42 g44', .7], ['flauta', 'r1 e5 g5 a5 g54', .7]] },
  descanso: { bpm: 100, L: [['harpa', 'c5 e5 g5 c6.5 b5.5 g52', .9], ['caixinha', 'r2 g6 e6 c63', .7], ['vozes', 'c46', .6]] },
  dupla: { bpm: 190, L: [['violino', 'g5.5 b5.5 d6 r.5 b5.5 g63', .8], ['trompa', 'r1 d5.5 g5.5 b4 d54', .9], ['harpa', 'g4.5 b4.5 d5.5 g5.5 b5.5 d6.5 g64', .6], ['timpano', 'g2 r d3 g24', .8]] },
  supremo: { bpm: 184, L: [['metais', 'd5.5 r.5 d5.5 r.5 g5.5 a5.5 d64', .9], ['trompa', 'd5.5 r.5 d5.5 r.5 bb4.5 c5.5 f#54', .8], ['coro', 'r3 d54', .8], ['timpano', 'd3 d3 g2.5 a2.5 d34', .8]] },
  escolha: { bpm: 150, L: [['celesta', 'c6.5 g63', .5]] },
};
/** músicas de algumas cenas: quando ela acaba, volta a do lugar */
export const CENAS_M = {
  tensao: 'chefe_norte chefe_sol chefe antes_fenrir antes_garm antes_valvidro antes_ammit antes_apofis2 antes_ninguem1 antes_ninguem2 antes_ninguem3 antes_mar antes_serket antes_escriba antes_fornalha antes_filhote antes_sineiro antes_mascara antes_elenco odin0 livro depois_ninguem1 antes_pteo antes_psig antes_panu antes_piara',
  misterio: 'sino_ouve nau_chega roubo0 r_pegada r_tina r_gato antes_reflexo p_gem p_diario t_relevo t_broche n_porta n_cal k_vidro cartas_ok palco_chega gata_ok terceira',
  lagrima: 'depois_fenrir depois_valvidro depois_ninguem2 bere_vidro depois_ninguem3 tabua nome depois_filhote merit ninov depois_garm depois_sineiro depois_mascara depois_ammit cora0',
  lembranca: 'bereFim c2tonho bere_relume fim_geral depois_mar volta mesa marina_fim quarto junta pipa_fim depois_pteo depois_apofis2 sindri2 depois_reflexo ra0',
};
/** quem toca qual música na luta */
export const LUTAS = { lobo: 'fenrir garm valvidro filhote prova_sig ninhada jotun', serpente: 'apofis serket ammit apofis2 escriba prova_anu senhoranilo', ninguem: 'ninguem1 ninguem2 ninguem3', prova: 'prova_teo prova_iar guardiao campeao', final: 'mar mar2', mascara: 'mascara', mascara2: 'mascara2', avesso: 'reflexo1 aves_teo aves_iara aves_sigrun aves_anubis', sineiro: 'sineiro' };
