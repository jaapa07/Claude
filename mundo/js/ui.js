// Interface: bússola, avisos, falas, mapa com névoa, diário e ajustes.
import * as THREE from 'three';
import { $, TECLAS, noToque, tecla } from './ui-base.js';
import { UI_HUD } from './ui-hud.js';
import { UI_FALA } from './ui-fala.js';
import { UI_MAPA } from './ui-mapa.js';
import { UI_DIARIO } from './ui-diario.js';

export class UI {
  constructor(d) {
    this.d = d; this.bus = $('#bussola').getContext('2d'); this.el = { obj: $('#objetivo'), conta: $('#conta b'), rel: $('#relogio'), fol: $('#folego'), arco: $('#folego .v'), marca: $('#marca'), acao: $('#acao'), dica: $('#dica'), lugar: $('#lugar'), avisos: $('#avisos'), fala: $('#fala'), painel: $('#painel'), mapa: $('#mapa'), ficha: $('#ficha') }; this.tFol = 0; this.v3 = new THREE.Vector3(); this.pintaMapa(); this.vista = { x: 0, z: 200, k: .28 };
    this.el.fala.addEventListener('click', e => { if (!e.target.closest('button')) this.avanca(); }); $('#fechar').onclick = () => this.fecha(); for (const b of document.querySelectorAll('[data-aba]')) b.onclick = () => this.abre(b.dataset.aba); this.arrasta();
  }
  abre(aba = 'mapa') { this.el.painel.hidden = false; for (const b of document.querySelectorAll('[data-aba]')) b.toggleAttribute('aria-current', b.dataset.aba === aba); for (const a of ['mapa', 'diario', 'album', 'ajustes']) $('#aba' + a).classList.toggle('on', a === aba); this.el.ficha.hidden = true; document.exitPointerLock?.(); if (aba === 'mapa') { this.nevoa(this.jogo.rev); const p = this.jogo.jog.pos; if (this.fechado !== false) { this.vista.x = p.x * .8; this.vista.z = p.z * .8; this.vista.k = Math.max(.22, Math.min(innerWidth, innerHeight) / 2600); } this.mapa(); } if (aba === 'diario') this.diario(); if (aba === 'album') this.jogo.ativ.album(); if (aba === 'ajustes') $('#teclas').innerHTML = TECLAS.filter(([k]) => tecla(k)).map(([k, t]) => `<dt><kbd>${tecla(k)}</kbd></dt><dd>${noToque() ? t.replace(', roda aproxima', '') : t}</dd>`).join(''); this.fechado = false; this.jogo.som.toca('ui'); }
  fecha() { this.el.painel.hidden = true; this.fechado = true; this.jogo.aoFechar?.(); }
}
Object.assign(UI.prototype, UI_HUD, UI_FALA, UI_MAPA, UI_DIARIO);
