// O que fazer agora: objetivo, marcas, rumo da ilha livre, pistas, pedidos e lugares descobertos.
import { MOINHOS, LUGARES, REGIOES, fraseLugar } from './lugares.js';
import { clamp } from './ruido.js';
import { regiaoEm } from './gera.js';
import { DECK } from './obras.js';
import { U } from './mat.js';
import { PROVAS } from './dados.js';

const ROSA = ['ao sul', 'a sudeste', 'a leste', 'a nordeste', 'ao norte', 'a noroeste', 'a oeste', 'a sudoeste'], DESAFIO = { lencois: 'sinos', chapada: 'argolas', mata: 'pedras' };
const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const metros = d => d < 1000 ? `${Math.max(1, Math.round(d < 100 ? d : d / 10) * (d < 100 ? 1 : 10))} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
export const lado = (de, ate) => ROSA[Math.round(Math.atan2(ate.x - de.x, ate.z - de.z) / Math.PI * 4 + 8) % 8];

export const OBJETIVOS = {
  // curta: só o motivo, para listas
  pista(id, curta) { if (this.camp.on && !this.camp.livre(id)) return curta ? 'Preso com a corda azul' : 'Uma corda azul com arame por dentro prende o freio. Nem a espada corta. Siga a história para aprender o nó.'; const E = this.E, k = Object.keys(E.pas).length; return { colina: 'A escada fica atrás da torre. Suba e solte o freio.', lencois: E.desafios.sinos ? 'Os sinos soaram. Suba e solte o freio.' : 'Toque os três sinos das dunas antes que o som suma.', chapada: E.desafios.argolas ? 'O freio destravou. Suba e solte.' : 'Do alto da torre, atravesse as argolas com a pipa.', araucaria: k >= 4 ? 'As quatro pás voltaram. Suba e solte o freio.' : `Faltam pás na roda. Procure na mata em volta: ${k} de 4.`, mata: E.desafios.pedras ? 'As pedras abriram o freio. Suba e solte.' : 'Repita a música das quatro pedras, nas ruínas ao lado.', pico: 'Sem truque: é só chegar lá em cima.' }[id]; },
  livre(id) { const E = this.E; if (this.camp.on && !this.camp.livre(id)) return false; return id === 'colina' || id === 'pico' || (id === 'araucaria' ? Object.keys(E.pas).length >= 4 : E.desafios[DESAFIO[id]]); },
  // sem história mandando: ilha livre, ou campanha terminada
  solta() { return !this.camp?.on || !!this.camp.S?.fim; },
  // ---------- objetivo atual
  atualizaObj() { const [t, b] = this.objetivo(); if (this.objT === t && this.objB === b) return; this.objT = t; this.objB = b; this.ui.objetivo(t, b); },
  objetivo() {
    const jogando = this.viz.objetivo(); if (jogando) return jogando; if (!this.solta()) return this.camp.objetivo(); const E = this.E, n = Object.keys(E.moinhos).length, r = this.rumo(), vento = `O vento da ilha: ${n} de 6`; if (r && E.fase < 3) return [r.nome, r.sub];
    if (E.fase === 0) return ['Primeiros passos', 'Fale com Dona Zefa, perto do chafariz']; if (E.fase === 1) return ['Cata-vento da Colina', 'Suba a torre e solte o freio']; if (E.fase === 2) return ['A pipa voa de novo', 'Plane até a vila e conte para Dona Zefa']; if (E.cafe === 1 && !this.camp.on) return ['Café quente', 'Leve para Íris, na Cabana da Neblina']; if (E.fase === 4) return ['O vento voltou', 'Tem festa na vila. Fale com Dona Zefa'];
    if (!r) return ['Ilha de vento', 'Passeie à vontade, ou escolha um rumo no Diário']; if (r.tipo !== 'moinho') return [r.nome, r.sub];
    return longe(r.pos, this.jog.pos) < 260 ? [r.nome, r.sub] : [vento, `${E.rumo ? 'Rumo' : 'Mais perto'}: ${r.nome}`];
  },
  // ---------- rumo: o que o jogador escolheu seguir na ilha livre. Sem escolha, o cata-vento parado mais perto
  rumos() {
    if (!this.solta() || this.E.fase === 4) return []; const E = this.E, ab = E.fase >= 3, p = this.jog.pos, L = [], P = this.gId, poe = (id, tipo, nome, sub, pos, mais) => { if (pos) L.push({ id, tipo, nome, sub, pos, ...mais }); }, n = Object.keys(E.capi).length;
    if (ab) for (const m of MOINHOS) if (!E.moinhos[m.id]) poe(m.id, 'moinho', m.nome, this.pista(m.id), m, { cor: m.cor });
    this.viz.rumos(poe); { const b = this.brisas.perto(), f = this.brisas.falta(); if (b) poe('brisa', 'achado', 'Uma brisa perdida', `Você tem ${this.brisas.n} de 30.${f ? ` ${f[0] === 1 ? 'Falta 1' : `Faltam ${f[0]}`} para ${f[1].toLowerCase()}` : ''}`, b.p); }
    if (!this.camp.on && !E.vara) poe('vara', 'pedido', 'Pescaria', 'Fale com Seu Tião, no cais. Ele tem uma vara sobrando', P.tiao.pos, { quem: 'tiao' });
    if (!this.camp.on && ab) { if (E.cafe < 2) poe('cafe', 'pedido', 'Café quente', E.cafe === 1 ? 'Leve para Íris, na Cabana da Neblina' : 'Fale com Dona Zefa, na vila. É para levar à serra', E.cafe === 1 ? P.iris.pos : P.zefa.pos, { quem: E.cafe === 1 ? 'iris' : 'zefa' }); if (!E.corrida) poe('corrida', 'pedido', 'Corrida de pipa', 'Fale com Nina, na Colina', P.nina.pos, { quem: 'nina' }); if (!E.farol) poe('farol', 'pedido', 'A luz do farol', this.noite() ? 'Suba o farol e acenda a lâmpada' : 'Bento espera no Farol do Cabo. A lâmpada só pega à noite', this.noite() ? LG.farol : P.bento.pos, { quem: 'bento' }); }
    if (n < 6) { const c = E.camera || n ? perto(this.capis.filter(c => !E.capi[c.i]), p, c => c.pos)?.pos : P.moacir.pos; poe('capivaras', 'pedido', 'Capivaras', E.camera || n ? `Faça carinho nas famílias, na beira da água: ${n} de 6` : 'Fale com Moacir, no Barco Encalhado', c, { quem: 'moacir' }); } else if (!this.camp.on && !E.pipas.includes(2)) poe('capivaras', 'pedido', 'Capivaras', 'Seis famílias. Conte para Moacir, no Barco Encalhado', P.moacir.pos, { quem: 'moacir' });
    { const l = perto(LUGARES.filter(l => !E.lugares[l.id]), p, l => l), k = LUGARES.length - Object.keys(E.lugares).length; if (l) poe('lugar', 'achado', 'Um lugar novo', `${k === 1 ? 'Falta 1 lugar' : `Faltam ${k} lugares`} no mapa. O mais perto fica em ${REGIOES[regiaoEm(l.x, l.z)]}`, l); }
    { const T = this.fitas.pts, f = perto(T.filter((_, i) => !E.fitas[i]), p, f => f), k = T.length - E.fitas.filter(Boolean).length; if (f) poe('fitinha', 'achado', 'Uma fitinha', `${k === 1 ? 'Falta 1' : `Faltam ${k}`}. A cada cinco, mais fôlego`, f); }
    { const m = perto(MOINHOS.filter(m => PROVAS[m.id] && E.moinhos[m.id] && !E.provas[m.id]), p, m => m); if (m) poe('prova', 'achado', PROVAS[m.id], `Comece no alto do ${m.nome}`, m, { moinho: m.id }); } return L;
  },
  noite() { return U.uNoite.value > .5; },
  rumoPerto() { const E = this.E, L = MOINHOS.filter(m => !E.moinhos[m.id]), p = this.jog.pos, m = perto(L, p, m => m), a = L.find(m => m.id === this.rumoAuto); if (!m) return null; if (!a || longe(m, p) < longe(a, p) * .75) { this.rumoAuto = m.id; return m; } return a; },
  // o rumo de agora, ou nulo: { id, tipo, nome, sub, pos }
  rumo() { const E = this.E; if (!this.solta() || E.fase < 3 && !E.rumo) return null; if (this.rumoT === this.t && this.rumoE === E.rumo) return this.rumoR; const L = this.rumos(); let r = E.rumo && L.find(q => q.id === E.rumo); if (E.rumo && !r) E.rumo = ''; if (!r && E.fase === 3) { const m = this.rumoPerto(); r = m && L.find(q => q.id === m.id); } this.rumoT = this.t; this.rumoE = E.rumo; return this.rumoR = r || null; },
  // escolhe o rumo (id de rumos()); de novo, ou vazio, volta para o mais perto
  segue(id) { const E = this.E; E.rumo = id && E.rumo !== id ? id : ''; this.rumoT = -1; this.atualizaObj(); this.salva(); },
  // o ponto certo de cada torre conforme a distância: o alto dela, a escada, o freio; e o desafio que destrava
  alvoMoinho(id, freio = 'Freio') {
    const E = this.E, m = this.obras.moinhos.find(q => q.id === id), p = this.jog.pos, d = longe(m, p), y = m.y + DECK; if (d < 260 && !E.moinhos[id] && !this.livre(id)) { if (id === 'lencois') { const s = perto(this.sinosM.filter(s => !s.on), p, s => s.pos); if (s) return ponto(s.pos, 'Sino'); } if (id === 'mata') return { x: LG.ruinas.x, y: this.obras.ruinaY, z: LG.ruinas.z, nome: 'Pedras que cantam' }; if (id === 'araucaria') { if (d < 230) return null; } }
    if (d > 120) return { x: m.x, y: y + 5, z: m.z, nome: m.nome }; if (p.y > y - 2) return ponto(m.alavPos, freio); return this.pe(m, 'Escada');
  },
  pe(m, nome, topo = 'Alto da torre') { const e = m.escada ||= perto(this.obras.col.escadas, m, e => e); return this.jog.modo === 'escada' ? { x: e.saiX, y: e.y1, z: e.saiZ, nome: topo } : { x: e.x + e.nx * .6, y: e.y0 + 1, z: e.z + e.nz * .6, nome }; },
  alvoFarol(nome = 'Lâmpada do farol') { const F = this.obras.farolTopo, p = this.jog.pos; if (p.y > F.y - 2) return ponto(F, nome); return longe(F, p) > 90 ? ponto(F, 'Farol do Cabo') : this.pe(LG.farol, 'Escada do farol', 'Alto do farol'); },
  // ---------- marcas. alvo(): o objetivo (nome, x, y, z). alvo2(): a marca que a pessoa pôs no mapa, ou o que uma lição aponta
  alvo() {
    const E = this.E, P = this.gId, jogando = this.viz.alvo(); if (jogando) return jogando; if (this.argolas.i >= 0) { const q = this.argolas.pts[this.argolas.i]; return { x: q[0], y: q[1] - 2, z: q[2], nome: this.argolas.k < 1 ? 'Arco' : 'Argola' }; } if (!this.solta()) { const a = this.camp.alvo(); return a && (a.nome ? a : this.nomeia(a)); }
    if (E.cafe === 1 && !this.camp.on) return ponto(P.iris.pos, P.iris.nome); const r = this.rumo(); if (!r || E.fase === 4) return E.fase === 1 ? this.alvoMoinho('colina') : E.fase === 3 || E.fase === 5 ? null : ponto(P.zefa.pos, P.zefa.nome);
    if (r.tipo === 'moinho') return this.alvoMoinho(r.id); if (r.id === 'prova') return this.alvoMoinho(r.moinho, 'Começo da prova'); if (r.id === 'farol' && this.noite()) return this.alvoFarol(); if (r.id === 'capivaras' && r.pos !== P.moacir.pos) return ponto(r.pos, 'Capivaras'); if (r.coisa) return { x: r.pos.x, y: r.pos.y - .8, z: r.pos.z, nome: r.coisa }; if (r.quem) return ponto(r.pos, (P[r.quem] || this.viz.gente(r.quem)).nome); if (r.id === 'brisa') return { x: r.pos.x, y: r.pos.y - .6, z: r.pos.z, nome: 'Brisa' }; return { x: r.pos.x, y: r.pos.y ?? Math.max(0, this.ter.altura(r.pos.x, r.pos.z)), z: r.pos.z, nome: r.nome };
  },
  alvo2() { const m = this.E.marca; if (!m) return this.guia?.mira || null; if (longe(m, this.jog.pos) < 14) { this.E.marca = null; return null; } return { x: m.x, y: Math.max(0, this.ter.altura(m.x, m.z)), z: m.z, nome: 'Sua marca' }; },
  // dá nome ao ponto que a campanha aponta, e troca o alto da torre pela escada quando se chega perto
  nomeia(a) {
    for (const g of this.gente) if (g.pos === a) return ponto(a, g.nome); if (a === this.rapa.pos) return ponto(a, this.E.rapa ? 'Rapadura' : 'Capivara gigante'); if (a === this.barco.pos) return ponto(a, 'Jangada'); if (a === this.obras.farolTopo) return this.alvoFarol(this.camp.S.c === 7 ? 'Lâmpada do farol' : 'Alto do farol'); if (this.sinosM.some(s => s.pos === a)) return ponto(a, 'Sino'); for (const m of MOINHOS) if (a.x === m.x && a.z === m.z) return longe(m, this.jog.pos) > 120 ? ponto(a, m.nome) : this.alvoMoinho(m.id); const q = this.camp.praia; if (q && Math.hypot(a.x - q[0], a.z - q[1]) < 2) return ponto(a, 'Praia do farol'); if (Math.hypot(a.x - 95, a.z - this.obras.caisZ - 27) < 3) return ponto(a, 'Ponta do cais');
    const l = LUGARES.find(l => longe(l, a) < Math.min(l.r, 40)); return ponto(a, l ? l.nome : this.camp.objetivo()[0]);
  },
  // na bússola e no mapa
  marcas() {
    const E = this.E, L = [], a = this.alvo(), b = this.alvo2(), junto = m => a && Math.hypot(a.x - m.x, a.z - m.z) < 12; if (!this.camp.on) MOINHOS.forEach((m, i) => { if (!E.moinhos[m.id] && (E.fase >= 3 || (E.fase === 1 && !i)) && !junto(m)) L.push({ x: m.x, z: m.z, tipo: 'moinho', cor: m.cor, nome: m.nome }); });
    if (this.tSino > 0) for (const s of this.sinosM) if (!s.on && !junto(s.pos)) L.push({ x: s.pos.x, z: s.pos.z, cor: '#ffe9a8', nome: 'Sino' }); { const B = this.brisas.perto(45); if (B && !junto(B.p)) L.push({ x: B.p.x, z: B.p.z, cor: '#bff5e6', nome: 'Brisa' }); } if (a) L.push({ x: a.x, z: a.z, cor: '#ffcf33', nome: a.nome, alvo: 1 }); if (b) L.push({ x: b.x, z: b.z, cor: '#ff5a3c', nome: b.nome }); return L;
  },
  // [feito, título, texto, id para segue() quando ainda dá para seguir]
  pedidos() { const E = this.E, c = Object.keys(E.capi).length, ab = E.fase >= 3, s = (on, id) => ab && !on && this.solta() ? id : null; return (this.camp.on ? [] : [[E.cafe >= 2, 'Café quente', E.cafe >= 2 ? 'Entregue para Íris' : ab ? 'Dona Zefa quer mandar um café para a serra' : 'Dona Zefa ainda está ocupada', s(E.cafe >= 2, 'cafe')], [E.corrida >= 1, 'Corrida de pipa', E.corridaT ? `Melhor tempo com Nina: ${E.corridaT.toFixed(1).replace('.', ',')} s` : 'Nina, na Colina, desafia quem tem pipa', s(E.corrida, 'corrida')], [E.farol >= 1, 'A luz do farol', E.farol ? 'Aceso. A luneta mostra fitinhas no mapa' : 'Bento, no Farol do Cabo, precisa de ajuda à noite', s(E.farol, 'farol')]]).concat([[c >= 6, `Capivaras: ${c} de 6 famílias`, 'Moacir, no Barco Encalhado, está contando', s(c >= 6, 'capivaras')]]); },
  // ---------- lugares
  lugares(dt, t) { if ((this.tReg -= dt) > 0) return; this.tReg = .4; const p = this.jog.pos, S = this.E; const i = clamp(((p.x + 1536) / 48) | 0, 0, 63), j = clamp(((p.z + 1536) / 48) | 0, 0, 63), R = this.jog.modo === 'plana' || p.y > 90 ? 4 : 3; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= R * R + 1 && i + u >= 0 && i + u < 64 && j + v >= 0 && j + v < 64) this.rev[(j + v) * 64 + i + u] = 1;
    for (const l of LUGARES) if (!S.lugares[l.id] && longe(l, p) < l.r && !this.preso && Math.abs(p.y - Math.max(0, this.ter.altura(l.x, l.z))) < 60) { S.lugares[l.id] = 1; this.guia.lugar(l, l.id === 'vila' ? 'Você está em' : `Lugar descoberto · ${Object.keys(S.lugares).length} de ${LUGARES.length}`, fraseLugar(l, S)); this.salva(); break; } this.reg = regiaoEm(p.x, p.z); if (this.solta()) this.atualizaObj(); },
};
const LG = Object.fromEntries(LUGARES.map(l => [l.id, l])), ponto = (a, nome) => ({ x: a.x, y: a.y, z: a.z, nome }), perto = (L, p, f) => { let b = null, bd = 1e9; for (const q of L) { const d = longe(f(q), p); if (d < bd) { bd = d; b = q; } } return b; };
