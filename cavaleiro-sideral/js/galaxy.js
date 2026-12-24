// A galáxia: 48 estrelas. A primeira é o sistema do castelo (feito à mão em world.js);
// as outras nascem de uma semente e são sempre iguais para todo mundo.
import * as T from 'three';
import { rng, makeNoise, smooth } from './noise.js';

const V = (x, y, z) => new T.Vector3(x, y, z), COUNT = 48;
const A = ['Al', 'Bra', 'Cor', 'Dra', 'Es', 'Fa', 'Gal', 'Hel', 'Ir', 'Jun', 'Lu', 'Mar', 'Nor', 'Or', 'Pel', 'Qui', 'Ro', 'Sel', 'Tar', 'Um', 'Val', 'Xan', 'Ze', 'Ama', 'Tho'], B = ['ba', 'de', 'go', 'li', 'ma', 'ne', 'ra', 'ri', 'sa', 'te', 'vi', 'zo', 'dun', 'len', 'mir', 'tar'], C = ['ra', 'na', 'dor', 'lia', 'mar', 'nte', 'ria', 's', 'th', 'va', 'x', 'um', 'zar', 'nia', 'lo', 'ndra'];
const title = r => { const k = r(); return A[r() * A.length | 0] + (k > .35 ? B[r() * B.length | 0] : '') + C[r() * C.length | 0]; };

const hsl = (h, s, l) => new T.Color().setHSL(((h % 1) + 1) % 1, s, l), hex = c => '#' + c.getHexString();
// arquétipos: relevo, mar, plantas e jeito de cobrir o chão
const KIND = {
  prado: { say: 'Campos que ninguém nunca pisou', sea: -2.6, green: 1, h: [.16, .34], flora: ['oak', 'pine'], hill: 9, peak: 28 },
  bosque: { say: 'Copas de cor impossível', sea: -3, green: 1, h: [0, 1], flora: ['blossom', 'mushroom'], hill: 9, peak: 14, terr: .5 },
  oceano: { say: 'Água até onde o planeta dobra', sea: 0, green: 1, h: [.2, .45], flora: ['palm', 'coral'], isle: 1, hill: 5, peak: 16 },
  deserto: { say: 'Dunas que andam sozinhas', green: 0, h: [.02, .13], flora: ['cactus', 'basalt'], dune: 1, hill: 8, peak: 14 },
  gelo: { say: 'Silêncio branco', sea: -4.5, green: .4, h: [.48, .62], flora: ['pine', 'crystal'], hill: 6, peak: 42, pale: 1 },
  cristal: { say: 'As montanhas cantam baixinho', green: 0, h: [.45, .95], flora: ['crystal', 'crystal'], hill: 7, peak: 36, dark: 1 },
  cinza: { say: 'Um mundo que já foi fogo', green: 0, h: [.95, 1.1], flora: ['basalt', 'ember'], hill: 6, peak: 24, dark: 1, lava: 1 },
  fungo: { say: 'Cogumelos do tamanho de torres', sea: -3.4, green: 1, h: [.4, .9], flora: ['mushroom', 'coral'], hill: 8, peak: 12, terr: .8, giant: 1 },
};
const GEN = 'uniform vec3 gA,gB,gC,gR,gS,gD;uniform vec4 gP;vec3 grassCol(vec3 p){float a=fbm(p*.045),b=fbm(p*.35+9.);vec3 c=mix(gA,gB,smoothstep(.34,.62,a));return mix(c,gC,smoothstep(.52,.74,b)*.55);}';
const GROUND = `vec3 rock=mix(gR,gS,smoothstep(.3,.7,n2+.22*sin(h*1.9+n1*6.)*(1.-smoothstep(60.,220.,distance(vW,cameraPosition)))))*(.78+.4*n3);float rp=.5+.5*sin(p.x*1.4+p.y+p.z*1.2+n1*20.);
  alb=mix(gD*(.86+.12*rp+.12*n3),grassCol(p)*(.8+.34*n3),gP.x);alb=mix(alb,rock,smoothstep(.13,.25,slope+(n2-.5)*.15));alb=mix(alb,gD*(.88+.2*n3),smoothstep(1.3,.5,h-uSea+n2*1.2));alb=mix(alb,vec3(.80,.85,.88),gP.y*smoothstep(15.,20.,h+n2*5.)*(1.-smoothstep(.2,.36,slope)));
  if(gP.z>0.){float cr=1.-abs(vnoise(p*.16+n1*1.6)*2.-1.);float lav=smoothstep(.90,.965,cr+(n2-.5)*.06)*(1.-smoothstep(.06,.16,slope))*smoothstep(3.,-1.,h);emi=gC*mix(1.5,5.,vnoise(p*.5+vec3(uTime*.25)))*lav*mix(.35,1.,life);}`;

export const SYSTEMS = (() => {
  const r = rng(2024), L = [{ id: 0, name: 'Sol de Vigília', x: 0, y: 0, col: '#ffb060', worlds: 6 }], seen = new Set(['Vigília']), arms = 3;
  for (let i = 1; i < COUNT; i++) { let n; do n = title(r); while (seen.has(n)); seen.add(n); const t = i / COUNT, a = (i % arms) / arms * 6.283 + t * 5.2 + (r() - .5) * .5, d = .10 + t * .86; L.push({ id: i, name: n, x: Math.cos(a) * d, y: Math.sin(a) * d * .82, col: ['#ffd9a0', '#bfe6ff', '#ff9a6b', '#fff3da', '#9fd8e8', '#ffc4b0'][r() * 6 | 0], worlds: 3 + (r() * 3 | 0), seed: 1000 + i * 137 }); }
  return L;
})();
export const WORLDS = SYSTEMS.reduce((s, x) => s + x.worlds, 0);

export function makeSystem(sys) {
  const r = rng(sys.seed), kinds = Object.keys(KIND).sort(() => r() - .5), out = [], starAt = r() * sys.worlds | 0;
  for (let i = 0; i < sys.worlds; i++) {
    const k = KIND[kinds[i % kinds.length]], nz = makeNoise(sys.seed + i * 17), a = i / sys.worlds * 6.283 + r() * .7, D = 1000 + i * 420 + r() * 200, R = 110 + r() * 75 | 0, hu = k.h[0] + r() * (k.h[1] - k.h[0]), sky = (hu + .32 + r() * .36) % 1, warm = r() < .5;
    const c = (h, s, l) => { const q = hsl(h, s, l); return { value: q }; }, sc = 1.7 + r() * 1.4, tw = 4 + r() * 12, off = r() * 50, sea = k.sea ?? null, cra = r() < .35 && !sea ? 1 : 0;
    out.push({
      id: `s${sys.id}p${i}`, name: title(r), sub: k.say, power: i === starAt ? 'coracao' : null, pos: V(Math.cos(a) * D, (r() - .5) * 700, Math.sin(a) * D), R, atmo: R * .27, g: 14 + r() * 12,
      sky: hex(hsl(sky, .42 + r() * .2, k.dark ? .34 : .54)), dusk: hex(hsl(warm ? .04 + r() * .05 : .9 + r() * .1, .95, .62)), day: hex(hsl(sky, .16, .46)), night: hex(hsl(sky, .42, .15)),
      sea, shallow: hex(hsl(sky + .05, .5, .68)), deep: hex(hsl(sky + .02, .7, .25)), clouds: r() < .8 ? { alt: R * .19, cover: .58 + r() * .08, color: hex(hsl(sky + .5, .3, .92)) } : null, ring: r() < .25, dense: .06 + r() * .03,
      fpars: GEN, ground: GROUND, uni: { gA: c(hu, k.pale ? .12 : .55, k.pale ? .62 : .17), gB: c(hu + .05, k.pale ? .10 : .48, k.pale ? .76 : .32), gC: k.lava ? { value: new T.Color(1, .28, .05) } : c(hu + (r() < .5 ? .12 : -.1), .5, k.pale ? .6 : .45), gR: c(hu + .5, .10, k.dark ? .07 : .24), gS: c(hu + .45, .13, k.dark ? .24 : .52), gD: k.dark ? c(hu, .22, .17) : k.pale ? c(hu, .16, .62) : c(.10 + (r() - .5) * .08, .5, .47), gP: { value: new T.Vector4(k.green >= 1 ? 1 : 0, k.peak > 24 && !k.dark ? 1 : 0, k.lava || 0, 0) } },
      flowers: k.green ? r() * .35 : 0, flower: hex(hsl(hu + .4 + r() * .2, .6, .82)), blade: k.pale ? .42 : .5 + r() * .3,
      height: d => {
        const x = d.x, y = d.y, z = d.z; let h = nz.fbm(x * 3.1 + off, y * 3.1, z * 3.1, 5) * k.hill; const m = smooth(.0, .3, nz.fbm(x * sc, y * sc + off, z * sc, 3));
        if (k.isle) { const q = nz.fbm(x * 2.3, y * 2.3, z * 2.3, 4); h = -6 + smooth(0, .24, q) * 12 + h + smooth(.2, .4, q) * nz.ridge(x * 5, y * 5, z * 5, 4) * k.peak; } else h += m * nz.ridge(x * (sc + 1.2), y * (sc + 1.2), z * (sc + 1.2), 5) * k.peak;
        if (k.dune) h += (1 - Math.abs(Math.sin((x * tw + y * 7 + z * 9) * 1.4 + nz.fbm(x * 2, y * 2, z * 2, 3) * 12))) * 5; if (k.terr) { const t = 1 / k.terr; h = (Math.floor(h * t * .5) + smooth(.55, 1, h * t * .5 - Math.floor(h * t * .5))) / t / .5; }
        if (cra) for (let q = 0; q < 5; q++) { const a = q * 2.4 + off, cy = -.8 + q * .4, s = Math.sqrt(1 - cy * cy), w = Math.acos(Math.min(1, x * Math.cos(a) * s + y * cy + z * Math.sin(a) * s)) * R / (12 + q * 4); if (w < 1.5) h += w < 1 ? (w * w - 1) * 7 + 3 : 3 * (1.5 - w) * 2; } return h + .8;
      },
      grassAt: k.green ? (d, h, s) => (sea != null && h < sea + 1.5) || s > .15 || h > 18 ? 0 : k.green >= 1 ? 1 : nz.n(d.x * 14, d.y * 14, d.z * 14) > .1 ? .5 : 0 : null,
      props: p => {
        const lo = sea != null ? sea + 1.2 : -99, args = { oak: ['#4a2f22', hex(hsl(hu, .5, .22)), hex(hsl(hu + .06, .5, .46))], blossom: ['#3d2a2b', hex(hsl(hu + .5, .5, .55)), hex(hsl(hu + .45, .8, .88))], pine: ['#3b2a22', hex(hsl(hu, .4, .16)), hex(hsl(hu + .04, k.pale ? .2 : .4, k.pale ? .92 : .42))], crystal: [hex(hsl(hu, .6, .36)), hex(hsl(hu + .08, .8, .88))], coral: [hex(hsl(hu + .5, .6, .45)), hex(hsl(hu + .45, .9, .82))] };
        k.flora.forEach((f, j) => p.put(f, args[f] || [], j ? 200 : 380, j + 1, { min: f === 'coral' && sea != null ? sea - 3 : lo, max: 20, slope: f === 'basalt' || f === 'crystal' ? .3 : .16, scale: k.giant && f === 'mushroom' ? [1, 5.5] : [.7, f === 'crystal' ? 4 : 2], pow: 2.6, mask: 3 + j, thr: -.02, col: [.45, 3.4] }));
        p.put('rock', [hex(hsl(hu + .5, .1, k.dark ? .1 : .3)), hex(hsl(hu + .45, .14, k.dark ? .34 : .66)), i + 1], 260, 5, { scale: [.4, 3], pow: 3, slope: .5, sink: .2, tilt: true });
      },
    });
  }
  return out;
}
