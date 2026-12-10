// Compositor genérico das trilhas: cada conto descreve seções (tempo, acorde, instrumentos, intensidade)
// e um tema; daqui saem pad, cordas, coro, harpa/koto em arpejo, flauta e percussão. Determinístico.
const hz = (semi, root) => root * Math.pow(2, semi / 12);

/** plan = { root, bpm, sections: [{ t0, t1, chord: [semitons], koto, harp, strings, choir, pad, taiko, flute: [[t, semi, dur]] , e }], theme: [[beat, semi, dur]], themes: [[t0, vel, oct]] } */
export function composeFrom(S, plan) {
  const root = plan.root, beat = 60 / plan.bpm;
  for (const s of plan.sections) {
    const d = s.t1 - s.t0, ch = s.chord, e = s.e ?? 1;
    if (s.pad !== false) S.pad(s.t0, [hz(ch[0] - 12, root), hz(ch[0], root)], d + 0.3, 0.1 * e, 380 + 300 * e);
    if (s.strings) S.strings(s.t0, ch.slice(0, 4).map((x) => hz(x + 12, root)), d, 0.034 * e * s.strings, 1300 + 1000 * e);
    if (s.choir) S.choir(s.t0, ch.slice(1, 4).map((x) => hz(x + 12, root)), d, 0.05 * e * s.choir);
    const arp = s.koto ? 'koto' : s.harp ? 'harp' : null;
    if (arp) { const step = beat / (s.fast ? 4 : 2), pat = s.pattern ?? [0, 1, 2, 3, 2, 1, 2, 3];
      for (let t = s.t0, i = 0; t < s.t1 - 0.02; t += step, i++) S[arp](t, hz(ch[pat[i % pat.length] % ch.length] + 24 + (i % 8 === 3 ? 12 : 0), root), (0.2 + (i % 4 === 0 ? 0.1 : 0)) * e, ((i % 5) - 2) * 0.2); }
    if (s.taiko) { const pat = s.taiko; for (let t = s.t0, i = 0; t < s.t1 - 0.02; t += beat / 2, i++) { const c = pat[i % pat.length]; if (c === 'X') S.taiko(t, 0.8 * e, 52); else if (c === 'x') S.taiko(t, 0.42 * e, 70, 0.2); else if (c === '.') S.rim(t, 0.14 * e, -0.3); } }
  }
  for (const [t0, vel, oct] of plan.themes ?? []) for (const [b, s, d] of plan.theme) S.flute(t0 + b * beat, hz(s + 12 * (oct ?? 0), root * 2), d * beat, vel, -0.1);
}
