// Teclado, mouse, toque e controle, reduzidos às mesmas intenções.
export class Entrada {
  constructor(tela) {
    this.k = new Set(); this.x = this.y = 0; this.gx = this.gy = 0; this.roda = 0; this.apertou = new Set(); this.toque = matchMedia('(pointer: coarse)').matches; this.sens = 1; this.inv = 1; this.ativo = false; this.tela = tela; this.trava = false; this.st = [0, 0]; this.seg = new Set(); this.semCam = 0;
    const M = { KeyW: 'cima', ArrowUp: 'cima', KeyS: 'baixo', ArrowDown: 'baixo', KeyA: 'esq', ArrowLeft: 'esq', KeyD: 'dir', ArrowRight: 'dir', ShiftLeft: 'corre', ShiftRight: 'corre', Space: 'pulo', KeyE: 'age', Enter: 'age', KeyQ: 'fareja', KeyC: 'solta', KeyM: 'mapa', Tab: 'mapa', KeyR: 'luneta', KeyH: 'foto', KeyF: 'camera', KeyG: 'chama', KeyV: 'vara', KeyT: 'golpe', Escape: 'menu', KeyP: 'menu' };
    addEventListener('keydown', e => { const a = M[e.code]; if (!a || e.target.matches?.('input,select')) return; if (e.target.matches?.('button') && (e.code === 'Enter' || e.code === 'Space')) return; if (e.code !== 'Escape') e.preventDefault(); if (!e.repeat) this.apertou.add(a); this.k.add(a); });
    addEventListener('keyup', e => { const a = M[e.code]; if (a) this.k.delete(a); }); addEventListener('blur', () => { this.k.clear(); this.seg.clear(); });
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && document.body.classList.contains('cine')) this.apertou.add('clique'); });
    let arr = null; tela.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || !this.ativo) return; if (!document.pointerLockElement) { try { const p = tela.requestPointerLock?.(); p?.catch?.(() => { }); } catch { } } else if (e.button === 0) this.apertou.add('clique'); arr = [e.clientX, e.clientY]; });
    addEventListener('pointerup', () => arr = null); addEventListener('mousemove', e => { if (!this.ativo) return; if (document.pointerLockElement === tela) { this.gx += e.movementX * .0023; this.gy += e.movementY * .0023; this.semCam = 0; } else if (arr) { this.gx += (e.clientX - arr[0]) * .005; this.gy += (e.clientY - arr[1]) * .005; arr = [e.clientX, e.clientY]; this.semCam = 0; } });
    document.addEventListener('pointerlockchange', () => { const t = document.pointerLockElement === tela; if (this.trava && !t && this.ativo) this.aoSoltar?.(); this.trava = t; });
    tela.addEventListener('wheel', e => { e.preventDefault(); if (this.ativo) this.roda += Math.sign(e.deltaY); }, { passive: false }); tela.addEventListener('contextmenu', e => e.preventDefault());
    // toque: metade esquerda anda, direita olha
    const est = document.getElementById('estica'), bol = est?.firstElementChild; let tA = null, tC = null, o = [0, 0], u = [0, 0];
    tela.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || !this.ativo) return; this.toque = true; document.body.classList.add('toque'); tela.setPointerCapture?.(e.pointerId); if (e.clientX < innerWidth * .42 && tA == null) { tA = e.pointerId; o = [e.clientX, e.clientY]; if (est) { est.style.left = o[0] + 'px'; est.style.top = o[1] + 'px'; est.classList.add('on'); } } else if (tC == null) { tC = e.pointerId; u = [e.clientX, e.clientY]; } });
    const R = 52; tela.addEventListener('pointermove', e => { if (e.pointerId === tA) { let x = (e.clientX - o[0]) / R, y = (e.clientY - o[1]) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } this.st = [x, -y]; if (bol) bol.style.transform = `translate(${x * R}px,${y * R}px)`; } if (e.pointerId === tC) { this.gx += (e.clientX - u[0]) * .0062; this.gy += (e.clientY - u[1]) * .0055; u = [e.clientX, e.clientY]; this.semCam = 0; } });
    const fim = e => { if (e.pointerId === tA) { tA = null; this.st = [0, 0]; est?.classList.remove('on'); if (bol) bol.style.transform = ''; } if (e.pointerId === tC) tC = null; }; tela.addEventListener('pointerup', fim); tela.addEventListener('pointercancel', fim);
    for (const b of document.querySelectorAll('[data-b]')) { b.addEventListener('pointerdown', e => { e.preventDefault(); this.apertou.add(b.dataset.b); this.seg.add(b.dataset.b); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => this.seg.delete(b.dataset.b)); }
    this.pb = [];
  }
  tem(a) { return this.k.has(a) || this.seg.has(a) || (this.ps && this.ps.has(a)); }
  foi(a) { return this.apertou.has(a); }
  le(dt) {
    this.semCam += dt; let x = (this.k.has('dir') ? 1 : 0) - (this.k.has('esq') ? 1 : 0), y = (this.k.has('cima') ? 1 : 0) - (this.k.has('baixo') ? 1 : 0); const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } if (this.st[0] || this.st[1]) { [x, y] = this.st; } this.ps = null;
    const g = [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.mapping === 'standard'); if (g) { const z = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84; const gx = z(g.axes[0]), gy = -z(g.axes[1]); if (gx || gy) { x = gx; y = gy; } const cx = z(g.axes[2]), cy = z(g.axes[3]); if (cx || cy) { this.gx += cx * dt * 2.9; this.gy += cy * dt * 2.1; this.semCam = 0; } this.ps = new Set(); const B = { 6: 'golpe', 4: 'camera', 12: 'chama', 13: 'vara', 0: 'pulo', 1: 'solta', 2: 'age', 3: 'fareja', 5: 'corre', 7: 'corre', 8: 'mapa', 9: 'menu', 10: 'corre' }; for (const i in B) { const on = g.buttons[i]?.pressed; if (on) { this.ps.add(B[i]); if (!this.pb[i]) this.apertou.add(B[i]); } this.pb[i] = on; } }
    this.x = x; this.y = y; return this;
  }
  fim() { this.apertou.clear(); this.gx = this.gy = 0; this.roda = 0; }
}
