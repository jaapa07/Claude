kit.score(function (S, T) {
  S.tempo(120, { t0: 0 });
  S.program('pad', 'pad', { rev: 0.6, gain: -4 }); S.program('bass', 'bass'); S.program('mar', 'marimba', { rev: 0.2 });
  S.program('glock', 'glock', { rev: 0.5 }); S.program('pluck', 'pluck', { rev: 0.3, pan: 0.2 });
  const prog = [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3'], ['C3', 'G3', 'E4']];
  const roots = ['C2', 'A1', 'F1', 'G1', 'C2'];
  const mel = [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 1.5], [3.5, 'G5', 0.5], [4, 'A5', 1], [5, 'E5', 1], [6, 'C5', 2], [8, 'F5', 1], [9, 'A5', 1], [10, 'C6', 1.5], [11.5, 'A5', 0.5], [12, 'G5', 1], [13, 'B5', 1], [14, 'D6', 2], [16, 'C6', 1], [17, 'G5', 1], [18, 'E5', 2]];
  function section(b0, lvl) {
    for (let bar = 0; bar < 5; bar++) {
      const b = b0 + 4 * bar;
      S.chord('pad', prog[bar], { beat: b, beats: 4, vel: 28 + lvl * 8 });
      if (lvl >= 1) { S.note('bass', roots[bar], { beat: b, beats: 1.5, vel: 60 + lvl * 8 }); S.note('bass', roots[bar], { beat: b + 2, beats: 1, vel: 52 + lvl * 8 }); }
      if (lvl >= 2) S.note('bass', roots[bar], { beat: b + 3.5, beats: 0.5, vel: 56 });
    }
    if (lvl >= 1) for (const m of mel) S.note(lvl >= 2 ? 'mar' : 'glock', m[1], { beat: b0 + m[0], beats: m[2], vel: lvl >= 2 ? 78 : 56 });
    if (lvl >= 2) { for (const m of mel) S.note('pluck', m[1].replace('6', '5').replace('5', '4'), { beat: b0 + m[0], beats: m[2], vel: 44 }); S.drums({ kick: 'x...x.x.', snare: '..x...x.', hat: 'xoxoxoxo' }, { from: b0, repeat: 5 }); }
    else if (lvl === 1) S.drums({ shaker: 'xoxoxoxo', woodblock: '..x...x.' }, { from: b0, repeat: 5 });
  }
  // Quarto: quase silencio, so o tapete e uns sininhos.
  section(0, 0);
  S.run('glock', ['C5', 'E5', 'G5', 'C6'], { t: 0.3, step: 0.25, vel: 44 });
  S.fx('whoosh', T.quarto + 2.4, { dur: 0.5, vel: 40 }); S.fx('pop', T.quarto + 3.1); S.fx('sparkle', T.quarto + 5.0); S.fx('pop', T.quarto + 5.7); S.fx('boing', T.quarto + 7.0); S.fx('pop', T.quarto + 7.4);
  section(20, 1);
  S.fx('whoosh', T.zupi + 1.5, { dur: 0.8 }); S.fx('thud', T.zupi + 2.3); S.fx('boing', T.zupi + 2.32, { vel: 70 }); S.fx('pop', T.zupi + 2.8); S.fx('pop', T.zupi + 5.1); S.fx('pop', T.zupi + 6.9);
  S.ticks([3.35, 4.39, 5.44, 6.49, 7.54, 8.58].map((x) => T.zupi + x), { vel: 34 });
  section(40, 1);
  S.fx('pop', T.faisca + 0.6); S.fx('revswell', T.faisca + 3.6, { dur: 1.0 }); S.fx('sparkle', T.faisca + 3.6, { vel: 100 }); S.fx('thud', T.faisca + 3.6); S.drum('crash', { t: T.faisca + 3.6, vel: 70 });
  S.fx('pop', T.faisca + 5.2); S.fx('boing', T.faisca + 5.3, { vel: 60 }); S.fx('pop', T.faisca + 7.3); S.fx('whoosh', T.faisca + 8.3, { dur: 0.6 }); S.fx('whoosh', T.faisca + 9.0, { dur: 0.9 });
  // Rua: a aventura comeca de verdade.
  section(60, 2);
  S.drum('crash', { t: T.rua, vel: 60 }); S.fx('thud', T.rua + 1.5, { vel: 60 });
  [1.5, 1.9, 2.3, 2.7, 3.1, 3.5, 3.9].forEach((x) => S.fx('pop', T.rua + x, { vel: 70 }));
  S.fx('pop', T.rua + 4.9); S.fx('pop', T.rua + 7.9);
  section(80, 2);
  S.ticks([0.4, 0.79, 1.18, 1.57].map((x) => T.orbe + x), { vel: 40 });
  S.fx('pop', T.orbe + 1.7); S.fx('sparkle', T.orbe + 4.8); S.fx('ding', T.orbe + 5.8); S.fx('whoosh', T.orbe + 6.2, { dur: 0.8 }); S.fx('ding', T.orbe + 7.2); S.fx('pop', T.orbe + 8.2);
  // Torre: tudo recua, o mapa acende, e o golpe cai quando a torre aparece.
  S.chord('pad', ['A2', 'E3', 'C4'], { beat: 100, beats: 8, vel: 34 }); S.chord('pad', ['F2', 'C3', 'A3'], { beat: 108, beats: 6, vel: 38 });
  S.pattern('glock', 'x...x...', { from: 100, repeat: 3, pitch: ['E5', 'A5'], vel: 40 });
  S.fx('sparkle', T.torre + 0.3); S.fx('pop', T.torre + 0.4); S.fx('whoosh', T.torre + 1.8, { dur: 1.2 }); S.fx('pop', T.torre + 3.3);
  S.run('glock', ['A4', 'C5', 'E5', 'A5', 'C6', 'E6'], { t: T.torre + 3.4, step: 0.3, vel: 50, cresc: 1.4 });
  S.fx('ding', T.torre + 5.2); S.fx('revswell', T.torre + 7.0, { dur: 1.2 });
  S.chord('pad', ['A2', 'E3', 'A3', 'C4'], { t: T.torre + 7.0, dur: 3.0, vel: 96 }); S.note('bass', 'A1', { t: T.torre + 7.0, dur: 3.0, vel: 100 });
  S.drum('kick', { t: T.torre + 7.0, vel: 110 }); S.drum('crash', { t: T.torre + 7.0, vel: 90 }); S.fx('thud', T.torre + 7.0, { vel: 100 }); S.fx('chime', T.torre + 7.1);
  S.run('mar', ['A4', 'C5', 'E5', 'A5'], { t: T.torre + 7.6, step: 0.5, vel: 70 });
  S.master({ gain: -6, fadeOut: 1.4 });
});