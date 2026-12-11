// The cast: proportions, palette and hair/hat drawing for every character kind. Proportions are fractions of the total height H.
// hip/sh/neck: joint heights · head: head radius · torsoW/legW/armW: widths · arm: arm length.
const TAU = Math.PI * 2;
const ell = (x, cx, cy, rx, ry, r = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, r, 0, TAU); x.fill(); };
const KID = { hip: .4, sh: .66, neck: .7, head: .145, torsoW: .1, legW: .055, armW: .045, arm: .3, shortsLen: .45, socks: '#f4f0e6', shoes: '#3b2c2a' };
const ADULT = { hip: .47, sh: .76, neck: .79, head: .105, torsoW: .1, legW: .052, armW: .042, arm: .36, shortsLen: 1, socks: '#2c2c34', shoes: '#2a2224', scale: 1.38 };

// —— hair styles (drawn around the head centre (0, hy), head radius hr) ——
const straightB = (x, hr, hy) => { ell(x, -hr * .25, hy + hr * .15, hr * 1.1, hr * 1.12); x.fillRect(-hr * 1.25, hy - hr * .7, hr * .9, hr * .9); };
const straightF = (x, hr, hy) => { x.beginPath(); x.moveTo(-hr * 1.15, hy + hr * .1); x.bezierCurveTo(-hr * 1.2, hy + hr * 1.35, hr * 1.1, hy + hr * 1.45, hr * 1.12, hy + hr * .35);
  for (let i = 0; i < 5; i++) { const px = hr * (1.08 - i * .3); x.lineTo(px - hr * .1, hy + hr * (.15 + (i % 2) * .12)); x.lineTo(px - hr * .2, hy + hr * .5); }
  x.lineTo(-hr * .3, hy + hr * .62); x.lineTo(-hr * .7, hy + hr * .2); x.lineTo(-hr * .78, hy - hr * .35); x.closePath(); x.fill(); };
const curlsB = (x, hr, hy) => { for (const [dx, dy, r] of [[-.9, .4, .5], [-.6, .95, .55], [-.05, 1.15, .55], [.5, 1.05, .5], [.95, .65, .42], [-1.05, -.15, .42], [-.8, -.55, .35]]) ell(x, hr * dx, hy + hr * dy, hr * r, hr * r); };
const curlsF = (x, hr, hy) => { for (const [dx, dy, r] of [[-.35, 1.0, .42], [.25, 1.08, .4], [.75, .8, .34], [1.0, .45, .24]]) ell(x, hr * dx, hy + hr * dy, hr * r, hr * r); };
const bobB = (x, hr, hy) => { ell(x, -hr * .15, hy + hr * .15, hr * 1.2, hr * 1.2); x.fillRect(-hr * 1.32, hy - hr * .95, hr * 1.25, hr * 1.1); };
const bobF = (x, hr, hy) => { x.beginPath(); x.moveTo(-hr * 1.2, hy - hr * .9); x.lineTo(-hr * 1.25, hy + hr * .4); x.bezierCurveTo(-hr * 1.1, hy + hr * 1.45, hr * 1.15, hy + hr * 1.4, hr * 1.16, hy + hr * .3);
  x.lineTo(hr * 1.15, hy + hr * .25); x.lineTo(-hr * .2, hy + hr * .38); x.lineTo(-hr * .55, hy - hr * .1); x.lineTo(-hr * .62, hy - hr * .95); x.closePath(); x.fill(); };
const shortB = (x, hr, hy) => ell(x, -hr * .2, hy + hr * .35, hr * 1.02, hr * .9);
const shortF = (x, hr, hy) => { x.beginPath(); x.moveTo(-hr * 1.02, hy + hr * .1); x.bezierCurveTo(-hr * 1.0, hy + hr * 1.25, hr * 1.0, hy + hr * 1.25, hr * 1.02, hy + hr * .45); x.lineTo(hr * .3, hy + hr * .62); x.lineTo(-hr * .62, hy + hr * .25); x.lineTo(-hr * .68, hy - hr * .2); x.closePath(); x.fill(); };
const bunB = (x, hr, hy) => { shortB(x, hr, hy); ell(x, -hr * .55, hy + hr * 1.0, hr * .45, hr * .45); };
const ponyB = (x, hr, hy) => { shortB(x, hr, hy); ell(x, -hr * 1.25, hy + hr * .1, hr * .38, hr * .85, -.5); };
const bald = () => {};
const cap = col => (x, hr, hy) => { x.fillStyle = col; x.beginPath(); x.arc(0, hy + hr * .35, hr * 1.05, 0, Math.PI); x.fill(); x.fillRect(0, hy + hr * .28, hr * 1.75, hr * .2); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(-hr * .2, hy + hr * .75, hr * .5, hr * .14); };
const clip = col => (x, hr, hy) => { x.fillStyle = col; x.beginPath(); x.ellipse(hr * .5, hy + hr * .95, hr * .22, hr * .12, .4, 0, TAU); x.fill(); };

export const CAST = {
  tomi:    { ...KID, voice: 'tomi', skin: '#f1c9a2', hair: '#20243a', shirt: '#e0574a', collar: '#fff6e6', shorts: '#2f3e66', pack: '#b3262d', iris: '#3a2618', hairBack: straightB, hairFront: straightF, expr: 'neutral' },
  tomo:    { ...KID, voice: 'tomo', skin: '#eac7b0', hair: '#141a33', shirt: '#3f73d6', collar: '#dfe9ff', shorts: '#1d2747', pack: '#24399a', packClasp: '#9fe3ff', iris: '#1f3f7a', hairBack: straightB, hairFront: straightF, expr: 'smug' },
  juninho: { ...KID, voice: 'juninho', skin: '#a8693f', hair: '#2b1a12', shirt: '#f2c230', collar: '#1f8a4c', shorts: '#2c56b8', socks: '#ffffff', shoes: '#f1f1f1', sole: '#2c56b8', number: '10', numberCol: '#1f8a4c', hairBack: curlsB, hairFront: curlsF, expr: 'happy', iris: '#2a160d' },
  haru:    { ...KID, voice: 'haru', skin: '#f4d2b2', hair: '#1b1826', shirt: '#f6f1e6', blouse: '#f6f1e6', dress: '#6b4fa6', shorts: '#6b4fa6', socks: '#ffffff', shoes: '#7a2430', hairBack: bobB, hairFront: bobF, accessory: clip('#e0414f'), expr: 'curious', iris: '#24180f' },
  valdir:  { ...ADULT, voice: 'valdir', skin: '#c98e66', hair: '#5a4a40', shirt: '#9cbbe0', collar: '#ffffff', buttons: '#ffffff', shorts: '#38465a', skinLeg: '#38465a', belly: true, mustache: '#4a3a32', hairBack: shortB, hairFront: shortF, hat: cap('#2a4f86'), expr: 'happy' },
  garcom:  { ...ADULT, voice: 'garcom', skin: '#59607a', hair: '#23283c', shirt: '#2b3048', shorts: '#23283c', skinLeg: '#23283c', apron: '#f3eee2', collar: '#f3eee2', hairBack: shortB, hairFront: shortF, longSleeve: true, expr: 'neutral' },
  chefe:   { ...ADULT, voice: 'chefe', skin: '#e0b48e', hair: '#3a3a44', shirt: '#2f5a4a', collar: '#e8d9a8', buttons: '#e8d9a8', shorts: '#2b2f3a', skinLeg: '#2b2f3a', longSleeve: true, mustache: '#3a3a44', hairBack: shortB, hairFront: shortF, hat: cap('#2f5a4a'), expr: 'neutral' },
  mae:     { ...ADULT, scale: 1.3, voice: 'mae', skin: '#e9b892', hair: '#3a2a22', shirt: '#e88aa0', blouse: '#e88aa0', dress: '#5c7fc4', shorts: '#5c7fc4', hairBack: bunB, hairFront: shortF, expr: 'tender' },
  vo:      { ...ADULT, scale: 1.22, voice: 'vo', skin: '#e3b796', hair: '#d9d6d0', shirt: '#8a6a9e', blouse: '#8a6a9e', dress: '#4a4a62', shorts: '#4a4a62', hairBack: bunB, hairFront: shortF, accessory: (x, hr, hy) => { x.strokeStyle = '#3a3030'; x.lineWidth = hr * .06; x.beginPath(); x.arc(hr * .55, hy + hr * .12, hr * .26, 0, TAU); x.stroke(); }, expr: 'tender' },
  npc:     { ...ADULT, voice: null, skin: '#d9a47c', hair: '#2a2430', shirt: '#7aa37a', shorts: '#3a3f52', skinLeg: '#3a3f52', hairBack: shortB, hairFront: shortF, expr: 'neutral' },
  npcKid:  { ...KID, voice: null, skin: '#e8be98', hair: '#30261f', shirt: '#7fb0d6', shorts: '#3a4a6a', hairBack: shortB, hairFront: shortF, expr: 'happy' },
  sombra:  { ...ADULT, voice: 'sombra', skin: '#1a1c2c', hair: '#1a1c2c', shirt: '#1a1c2c', shorts: '#1a1c2c', skinLeg: '#1a1c2c', socks: '#1a1c2c', shoes: '#1a1c2c', hairBack: bald, hairFront: bald, hat: (x, hr, hy) => { x.fillStyle = '#1a1c2c'; x.fillRect(-hr * 1.6, hy + hr * .7, hr * 3.2, hr * .2); x.fillRect(-hr * .9, hy + hr * .8, hr * 1.8, hr * 1.0); }, iris: '#ffd27a', eyeLine: '#1a1c2c', lip: '#1a1c2c', noseCol: '#1a1c2c', longSleeve: true, expr: 'neutral' },
};
// crowd variety: deterministic palettes for extras
const SKINS = ['#f1c9a2', '#d9a47c', '#a8693f', '#e8be98', '#c98e66', '#8a5a3a'], HAIRS = ['#20243a', '#3a2a22', '#2b1a12', '#5a4a40', '#141414', '#7a5a3a'];
const SHIRTS = ['#e0574a', '#f2c230', '#4db3a6', '#6f97e0', '#f0a35e', '#b98ad8', '#7cc27a', '#e88aa0'], PANTS = ['#2f3e66', '#38465a', '#5a4a3a', '#2a2a32', '#3d5a8a'];
export function extra(i, kid = false) {
  const r = n => (Math.sin(i * 127.1 + n * 311.7) * 43758.5453 % 1 + 1) % 1, pick = (a, n) => a[Math.floor(r(n) * a.length)];
  const hb = [shortB, bunB, ponyB, curlsB, bobB][Math.floor(r(5) * 5)], hf = hb === curlsB ? curlsF : hb === bobB ? bobF : shortF;
  const o = { skin: pick(SKINS, 1), hair: pick(HAIRS, 2), shirt: pick(SHIRTS, 3), shorts: pick(PANTS, 4), hairBack: hb, hairFront: hf, seed: i };
  if (!kid) { o.skinLeg = o.shorts; o.scale = 1.25 + r(6) * .2; } if (r(7) < .3) o.dress = pick(SHIRTS, 8), o.blouse = o.shirt;
  return o;
}
