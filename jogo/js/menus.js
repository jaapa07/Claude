// Telas de menu: cada função devolve o HTML de uma aba; main.js cuida dos cliques (data-a) e desenha os retratos (data-cara, data-fera).
import { MONS, ITEMS, NAMES, MAPS, BANDOS } from './data.js';
import { ARTS, stats, FORJA, custoForja, MAXFORJA } from './battle.js';
export const need = lv => 40 + lv * 45;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  grupo: svg('<circle cx="9" cy="8" r="4"/><path d="M1.5 21c0-5 3.5-7.5 7.5-7.500s7.5 2.5 7.5 7.500z"/><path d="M15.5 4.300a4 4 0 0 1 0 7.400M18 14.300c2.9.8 4.5 3.2 4.5 6.700h-3.3"/>'),
  itens: svg('<path d="M9 2h6v3l-1 1.500c3.5 1 6 4 6 7.5 0 5-3.5 8-8 8s-8-3-8-8c0-3.5 2.5-6.5 6-7.500L9 5z"/>'),
  golpes: svg('<path d="M21.5 2.5 20 9 10.5 18.500l-5-5L15 4zM3 15.5 8.5 21 7 22.500l-2.2-1.300L2.5 23 1 21.500l1.8-2.300L1.5 17z"/>'),
  missoes: svg('<path d="M4 2h16v20l-4-2.500L12 22l-4-2.500L4 22zm4 5v2h8V7zm0 5v2h8v-2z" fill-rule="evenodd"/>'),
  feras: svg('<path d="M12 11c3.5 0 7 4 7 7.5 0 2-1.5 3-3.2 3-1.5 0-2.4-.8-3.8-.8s-2.3.8-3.8.8C6.5 21.5 5 20.5 5 18.5 5 15 8.5 11 12 11z"/><circle cx="4.5" cy="10.5" r="2.3"/><circle cx="19.5" cy="10.5" r="2.3"/><circle cx="9" cy="5.5" r="2.5"/><circle cx="15" cy="5.5" r="2.5"/>'),
  opcoes: svg('<path d="M3 5h9v3H3zm14 0h4v3h-4zM3 16h4v3H3zm9 0h9v3h-9z"/><circle cx="14.5" cy="6.5" r="3"/><circle cx="9.5" cy="17.5" r="3"/>'),
};
const COR = { gelM: ['#ff6f61', '#ffb3a6'], gelL: ['#ff9f2e', '#ffd48a'], gelG: ['#ffd23d', '#fff3b8'], arma: ['#8fd8ff', '#fff'], malha: ['#c9a3ff', '#fff'] };
export const icone = id => id === 'arma' || id === 'malha' ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="${COR[id][0]}">${id === 'arma' ? IC.golpes.replace(/<\/?svg[^>]*>/g, '') : '<path d="M12 2l9 3v7c0 5-4 8.5-9 10-5-1.5-9-5-9-10V5z"/>'}</svg>` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 2h7v3.200l-1 1.300C18 7.5 20.5 10.5 20.5 14c0 5-3.7 8-8.5 8s-8.5-3-8.5-8c0-3.5 2.5-6.5 6-7.500l-1-1.300z" fill="#e9fbf4" opacity=".35"/><path d="M5 13c2-1.5 4.5 1 7 0s5-1.5 7 0c.3 5-2.7 7.5-7 7.500S4.7 18 5 13z" fill="${COR[id][0]}"/><circle cx="9" cy="16" r="1.4" fill="${COR[id][1]}"/><path d="M8.5 2h7v2h-7z" fill="#b8794a"/></svg>`;
export const hora = s => `${s / 3600 | 0}h${String((s / 60 | 0) % 60).padStart(2, '0')}`;
const barra = (c, v, m, t) => `<div class="medida"><span>${t}</span><span class="bar ${c}"><i style="width:${Math.max(0, Math.min(100, v / m * 100))}%"></i></span><b>${Math.ceil(v)}/${m}</b></div>`;

// ---------- missões ----------
export const PASSOS = [['iara', 'Fale com Dona Berê, no alto da escada'], ['sigrun', 'Cruze o portal azul e fale com Thor'], ['vento', 'Responda ao enigma de Loki'], ['norte', 'Vença Hrym e recupere o martelo'], ['anubis', 'Cruze o portal dourado e passe pela balança de Anúbis'], ['sol', 'Vença Apófis no templo'], ['portao', 'Acenda os três braseiros do Santuário'], ['boss', 'Vença o Guardião Abissal'], ['fim', 'Leve as três centelhas para Dona Berê']];
export const GRANDES = { glacial: 'na neve, ao norte da ilha', rubro: 'nas dunas, ao sul', noturno: 'na mata perto do Santuário', dourado: 'no campo do leste', sombrio: 'no bosque do noroeste', serafim: 'na costa do sudeste' };
export const CACAS = [['gotejo', 4, 80, 'gelM', 1], ['abelha', 3, 100, 'gelM', 2], ['goblin', 3, 140, 'gelL', 1], ['lobo', 4, 180, 'gelM', 3], ['draugr', 3, 220, 'gelL', 2], ['mumia', 3, 240, 'gelL', 2], ['escorpiao', 3, 280, 'gelM', 4], ['cavaleiro', 3, 360, 'gelG', 1], ['draco', 3, 500, 'gelG', 2]];
/** para onde a história aponta agora, no mapa da ilha */
export const destino = f => !f.iara ? 'vila' : !f.norte ? 'norte' : !f.sol ? 'sol' : !f.boss ? 'santuario' : !f.fim ? 'vila' : null;
export const vencidos = S => Object.keys(GRANDES).filter(k => S.flags['v_' + k]).length;
const qtd = (id, n) => `${n} ${n > 1 ? ITEMS[id].name.replace('Gel', 'Géis').replace('dourado', 'dourados') : ITEMS[id].name}`;
/** paga as caçadas completas e devolve os avisos */
export function pagaCacas(S) { const o = []; CACAS.forEach(([id, n, ouro, item, q], i) => { if (!S.cacas[i] && (S.vistos[id] || 0) >= n) { S.cacas[i] = 1; S.gold += ouro; S.items[item] += q; o.push(`Caçada completa: ${MONS[id].name}. Você ganhou ${ouro} de ouro e ${qtd(item, q)}.`); } }); return o; }

// ---------- abas ----------
const ONDE = { praia: 'praia', campo: 'campo', neve: 'Fiorde de Eira e neve', areia: 'Vale do Sol e dunas', ruina: 'Santuário da Maré' };
const ondeVive = id => GRANDES[id] || { jotun: 'Fiorde de Eira', apofis: 'Vale do Sol Poente', guardiao: 'Santuário da Maré' }[id] || Object.keys(BANDOS).filter(b => BANDOS[b].some(g => g.includes(id))).map(b => ONDE[b]).join(', ');
const tecla = (k, touch) => k.split(' + ').map(p => `<kbd>${{ Frente: '→', Cima: '↑', Baixo: '↓', Arte: touch ? 'Arte' : 'K' }[p]}</kbd>`).join('<i>+</i>');
const IARA = [['Estilhaço', 'Atira um cristal no inimigo mais perto e recupera um pouco de TP.', 0], ['Maré Mansa', 'Cura quem estiver com menos da metade do HP.', 12], ['Chuva de Brasas', 'Faz chover fogo em cima do inimigo.', 14]];
export function abas(c) { return (c.luta ? ['itens', 'golpes', 'opcoes'] : ['grupo', 'itens', 'golpes', 'missoes', 'feras', 'opcoes']).map(k => `<button role="tab" aria-selected="${k === c.aba}" data-a="aba" data-v="${k}">${IC[k]}<span>${{ grupo: 'Grupo', itens: 'Itens', golpes: 'Golpes', missoes: 'Missões', feras: 'Criaturas', opcoes: 'Opções' }[k]}</span></button>`).join(''); }
const T = {
  grupo({ S, team }) {
    return `<div class="faixa"><span><small>Ouro</small><b>${S.gold}</b></span><span><small>Tempo</small><b>${hora(S.time)}</b></span><span><small>Lugar</small><b>${MAPS[S.map].name}</b></span></div><div class="grade">` + team.map(k => { const p = S.party[k], s = stats(k, p.lv, p); return `<article class="heroi${k === S.lead ? ' lider' : ''}"><span class="foto" data-cara="${k}"></span><div><h3>${NAMES[k]} <small>nível ${p.lv}</small></h3>${barra('hp', p.hp, s.hp, 'HP')}${barra('tp', p.tp, s.tp, 'TP')}${barra('xp', p.xp, need(p.lv), 'EXP')}</div><p class="dados"><span>Ataque <b>${Math.round(s.atk)}</b></span><span>Defesa <b>${Math.round(s.def)}</b></span><span>${FORJA[k][0]} <b>+${p.arma || 0}</b></span><span>${FORJA[k][1]} <b>+${p.malha || 0}</b></span></p>${k === S.lead ? '<em>Você comanda</em>' : ARTS[k] ? `<button data-a="lider" data-v="${k}">Comandar</button>` : '<em>Luta sozinha</em>'}</article>`; }).join('') + '</div>';
  },
  itens({ S, itens, serve }) {
    return `<p class="dica">Os géis valem para o grupo inteiro.</p>` + Object.entries(ITEMS).map(([id, i]) => { const n = itens[id], ok = n && serve(id); return `<div class="linha">${icone(id)}<div><b>${i.name} <small>×${n}</small></b><p>${i.desc}</p>${n && !ok ? '<p class="nota">O grupo não precisa disso agora.</p>' : ''}</div><button data-a="usar" data-v="${id}" ${ok ? '' : 'disabled'}>Usar</button></div>`; }).join('') + (itens.gelM + itens.gelL + itens.gelG ? '' : '<p class="dica">Acabou tudo. Zito, na vila, e Bastet, no deserto, vendem géis.</p>');
  },
  golpes({ S, team, quem, touch }) {
    const L = ARTS[quem], a = touch ? 'Atacar' : 'J', g = touch ? 'Defesa' : 'L', j = touch ? 'Pular' : 'Espaço', nv = S.party[quem].lv;
    return `<div class="quem">${team.map(k => `<button aria-pressed="${k === quem}" data-a="quem" data-v="${k}"><span data-cara="${k}"></span>${NAMES[k]}</button>`).join('')}</div>` + (L ? Object.values(L).map(m => `<div class="linha golpe${m.lv > nv ? ' trava' : ''}"><i class="gota" style="background:${m.c}"></i><div><b>${m.name}</b><p>${m.desc}</p>${m.lv > nv ? `<p class="nota">Aprende no nível ${m.lv}</p>` : ''}</div><span class="lado"><span>${tecla(m.key, touch)}</span><small>${m.tp} TP</small></span></div>`).join('') + `<h3>Para todos</h3><ul class="basico"><li><kbd>${a}</kbd> três vezes seguidas fecha uma sequência. O terceiro golpe empurra.</li><li><kbd>${g}</kbd> segurado corta quase todo o dano. Use quando aparecer o <b class="aviso">!</b></li><li><kbd>${j}</kbd> e <kbd>${a}</kbd> no ar acertam quem voa.</li><li>A barra amarela é o fôlego. Com ela vazia, seus golpes ficam fracos.</li></ul>` : '<p class="dica">Iara age sozinha e escolhe o feitiço certo.</p>' + IARA.map(([n, d, t]) => `<div class="linha golpe"><i class="gota" style="background:#8fd8ff"></i><div><b>${n}</b><p>${d}</p></div><span class="lado"><small>${t ? t + ' TP' : 'sem custo'}</small></span></div>`).join(''));
  },
  missoes({ S }) {
    const f = S.flags, at = PASSOS.findIndex(([k]) => !f[k]), v = vencidos(S);
    return `<h3>História <small>${PASSOS.filter(([k]) => f[k]).length} de ${PASSOS.length}</small></h3><ol class="passos">${PASSOS.map(([k, t], i) => f[k] || i <= at || at < 0 ? `<li class="${f[k] ? 'feito' : i === at ? 'agora' : ''}">${t}</li>` : '').join('')}${at >= 0 && PASSOS.slice(at + 1).some(([k]) => !f[k]) ? '<li class="depois">A história continua…</li>' : ''}</ol>
<h3>Caçadas do Seu Tonho <small>${CACAS.filter((_, i) => S.cacas[i]).length} de ${CACAS.length}</small></h3><p class="dica">Vença a quantidade pedida e a recompensa vem na hora.</p><div class="grade">${CACAS.map(([id, n, o, it, q], i) => { const c = Math.min(n, S.vistos[id] || 0); return `<div class="linha caca${S.cacas[i] ? ' feito' : ''}"><span class="mini" data-fera="${id}"></span><div><b>${MONS[id].name}</b><span class="bar xp"><i style="width:${c / n * 100}%"></i></span><p>${S.cacas[i] ? 'Recompensa recebida' : `${o} de ouro e ${qtd(it, q)}`}</p></div><strong>${c}/${n}</strong></div>`; }).join('')}</div>
<h3>Grandes adversários <small>${v} de 6</small></h3><p class="dica">Chefes opcionais, espalhados pela ilha. Os pontos roxos do mapa mostram onde estão.</p><div class="grade">${Object.entries(GRANDES).map(([id, o]) => `<div class="linha caca${f['v_' + id] ? ' feito' : ''}"><span class="mini" data-fera="${id}"></span><div><b>${MONS[id].name}</b><p>${f['v_' + id] ? 'Vencido' : 'Está ' + o}</p></div></div>`).join('')}</div>`;
  },
  feras({ S, fera }) {
    const ids = Object.keys(MONS), n = ids.filter(i => S.vistos[i]).length, m = MONS[fera];
    return `<div class="ficha">${m && S.vistos[fera] ? `<span class="foto" data-fera="${fera}"></span><div><h3>${m.name}</h3><p>Vive em: ${ondeVive(fera)}</p><p class="dados"><span>HP <b>${m.hp}</b></span><span>Ataque <b>${m.atk}</b></span><span>Defesa <b>${m.def}</b></span><span>EXP <b>${m.xp}</b></span><span>Ouro <b>${m.gold}</b></span><span>Vencidos <b>${S.vistos[fera]}</b></span></p></div>` : `<p>Você já venceu <b>${n}</b> das <b>${ids.length}</b> criaturas. ${n ? 'Toque numa delas para ver a ficha.' : 'As fichas aparecem aqui depois da primeira vitória.'}</p>`}</div><div class="album">${ids.map(i => `<button data-a="fera" data-v="${i}" class="${S.vistos[i] ? '' : 'oculto'}" ${S.vistos[i] ? '' : 'disabled'} aria-label="${S.vistos[i] ? MONS[i].name : 'Criatura desconhecida'}" aria-pressed="${i === fera}"><span data-fera="${i}"></span></button>`).join('')}</div>`;
  },
  opcoes({ S, luta, som, touch }) {
    return `<h3>Dificuldade</h3><div class="trio">${['Tranquilo', 'Normal', 'Difícil'].map((t, i) => `<button data-a="dif" data-v="${i}" aria-pressed="${S.dif === i}" ${luta ? 'disabled' : ''}>${t}</button>`).join('')}</div><p class="dica">${luta ? 'Dá para mudar fora da luta.' : ['Inimigos mais fracos, para curtir a história.', 'O equilíbrio original.', 'Inimigos mais fortes, com mais experiência e ouro.'][S.dif]}</p><h3>Som</h3><div class="trio"><button data-a="som" data-v="1" aria-pressed="${som}">Ligado</button><button data-a="som" data-v="0" aria-pressed="${!som}">Desligado</button></div><h3>Controles</h3><ul class="basico">${(touch ? [['Direcional', 'andar'], ['Botão amarelo', 'atacar, falar e abrir'], ['Arte', 'golpe especial; muda com a direção'], ['Defesa', 'segure para se proteger'], ['Pular', 'saltar na luta']] : [['WASD ou setas', 'andar'], ['J', 'atacar, falar e abrir'], ['K', 'arte; muda com a direção'], ['L', 'defender'], ['Espaço', 'pular'], ['1, 2 e 3', 'usar géis na luta'], ['M', 'menu']]).map(([k, t]) => `<li><kbd>${k}</kbd> ${t}</li>`).join('')}</ul>${luta ? '' : '<div class="trio"><button data-a="salvar">Salvar agora</button><button data-a="titulo">Salvar e sair</button></div>'}`;
  },
};
export const aba = c => T[c.aba](c);

// ---------- loja ----------
export function loja({ S, team, sec, fala }) {
  const L = sec === 'forja' ? team.flatMap(k => ['arma', 'malha'].map((t, i) => { const n = S.party[k][t] || 0, max = n >= MAXFORJA, c = custoForja(n); return `<div class="linha">${icone(t)}<div><b>${FORJA[k][i]} <small>de ${NAMES[k]}, +${n}</small></b><p>${max ? 'No máximo' : i ? 'Defesa +2,5' : 'Ataque +4'}</p></div><button data-a="forjar" data-v="${k}:${t}" ${max || S.gold < c ? 'disabled' : ''}>${max ? 'Pronto' : c + ' ouro'}</button></div>`; }))
    : Object.entries(ITEMS).map(([id, i]) => `<div class="linha">${icone(id)}<div><b>${i.name} <small>×${S.items[id]}</small></b><p>${i.desc}</p></div><button data-a="comprar" data-v="${id}" ${S.gold < i.price ? 'disabled' : ''}>${i.price} ouro</button></div>`);
  return `<p class="dica">${fala}</p><div class="faixa"><span><small>Seu ouro</small><b>${S.gold}</b></span></div><div class="trio"><button data-a="sec" data-v="itens" aria-pressed="${sec !== 'forja'}">Géis</button><button data-a="sec" data-v="forja" aria-pressed="${sec === 'forja'}">Forja</button></div>${L.join('')}`;
}

// ---------- fim da luta ----------
export function vitoria({ S, team, xp, gold, best, ups, avisos }) {
  return `<div class="faixa"><span><small>Experiência</small><b>+${xp}</b></span><span><small>Ouro</small><b>+${gold}</b></span><span><small>Sequência</small><b>${best}</b></span></div><div class="grade">${team.map(k => { const p = S.party[k]; return `<div class="linha caca"><span class="mini cara" data-cara="${k}" data-h="feliz"></span><div><b>${NAMES[k]} <small>nível ${p.lv}</small></b><span class="bar xp"><i style="width:${p.xp / need(p.lv) * 100}%"></i></span><p class="${ups[k] ? 'up' : ''}">${ups[k] || `faltam ${need(p.lv) - p.xp} para subir`}</p></div></div>`; }).join('')}</div>${avisos.map(a => `<p class="premio">${a}</p>`).join('')}`;
}
