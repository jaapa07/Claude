// Interface durante o jogo: bússola, objetivo, avisos, fôlego, marca no mundo, pesca, visor e botões de toque.
import { N } from './lugares.js';
import { dAng } from './ruido.js';
import { $, noToque, tecla, catavento } from './ui-base.js';

export const UI_HUD = {
  aviso(t) { const p = document.createElement('p'); p.textContent = t; this.el.avisos.append(p); while (this.el.avisos.children.length > 4) this.el.avisos.firstChild.remove(); setTimeout(() => p.remove(), 5200); },
  lugar(nome, sub) { const e = this.el.lugar; e.children[0].textContent = sub; e.children[1].textContent = nome; e.classList.add('on'); clearTimeout(this.tl); this.tl = setTimeout(() => e.classList.remove('on'), 3400); },
  dica(html, s = 8) { const e = this.el.dica; clearTimeout(this.td); if (!html) { e.hidden = true; return; } e.innerHTML = html.replace(/<kbd>([^<]+)<\/kbd>/g, (_, k) => `<kbd>${tecla(k) || k}</kbd>`); e.hidden = false; this.td = setTimeout(() => e.hidden = true, s * 1000); },
  acao(t) { if (t === this.ac) return; this.ac = t; this.el.acao.hidden = !t; if (t) this.el.acao.lastElementChild.textContent = t; },
  objetivo(t, b) { this.el.obj.firstElementChild.textContent = t; this.el.obj.lastElementChild.textContent = b; },
  relogio(s) { this.el.rel.hidden = s == null; if (s != null) this.el.rel.textContent = `${s / 60 | 0}:${String(Math.ceil(s) % 60).padStart(2, '0')}`; },
  // hud a cada quadro
  hud(dt, jogo, cam) {
    if (noToque()) this.botoes(jogo);
    const J = jogo.jog, g = this.bus, W = 920, H = 96, yaw = J.cam.yaw; g.clearRect(0, 0, W, H); const px = a => W / 2 - dAng(yaw, a) * 300; g.textAlign = 'center'; g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = px(a), k = 1 - Math.abs(x - W / 2) / (W / 2); if (k <= 0) continue; g.globalAlpha = Math.min(1, k * 2.4); g.fillStyle = '#fff6e6'; if (i % 6 === 0) { g.font = '800 34px Figtree,sans-serif'; g.fillText(['S', 'L', 'N', 'O'][i / 6], x, 40); } else g.fillRect(x - 1.5, i % 3 ? 26 : 20, 3, i % 3 ? 8 : 18); }
    for (const m of jogo.marcas()) { const a = Math.atan2(m.x - J.pos.x, m.z - J.pos.z), x = px(a), k = 1 - Math.abs(x - W / 2) / (W / 2); if (k <= 0) continue; g.globalAlpha = Math.min(1, k * 2.4); if (m.tipo === 'moinho') catavento(g, x, 70, 17, m.cor[0], m.cor[1]); else { g.fillStyle = m.cor; g.save(); g.translate(x, 70); g.rotate(.785); g.fillRect(-8, -8, 16, 16); g.restore(); } } g.globalAlpha = 1;
    // fôlego ao lado da personagem
    const cheio = J.folego >= J.folegoMax - .1; this.tFol = cheio ? this.tFol - dt : .7; const F = this.el.fol; F.classList.toggle('on', this.tFol > 0); if (this.tFol > -1) { this.v3.copy(J.pos).y += 1.25; this.v3.project(cam); const tam = 40 + J.folegoMax * .08; F.style.width = F.style.height = tam + 'px'; F.style.transform = `translate(${(this.v3.x * .5 + .5) * innerWidth + 38}px,${(-this.v3.y * .5 + .5) * innerHeight - 34}px)`; this.el.arco.style.strokeDashoffset = 106.8 * (1 - J.folego / J.folegoMax); F.classList.toggle('ruim', J.cansado || J.folego < J.folegoMax * .2); }
    // marca do objetivo no mundo
    const A = jogo.alvo(), M = this.el.marca; if (A && !jogo.preso) { this.v3.set(A.x, A.y + 2.4, A.z).project(cam); const d = Math.hypot(A.x - J.pos.x, A.z - J.pos.z, A.y - J.pos.y), vis = this.v3.z < 1 && Math.abs(this.v3.x) < .96 && Math.abs(this.v3.y) < .92 && d > 7; M.hidden = !vis; if (vis) { M.style.transform = `translate(${(this.v3.x * .5 + .5) * innerWidth}px,${(-this.v3.y * .5 + .5) * innerHeight}px) translate(-50%,-100%)`; const t = d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`; if (M.lastChild.textContent !== t) M.lastChild.textContent = t; } } else M.hidden = true;
  },
  // ---------- novidades: capítulo, búzios, pesca, câmera
  cartao(a, b) { const e = $('#cartao'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('on'); clearTimeout(this.tk); this.tk = setTimeout(() => e.classList.remove('on'), 4200); },
  legenda(t, pula) { const e = $('#legenda'); e.children[0].textContent = t || ''; e.classList.toggle('on', !!t); e.children[1].hidden = !pula; e.children[1].textContent = noToque() ? 'Toque para adiantar' : 'E para adiantar'; },
  cartaz(a, b) { const e = $('#cartaz'); e.children[0].textContent = a; e.children[1].textContent = b; e.hidden = false; clearTimeout(this.tz); this.tz = setTimeout(() => e.hidden = true, 3600); },
  buzios(n, d) { const e = $('#buz'); e.lastElementChild.textContent = n; e.hidden = !(n || d); if (d) { e.classList.remove('pula'); void e.offsetWidth; e.classList.add('pula'); } },
  exclama(on) { $('#exclama').hidden = !on; },
  pesca(x, z, tam, p, dentro) { const e = this.ps ??= [$('#pesca .z'), $('#pesca .x'), $('#pesca .p i'), $('#pesca')]; e[0].style.height = tam * 100 + '%'; e[0].style.bottom = (z - tam / 2) * 100 + '%'; e[1].style.bottom = x * 100 + '%'; e[2].style.height = p * 100 + '%'; e[3].classList.toggle('bom', dentro); },
  visor(nome, zoom, novo) { const e = $('#visor'); e.children[0].textContent = nome || ''; e.children[0].classList.toggle('novo', novo); const t = `${zoom.toFixed(1).replace('.', ',')}×`; if (e.children[1].textContent !== t) e.children[1].textContent = t; },
  revelada(url, nome, sub) { const e = $('#polaroid'); e.children[0].src = url || 'data:,'; e.children[1].textContent = nome; e.children[2].textContent = sub; e.hidden = false; e.classList.remove('sai'); void e.offsetWidth; e.classList.add('sai'); clearTimeout(this.tp); this.tp = setTimeout(() => e.hidden = true, 3200); const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); },
  // botões de toque mudam com o que dá para fazer agora
  botoes(j) { const E = j.E, J = j.jog, m = j.ativ.m || (j.barco.dentro ? 'barco' : j.rapa.dentro ? 'rapa' : 'pe'), k = [m, E.camera, E.rapa, E.vara].join(); if (k === this.kb) return; this.kb = k; const b = n => $(`[data-b=${n}]`), t = (n, on, s) => { const e = b(n); e.hidden = !on; if (s) e.textContent = s; }; t('pulo', m !== 'barco' && m !== 'foto' && m !== 'pesca', 'Pular'); t('corre', m !== 'foto' && m !== 'pesca', m === 'barco' ? 'Esticar' : 'Correr'); t('age', 1, m === 'foto' ? 'Foto' : m === 'pesca' ? 'Puxar' : m === 'pe' ? 'Agir' : 'Descer'); t('solta', m === 'pe' || m === 'foto' || m === 'pesca', m === 'pe' ? 'Soltar' : 'Fechar'); t('fareja', m === 'pe' || m === 'foto', m === 'foto' ? 'Selfie' : 'Farejar'); t('camera', E.camera && m !== 'foto' && m !== 'pesca'); t('chama', E.rapa && m === 'pe'); t('vara', E.vara && m === 'barco'); t('golpe', m === 'pe'); },
};
