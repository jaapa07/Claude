// Os planos. Cada um: build(E) → { S, update(t), post(t), grade(t) }, t em segundos do filme.
import { aim } from './stage.js';
import { ss, seg, clamp, lerp, eio, eo, track, spring, TAU } from './lib.js';
import { cidade, ring, quarto, rua, HOSP, BIAW, STATION, ANT, WIN, FLOOR, BED, STREET } from './mundo.js';

const WARM = [.014, .007, .002];
const POST = (focus, aper = 6, bloom = .4) => ({ focus, aper, maxCoc: 10, bloom: { strength: bloom, radius: .55, threshold: 1.0 } });
const F = (S, z) => S.cam.position.z - z;
const flick = t => 1 + .05 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
// the blackout: each building belongs to a "quarteirão" by its distance to the hospital; the farthest go first
function blocks(C, times, reverse = false) {
  const n = times.length, dmax = Math.max(...C.all.map(a => a.d));
  const D = .26, bk = d => { const u = Math.min(d, D - 1e-4) / D; return reverse ? Math.floor(u * n) : Math.min(n - 1, Math.floor((1 - u) * n)); };   // the visible frame: buildings beyond D go with the first block
  for (const a of C.all) a.blk = bk(a.d);
  for (const l of C.lamps) l.blk = bk(Math.abs(l.x - HOSP.x));
}
const step = (t, t0, d = .12) => ss(seg(t, t0, t0 + d));
function lightsOff(C, t, times) {   // returns the lit fraction 1 → 0
  for (const a of C.all) a.b.L.userData.set(1 - step(t, times[a.blk]));
  for (const l of C.lamps) l.g.userData.set(.9 * (1 - step(t, times[l.blk])));
  const last = times[times.length - 1];
  C.church.userData.set(1 - step(t, times[1])); C.hospL.userData.set(1 - step(t, last + .15)); C.hospL2.userData.set(1 - step(t, last + .15)); C.crossL.userData.set(1 - step(t, last + .15));
  return 1 - seg(t, times[0], last + .2);
}
function lightsOn(C, t, times) {
  for (const a of C.all) a.b.L.userData.set(step(t, times[a.blk]));
  for (const l of C.lamps) l.g.userData.set(.9 * step(t, times[l.blk]));
  C.church.userData.set(step(t, times[2])); C.hospL.userData.set(step(t, times[0])); C.hospL2.userData.set(step(t, times[0])); C.crossL.userData.set(step(t, times[0]));
  return seg(t, times[0], times[times.length - 1] + .2);
}

// S0 0–6.5: a capa: a cidade acesa, o título no céu; os quarteirões apagam até sobrar uma janela
export function s0(E) {
  const C = cidade(), { S, K } = C, H = E.H; blocks(C, H.out);
  const P = track([[0, [0, -.008, .44, 0, -.008, -.1]], [2, [.008, -.012, .41, .012, -.012, -.1]], [6, [.045, .0, .25, .062, -.007, -.1]], [7.5, [.06, .0, .2, .074, -.01, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const lit = lightsOff(C, t, H.out);
      C.biaL.userData.set(1); C.biaGlow.userData.set(.5 + .25 * (1 - lit)); C.dito.g.visible = false;
      K.haze.userData.set(.25 + .75 * lit); K.stars.userData.set(.22 * (1 - lit)); K.milky.userData.set(0);
      S.U.uLit.value = .45 + .55 * lit; S.key.intensity = .5 + .3 * lit;
      const ti = 1 - ss(seg(t, 4.6, 5.8)); C.title.visible = ti > .01; C.title.material.opacity = ti; C.title.material.emissiveIntensity = 1.6 * ti;
      C.red.userData.set(.6 * (Math.sin(t * 3) > 0 ? 1 : .2)); C.onAir.userData.set(0); C.flash.forEach(f => f.g.userData.set(0)); },
    post(t) { return POST(F(S, -.1), lerp(3, 6, seg(t, 3, 6.5)), .42); }, grade() { return { vig: .4 }; } };
}

// S1 6.5–24: três dias antes, o quarto: a Bia na cama sob a janela; o céu lá fora é laranja e vazio
export function s1(E) {
  const Q = quarto(), { S, K } = Q, H = E.H;
  const P = track([[6, [.0, -.018, .33, .0, -.018, -.1]], [16, [-.01, -.02, .29, -.012, -.02, -.1]], [24.5, [-.03, -.005, .24, -.035, .006, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      K.haze.userData.set(1); K.stars.userData.set(0); K.milky.userData.set(0); for (const b of [...Q.ext.B, ...Q.ext2.B]) b.L.userData.set(1);
      Q.lampL.userData.set(.55 * flick(t));
      const ask = ss(seg(t, H.ask, H.ask + .6)) * (1 - ss(seg(t, H.ask + 3.2, H.ask + 4))), look = ss(seg(t, H.look, H.look + .8));
      Q.bia.k = .95; Q.bia.pose(-.025, BED + .001, { dir: t < H.look ? -1 : 1, armF: .25 + 2.3 * ask, armB: .2, lean: .05 });
      const mx = lerp(-.125, -.088, ss(seg(t, H.look - .4, H.look + 1.6)));
      Q.marta.pose(mx, FLOOR, { dir: 1, amp: t > H.look - .4 && t < H.look + 1.4 ? .7 : 0, ph: mx / .01 * Math.PI, armF: .15, lean: -.05 * look }); },
    post() { return POST(F(S, -.07), 5, .38); }, grade() { return { vig: .42, lift: WARM }; } };
}

// S2 24–39: a rádio no morro: o Seu Dito lê o pedido no ar; as ondas passam sobre a cidade
export function s2(E) {
  const C = cidade(), { S, K } = C, H = E.H; const R = [0, 1, 2, 3].map(() => ring(S));
  const P = track([[24, [STATION.x - .006, STATION.y + .007, -.075, STATION.x - .006, STATION.y + .006, -.136]], [28.5, [STATION.x - .008, STATION.y + .009, -.04, STATION.x - .006, STATION.y + .008, -.136]],
    [33, [.33, .01, .12, .34, .01, -.12]], [39.5, [.17, -.002, .38, .17, -.002, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t, { hand: .0004 });
      for (const a of C.all) a.b.L.userData.set(1); for (const l of C.lamps) l.g.userData.set(.9); C.church.userData.set(1); C.hospL.userData.set(1); C.hospL2.userData.set(1); C.crossL.userData.set(1); C.biaL.userData.set(1); C.biaGlow.userData.set(.5);
      K.haze.userData.set(1); K.stars.userData.set(0); K.milky.userData.set(0); C.title.visible = false; C.flash.forEach(f => f.g.userData.set(0));
      C.red.userData.set(.7 * (Math.sin(t * 3) > 0 ? 1 : .2)); C.onAir.userData.set(t > H.onair ? .8 : 0);
      C.dito.pose(STATION.x - .0075, STATION.y - .0025, { dir: 1, armF: 1.1 + .15 * Math.sin(t * 2), lean: .05 * Math.sin(t * 1.3) });
      R.forEach((m, i) => { const u = seg(t, H.rings[i], H.rings[i] + 5.5), r = lerp(.01, .55, eo(u)); m.position.set(ANT.x, ANT.y, -.13); m.scale.setScalar(r * 2); m.material.uniforms.k.value = u > 0 && u < 1 ? .55 * (1 - u) * ss(u * 8) : 0; m.material.uniforms.w.value = .02 + .02 * u; }); },
    post(t) { return POST(F(S, -.136), t < 30 ? .6 : lerp(.6, 5, seg(t, 30, 34)), .35); }, grade() { return { vig: .42 }; } };
}

// S3 39–54: a rua: padaria, igreja, prefeitura, posto — cada um que topa põe uma estrela de papel na janela
export function s3(E) {
  const W = rua(), { S, K } = W, H = E.H;
  const X = track([[38.5, [-.23]], [H.yes.padaria, [-.205]], [H.yes.igreja, [-.11]], [H.yes.prefeitura, [.05]], [H.yes.posto, [.2]], [H.postoTest[0], [.255]], [H.yes.casa2, [.36]], [54.5, [.4]]]);
  return { S, update(t) { const cx = X(t)[0];
      aim(S.cam, [cx, STREET + .058, .27, cx + .01, STREET + .05, -.07], t);
      K.haze.userData.set(1); K.stars.userData.set(0); K.milky.userData.set(0); for (const b of W.back.B) b.L.userData.set(1);
      for (const [id, st] of Object.entries(W.stars)) { const k = clamp(spring(t - H.yes[id], 7, .45)); st.scale.setScalar(Math.max(.001, k)); st.rotation.z = (1 - k) * 1.5; st.material.emissiveIntensity = .9 * clamp(k); }
      const test = t > H.postoTest[0] && t < H.postoTest[1] ? 0 : 1; W.posto.material.emissiveIntensity = 2.2 * test; W.postoGlow.userData.set(.6 * test); W.L.posto.userData.set(.3 + .7 * test);
      for (const l of W.lamps) l.userData.set(.75);
      W.baker.pose(-.194, STREET, { dir: 1, armF: t > H.yes.padaria - .3 && t < H.yes.padaria + 1.2 ? 2.6 : .1 });
      W.padre.pose(-.07, STREET, { dir: -1, armF: t > H.yes.igreja - .3 && t < H.yes.igreja + 1.2 ? 2.4 : .1 }); },
    post() { return POST(F(S, -.07), 3, .32); }, grade() { return { vig: .4 }; } };
}

// S4 54–75: sábado, nove em ponto: a cidade apaga lá fora; o céu aparece; a Via Láctea se abre sobre a janela
export function s4(E) {
  const Q = quarto(), { S, K } = Q, H = E.H, ext = [...Q.ext.B, ...Q.ext2.B];
  const P = track([[53.5, [.0, -.03, .34, .0, -.025, -.1]], [60, [-.015, -.03, .3, -.02, -.02, -.1]], [75.5, [-.03, -.02, .22, -.035, .016, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const off = seg(t, H.out4[0], H.out4[1] + .2);
      ext.forEach((b, i) => b.L.userData.set(1 - step(t, i % 2 ? H.out4[1] : H.out4[0])));
      const room = 1 - step(t, H.lampOff, .25); Q.lampL.userData.set(.55 * room);
      K.haze.userData.set(1 - .92 * off); K.stars.userData.set(1.25 * ss(seg(t, H.stars[0], H.stars[1]))); K.milky.userData.set(1.9 * ss(seg(t, H.milky[0], H.milky[1])));
      S.key.intensity = lerp(.18, 1.1, room); S.key.color.set(room > .5 ? '#ffe8cc' : '#8ea4e8'); S.amb.intensity = lerp(.16, .3, room); S.U.uLit.value = lerp(.35, 1, room);
      const up = ss(seg(t, H.stand, H.stand + 1.2));
      Q.bia.k = 1.0; Q.bia.pose(lerp(-.02, -.03, up), lerp(BED - .006, BED + .005, up), { dir: -1, armF: lerp(.25, 2.0, ss(seg(t, H.stars[0] + 1, H.stars[0] + 2.5))), armB: .2, lean: lerp(.05, -.12, up) });
      Q.marta.pose(-.078, FLOOR, { dir: 1, armF: .15 + .9 * ss(seg(t, H.milky[0] + 2, H.milky[0] + 3.5)), lean: -.05 }); },
    post() { return POST(F(S, -.075), 5, .5); }, grade(t) { const room = 1 - step(t, H.lampOff, .25); return { vig: .45, lift: room > .5 ? WARM : [0, .004, .016] }; } };
}

// S5 75–90: as luzes voltam; a cidade inteira pisca as lanternas para a janela do hospital; recuo até o morro
export function s5(E) {
  const C = cidade(), { S, K } = C, H = E.H; blocks(C, H.on, true);
  const P = track([[74.5, [.07, -.002, .22, .075, -.008, -.1]], [80, [.06, .0, .36, .06, -.006, -.1]], [90, [.1, .012, .7, .1, .0, -.1]]]);
  return { S, update(t) { aim(S.cam, P(t), t);
      const lit = lightsOn(C, t, H.on); C.biaL.userData.set(1); C.title.visible = false; C.dito.g.visible = true; C.dito.pose(STATION.x - .0075, STATION.y - .0025, { dir: 1 });
      K.haze.userData.set(.3 + .55 * lit); const late = ss(seg(t, H.stars2, H.stars2 + 1.2)); K.stars.userData.set(lerp(1.1, .3, lit) + .45 * late); K.milky.userData.set(lerp(1.5, .2, lit) + .35 * late);
      S.U.uLit.value = .45 + .55 * lit; C.red.userData.set(.6 * (Math.sin(t * 3) > 0 ? 1 : .2)); C.onAir.userData.set(.6);
      const fl = seg(t, H.flash[0], H.flash[0] + 1.5) * (1 - seg(t, H.flash[1] - 1, H.flash[1]));
      C.flash.forEach(f => f.g.userData.set(fl * (Math.sin(t * f.f * TAU / 2 + f.ph) > .1 ? .9 : .05)));
      const rep = t > H.reply && t < H.reply + 2.4 ? (Math.sin((t - H.reply) * TAU * 1.2) > 0 ? 1.7 : .3) : 1; C.biaGlow.userData.set(.5 * rep); },
    post() { return POST(F(S, -.1), 4, .45); }, grade(t) { return { vig: .42, fade: 1 - ss(seg(t, 89.25, 90)) }; } };
}
