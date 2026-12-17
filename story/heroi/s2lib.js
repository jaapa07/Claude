// s2lib.js: season 2 shared cast helpers. mk(ctx) -> drawing helpers bound to the episode's canvas and timing
import { W, H, OL, clamp, lerp, ease, easeOut, person, dragon, cam, shake, speedLines, flowLines, sparkles, pop, txt, rrect, poly, blob } from './anime.js';
import { golem } from './sets3.js';
import { bigDragon, seaMonster } from './sets2.js';
import { callScreen } from './sets.js';
import { phone, hawaii } from './sets4.js';
export function mk({ c, TK, K, HY }) {
  const P = (ch, s0, who) => (o) => person(c, ch, Object.assign({ s: s0, talk: TK(who, o.t) }, o));
  const KV = Object.assign({}, K.kai, { top: '#2fa8a0', scarf: '#ffcc33' });   // Kai in vacation mode
  const KB = Object.assign({}, KV, { skin: '#ff6a58' });   // sunburnt
  const kai = (o) => person(c, o.vac ? (o.burn ? KB : KV) : K.kai, Object.assign({ s: 1, talk: TK('kai', o.t), outfit: o.vac ? hawaii : undefined }, o));
  const H$ = {
    kai,
    rei: P(K.rei, 1.1, 'rei'), luna: P(K.luna, 1.05, 'luna'), dem: P(K.demonio, 1.6, 'demonio'),
    gob: P(K.goblin, 0.95, 'goblin'), esq: P(K.esqueleto, 1.0, 'esqueleto'), rec: P(K.recepcionista, 1.0, 'recepcionista'), orc: P(K.orc, 1.0, 'orc'),
    pipo: (o) => person(c, K.pipo, Object.assign({ s: 0.6, fly: 70, talk: TK('pipo', o.t) }, o)),
    gol: (o) => golem(c, o.x, o.y, o.s || 0.8, Object.assign({ talk: TK('golem', o.t) }, o)),
    drag: (o) => bigDragon(c, o.x, o.y, o.s || 1, Object.assign({ talk: TK('dragao', o.t) }, o)),
    mon: (o) => seaMonster(c, o.x, o.y, o.k === undefined ? 1 : o.k, Object.assign({ talk: TK('monstro', o.t) }, o)),
    // a full-screen close-up: bg colour, a drawing of one person at y, camera on the head
    close: (bg, who, y = 1700, o = {}) => (t, u) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); if (o.lines) speedLines(c, t, 540, 820, o.lines, 90, 300); if (o.flow) flowLines(c, t, o.flow, o.dir || 1); if (o.under) o.under(t, u);
      cam(c, { x: 540, y: HY(y, o.s || 1) + (o.dy || 60), z: o.z || 2.2, ...shake(t, o.shake || 0) }, () => who(t, u)); if (o.over) o.over(t, u); },
    run2: (t) => ({ legL: [0.9 * Math.sin(t * 14), 0.9], legR: [-0.9 * Math.sin(t * 14), 0.9], armL: [0.9 * Math.sin(t * 14), 1.4], armR: [-0.9 * Math.sin(t * 14), 1.4], lean: 0.25, bob: -Math.abs(Math.sin(t * 14)) * 20 }),
    // the phone in the middle of the screen over a coloured bg
    phoneShot: (bg, o) => (t, u) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); const buzz = o.buzz ? Math.sin(t * 60) * 6 * clamp(1 - ((u * 2) % 1) * 2) : 0; phone(c, 540 + buzz, 900, o.s || 1.25, Object.assign({}, o, { k: o.rate ? u * o.rate + (o.k0 || 0) : o.k })); if (o.over) o.over(t, u); },
    // a video call of the boss: draw(cc) fills the frame
    call: (t, draw, self, o) => { c.fillStyle = '#14121c'; c.fillRect(0, 0, W, H); cam(c, { x: 540, y: 960, z: 1.06 }, () => callScreen(c, 50, 300, 980, 1180, t, draw, self, o)); },
    reiCall: (t, expr = 'smug', bg = '#5a2a3a', extra) => (cc) => { cc.fillStyle = bg; cc.fillRect(0, 0, W, H); person(cc, K.rei, { x: 540, y: 1950, s: 2.3, t, expr, talk: TK('rei', t), armR: [2.4, 0.4] }); if (extra) extra(cc); },
    selfKai: (t, expr, vac = true) => (cc, x, y) => person(cc, vac ? KV : K.kai, { x, y: y + 120, s: 0.62, expr, t, outfit: vac ? hawaii : undefined }),
    KV,
  };
  return H$;
}
