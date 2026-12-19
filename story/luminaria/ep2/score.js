kit.score(function (S, T) {
  S.tempo(120, { t0: 0 });
  S.program('pad', 'pad', { rev: 0.6, gain: -4 }); S.program('bass', 'bass'); S.program('mar', 'marimba', { rev: 0.2 });
  S.program('glock', 'glock', { rev: 0.5 }); S.program('pluck', 'pluck', { rev: 0.3, pan: 0.2 });
  const prog = [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3'], ['C3', 'G3', 'E4']];
  const roots = ['C2', 'A1', 'F1', 'G1', 'C2'];
  const mel = [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 1.5], [3.5, 'G5', 0.5], [4, 'A5', 1], [5, 'E5', 1], [6, 'C5', 2], [8, 'F5', 1], [9, 'A5', 1], [10, 'C6', 1.5], [11.5, 'A5', 0.5], [12, 'G5', 1], [13, 'B5', 1], [14, 'D6', 2], [16, 'C6', 1], [17, 'G5', 1], [18, 'E5', 2]];
  function section(b0, lvl, bars) {
    const n = bars || 5;
    for (let bar = 0; bar < n; bar++) {
      const b = b0 + 4 * bar;
      S.chord('pad', prog[bar], { beat: b, beats: 4, vel: 28 + lvl * 8 });
      S.note('bass', roots[bar], { beat: b, beats: 1.5, vel: 60 + lvl * 8 }); S.note('bass', roots[bar], { beat: b + 2, beats: 1, vel: 52 + lvl * 8 });
      if (lvl >= 2) S.note('bass', roots[bar], { beat: b + 3.5, beats: 0.5, vel: 56 });
    }
    for (const m of mel) if (m[0] < 4 * n) S.note(lvl >= 2 ? 'mar' : 'glock', m[1], { beat: b0 + m[0], beats: m[2], vel: lvl >= 2 ? 78 : 56 });
    if (lvl >= 2) { for (const m of mel) if (m[0] < 4 * n) S.note('pluck', m[1].replace('6', '5').replace('5', '4'), { beat: b0 + m[0], beats: m[2], vel: 44 }); S.drums({ kick: 'x...x.x.', snare: '..x...x.', hat: 'xoxoxoxo' }, { from: b0, repeat: n }); }
    else S.drums({ shaker: 'xoxoxoxo', woodblock: '..x...x.' }, { from: b0, repeat: n });
  }
  section(0, 1);
  S.fx('boing', T.mexe + 0.7, { vel: 70 }); S.fx('pop', T.mexe + 2.9); S.ticks([4.0, 4.28, 4.56, 4.84, 5.12, 5.4, 5.68, 5.96, 6.24].map((x) => T.mexe + x), { vel: 44 }); S.fx('pop', T.mexe + 5.5);
  S.fx('whoosh', T.mexe + 7.2, { dur: 0.4 }); S.fx('thud', T.mexe + 7.6); S.fx('boing', T.mexe + 7.62); S.fx('pop', T.mexe + 7.9); S.fx('whoosh', T.mexe + 9.2, { dur: 0.8 });
  section(20, 2);
  S.drum('crash', { t: T.roubo, vel: 60 }); S.fx('boing', T.roubo + 0.25); S.fx('thud', T.roubo + 0.5); S.fx('pop', T.roubo + 0.5); S.fx('whoosh', T.roubo + 1.4, { dur: 0.8 }); S.fx('pop', T.roubo + 1.8); S.fx('pop', T.roubo + 4.8); S.fx('pop', T.roubo + 8.1);
  section(40, 2);
  S.fx('boing', T.corre + 0.47, { vel: 60 }); S.fx('thud', T.corre + 1.67); S.fx('roll', T.corre + 1.7, { dur: 0.8 }); S.fx('pop', T.corre + 2.0); S.fx('boing', T.corre + 3.13, { vel: 60 }); S.fx('thud', T.corre + 4.33); S.fx('whoosh', T.corre + 4.4, { dur: 0.8 });
  S.fx('pop', T.corre + 4.7); S.fx('thud', T.corre + 6.67, { vel: 100 }); S.fx('pop', T.corre + 7.0); S.fx('boing', T.corre + 7.3, { vel: 60 }); S.fx('whoosh', T.corre + 8.4, { dur: 1.4 });
  // O carrinho: a musica aperta.
  S.chord('pad', ['A2', 'E3', 'C4'], { beat: 60, beats: 8, vel: 48 }); S.chord('pad', ['F2', 'C3', 'A3'], { beat: 68, beats: 8, vel: 52 }); S.chord('pad', ['E2', 'B2', 'G#3'], { beat: 76, beats: 4, vel: 60 });
  S.pattern('bass', 'x.x.x.x.', { from: 60, repeat: 2, pitch: ['A1'], vel: 60 }); S.pattern('bass', 'x.x.x.x.', { from: 68, repeat: 2, pitch: ['F1'], vel: 66 }); S.pattern('bass', 'xxxxxxxx', { from: 76, repeat: 1, pitch: ['E1'], vel: 74 });
  S.drums({ woodblock: 'x.x.x.x.', kick: 'x...x...' }, { from: 60, repeat: 4 }); S.drums({ woodblock: 'xxxxxxxx', kick: 'x.x.x.x.' }, { from: 76, repeat: 1 });
  S.pattern('glock', 'x..x..x.', { from: 60, repeat: 4, pitch: ['E5', 'C5', 'A4'], vel: 46 });
  S.fx('roll', T.carrinho + 0.3, { dur: 2.5 }); S.fx('pop', T.carrinho + 0.6); S.fx('pop', T.carrinho + 4.8); S.fx('ding', T.carrinho + 6.2); S.fx('pop', T.carrinho + 7.2); S.fx('whoosh', T.carrinho + 9.3, { dur: 0.7 });
  // A faisca: um respiro, o golpe, e a volta do tema.
  S.fx('thud', T.freio + 0.4, { vel: 60 }); S.run('glock', ['E5', 'G#5', 'B5', 'E6'], { t: T.freio + 0.6, step: 0.25, vel: 50, cresc: 1.5 }); S.fx('revswell', T.freio + 1.6, { dur: 1.0 });
  S.fx('sparkle', T.freio + 1.6, { vel: 110 }); S.fx('thud', T.freio + 1.6, { vel: 110 }); S.drum('crash', { t: T.freio + 1.6, vel: 90 }); S.drum('kick', { t: T.freio + 1.6, vel: 110 });
  S.chord('pad', ['C3', 'G3', 'E4'], { t: T.freio + 1.7, dur: 2.2, vel: 40 }); S.fx('thud', T.freio + 2.6, { vel: 40 }); S.fx('boing', T.freio + 3.4, { vel: 60 }); S.fx('pop', T.freio + 3.6); S.fx('pop', T.freio + 6.2);
  section(88, 1, 3);
  section(100, 2);
  S.fx('pop', T.parceiros + 0.4); S.fx('sparkle', T.parceiros + 4.2); S.fx('pop', T.parceiros + 4.3); S.fx('chime', T.parceiros + 5.6); S.fx('ding', T.parceiros + 5.6); S.fx('pop', T.parceiros + 5.8); S.fx('whoosh', T.parceiros + 6.5, { dur: 0.7 });
  S.fx('boing', T.parceiros + 7.2, { vel: 60 }); S.drum('crash', { t: T.parceiros + 7.0, vel: 90 }); S.chord('pad', ['C3', 'G3', 'C4', 'E4'], { t: T.parceiros + 7.0, dur: 3.0, vel: 80 });
  S.run('glock', ['C5', 'E5', 'G5', 'C6'], { t: T.parceiros + 7.1, step: 0.25, vel: 70 });
  S.master({ gain: -6, fadeOut: 1.4 });
});