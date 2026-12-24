// Vendinha da Dora: o Téo aparece ao lado e prova a roupa na hora.
import * as THREE from 'three';
import { PIPAS } from './gente.js';
import { VELAS } from './jangada.js';
import { clamp, lerp, dAng } from './ruido.js';
import { PEIXES, LOJA, ICO, ROUPAS, FALAS_DORA } from './dados.js';
import { $, esc } from './ui-base.js';
import { capaSvg, pipaSvg, velaSvg, peixeSvg, BUZIO } from './desenhos.js';

const GRUPOS = [['Roupas', i => i.roupa || i.id === 'chapeu'], ['Pipas e velas', i => i.pipa || i.vela], ['Úteis', i => !i.roupa && i.id !== 'chapeu' && !i.pipa && !i.vela]], GANHOS = [{ id: 'capa_arara', nome: 'Capa Arara', sub: 'Do ninho dos papagaios', roupa: ROUPAS.capa_arara }, { id: 'vela3', nome: 'Vela Noturna', sub: 'Do baú das tartarugas', vela: 3 }], A = new THREE.Vector3(), B = new THREE.Vector3(), L = new THREE.Vector3();
const usavel = i => i.roupa || i.id === 'chapeu' || i.vela || i.pipa, desenho = i => i.roupa ? capaSvg(i.roupa) : i.pipa ? pipaSvg(PIPAS[i.pipa]) : i.vela ? velaSvg(VELAS[i.vela]) : `<svg class="ds" viewBox="0 0 40 40" aria-hidden="true">${ICO[i.id] || ICO.peixe}</svg>`;

export const VENDINHA = {
  // ---------- vendinha
  loja() { const j = this.j; j.preso = true; this.naLoja = 1; $('#loja').hidden = false; document.exitPointerLock?.(); this.prov = null; this.lj = null; { const J = j.jog; this.antes = [J.dir, J.cam.yaw, J.cam.pit]; } this.camFoto = (cam, dt) => this.camLoja(cam, dt); this.poeLoja(); this.dizDora('oi'); },
  fechaLoja() { if (!this.naLoja) return; this.naLoja = 0; $('#loja').hidden = true; this.provar(null); delete this.camFoto; const J = this.j.jog; J.cam.pos.set(0, 0, 0); [J.dir, J.cam.yaw, J.cam.pit] = this.antes; this.j.preso = false; this.j.trava?.(); this.j.salva(); },
  dizDora(q) { const f = FALAS_DORA.prova[q] || FALAS_DORA[q]; $('#loja q').textContent = Array.isArray(f) ? f[(this.nd = (this.nd || 0) + 1) % f.length] : f; },
  usa(i) { const E = this.j.E; return i.roupa ? E.roupa === i.id : i.id === 'chapeu' ? !!E.chapeu : i.vela ? E.vela === i.vela : i.pipa ? E.pipa === i.pipa : false; },
  poeLoja() {
    const j = this.j, E = j.E, D = $('#loja .balcao'), bo = E.bolsa || [], foco = document.activeElement?.closest?.('#loja [data-id]')?.dataset.id; $('#loja .saldo').textContent = E.buz || 0; const v = bo.reduce((a, [id, cm]) => a + this.preco(id, cm), 0), itens = [...LOJA, ...GANHOS.filter(i => E.itens[i.id])];
    const bt = i => { const tem = E.itens[i.id], fal = i.preco - (E.buz || 0), usa = tem && this.usa(i); return tem ? usavel(i) ? `<button data-id="${i.id}" class="${usa ? 'usando' : 'usar'}">${usa ? 'Usando' : 'Usar'}</button>` : `<button data-id="${i.id}" disabled class="seu">É seu</button>` : fal > 0 ? `<button data-id="${i.id}" class="caro" aria-disabled="true"><small>Faltam</small><b>${fal}</b>${BUZIO}</button>` : `<button data-id="${i.id}" class="compra"><small>Comprar</small><b>${i.preco}</b>${BUZIO}</button>`; };
    D.innerHTML = `${bo.length ? `<ul class="vende"><li>${peixeSvg(bo.at(-1)[0], PEIXES[bo.at(-1)[0]][6], PEIXES[bo.at(-1)[0]][7])}<span><b>${bo.length > 1 ? `Seus ${bo.length} peixes` : `${PEIXES[bo[0][0]][0]}, ${bo[0][1]} cm`}</b><small>O recorde continua no álbum</small></span><button data-id="vende"><small>Vender por</small><b>${v}</b>${BUZIO}</button></li></ul>` : ''}${GRUPOS.map(([n, f]) => `<h3>${n}</h3><ul>${itens.filter(f).map(i => `<li data-item="${i.id}">${desenho(i)}<span><b>${esc(i.nome)}</b><small>${esc(i.sub)}</small></span>${bt(i)}</li>`).join('')}</ul>`).join('')}`;
    for (const li of D.querySelectorAll('li')) { const b = li.querySelector('button'), i = itens.find(q => q.id === li.dataset.item); if (!i) { b.onclick = () => { E.bolsa = []; this.saldo(v); this.dizDora('vende'); this.poeLoja(); }; continue; } b.onclick = () => this.pede(i); if (!usavel(i)) { li.onpointerenter = () => this.dizDora(i.id); continue; } li.onpointerenter = e => { if (e.pointerType !== 'touch') this.provar(i); }; li.onpointerleave = e => { if (e.pointerType !== 'touch') this.provar(null); }; li.onclick = e => { if (!e.target.closest('button')) this.provar(this.prov === i ? null : i); }; b.onfocus = () => { if (b.matches(':focus-visible')) this.provar(i); }; }
    if (foco) D.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true });
  },
  pede(i) {
    const j = this.j, E = j.E, tem = E.itens[i.id], usa = tem && this.usa(i); if (!tem) { if ((E.buz || 0) < i.preco) { this.dizDora('falta'); j.som.toca('erro'); if (usavel(i)) this.provar(i, true); return; } this.saldo(-i.preco); E.itens[i.id] = 1; j.som.toca('ok'); if (i.id === 'garrafao') { E.extra += 24; j.fol(); } if (i.pipa) E.pipas.push(i.pipa); j.camp?.evento('compra', i.id); this.dizDora('compra'); }
    if (usavel(i)) { if (i.roupa) E.roupa = usa ? '' : i.id; else if (i.vela) E.vela = usa ? 0 : i.vela; else if (i.pipa) { E.pipa = usa ? 0 : i.pipa; } else E.chapeu = usa ? 0 : 1; j.som.toca('ui'); this.provar(usa ? null : i); } else if (tem) return; this.poeLoja();
  },
  // o saldo desce (ou sobe) contando
  saldo(n) { const e = $('#loja .saldo'), a = this.j.E.buz || 0; this.paga(n); const b = this.j.E.buz, t0 = performance.now(), id = this.ns = (this.ns || 0) + 1, f = () => { if (this.ns !== id || !this.naLoja) return; const t = clamp((performance.now() - t0) / 450); $('#loja .saldo').textContent = Math.round(lerp(a, b, t)); if (t < 1) requestAnimationFrame(f); }; e.parentNode.classList.remove('pula'); void e.offsetWidth; e.parentNode.classList.add('pula'); setTimeout(f, 0); },
  // veste para ver como fica, sem gravar nada; null volta ao que está em uso
  provar(i, quieto) {
    const j = this.j, E = j.E, J = j.jog, e = $('#provando'); this.prov = i; for (const li of document.querySelectorAll('#loja [data-item]')) li.classList.toggle('prova', li.dataset.item === i?.id); this.veste(); const pi = i?.pipa ?? E.pipa ?? 0; if (J.corPipa !== pi) J.trocaPipa(pi); J.pipa.visible = !!i?.pipa; if (i?.pipa) J.abre = 1; if (i?.roupa) J.p.pintaCapa(i.roupa[0]); if (i?.id === 'chapeu') this.chapeu.visible = true; if (i?.vela) j.barco.pinta(i.vela);
    e.hidden = !i || !this.naLoja; if (i) { e.innerHTML = `<small>${E.itens[i.id] ? this.usa(i) ? 'Usando' : 'Provando' : 'Provando'}</small>${esc(i.nome)}`; if (!quieto) this.dizDora(FALAS_DORA.prova[i.id] ? i.id : 'oi'); }
  },
  // câmera do provador: o Téo inteiro na parte livre da tela, ou a jangada quando se escolhe a vela
  camLoja(cam, dt) {
    const j = this.j, J = j.jog, q = this.prov, D = $('#loja>div').getBoundingClientRect(), W = innerWidth, H = innerHeight, emPe = D.width > W * .8, S = this.lj ||= { t: 0, a: 0 }; S.t += dt; const barco = q?.vela && Math.abs(j.barco.pos.x) < 5000 && !j.barco.dentro;
    // direção com espaço livre: de frente para o Téo, longe da banca
    if (!S.ok) { S.ok = 1; const g = j.gId.dora.pos, fug = Math.atan2(J.pos.x - g.x, J.pos.z - g.z), y = J.pos.y + 1, livre = a => { for (let k = .4; k < 5; k += .4) for (let u = -3; u <= 3; u++) { const l = u * .5 * (1.15 - k / 5), x = J.pos.x + Math.sin(a) * k + Math.cos(a) * l, z = J.pos.z + Math.cos(a) * k - Math.sin(a) * l; for (const o of j.obras.col.perto(x, z)) if (y > o.y0 && y < o.y1 + .3 && J.dentro(o, x, z, .3)) return false; } return true; }; S.yaw = fug + ([.5, -.5, .15, .8, -.8, 1.2, -1.2, 1.7, -1.7, 2.2, -2.2, 2.8].find(q => livre(fug + q)) ?? .5); J.dir = S.yaw; }
    const alt = q?.pipa ? 4.3 : 2.15, meio = q?.pipa ? 1.5 : .95, livreH = emPe ? D.top / H : 1, livreW = emPe ? 1 : Math.max(.3, D.left / W), fov = 40, tg = Math.tan(fov * Math.PI / 360), larg = q?.pipa ? 5.4 : 1.7; let d, cx, cy, cz, yaw, sobe, X, Y;
    if (barco) { const b = j.barco; cx = b.pos.x; cy = 2.4; cz = b.pos.z; yaw = b.dir + 1.15 + Math.sin(S.t * .3) * .12; d = Math.max(7.2 / (2 * tg * livreH * .92), 6.5 / (2 * tg * cam.aspect * livreW * .9)); sobe = .16; } else { cx = J.pos.x; cy = J.pos.y + meio; cz = J.pos.z; yaw = S.yaw + Math.sin(S.t * .35) * .1; d = Math.max(alt / (2 * tg * livreH * .9), larg / (2 * tg * cam.aspect * livreW * .92)); sobe = q?.pipa ? .5 : emPe ? .16 : .06; J.dir += dAng(J.dir, S.yaw + Math.sin(S.t * .5) * .35) * (1 - Math.exp(-3 * dt)); }
    X = emPe ? 0 : livreW - 1; Y = emPe ? 1 - livreH : 0; if (S.barco !== !!barco) { S.barco = !!barco; S.d = 0; } const k = S.d ? 1 - Math.exp(-6 * dt) : 1; S.d = lerp(S.d || d, d, k); S.y = k === 1 ? cy : lerp(S.y, cy, k); d = S.d; const cp = Math.cos(sobe), fx = Math.sin(yaw), fz = Math.cos(yaw), lat = X * d * tg * cam.aspect, ver = Y * d * tg;
    // desloca a mira para o Téo cair no vão livre: metade esquerda no computador, alto da tela no celular em pé
    A.set(cx - fz * lat, S.y - ver, cz + fx * lat); B.set(A.x + fx * cp * d, A.y + Math.sin(sobe) * d, A.z + fz * cp * d); const T = j.ter; B.y = Math.max(B.y, Math.max(0, T.altura(B.x, B.z)) + .35); cam.position.copy(B); L.copy(A); cam.lookAt(L); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } J.cam.fov = fov; J.p.g.visible = true; J.lenco.forEach(f => f.m.visible = true); return true;
  },
  preco(id, cm) { const [, , a, b, , p] = PEIXES[id]; return Math.max(2, Math.round(p * lerp(.6, 1.7, (cm - a) / (b - a)))); },
};
