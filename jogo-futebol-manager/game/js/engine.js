// ===== Motor de partida: simulação rápida (IA) e detalhada minuto a minuto =====
'use strict';
const DEF_ROLES = { ZAG: 1, LAT: 0.8, VOL: 0.5, GOL: 0 };
const MID_ROLES = { VOL: 0.8, MEI: 1, PON: 0.45, LAT: 0.3, ATA: 0.15 };
const ATT_ROLES = { ATA: 1, PON: 0.85, MEI: 0.45, VOL: 0.1, LAT: 0.15 };

function available(p) { return p && p.inj <= 0 && p.sus <= 0 && !p.youth; }
function effRating(p, role) {
  const fitF = 0.72 + 0.28 * clamp(p.fit, 0, 100) / 100;
  const morF = 0.93 + 0.13 * clamp(p.mor, 0, 100) / 100;
  return ovrFor(p, role) * fitF * morF;
}
function autoLineup(club, formOverride) {
  const form = FORMS[formOverride || club.form] || FORMS['4-4-2'];
  const pool = club.squad.map(id => S.players[id]).filter(available);
  const used = new Set();
  const slots = form.map(([role, x, y]) => ({ role, x, y, pid: null }));
  // ordem de preenchimento: goleiro, depois papéis mais escassos
  const order = slots.map((s, i) => i).sort((a, b) => (slots[a].role === 'GOL' ? -1 : 0) - (slots[b].role === 'GOL' ? -1 : 0));
  for (const i of order) {
    let best = null, bv = -1;
    for (const p of pool) { if (used.has(p.id)) continue; const v = effRating(p, slots[i].role); if (v > bv) { bv = v; best = p; } }
    if (best) { slots[i].pid = best.id; used.add(best.id); }
  }
  const bench = pool.filter(p => !used.has(p.id)).sort((a, b) => ovr(b) - ovr(a));
  // banco: 1 goleiro + 6 melhores
  const gk = bench.find(p => p.pos === 'GOL');
  const subs = (gk ? [gk] : []).concat(bench.filter(p => p !== gk).slice(0, gk ? 6 : 7)).map(p => p.id);
  return { slots, subs };
}
function lineupFor(club) {
  if (club.ai || !club.lineup || (S.assist && S.assist.tec && club.id === S.user.clubId)) return autoLineup(club);
  // valida escalação do usuário; repõe quem não está disponível
  const form = FORMS[club.form];
  const L = { slots: form.map(([role, x, y], i) => ({ role, x, y, pid: club.lineup.slots?.[i]?.pid ?? null })), subs: (club.lineup.subs || []).slice() };
  const used = new Set();
  for (const s of L.slots) { const p = S.players[s.pid]; if (!p || p.clubId !== club.id || !available(p) || used.has(s.pid)) s.pid = null; else used.add(s.pid); }
  const pool = club.squad.map(id => S.players[id]).filter(p => available(p) && !used.has(p.id));
  for (const s of L.slots) if (s.pid == null) {
    let best = null, bv = -1; for (const p of pool) { if (used.has(p.id)) continue; const v = effRating(p, s.role); if (v > bv) { bv = v; best = p; } }
    if (best) { s.pid = best.id; used.add(best.id); }
  }
  L.subs = L.subs.filter(id => { const p = S.players[id]; return p && p.clubId === club.id && available(p) && !used.has(id); });
  for (const p of pool.sort((a, b) => ovr(b) - ovr(a))) { if (L.subs.length >= 7) break; if (!used.has(p.id) && !L.subs.includes(p.id)) L.subs.push(p.id); }
  return L;
}
function strengthOf(slots, ment, staffBonus) {
  let gk = 20, def = 0, mid = 0, att = 0;
  for (const s of slots) {
    if (!s.pid || s.off) continue;
    const p = S.players[s.pid]; const r = effRating(p, s.role);
    if (s.role === 'GOL') { gk = r; continue; }
    def += r * (DEF_ROLES[s.role] || 0.1); mid += r * (MID_ROLES[s.role] || 0.1); att += r * (ATT_ROLES[s.role] || 0.1);
  }
  const m = ment || 0, b = 1 + (staffBonus || 0);
  return { gk: gk * b, def: def / 4.6 * (1 - 0.06 * m) * b, mid: mid / 4.2 * b, att: att / 3.4 * (1 + 0.08 * m) * b };
}
function clubStrength(club) { const L = lineupFor(club); const s = strengthOf(L.slots, club.ment || 0); return (s.def + s.mid + s.att + s.gk * 0.5) / 3.5; }

// ---------- simulação rápida ----------
function quickMatch(h, a, neutral) {
  const Lh = autoLineup(h), La = lineupFor(a.ai ? a : a); // AI
  const sh = strengthOf(Lh.slots, h.ment), sa = strengthOf(La.slots, a.ment);
  const home = neutral ? 1 : 1.1;
  const lh = 1.25 * Math.pow(sh.att / sa.def, 1.6) * Math.pow(sh.mid / sa.mid, 0.6) * Math.pow(55 / sa.gk, 0.5) * home;
  const la = 1.15 * Math.pow(sa.att / sh.def, 1.6) * Math.pow(sa.mid / sh.mid, 0.6) * Math.pow(55 / sh.gk, 0.5) / home;
  const hg = poisson(clamp(lh, 0.15, 4.5)), ag = poisson(clamp(la, 0.15, 4.5));
  const sc = [];
  const credit = (L, n, club) => {
    for (let i = 0; i < n; i++) {
      const s = wpick(L.slots.filter(s => s.pid && s.role !== 'GOL'), s => (ATT_ROLES[s.role] || .1) ** 2 * (S.players[s.pid].a.fin + 4));
      if (s) { S.players[s.pid].gls++; sc.push([club.id, s.pid]); }
    }
  };
  for (const [L, c] of [[Lh, h], [La, a]]) for (const s of L.slots) if (s.pid) { const p = S.players[s.pid]; p.apps++; p.fit = clamp(p.fit - ri(8, 18), 30, 100); if (chance(0.006)) p.inj = ri(1, 6); }
  credit(Lh, hg, h); credit(La, ag, a);
  return { hg, ag, sc };
}
function penaltyShootout(hl, al) {
  const shoot = (L, oppL) => {
    const k = S.players[oppL.slots.find(s => s.role === 'GOL' && !s.off)?.pid];
    const takers = L.slots.filter(s => s.pid && !s.off && s.role !== 'GOL').map(s => S.players[s.pid]).sort((a, b) => b.a.fin - a.a.fin);
    return i => { const t = takers[i % takers.length]; const q = 0.68 + (t.a.fin - 10) * 0.012 + (t.a.det - 10) * 0.006 - ((k ? k.a.ref : 8) - 10) * 0.012; return chance(clamp(q, 0.5, 0.9)); };
  };
  const sh = shoot(hl, al), sa = shoot(al, hl); let h = 0, a = 0, i = 0;
  for (; i < 5; i++) { if (sh(i)) h++; if (h > a + (5 - i)) break; if (sa(i)) a++; if (a > h + (4 - i) || h > a + (4 - i)) break; }
  while (h === a) { if (sh(i)) h++; if (sa(i)) a++; i++; if (i > 30) { h++; break; } }
  return [h, a];
}

// ---------- partida detalhada ----------
const TXT = {
  build: ['{t} troca passes no meio.', '{p} gira e toca de lado.', '{t} tem a posse e busca espaço.', '{p} lança, a zaga afasta.', 'Jogo truncado no meio-campo.', '{p} tenta a jogada individual e perde.'],
  attack: ['{p} avança pela ponta!', '{t} chega com perigo...', '{p} enfia a bola!'],
  goal: ['GOOOL! {p} manda pra rede!', 'GOL! {p} não perdoa!', 'É GOL! Que finalização de {p}!', 'GOL do {t}! {p} balança a rede!'],
  save: ['Defesaça de {k}!', '{k} espalma o chute de {p}!', '{p} finaliza, {k} segura firme.'],
  miss: ['{p} chuta pra fora!', '{p} isola a bola!', 'Raspando a trave! {p} quase marca.', '{p} cabeceia por cima.'],
  foul: ['Falta de {p}.', '{p} chega atrasado. Falta.'],
  yellow: ['Cartão amarelo para {p}.'], red: ['CARTÃO VERMELHO! {p} está expulso!'],
  inj: ['{p} sente a lesão e pede atendimento.'], corner: ['Escanteio para o {t}.'],
  pen: ['PÊNALTI para o {t}!']
};
function tx(k, m) { return pick(TXT[k]).replace('{p}', m.p || '').replace('{t}', m.t || '').replace('{k}', m.k || ''); }

class LiveMatch {
  constructor(h, a, opt = {}) {
    this.h = h; this.a = a; this.opt = opt; this.min = 0; this.done = false; this.half = 1; this.extra = false;
    this.L = { h: this.cloneL(lineupFor(h)), a: this.cloneL(lineupFor(a)) };
    this.ment = { h: h.ment || 0, a: a.ment || 0 };
    this.press = { h: h.press || 1, a: a.press || 1 };
    this.score = { h: 0, a: 0 }; this.events = []; this.frames = [];
    this.st = { h: { pos: 0, sh: 0, ot: 0, fo: 0, co: 0, ye: 0, re: 0 }, a: { pos: 0, sh: 0, ot: 0, fo: 0, co: 0, ye: 0, re: 0 } };
    this.subsLeft = { h: 5, a: 5 }; this.pr = {}; this.stats = {};
    this.boost = { h: opt.boostH || 0, a: opt.boostA || 0 };
    for (const side of ['h', 'a']) for (const s of this.L[side].slots) if (s.pid) this.stat(s.pid);
    this.recalc();
  }
  cloneL(L) { return { slots: L.slots.map(s => ({ ...s })), subs: L.subs.slice() }; }
  stat(pid) { return this.stats[pid] || (this.stats[pid] = { g: 0, as: 0, sv: 0, min0: this.min, min1: null, rat: 6.2 + rf(-0.2, 0.2), ye: 0 }); }
  recalc() { this.S = { h: strengthOf(this.L.h.slots, this.ment.h, this.boost.h), a: strengthOf(this.L.a.slots, this.ment.a, this.boost.a) }; }
  club(side) { return side === 'h' ? this.h : this.a; }
  onPitch(side) { return this.L[side].slots.filter(s => s.pid && !s.off); }
  keeper(side) { const s = this.onPitch(side).find(s => s.role === 'GOL'); return s ? S.players[s.pid] : null; }
  log(type, side, text, extra) { const e = { m: this.min, type, side, text, ...extra }; this.events.push(e); return e; }
  sub(side, outPid, inPid) {
    if (this.subsLeft[side] <= 0) return false;
    const s = this.L[side].slots.find(s => s.pid === outPid && !s.off); if (!s) return false;
    const idx = this.L[side].subs.indexOf(inPid); if (idx < 0) return false;
    this.L[side].subs.splice(idx, 1); this.stat(outPid).min1 = this.min;
    s.pid = inPid; this.stat(inPid).min0 = this.min; this.subsLeft[side]--;
    this.log('sub', side, `Substituição no ${this.club(side).short}: sai ${S.players[outPid].n}, entra ${S.players[inPid].n}.`);
    this.recalc(); return true;
  }
  aiThink(side) {
    if (this.opt.userSide === side) { // usuário: só troca lesionados automaticamente
      for (const s of this.onPitch(side)) if (s.injured && this.subsLeft[side] > 0) { const cand = this.bestSubFor(side, s.role); if (cand) this.sub(side, s.pid, cand); s.injured = false; }
      return;
    }
    for (const s of this.onPitch(side)) {
      const p = S.players[s.pid];
      if ((s.injured || (this.min >= 58 && p.fit < 62)) && this.subsLeft[side] > 0) { const cand = this.bestSubFor(side, s.role); if (cand) this.sub(side, s.pid, cand); s.injured = false; }
    }
    const diff = this.score[side] - this.score[side === 'h' ? 'a' : 'h'];
    if (this.min > 70) { const m = diff < 0 ? 2 : diff > 0 ? -1 : 0; if (m !== this.ment[side]) { this.ment[side] = m; this.recalc(); } }
  }
  bestSubFor(side, role) {
    let best = null, bv = -1;
    for (const id of this.L[side].subs) { const p = S.players[id]; const v = effRating(p, role); if (v > bv) { bv = v; best = id; } }
    return best;
  }
  pickW(side, table) { return wpick(this.onPitch(side).filter(s => s.role !== 'GOL'), s => (table[s.role] || 0.2)); }
  step() {
    if (this.done) return null;
    this.min++;
    const H = this.S.h, A = this.S.a;
    const homeAdv = this.opt.neutral ? 0 : 0.03;
    const ph = clamp(H.mid / (H.mid + A.mid) + homeAdv, 0.2, 0.8);
    const side = chance(ph) ? 'h' : 'a', opp = side === 'h' ? 'a' : 'h';
    const T = this.S[side], D = this.S[opp];
    this.st[side].pos++;
    const dir = side === 'h' ? 1 : -1, X = v => side === 'h' ? v : 1 - v;
    const frame = { m: this.min, side, path: [], ev: null };
    const midY = () => rf(0.2, 0.8);
    frame.path.push([X(rf(0.3, 0.5)), midY()], [X(rf(0.45, 0.6)), midY()]);
    // fadiga
    for (const sd of ['h', 'a']) for (const s of this.onPitch(sd)) { const p = S.players[s.pid]; p.fit = clamp(p.fit - 0.26 * (1.25 - p.a.res / 20 * 0.6) * (this.press[sd] > 1 ? 1.25 : this.press[sd] < 1 ? 0.85 : 1), 0, 100); }
    if (this.min % 5 === 0) this.recalc();
    const tName = this.club(side).short;
    const lead = this.score[side] - this.score[opp]; // com o jogo resolvido, quem vence tira o pé
    const pChance = 0.2 * Math.pow(T.att / D.def, 1.35) * (1 + 0.06 * this.ment[side]) * (this.press[side] > 1 ? 1.05 : 1) * (lead >= 3 ? Math.pow(0.55, lead - 2) : 1);
    if (chance(pChance)) {
      const shS = this.pickW(side, { ATA: 5, PON: 3, MEI: 2.2, VOL: 1, LAT: 0.6, ZAG: 0.5 }) || this.onPitch(side)[0];
      const shooter = S.players[shS.pid];
      const assS = this.pickW(side, { MEI: 4, PON: 3, LAT: 2, ATA: 2, VOL: 1.5, ZAG: 0.3 });
      const assister = assS && assS.pid !== shooter.id ? S.players[assS.pid] : null;
      const k = this.keeper(opp);
      frame.path.push([X(0.74), rf(0.2, 0.8)], [X(rf(0.82, 0.9)), rf(0.32, 0.68)]);
      this.st[side].sh++;
      const q = shooter.a.fin * 0.7 + shooter.a.dri * 0.15 + shooter.a.det * 0.15;
      const kq = k ? (k.a.ref * 0.75 + k.a.pos * 0.25) * (0.75 + 0.25 * k.fit / 100) : 4;
      const onT = chance(clamp(0.42 + (q - 10) * 0.015, 0.2, 0.7));
      if (onT) {
        this.st[side].ot++;
        if (chance(clamp(0.22 * Math.pow(q / kq, 0.9), 0.06, 0.5))) {
          this.score[side]++;
          this.stat(shooter.id).g++; this.stat(shooter.id).rat += 1.0;
          if (assister) { this.stat(assister.id).as++; this.stat(assister.id).rat += 0.5; }
          if (k) this.stat(k.id).rat -= 0.35;
          frame.path.push([X(1.0), rf(0.42, 0.58)]);
          frame.ev = this.log('goal', side, tx('goal', { p: shooter.n, t: this.club(side).name }) + (assister ? ` (assist. ${assister.n})` : ''), { pid: shooter.id, ast: assister?.id });
        } else {
          if (k) { this.stat(k.id).sv++; this.stat(k.id).rat += 0.25; }
          frame.path.push([X(0.97), rf(0.42, 0.58)]);
          frame.ev = this.log('save', side, tx('save', { p: shooter.n, k: k ? k.n : 'o goleiro' }));
          if (chance(0.35)) { this.st[side].co++; this.corner(side, frame, X); }
        }
      } else {
        frame.path.push([X(1.03), chance(0.5) ? rf(0.15, 0.35) : rf(0.65, 0.85)]);
        frame.ev = this.log('miss', side, tx('miss', { p: shooter.n }));
        if (chance(0.25)) { this.st[side].co++; this.corner(side, frame, X); }
      }
    } else if (chance(0.11)) {
      const fs = this.pickW(opp, { ZAG: 2, VOL: 2.5, LAT: 2, MEI: 1, PON: .6, ATA: .6 });
      if (fs) {
        const fp = S.players[fs.pid]; this.st[opp].fo++;
        frame.ev = this.log('foul', opp, tx('foul', { p: fp.n }));
        const st = this.stat(fp.id);
        if (chance(0.16 + (fp.pers === 4 ? 0.08 : 0))) {
          st.ye++; this.st[opp].ye++; st.rat -= 0.2;
          if (st.ye >= 2 || chance(0.03)) { fs.off = true; st.min1 = this.min; this.st[opp].re++; st.red = true; st.rat -= 1; frame.ev = this.log('red', opp, tx('red', { p: fp.n }), { pid: fp.id }); this.recalc(); }
          else frame.ev = this.log('yellow', opp, tx('yellow', { p: fp.n }), { pid: fp.id });
        }
        if (chance(0.025) && this.onPitch(side).length) { // pênalti
          const tk = this.onPitch(side).map(s => S.players[s.pid]).filter(p => p.pos !== 'GOL').sort((a, b) => b.a.fin - a.a.fin)[0] || S.players[this.onPitch(side)[0]?.pid];
          const k = this.keeper(opp);
          this.log('pen', side, tx('pen', { t: this.club(side).name }));
          frame.path.push([X(0.89), 0.5]);
          this.st[side].sh++; this.st[side].ot++;
          if (chance(clamp(0.74 + (tk.a.fin - 12) * 0.01 - ((k ? k.a.ref : 8) - 12) * 0.01, 0.55, 0.9))) {
            this.score[side]++; this.stat(tk.id).g++; this.stat(tk.id).rat += 0.8; frame.path.push([X(1), 0.45]);
            frame.ev = this.log('goal', side, `GOL de pênalti! ${tk.n} converte.`, { pid: tk.id });
          } else { frame.path.push([X(0.97), 0.5]); if (k) this.stat(k.id).rat += 0.6; frame.ev = this.log('save', side, `${k ? k.n : 'O goleiro'} defende o pênalti de ${tk.n}!`); }
        }
      }
    } else if (chance(0.06)) {
      const ps = this.pickW(side, { MEI: 2, PON: 2, ATA: 1, VOL: 1, LAT: 1 });
      if (ps) this.log('build', side, tx(chance(0.4) ? 'attack' : 'build', { p: S.players[ps.pid].n, t: tName }));
      frame.path.push([X(rf(0.6, 0.72)), midY()]);
    }
    // lesões
    for (const sd of ['h', 'a']) if (chance(0.0018)) {
      const s = pick(this.onPitch(sd)); if (s && !s.injured) { s.injured = true; const p = S.players[s.pid]; p.inj = ri(1, 7); this.log('inj', sd, tx('inj', { p: p.n }), { pid: p.id }); if (sd === this.opt.userSide) this.pendingInj = true; }
    }
    if (this.min % 3 === 0) { this.aiThink('h'); this.aiThink('a'); }
    this.frames.push(frame);
    if (this.min === 45 && !this.extra) { this.half = 2; this.log('ht', null, `Intervalo: ${this.h.short} ${this.score.h} × ${this.score.a} ${this.a.short}`); this.paused = 'ht'; }
    const end = this.extra ? 120 : 90;
    if (this.min >= end) {
      if (this.opt.ko && this.score.h === this.score.a && !this.extra && !this.opt.noExtra) { this.extra = true; this.log('et', null, 'Empate! Vamos para a prorrogação.'); }
      else if (this.opt.ko && this.score.h === this.score.a) { const [ph2, pa2] = penaltyShootout(this.L.h, this.L.a); this.pens = [ph2, pa2]; this.log('pens', null, `Pênaltis: ${this.h.short} ${ph2} × ${pa2} ${this.a.short}`); this.finish(); }
      else this.finish();
    }
    return frame;
  }
  corner(side, frame, X) {
    this.log('corner', side, tx('corner', { t: this.club(side).short }));
    if (chance(0.07)) {
      const hd = S.players[wpick(this.onPitch(side).filter(s => s.role !== 'GOL'), s => S.players[s.pid].a.cab ** 2).pid];
      this.score[side]++; this.stat(hd.id).g++; this.stat(hd.id).rat += 1;
      frame.path.push([X(0.98), 0.1], [X(0.92), 0.5], [X(1), 0.5]);
      frame.ev = this.log('goal', side, `GOL de cabeça! ${hd.n} sobe mais que todo mundo no escanteio!`, { pid: hd.id });
    }
  }
  finish() {
    this.done = true;
    const res = Math.sign(this.score.h - this.score.a);
    for (const side of ['h', 'a']) {
      const r = side === 'h' ? res : -res;
      const conc = side === 'h' ? this.score.a : this.score.h;
      for (const s of this.L[side].slots) if (s.pid) {
        const st = this.stat(s.pid); st.rat += r * 0.35 + rf(-0.5, 0.5);
        if ((s.role === 'GOL' || s.role === 'ZAG') && conc === 0) st.rat += 0.5;
        if (s.role === 'GOL' || s.role === 'ZAG') st.rat -= conc * 0.15;
        st.rat = clamp(Math.round(st.rat * 10) / 10, 3, 10);
      }
    }
    this.log('end', null, `Fim de jogo: ${this.h.name} ${this.score.h} × ${this.score.a} ${this.a.name}${this.pens ? ` (pên. ${this.pens[0]}×${this.pens[1]})` : ''}`);
  }
  winner() { if (this.score.h !== this.score.a) return this.score.h > this.score.a ? 'h' : 'a'; if (this.pens) return this.pens[0] > this.pens[1] ? 'h' : 'a'; return null; }
  applyStats() {
    for (const [pid, st] of Object.entries(this.stats)) {
      const p = S.players[pid]; if (!p) continue;
      p.apps++; p.gls += st.g; p.ast += st.as; p.rat.push(st.rat); if (p.rat.length > 10) p.rat.shift();
      if (st.ye) { p.yel += st.ye; if (p.yel >= 3) { p.sus = 1; p.yel = 0; } }
      if (st.red) p.sus = 2;
    }
  }
}
