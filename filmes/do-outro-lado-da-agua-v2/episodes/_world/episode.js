// Engine test page: every set with a character on each side, water, particles.
import { world } from '/engine/environments/world.js';
import { particles } from '/engine/environments/particles.js';
import { cam } from '/engine/cameras/camera.js';
import { LIGHT } from '/engine/lighting/presets.js';
const CFG = [
  { sky: 'dia', above: ['rua'], below: ['templo'] },
  { sky: 'chuva', above: ['parada'], below: ['estacao'], rain: true },
  { sky: 'tarde', above: ['restaurante'], below: ['izakaya'] },
  { sky: 'noite', above: ['festa'], below: ['matsuri'], lant: true },
  { sky: 'seca', above: ['praca'], below: ['templo'], dry: .93 },
  { sky: 'dia', above: ['maquina'], below: ['jihanki'], gold: 1 },
];
const mk = i => E => {
  const c = CFG[i], W = world(c), { S } = W;
  const a = W.up('tomi', -.03), b = W.down('tomo', -.03), j = W.up(['juninho', 'valdir', 'garcom', 'mae', 'haru', 'vo'][i], -.035), h = W.down(['haru', 'chefe', 'sombra', 'npc', 'npcKid', 'haru'][i], -.035);
  const rain = c.rain ? particles(S, { kind: 'rain', n: 500, box: [-.15, .15, 0, .22, -.08, 0], vel: [0, -.6], size: 260, col: '#cfe0f0', gain: .7 }) : null;
  const up = c.rain ? particles(S, { kind: 'rain', n: 400, box: [-.15, .15, -.22, 0, -.08, 0], vel: [0, -.5], size: 260, col: '#9fc0ff', gain: .6 }) : null;
  const lan = c.lant ? particles(S, { kind: 'lantern', n: 40, box: [-.15, .15, -.22, 0, -.12, -.04], vel: [0, -.006], size: 160, col: '#ffcf86', gain: 1.4 }) : null;
  const C = cam([[0, { p: [0, 0, .3], at: [0, 0, -.05] }]]);
  if (c.dry) W.water.setDry(c.dry); if (c.gold) W.water.gold(c.gold); W.water.drop(.02, i + .1);
  const hide = new URLSearchParams(location.search).get('hide'); if (hide) for (const k of hide.split(',')) { const o = k.split('.').reduce((a, b) => a?.[b], W); if (o) o.visible = false; }
  return { S, update(t) { W.tick(t); C.apply(S, t);
      a.pose(-.03, .002, { expr: 'happy' }); b.pose(-.03, .002, { expr: 'smug' }); j.pose(.03, .002, { dir: -1 }); h.pose(.035, .002, { dir: -1 });
      rain?.userData.set(t); up?.userData.set(t); lan?.userData.set(t); W.machine?.set(1, t, 2); W.jmachine?.set(1, t, 1); },
    post: t => ({ focus: C.focus(S, t), aper: 2, maxCoc: 6, bloom: { strength: .35, radius: .5, threshold: 1.05 } }), grade: () => LIGHT[c.sky].grade, ov: () => ({}) };
};
export const s0 = mk(0), s1 = mk(1), s2 = mk(2), s3 = mk(3), s4 = mk(4), s5 = mk(5);
