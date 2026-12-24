// Teclado, mouse, toque e controle viram as mesmas ações.
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump', ShiftLeft: 'run', ShiftRight: 'run', KeyF: 'fly', KeyE: 'use', Enter: 'use', KeyQ: 'dash', KeyR: 'solar', KeyJ: 'atk', KeyK: 'block', KeyC: 'sink', ControlLeft: 'sink', KeyM: 'map', Tab: 'map', Escape: 'pause', KeyP: 'pause' };
export class Input {
  constructor(el) {
    this.el = el; this.h = {}; this.p = {}; this.look = { x: 0, y: 0 }; this.stick = { x: 0, y: 0 }; this.zoom = 0; this.touch = false; this.locked = false; this.sens = 1; this.on = false;
    addEventListener('keydown', e => { const a = KEYS[e.code]; if (!a || e.target.matches?.('input,button,select') && ['use', 'jump'].includes(a) && !this.on) return; if (this.on || a === 'pause' || a === 'map') e.preventDefault(); if (!e.repeat) this.press(a); });
    addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) this.h[a] = false; });
    addEventListener('blur', () => { this.h = {}; });
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === el; if (was && !this.locked && this.on) this.onUnlock?.(); });
    let drag = null;
    el.addEventListener('mousedown', e => { if (!this.on) return; if (!this.locked) this.lock(); if (e.button === 2) this.press('block'); else if (this.locked) this.press('atk'); drag = { x: e.clientX, y: e.clientY, m: 0, b: e.button }; });
    addEventListener('mouseup', e => { if (e.button === 2) this.h.block = false; else { if (this.on && drag && !this.locked && drag.m < 5) this.press('atk'); this.h.atk = false; } drag = null; });
    addEventListener('mousemove', e => { if (!this.on) return; if (this.locked) { this.look.x += e.movementX * .0023 * this.sens; this.look.y += e.movementY * .0021 * this.sens; } else if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); this.look.x += dx * .005 * this.sens; this.look.y += dy * .0045 * this.sens; } });
    el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('wheel', e => { this.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  }
  lock() { try { const p = this.el.requestPointerLock?.(); p?.catch?.(() => { }); } catch { } }
  unlock() { try { document.exitPointerLock?.(); } catch { } }
  press(a) { this.h[a] = true; this.p[a] = true; }
  hit(a) { const v = this.p[a]; this.p[a] = false; return !!v; }
  held(a) { return !!this.h[a]; }
  move() { let x = (this.h.right ? 1 : 0) - (this.h.left ? 1 : 0) + this.stick.x, y = (this.h.up ? 1 : 0) - (this.h.down ? 1 : 0) + this.stick.y; const l = Math.hypot(x, y); return l > 1 ? { x: x / l, y: y / l } : { x, y }; }
  // toque: polegar esquerdo anda, direito olha, botões do HUD agem
  bindTouch(pad, nub, buttons) {
    const go = () => { if (this.touch) return; this.touch = true; document.documentElement.classList.add('touch'); }; let mv = null, lk = null; if (matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints) go();
    const drop = () => { mv = lk = null; this.stick.x = this.stick.y = 0; this.h.run = false; pad.classList.remove('on'); nub.style.transform = ''; }; addEventListener('blur', drop); document.addEventListener('visibilitychange', drop);
    this.el.addEventListener('touchstart', e => { go(); e.preventDefault(); const has = k => [...e.touches].some(t => t.identifier === k.id); if (mv && !has(mv)) drop(); if (lk && !has(lk)) lk = null; for (const t of e.changedTouches) { if (t.clientX < innerWidth * .45 && !mv) { mv = { id: t.identifier, x: t.clientX, y: t.clientY }; pad.style.left = t.clientX + 'px'; pad.style.top = t.clientY + 'px'; pad.classList.add('on'); } else if (!lk) lk = { id: t.identifier, x: t.clientX, y: t.clientY }; } }, { passive: false });
    this.el.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { if (mv?.id === t.identifier) { let x = (t.clientX - mv.x) / 52, y = (t.clientY - mv.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stick.x = x; this.stick.y = -y; this.h.run = l > 1.5; nub.style.transform = `translate(${x * 34}px,${y * 34}px)`; } if (lk?.id === t.identifier) { this.look.x += (t.clientX - lk.x) * .0052 * this.sens; this.look.y += (t.clientY - lk.y) * .0042 * this.sens; lk.x = t.clientX; lk.y = t.clientY; } } }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { if (mv?.id === t.identifier) { mv = null; this.stick.x = this.stick.y = 0; this.h.run = false; pad.classList.remove('on'); nub.style.transform = ''; } if (lk?.id === t.identifier) lk = null; } }; this.el.addEventListener('touchend', end); this.el.addEventListener('touchcancel', end);
    for (const b of buttons) { const a = b.dataset.act; b.addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType === 'touch') go(); this.press(a); }); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(x, () => { this.h[a] = false; }); }
  }
  pad() { // controle
    const g = navigator.getGamepads?.()?.find?.(x => x && x.connected); if (!g) { return; } const d = v => Math.abs(v) < .16 ? 0 : v; const ax = g.axes.map(d); if (ax.some(Boolean) || this._gp) { this.stick.x = ax[0]; this.stick.y = -ax[1]; this._gp = ax[0] || ax[1]; } this.look.x += (ax[2] || 0) * .045 * this.sens; this.look.y += (ax[3] || 0) * .035 * this.sens;
    const M = { 0: 'jump', 1: 'sink', 2: 'atk', 3: 'fly', 4: 'dash', 5: 'use', 6: 'block', 7: 'run', 8: 'map', 9: 'pause', 11: 'solar' }; this.gb ||= {}; for (const i in M) { const v = g.buttons[i]?.pressed; if (v && !this.gb[i]) this.press(M[i]); if (!v && this.gb[i]) this.h[M[i]] = false; this.gb[i] = v; }
  }
  flush() { this.p = {}; this.look.x = this.look.y = 0; this.zoom = 0; }
}
