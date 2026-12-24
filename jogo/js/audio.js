// Som do jogo: lê as partituras (partituras.js), toca com os instrumentos sintetizados (timbres.js) e cuida de efeitos, vozes, passos e som do lugar.
import { INST, PERC, EFEITOS, SR, eco, chiado, murmurio, silaba } from './timbres.js';
import { MUSICAS, TRACOS, RITMOS, TOQUES, CENAS_M, LUTAS } from './partituras.js';
import { PESSOAS } from './pessoas.js';

// ---------- da partitura para uma lista de eventos ----------
const LETRA = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, SOBE = { '#': 1, b: -1 };
const ACORDE = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], '^': [0, 4, 7, 11], 'ø': [0, 3, 6, 10], sus: [0, 5, 7], m9: [0, 3, 7, 14], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9] };
/** "e52 r f#5.5" → [{ q: início, n: nota, d: duração }], em colcheias */
export function notas(s) { const L = []; let q = 0; for (const [, l, a, o, d] of s.matchAll(/(?:([a-g])([#b]?)(\d)|r)(\d*(?:\.\d+)?)/g)) { const t = d ? +d : 1; if (l) L.push({ q, n: 12 * (+o + 1) + LETRA[l] + (SOBE[a] || 0), d: t }); q += t; } L.fim = q; return L; }
/** "Am F,G C/E" → um item por acorde, com início, duração, baixo e tons */
export function acordes(s, B) { const L = []; s.split(' ').forEach((bar, i) => { const P = bar.split(','); P.forEach((x, j) => { const [, r, a, q, , b, ab] = x.match(/^([A-G])([#b]?)([^/]*)(\/([A-G])([#b]?))?$/), n = (LETRA[r.toLowerCase()] + (SOBE[a] || 0) + 12) % 12, T = ACORDE[q]; if (!T) throw Error('acorde ' + x); L.push({ q: i * B + j * B / P.length, d: B / P.length, raiz: n, baixo: b ? (LETRA[b.toLowerCase()] + (SOBE[ab] || 0) + 12) % 12 : n, T, tons: T.map(t => (n + t) % 12) }); }); }); L.fim = s.split(' ').length * B; return L; }
const perto = (pc, c) => c + ((pc - c) % 12 + 18) % 12 - 6, de = (pc, b) => b + ((pc - b) % 12 + 12) % 12;
const parteDe = (S, k) => { let p = S[k]; while (typeof p === 'string') { const [m, q] = p.split('.'); p = MUSICAS[m].S[q]; } return p; };
/** contracanto quando a partitura não traz um: anda pelos tons do acorde, de passo em passo, e se mexe quando a melodia para */
function contracanto(ac, mel) {
  const L = []; let p = 66; for (const c of ac) for (let q = c.q; q < c.q + c.d; q += Math.min(4, c.d)) { const d = Math.min(4, c.q + c.d - q), m = mel.find(n => n.q <= q && n.q + n.d > q), T = c.tons.map(t => perto(t, p)).filter(n => n > 57 && n < 76 && (!m || (n - m.n) % 12)).sort((a, b) => Math.abs(a - p) - (a === p ? -1.5 : 0) - Math.abs(b - p) + (b === p ? -1.5 : 0)); let n = T[0] ?? perto(c.raiz, 66); if (n > 73) n -= 12; if ((!m || m.d >= 4 || m.q + m.d < q + 2) && T[1] && d >= 4) L.push({ q, n, d: d / 2 }, { q: q + d / 2, n: T[1], d: d / 2 }), p = T[1]; else L.push({ q, n, d }), p = n; } return L;
}
const VOL = { m: .56, t: .3, k: .33, c: .22, r: .23, a: .27, b: .33, p: .43 };
const FEITAS = {};
/** monta a música inteira uma vez: eventos em ordem, instrumentos usados e onde recomeça */
export function compila(nome) {
  if (FEITAS[nome]) return FEITAS[nome]; const M = MUSICAS[nome], B = M.c || 8, ev = [], partes = [], canais = {}; let base = 0, s = nome.length * 77 + 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [vez, linha] of M.forma.entries()) {
    const [k, ...tocam] = linha.split(' '), [pt, sobe = 0] = k.split('^'), P = parteDe(M.S, pt), ac = acordes(P[0], B), mel = notas(P[1]), fim = ac.fim, U = +sobe; partes.push(base);
    if (mel.fim !== fim) console.error(`partitura ${nome} ${pt}: melodia ${mel.fim}, acordes ${fim}`);
    const em = q => ac[ac.findIndex((c, i) => c.q <= q + .001 && !(ac[i + 1]?.q <= q + .001))], escala = [...new Set(mel.map(n => n.n % 12))], cheio = Math.min(1.8, (6.5 / tocam.length) ** .7) * (M.v || 1); /* pouca gente toca mais forte */
    const poe = (ch, i, n, q, d, v) => ev.push({ q: base + q, ch, i, n, d, v });
    for (const w of tocam) {
      const [, tipo, inst, oit, orn, , des, , vol] = w.match(/^(\w):(\w+?)([+-]*)([~>]*)(\/(\w+))?(\*([\d.]+))?$/), O = [...oit].reduce((a, c) => a + (c === '+' ? 12 : -12), 0) + U, g = VOL[tipo] * (vol ? +vol : 1) * cheio;
      if (tipo === 'p') { const K = RITMOS[inst]; if (!K) throw Error('ritmo ' + inst); const N = fim / B; for (let b = 0; b < N; b++) { const V = b === N - 1 && K.vira ? { ...K, ...K.vira } : K; for (const x in V) { if (x === 'vira') continue; const C = V[x].split('|'), c = C[b % C.length], u = B / c.length; canais['p.' + x] ||= PERC[x]; for (let j = 0; j < c.length; j++) if (c[j] !== '.') poe('p.' + x, x, 0, b * B + j * u, 0, g * (c[j] === 'x' ? 1 : .5) * (.92 + R() * .16)); } } continue; }
      const I = INST[inst], ch = inst + (tipo === 'm' || tipo === 't' || tipo === 'k' ? '' : '.' + tipo); if (!I) throw Error('instrumento ' + inst); canais[ch] ||= I;
      const T = TRACOS[des]; if (des && !T) throw Error('desenho ' + des);
      if (tipo === 'm' || tipo === 't' || tipo === 'k') {
        const L = tipo === 'k' ? P[2] ? notas(P[2]) : contracanto(ac, mel) : mel, X = O + (tipo === 'k' ? I.k || 0 : I.m || 0);
        L.forEach((n, i) => {
          let a = n.n; if (tipo === 't') { const c = em(n.q), Q = c.tons.map(t => de(t, a - 9)).filter(x => a - x >= 3); if (!Q.length) return; a = Math.max(...Q); }
          const v = g * (n.q % B === 0 ? 1.06 : n.q % 2 === 0 ? 1 : .9) * (.96 + R() * .08), seg = L[i + 1], junto = seg && seg.q - n.q - n.d < .01 && seg.n !== n.n, d = n.d * (junto ? 1.03 : .92); a += X;
          if (orn.includes('~') && n.d >= 2 && i % 3 !== 2) { let u = a + 1; while (!escala.includes(((u - X) % 12 + 12) % 12)) u++; if (n.d >= 4) { poe(ch, inst, a, n.q, n.d - 2, v); poe(ch, inst, u, n.q + n.d - 2, .3, v * .8); poe(ch, inst, a, n.q + n.d - 1.7, 1.65, v * .9); return; } poe(ch, inst, u, n.q, .26, v * .8); poe(ch, inst, a, n.q + .26, d - .26, v); return; }
          poe(ch, inst, a, n.q, d, v); if (orn.includes('>')) { poe(ch, inst, a, n.q + 1.5, d, v * .34); poe(ch, inst, a, n.q + 3, d, v * .14); }
        });
      } else if (tipo === 'c') { for (const c of ac) for (const t of c.tons) poe(ch, inst, perto(t, I.grave ? 48 : inst === 'homens' ? 50 : 62) + O, c.q, c.d, g * (t === c.raiz ? 1 : .85)); }
      else for (let b = 0, D = T.split('|'); b < fim / B; b++) {
        const z = D[b % D.length], u = B / z.length; for (let j = 0; j < z.length; j++) {
          const x = z[j]; if (x === '.' || x === '-') continue; let e = j + 1; while (z[e] === '-') e++; const q = b * B + j * u, d = (e - j) * u, c = em(q), v = g * (.92 + R() * .16);
          if (tipo === 'b') { const pb = I.grave ? 31 : 40, prox = ac.find(y => y.q >= c.q + c.d) || ac[0], r = de(c.baixo, pb), a = de(prox.baixo, pb), n = { 0: r, 1: r + 7 > pb + 14 ? r - 5 : r + 7, 2: r + 12, 3: r + c.T[1], 4: a + (a > r ? -1 : a < r ? 1 : 7) }[x]; poe(ch, inst, n + O, q, d * .96, v * (j ? .92 : 1)); }
          else if (tipo === 'a') { const k = parseInt(x, 16), n = de(c.raiz, 52) + c.T[k % c.T.length] % 12 + 12 * (k / c.T.length | 0); poe(ch, inst, n + O, q, d, v * (j ? .84 : 1)); }
          else { const f = x === 'x' ? 1 : .55; if (I.raiz) poe(ch, inst, de(c.raiz, 40) + O, q, d * (f < 1 ? .5 : .85), v * f); else c.tons.forEach((t, i) => poe(ch, inst, perto(t, 61) + O, q + i * (I.anel ? .035 : 0), d * (d > 1 ? .95 : .62), v * f * .8)); }
        }
      }
    }
    base += fim;
  }
  ev.sort((a, b) => a.q - b.q); return FEITAS[nome] = { nome, ev, fim: base, volta: partes[M.volta || 0], partes, dt: 30 / M.bpm, canais, sala: M.sala || 1 };
}

// ---------- amostras ----------
const BANCO = new Map(); let peso = 0;
const limita = (I, n) => { const a = I.z[0] - 11, b = I.z[I.z.length - 1] + 11; while (n > b) n -= 12; while (n < a) n += 12; return n; };
const zona = (I, n) => I.z.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a);
function guarda(ac, k, faz) { let s = BANCO.get(k); if (s) { s.uso = usos; return s; } s = faz(); if (s instanceof Float32Array) s = { c: [s] }; const b = ac.createBuffer(s.c.length, s.c[0].length, SR); s.c.forEach((c, i) => b.getChannelData(i).set(c)); s = { buf: b, nota: s.nota, l0: s.l0, l1: s.l1, solto: s.solto, uso: usos, mb: s.c.length * s.c[0].length * 4 / 1e6 }; peso += s.mb; BANCO.set(k, s); return s; }
let usos = 0;
/** solta as amostras que as últimas músicas não usaram */
const poda = () => { if (peso > 22) for (const [k, s] of BANCO) if (s.uso < usos - 3 && k[0] !== '*') { BANCO.delete(k); peso -= s.mb; } };
const amostra = (ac, i, n) => { const I = INST[i], z = zona(I, n); return guarda(ac, i + z, () => I.t(z)); };

// ---------- a mesa de som ----------
/** funciona igual com o aparelho e com OfflineAudioContext (usado nos testes) */
export function monta(ac, para = ac.destination) {
  const G = (v, d) => { const g = ac.createGain(); g.gain.value = v; if (d) g.connect(d); return g; }, teto = ac.createWaveShaper(), comp = ac.createDynamicsCompressor();
  { const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < .72 ? a : .72 + .24 * Math.tanh((a - .72) / .24)); } teto.curve = c; }
  comp.threshold.value = -10; comp.knee.value = 8; comp.ratio.value = 8; comp.attack.value = .003; comp.release.value = .18; comp.connect(teto); teto.connect(para);
  const geral = G(1, comp), musica = G(1, geral), efeitos = G(1, geral), lugar = G(1.8, geral), volta = G(.9, geral), sala = ac.createConvolver(); { const E = eco(ac.sampleRate), b = ac.createBuffer(2, E[0].length, ac.sampleRate); E.forEach((c, i) => b.getChannelData(i).set(c)); sala.normalize = true; sala.buffer = b; } sala.connect(volta);
  const eM = G(1, sala), eF = G(.3, sala), V = { geral, musica, efeitos, lugar, volta, vivas: [], T: null };
  const lado = (p, d) => { if (!p || !ac.createStereoPanner) return d; const n = ac.createStereoPanner(); n.pan.value = p; n.connect(d); return n; };
  /** uma nota ou batida; devolve quando termina */
  const nota = (i, n, t, d, v, out) => {
    const I = INST[i]; n = limita(I, n + (I.oit || 0)); const s = amostra(ac, i, n), o = ac.createBufferSource(), a = ac.createGain(), g = a.gain; o.buffer = s.buf; o.playbackRate.value = 2 ** ((n - s.nota) / 12); v *= I.v; o.connect(a); a.connect(out); let fim;
    if (s.l1) { o.loop = true; o.loopStart = s.l0; o.loopEnd = s.l1; const at = Math.min(I.at, d * .6), so = Math.min(I.so, .12 + d); g.setValueAtTime(0, t); g.linearRampToValueAtTime(v * (1 - (I.incha || 0)), t + at); if (I.incha && d > at * 2) g.linearRampToValueAtTime(v, t + Math.min(d, at * 5)); if (I.cai) g.setTargetAtTime(v * .3, t + at, I.cai); g.setTargetAtTime(0, t + d, so / 2.4); fim = t + d + so * 2.2; o.start(t, s.solto ? n * 7.31 % (s.l1 * .9) : 0); o.stop(fim); }
    else { o.start(t); g.setValueAtTime(v, t); const L = s.buf.duration / o.playbackRate.value; fim = t + L; if (I.anel !== 1) { const e = t + d + (I.anel || 0); if (e < fim) { g.setTargetAtTime(0, e, I.so / 2.4); fim = Math.min(fim, e + I.so * 2.2); } o.stop(fim); } }
    V.vivas.push(fim); return fim;
  };
  const bate = (k, faz, t, v, out, ritmo = 1) => { const s = guarda(ac, k, faz), o = ac.createBufferSource(); o.buffer = s.buf; o.playbackRate.value = ritmo; const a = G(v, out); o.connect(a); o.start(t); V.vivas.push(t + s.buf.duration / ritmo); };
  Object.assign(V, { nota, bate, lado, G });
  // ----- música -----
  const lista = [], saindo = []; let espera = null;
  /** amostras que esta música usa, na ordem em que vão soar a partir de um ponto (ou só as dos primeiros segundos) */
  const chave = e => { if (!e.n) return 'p.' + e.i; const I = INST[e.i]; return e.i + '.' + zona(I, limita(I, e.n + (I.oit || 0))); };
  const precisa = (M, de = 0, seg) => { const L = M.ev.filter(e => e.q >= de && (!seg || e.q < de + seg / M.dt)); if (!seg && de) L.push(...M.ev); return [...new Set(L.map(chave))]; };
  const faz = k => { const [i, z] = k.split('.'); if (i === 'p') guarda(ac, '*p' + z, PERC[z].f); else amostra(ac, i, +z); }, pronto = k => { const [i, z] = k.split('.'), s = BANCO.get(i === 'p' ? '*p' + z : i + z); if (s) s.uso = usos; return s; };
  V.prepara = (n, toque) => { for (const k of toque ? TOQUES[n].L.flatMap(([i, s]) => notas(s).map(q => chave({ i, n: q.n }))) : precisa(compila(n))) if (!lista.includes(k)) lista.push(k); };
  /** troca de música: a antiga some, a nova entra quando os instrumentos estiverem prontos */
  V.toca = (n, { de = 0, t, some = .5 } = {}) => {
    if (V.T) { const v = V.T; v.bus.gain.setTargetAtTime(0, ac.currentTime, some / 3); saindo.push([ac.currentTime + some * 2 + .1, v]); V.T = null; } espera = null; if (!n) return; usos++; poda();
    const M = compila(n); const F = precisa(M, de).filter(k => !pronto(k)); lista.splice(0, lista.length, ...F, ...lista.filter(k => !F.includes(k))); espera = { M, de, t, ini: precisa(M, de, 3) };
  };
  const abre = ({ M, de, t }) => { const T = V.T = { M, bus: G(1, musica), env: null, canais: {}, i: M.ev.findIndex(e => e.q >= de), t0: (t ?? ac.currentTime + .06) - de * M.dt }; T.env = G(M.sala, eM); for (const k in M.canais) { const I = M.canais[k], c = G(1), p = lado(k.endsWith('.k') ? -I.p : I.p, T.bus); c.connect(p); if (I.s) { const e = G(I.s, T.env); c.connect(e); } T.canais[k] = c; } };
  /** em que ponto a música está, no começo da parte atual */
  V.ponto = () => { const T = V.T; if (!T) return 0; const q = (ac.currentTime - T.t0) / T.M.dt; return Math.max(0, ...T.M.partes.filter(p => p <= q)); };
  V.passo = (ate, agora = ac.currentTime) => {
    if (lista.length) { const t = performance.now(); do faz(lista.shift()); while (lista.length && performance.now() - t < (espera ? 14 : 5)); }
    if (espera && espera.ini.every(pronto)) { const e = espera; espera = null; abre(e); }
    while (saindo.length && saindo[0][0] < agora) { const [, v] = saindo.shift(); v.bus.disconnect(); v.env.disconnect(); }
    if (V.vivas.length > 60) V.vivas = V.vivas.filter(t => t > agora); const T = V.T; if (!T) return; const { M } = T;
    for (;;) { const e = M.ev[T.i]; if (!e) { T.t0 += (M.fim - M.volta) * M.dt; T.i = M.ev.findIndex(x => x.q >= M.volta); if (T.i < 0) break; continue; } let t = T.t0 + e.q * M.dt; if (t < agora - .02) { T.t0 += agora + .04 - t; t = agora + .04; } if (t > ate) break; T.i++; if (V.vivas.length > 64) { V.vivas = V.vivas.filter(x => x > t); if (V.vivas.length > 64 && /\.[ac]$/.test(e.ch)) continue; } if (e.n) nota(e.i, e.n, t, e.d * M.dt, e.v, T.canais[e.ch]); else bate('*p' + e.i, PERC[e.i].f, t, e.v * PERC[e.i].v, T.canais[e.ch], .985 + (T.i % 5) * .008); }
  };
  V.pronta = () => !espera && !lista.length; V.zera = () => { while (lista.length) faz(lista.shift()); };
  /** a música abaixa por um instante */
  V.abafa = (seg, k = .32, t = ac.currentTime) => { for (const g of [musica.gain, eM.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(k, t, .05); g.setTargetAtTime(1, t + seg, .4); } };
  // ----- efeitos -----
  const eC = {}; /* poucos canais fixos, para não juntar nós */ const canalF = (p, s) => { p = Math.round(p * 2) / 2; s = [.3, .6, 1, 1.6, 2.4].reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a); return eC[p + '_' + s] ||= (() => { const c = G(1); c.connect(lado(p, efeitos)); c.connect(G(s, eF)); return c; })(); };
  V.toque = (n, t = ac.currentTime + .01, v = 1) => { const { bpm, L } = TOQUES[n], dt = 30 / bpm; let fim = 0; for (const [i, s, g = 1] of L) for (const q of notas(s)) { nota(i, q.n, t + q.q * dt, q.d * dt, g * v * .46, canalF(INST[i].p, INST[i].s * 2)); fim = Math.max(fim, q.q * dt + Math.min(1, q.d * dt)); } return fim; };
  const MOLHO = { boom: 1.2, critico: .6, aparo: 1, uivo: 2, sino: 2, quebra: .8, heal: 1.2, luz: 1.6, gelo: 1.2, sombra: 1.4, raio: .9, agua: .8, art: 1, fire: .6, esquiva: .7, enter: 1, gota: 2.6, tinido: 2, gaivota: 1.4, passaro1: 1.6, passaro2: 1.6, passaro3: 1.6, bolha: 1.4, palmas: 1.4, tosse: 2, range: 1.6, grilo: .8, hit: .25, block: .35, zap: .4, carga: .5, passo_pedra: .8, passo_vidro: 1.2, passo_agua: .8, passo_tapete: .5, passo_madeira: .4 };
  V.efeito = (n, { v = 1, r = 1, p = 0, t = ac.currentTime + .002 } = {}) => { const E = EFEITOS[n]; bate('*' + n, E[0], t, E[1] * v, canalF(p, MOLHO[n] || .3), r); };
  // ----- som do lugar: vento, mar, fogo e gente ao fundo, mais sons soltos -----
  let L = null;
  V.ambiente = (A, forca = 1) => {
    const t = ac.currentTime; if (L) { for (const c of L.fios) { c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, .3); c.o.stop(t + 2); } L = null; } if (!A) return; L = { A, fios: [], soltos: (A.soltos || []).map(([n, s, v = 1]) => ({ n, s, v, em: t + .6 + Math.random() * s })), prox: t, forca };
    for (const [n, k] of Object.entries(A)) { if (n === 'soltos') continue; const gente = n === 'gente', o = ac.createBufferSource(), q = ac.createBiquadFilter(), g = G(0, lugar); o.buffer = guarda(ac, gente ? '*gente' : '*chiado', () => gente ? murmurio() : { c: chiado() }).buf; o.loop = true; q.type = n === 'vento' ? 'bandpass' : 'lowpass'; q.frequency.value = { vento: 420, mar: 500, fogo: 260, gente: 760 }[n]; q.Q.value = n === 'vento' ? 1.1 : .5; o.connect(q); q.connect(g); o.start(t, Math.random() * 2); L.fios.push({ n, k: k * forca, o, q, g, em: t }); }
  };
  V.sopra = (ate, agora = ac.currentTime) => {
    if (!L) return; for (const c of L.fios) while (c.em < ate) { const t = Math.max(c.em, agora), r = Math.random; if (c.n === 'mar') { const d = 5 + r() * 3; c.g.gain.setTargetAtTime(c.k * (.075 + r() * .035), t, .8); c.q.frequency.setTargetAtTime(900 + r() * 500, t, .9); c.g.gain.setTargetAtTime(c.k * .02, t + 2, 1.3); c.q.frequency.setTargetAtTime(330, t + 2, 1.2); c.em = t + d; } else if (c.n === 'vento') { c.g.gain.setTargetAtTime(c.k * (.05 + r() * r() * .14), t, 1); c.q.frequency.setTargetAtTime(260 + r() * 620, t, 1.3); c.em = t + 1.2 + r() * 1.6; } else { c.g.gain.setTargetAtTime(c.k * (c.n === 'fogo' ? .1 + r() * .05 : .05 + r() * .035), t, .7); c.em = t + 1 + r(); } }
    for (const s of L.soltos) if (s.em < ate) { V.efeito(s.n, { v: s.v * L.forca * (.8 + Math.random() * .6), r: .86 + Math.random() * .3, p: Math.random() * 1.6 - .8, t: Math.max(s.em, agora) }); s.em += s.s * (.4 + Math.random() * 1.2); }
  };
  return V;
}

// ---------- o que o jogo usa ----------
let ac, V, cur, deCena, timer, some = 0, ate = 0, ultimo = {}, onde = {}, fimToque = 0;
const guardado = () => { try { return localStorage.getItem('mare-som') === '0'; } catch { return false; } };
export let muted = typeof localStorage !== 'undefined' && guardado();
const LUTA = new Set(['luta', 'luta2', 'chefe', ...Object.keys(LUTAS)]), CENA = Object.fromEntries(Object.entries(CENAS_M).flatMap(([m, L]) => L.split(' ').map(c => [c, m]))), DE = Object.fromEntries(Object.entries(LUTAS).flatMap(([m, L]) => L.split(' ').map(c => [c, m])));
/** chamado num toque do jogador: é o que libera o som no iPhone */
export function start() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch { return; } V = monta(ac); V.geral.gain.value = muted ? 0 : 1; const o = ac.createBufferSource(); o.buffer = ac.createBuffer(1, 1, 22050); o.connect(ac.destination); o.start(0); timer = setInterval(tick, 50); if (cur === undefined) cur = 'titulo'; if (cur) V.toca(cur); if (lugar0) ambienta(); depois(() => { for (const n of ['item', 'pista', 'cumprida']) V.prepara(n, 1); for (const n of ['luta', 'vitoria', 'chefe']) V.prepara(n); }, 4000); }
  if (ac.state !== 'running') ac.resume()?.catch?.(() => { });
}
const depois = (f, ms) => setTimeout(() => { try { f(); } catch (e) { console.error(e); } }, ms);
if (typeof window !== 'undefined') {
  // o iPhone para o som quando o jogo sai da tela ou toca o telefone; o próximo toque traz de volta
  for (const e of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, () => { if (!ac || ac.state !== 'running') start(); else if (parado > 20) { /* diz que toca, mas o relógio travou */ parado = 0; ac.suspend().then(() => ac.resume()).catch(() => { }); } }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend?.(); else ac.resume()?.catch?.(() => { }); });
}
export function mute(v) { muted = v; try { localStorage.setItem('mare-som', v ? '0' : '1'); } catch { } if (V) V.geral.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, .03); }
let relogio = 0, parado = 0;
function tick() { if (!ac || muted || ac.state !== 'running' || document.hidden) return; const t = ac.currentTime; parado = t === relogio ? parado + 1 : 0; relogio = t; V.passo(Math.max(t + .32, ate), t); V.sopra(t + .3, t); }
/** o jogo vai travar um instante (trocar de mapa): deixa a música escrita mais para a frente */
export function folga(s = 2.5) { if (!ac || ac.state !== 'running') return; ate = ac.currentTime + s; tick(); }
const agora = () => deCena || cur;
function troca(n) { const a = V?.T?.M.nome; if (!V || n === onde.toca) return; if (a && !LUTA.has(a)) onde[a] = [V.ponto(), ac.currentTime]; const g = onde[n]; onde.toca = n; const luta = LUTA.has(n) || n === 'vitoria'; V.toca(n, { some: luta ? .16 : .9, de: !luta && g && ac.currentTime - g[1] < 240 && !['vitoria', 'derrota', 'tensao'].includes(n) ? g[0] : 0 }); ate = 0; V.lugar.gain.setTargetAtTime(luta ? .5 : 1.8, ac.currentTime, .4); }
/** música do lugar ou da luta; null é a tela de título */
export function play(n) { cur = n === null ? 'titulo' : n; clearTimeout(some); if (LUTA.has(cur) || cur === 'vitoria' || cur === 'titulo') deCena = null; troca(agora()); }
/** música de uma cena (pelo nome dela); sem nome, a cena acabou e volta a de antes */
export function cena(k) { const m = CENA[k] || (MUSICAS[k] ? k : null); clearTimeout(some); if (m) { deCena = m; troca(m); } else if (deCena) some = setTimeout(() => { deCena = null; troca(cur); }, k ? 0 : 700); }
/** que música combina com esta luta */
export const daLuta = e => DE[e.who] || DE[e.foes?.find(f => DE[f])] || (e.boss || e.fixo ? 'chefe' : e.nv > 30 ? 'luta2' : 'luta');
/** a música de um lugar, que às vezes muda com a história */
export const doLugar = (d, F = {}) => d.cidade && d.raiz === 'vila' && d.music === 'vila' && F.c8fim && !F.c9fim ? 'quarto' : d.biome === 'hel' ? 'hel' : d.music;
const SIN = { win: 'cumprida', chest: 'item', capitulo: 'capitulo' }, LEVE = new Set(['escolha']);
const NIVEL = { hit: .05, critico: .05, dano: .05, block: .05, boom: .09, zap: .06, swing: .04 };
/** efeito ou toque curto, pelo nome */
export function sfx(n, o) {
  if (!ac || muted || ac.state !== 'running') return; try {
    const t = ac.currentTime; if (n === 'venceu') return play('vitoria'); if (n === 'lose') return play('derrota'); n = SIN[n] || n; if (t - (ultimo[n] ?? -9) < (NIVEL[n] || .03)) return; ultimo[n] = t;
    if (TOQUES[n]) { /* um toque de cada vez: o seguinte espera o anterior */ const ini = LEVE.has(n) ? t : Math.max(t, Math.min(t + 2.4, fimToque)), d = V.toque(n, ini + .01); if (!LEVE.has(n)) { fimToque = ini + d; V.abafa(fimToque - t); } return; }
    if (n === 'fase') { V.efeito('boom'); V.efeito('enter'); if (cur === 'mascara') play('mascara2'); return; }
    if (!EFEITOS[n]) n = n.startsWith('art_') ? 'art' : n.startsWith('passo_') ? 'passo_pedra' : 'ok'; V.efeito(n, { r: .94 + Math.random() * .12, ...o });
  } catch (e) { console.error(e); }
}
export const arte = el => { sfx({ agua: 'agua', fogo: 'fire', gelo: 'gelo', raio: 'raio', luz: 'luz', sombra: 'sombra' }[el] || 'art'); };
// ----- falas: cada um com a sua voz -----
const VOZ = { teo: 168, iara: 268, sigrun: 226, anubis: 98, bere: 192, zito: 142, nino: 310, tonho: 118, thor: 86, loki: 156, isis: 238, bastet: 280, hrym: 68, apofis: 60, sineiro: 72, mascara: 128, gata: 340, mimir: 80, fenrir: 64, garm: 70, ammit: 88, escriba: 132, ninguem: 116, mar: 104, prova_teo: 92, prova_sig: 210, prova_anu: 76, prova_iar: 250, fenrirzinho: 350, ra: 96, ramenino: 300, cora: 236, marina: 244, caetano: 132, hel: 176, chef: 124 }, BICHO = new Set(['hrym', 'apofis', 'fenrir', 'garm', 'mar', 'mascara', 'ammit', 'sineiro', 'ninguem']);
const vozDe = w => VOZ[w] || (PESSOAS[w] ? (VOZ[w] = (VOZ[PESSOAS[w].base] || 170) * (.9 + ((PESSOAS[w].h | 0) % 90) / 400) / (+PESSOAS[w].k || 1) ** .5) : 170), VOGAL = { a: 'a', á: 'a', â: 'a', ã: 'a', à: 'a', e: 'e', é: 'e', ê: 'e', i: 'i', í: 'i', o: 'o', ó: 'o', ô: 'o', õ: 'o', u: 'u', ú: 'u' };
export function fala(quem, texto = '', i = 0, humor) {
  if (!ac || muted || ac.state !== 'running') return; const t = ac.currentTime; if (t - (ultimo.fala || 0) < .078) return; let k = null; for (let j = i; j < i + 4 && !k; j++) k = VOGAL[texto[j]?.toLowerCase()]; if (!k) return; ultimo.fala = t; if (quem === 'aviso' || !quem) return V.bate('*tic', PERC.relogio.f, t, .05, V.efeitos);
  const f = vozDe(quem) * ({ feliz: 1.07, susto: 1.14, triste: .92, bravo: .96 }[humor] || 1) * (1 + Math.sin(i * .37) * .06 + (texto.slice(i, i + 12).includes('?') ? .09 : 0)), z = [75, 110, 160, 230, 320].reduce((a, b) => Math.abs(Math.log(b / f)) < Math.abs(Math.log(a / f)) ? b : a), v = humor === 'bravo' ? .14 : humor === 'triste' ? .095 : .115; V.bate(`*v${k}${z}`, () => silaba(k, z), t, v, V.efeitos, f / z); if (BICHO.has(quem)) V.bate(`*v${k}75`, () => silaba(k, 75), t + .012, v * .8, V.efeitos, f / 75 * .505);
}
// ----- passos -----
let pe = 0;
const piso = (F, x, z) => { const d = F.def, b = d.biome; if (d.world) { const h = F.height(x, z), c = F.climate(x, z); return d.vidro ? 'vidro' : F._road < 1.5 ? 'terra' : h < .75 ? 'areia' : c > .4 ? 'neve' : c < -.4 ? 'areia' : 'grama'; } const t = F.at(Math.floor(x), Math.floor(z)); if (!t) return 'grama'; if (t.wood || b === 'casco') return 'madeira'; if (b === 'palco') return 'tapete'; if (b === 'vidro') return 'vidro'; if (b === 'mar') return 'agua'; if (t.mat === 's') return 'pedra'; const g = d.ground || {}; if (t.k === 'path') return g.way === 'cobble' ? 'pedra' : 'terra'; return g.field === 'snow' ? 'neve' : g.field === 'dune' ? 'areia' : 'grama'; };
/** chamado a cada quadro: soa quando o pé do desenho encosta no chão */
export function anda(h, F) { if (!ac || !h.moving) { pe = -1; return; } const k = (h.rel * 11 + 2) / 4 | 0; if (k === pe) return; if (pe >= 0 || k % 2) sfx('passo_' + piso(F, h.x, h.z), { v: k % 2 ? 1 : .8, r: .9 + Math.random() * .2, p: k % 2 ? .1 : -.1 }); pe = k; }
// ----- som do lugar -----
let lugar0 = null;
/** o que se ouve em cada lugar: camadas contínuas (0 a 1) e sons soltos [nome, intervalo em segundos, volume] */
export function ouve(d) {
  const b = d.biome, a = d.air, v = d.vida || {}, S = [], A = { soltos: S }; if (d.world) { A.vento = d.name === 'Midgard' ? .9 : .65; if (d.vidro) S.push(['tinido', 4], ['gaivota', 16, .7]); else if (d.name === 'Kemet') S.push(['passaro2', 17, .6]); else S.push(['passaro1', 7], ['passaro3', 11], ['passaro2', 13]); if (d.name === 'Midgard') S.push(['uivo', 60, .07]); return A; }
  if (d.sea || d.raiz === 'vila') A.mar = .9; if (a === 'neve') A.vento = 1; if (a === 'areia') A.vento = .6; if (v.gaiv) S.push(['gaivota', 13]); if (v.bichos && a !== 'neve' && b !== 'vidro') S.push(['passaro1', 9], ['passaro2', 12], ['passaro3', 14]); if (v.vaga) S.push(['grilo', 3]);
  if (d.estilo === 'gruta') { A.vento = .3; S.push(['gota', 2.6]); } else if (b === 'mina') { A.fogo = 1; S.push(['estalo', .9], ['gota', 9, .6], ['range', 17, .5]); }
  if (b === 'casco') { A.mar = .7; S.push(['range', 5], ['gota', 3.4], ['bolha', 8]); } if (b === 'mar') { A.mar = .4; S.push(['bolha', 4], ['gota', 5]); } if (b === 'raiz') { A.vento = .25; S.push(['gota', 4], ['grilo', 5], ['passaro2', 16, .5]); } if (b === 'hel') { A.vento = .8; S.push(['sino', 34, .05], ['gota', 11, .7]); } if (b === 'duat') { A.vento = .5; S.push(['gota', 6], ['tinido', 11, .8]); }
  if (b === 'palco') { A.gente = .8; S.push(['tosse', 13], ['range', 15, .6], ['palmas', 48, .3]); } if (b === 'vidro') { A.vento = .35; S.push(['tinido', 3]); } if (b === 'vazio') { A.vento = .4; S.push(['tinido', 7, .7]); } if (b === 'vazio' && d.music === 'mar') A.mar = .4; if (d.estilo === 'arquivo') S.push(['pagina', 10, .3]); if (d.deco?.some(q => q[0] === 'fogueira')) S.push(['estalo', 1.4, .7]); return A;
}
const ambienta = () => { V.ambiente(ouve(lugar0)); };
export function lugar(d) { if (d === lugar0) return; lugar0 = d; if (V) ambienta(); }
/** para os testes */
export const mesa = () => ({ ac, V, peso, amostras: BANCO.size, cur: agora(), timer });
