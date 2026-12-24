// Cenas: câmera de cinema, freio dos cata-ventos, viagem, pipas e final.
import { clamp, ss, sorte } from './ruido.js';
import { fazPipa, PIPAS, Fita } from './gente.js';
import { DECK } from './obras.js';
import { PLANOS } from './planos.js';

export const CENAS = {
  ...PLANOS,
  // ---------- cenas
  escuro(f) { const p = document.getElementById('preto'); this.preso = true; p.style.transition = 'opacity .35s'; p.style.opacity = 1; setTimeout(() => { f(); this.jog.cam.pos.set(0, 0, 0); this.arv.atualiza(this.jog.pos, true); setTimeout(() => { p.style.opacity = 0; this.preso = !!(this.close || this.cena_); }, 220); }, 380); },
  // planos: { d, de, ate, olha, olha2, fov, fov2, txt, ini, cada, cola, rp }; ini arruma o mundo na hora do corte, cola termina na câmera do jogo
  cine(planos, fim) { if (this.viz?.at) this.viz.para(); this.cena_ = { planos, i: 0, t: 0, fim }; this.preso = true; document.body.classList.add('cine'); this.ui.acao(null); this.ui.dica(null); this.abrePlano(planos[0]); },
  abrePlano(p) { p.ini?.(); this.jog.desenha(1e-3, this.t, 0, 0); this.dirige(0); this.corte(); this.ui.legenda(p.txt, this.cena_.planos.some(p => p.txt)); },
  // E ou espaço adianta para o próximo plano
  pulaCena(E) { const c = this.cena_; if (c && c.t > .5 && (E.foi('age') || E.foi('pulo') || E.foi('clique'))) c.t = 99; },
  camCena(cam, dt) {
    this.dirige(dt); const c = this.cena_, q = this.close; if (c) { c.t += dt; let p = c.planos[c.i]; if (c.t >= p.d) { c.t = 0; p = c.planos[++c.i]; if (p) this.abrePlano(p); else { this.ui.legenda(''); this.cena_ = null; this.preso = false; document.body.classList.remove('cine'); this.jog.cam.pos.set(0, 0, 0); this.corte(); c.fim?.(); if (this.close) { this.dirige(0); this.enquadra(cam, this.close, 0); } return !!this.close; } } const u = c.t / p.d, k = p.cola ? ss(0, 1, u) : ss(0, 1, u * .92 + .04); p.cada?.(k, dt, c.t); this.enquadra(cam, p, k); return true; }
    if (!q) return false; q.t += dt; this.enquadra(cam, q, ss(0, 1, clamp(q.t / q.d))); return true;
  },
  soltaFreio(i) {
    // no Pico, antes do freio, Téo encontra o seu dragão
    const C = this.camp; if (i === 5 && C.on && !C.S.fim && !C.S.d.dragao) { C.S.d.dragao = 1; C.falando = 1; this.preso = true; this.dragao(l => this.ui.fala('Téo', l, null, 215)).finally(() => { C.falando = 0; this.soltaFreio(i); }); return; }
    const E = this.E, m = this.obras.moinhos[i], J = this.jog; E.moinhos[m.id] = 1; m.solto = true; this.onda = { i, t: 0, raio: m.raio }; this.som.toca('clique'); this.som.toca('moinho'); J.cam.treme = .5; const f = m.frente, c = [m.x + f.x * 2, m.y + 26.5, m.z + f.z * 2], l = [-f.z, f.x], n = Object.keys(E.moinhos).length, pico = i === 5 && this.camp.on;
    this.ef.frente(this, i);
    this.cine([{ d: 3.6, de: [m.x + f.x * 27 + l[0] * 9, m.y + 17, m.z + f.z * 27 + l[1] * 9], ate: [m.x + f.x * 33 + l[0] * 3, m.y + 23, m.z + f.z * 33 + l[1] * 3], olha: c, fov: 46 }, { d: 5.4, de: [m.x - f.x * 34 + l[0] * 22, m.y + 42, m.z - f.z * 34 + l[1] * 22], ate: [m.x - f.x * 52 + l[0] * 40, m.y + 66, m.z - f.z * 52 + l[1] * 40], olha: [m.x + f.x * 60, m.y + 6, m.z + f.z * 60], olha2: [m.x + f.x * 150, m.y - 20, m.z + f.z * 150], fov: 58, ...(pico && { txt: 'Seis de seis. E o dragão voltou a rugir.', ini: () => this.ruge(1.2) }) }], () => { if (!pico) this.ui.lugar(m.nome, `O vento voltou: ${n} de 6`); if (i === 0) { J.temPipa = true; this.naBorda(m); if (this.camp.on) return void (this.nPipas(), this.salva()); E.fase = 2; this.dicaPulo(); } if (n === 6) { if (!this.camp.on) E.fase = 4; this.todosT = 1; } this.nPipas(); this.atualizaObj(); this.salva(); }); this.ui.nevoa(this.rev); for (let z = 0; z < 64; z++) for (let x = 0; x < 64; x++) if (Math.hypot(x * 48 - 1512 - m.x, z * 48 - 1512 - m.z) < m.raio * .55) this.rev[z * 64 + x] = 1;
  },
  // Téo na borda do tablado, de frente para a vila: o primeiro voo começa com o destino à vista
  naBorda(m) { const J = this.jog, d = Math.atan2(60 - m.x, 975 - m.z), X = Math.sin(d), Z = Math.cos(d), y = m.y + DECK; J.vai(m.x + X * 3.8, y + .05, m.z + Z * 3.8, d); J.modo = 'chao'; J.cam.pit = .22; this.poeCao(m.x + X * 3.6 - Z * 1.3, y, m.z + Z * 3.6 + X * 1.3, d); },
  dicaPulo() { this.ui.dica('Corra, pule da borda e aperte <kbd>Espaço</kbd> no ar para abrir a pipa. A vila está logo à frente.', 40); this.esperaPipa = 1; },
  viaja(id) { if (this.camp.on && this.horaFixa) { this.ui.aviso('Com esta ventania, não dá para viajar'); return; } const m = this.obras.moinhos.find(m => m.id === id); this.ui.fecha(); if (this.viz.at) this.viz.para('Fica para depois'); if (this.argolas.i >= 0) { this.argolas.para(); this.ui.relogio(null); } this.escuro(() => { this.jog.vai(m.topo.x, m.y + DECK + .1, m.topo.z, Math.atan2(-m.frente.x, -m.frente.z)); this.cao.pos.copy(this.jog.pos); }); },
  festa() { this.enfeitaTorres(); this.pipas = []; const r = sorte(21); for (let i = 0; i < 18; i++) { const p = fazPipa(PIPAS[i % 4]); p.visible = false; p.scale.setScalar(.75 + r() * .5); this.cena.add(p); const a = r() * 6.28, R = 12 + r() * 46; this.pipas.push({ p, x: 60 + Math.cos(a) * R, z: 965 + Math.sin(a) * R, y: 26 + r() * 34, f: r() * 9, r: i < 6 ? new Fita(this.cena, 9, .35, .08, PIPAS[i % 4][0], PIPAS[i % 4][1]) : null }); if (this.pipas[i].r) this.pipas[i].r.m.visible = false; } },
  nPipas() { const n = Object.keys(this.E.moinhos).length * 3; this.pipas.forEach((p, i) => { p.p.visible = i < n; if (p.r) p.r.m.visible = i < n; }); },
  // o final da ilha livre
  final() { this.som.toca('moinho'); this.cine(this.planosFinal(false), () => { this.depoisDaFesta(); this.E.fase = 5; this.ui.lugar('Explorer', 'O vento voltou para a ilha'); this.atualizaObj(); this.salva(); setTimeout(() => this.ui.dica('A ilha continua aberta: faltam fitinhas, lugares e pedidos no Diário.', 10), 3600); }); },
};
