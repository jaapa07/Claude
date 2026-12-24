// Créditos: o elenco sobe devagar por cima da vila acesa. Segurar apressa, “Pular” encerra.
import { NAMES, MONS } from './data.js';
import { PESSOAS } from './pessoas.js';
import { nomeTitulo } from './titulos.js';
import { temFera } from './feras.js';
/** quem | papel. Só entra quem já apareceu na história até o primeiro fim */
const ELENCO = [
  ['Vila do Farol', `bere|A melhor sopa deste lado do mar
caetano|O faroleiro que voltou
tonho|Barco, isca e bons conselhos
zito|Armas, mantos e gel fresquinho
nino|Perguntas demais, todas boas`],
  ['Terras do Norte', `hilda|Quem segura Brisanorte de pé
thor|Trovões e um martelo perdido de novo
loki|Portões que só abrem com risada
brokk|Forja, bigorna e pressa
sindri|Forja, bigorna e paciência
freyja|Muitos gatos e um par de asas
skuld|O que ainda vai acontecer`],
  ['Terras do Sol', `isis|Quem nunca parou de procurar
bastet|Sete vidas, ou nove, depende do dia
nefru|Escriba, porteira e bagunceira
set|Do contra, até na hora de ajudar
ramenino|O Sol, versão de bolso`],
];
const nome = id => PESSOAS[id]?.nome || NAMES[id] || id, cara = id => `<i class="cara" data-cara="${id}" data-h="feliz"></i>`;
const lista = (t, l) => `<section><h3>${t}</h3><div class="elenco">${l.map(([id, n, p]) => `<p>${cara(id)}<span><b>${n}</b>${p}</span></p>`).join('')}</div></section>`;
/** o texto inteiro que sobe. fim = 1 (ainda falta gente na mesa) ou 2 */
export function elenco(S, fim, dados) {
  const feras = Object.keys(MONS).filter(id => MONS[id].boss && S.vistos[id] && temFera(id)).slice(0, 12), her = ['teo', 'iara', 'sigrun', 'anubis'].filter(k => S.party[k].on);
  return `<header><h1>Maré de Vidro</h1><em>${fim > 1 ? 'Fim. Agora sim.' : 'Fim?'}</em></header>`
    + lista('Quem acendeu o farol', her.map(k => [k, NAMES[k], nomeTitulo(S.party[k])]))
    + ELENCO.map(([t, l]) => lista(t, l.split('\n').map(x => { const [id, p] = x.split('|'); return [id, nome(id), p]; }))).join('')
    + (feras.length ? `<section><h3>Quem deu trabalho</h3><div class="feras">${feras.map(id => `<p><i data-fera="${id}"></i><b>${MONS[id].name.split(',')[0]}</b></p>`).join('')}</div></section>` : '')
    + `<section class="prato"><h3>O quarto prato</h3>${fim > 1 ? `<p>${cara('marina')}<b>Marina</b>Limão demais em tudo. Do jeito certo.</p>` : '<p><i class="cara falta">?</i><b>Um lugar vazio</b>Alguém põe este prato todo dia e não sabe para quem.</p>'}</section>`
    + `<section><h3>A sua viagem</h3><div class="viagem">${dados.map(([a, b]) => `<p>${a}<b>${b}</b></p>`).join('')}</div></section>`
    + `<footer><b>Obrigado por jogar</b><p>${fim > 1 ? 'A luz fica acesa. Volte quando quiser.' : 'A sopa está quase pronta.'}</p></footer>`;
}
/** sobe o texto até a última linha parar no meio da tela; devolve quando acabar */
export function rola(html, enfeita) {
  return new Promise(ok => {
    const r = document.createElement('div'); r.id = 'rolo'; r.innerHTML = `<div>${html}</div><button>Pular</button>`; document.body.append(r); document.body.classList.add('aberto'); enfeita(r);
    const c = r.firstChild; let y = innerHeight * .62, t0 = performance.now(), v = 1, resta = 3.2, fim = false; const alvo = () => innerHeight / 2 - c.lastChild.offsetTop - c.lastChild.offsetHeight / 2;
    const sai = () => { if (fim) return; fim = true; removeEventListener('keydown', tecla, true); removeEventListener('keyup', solta, true); r.classList.add('sai'); setTimeout(() => { r.remove(); document.body.classList.remove('aberto'); ok(); }, 700); };
    const tecla = e => { e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape' || e.code === 'KeyM') sai(); else v = 7; }, solta = e => { e.stopImmediatePropagation(); v = 1; };
    addEventListener('keydown', tecla, true); addEventListener('keyup', solta, true); r.lastChild.onclick = sai; r.onpointerdown = e => { if (e.target !== r.lastChild) v = 7; }; r.onpointerup = r.onpointercancel = r.onpointerleave = () => { v = 1; };
    const passo = t => { if (fim) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const a = alvo(); if (y > a) y = Math.max(a, y - dt * v * Math.max(46, innerHeight * .075)); else if ((resta -= dt * v) < 0) return sai(); c.style.transform = `translate3d(0,${y}px,0)`; requestAnimationFrame(passo); }; requestAnimationFrame(passo);
  });
}
