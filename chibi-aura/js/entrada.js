// Teclado, mouse e toque viram os mesmos comandos.
const T = { KeyW: 'cima', ArrowUp: 'cima', KeyS: 'baixo', ArrowDown: 'baixo', KeyA: 'esq', ArrowLeft: 'esq', KeyD: 'dir', ArrowRight: 'dir', KeyJ: 'soco', KeyK: 'tiro', KeyL: 'carga', KeyI: 'especial', KeyU: 'defesa', ShiftLeft: 'dash', ShiftRight: 'dash', Space: 'pulo', KeyE: 'acao', KeyQ: 'troca' };
export const seg = {}, novo = {}; export const eixo = { x: 0, y: 0 }, giro = { x: 0, y: 0 }; const manche = { x: 0, y: 0 };
export const toque = matchMedia('(pointer: coarse)').matches; let ativo = () => false, pausa = () => {};
const baixa = (a) => { if (!seg[a]) novo[a] = true; seg[a] = true; }, solta = (a) => { seg[a] = false; };
export function limpa() { for (const k in seg) seg[k] = false; for (const k in novo) novo[k] = false; manche.x = manche.y = giro.x = giro.y = 0; }
export function fimQuadro() { for (const k in novo) novo[k] = false; giro.x = giro.y = 0; }
export function leEixo() { eixo.x = manche.x + (seg.dir ? 1 : 0) - (seg.esq ? 1 : 0); eixo.y = manche.y + (seg.cima ? 1 : 0) - (seg.baixo ? 1 : 0); const l = Math.hypot(eixo.x, eixo.y); if (l > 1) { eixo.x /= l; eixo.y /= l; } }
export function liga(tela, cbAtivo, cbPausa) {
  ativo = cbAtivo; pausa = cbPausa;
  addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) pausa(); return; } if (!ativo()) return; const a = T[e.code]; if (a) { e.preventDefault(); baixa(a); } });
  addEventListener('keyup', (e) => { const a = T[e.code]; if (a) solta(a); });
  addEventListener('blur', limpa);
  let m = null;
  tela.addEventListener('pointerdown', (e) => { if (!ativo() || m) return; m = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, t: performance.now(), b: e.button }; try { tela.setPointerCapture(e.pointerId); } catch {} });
  tela.addEventListener('pointermove', (e) => { if (!m || e.pointerId !== m.id) return; const dx = e.clientX - m.x, dy = e.clientY - m.y; m.x = e.clientX; m.y = e.clientY; m.d += Math.abs(dx) + Math.abs(dy); giro.x += dx; giro.y += dy; });
  const fim = (e) => { if (!m || e.pointerId !== m.id) return; if (e.type === 'pointerup' && e.pointerType === 'mouse' && m.d < 8 && performance.now() - m.t < 350 && ativo()) novo[m.b === 2 ? 'tiro' : 'soco'] = true; m = null; };
  tela.addEventListener('pointerup', fim); tela.addEventListener('pointercancel', fim); tela.addEventListener('contextmenu', (e) => e.preventDefault());
  const j = document.getElementById('manche'), b = j.firstElementChild; let jid = null;
  const mv = (e) => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } manche.x = Math.abs(x) < .12 ? 0 : x; manche.y = Math.abs(y) < .12 ? 0 : -y; b.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; };
  j.addEventListener('pointerdown', (e) => { jid = e.pointerId; try { j.setPointerCapture(jid); } catch {} mv(e); }); j.addEventListener('pointermove', (e) => e.pointerId === jid && mv(e));
  const js = (e) => { if (e.pointerId === jid) { jid = null; manche.x = manche.y = 0; b.style.transform = ''; } }; j.addEventListener('pointerup', js); j.addEventListener('pointercancel', js);
  document.querySelectorAll('[data-tecla]').forEach((el) => { const a = el.dataset.tecla; el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {} baixa(a); }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => solta(a)); el.addEventListener('contextmenu', (e) => e.preventDefault()); });
}
