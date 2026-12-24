// Teclado, mouse, toque e controle, reduzidos às mesmas intenções. `fonte` diz qual foi o último usado.
import { marcaPad } from './ui-base.js';

const BOTOES = { 0: 'pulo', 1: 'solta', 2: 'age', 3: 'fareja', 4: 'camera', 5: 'corre', 6: 'golpe', 7: 'corre', 8: 'mapa', 9: 'menu', 10: 'corre', 12: 'chama', 13: 'vara' }, morto = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84;
export class Entrada {
  constructor(tela) {
    this.k = new Set(); this.x = this.y = 0; this.gx = this.gy = 0; this.roda = 0; this.apertou = new Set(); this.toque = matchMedia('(pointer: coarse)').matches; this.dedo = this.toque; this.novos = new Set(); this.pad = null; this.alterna = false; this.ligado = false; this.vib = true; this.canhoto = false; this.sens = 1; this.inv = 1; this.ativo = false; this.tela = tela; this.trava = false; this.st = [0, 0]; this.seg = new Set(); this.semCam = 0;
    const M = { KeyW: 'cima', ArrowUp: 'cima', KeyS: 'baixo', ArrowDown: 'baixo', KeyA: 'esq', ArrowLeft: 'esq', KeyD: 'dir', ArrowRight: 'dir', ShiftLeft: 'corre', ShiftRight: 'corre', Space: 'pulo', KeyE: 'age', Enter: 'age', KeyQ: 'fareja', KeyC: 'solta', KeyM: 'mapa', Tab: 'mapa', KeyR: 'luneta', KeyH: 'foto', KeyF: 'camera', KeyG: 'chama', KeyV: 'vara', KeyT: 'golpe', Escape: 'menu', KeyP: 'menu' };
    this.usa(this.toque ? 'toque' : 'teclado');
    // quem está com menu aberto cuida das teclas em foco.js; aqui só chega o que é do jogo
    addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) this.usa('teclado'); }, true); addEventListener('pointerdown', e => this.usa(e.pointerType === 'touch' ? 'toque' : 'teclado'), true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) this.usa('teclado'); }, { passive: true });
    addEventListener('gamepadconnected', e => { marcaPad(e.gamepad.id); this.aoControle?.(true); }); addEventListener('gamepaddisconnected', () => { this.aoControle?.(false); });
    addEventListener('keydown', e => { const a = M[e.code]; if (!this.ativo || !a || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input,select')) return; if (e.code !== 'Escape') e.preventDefault(); if (!e.repeat) this.apertou.add(a); this.k.add(a); });
    addEventListener('keyup', e => { const a = M[e.code]; if (a) this.k.delete(a); }); addEventListener('blur', () => { this.k.clear(); this.seg.clear(); });
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && document.body.classList.contains('cine')) this.apertou.add('clique'); });
    let arr = null; tela.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || !this.ativo) return; if (!document.pointerLockElement) { try { const p = tela.requestPointerLock?.(); p?.catch?.(() => { }); } catch { } } else if (e.button === 0) { this.apertou.add('clique'); this.k.add('golpe'); this.rato = 1; } arr = [e.clientX, e.clientY]; });
    addEventListener('pointerup', () => { arr = null; if (this.rato) { this.rato = 0; this.k.delete('golpe'); } }); addEventListener('mousemove', e => { if (!this.ativo) return; if (document.pointerLockElement === tela) { if (!this.trava || this.salto) { if (this.trava) this.salto = false; return; } this.gx += e.movementX * .0023; this.gy += e.movementY * .0023; this.semCam = 0; } else if (arr) { this.gx += (e.clientX - arr[0]) * .005; this.gy += (e.clientY - arr[1]) * .005; arr = [e.clientX, e.clientY]; this.semCam = 0; } });
    document.addEventListener('pointerlockchange', () => { const t = document.pointerLockElement === tela; if (this.trava && !t && this.ativo) this.aoSoltar?.(); this.trava = this.salto = t; });
    tela.addEventListener('wheel', e => { e.preventDefault(); if (this.ativo) this.roda += Math.sign(e.deltaY); }, { passive: false }); tela.addEventListener('contextmenu', e => e.preventDefault());
    // toque: metade esquerda anda, direita olha
    const est = document.getElementById('estica'), bol = est?.firstElementChild; let tA = null, tC = null, o = [0, 0], u = [0, 0];
    tela.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || !this.ativo) return; tela.setPointerCapture?.(e.pointerId); if ((this.canhoto ? e.clientX > innerWidth * .58 : e.clientX < innerWidth * .42) && tA == null) { tA = e.pointerId; o = [e.clientX, e.clientY]; if (est) { est.style.left = o[0] + 'px'; est.style.top = o[1] + 'px'; est.classList.add('on'); } } else if (tC == null) { tC = e.pointerId; u = [e.clientX, e.clientY]; } });
    const R = 52; tela.addEventListener('pointermove', e => { if (e.pointerId === tA) { let x = (e.clientX - o[0]) / R, y = (e.clientY - o[1]) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } this.st = [x, -y]; if (bol) bol.style.transform = `translate(${x * R}px,${y * R}px)`; } if (e.pointerId === tC) { this.gx += (e.clientX - u[0]) * .0062; this.gy += (e.clientY - u[1]) * .0055; u = [e.clientX, e.clientY]; this.semCam = 0; } });
    const fim = e => { if (e.pointerId === tA) { tA = null; this.st = [0, 0]; est?.classList.remove('on'); if (bol) bol.style.transform = ''; } if (e.pointerId === tC) tC = null; }; tela.addEventListener('pointerup', fim); tela.addEventListener('pointercancel', fim);
    for (const b of document.querySelectorAll('[data-b]')) { b.addEventListener('pointerdown', e => { e.preventDefault(); this.apertou.add(b.dataset.b); this.seg.add(b.dataset.b); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => this.seg.delete(b.dataset.b)); }
    this.pb = [];
  }
  // troca o aparelho em uso e avisa a interface, que refaz os nomes dos botões
  usa(f) { if (f === 'toque') this.dedo = true; if (this.fonte === f) return; this.fonte = f; this.toque = f === 'toque'; const C = document.body; C.dataset.entrada = f; C.classList.toggle('toque', this.toque); if (this.dedo) C.classList.add('dedo'); this.aoTrocar?.(f); }
  vibra(ms = 120, forte = .6, fraco = .4) { if (!this.vib) return; if (this.fonte === 'controle') this.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: forte, weakMagnitude: fraco })?.catch?.(() => { }); else if (this.fonte === 'toque') try { navigator.vibrate?.(Math.min(60, ms * .3)); } catch { } }
  tem(a) { if (a === 'corre' && this.alterna) return this.ligado; return this.k.has(a) || this.seg.has(a) || (this.ps && this.ps.has(a)); }
  foi(a) { return this.apertou.has(a); }
  le(dt) {
    this.semCam += dt; let x = (this.k.has('dir') ? 1 : 0) - (this.k.has('esq') ? 1 : 0), y = (this.k.has('cima') ? 1 : 0) - (this.k.has('baixo') ? 1 : 0); const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } if (this.st[0] || this.st[1]) { [x, y] = this.st; } this.ps = null; this.novos.clear();
    const g = this.pad = [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.mapping === 'standard') || null; if (g) {
      for (let i = 0; i < g.buttons.length; i++) { const on = g.buttons[i].pressed; if (on && !this.pb[i]) this.novos.add(i); this.pb[i] = on; } if (this.novos.size || g.axes.some(v => Math.abs(v) > .4)) { if (this.fonte !== 'controle') marcaPad(g.id || ''); this.usa('controle'); }
      // ps existe só com o controle na mão: a câmera gira sozinha para quem não está no mouse
      if (this.fonte === 'controle') this.ps = new Set(); for (const i in BOTOES) { if (this.ps && this.pb[i]) this.ps.add(BOTOES[i]); if (this.novos.has(+i)) this.apertou.add(BOTOES[i]); } const gx = morto(g.axes[0]), gy = -morto(g.axes[1]); if (gx || gy) { x = gx; y = gy; } if (this.ativo) { const cx = morto(g.axes[2]), cy = morto(g.axes[3]); if (cx || cy) { this.gx += cx * dt * 2.9; this.gy += cy * dt * 2.1; this.semCam = 0; } this.roda += (this.novos.has(14) ? -1 : 0) + (this.novos.has(15) ? 1 : 0); }
    }
    // correr com um toque só: liga e desliga, e apaga sozinho quando se para
    if (this.alterna) { if (this.apertou.has('corre')) this.ligado = !this.ligado; this.par = x || y ? 0 : (this.par || 0) + dt; if (this.par > .5) this.ligado = false; }
    this.x = x; this.y = y; return this;
  }
  fim() { this.apertou.clear(); this.gx = this.gy = 0; this.roda = 0; }
}
