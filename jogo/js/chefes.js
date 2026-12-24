// Truques próprios dos chefes novos (o sino em três batidas, o espelho que devolve arte, o elenco ensaiado, a Máscara e seus rostos) e a apresentação de cada chefe.
const R = Math.random, LIM = 9.5, perto = (q, x, r) => Math.abs(q.x - x) < r;
/** começa um golpe com nome, aviso no chão e descanso de d segundos entre truques */
const pronto = (B, u, d, act, nome) => { u.jT = B.T + d; u.t = 0; u.vx = 0; u.pose = 'b'; u.act = act; if (nome) B.hud.label(nome); B.avisa(u); return true; };
const treme = (B, v) => { if (!B.calm) B.shake = Math.max(B.shake, v); };

// ---------- Sineiro Afogado: pule a primeira, pule a segunda, saia de baixo da terceira ----------
function sineiro(B, u, e) {
  u.sinoT ??= B.T + 5; if (B.T < u.sinoT || u.cd > .3) return false; const passo = u.hp < u.max * .5 ? .85 : 1.1, cai = passo + .4, c = u.m.c; u.sinoT = B.T + 18; let n = 0, t = 0, x = 0, q = null, m = null;
  return pronto(B, u, 4, { wind: 1, rec: passo * 2 + cai + 2, armor: 1, area: { volta: 1.7, c }, fire: () => { t = 0; }, tick: dt => {
    t -= dt; if (n === 2) { if (t > .5) { const a = B.hero.dead ? e : B.hero; x += Math.max(-7 * dt, Math.min(7 * dt, a.x - x)); if (q) q.m.position.x = m.m.position.x = x; } if (t > 0) return; n = 3; B.sfx('sino'); B.sfx('boom'); treme(B, .6); B.G.onda(x, 0, c, 4, .5, 1); B.G.po(x, 10, 0, 1.6); for (const a of B.allies()) if (perto(a, x, 1.55) && a.y < 2.6) B.damage(u, a, 1.6, { kb: 5, up: 5 }); for (const s of [-1, 1]) B.shoot({ ...u, x, y: 0, fly: 0, face: s }, { u, v: 8, p: .75, color: c, s: 1.2, y: .4, low: 1 }); B.hud.label('O sineiro perdeu o fôlego!'); u.aberto = B.T + 2; u.act.quadro = 'h'; return; }
    if (n < 2 && t <= 0) { n++; t = passo; B.sfx('sino'); treme(B, .22); B.G.som(u.x, 1.6, c, 4.4); for (const s of [-1, 1]) B.shoot({ ...u, face: s }, { u, v: 7.6, p: .85, color: c, s: 1.2, y: .4, low: 1 }); if (n === 2) { t = cai; x = B.hero.x; q = B.G.sino(x, cai, c); m = B.G.marca(x, 1.55, cai, c); } }
  } }, 'Três batidas: pule, pule e saia de baixo!');
}

// ---------- Reflexo de Téo: devolve a última arte do líder e, quando apanha, ergue o espelho ----------
const TIROS = { lamina: 1, tripla: 3, cristal: 2, aurora: 2 }, CORRE = { raio: .5, turb: .72 }, SOBE = { ascenso: 1, queda: 1 };
/** a mesma arte, ao contrário */
function devolve(B, u, art) {
  const k = art.act, c = '#9fe6ff', nome = `Maré ao Contrário: ${art.name}!`;
  if (TIROS[k]) { let n = 0, t = 0; return pronto(B, u, 1.5, { wind: .6, rec: .55 + TIROS[k] * .3, armor: 1, golpe: 2, area: { frente: 7, h: .7, c }, fire() { }, tick: dt => { t -= dt; if (t <= 0 && n < TIROS[k]) { n++; t = .3; B.sfx('swing'); B.shoot(u, { v: 9.5, p: .9, color: c, s: 1, blade: 1, y: .9 }); } } }, nome); }
  if (CORRE[k]) return B.corrida(u, { wind: .65, rec: 1, v: 14, dura: CORRE[k], p: 1.15, golpe: 3, d: 1.5, nome, c });
  if (SOBE[k]) { let no = k === 'queda'; return pronto(B, u, 1.5, { wind: .55, rec: 1.2, armor: 1, golpe: 2, area: { frente: 2.2, c }, fire: () => { B.sfx('swing'); u.vy = 8.4; B.G.corte(u, 'a2', c, 1); B.bate(u, 2.2, 1.1, { high: 3, up: 6 }); }, tick: () => { if (no && u.vy < 0 && u.y <= 0) { no = 0; B.sfx('boom'); treme(B, .35); B.G.onda(u.x, 0, c, 3.4, .45, 1); B.bate(u, 2.8, 1, { back: 2.8, high: .9, up: 5 }); } } }, nome); }
  if (art.act === 'mare' || art.act === 'cheia') return pronto(B, u, 1.5, { wind: 1.3, rec: .6, cura: 1, golpe: 4, fire: () => { const v = Math.min(u.max - u.hp, Math.round(u.max * .025)); u.hp += v; if (v) B.numero(u, v, 'heal'); B.sfx('heal'); B.G.pilar(u.x, c, 1.6, 5, .6); } }, nome);
  return pronto(B, u, 1.5, { wind: 1, rec: 1, armor: 1, golpe: 4, area: { volta: 3.2, c }, fire: () => { B.sfx('boom'); treme(B, .4); B.G.pilar(u.x, c, 2.6, 9, .6); B.G.onda(u.x, 0, c, 4, .5, 1); B.G.cacos(u.x, 1.2, 12); B.bate(u, 3.2, 1.45, { back: 3.2, high: 4, kb: 5, up: 5 }); } }, nome);
}
/** três golpes seguidos, cada um com a sua hora de defender */
function trinca(B, u, p = .62, wind = .45, r = 2.4) { let n = 0; const H = [0, .32, .68], c = u.m.c; return pronto(B, u, .4, { wind, rec: 1.25, golpe: 1, area: { frente: r, c }, fire() { }, tick: () => { if (n < 3 && u.t >= u.act.wind + H[n]) { n++; u.act.golpe = n; u.vx = u.face * 4; B.sfx('swing'); B.G.corte(u, 'a' + n, c, n === 3); B.bate(u, r, n === 3 ? p * 1.5 : p, { kb: n === 3 ? 6 : 1.2 }); } } }); }
function reflexo1(B, u, e, g) {
  const A = B.ultArte; if (A && A.t !== u.ecoV && B.T - A.t > .25 && B.T - A.t < 3 && B.T > (u.ecoT || 0) && u.hurt <= 0) { u.ecoV = A.t; u.ecoT = B.T + 5.5; return devolve(B, u, A.art); }
  if (u.cd > .2) return false;
  if (u.hp < u.max * .75 && B.T > (u.espT ??= B.T + 3) && g < 3.6) { u.espT = B.T + 15; return pronto(B, u, 2, { wind: .7, rec: 2.5, armor: 1, golpe: 5, area: { frente: 1.6, h: 1.3, c: '#cfefff' }, fire: () => { u.espelho = B.T + 2; B.sfx('aparo'); B.G.espelho(u, () => u.espelho > B.T && u.act); }, tick: () => { u.vx = 0; } }, 'Postura de espelho: não bata de frente!'); }
  return g < 2.6 && u.cd <= 0 && R() < .62 ? trinca(B, u) : false;
}

// ---------- o elenco: cada reflexo caça o seu original ----------
function ensaio(B) {
  const E = B.ensaio ||= { t: B.T + 13 }, V = B.foes().filter(f => f.m.heroi); if (B.T < E.t || V.length < 2 || V.some(f => f.some)) return false; E.t = B.T + 25; const s = B.hero.x > 0 ? -1 : 1;
  V.forEach((f, i) => { f.hurt = 0; f.y = f.vy = f.vx = 0; f.act = null; B.G.fantasma(f, f.m.c, .4, .7); f.x = s * (8.6 - i * 1.05); f.face = -s; f.cd = 1; B.G.pilar(f.x, f.m.c, 1.3, 5, .45); B.corrida(f, { wind: 1.35 + i * .85, rec: .95, v: 17, dura: .8, p: .7, golpe: 3, d: 3, c: f.m.c, brilha: .6, faixa: 0 }); });
  B.hud.label('Ensaio geral: um golpe de cada vez!'); B.sfx('sino'); return true;
}
const avesso = f => (B, u, e, g) => { if (ensaio(B)) return true; if (u.cd > .2 || u.hurt > 0) return false; u.mT ??= B.T + 3 + R() * 5; return B.T > u.mT && f(B, u, e, g) ? (u.mT = B.T + 7.5 + R() * 3, true) : false; };
const aves_teo = avesso((B, u, e, g) => g > 2.6 ? devolve2(B, u, 'lamina') : trinca(B, u, .5, .5, 2.2));
const devolve2 = (B, u) => { let no = 1; return pronto(B, u, 1, { wind: .6, rec: .7, golpe: 2, area: { frente: 6.5, h: .7, c: u.m.c }, fire: () => { if (no) { no = 0; B.sfx('swing'); B.shoot(u, { v: 10, p: 1, color: u.m.c, s: 1, blade: 1, y: .9 }); } } }); };
const aves_sigrun = avesso((B, u, e, g) => g > 2.2 && g < 8 && B.corrida(u, { wind: .7, rec: .9, v: 15, dura: .6, p: 1, golpe: 3, d: 1, c: u.m.c }));
const aves_iara = avesso((B, u) => { const X = B.allies().map(q => q.x), c = '#ffe14d'; return pronto(B, u, 1, { wind: 1.15, rec: .7, golpe: 4, area: { pontos: X, raio: .95, c }, fire: () => { B.sfx('zap'); for (const x of X) { B.G.raio(x, 0, c); for (const q of B.allies()) if (perto(q, x, .95)) B.damage(u, q, .7, { kb: 2, up: 3 }); } } }, 'Trovoada do avesso: saia do lugar!'); });
const aves_anubis = avesso((B, u, e) => { let n = 0, veio = 0, bateu = 0; const c = u.m.c; return pronto(B, u, 1, { wind: .4, rec: 1.9, armor: 1, golpe: 1, fire: () => { u.some = 1; B.G.lasca('sombra', u.x, .9, 10); B.sfx('esquiva'); }, tick: dt => { n += dt; if (n > .55 && !veio) { veio = 1; u.x = Math.max(-LIM, Math.min(LIM, e.x - (e.face || 1) * 1.7)); u.face = Math.sign(e.x - u.x) || 1; u.some = 0; B.G.lasca('sombra', u.x, .9, 10); B.G.marca(u.x + u.face * 1.2, 1.3, .5, c); B.hud.warn(u); } if (n > 1.05 && !bateu) { bateu = 1; B.sfx('swing'); B.G.corte(u, 'a1', c, 1); const antes = B.allies().reduce((a, q) => a + q.hp, 0); B.bate(u, 2.4, .85, { kb: 4 }); const v = Math.min(u.max - u.hp, Math.round((antes - B.allies().reduce((a, q) => a + q.hp, 0)) * .6)); if (v > 0) { u.hp += v; B.numero(u, v, 'heal'); } } } }); });

// ---------- a Máscara: apaga as luzes; só o holofote protege ----------
function apaga(B, u, anda) {
  const h = B.hero, s = h.x > 3 ? -1 : h.x < -3 ? 1 : R() < .5 ? -1 : 1, d = 3.1, x0 = h.x + s * (3 + R() * 1.2), v = anda ? -s * 1.15 : 0, L = B.luz = { x: x0, r: 1.45 }; B.G.escurece(d + .45, .84, '#05030f'); B.sfx('onda');
  const f = B.G.placa('foco', { x: x0, y: 4.4, z: .55, w: 4.6, h: 9, c: '#fff0c0', br: 1.1, d: d + .4, ord: 6, some: 1 }), m = B.G.placa('roda', { x: x0, y: .1, z: .3, chao: 1, w: L.r * 2, h: 1.9, c: '#ffe08a', c2: '#fff6d8', b2: 1.2, ad: .5, d: d + .3, ord: 3, k: k => Math.min(1, k * 1.1) }); u.olhos = B.T + d;
  return pronto(B, u, 5, { wind: d, rec: 1.7, armor: 1, tick() { }, prepara: dt => { L.x += v * dt; f.m.position.x = m.m.position.x = L.x; }, fire: () => { B.sfx('boom'); treme(B, .6); B.G.placa('escuro', { x: 0, y: 5, z: 1.5, w: 90, h: 50, c: u.m.c, ad: 1, d: .35, o: .5, ord: 12, passo: (k, m, q) => { q.U.o.value = .5 * (1 - k); } }); let salvos = 0; for (const q of B.allies()) if (perto(q, L.x, L.r + .15)) { salvos++; q.tp = Math.min(q.maxTp, q.tp + 8); } else B.damage(u, q, 1.85, { kb: 5, up: 4 }); B.luz = null; if (salvos) B.hud.label('A luz protegeu quem estava nela!'); } }, anda ? 'Último Ato: siga o holofote!' : 'Apaguem as luzes: corra para o holofote!');
}
function mascara(B, u) { u.luzT ??= B.T + 6; if (B.T < u.luzT || u.cd > .3) return false; u.luzT = B.T + 17; return apaga(B, u); }
/** quatro rostos: cada um muda a fraqueza e traz um golpe */
export const ROSTOS = [
  { n: 'o que ri', c: '#ffd98a', fraco: 'sombra', forte: 'luz' }, { n: 'o que chora', c: '#7fd0ff', fraco: 'raio', forte: 'agua' }, { n: 'o que grita', c: '#ff8a5a', fraco: 'gelo', forte: 'fogo' }, { n: 'o que cala', c: '#b9a8ff', fraco: 'luz', forte: 'sombra' },
];
function mascara2(B, u, e) {
  u.rostoT ??= B.T + 2; if (u.cd > .3) return false;
  if (B.T > u.rostoT) { u.rostoT = B.T + 14; u.nRosto = ((u.nRosto ?? -1) + 1) % 4; const r = ROSTOS[u.nRosto]; u.F = { ...u.F, fraco: r.fraco, forte: r.forte }; u.name = `Todos os Rostos, ${r.n}`; u.halo = r.c; B.sfx('quebra'); B.G.cacos(u.x, u.h * .7, 16, r.c); B.G.onda(u.x, u.h * .65, r.c, 4, .5); B.hud.label(`Rosto novo: ${r.n}`); u.cd = .7; u.truque = 1; return true; }
  if (!u.truque || u.cd > 0) return false; u.truque = 0; const c = u.halo;
  if (u.nRosto === 0) { let n = 0, t = 0; return pronto(B, u, 3, { wind: .8, rec: 3.6, armor: 1, tick: dt => { t -= dt; if (n < 6 && t <= 0) { t = .42; n++; const q = n % 3 === 0 ? B.allies()[R() * B.allies().length | 0] : B.hero; B.cai(u, q.x + (n % 3 === 1 ? 0 : (R() - .5) * 2.4), .85, .95, .85, c); } }, fire() { } }, 'Chuva de risadas: não fique parado!'); }
  if (u.nRosto === 1) { let n = 0, t = 0; return pronto(B, u, 3, { wind: .9, rec: 2.8, armor: 1, fire() { }, tick: dt => { t -= dt; if (n < 3 && t <= 0) { t = .95; n++; B.sfx('onda'); for (const s of n === 3 ? [-1, 1] : [n % 2 ? 1 : -1]) B.shoot({ ...u, x: -s * 10, y: 0, fly: 0, face: s }, { u, v: 9.5, p: .95, color: c, s: 1.4, y: .45, low: 1, life: 2.2 }); } } }, 'Maré de lágrimas: pule as ondas!'); }
  if (u.nRosto === 2) return pronto(B, u, 3, { wind: 1.15, rec: 1.1, armor: 1, area: { frente: 5.4, h: 2, c }, fire: () => { B.sfx('uivo'); treme(B, .5); for (let i = 0; i < 3; i++) B.G.onda(u.x + u.face * (1.4 + i * 1.5), 1.6, c, 1.6 + i * .6, .4); B.bate(u, 5.4, 1.6, { kb: 9, up: 3, high: 3 }); } }, 'O grito: saia da frente!');
  return apaga(B, u, 1);
}
export const MANHA = { sineiro, reflexo1, aves_teo, aves_sigrun, aves_iara, aves_anubis, mascara, mascara2 };

// ---------- apresentação ----------
/** como cada um entra: cai do alto, surge do nada, chega correndo ou nasce do chão; e a linha que aparece embaixo do nome */
export const CHEGA = {
  jotun: ['cai', 'Gigante do gelo que não derrete'], apofis: ['surge', 'A serpente que engole a manhã'], guardiao: ['chao', 'Dono do fundo do Santuário'], sineiro: ['chao', 'Doze anos batendo para ninguém'], fornalha: ['chao', 'Quem mandou apagar o forno?'], espirito: ['surge', 'O mais velho dos lumes'], ninhada: ['cai', 'Mãe zelosa, péssima vizinha'],
  reflexo1: ['surge', 'A mesma espada, do outro lado da água'], fenrir: ['corre', 'O lobo que cresceu demais'], filhote: ['cai', 'Ainda não aprendeu a pousar'], garm: ['corre', 'Ninguém entra sem ser cheirado'], valvidro: ['cai', 'Asas que cortam quem olha'], escriba: ['chao', 'Silêncio na biblioteca'], ninguem1: ['surge', 'Ele não estava ali'], serket: ['chao', 'Oito patas e nenhuma paciência'], ammit: ['corre', 'Está sempre na hora do almoço'], apofis2: ['surge', 'A mesma fome, agora de vidro'], ninguem2: ['surge', 'Cada poça tem um olho dele'],
  prova_teo: ['cai', 'O farol também tem memória'], prova_sig: ['cai', 'Valhalla quer saber o seu nome'], prova_anu: ['chao', 'Duas verdades e nenhuma desculpa'], prova_iar: ['surge', 'As páginas querem ser ouvidas'], eco: ['chao', 'Tudo o que o mar guardou'], ninguem3: ['surge', 'O último a ser esquecido'], mar: ['surge', 'Ele estava aqui primeiro'], mar2: ['surge', 'Agora acordado'], aves_teo: ['surge', 'Quatro papéis, quatro espelhos', 'O Elenco'], mascara: ['cai', 'O teatro está vazio, e ela sorri'], mascara2: ['surge', 'Cada rosto é de alguém que esqueceram'],
  rubro: ['cai', 'O ouro é dele, e a brasa também'], glacial: ['cai', 'Rói a raiz do mundo desde sempre'], noturno: ['cai', 'Meia-noite com asas'], dourado: ['cai', 'Desce uma vez a cada cem anos'], sombrio: ['surge', 'Onde ele pisa, falta um pedaço'], serafim: ['surge', 'Muitas asas, poucas palavras'], reitroll: ['corre', 'A ponte é dele. O rio também'], senhoranilo: ['surge', 'O rio sobe quando ela canta'], campeao: ['cai', 'Invicto desde a última era do gelo'],
};
