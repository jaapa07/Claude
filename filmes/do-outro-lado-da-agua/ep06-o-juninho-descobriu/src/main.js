// Do Outro Lado da Água — vertical 1080×1920. One timeline drives picture + text overlays.
// ?from=a&to=b renders a cut; ?ssaa=N supersampling (default 1).
import * as THREE from 'three';
import { Pipe } from './post.js';
import { dispose } from './stage.js';
import { ss, seg } from './lib.js';
import * as SH from './shots.js';

const W = 1080, H = 1920;
const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 1);
const TL = await (await fetch('timeline.json')).json(); globalThis.__TL = TL;
const FROM = Q.has('from') ? +Q.get('from') : 0, TO = Q.has('to') ? +Q.get('to') : TL.DUR;
window.DUR = +(TO - FROM).toFixed(3);
const BUILD = Object.fromEntries(Object.entries(SH).filter(([k]) => /^s\d/.test(k)).map(([k, f]) => [k.toUpperCase(), f]));
const TR = { cut: { type: 'cut', dur: 0 }, dissolve: { type: 'dissolve', dur: .7 } };
const plan = TL.SHOTS.map(([id, start, tr]) => ({ id, start, in: TR[tr] || TR.cut }));
plan.forEach((s, i) => { s.end = i + 1 < plan.length ? plan[i + 1].start : TL.DUR; });

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA); pipe.fin.material.uniforms.aspect.value = W / H;
await Promise.all(['700 40px Fredoka', '800 40px Nunito', '900 40px Nunito', '600 40px Cormorant'].map(f => document.fonts.load(f, 'Ação')));

const EP = TL.EP || {};
if (EP.num) { document.querySelector('#title .n').textContent = 'EP. ' + EP.num; document.querySelector('#card .ep').textContent = 'EPISÓDIO ' + EP.num; }
if (EP.title) { document.querySelector('#title .et').textContent = EP.title; document.querySelector('#card .t').textContent = EP.title; }
document.querySelector('#motto .nt').textContent = EP.next || ''; document.querySelector('#motto .nx').textContent = EP.next ? 'PRÓXIMO EPISÓDIO' : 'FIM DA TEMPORADA';
const live = new Map();
function get(i) { if (!live.has(i)) { const s = BUILD[plan[i].id]({ H: TL.HIT, T0: plan[i].start, T1: plan[i].end }); s.S.cam.aspect = W / H; s.S.cam.updateProjectionMatrix(); live.set(i, s); } return live.get(i); }
function gc(keep) { for (const [i, s] of live) if (!keep.includes(i)) { dispose(s.S.scene); live.delete(i); } }
function draw(i, t, target) { const s = get(i); s.update(t); pipe.shot(s.S.scene, s.S.cam, s.post(t), target); return s.grade(t); }

const $ = id => document.getElementById(id);
const v = new THREE.Vector3();
function overlay(s, t, a) {
  const o = s.ov ? s.ov(t) : {};
  for (const k of ['title', 'card', 'motto']) { const el = $(k); el.style.opacity = (o[k] ?? 0) * a; }
  const sub = TL.cues.find(q => t > q.t0 && t < q.t1);
  $('sub').innerHTML = sub ? sub.html : ''; $('sub').className = 'ov ' + (sub?.who || ''); $('sub').style.opacity = sub ? Math.min(ss(seg(t, sub.t0, sub.t0 + .15)), 1 - ss(seg(t, sub.t1 - .15, sub.t1))) : 0;
  const tags = o.tags || [];
  document.querySelectorAll('.tag').forEach((el, i) => {
    const g = tags[i]; if (!g) { el.style.opacity = 0; return; }
    v.set(...g.p).project(s.S.cam); el.style.left = ((v.x + 1) / 2 * W) + 'px'; el.style.top = ((1 - v.y) / 2 * H) + 'px';
    el.className = 'tag ' + (g.side || 'up'); el.querySelector('b').textContent = g.name; el.querySelector('i').textContent = g.desc; el.style.opacity = (g.k ?? 1) * a;
  });
}
function R(t) {
  globalThis.__T = t;
  let i = plan.findIndex(p => t >= p.start && t < p.end); if (i < 0) i = plan.length - 1;
  const p = plan[i], tl = t - p.start; let g, mixB = 0;
  if (i > 0 && p.in.type === 'dissolve' && tl < p.in.dur) { draw(i - 1, t, pipe.rtA); g = draw(i, t, pipe.rtB); mixB = ss(tl / p.in.dur); gc([i - 1, i]); }
  else { g = draw(i, t, pipe.rtA); gc([i]); }
  pipe.final({ ...g, mixB });
  overlay(get(i), t, mixB ? mixB : 1);
}
window.render = t => R(FROM + t);
window.TEXTS = () => [];
window.READY = true;
