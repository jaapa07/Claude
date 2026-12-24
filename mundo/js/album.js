// Álbum de fotos e peixes.
import { BICHOS } from './fauna.js';
import { PEIXES, ONDE, CARTOES, TES, PROVAS, MEDALHA } from './dados.js';
import { $ } from './ui-base.js';

const vg = (n, d = 1) => n.toFixed(d).replace('.', ',');

export const ALBUM = {
  // ---------- álbum
  album() {
    const j = this.j, E = j.E, h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), foto = (id, [n, s]) => `<li class="${E.fotos[id] ? 'ok' : ''}">${E.fotos[id] && this.fotos[id] ? `<img src="${this.fotos[id]}" alt="Foto: ${h(n)}">` : '<i></i>'}<b>${h(E.fotos[id] ? n : '?')}</b><small>${h(E.fotos[id] ? n === s ? '' : s : s)}</small></li>`; const nb = Object.keys(BICHOS).filter(i => E.fotos[i]).length, nc = Object.keys(CARTOES).filter(i => E.fotos['c_' + i]).length, np = Object.keys(E.peixes).length, D = $('#abaalbum');
    D.innerHTML = `<h2>Bichos: ${nb} de ${Object.keys(BICHOS).length}</h2><p class="nota">${E.camera ? 'Abra a câmera, aproxime e enquadre o bicho no meio.' : 'Falta uma câmera. Moacir, no Barco Encalhado, tem uma sobrando.'}</p><ul class="fotos">${Object.entries(BICHOS).map(([i, b]) => foto(i, b)).join('')}</ul><h2>Cartões-postais: ${nc} de ${Object.keys(CARTOES).length}</h2><ul class="fotos">${Object.entries(CARTOES).map(([i, b]) => foto('c_' + i, [b[0], b[0]])).join('')}</ul><h2>Peixes: ${np} de ${Object.keys(PEIXES).length}</h2><p class="nota">${E.vara ? 'Chegue perto da água para pescar. De jangada, em mar aberto, mordem outros peixes.' : 'Falta uma vara. Seu Tião, no cais, empresta.'}</p><ul class="mo">${Object.entries(PEIXES).map(([i, p]) => { const r = E.peixes[i]; return `<li class="${r ? 'ok' : ''}"><span>${h(r ? p[0] : '?')}<small>${h(r ? `Recorde: ${r[1]} cm. Pescados: ${r[0]}` : ONDE[p[1]] + (p[9] === 'noite' ? ', à noite' : p[9] === 'chuva' ? ', com chuva' : ''))}</small></span></li>`; }).join('')}</ul><h2>Mapas do tesouro</h2><div id="mapas"></div><h2>Provas de pipa</h2><ul class="mo">${Object.entries(PROVAS).map(([i, n]) => { const r = E.provas[i]; return `<li class="${r ? 'ok' : ''}"><span>${h(n)}<small>${h(r ? `Medalha de ${MEDALHA[r[0]].toLowerCase()}, ${vg(r[1])} s` : 'Começa no alto da torre, depois que ela gira')}</small></span></li>`; }).join('')}</ul>`;
    const M = $('#mapas'); let n = 0; TES.forEach((t, i) => { if (E.tes[i]) { n++; const b = document.createElement('button'), c = document.createElement('canvas'); b.append(c); this.pinta(c, t.x); if (E.tes[i] === 2) b.className = 'feito'; b.setAttribute('aria-label', E.tes[i] === 2 ? 'Tesouro encontrado' : 'Ver mapa do tesouro'); b.onclick = () => this.abreMapa(i); M.append(b); } }); if (!n) M.innerHTML = '<p class="nota">Nenhum ainda. Garrafas com mapas encalham nas praias da ilha.</p>';
  },
};
