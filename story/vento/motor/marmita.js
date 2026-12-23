// marmita.js: what the episodes of MARMITA PRO REI DEMONIO share: the usual framings of its places, the phone, the riding shot
export * from './comedia.js'; import { D, V3, g, usa, cena, olha, fundoFoco, clarao, desenho, saiE, lerp, coisa, bici } from './comedia.js';
export const SER = 'MARMITA PRO REI DEMÔNIO', S = Math.sin;
export const ru = (a = 'dia', b = a, k = 0) => { const q = usa('rua', a, b, k, 420); q.castelo.visible = false; return q; };
export const po = (a = 'dia', b = a, k = 0) => usa('ponte', a, b, k, 520), fl = (a = 'dia', b = a, k = 0, d = 150) => usa('floresta', a, b, k, d), ge = (a = 'gelo', b = a, k = 0, d = 420) => usa('reinoGelo', a, b, k, d), pt = (a = 'fenda', b = a, k = 0) => usa('portao', a, b, k, 380), sa = (a = 'sala', b = a, k = 0, festa) => { const q = usa('trono', a, b, k, 300); q.festa.visible = !!festa; return q; };
export const SZ = (z, r = 26, y = 4, x = 0) => ({ c: [x, y, z], r });
// blurred backdrops for close-ups
export const fundos = { rua: cl => { const q = ru(cl); olha([1, 2.4, -4], [-1.5, 3.4, -30], 56); fundoFoco(2.4); cena(q, SZ(-14)); }, ponte: cl => { const q = po(cl); olha([-1.5, 2.6, -2], [1.4, 4.2, -30], 56); fundoFoco(2.2); cena(q, SZ(-14, 30)); }, floresta: cl => { const q = fl(cl); olha([.6, 2.4, 2], [-1, 3.8, -24], 58); fundoFoco(2.2); cena(q, SZ(-12, 30)); }, gelo: cl => { const q = ge(cl || 'gelo'); olha([-3, 3, 4], [5, 7, -40], 52); fundoFoco(2.2); cena(q, SZ(-20, 50)); }, portao: cl => { const q = pt(cl || 'fenda'); olha([-1, 2.6, 8], [1, 6, -16], 58); fundoFoco(2.4); cena(q, SZ(-10, 34, 6)); }, trono: (cl, fe) => { const q = sa(cl || 'sala', cl || 'sala', 0, fe); olha([-1.4, 2.6, 4], [1.6, 6, -26], 58); fundoFoco(2.4); cena(q, SZ(-12, 26)); } };
export const atras = (n, cl, esc = 0, x) => { fundos[n](cl || 'dia', x); if (esc) clarao(esc, '#1a1030'); };
export const cel = (t, u, o, y = 790, s = 1.06) => { const k = saiE(u / .28); desenho(540, lerp(2300, y, k), s, c => D.celular(c, { t, ...o }), .03 * S(t * 2) - .02); };
// Zeca riding past, seen from the side, the place sliding behind
export const passeio = (q, t, u, z0, v, o = {}, c = {}) => { const z = z0 + v * u; bici(q, V3(1.1, c.py || 0, z), { pip: 1, f: u * v * 2.6, ...o }, { vira: c.vira }); olha([-3.1 + (c.dx || 0), c.y || 1.5, z + (c.dz || 0)], [4, c.ay || 1.5, z + .1], c.f || 58, c.rol || 0); cena(q, SZ(z)); };
export const lamina = (g, o = {}) => { g.save(); g.rotate(-.5); D.espada(g, 230); g.restore(); };
