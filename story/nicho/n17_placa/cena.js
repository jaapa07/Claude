// VIDA DE PLACA: o homem da placa de piso molhado cansa de cair e sai andando pelas outras placas
import { W, H, PI, sen, cos, abs, clamp, lerp, ss, lin, sai, volta, mola, fontes, txt, rr, filme, camada, circ, elip, poli, linha, balao, chama, com, grao, mult, legenda } from '../kit2.js';
await fontes('Barlow', 'BarlowX', 'BarlowN', 'BarlowB');
const CH = 1500, PRETO = '#16181d', AM = '#ffcc12', VD = '#0b8f55', AZ = '#1767c9';
const vai = (x, y, L, a) => [x + sen(a) * L, y + cos(a) * L], g = PI / 180;
// pose: tr = tronco (0 = em pé, + = para a direita); b = braços [ombro, antebraço]; p = pernas [coxa, canela]; ângulos a partir de "para baixo"
const mist = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), tr: lerp(a.tr, b.tr, k), cb: lerp(a.cb || 0, b.cb || 0, k), b: a.b.map((l, i) => l.map((v, j) => lerp(v, b.b[i][j], k))), p: a.p.map((l, i) => l.map((v, j) => lerp(v, b.p[i][j], k))) });
function picto(c, q, cor, saia = false) { const { x, y, tr, cb = 0, b, p } = q, u = [sen(tr), -cos(tr)], om = [x + u[0] * 176, y + u[1] * 176], hd = [om[0] + sen(tr + cb) * 88, om[1] - cos(tr + cb) * 88];
  const perna = l => { const j = vai(x, y, 128, l[0]), f = vai(...j, 128, l[1]); linha(c, [[x, y], j, f], cor, 52); }, braco = l => { const j = vai(...om, 98, l[0]), f = vai(...j, 96, l[1]); linha(c, [om, j, f], cor, 40); };
  p.forEach(perna); b.forEach(braco);
  if (saia) { const n = [-u[1], u[0]], q2 = (d, l) => [x + u[0] * d + n[0] * l, y + u[1] * d + n[1] * l]; poli(c, [q2(188, -34), q2(188, 34), q2(-46, 118), q2(-46, -118)], cor, cor, 24); }
  else linha(c, [[x + u[0] * 14, y + u[1] * 14], [x + u[0] * 158, y + u[1] * 158]], cor, 88);
  circ(c, hd[0], hd[1], 54, cor); }
const CAI = { x: 0, y: 0, tr: -52 * g, cb: 16 * g, b: [[-118 * g, -150 * g], [58 * g, 108 * g]], p: [[104 * g, 84 * g], [52 * g, 12 * g]] };
const PE = { x: 0, y: 0, tr: 0, cb: 0, b: [[-9 * g, -4 * g], [9 * g, 4 * g]], p: [[-5 * g, -2 * g], [5 * g, 2 * g]] };
const CINT = { ...PE, b: [[-66 * g, 44 * g], [66 * g, -44 * g]] };
const ESC = { x: 0, y: 0, tr: 8 * g, cb: 0, b: [[-40 * g, -10 * g], [46 * g, 70 * g]], p: [[-24 * g, -30 * g], [30 * g, 6 * g]] };
const anda = (f, k = 1) => ({ x: 0, y: -abs(sen(f)) * 10, tr: 7 * g * k, cb: -4 * g, b: [[-sen(f) * 42 * g * k, -sen(f) * 42 * g * k + 26 * g], [sen(f) * 42 * g * k, sen(f) * 42 * g * k + 26 * g]], p: [[sen(f) * 38 * g * k, sen(f) * 38 * g * k - Math.max(0, cos(f)) * 52 * g], [-sen(f) * 38 * g * k, -sen(f) * 38 * g * k - Math.max(0, -cos(f)) * 52 * g]] });
const corre = f => { const a = anda(f, 1.35); a.tr = 16 * g; a.b = [[-sen(f) * 60 * g, -sen(f) * 60 * g + 88 * g], [sen(f) * 60 * g, sen(f) * 60 * g + 88 * g]]; return a; };
const brilho = (c, x, y, w, h, r) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); const q = c.createLinearGradient(x, y, x + w, y + h); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(.32, 'rgba(255,255,255,.05)'); q.addColorStop(.5, 'rgba(255,255,255,.16)'); q.addColorStop(.52, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = q; c.fillRect(x, y, w, h); c.restore(); };
const paraf = (c, x, y) => { circ(c, x, y, 13, '#c4ccd4'); circ(c, x - 2, y - 2, 11, '#eef2f5'); linha(c, [[x - 6, y + 3], [x + 5, y - 5]], '#97a2ad', 3); };
const G = grao(540, 960, 5, 16, 246);
const S1 = { x: 130, y: 330, w: 820, h: 1250 }, S2 = { x: 1230, y: 800, w: 800, h: CH - 800 }, S3 = { x: 2260, y: 640, w: 1010, h: CH - 640 };
const parede = camada(3700, H + 460, c => { const q = c.createLinearGradient(0, 0, 0, CH); q.addColorStop(0, '#cfd9e2'); q.addColorStop(1, '#eef3f6'); c.fillStyle = q; c.fillRect(0, 0, 3700, CH); c.strokeStyle = 'rgba(120,140,160,.2)'; c.lineWidth = 4; for (let y = 60; y < CH; y += 180) { c.beginPath(); c.moveTo(0, y); c.lineTo(3700, y); c.stroke(); } for (let x = 0; x < 3700; x += 180) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CH); c.stroke(); } const f = c.createLinearGradient(0, CH, 0, H); f.addColorStop(0, '#8fa0b0'); f.addColorStop(.12, '#a9b8c5'); f.addColorStop(1, '#7f90a1'); c.fillStyle = f; c.fillRect(0, CH, 3700, H + 460 - CH); c.fillStyle = '#5f7183'; c.fillRect(0, CH - 14, 3700, 18); c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 60; x < 3700; x += 520) { c.beginPath(); c.moveTo(x, CH + 40); c.lineTo(x + 190, CH + 40); c.lineTo(x - 90, H + 460); c.lineTo(x - 390, H + 460); c.fill(); } });
function painel(c, s, cor, r = 40) { c.save(); c.shadowColor = 'rgba(20,30,50,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 18; rr(c, s.x, s.y, s.w, s.h, r, cor); c.restore(); rr(c, s.x + 16, s.y + 16, s.w - 32, s.h - 32, r - 12, null, 'rgba(255,255,255,.9)', 8); }
const coracao = (c, x, y, k, cor) => com(c, x, y, c => { c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-60, -14, -34, -58, 0, -26); c.bezierCurveTo(34, -58, 60, -14, 0, 26); c.fillStyle = cor; c.fill(); }, { esc: k });
const flor = (c, x, y, r) => com(c, x, y, c => { linha(c, [[0, 0], [0, 74]], '#1c9c4c', 12); for (let i = 0; i < 6; i++) circ(c, cos(i * PI / 3) * 24, sen(i * PI / 3) * 24, 18, '#ff4d6d'); circ(c, 0, 0, 16, '#ffd23f'); }, { rot: r });
// ---------- roteiro
const T1 = 2.12, T2 = 3.42, T3 = 5.45, T4 = 7.52;
function jorge(t) { // devolve pose com x,y no mundo (y = quadril)
  const X1 = 560, Y1 = 1128;
  if (t < T1) { const p = .62, u = ((t + .38) % p) / p, k = u < .3 ? 0 : lin(.3, .46, u), a = mist(anda(u < .3 ? 1.2 + u * 9 : 3.9), CAI, k); return { ...a, x: X1 + lerp(-150 + 330 * Math.min(u, .3), 0, k) + a.x, y: Y1 + lerp(-92, 0, k) + a.y + (k >= 1 ? sen((u - .46) * 50) * 12 * (1 - lin(.46, .75, u)) : 0) }; }
  if (t < T2) { const k = ss(T1 + .42, T1 + .86, t), a = mist({ ...CAI, cb: lerp(16 * g, 46 * g, ss(T1, T1 + .2, t)) }, CINT, k); return { ...a, x: X1 - 20 * k, y: Y1 - 96 * k + (t > T1 + .9 ? sen((t - T1) * 9) * 3 : 0) }; }
  if (t < T3) { const u = (t - T2) / (T3 - T2), x = lerp(X1 - 20, 2560, u + .04 * sen(u * PI * 2) * -.5), pulo = lin(0, .16, u), y0 = Y1 - 96, y1 = CH - 292, a = anda(x / 92); const y = u < .16 ? lerp(y0, y1, pulo) - sen(pulo * PI) * 120 : y1; return { ...a, x, y: y + a.y }; }
  if (t < T4) { const k = ss(T3, T3 + .25, t), a = mist(anda(2560 / 92), PE, k), dar = ss(T3 + .75, T3 + 1.1, t), b = { ...a, tr: a.tr + 10 * g * dar, b: [a.b[0], [lerp(a.b[1][0], 74 * g, dar), lerp(a.b[1][1], 104 * g, dar)]] }; return { ...b, x: 2560, y: CH - 292 + sen(t * 7) * 4 }; }
  const k = lin(T4, T4 + .16, t), a = mist({ ...PE, x: 0, y: 0 }, CAI, k); return { ...a, x: 2560 + 40 * k, y: CH - 292 + 60 * k * k + (t > T4 + .16 ? sen((t - T4) * 34) * 14 * Math.exp(-(t - T4 - .16) * 8) : 0) }; }
filme(10, (c, t) => { const J = jorge(t), cx = t < T2 ? 0 : lerp(0, 2215, ss(T2 - .05, T3 + .12, t)), trem = t > T4 + .12 && t < T4 + .5 ? sen(t * 90) * 14 * (1 - lin(T4 + .12, T4 + .5, t)) : t < T1 && ((t + .38) % .62) / .62 > .44 && ((t + .38) % .62) / .62 < .62 ? sen(t * 90) * 7 : 0, zoom = lerp(.84, 1, ss(T2, T3 - .4, t)) + .05 * ss(T4, T4 + .5, t);
  c.save(); c.translate(W / 2, 1100); c.scale(zoom, zoom); c.translate(-W / 2, -1100 + trem); const cy = lerp(216, 250, ss(T2, T3 - .4, t)); c.translate(-cx, -cy); c.drawImage(parede, -200, 0);
  // placa amarela
  { c.save(); c.shadowColor = 'rgba(20,30,50,.4)'; c.shadowBlur = 50; c.shadowOffsetY = 26; rr(c, S1.x, S1.y, S1.w, S1.h, 70, '#e0a800'); c.restore(); rr(c, S1.x, S1.y - 6, S1.w, S1.h - 14, 70, AM); rr(c, S1.x + 290, S1.y + 34, 240, 62, 31, '#b9c6d2'); rr(c, S1.x + 290, S1.y + 34, 240, 62, 31, null, '#c99700', 7); rr(c, S1.x + 40, S1.y + 126, S1.w - 80, S1.h - 190, 40, null, PRETO, 14);
    const volto = t > T2 + .05; txt(c, volto ? 'AVISO' : 'CUIDADO', S1.x + S1.w / 2, S1.y + 262, 142, PRETO, { f: 'BarlowB', al: 'center' }); const e = volto ? volta(lin(T2 + .05, T2 + .3, t)) : 1; txt(c, volto ? 'VOLTO JÁ' : 'PISO MOLHADO', S1.x + S1.w / 2, S1.y + 1128, 116, PRETO, { f: 'BarlowB', al: 'center', esc: e });
    linha(c, [[250, 1338], [840, 1338]], PRETO, 18); for (let i = 0; i < 3; i++) { const q = t < T1 ? (sen(t * 20 + i) * 6) : 0; linha(c, [[700 + i * 52 + q, 1296 - i * 6], [736 + i * 52 + q, 1250 - i * 6]], PRETO, 14); } brilho(c, S1.x, S1.y - 6, S1.w, S1.h - 14, 70); }
  // saída
  painel(c, S2, VD); txt(c, 'SAÍDA', S2.x + 60, S2.y + 170, 150, '#fff', { f: 'BarlowB' }); { const a = S2.x + 520, y = S2.y + 118; linha(c, [[a, y], [a + 190, y]], '#fff', 34, 'butt'); poli(c, [[a + 170, y - 62], [a + 244, y], [a + 170, y + 62]], '#fff'); }
  picto(c, { ...corre(t * 15), x: S2.x + 560, y: CH - 252 - abs(sen(t * 15)) * 16 }, '#fff'); brilho(c, S2.x, S2.y, S2.w, S2.h, 40); paraf(c, S2.x + 44, S2.y + 44); paraf(c, S2.x + S2.w - 44, S2.y + 44);
  // banheiro
  painel(c, S3, AZ); txt(c, 'TOALETE', S3.x + S3.w / 2, S3.y + 176, 150, '#fff', { f: 'BarlowB', al: 'center' }); linha(c, [[S3.x + 90, S3.y + 226], [S3.x + S3.w - 90, S3.y + 226]], '#fff', 10);
  { const ac = ss(T3 - .3, T3, t) * (1 - ss(T3 + .7, T3 + .9, t)), su = ss(T4 + .05, T4 + .2, t), m = { ...PE, x: 3000, y: CH - 292 + sen(t * 6) * 3, tr: -4 * g * ss(T3, T3 + .4, t), b: [[lerp(lerp(-14, 118, ac * 0) - 0, -118, su) * g, lerp(-8, -158, su) * g], [lerp(lerp(14, 112 + sen(t * 20) * 8, ac), 118, su) * g, lerp(lerp(8, 160 + sen(t * 20) * 30, ac), 158, su) * g]] }; picto(c, m, '#fff', true); }
  brilho(c, S3.x, S3.y, S3.w, S3.h, 40); paraf(c, S3.x + 44, S3.y + 44); paraf(c, S3.x + S3.w - 44, S3.y + 44);
  // o Jorge muda de cor dentro de cada placa
  const fl = t > T3 + .35 && t < T4, mao = (() => { const o = [J.x + sen(J.tr) * 176, J.y - cos(J.tr) * 176], j = vai(...o, 98, J.b[1][0]); return vai(...j, 96, J.b[1][1]); })();
  if (t > T2 + .3) elip(c, J.x, CH + 16, 110, 16, 'rgba(20,30,45,.28)');
  picto(c, J, PRETO); c.save(); c.beginPath(); c.roundRect(S2.x + 20, S2.y + 20, S2.w - 40, S2.h - 20, 28); c.roundRect(S3.x + 20, S3.y + 20, S3.w - 40, S3.h - 20, 28); c.clip(); const cor = J.x > 2140 ? AZ : VD; c.fillStyle = cor; if (J.x > S2.x - 200) picto(c, J, '#fff'); c.restore();
  if (fl) flor(c, mao[0] + 6, mao[1] - 74, .12 + sen(t * 5) * .08); if (t >= T4) { const u = t - T4; if (u < 1.05) flor(c, 2740 + u * 190, 1190 - 700 * u + 900 * u * u, u * 9); }
  // corações
  if (t > T3 + .5) for (let i = 0; i < 7; i++) { const u = ((t - T3 - .5) * .75 + i * .143) % 1; if (t - T3 - .5 > i * .19) coracao(c, 2790 + sen(i * 2.4 + u * 4) * 70, 1190 - u * 270, .8 * sen(u * PI) + .15, i % 2 ? '#ff5c7a' : '#ffffff'); }
  if (t > T4 + .1) { const u = t - T4 - .1; for (let i = 0; i < 9; i++) { const a = -PI * (.1 + .8 * i / 8); if (u < .5) linha(c, [[2600 + cos(a) * (150 + 260 * u), CH - 60 + sen(a) * (90 + 260 * u)], [2600 + cos(a) * (190 + 420 * u), CH - 60 + sen(a) * (120 + 420 * u)]], '#fff', 12 * (1 - u / .5)); } }
  // plaquinha final
  if (t > T4 + .55) { const e = volta(lin(T4 + .55, T4 + .85, t)); com(c, 2790, CH + 285, c => { c.save(); c.shadowColor = 'rgba(10,20,40,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 12; rr(c, -230, -330, 460, 330, 34, AM); c.restore(); rr(c, -210, -310, 420, 290, 24, null, PRETO, 9); txt(c, 'CUIDADO', 0, -214, 92, PRETO, { f: 'BarlowB', al: 'center' }); txt(c, 'APAIXONADO', 0, -126, 82, PRETO, { f: 'BarlowB', al: 'center' }); coracao(c, 0, -66, 1.05, '#e4304f'); }, { ex: [e, e] }); }
  c.restore();
  // balões e letreiros presos à tela
  if (t > T1 + .1 && t < T1 + .8) { const e = volta(lin(T1 + .1, T1 + .26, t)); com(c, 352, 628, c => { balao(c, -120, -92, 240, 130, 34, 96, '#fff', PRETO, 7, 50); for (let i = 0; i < 3; i++) circ(c, -52 + i * 52, -28 + sen(t * 14 - i) * 9, 15, PRETO); }, { esc: e }); }
  { const x = S2.x + 560 - cx, a = lin(T2 + .5, T2 + .62, t) * (1 - lin(T3 - .55, T3 - .45, t)); if (a > 0 && x > -200) com(c, x - 30, 740 - 250 * ss(T2, T3 - .4, t), c => { balao(c, -230, -150, 460, 130, 30, 60, '#fff', PRETO, 7, 40); txt(c, 'TÔ ATRASADO!', 0, -62, 72, PRETO, { f: 'BarlowX', al: 'center' }); }, { esc: volta(a) }); }
  if (t < T2 + .1) { const s = 1 - ss(T2 - .2, T2 + .1, t), n = 7301 + Math.floor((t + .38 - .28) / .62); com(c, W / 2, 190, c => { rr(c, -342, -86, 684, 122, 26, PRETO); txt(c, 'VIDA DE PLACA', 0, 12, 100, '#fff', { f: 'BarlowX', al: 'center' }); }, { esc: s }); if (t < T1 + .4) { const u = ((t + .38 - .28) % .62) / .62; com(c, 872, 352, c => { circ(c, 0, 0, 120, '#d92c2c', '#fff', 10); txt(c, 'QUEDA Nº', 0, -20, 48, '#fff', { f: 'BarlowX', al: 'center' }); txt(c, Math.min(n, 7304).toLocaleString('pt-BR'), 0, 50, 80, '#fff', { f: 'BarlowX', al: 'center' }); }, { rot: .16, esc: (1 + .16 * (1 - lin(0, .3, u))) * (1 - ss(T1 + .2, T1 + .4, t)) }); } }
  legenda(c, t, [[.1, 2.05, 'ESSE É O JORGE.\nELE CAI HÁ VINTE ANOS.'], [2.3, 3.55, 'UM DIA, ELE CANSOU.']], { y: 1424, x: 530, k: 90 }); legenda(c, t, [[4.62, 7.2, 'AÍ CONHECEU\nA MOÇA DO BANHEIRO.'], [7.55, 8.5, 'E CAIU DE NOVO.']], { y: 262, x: 520, k: 92 });
  if (t > 8.45) chama(c, 'QUAL PLACA ELE VISITA AMANHÃ?', 262, 76, { t: lin(8.5, 8.8, t), cor: PRETO, f: 'BarlowX', x: 520 });
  mult(c, G, .8); });
