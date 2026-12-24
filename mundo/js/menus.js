// Casca do jogo: cartões do título, pausa, ajustes, controles, créditos e a carga.
import { $, esc, TECLAS, tecla, fonte, cv, horas } from './ui-base.js';
import { MOINHOS } from './lugares.js';
import { ELENCO } from './gente.js';
import { POVO } from './vida.js';
import { resumo } from './resumo.js';
import { retrato } from './retratos.js';
import { VIAJANTES, IDS } from './viajantes.js';
import { GOLPES } from './golpes-dados.js';

const C = document.body, RAIZ = document.documentElement, conta = o => Object.keys(o || {}).length, nFitas = s => (s.fitas || []).filter(Boolean).length;

// os golpes de cada herói, para a aba Heróis
const golpes = id => { const g = GOLPES[id], L = [['Sequência', g.combo.map(m => m.nome).join(', ')], ['Segurando', g.carga.nome], ['Correndo', g.corrida.nome], ['No ar', g.ar.nome]]; return `<dl>${L.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`; };

// ---------- ajustes guardados
const menosMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const OP = { qual: 'auto', sens: 1, vol: .8, volm: .7, inv: false, verfps: false, letra: 1, contraste: false, calmo: menosMov, botao: 1, canhoto: false, alterna: false, vibra: true, ultimo: 'camp', eu: 'teo' }; try { Object.assign(OP, JSON.parse(localStorage.getItem('cata-vento-op')) || {}); } catch { }
export const guardaOp = () => { try { localStorage.setItem('cata-vento-op', JSON.stringify(OP)); } catch { } };
// letra e conforto valem desde a tela de carga; telas maiores que 1080p crescem junto
export const conforto = () => { const tela = Math.min(1.8, Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080))); RAIZ.style.setProperty('--k', Math.min(2.4, OP.letra * tela).toFixed(3)); RAIZ.style.setProperty('--bt', OP.botao); for (const c of ['contraste', 'calmo', 'canhoto']) C.classList.toggle(c, !!OP[c]); };

// ---------- carga: uma pá acende a cada oitavo e a cor da ilha se espalha a partir do cata-vento
const SABIA = () => [`O Caramelo fareja fitinhas. ${fonte() === 'toque' ? 'Toque em' : 'Aperte'} ${tecla('Q')}.`, 'Onde os urubus rodam, o ar quente levanta a pipa.', 'A cada cinco fitinhas, mais fôlego.', 'Capivara gosta de quem chega devagar.', 'De jangada, em mar aberto, mordem outros peixes.', 'O capim cortado às vezes esconde búzios.', 'Segure o golpe, espere brilhar e solte.', 'Correndo e no ar, o golpe muda. Com cada herói, muda de novo.', 'De noite, o farol pede companhia.']; let ts = 0, ns = Math.random() * 9 | 0;
const sabia = () => { const e = $('#sabia'), L = SABIA(); e.classList.remove('on'); setTimeout(() => { e.textContent = L[ns++ % L.length]; e.classList.add('on'); }, ns ? 420 : 0); };
export const etapa = (t, k) => { if (!ts) { sabia(); ts = setInterval(sabia, 4200); } if (t) $('#etapa').textContent = t; $('#carga i').style.transform = `scaleX(${k})`; const F = $('#carregando'); F.style.setProperty('--p', Math.max(0, k - .1) ** 1.4); F.querySelectorAll('#rodona path').forEach((p, i) => p.classList.toggle('cheia', i < Math.floor(k * 8 + .01))); };
export const fimCarga = () => { clearInterval(ts); $('#carregador').classList.add('foi'); const F = $('#carregando'), B = $('#botoes'); F.classList.add('vai'); B.classList.remove('espera'); for (const e of [$('.modos')]) e.classList.add('surge'); setTimeout(() => { F.remove(); $('.modos').classList.remove('surge'); }, 1100); };

export class Menus {
  constructor(m) { // ui, jogo, E, som, U, acoes: { comeca, titulo, destrava, zera, aplica }
    Object.assign(this, m); const ui = this.ui; ui.aoAbrir = a => this[{ pausa: 'pausa', ajustes: 'ajustes', controles: 'controles', creditos: 'creditos', herois: 'herois' }[a]]?.(); for (const b of document.querySelectorAll('[data-vai]')) b.onclick = () => ui.abre(b.dataset.vai); $('#continua').onclick = () => ui.fecha(); $('#sai').onclick = () => this.acoes.titulo(); this.liga();
  }
  // ---------- título
  cartoes() {
    const j = this.jogo, S = { camp: j.le('camp'), livre: j.le('livre') }, M = $('.modos'); M.prepend($('#' + (S[OP.ultimo] ? OP.ultimo : S.livre && !S.camp ? 'livre' : 'camp')).parentNode);
    for (const id of ['camp', 'livre']) {
      const s = S[id], b = $('#' + id), r = $('#' + id + 'novo'), q = s?.camp, caps = j.camp.caps, fim = q?.fim, camp = id === 'camp', nome = camp && s ? caps[q?.c || 0].nome : ''; b.children[0].textContent = s ? camp ? 'Continuar campanha' : 'Continuar passeio' : camp ? 'Campanha' : 'Ilha livre';
      b.children[1].innerHTML = (camp ? caps.map((_, i) => fim || (s && i < q?.c) ? cv('#ff5a3c', '#0a4a58') : s && i === q?.c ? cv('#ff5a3c', '#0a4a58', 'este') : cv('#0a4a5838', '#0a4a5838', 'falta')) : MOINHOS.map(m => s?.moinhos?.[m.id] ? cv(m.cor[0] === '#ffcf33' ? m.cor[1] : m.cor[0], '#0a4a58') : cv('#0a4a5838', '#0a4a5838', 'falta'))).join('');
      b.children[2].textContent = s ? camp ? fim ? `Completa em ${horas(s.tempo)}. A ilha segue aberta` : `Capítulo ${(q?.c || 0) + 1}: ${nome}` : `${conta(s.moinhos)} de 6 cata-ventos, ${nFitas(s)} fitinhas, ${horas(s.tempo)}` : camp ? 'A história do vento, em oito capítulos' : 'Tudo aberto, na ordem que quiser'; if (!camp && OP.eu !== 'teo' && VIAJANTES[OP.eu]) b.children[2].textContent += `. Com ${VIAJANTES[OP.eu].nome}`;
      b.onclick = () => this.vai(id, s ? j.le(id) : null); r.hidden = !s; r.onclick = async () => { if (await this.ui.confirma({ titulo: camp ? 'Recomeçar a campanha?' : 'Recomeçar a ilha livre?', texto: `${camp ? fim ? `Você completou a campanha em ${horas(s.tempo)}.` : `Você está no capítulo ${(q?.c || 0) + 1}, ${nome}, com ${horas(s.tempo)} de jogo.` : `Você soltou ${conta(s.moinhos)} de 6 cata-ventos e juntou ${nFitas(s)} fitinhas, em ${horas(s.tempo)}.`} Recomeçar apaga isso para sempre.${S[camp ? 'livre' : 'camp'] ? camp ? ' O passeio na ilha livre continua guardado.' : ' A campanha continua guardada.' : ''}`, sim: 'Apagar e recomeçar', nao: 'Deixar como está' })) this.vai(id, null); };
    }
  }
  vai(modo, s) { OP.ultimo = modo; guardaOp(); this.jogo.modo = modo; this.acoes.comeca(s); }
  // ---------- pausa
  pausa() {
    const j = this.jogo, E = j.E, R = resumo(j), m = /^(Capítulo \d+): (.+)$/.exec(R.titulo), guardou = C.classList.contains('so') ? null : (j.salva(), !!j.le()), O = $('#objetivo'), obj = [O.firstElementChild?.textContent, O.lastElementChild?.textContent].filter(Boolean), num = (v, de, n) => `<div><dt>${n}</dt><dd>${v}${de ? `<small> de ${de}</small>` : ''}</dd></div>`;
    $('#agora').innerHTML = `<b class="etq">${esc(m ? m[1] : 'Até aqui')}</b><h3>${esc(m ? m[2] : R.titulo)}</h3><p>${esc(R.texto)}</p>${obj.length ? `<p class="meta"><b>${esc(obj[0])}</b>${esc(obj[1] || '')}</p>` : ''}<dl class="nums">${num(conta(E.moinhos), 6, 'cata-ventos')}${num(nFitas(E), j.fitas.pts.length, 'fitinhas')}${num(E.buz || 0, 0, 'búzios')}${num(horas(E.tempo), 0, 'de jogo')}</dl><p class="salvo">${guardou == null ? 'A conversa continua de onde parou.' : guardou ? 'Jogo salvo agora.' : 'Este navegador não deixou salvar o jogo.'}</p>`;
  }
  // ---------- heróis: com quem jogar (ilha livre) e quem vai junto
  herois() {
    const j = this.jogo, E = j.E, D = $('#abaherois'), C = j.cia, fora = document.body.classList.contains('inicio'), camp = !fora && j.modo === 'camp', eu = fora ? (VIAJANTES[OP.eu] ? OP.eu : 'teo') : C.eu, junto = fora ? '' : C.id;
    D.innerHTML = `<header><h2>Heróis</h2><p>${fora ? 'Com quem você quer passear na ilha livre? Na campanha, quem conta a história é Téo.' : camp ? 'Na campanha, quem conta a história é Téo. Quem você já encontrou pode ir junto, um de cada vez.' : 'Troque de personagem quando quiser. Quem você já encontrou pode ir junto, um de cada vez.'}</p></header><ul class="herois">${IDS.map(id => {
      const g = VIAJANTES[id], sou = id === eu, vai = id === junto, sei = fora || C.conhece(id), c = C.casa[id].pos, d = fora ? 0 : Math.hypot(c.x - j.jog.pos.x, c.z - j.jog.pos.z), est = sou ? fora ? 'Escolha de agora' : 'Você' : vai ? 'Está com você' : fora ? '' : sei ? `Está ${g.onde}` : `Dizem que está ${g.onde}, a ${d < 1000 ? `${Math.round(d / 10) * 10}\u00a0m` : `${(d / 1000).toFixed(1).replace('.', ',')}\u00a0km`}`;
      const b = []; if (!sou && !camp) b.push(['jogar', `Jogar com ${g.nome}`]); if (!fora && !sou) b.push(vai ? ['fica', 'Dispensar'] : sei ? ['vem', 'Chamar'] : ['mapa', 'Marcar no mapa']);
      return `<li class="${sou ? 'eu' : vai ? 'junto' : ''}" style="--c:${g.cor}"><figure><img src="img/herois/${id}.jpg" alt=""></figure><div><h3>${esc(g.nome)}</h3><small>${esc(g.arma)}</small><p>${esc(g.ajuda)}</p>${est ? `<p class="est">${esc(est)}</p>` : ''}<div class="bt">${b.map(([a, t]) => `<button data-h="${a}" data-id="${id}">${esc(t)}</button>`).join('')}</div>${golpes(id)}${!fora && E.treino?.[id] ? '<p class="tr">Treino feito</p>' : ''}</div></li>`;
    }).join('')}</ul>`;
    for (const b of D.querySelectorAll('[data-h]')) b.onclick = () => { const id = b.dataset.id, a = b.dataset.h, g = VIAJANTES[id]; this.som.toca('ui'); if (a === 'jogar') C.escolhe(id); if (fora) { this.herois(); this.cartoes(); return; } if (a === 'vem') C.chama(id); if (a === 'fica') C.dispensa(); if (a === 'mapa') { E.marca = { x: C.casa[id].pos.x, z: C.casa[id].pos.z }; this.ui.aviso(`Marca posta: ${g.onde.replace(/^n[oa]s? /, '')}`); } this.ui.fecha(); };
  }
  // ---------- ajustes
  liga() {
    const val = { vol: v => `${Math.round(v * 100)}%`, volm: v => `${Math.round(v * 100)}%`, sens: v => `${v.toFixed(2).replace(/0$/, '').replace('.', ',')}×` }, muda = (k, v) => { OP[k] = v; guardaOp(); conforto(); this.acoes.aplica(); };
    for (const id of ['vol', 'volm', 'sens']) { const e = $('#' + id), pinta = () => { e.style.setProperty('--v', `${(e.value - e.min) / (e.max - e.min) * 100}%`); e.nextElementSibling.textContent = val[id](+e.value); }; e.value = OP[id]; pinta(); e.addEventListener('input', () => { pinta(); muda(id, +e.value); if (id === 'vol') this.som.toca('ui'); }); }
    for (const id of ['inv', 'verfps', 'contraste', 'calmo', 'vibra']) { const e = $('#' + id); e.checked = OP[id]; e.addEventListener('input', () => { muda(id, e.checked); this.som.toca('ui'); if (id === 'vibra') this.E.vibra(200); }); }
    for (const g of document.querySelectorAll('[data-op]')) { const k = g.dataset.op, bs = [...g.children], cru = v => typeof OP[k] === 'boolean' ? v === '1' : typeof OP[k] === 'number' ? +v : v, marca = () => bs.forEach(b => b.setAttribute('aria-pressed', cru(b.dataset.v) === OP[k])); marca(); for (const b of bs) b.onclick = () => { muda(k, cru(b.dataset.v)); marca(); this.som.toca('ui'); if (k === 'qual') $('#recarrega').hidden = OP.qual === this.qual0; }; } this.qual0 = OP.qual;
    $('#recarrega button').onclick = () => { if (!C.classList.contains('inicio')) this.jogo.salva(); location.reload(); }; const ch = $('#cheia'); $('#lincheia').hidden = !document.fullscreenEnabled; ch.addEventListener('input', () => { if (ch.checked) RAIZ.requestFullscreen?.()?.catch?.(() => { ch.checked = false; }); else document.exitFullscreen?.(); }); document.addEventListener('fullscreenchange', () => { ch.checked = !!document.fullscreenElement; });
    $('#destrava').onclick = () => { this.ui.fecha(); this.acoes.destrava(); }; $('#zera').onclick = async () => { const j = this.jogo, camp = j.modo === 'camp', S = j.E.camp; if (await this.ui.confirma({ titulo: camp ? 'Apagar a campanha?' : 'Apagar a ilha livre?', texto: `${camp ? `Você está no capítulo ${(S?.c || 0) + 1}, ${j.camp.caps[S?.c || 0].nome}, com ${horas(j.E.tempo)} de jogo.` : `São ${conta(j.E.moinhos)} de 6 cata-ventos e ${nFitas(j.E)} fitinhas, em ${horas(j.E.tempo)}.`} Isso some para sempre, e a história recomeça na vila.`, sim: 'Apagar e recomeçar', nao: 'Deixar como está' })) { this.ui.fecha(); this.acoes.zera(); } };
  }
  ajustes() { const camp = this.jogo.modo === 'camp'; $('#zera').textContent = camp ? 'Apagar a campanha' : 'Apagar a ilha livre'; $('#zera').previousElementSibling.lastElementChild.textContent = camp ? 'A ilha livre fica guardada.' : 'A campanha fica guardada.'; }
  // ---------- controles: no toque, uma coluna; no computador, teclado e controle lado a lado, com destaque para o que está na mão
  controles() {
    const f = fonte(), D = $('#abacontroles'), k = (t, onde) => { const n = tecla(t, onde); return n ? `<kbd>${esc(n)}</kbd>` : ''; }; let h = ''; for (const [t, L] of TECLAS) { const li = L.filter(l => f !== 'toque' || l[2] !== '').map(([c, x, y]) => f === 'toque' ? `<li><span>${esc(y || x)}</span><div>${k(c, 'toque')}</div></li>` : `<li><span>${esc(x)}</span><div class="${f === 'teclado' ? '' : 'outro'}">${k(c, 'teclado')}</div><div class="${f === 'controle' ? '' : 'outro'}">${k(c, 'controle')}</div></li>`).join(''); if (li) h += `<section><h2>${esc(t)}</h2><ul>${f === 'toque' ? '' : `<li class="cab"><span></span><span class="${f === 'teclado' ? 'meu' : 'outro'}">Teclado e mouse</span><span class="${f === 'controle' ? 'meu' : 'outro'}">Controle</span></li>`}${li}</ul></section>`; }
    D.innerHTML = `<div class="quadro${f === 'toque' ? ' um' : ''}">${h}</div>`;
  }
  // ---------- créditos
  creditos() {
    const D = $('#abacreditos'); if (D.firstChild) return; const P = [['teo', 'Téo'], ['caramelo', 'Caramelo'], ...IDS.slice(1).map(id => [id, VIAJANTES[id].nome]), ...Object.entries(ELENCO).map(([id, [n]]) => [id, n]), ...POVO.map(q => [q.id, q.nome])];
    D.innerHTML = `<h2>Quem mora na ilha</h2><ul class="povo">${P.map(([id, n]) => `<li>${retrato(id) ? `<img src="${retrato(id)}" alt="" loading="lazy">` : ''}${esc(n)}</li>`).join('')}</ul><h2>Feito com</h2><p>Desenho em 3D: three.js, de Ricardo Cabello (mrdoob) e colaboradores, com licença MIT.</p><p>Letras: Shrikhand, de Jonny Pinhorn, e Figtree, de Erik Kennedy, as duas com licença aberta SIL.</p><p>Música, vento, mar e bichos: tudo sintetizado na hora, dentro do navegador. Nenhum som foi gravado.</p><p>Relevo, matas, casas e nuvens: gerados por código, sempre a mesma ilha.</p>`;
  }
}
