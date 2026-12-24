// Gestos do toque durante o jogo: correr empurrando o direcional até o fim, pinça para aproximar e mira de foto com qualquer dedo.
// js/entrada.js continua dono do direcional e da câmera; aqui só entra o que falta.
import { clamp } from './ruido.js';
import { $ } from './ui-base.js';

export function ligaGestos(E, A) {
  const tela = $('#tela'), est = $('#estica'), D = new Map(), R = 52, J = A.j.jog; let joy = null, d0 = 0, corre = false; A.j.ui.entrada = E;
  const livres = () => [...D].filter(([id]) => A.m === 'foto' || id !== joy).map(q => q[1]), vao = () => { const [a, b] = livres(); return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  const solta = () => { if (corre) { corre = false; E.seg.delete('corre'); est.classList.remove('corre'); } };
  tela.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || !E.ativo) return; D.set(e.pointerId, [e.clientX, e.clientY]); if (joy == null && est.classList.contains('on') && Math.abs(parseFloat(est.style.left) - e.clientX) < 1 && Math.abs(parseFloat(est.style.top) - e.clientY) < 1) joy = e.pointerId; d0 = vao(); });
  tela.addEventListener('pointermove', e => {
    const p = D.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; const foto = A.m === 'foto', d = vao();
    if (d0 > 30 && d > 30 && (foto || e.pointerId !== joy)) { if (foto) A.pinca *= d / d0; else J.cam.dAlvo = clamp(J.cam.dAlvo * d0 / d, 2.4, 11); E.gx = E.gy = 0; } else if (foto && e.pointerId === joy) { E.gx += dx * .0062; E.gy += dy * .0055; E.semCam = 0; }
    d0 = d; if (foto) { E.st = [0, 0]; return; } if (e.pointerId !== joy) return;
    // dedo bem além do aro: corre sem precisar segurar o botão. Na pipa e na jangada, correr é outra coisa
    const q = Math.hypot(e.clientX - parseFloat(est.style.left), e.clientY - parseFloat(est.style.top)) / R, pode = J.modo !== 'plana' && !A.j.barco.dentro; if (q > 1.45 && pode && !corre) { corre = true; E.seg.add('corre'); est.classList.add('corre'); } else if (corre && (q < 1.1 || !pode)) solta();
  });
  const fim = e => { D.delete(e.pointerId); if (e.pointerId === joy) { joy = null; solta(); } d0 = vao(); }; tela.addEventListener('pointerup', fim); tela.addEventListener('pointercancel', fim);
  // régua de zoom da câmera de foto: arrasta no trilho, ou toca em + e −
  const [mais, trilho, menos] = $('#zoom').children, poe = e => { const r = trilho.getBoundingClientRect(), k = r.width > r.height ? (e.clientX - r.left) / r.width : (r.bottom - e.clientY) / r.height; A.zoom = Math.pow(A.zoomMax || 4.5, clamp(k)); }; mais.onclick = () => A.pinca *= 1.4; menos.onclick = () => A.pinca /= 1.4;
  trilho.addEventListener('pointerdown', e => { trilho.setPointerCapture?.(e.pointerId); poe(e); }); trilho.addEventListener('pointermove', e => { if (e.buttons) poe(e); });
}
