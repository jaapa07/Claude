// Matemática e ruído com semente: tudo no mundo é determinístico.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const amortece = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const dAng = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function sorte(s) {
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Simplex 2D, saída em [-1, 1]
export function ruido(semente) {
  const r = sorte(semente), p = new Uint8Array(512), gx = new Float32Array(256), gy = new Float32Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; const t = p[i]; p[i] = p[j]; p[j] = t; }
  for (let i = 0; i < 256; i++) { p[i + 256] = p[i]; const a = i / 256 * Math.PI * 2; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  const F = .5 * (Math.sqrt(3) - 1), G = (3 - Math.sqrt(3)) / 6;
  return (x, y) => {
    const s = (x + y) * F, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G;
    const x0 = x - i + t, y0 = y - j + t, a = x0 > y0 ? 1 : 0, b = 1 - a;
    const x1 = x0 - a + G, y1 = y0 - b + G, x2 = x0 - 1 + 2 * G, y2 = y0 - 1 + 2 * G, ii = i & 255, jj = j & 255;
    let n = 0, q = .5 - x0 * x0 - y0 * y0, g;
    if (q > 0) { g = p[ii + p[jj]]; q *= q; n += q * q * (gx[g] * x0 + gy[g] * y0); }
    q = .5 - x1 * x1 - y1 * y1;
    if (q > 0) { g = p[ii + a + p[jj + b]]; q *= q; n += q * q * (gx[g] * x1 + gy[g] * y1); }
    q = .5 - x2 * x2 - y2 * y2;
    if (q > 0) { g = p[ii + 1 + p[jj + 1]]; q *= q; n += q * q * (gx[g] * x2 + gy[g] * y2); }
    return n * 99;
  };
}
export const fbm = (n, x, y, o = 4) => { let s = 0, a = .5; for (; o--;) { s += a * n(x, y); a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; } return s; };
export const crista = (n, x, y, o = 4) => { let s = 0, a = .5, w = 1; for (; o--;) { let v = 1 - Math.abs(n(x, y)); v *= v * w; w = clamp(v * 1.6); s += a * v; a *= .5; x = x * 2.07 + 11.3; y = y * 2.07 + 5.1; } return s; };
// Campo de visão vertical para telas em pé: abre a lente conforme a tela estreita, para o mundo não virar uma fresta.
export const fovRet = (f, asp, max = 1.36) => asp >= 1 ? f : 2 * Math.atan(Math.tan(f * Math.PI / 360) * lerp(1, max, clamp((1 - asp) / .54))) * 180 / Math.PI;
