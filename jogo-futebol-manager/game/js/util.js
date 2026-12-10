// ===== Utilidades: RNG determinístico, formatação, helpers =====
'use strict';
let RNG_STATE = 123456789;
// Cenas e animações usam uma sequência própria: olhar uma tela nunca muda o resultado do jogo
let SCENE_RNG = 987654321;
function withSceneRng(fn) { const g = RNG_STATE; RNG_STATE = SCENE_RNG; try { return fn(); } finally { SCENE_RNG = RNG_STATE; RNG_STATE = g; } }
function seedRng(s) { RNG_STATE = (s >>> 0) || 1; }
function rnd() { // mulberry32
  RNG_STATE = (RNG_STATE + 0x6D2B79F5) >>> 0;
  let t = RNG_STATE;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const rf = (a, b) => a + rnd() * (b - a);
const pick = arr => arr[Math.floor(rnd() * arr.length)];
const chance = p => rnd() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = arr => arr.reduce((a, b) => a + b, 0);
const avg = arr => arr.length ? sum(arr) / arr.length : 0;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function gauss() { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function wpick(items, wfn) { const ws = items.map(wfn); let t = rnd() * sum(ws); for (let i = 0; i < items.length; i++) { t -= ws[i]; if (t <= 0) return items[i]; } return items[items.length - 1]; }
function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; }
// hash determinístico de string/número (para retratos etc.)
function hashN(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return n >>> 0; }

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function money(v) {
  const neg = v < 0; v = Math.abs(v);
  let s;
  if (v >= 1e9) s = (v / 1e9).toFixed(2).replace('.', ',') + ' bi';
  else if (v >= 1e6) s = (v / 1e6).toFixed(v >= 1e8 ? 0 : 1).replace('.', ',') + ' mi';
  else if (v >= 1e3) s = Math.round(v / 1e3) + ' mil';
  else s = Math.round(v) + '';
  return (neg ? '−' : '') + 'R$ ' + s;
}
const fmtInt = v => Math.round(v).toLocaleString('pt-BR');
function hexToRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function colorDist(a, b) { const x = hexToRgb(a), y = hexToRgb(b); return Math.sqrt((x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 + (x[2] - y[2]) ** 2); }
function lum(h) { const [r, g, b] = hexToRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
function shade(h, f) { const c = hexToRgb(h).map(v => clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
function initials(name) { return name.replace(/\b(E\.C\.|S\.E\.|C\.A\.|A\.A\.|S\.C\.|C\.R\.|F\.C\.|FC|SC|EC|AC|CD|CA|Club|Clube|Esporte|Sociedade|Associação|Atlético|Real|Deportivo|Sporting)\b\.?/g, '').trim().split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 3).map(w => w[0]).join('').toUpperCase() || name.slice(0, 3).toUpperCase(); }
