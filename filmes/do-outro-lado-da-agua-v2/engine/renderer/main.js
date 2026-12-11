// Cinematic Papermorph Engine 2.0 — page runtime for one episode (episodes/epNN/index.html loads this).
// Deterministic: window.render(t) draws exactly the frame at time t (the offline renderer calls it frame by frame).
// Query: ?w=1080&h=1920 (profile) · ssaa=N · from/to (render a cut) · live=1 (real-time player for the UI) · subs=0 (no captions)
import * as THREE from 'three';
import { Pipe } from './post.js';
import { dispose } from '../core/stage.js';
import { ss, seg } from '../core/lib.js';
import { buildOverlay } from '../subtitles/subs.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), SSAA = +(Q.get('ssaa') || 1);
const base = location.pathname.replace(/[^/]*$/, '');
const TL = await (await fetch(base + 'timeline.json', { cache: 'no-store' })).json();
globalThis.__TL = TL; globalThis.__T = 0; globalThis.__PX = H * SSAA / 1920;   // particle sizes are authored for 1920 px tall
const SH = await import(base + 'episode.js');
const FROM = Q.has('from') ? +Q.get('from') : 0, TO = Q.has('to') ? +Q.get('to') : TL.DUR;
window.DUR = +(TO - FROM).toFixed(3);
const BUILD = Object.fromEntries(Object.entries(SH).filter(([k]) => /^s\d+$/.test(k)).map(([k, f]) => [k.toUpperCase(), f]));
// transitions: cut · dissolve · water (ripple through the surface) · flash (white bloom) · iris
const TR = { cut: { type: 'cut', dur: 0 }, dissolve: { type: 'dissolve', dur: .7, mode: 0 }, water: { type: 'dissolve', dur: 1.1, mode: 2 }, slow: { type: 'dissolve', dur: 1.6, mode: 0 }, ring: { type: 'dissolve', dur: .9, mode: 1 } };
const plan = TL.SHOTS.map(([id, start, tr, c]) => ({ id, start, in: TR[tr] || TR.cut, center: c }));
plan.forEach((s, i) => { s.end = i + 1 < plan.length ? plan[i + 1].start : TL.DUR; });

const canvas = document.getElementById('c');
canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
document.body.style.width = W + 'px'; document.body.style.height = H + 'px';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA); pipe.fin.material.uniforms.aspect.value = W / H;
await Promise.all(['700 40px Fredoka', '800 40px Nunito', '900 40px Nunito', '600 40px Cormorant', 'italic 700 40px Cormorant'].map(f => document.fonts.load(f, 'Ação')));
if (Q.get('subs') === '0') document.body.classList.add('nosubs');
const OV = buildOverlay(TL, W, H);

const live = new Map();
function get(i) { if (!live.has(i)) { const s = BUILD[plan[i].id]({ H: TL.HIT, T0: plan[i].start, T1: plan[i].end, TL }); s.S.cam.aspect = W / H; s.S.cam.updateProjectionMatrix(); live.set(i, s); } return live.get(i); }
function gc(keep) { for (const [i, s] of live) if (!keep.includes(i)) { dispose(s.S.scene); live.delete(i); } }
function draw(i, t, target) { const s = get(i); s.update(t); pipe.shot(s.S.scene, s.S.cam, s.post(t), target); return s.grade(t); }

function R(t) {
  globalThis.__T = t;
  let i = plan.findIndex(p => t >= p.start && t < p.end); if (i < 0) i = plan.length - 1;
  const p = plan[i], tl = t - p.start; let g, mixB = 0;
  if (i > 0 && p.in.type === 'dissolve' && tl < p.in.dur) { draw(i - 1, t, pipe.rtA); g = draw(i, t, pipe.rtB); mixB = ss(tl / p.in.dur); gc([i - 1, i]); }
  else { g = draw(i, t, pipe.rtA); gc([i]); }
  pipe.final({ ...g, mixB, mode: p.in.mode || 0, center: p.center || g.center, time: t });
  OV.update(get(i), t, mixB ? mixB : 1);
}
window.render = t => R(FROM + t);
window.READY = true;

// —— live player (production UI): real time, synced to the mixed soundtrack; controlled by postMessage ——
if (Q.get('live') === '1') {
  const audio = new Audio(base + 'out/mix.wav'); audio.preload = 'auto';
  let playing = false, t0 = 0, wall = 0, cur = 0, hasAudio = true;
  audio.onerror = () => { hasAudio = false; };
  const now = () => playing ? (hasAudio && !audio.paused ? audio.currentTime : t0 + (performance.now() - wall) / 1000) : cur;
  const loop = () => { cur = Math.min(now(), TL.DUR - 1 / 30); try { R(cur); } catch (e) { parent.postMessage({ err: String(e) }, '*'); }
    parent.postMessage({ t: cur, dur: TL.DUR, playing }, '*'); if (cur >= TL.DUR - 1 / 30) playing = false; requestAnimationFrame(loop); };
  addEventListener('message', e => { const m = e.data || {};
    if (m.cmd === 'play') { playing = true; t0 = cur; wall = performance.now(); if (hasAudio) { audio.currentTime = cur; audio.play().catch(() => { hasAudio = false; }); } }
    if (m.cmd === 'pause') { cur = now(); playing = false; audio.pause(); }
    if (m.cmd === 'seek') { cur = +m.t; t0 = cur; wall = performance.now(); if (hasAudio) audio.currentTime = cur; }
    if (m.cmd === 'subs') document.body.classList.toggle('nosubs', !m.on);
    if (m.cmd === 'mute') audio.muted = !!m.on;
  });
  requestAnimationFrame(loop);
}
