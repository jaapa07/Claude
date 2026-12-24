// O que aparece por cima do jogo sem abrir menu: ícones, avisos, objetivo, vida do grupo, conversa e cartelas.
import { portrait, temCara } from './sprites.js';
import { NAMES } from './data.js';
import { CAPITULOS, etapa } from './campanha.js';
const $ = id => document.getElementById(id);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const IC = {
  luta: svg('<path d="M3 2l8 8-2.5 2.5L2 5zM21 2l1 3-9 9 2 2-1.5 1.5-2-2L6 21l-3 1 1-3 5.5-5.5-2-2L9 10l2 2zM14 15l2-2 6 6-2.5 2.5z"/>'),
  cozinha: svg('<path d="M2 10h20v2h-1l-1 7.5c-.2 1.5-1.3 2.5-2.8 2.5H6.8C5.3 22 4.2 21 4 19.5L3 12H2zM8 3c1.5 1.5-1.5 2.5 0 5M12 2c1.5 1.5-1.5 3 0 6M16 3c1.5 1.5-1.5 2.5 0 5"/>'),
  grupo: svg('<circle cx="9" cy="8" r="4"/><path d="M1.5 21c0-5 3.5-7.5 7.5-7.5s7.5 2.5 7.5 7.5z"/><path d="M15.5 4.3a4 4 0 0 1 0 7.4M18 14.3c2.900.8 4.5 3.2 4.5 6.7h-3.3"/>'),
  itens: svg('<path d="M9 2h6v3l-1 1.5c3.5 1 6 4 6 7.5 0 5-3.5 8-8 8s-8-3-8-8c0-3.5 2.5-6.5 6-7.5L9 5z"/>'),
  golpes: svg('<path d="M21.5 2.5 20 9 10.5 18.5l-5-5L15 4zM3 15.5 8.5 21 7 22.5l-2.2-1.3L2.5 23 1 21.5l1.8-2.3L1.5 17z"/>'),
  missoes: svg('<path d="M4 2h16v20l-4-2.5L12 22l-4-2.5L4 22zm4 5v2h8V7zm0 5v2h8v-2z" fill-rule="evenodd"/>'),
  misterios: svg('<path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-2 2-5.4-5.4A8 8 0 1 1 10 2zm0 2.8a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4z" fill-rule="evenodd"/><path d="M9 6.5h2v4H9zM9 11.5h2v2H9z"/>'),
  feras: svg('<path d="M12 11c3.5 0 7 4 7 7.5 0 2-1.5 3-3.2 3-1.5 0-2.4-.8-3.8-.8s-2.300.8-3.800.8C6.5 21.5 5 20.5 5 18.5 5 15 8.5 11 12 11z"/><circle cx="4.5" cy="10.5" r="2.3"/><circle cx="19.5" cy="10.5" r="2.3"/><circle cx="9" cy="5.5" r="2.5"/><circle cx="15" cy="5.5" r="2.5"/>'),
  opcoes: svg('<path d="M3 5h9v3H3zm14 0h4v3h-4zM3 16h4v3H3zm9 0h9v3h-9z"/><circle cx="14.5" cy="6.5" r="3"/><circle cx="9.5" cy="17.5" r="3"/>'),
  rosa: svg('<path d="M12 .5l2.7 8.8 8.8 2.7-8.8 2.7L12 23.5l-2.7-8.8L.5 12l8.8-2.7z"/>'),
  estrela: svg('<path d="M12 1.5l3.1 6.9 7.400.8-5.5 5 1.6 7.4L12 17.8l-6.6 3.8L7 14.2l-5.5-5 7.4-.8z"/>'),
  vidro: svg('<path d="M12 1l6 8-6 14L6 9z"/><path d="M12 1v22M6 9h12" stroke="#0b2d3b" stroke-width="1.2" fill="none"/>'),
  relogio: svg('<path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1.2 4v6.7l4.7 2.8 1.2-2-3.5-2.1V6z" fill-rule="evenodd"/>'),
  bau: svg('<path d="M3 10.5C3 6.5 5 4.5 8 4.5h8c3 0 5 2 5 6zM3 12h7v3h4v-3h7v8H3z"/>'),
  chave: svg('<path d="M8 6a6 6 0 1 0 5.7 8H16v3h3v-3h3v-4h-8.3A6 6 0 0 0 8 6zm0 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" fill-rule="evenodd"/>'),
  balao: svg('<path d="M3 4h18v12H11l-5 5v-5H3zm4 4.5v2h10v-2zm0 3.3v1.7h6v-1.7z" fill-rule="evenodd"/>'),
  escudo: svg('<path d="M12 2l9 3v7c0 5-4 8.5-9 10-5-1.5-9-5-9-10V5z"/>'),
  veste: svg('<path d="M8 2l4 3 4-3 6 4.5-3 5-2-1V22H7V10.5l-2 1-3-5z"/>'),
  comida: svg('<path d="M12 7c2-3 9-2 9 5 0 6-5 10-7 10-1 0-1-1-2-1s-1 1-2 1c-2 0-7-4-7-10 0-7 7-8 9-5zM12 6c0-2 1-4 4-4 0 3-2 4-4 4z"/>'),
  bigorna: svg('<path d="M2 6h6V5h14c0 3-3 5-6 5.5V14l3 4v2H7v-2l3-4v-2.5C6 11 3 9 2 6z"/>'),
  vender: svg('<path d="M9 2h6l-1.5 4C18 8 21 12 21 16c0 4-3 6-9 6s-9-2-9-6c0-4 3-8 7.5-10z"/>'),
  trofeu: svg('<path d="M6 2h12v2h4c0 5-2 7-5 7.5-1 2-2.5 3-4 3.4V18h4v4H7v-4h4v-3.1c-1.5-.4-3-1.4-4-3.4C4 11 2 9 2 4h4z"/>'),
  caveira: svg('<path d="M12 2c5.5 0 9 3.5 9 8.5 0 3-1.5 5-4 6.5v4H7v-4c-2.5-1.5-4-3.5-4-6.5C3 5.5 6.5 2 12 2zM8.5 9a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zm7 0a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z" fill-rule="evenodd"/>'),
  barco: svg('<path d="M11 2v13H3zM13 5l7 10h-7zM2 17h20l-3 5H5z"/>'),
  coracao: svg('<path d="M12 21C5 16 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 8-10 13z"/>'),
  cadeado: svg('<path d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0z" fill-rule="evenodd"/>'),
};

// ---------- avisos em fila ----------
/** o desenho combina com o assunto do aviso */
const ASSUNTO = [[/^Missão nova|^Missão secreta|^Caçada/, 'missoes'], [/^Receita nova|^Para a cozinha|panela|apetite|repetiu o prato|pegou o jeito|refeição|melhor do que nunca/, 'cozinha'], [/Pista anotada|Mistério novo|conclusão|^É isso/, 'misterios'], [/título|estrela/, 'estrela'], [/aprendeu/, 'golpes'], [/laço/, 'coracao'], [/entrou no grupo/, 'grupo'], [/Criaturas/, 'feras'], [/vidro vivo/, 'vidro'], [/salvo|recuperados|descansou/i, 'coracao'], [/portão|chave/i, 'chave'], [/ouro|Você achou|Você ganhou|Encontrou|Prêmio|deu 1|é sua|equipou|bolsa/, 'bau']];
export const assunto = s => IC[(ASSUNTO.find(([r]) => r.test(s)) || [0, 'rosa'])[1]];
const espera = [], vivos = new Set();
/** até três avisos juntos na tela; os outros esperam a vez */
export function toast(s) { s = String(s); if (vivos.has(s) || espera.includes(s)) return; if (vivos.size > 2) { if (espera.length < 6) espera.push(s); return; } avisa(s); }
function avisa(s) {
  const c = document.createElement('div'), [, r, t] = /^([^:“”.!]{3,34}): (.+)$/.exec(s) || [0, '', s]; vivos.add(s); c.innerHTML = `<i>${assunto(s)}</i><p>${r ? '<small></small>' : ''}<b></b></p>`; if (r) c.querySelector('small').textContent = r; c.querySelector('b').textContent = t; $('toast').append(c);
  setTimeout(() => { c.className = 'sai'; setTimeout(() => { c.remove(); vivos.delete(s); if (espera.length) avisa(espera.shift()); }, 260); }, Math.min(5200, 2300 + s.length * 26));
}

// ---------- andando pelo mapa ----------
const pisca = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
/** objetivo da história; brilha quando muda */
export function objetivo(S, txt) { const g = $('goal'), e = etapa(S.flags); if (g.dito === txt) return; g.dito = txt; g.innerHTML = `<i>${IC.rosa}</i><span><small>${e ? `Capítulo ${e.c}` : 'Mundo aberto'}</small><b></b></span>`; g.querySelector('b').textContent = txt; pisca(g, 'novo'); }
/** retratos com a vida em volta: L = [[quem, fração]...] */
export function grupoFerido(L) { const v = $('vidas'), k = L.map(q => q[0]).join(); if (v.quem !== k) { v.quem = k; v.innerHTML = L.map(() => '<span></span>').join('') + `<b>${IC.cozinha}Cozinhar</b>`; L.forEach(([id], i) => v.children[i].append(portrait(id))); } L.forEach(([, h], i) => { v.children[i].style.setProperty('--h', Math.round(h * 100) + '%'); v.children[i].classList.toggle('mal', h < .35); }); }
/** convite para uma conversa do grupo, com o rosto de quem puxa assunto */
export function convite(c) { const b = $('papo'); b.hidden = !c; if (!c || b.dito === c.titulo) return; b.dito = c.titulo; const q = c.L.map(l => l[0]).find(id => id !== 'aviso' && temCara(id)); b.innerHTML = `<i>${q ? '' : IC.balao}</i><span><small>${q ? `${NAMES[q]} quer conversar` : 'Conversa do grupo'}</small><b></b></span>`; if (q) b.firstChild.append(portrait(q, 'feliz')); b.querySelector('b').textContent = c.titulo; pisca(b, 'novo'); }
/** bolinha no botão do menu e nas abas com algo a fazer */
export function chama(n) { $('mbtn').classList.toggle('chama', n > 0); }
/** cartela de capítulo novo */
export function cartela(n) { const c = $('cap'); c.innerHTML = `<small>Capítulo ${n}</small><b>${CAPITULOS[n - 1]}</b>`; pisca(c, 'show'); c.onanimationend = e => { if (e.target === c) c.classList.remove('show'); }; }

// ---------- janelas ----------
const FIGURA = { 'Vitória': 'trofeu', 'O grupo caiu': 'caveira', 'Missão cumprida': 'missoes', 'Mistério resolvido': 'misterios', 'Jogos salvos': 'coracao', 'Código do jogo': 'chave', 'Nova Maré': 'estrela', 'Maré de Vidro': 'rosa', 'As três centelhas': 'rosa', 'Ponto de descanso': 'coracao', 'Para onde navegar?': 'barco', 'O último andar': 'trofeu', 'De volta ao chão': 'trofeu', 'Farol Sem Fim': 'luta' };
/** desenho da bandeira: o da aba, o da loja ou o que combina com o título */
export function emblema(titulo, op) { const e = $('emblema'), arte = op.arte || (titulo === 'Ponto de descanso' ? 'lampiao' : ''); e.className = arte; e.innerHTML = arte ? '' : IC[op.icone] || IC[FIGURA[titulo] || (/^(Andar|Colar)/.test(titulo) ? titulo[0] === 'A' ? 'luta' : 'chave' : 'balao')]; }
/** setas do teclado: vai para o botão mais perto naquela direção */
export function navega(root, k) {
  const B = [...root.querySelectorAll('button:not(:disabled),summary,textarea')].filter(b => b.offsetParent), at = document.activeElement; if (!B.includes(at)) { (B.find(b => b.getAttribute('aria-selected') === 'true') || B.find(b => b.id !== 'close') || B[0])?.focus(); return; }
  const c = e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }, [l, r, t, b] = c(at), h = k === 'l' || k === 'r'; let m = null, best = 1e9;
  for (const e of B) if (e !== at) { const [L, R, T, D] = c(e), av = k === 'r' ? L - r : k === 'l' ? l - R : k === 'd' ? T - b : t - D; if (av < -6) continue; const des = h ? Math.max(0, T - b, t - D) * 4 + Math.abs(T + D - t - b) * .3 : Math.max(0, L - r, l - R) * 2 + Math.abs(L - l) * .2, d = Math.max(0, av) + des; if (d < best) { best = d; m = e; } }
  if (m) { m.focus(); m.scrollIntoView({ block: 'nearest' }); }
}
