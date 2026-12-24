// Interface: junta HUD, falas, mapa e diário, e cuida do painel, da confirmação e dos nomes de botão na tela.
import * as THREE from 'three';
import { $, tecla, noToque } from './ui-base.js';
import { UI_HUD } from './ui-hud.js';
import { UI_FALA } from './ui-fala.js';
import { UI_MAPA } from './ui-mapa.js';
import { UI_DIARIO } from './ui-diario.js';

const ABAS = ['pausa', 'mapa', 'diario', 'album', 'herois', 'ajustes', 'controles', 'creditos'], KBD = /<kbd>([^<]+)<\/kbd>/g;
export class UI {
  constructor(d) {
    this.d = d; this.bus = $('#bussola').getContext('2d'); this.el = { obj: $('#objetivo'), conta: $('#conta b'), rel: $('#relogio'), fol: $('#folego'), arco: $('#folego .v'), marca: $('#marca'), acao: $('#acao'), dica: $('#dica'), lugar: $('#lugar'), avisos: $('#avisos'), fala: $('#fala'), painel: $('#painel'), mapa: $('#mapa'), ficha: $('#ficha') }; this.tFol = 0; this.v3 = new THREE.Vector3(); this.pintaMapa(); this.vista = { x: 0, z: 200, k: .28 };
    this.el.fala.addEventListener('click', e => { if (!e.target.closest('button')) this.avanca(); }); $('#fechar').onclick = () => this.fecha(); for (const b of document.querySelectorAll('[data-aba]')) b.onclick = () => this.abre(b.dataset.aba); this.arrasta();
  }
  // raiz: a aba por onde se entrou. Quem veio da pausa volta para ela; quem apertou o atalho do mapa volta para o jogo
  abre(aba = 'pausa') {
    if (this.el.painel.hidden) this.raiz = aba; this.el.painel.hidden = false; for (const b of document.querySelectorAll('[data-aba]')) b.toggleAttribute('aria-current', b.dataset.aba === aba); for (const a of ABAS) $('#aba' + a).classList.toggle('on', a === aba); $('#aba' + aba).scrollTop = 0; { const n = $('#painel nav'), b = n.querySelector('[aria-current]'); n.scrollLeft = b ? Math.max(0, b.offsetLeft + b.offsetWidth + 60 - n.clientWidth) : 0; } this.el.ficha.hidden = true; document.exitPointerLock?.();
    if (aba === 'mapa') { this.nevoa(this.jogo.rev); const p = this.jogo.jog.pos; if (this.fechado !== false) { this.vista.x = p.x * .8; this.vista.z = p.z * .8; this.vista.k = Math.max(.22, Math.min(innerWidth, innerHeight) / 2600); } this.mapa(); this.fechado = false; } if (aba === 'diario') this.diario(); if (aba === 'album') this.jogo.ativ.album(); this.aoAbrir?.(aba); this.jogo.som.toca('ui');
  }
  fecha() { this.el.painel.hidden = true; this.fechado = true; this.raiz = null; this.jogo.aoFechar?.(); }
  // pergunta de verdade: { titulo, texto, sim, nao } devolve uma promessa de true ou false. O foco nasce no "não" e o "sim" só acende depois de um instante
  confirma({ titulo, texto, sim = 'Sim', nao = 'Não' }) {
    const e = $('#confirma'), s = e.querySelector('.sim'), n = e.querySelector('.nao'); this.fimConf?.(false); $('#ctit').textContent = titulo; $('#ctxt').textContent = texto; s.textContent = sim; n.textContent = nao; s.disabled = true; e.hidden = false; document.exitPointerLock?.(); this.jogo?.som.toca('ui'); setTimeout(() => s.disabled = false, 650);
    return new Promise(ok => { const f = this.fimConf = v => { this.fimConf = null; e.hidden = true; s.onclick = n.onclick = e.onclick = null; ok(v); }; s.onclick = () => f(true); n.onclick = () => f(false); e.onclick = q => { if (q.target === e) f(false); }; });
  }
  // ---------- nomes de botão: quem troca de aparelho no meio do jogo vê a tela trocar junto
  trocaAparelho() {
    const k = this.el.acao.querySelector('kbd'), d = this.el.dica, L = [...(this.dHtml || '').matchAll(KBD)].map(m => m[1]); if (k) k.textContent = tecla('E'); if (!d.hidden) d.querySelectorAll('kbd').forEach((q, i) => { if (L[i]) q.textContent = tecla(L[i]) || L[i]; }); this.kb = null; this.adianta(); if ($('#abacontroles').classList.contains('on') && !this.el.painel.hidden) this.aoAbrir?.('controles');
  }
  adianta() { const e = $('#legenda small'); if (e && !e.hidden && e.textContent) e.textContent = noToque() ? 'Toque para adiantar' : `${tecla('E')} para adiantar`; }
  limpa() { this.fl = null; this.zeraFila?.(); this.el.fala.hidden = true; this.dica(''); this.acao(null); this.legenda(''); this.exclama?.(0); this.el.avisos.textContent = ''; for (const q of ['#lugar', '#cartao', '#legenda']) $(q).classList.remove('on'); for (const q of ['#cartaz', '#polaroid', '#pergaminho', '#loja']) $(q).hidden = true; }
}
Object.assign(UI.prototype, UI_HUD, UI_FALA, UI_MAPA, UI_DIARIO);
// a dica guarda o texto original para poder trocar os nomes; a legenda da cena usa o botão certo
{ const P = UI.prototype, dica = P.dica, legenda = P.legenda; P.dica = function (h, ...r) { this.dHtml = h || ''; return dica.call(this, h, ...r); }; P.legenda = function (...a) { const r = legenda.apply(this, a); this.adianta(); return r; }; }
