// Menus pelo teclado e pelo controle: acha a camada de cima, anda entre os botões visíveis dela, confirma e volta.
import { $, tecla, fonte } from './ui-base.js';
import { clamp } from './ruido.js';

const ITENS = 'button:not(:disabled),select,input,summary,a[href]', C = document.body, DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, morto = v => Math.abs(v) < .2 ? 0 : v;
const visivel = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

export class Foco {
  constructor(m) { // ui, jogo, E, som
    Object.assign(this, m); this.ch = ''; this.t0 = this.tc = 0; this.mem = new Map(); this.seg = new Set(); this.dk = ''; this.tr = 0; this.mira = document.createElement('i'); this.mira.id = 'mira';
    addEventListener('keydown', e => this.aperta(e), true); addEventListener('keyup', e => this.seg.delete(e.code), true); addEventListener('blur', () => this.seg.clear());
    addEventListener('pointerdown', () => C.classList.remove('foco'), true); addEventListener('pointermove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) C.classList.remove('foco'); }, { passive: true });
    addEventListener('focusin', e => { if (this.c?.contains(e.target)) this.ult = e.target; });
  }
  // ---------- que camada está por cima
  camada() { const v = q => { const e = $(q); return e && !e.hidden ? e : null; }, f = v('#fala'); return v('#confirma') || v('#pergaminho') || v('#loja') || v('#painel') || (f?.querySelector('button') ? f : null) || (C.classList.contains('inicio') && !$('#botoes').classList.contains('espera') ? $('#titulo') : null); }
  get aba() { return this.c?.id === 'painel' ? $('#painel nav [aria-current]')?.dataset.aba : ''; }
  itens(c) { return [...c.querySelectorAll(ITENS)].filter(visivel); }
  // camada nova recebe o foco no botão principal; ao voltar para uma de baixo, o foco volta para onde estava
  olha() {
    const c = this.c = this.camada(), ch = c ? `${c.id} ${this.aba} ${c.id === 'fala' ? this.ui.fl?.txt : ''}` : ''; if (ch !== this.ch) { if (this.ch && this.ult?.isConnected) this.mem.set(this.ch, this.ult); if (ch.split(' ')[0] !== this.ch.split(' ')[0]) this.tc = performance.now(); this.ch = ch; this.t0 = performance.now(); this.ult = null; this.seg.clear(); if (!c) { this.mem.clear(); if (document.activeElement !== C) document.activeElement?.blur?.(); } else if (fonte() !== 'toque') { const m = this.mem.get(ch); this.foca(m && m.isConnected && visivel(m) ? m : this.entrada(c), false); } this.dica(); }
    // a tela foi redesenhada por baixo do foco: pega o vizinho mais próximo do lugar em que ele estava
    else if (c && fonte() !== 'toque' && !c.contains(document.activeElement)) this.foca(this.perto(c), false); else if (c && document.activeElement !== C) { const r = document.activeElement.getBoundingClientRect(); this.lug = [r.left + r.width / 2, r.top + r.height / 2]; }
    if (fonte() !== this.fo) { this.fo = fonte(); this.dica(); } return c;
  }
  entrada(c) { const q = { confirma: '.nao', loja: 'li button:not(:disabled)', painel: { pausa: '#continua', ajustes: '#abaajustes [aria-pressed=true]' }[this.aba] || 'nav [aria-current]' }[c.id]; const e = q && c.querySelector(q); return e && visivel(e) ? e : this.itens(c)[0]; }
  perto(c) { const [x, y] = this.lug || [0, 0]; return this.itens(c).map(e => { const r = e.getBoundingClientRect(); return [Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y), e]; }).sort((a, b) => a[0] - b[0])[0]?.[1]; }
  foca(e, som = true) { if (!e) return; e.focus({ preventScroll: true }); if (!e.closest('nav')) (e.closest('.lin') || e).scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (som) this.som.toca('letra', { f: 620 });
    // na vendinha, a mercadoria em foco responde como se o mouse passasse por cima
    const li = e.closest('#loja li'), q = { pointerType: 'mouse' }; if (li !== this.li) { this.li?.onpointerleave?.(q); this.li = li; li?.onpointerenter?.(q); }
  }
  // ---------- andar entre os botões
  move(c, dx, dy) {
    const a = document.activeElement, L = this.itens(c); if (!L.includes(a)) { this.foca(this.perto(c)); return; } if (a.type === 'range' && dx) { dx > 0 ? a.stepUp() : a.stepDown(); a.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const r = a.getBoundingClientRect(), S = this.rolo(c); let m = null, mn = 1e9; for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), ao = dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : (dy > 0 ? q.top - r.bottom : r.top - q.bottom), lado = dx ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), meio = dx ? Math.abs(q.top + q.bottom - r.top - r.bottom) : Math.abs(q.left + q.right - r.left - r.right); if (ao < -8) continue; const n = Math.max(0, ao) + 2.5 * lado + .12 * meio; if (n < mn) { mn = n; m = e; } }
    // texto comprido entre dois botões: rola antes de pular para longe
    if (dy && S && S.scrollHeight > S.clientHeight + 2) { const s = S.getBoundingClientRect(), dentro = m && S.contains(m), q = m?.getBoundingClientRect(), longe = !m || (dentro ? (dy > 0 ? q.top - s.bottom : s.top - q.bottom) > 0 && mn > s.height * .3 : S.contains(a) && dy < 0 && S.scrollTop > 0), resta = dy > 0 ? S.scrollHeight - S.clientHeight - S.scrollTop > 2 : S.scrollTop > 0; if (longe && resta) { this.rola(S, dy * s.height * .35); return; } }
    if (m) this.foca(m);
  }
  rolo(c) { return c.id === 'painel' ? c.querySelector(':scope>div.on') : c.id === 'loja' ? c.querySelector('.balcao,ul') : null; }
  rola(S, d) { S?.scrollBy({ top: d, behavior: C.classList.contains('calmo') ? 'auto' : 'smooth' }); }
  tab(c, d) { const L = this.itens(c), i = L.indexOf(document.activeElement); this.foca(L[(i + d + L.length) % L.length]); }
  troca(d) { if (this.c?.id !== 'painel') return; const L = this.aba === 'pausa' ? ['pausa', C.classList.contains('so') ? 'ajustes' : 'mapa'] : [...document.querySelectorAll('#painel nav [data-aba]')].filter(visivel).map(b => b.dataset.aba), i = L.indexOf(this.aba) + d; if (L[i]) this.ui.abre(L[i]); }
  // ---------- confirmar e voltar
  confirma(c) {
    // o aperto que terminou o texto da fala não pode aceitar a proposta sem querer
    if (performance.now() - this.t0 < (c.id === 'fala' ? 300 : 120)) return; const a = document.activeElement; if (c.id === 'pergaminho' && !this.itens(c).length) { c.click(); return; }
    if (this.aba === 'mapa' && !$('#ficha').contains(a) && (a === C || a.matches('[aria-current]') || a.id === 'mapa')) { const r = $('#mapa').getBoundingClientRect(); this.ui.clica({ type: 'pointerup', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); const b = $('#ficha:not([hidden]) button:not(.sai)') || $('#ficha:not([hidden]) button'); if (b) this.foca(b, false); return; }
    if (c.contains(a) && a.matches(ITENS)) a.click();
  }
  volta(c, tudo) { // o Esc que soltou o mouse e abriu a pausa pode chegar em dobro: aperta() espera um instante
    switch (c.id) { case 'confirma': c.querySelector('.nao').click(); break; case 'pergaminho': (c.querySelector('.sai') || c).click(); break; case 'loja': c.querySelector('.sai').click(); break; case 'fala': this.foca(this.itens(c).at(-1)); break;
      case 'painel': { const f = $('#ficha'); if (!tudo && this.aba === 'mapa' && !f.hidden) { this.ui.fechaFicha?.(); f.hidden = true; this.ui.mapa(); this.foca($('#painel nav [aria-current]'), false); } else if (!tudo && this.ui.raiz === 'pausa' && this.aba !== 'pausa') this.ui.abre('pausa'); else this.ui.fecha(); } }
  }
  // ---------- teclado
  aperta(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const c = this.olha(); if (!c) return; const k = e.code, id = c.id, mapa = this.aba === 'mapa', naFicha = $('#ficha')?.contains(document.activeElement); let usou = true;
    if (DIR[k]) { if (mapa && !naFicha) this.seg.add(k); else this.move(c, ...DIR[k]); } else if (k === 'Tab') this.tab(c, e.shiftKey ? -1 : 1); else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || (k === 'KeyE' && id !== 'painel')) { if (!e.repeat) this.confirma(c); }
    else if (k === 'Escape' || k === 'Backspace') { if (!e.repeat && performance.now() - this.tc > 250) this.volta(c); } else if (id === 'painel' && (k === 'KeyQ' || k === 'KeyE')) this.troca(k === 'KeyQ' ? -1 : 1); else if (id === 'painel' && (k === 'KeyM' || k === 'KeyP') && !C.classList.contains('inicio')) { if (!e.repeat) this.volta(c, true); }
    else if (k === 'PageDown' || k === 'PageUp') this.rola(this.rolo(c), (k === 'PageDown' ? .8 : -.8) * innerHeight); else if (mapa && /^(Equal|Minus|Numpad(Add|Subtract))$/.test(k)) this.seg.add(k); else usou = false;
    if (usou) { e.preventDefault(); e.stopPropagation(); C.classList.add('foco'); }
  }
  // ---------- por quadro: controle, com repetição enquanto se segura, e o mapa que desliza
  passo(dt) {
    const c = this.olha(); if (!c) return; const E = this.E, g = E.fonte === 'controle' ? E.pad : null, mapa = this.aba === 'mapa', N = E.novos; let px = 0, py = 0, z = 0; for (const k of this.seg) { if (DIR[k]) { px += DIR[k][0]; py += DIR[k][1]; } else z += /Equal|Add/.test(k) ? 1 : -1; }
    if (g) {
      C.classList.add('foco'); const b = i => g.buttons[i]?.pressed ? 1 : 0, [lx, ly, rx, ry] = g.axes.map(morto); let dx = b(15) - b(14), dy = b(13) - b(12); if (dx && dy) dy = 0; if (!dx && !dy && !mapa && Math.max(Math.abs(lx), Math.abs(ly)) > .55) Math.abs(lx) > Math.abs(ly) ? dx = Math.sign(lx) : dy = Math.sign(ly);
      const dk = `${dx},${dy}`; if (dk !== this.dk) { this.dk = dk; this.tr = .38; if (dx || dy) this.move(c, dx, dy); } else if ((dx || dy) && (this.tr -= dt) <= 0) { this.tr = document.activeElement?.type === 'range' ? .06 : .14; this.move(c, dx, dy); }
      if (mapa) { px += lx + rx; py += ly + ry; z += (g.buttons[7]?.value || 0) - (g.buttons[6]?.value || 0); } else if (ry) { const S = this.rolo(c); if (S) S.scrollTop += ry * dt * 1100; }
      if (N.has(0) || (N.has(2) && c.id !== 'painel')) this.confirma(c); else if (N.has(1)) this.volta(c); else if (N.has(9) || N.has(8)) { if (['painel', 'loja', 'pergaminho'].includes(c.id)) this.volta(c, true); } else if (N.has(4)) this.troca(-1); else if (N.has(5)) this.troca(1);
      // o jogo não ouve o mesmo aperto
      if (N.size) { N.clear(); E.apertou.clear(); }
    }
    if (mapa && (px || py || z)) { const v = this.ui.vista; if (document.activeElement?.closest('#abamapa')) this.foca($('#painel nav [aria-current]'), false); $('#ficha').hidden || this.ui.fechaFicha?.(); this.ui.voo = 0; v.k = clamp(v.k * Math.exp(z * dt * 1.6), .14, 1.9); v.x += px * dt * 560 / v.k; v.z += py * dt * 560 / v.k; this.ui.mapa(); }
    if (mapa) { if (!this.mira.isConnected) $('#abamapa').append(this.mira); const m = $('#mapa'); this.mira.style.cssText = `left:${m.offsetLeft + m.offsetWidth / 2}px;top:${m.offsetTop + m.offsetHeight / 2}px`; }
  }
  // ---------- lembrete dos botões
  dica() {
    const A = $('#ajuda'), c = this.c, f = fonte(); if (!c || f === 'toque') { A.hidden = true; return; } const p = f === 'controle', set = p ? 'Direcional' : 'Setas', L = { titulo: [[set, 'escolher'], ['Enter', 'confirmar']], confirma: [[set, 'escolher'], ['Enter', 'confirmar'], ['Voltar', 'deixar como está']], loja: [[set, 'escolher'], ['Enter', 'comprar ou usar'], ['Voltar', 'sair']], pergaminho: [['Enter', 'guardar']] }[c.id] || { pausa: [[set, 'escolher'], ['Enter', 'abrir'], ['Voltar', 'continuar']], mapa: [[p ? 'W A S D' : 'Setas', 'mover'], [p ? 'LT RT' : '+ −', 'aproximar'], ['Enter', 'marcar'], ['Voltar', 'voltar']] }[this.aba] || [['Abas', 'trocar de aba'], [set, 'escolher'], ['Voltar', 'voltar']];
    A.dataset.em = c.id; A.dataset.aba = this.aba || ''; A.hidden = false; A.innerHTML = L.map(([k, t]) => `<span><kbd>${tecla(k) || k}</kbd>${t}</span>`).join('');
  }
}
