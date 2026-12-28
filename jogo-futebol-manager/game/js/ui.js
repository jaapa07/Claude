// ===== Interface: telas, navegação, partida ao vivo =====
'use strict';
const $ = s => document.querySelector(s);
const UI = { view: 'office', anim: 0, scene: null, sort: { k: 'pos', d: 1 }, mkt: { pos: '', age: 40, min: 0, max: 0, cont: '', only: '', q: '' }, comp: null, round: null, match: null, offer: null, contract: null, setup: null, sqf: 'all' };
const VIEWS = [['office', 'Escritório'], ['assist', 'Assistentes'], ['squad', 'Elenco'], ['tactics', 'Tática'], ['training', 'Treino'], ['ct', 'CT'], ['stadium', 'Estádio'], ['market', 'Mercado'], ['youth', 'Base'], ['agents', 'Agentes'], ['staff', 'Comissão'], ['finance', 'Finanças'], ['comps', 'Competições'], ['board', 'Diretoria'], ['news', 'Notícias'], ['system', 'Jogo']];
const POS_ORDER = { GOL: 0, ZAG: 1, LAT: 2, VOL: 3, MEI: 4, PON: 5, ATA: 6 };
const MENTS = [[-2, 'Retranca'], [-1, 'Defensiva'], [0, 'Equilibrada'], [1, 'Ofensiva'], [2, 'Tudo ao ataque']];
const PRESS = [[0.8, 'Baixa (poupa físico)'], [1, 'Normal'], [1.2, 'Alta (cansa mais)']];

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 3200); }
function openModal(html, locked) { $('#mbox').innerHTML = html; const m = $('#modal'); m.classList.add('on'); m.dataset.locked = locked ? '1' : ''; postRender($('#mbox')); }
function closeModal() { $('#modal').classList.remove('on'); $('#mbox').innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('#modal').dataset.locked) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal').classList.contains('on') && !$('#modal').dataset.locked) closeModal();
  if (!S || !S.user || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $('#modal').classList.contains('on') || UI.match) return;
  const n = parseInt(e.key, 10); if (n >= 1 && n <= 9) go(VIEWS[n - 1][0]);
});
function postRender(root) { root.querySelectorAll('canvas[data-portrait]').forEach(cv => { const p = S.players[cv.dataset.portrait]; if (p) drawPortrait(cv, p, S.clubs[p.clubId]); }); root.querySelectorAll('canvas[data-asst]').forEach(cv => drawAgent(cv, { look: ASSIST[cv.dataset.asst].look })); root.querySelectorAll('canvas[data-agent]').forEach(cv => drawAgent(cv, S.agents[+cv.dataset.agent])); root.querySelectorAll('canvas[data-pros]').forEach(cv => { const x = (S.prospects || []).find(q => q.p.id === +cv.dataset.pros); if (x) drawPortrait(cv, x.p, null); }); }
const stars = rep => '★'.repeat(clamp(Math.ceil(rep / 20), 1, 5)) + '☆'.repeat(5 - clamp(Math.ceil(rep / 20), 1, 5));
const posTag = p => `<span class="pos ${p.pos}">${p.pos}</span>`;
const clubLink = (c, size = 20) => `${crestSVG(c, size)} <span>${esc(c.name)}</span>`;
function known(p) { return p.clubId === S.user.clubId || S.known[p.id] || (p.loan && p.loan.from === S.user.clubId); }
function fuzz(p) { return Math.max(0, Math.round(12 - 2 * fac('olheiros') - staffQ('scout') / 4)); }
function ovrTxt(p) { const o = ovr(p); if (known(p)) return `${o}`; const w = fuzz(p); if (!w) return `${o}`; const off = (hashN(p.id) % (w + 1)) - w / 2; const lo = Math.round(o - w / 2 + off), hi = lo + w; return `${clamp(lo, 1, 99)}–${clamp(hi, 1, 99)}`; }
// Selo de força: número grande, cor e nome do nível. Sem observação dos olheiros mostra a estimativa (~).
const OVR_TIERS = [[85, 'Craque', 't5'], [78, 'Ótimo', 't4'], [70, 'Bom', 't3'], [60, 'Regular', 't2'], [0, 'Fraco', 't1']];
function ovrTier(o) { return OVR_TIERS.find(t => o >= t[0]); }
function ovrRange(p) { const o = ovr(p); if (known(p)) return null; const w = fuzz(p); if (!w) return null; const off = (hashN(p.id) % (w + 1)) - w / 2; const lo = clamp(Math.round(o - w / 2 + off), 1, 99); return [lo, clamp(lo + w, 1, 99)]; }
function ovrBadge(p, big) {
  const r = ovrRange(p); const v = r ? Math.round((r[0] + r[1]) / 2) : ovr(p); const t = ovrTier(v);
  return `<span class="ob ${t[2]}${r ? ' est' : ''}${big ? ' big' : ''}" title="${r ? `Estimativa dos olheiros: ${r[0]} a ${r[1]}` : 'Força ' + v}"><b>${r ? '~' : ''}${v}</b><i>${r ? r[0] + '–' + r[1] : t[1]}</i></span>`;
}
function ovrLegend() { return `<div class="oblegend">${OVR_TIERS.map(t => `<span><i class="ob ${t[2]}"></i>${t[1]}${t[0] ? ' ' + t[0] + '+' : ''}</span>`).join('')}<span class="mute">~ = estimativa</span></div>`; }
function potTxt(p) { if (!known(p)) return '?'; const k = Math.round(p.pot / 20 * 2) / 2; return '★'.repeat(Math.floor(k)) + (k % 1 ? '½' : ''); }
function pTags(p) {
  let t = '';
  if (p.inj > 0) t += `<span class="tag red">lesão ${p.inj}s</span>`;
  if (p.sus > 0) t += `<span class="tag y">suspenso</span>`;
  if (p.listed === 1) t += `<span class="tag">à venda</span>`;
  if (p.listed === 2) t += `<span class="tag">p/ empréstimo</span>`;
  if (p.loan) t += `<span class="tag">${p.loan.from === S.user.clubId && p.clubId !== S.user.clubId ? 'emprestado' : 'por empréstimo'}</span>`;
  if (p.prom) t += `<span class="tag y">promessa</span>`;
  const dl = devLabel(p); if (dl && (p.clubId === S.user.clubId || known(p))) t += `<span class="tag ${dl[1] === 'r' ? 'red' : dl[1] === 'g' ? 'g' : dl[1] === 'y' ? 'y' : ''}">${dl[0]}</span>`;
  if (p.pre) t += `<span class="tag">pré-contrato</span>`;
  return t;
}
function bar(v, cls = '') { return `<div class="bar ${cls}"><i style="width:${clamp(v, 0, 100)}%"></i></div>`; }
function moodWord(v) { return v >= 75 ? 'ótima' : v >= 55 ? 'boa' : v >= 35 ? 'regular' : 'ruim'; }

function importBox(dark) {
  const bk = backupMeta(); const st = dark ? 'background:#0f2a1b;color:#fff;' : '';
  return `<div class="impbox"><p class="small">Cole aqui um <b>código de save</b> (começa com PFM) ou envie um <b>arquivo .pfm</b>.</p>
    <textarea id="imp" rows="3" style="width:100%;${st}border-radius:8px;font-family:monospace;font-size:11px" placeholder="PFM3.z...."></textarea>
    <div class="row" style="margin-top:6px"><button class="${dark ? 'alt' : ''}" data-act="import">Importar código</button>
    <label class="btnlike">Abrir arquivo .pfm<input type="file" id="impfile" accept=".pfm,.txt,.json,text/plain" data-chg="impfile" hidden></label>
    ${bk ? `<button class="${dark ? 'alt' : ''}" data-act="loadBackup">Backup de emergência · ${esc(bk.club)} ${bk.season}/s${bk.week}</button>` : ''}</div></div>`;
}
// ---------- Tela inicial ----------
function renderTitle() {
  cancelAnimationFrame(UI.anim); UI.match = null;
  const slots = [1, 2, 3, 9, 8].map(i => { const m = saveMeta(i); const nm = i === 9 ? 'Auto' : i === 8 ? 'Auto anterior' : 'Slot ' + i; if (i > 3 && !m) return ''; return `<button class="alt" data-act="load" data-slot="${i}" ${m ? '' : 'disabled'}>${nm}: ${m ? esc(m.club) + ' · ' + m.season + ' sem. ' + m.week : 'vazio'}</button>`; }).join('');
  $('#app').innerHTML = `<div class="title"><div class="box">
    <img src="icons/icon-192.png" class="appicon" alt="Logo do Prancheta Futebol Manager" width="96" height="96">
    <div class="logo">PRANCHETA</div>
    <canvas id="titlecv" class="pix" style="margin:10px 0;border-color:#ffd23f"></canvas>
    <p style="text-align:center;margin:6px 0 18px;color:#cfe9d6">Futebol Manager · clubes e ligas fictícios das Américas e da Europa</p>
    <div class="row" style="justify-content:center"><button data-act="newgame">Novo jogo</button></div>
    <h3 style="margin-top:20px;color:#ffd23f">Carregar</h3><div class="row">${slots}</div>
    <details style="margin-top:14px"><summary>Importar save (código ou arquivo)</summary>${importBox(true)}</details>
    <p class="small" style="color:#9fc7ab;margin-top:16px">Atalhos: teclas 1–9 trocam de aba. O jogo salva no seu navegador.</p>
  </div></div>`;
  UI.scene = withSceneRng(() => new TitleScene($('#titlecv'))); loopScene();
}
function renderSetup() {
  cancelAnimationFrame(UI.anim); UI.scene = null;
  const st = UI.setup; const co = S.countries[st.country];
  const lid = co.leagues[st.tier] || co.leagues[0];
  const clubs = S.comps[lid].clubs.map(id => S.clubs[id]).sort((a, b) => b.rep - a.rep);
  $('#app').innerHTML = `<div class="title"><div class="box" style="max-width:900px">
    <div class="logo" style="font-size:44px">NOVO JOGO</div>
    <div class="row" style="margin-top:14px">
      <label>Seu nome <input type="text" id="mgr" value="${esc(st.name)}" maxlength="24"></label>
      <label>País <select data-chg="setCountry">${Object.values(S.countries).map(c => `<option value="${c.id}" ${c.id === st.country ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      <label>Divisão <select data-chg="setTier">${co.leagues.map((l, i) => `<option value="${i}" ${i === st.tier ? 'selected' : ''}>${esc(S.comps[l].name)}</option>`).join('')}</select></label>
    </div>
    <div class="row" style="margin-top:10px"><button class="${st.zero ? 'alt' : ''}" data-act="careerPick">Escolher qualquer clube</button><button class="${st.zero ? '' : 'alt'}" data-act="career0">Carreira do zero (técnico desconhecido)</button></div>
    <div class="row" style="margin-top:10px"><span style="color:#cfe9d6">Estilo:</span><button class="${st.easy ? 'alt' : ''}" data-act="setEasy" data-on="0">Completo (você cuida de tudo)</button><button class="${st.easy ? '' : 'alt'}" data-act="setEasy" data-on="1">Tranquilo (assistentes cuidam do dia a dia)</button></div>
    <div class="row" style="margin-top:10px"><span style="color:#cfe9d6">Nomes:</span><label class="btnlike" style="background:transparent;color:#ffd23f;border-color:#ffd23f">Importar pacote de nomes<input type="file" accept=".json,application/json,text/plain" data-chg="packFile" hidden></label>${savedPack() ? `<span class="small" style="color:#9fc7ab">pacote "${esc(savedPack().nome || 'pacote')}" aplicado</span>` : ''}</div>
    ${st.zero ? `<p style="color:#cfe9d6">Você é um técnico desconhecido (★). Só clubes pequenos responderam. Escolha uma proposta e construa seu nome até os gigantes da Europa ligarem.</p>` : ''}
    <div class="clubpick">${(st.zero ? st.zero.map(id => S.clubs[id]) : clubs).map(c => `<button data-act="pickClub" data-id="${c.id}" class="${st.club === c.id ? 'on' : ''}">${crestSVG(c, 30)}<span><b>${esc(c.name)}</b><br><span class="stars">${stars(c.rep)}</span> <span class="small" style="color:#9fc7ab">${esc(c.city)}${st.zero ? ' · ' + esc(S.countries[c.country].name) + ' · ' + esc(S.comps[c.leagueId].name) : ''}</span></span></button>`).join('')}</div>
    <div class="row" style="margin-top:14px;justify-content:space-between"><button class="alt" data-act="title">Voltar</button>
    <span class="small" style="color:#cfe9d6">${st.club ? `Escolhido: <b>${esc(S.clubs[st.club].name)}</b> · caixa ${money(S.clubs[st.club].money * 0.8)}` : 'Escolha um clube. Clubes menores são mais desafiadores.'}</span>
    <button data-act="start" ${st.club ? '' : 'disabled'}>Começar carreira</button></div>
  </div></div>`;
}

// ---------- Moldura do jogo ----------
function renderGame() {
  const c = UC();
  document.documentElement.style.setProperty('--club1', lum(c.c1) > 0.85 ? shade(c.c2, 0) : c.c1);
  document.documentElement.style.setProperty('--club2', lum(c.c1) > 0.85 ? (lum(c.c2) > 0.6 ? '#111' : '#fff') : (lum(c.c1) > 0.6 ? '#111' : '#fff'));
  const unread = S.inbox.filter(m => !m.read).length;
  $('#app').innerHTML = `<header class="top"><div class="topin" id="topbar"></div></header>
  <nav class="tabs" aria-label="Seções">${VIEWS.map(([k, n], i) => `<button data-act="go" data-v="${k}" class="${UI.view === k ? 'on' : ''}" title="${i < 9 ? 'Tecla ' + (i + 1) : ''}">${n}${k === 'office' && unread ? `<span class="badge">${unread}</span>` : ''}</button>`).join('')}</nav>
  <main id="view"></main><div class="bottombar" id="bottombar"></div>`;
  renderTop(); renderView();
}
function renderTop() {
  const away = !!(UI.match && UI.matchAway); const c = UC(); const nx = nextUserMatches(1)[0];
  const half = S.slot === 0 ? 'meio de semana' : 'fim de semana';
  $('#topbar').innerHTML = `<div class="cl">${crestSVG(c, 34)}<span>${esc(c.name)}</span></div>
   <div class="meta"><span title="Sua reputação como técnico">Técnico <b class="stars" style="color:var(--hi)">${'★'.repeat(mgrStars(S.user.rep))}</b></span><span>Temporada <b>${S.season}</b> · semana <b>${S.week}</b>/${SEASON_WEEKS} · ${half}</span><span>Caixa <b>${money(c.money)}</b></span>${inWindow() ? '<span><b>Janela aberta</b></span>' : ''}
   ${nx ? `<span>Próximo: <b>${esc(S.clubs[isUserClub(nx.h) ? nx.a : nx.h].short)}</b> ${isUserClub(nx.h) ? '(casa)' : '(fora)'} · sem. ${nx.w}</span>` : ''}</div>
   <span class="row acts" style="flex-wrap:nowrap"><button data-act="save" class="sm">Salvar</button>${away ? '' : '<button class="sm ff" data-act="ffmenu" title="Avançar várias semanas">▶▶</button>'}${away ? '<button class="go live" data-act="backMatch">⚽ Voltar à partida</button>' : '<button class="go" data-act="advance">Avançar ▶</button>'}</span>`;
  const bb = $('#bottombar'); if (bb) bb.innerHTML = away ? `<button data-act="save">Salvar</button><button class="go live" data-act="backMatch" style="grid-column:span 2">⚽ Voltar à partida</button>` : `<button data-act="save">Salvar</button><button data-act="ffmenu">▶▶ Semanas</button><button class="go" data-act="advance">Avançar ▶</button>`;
}
function go(v) { if (UI.match) UI.matchAway = true; UI.view = v; cancelAnimationFrame(UI.anim); UI.scene = null; renderGame(); window.scrollTo(0, 0); }
function renderView() {
  cancelAnimationFrame(UI.anim);
  const el = $('#view'); el.innerHTML = (V[UI.view] || V.office)(); postRender(el);
  if (UI.view === 'ct') { UI.scene = withSceneRng(() => new CTScene($('#ctcv'), k => { document.querySelectorAll('.fac').forEach(x => x.classList.toggle('hl', x.dataset.k === k)); const t = document.querySelector(`.fac[data-k="${k}"]`); if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); })); UI.scene.onPerson = pid => playerModal(pid); loopScene(); }
  if (UI.view === 'stadium') { UI.scene = withSceneRng(() => new StadiumScene($('#stcv'))); loopScene(); }
  if (UI.view === 'training') { UI.scene = withSceneRng(() => new TrainingScene($('#trcv'))); loopScene(); }
  if (UI.view === 'youth') { UI.scene = withSceneRng(() => new YouthScene($('#youthcv'))); loopScene(); }
  if (UI.view === 'office') { UI.scene = withSceneRng(() => new OfficeScene($('#offcv'))); loopScene(); }
  if (UI.view === 'board') { const list = S.champions.filter(x => x.user).slice().reverse(); const cv = $('#trophycv'); let t = 0; UI.scene = { frame: () => { if (++t % 4 === 0) drawTrophyRoom(cv, list, t); } }; drawTrophyRoom(cv, list, 0); loopScene(); }
}
function loopScene() { let last = 0; const f = ts => { if (!UI.scene) return; if (ts - last > 33) { withSceneRng(() => UI.scene.frame()); last = ts; } UI.anim = requestAnimationFrame(f); }; UI.anim = requestAnimationFrame(f); }

// ---------- Telas ----------
const V = {};
V.office = () => {
  const c = UC(); const lg = S.comps[c.leagueId]; const tbl = sortTable(lg.table); const me = tbl.findIndex(r => r.id === c.id);
  const show = tbl.map((r, i) => ({ ...r, i })).filter(r => r.i < 3 || Math.abs(r.i - me) <= 2);
  const nx = nextUserMatches(5);
  const sq = c.squad.map(id => S.players[id]).filter(p => !p.youth && p.clubId === c.id);
  return `<section class="card" style="margin-bottom:14px;padding:0;overflow:hidden"><canvas id="offcv" class="pix" style="border:0;border-radius:0" aria-label="Sala do técnico"></canvas></section>
  ${pranchetaCard()}
  <div class="g2"><div class="grid" style="grid-template-columns:minmax(0,1fr)">
    <section class="card"><h2>Caixa de entrada</h2><div class="list">${S.inbox.filter(m => !m.done || !m.read).slice(0, 12).map(m => `<div class="mail ${m.read ? '' : 'unread'}" data-act="openMail" data-id="${m.id}">${m.read ? '<span style="width:9px"></span>' : '<span class="dot"></span>'}<div><b>${esc(m.title)}</b><div class="small mute">Sem. ${m.w}/${m.s} · ${esc(m.body).slice(0, 110)}${m.body.length > 110 ? '…' : ''}</div></div></div>`).join('') || '<p class="mute">Nada novo. Clique em Avançar.</p>'}</div>
    <div class="row" style="margin-top:8px">${S.inbox.length > 12 ? `<button class="sm" data-act="allMail">Ver todas (${S.inbox.length})</button>` : ''}${S.inbox.some(m => !m.read) ? '<button class="sm" data-act="readAll">Marcar avisos como lidos</button>' : ''}</div></section>
    <section class="card"><h2>Próximos jogos</h2><table><tbody>${nx.map(f => { const o = S.clubs[isUserClub(f.h) ? f.a : f.h]; return `<tr><td class="num">S${f.w}</td><td>${isUserClub(f.h) ? 'Casa' : 'Fora'}</td><td>${clubLink(o, 18)}</td><td class="small mute hide-s">${esc(S.comps[f.cid].name)}</td></tr>`; }).join('') || '<tr><td class="mute">Sem jogos marcados.</td></tr>'}</tbody></table></section>
  </div><div class="grid" style="grid-template-columns:minmax(0,1fr)">
    <section class="card"><h2>${esc(lg.name)}</h2><table><thead><tr><th>#</th><th>Clube</th><th class="r">J</th><th class="r">SG</th><th class="r">Pts</th></tr></thead><tbody>${show.map(r => `<tr class="${r.id === c.id ? 'me' : ''}"><td class="num">${r.i + 1}</td><td>${clubLink(S.clubs[r.id], 18)}</td><td class="r">${r.p}</td><td class="r">${r.gf - r.ga}</td><td class="r num"><b>${r.pts}</b></td></tr>`).join('')}</tbody></table>
    <button class="sm" data-act="go" data-v="comps" style="margin-top:8px">Tabela completa</button></section>
    <section class="card"><h2>Vestiário</h2><dl class="kv">
      <dt>Moral média</dt><dd>${moodWord(avg(sq.map(p => p.mor)))} ${bar(avg(sq.map(p => p.mor)))}</dd>
      <dt>Satisfação</dt><dd>${moodWord(avg(sq.map(p => p.happy)))} ${bar(avg(sq.map(p => p.happy)), 'y')}</dd>
      <dt>Lesionados</dt><dd>${sq.filter(p => p.inj > 0).map(p => esc(p.n)).join(', ') || 'nenhum'}</dd>
      <dt>Suspensos</dt><dd>${sq.filter(p => p.sus > 0).map(p => esc(p.n)).join(', ') || 'nenhum'}</dd>
      <dt>Diretoria</dt><dd>${Math.round(S.board.conf)}% de confiança ${bar(S.board.conf, S.board.conf < 30 ? 'r' : '')}</dd>
      <dt>Meta</dt><dd>${esc(S.board.goal.t)}</dd></dl></section>
    <section class="card"><h2>Últimas notícias</h2><div class="list small">${S.news.slice(0, 6).map(n => `<div>${n.imp ? '<b>' : ''}${esc(n.t)}${n.imp ? '</b>' : ''}</div>`).join('') || '<p class="mute">—</p>'}</div></section>
  </div></div>`;
};
V.squad = () => {
  const c = UC();
  let list = c.squad.map(id => S.players[id]).filter(p => !p.youth);
  list = list.concat(Object.values(S.players).filter(p => p.loan && p.loan.from === c.id && p.clubId !== c.id));
  if (UI.sqf === 'pro') list = list.filter(p => p.clubId === c.id);
  const k = UI.sort.k, d = UI.sort.d;
  const val = { pos: p => POS_ORDER[p.pos] * 100 - ovr(p), n: p => p.n, age: p => p.age, ovr: p => ovr(p), pot: p => p.pot, mor: p => p.mor, fit: p => p.fit, val: p => valueOf(p), wage: p => p.wage, until: p => p.until, gls: p => p.gls };
  list.sort((a, b) => { const x = val[k](a), y = val[k](b); return (x > y ? 1 : x < y ? -1 : 0) * d; });
  const th = (key, label, cls = '') => `<th data-sort="${key}" data-act="sort" class="${cls}">${label}${UI.sort.k === key ? (UI.sort.d > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  return `<section class="card"><div class="row" style="justify-content:space-between"><h2>Elenco (${list.length})</h2><div class="row"><span class="small mute">Folha: <b>${money(wageBill())}</b>/mês</span><select data-chg="sqf"><option value="all">Todos (incl. emprestados)</option><option value="pro" ${UI.sqf === 'pro' ? 'selected' : ''}>Só no clube</option></select></div></div>
  <div class="scroll"><table><thead><tr>${th('pos', 'Pos')}${th('n', 'Nome')}${th('age', 'Id', 'r')}${th('ovr', 'Força', 'r')}${th('pot', 'Pot.', 'hide-s')}${th('mor', 'Moral', 'hide-s')}${th('fit', 'Físico', 'hide-s')}${th('gls', 'Gols', 'r hide-s')}${th('val', 'Valor', 'r')}${th('wage', 'Salário', 'r hide-s')}${th('until', 'Contrato', 'r hide-s')}</tr></thead>
  <tbody>${list.map(p => `<tr class="click" data-act="player" data-id="${p.id}"><td>${posTag(p)}${p.alt ? `<span class="small mute"> ${p.alt[0]}</span>` : ''}</td><td><b>${esc(p.n)}</b>${pTags(p)}${p.fit < 70 ? '<span class="tag y">cansado</span>' : ''}<div class="small mute hide-s">${esc(PERSONAS[p.pers][0])}</div></td><td class="r">${p.age}</td><td class="r">${ovrBadge(p)}</td><td class="hide-s stars">${potTxt(p)}</td><td class="hide-s">${bar(p.mor, p.mor < 40 ? 'r' : '')}</td><td class="hide-s">${bar(p.fit, p.fit < 70 ? 'y' : '')}</td><td class="r hide-s">${p.gls}</td><td class="r small" style="white-space:nowrap">${money(valueOf(p))}</td><td class="r hide-s">${money(p.wage)}</td><td class="r hide-s">${p.until}</td></tr>`).join('')}</tbody></table></div></section>`;
};
V.tactics = () => {
  const c = UC();
  if (!c.lineup || c.lineup.form !== c.form) { const L = lineupFor(c); c.lineup = { form: c.form, slots: L.slots.map(s => ({ pid: s.pid })), subs: L.subs }; }
  const L = lineupFor(c); c.lineup.slots = L.slots.map(s => ({ pid: s.pid })); c.lineup.subs = L.subs;
  UI.asstNote = assistOn('tec') ? assistNote('tec', 'O Auxiliar Técnico escala o melhor time disponível antes de cada jogo. Você ainda escolhe a formação e o estilo.', 'Escalar eu mesmo') : '';
  const pool = c.squad.map(id => S.players[id]).filter(p => !p.youth && p.clubId === c.id);
  const st = strengthOf(L.slots, c.ment);
  const opt = (role, sel) => pool.slice().sort((a, b) => effRating(b, role) - effRating(a, role)).map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''} ${!available(p) ? 'disabled' : ''}>${p.pos} · ${esc(p.n)} · ${ovrFor(p, role)}${p.pos !== role ? ' (improvisado)' : ''}${p.inj > 0 ? ' · lesionado' : p.sus > 0 ? ' · suspenso' : ''}</option>`).join('');
  return `${UI.asstNote}<div class="g2"><section class="card"><div class="row" style="justify-content:space-between"><h2>Escalação</h2><button class="sm" data-act="autoXI">Escalar automaticamente</button></div>
   <div class="pitch">${L.slots.map((s, i) => `<div class="slot" style="left:${(s.role === 'GOL' ? 8 : 25 + (s.x - 0.15) / 0.85 * 70).toFixed(1)}%;top:${(s.y * 80 + 10).toFixed(1)}%"><div class="r">${s.role}</div><select data-chg="slot" data-i="${i}" aria-label="${POS_NAME[s.role]}">${opt(s.role, s.pid)}</select></div>`).join('')}</div>
   <h3 style="margin-top:14px">Banco (7)</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px">${[0, 1, 2, 3, 4, 5, 6].map(i => `<select data-chg="bench" data-i="${i}"><option value="">—</option>${pool.filter(p => !L.slots.some(s => s.pid === p.id)).map(p => `<option value="${p.id}" ${L.subs[i] === p.id ? 'selected' : ''} ${!available(p) ? 'disabled' : ''}>${p.pos} · ${esc(p.n)} · ${ovr(p)}${p.inj > 0 ? ' · lesionado' : p.sus > 0 ? ' · suspenso' : ''}</option>`).join('')}</select>`).join('')}</div></section>
   <section class="card"><h2>Estilo de jogo</h2>
   <label>Formação<br><select data-chg="form">${Object.keys(FORMS).map(f => `<option ${f === c.form ? 'selected' : ''}>${f}</option>`).join('')}</select></label><br><br>
   <label>Mentalidade<br><select data-chg="ment">${MENTS.map(([v, n]) => `<option value="${v}" ${v === (c.ment || 0) ? 'selected' : ''}>${n}</option>`).join('')}</select></label><br><br>
   <label>Pressão na saída de bola<br><select data-chg="press">${PRESS.map(([v, n]) => `<option value="${v}" ${v === (c.press || 1) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <h3 style="margin-top:16px">Força do time</h3>
   ${[['Goleiro', st.gk], ['Defesa', st.def], ['Meio-campo', st.mid], ['Ataque', st.att]].map(([n, v]) => `<div class="attr"><span>${n}</span>${bar(v)}<span class="num">${Math.round(v)}</span></div>`).join('')}
   <p class="small mute" style="margin-top:10px">Mais zagueiros reforçam a defesa; mais meias ganham a posse; mais atacantes criam chances. A mentalidade troca defesa por ataque. Jogadores fora de posição rendem menos.</p></section></div>`;
};
V.training = () => {
  const c = UC(); const pool = c.squad.map(id => S.players[id]).filter(p => p.clubId === c.id);
  const P = trainPlanFor(c); const devOn = assistOn('dev');
  return `${devOn ? assistNote('dev', 'O Preparador monta a agenda e o treino individual de cada jogador toda semana. Mudanças feitas aqui valem até a próxima semana.', 'Treinar eu mesmo') : `<div class="anote" style="--ac:${ASSIST.dev.cor}"><canvas class="portrait" data-asst="dev"></canvas><div><b>Dica do Preparador:</b> <span class="small">agenda ideal agora: ${P.plan.map(k => TRAIN_TYPES[k]).join(', ')} · intensidade ${['leve', 'normal', 'pesada'][P.int]}. O time mais precisa de treino ${TRAIN_TYPES[P.need].toLowerCase()}.</span></div><div class="row" style="gap:6px"><button class="sm pri" data-act="applyTips">Aplicar dicas</button><button class="sm" data-act="pendAssist" data-k="dev">Deixar com ele</button></div></div>`}<section class="card" style="margin-bottom:14px"><h2>Treino no campo</h2><canvas id="trcv" class="pix" aria-label="Jogadores treinando"></canvas><p class="small mute" style="margin-top:6px">Os exercícios no campo seguem a agenda da semana. Quem evoluiu ganha um "+1" em cima da cabeça.</p></section>
  <div class="g2"><section class="card"><h2>Agenda da semana</h2>
   <div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:6px">${DAYS.map((d, i) => `<label class="small">${d}<br><select data-chg="plan" data-i="${i}" style="width:100%">${Object.entries(TRAIN_TYPES).map(([k, n]) => `<option value="${k}" ${S.train.plan[i] === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}</div>
   <label style="display:block;margin-top:12px">Intensidade <select data-chg="int">${['Leve', 'Normal', 'Pesada'].map((n, i) => `<option value="${i}" ${S.train.int === i ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <p class="small mute">Técnico melhora passe, drible, finalização, desarme e cabeceio. Físico melhora velocidade, resistência e força. Tático melhora visão, posicionamento e garra. Recuperação reduz lesões. Bola parada ajuda cabeceio e finalização. Treino pesado evolui mais, mas machuca mais.</p>
   <h3>Bônus do clube</h3><div class="chips"><span class="chip">Campos nv ${fac('campo')}</span><span class="chip">Academia nv ${fac('academia')}</span><span class="chip">Análise nv ${fac('video')}</span><span class="chip">Prep. físico ${staffQ('fis')}/20</span><span class="chip">Trein. técnico ${staffQ('tec')}/20</span><span class="chip">Trein. goleiros ${staffQ('gol')}/20</span></div></section>
   <section class="card"><h2>Treino individual</h2><p class="small mute">Escolha um atributo para cada jogador focar: ele evolui 2,5× mais rápido nesse ponto. A coluna <b>Dica</b> mostra o que o Preparador recomenda para a posição dele.</p>
   <div class="tlist">${pool.sort((a, b) => POS_ORDER[a.pos] - POS_ORDER[b.pos]).map(p => { const sg = trainSuggest(p); const ok = sg && p.focus === sg.k; return `<div class="trow"><div class="thead">${posTag(p)} <b class="click" data-act="player" data-id="${p.id}">${esc(p.n)}</b>${p.youth ? '<span class="tag">base</span>' : ''}<span style="margin-left:auto">${ovrBadge(p)}</span></div>
     ${sg ? `<div class="tipline ${ok ? 'ok' : ''}" title="${esc(sg.why)}">${ok ? '✓ ' : '💡 '}${esc(sg.short)}</div>` : ''}
     <select data-chg="focus" data-id="${p.id}"><option value="">Foco: geral</option>${ATTRS.filter(k => k !== 'ref' || p.pos === 'GOL').map(k => `<option value="${k}" ${p.focus === k ? 'selected' : ''}>Foco: ${ATTR_NAME[k]}${sg && sg.k === k ? ' ★ dica' : ''}</option>`).join('')}</select></div>`; }).join('')}</div></section></div>`;
};
V.ct = () => {
  const c = UC();
  return `<div class="g2"><section class="card"><h2>Centro de Treinamento</h2><canvas id="ctcv" class="pix" aria-label="Mapa do CT em pixel art"></canvas><p class="small mute" style="margin-top:6px">Clique num prédio para ver a obra. Os bonequinhos são seus jogadores; os lesionados andam de muleta até o departamento médico.</p>
   ${c.builds.length ? `<h3>Obras em andamento</h3>${c.builds.map(b => `<div class="attr"><span>${b.k === 'estadio' ? 'Estádio' : b.k === 'boxes' ? 'Camarotes' : FAC[b.k].n}</span>${bar(100 * (1 - b.left / b.total), 'y')}<span class="num">${b.left}s</span></div>`).join('')}` : ''}</section>
   <section class="card"><h2>Instalações</h2><p class="small mute">Manutenção mensal atual: <b>${money(maintenance())}</b>. Até 2 obras ao mesmo tempo. Níveis altos exigem reputação do clube (${c.rep}).</p>
   ${FAC_KEYS.map(k => { const b = buildInfo(k); const busy = c.builds.some(x => x.k === k); return `<div class="fac" data-k="${k}"><div class="lv">${c.fac[k]}</div><div style="flex:1"><b>${FAC[k].n}</b><div class="small mute">${FAC[k].d}</div>${b ? `<div class="small">Nível ${b.to}: ${money(b.cost)} · ${b.weeks} semanas${b.rep > c.rep ? ` · <span class="bad">rep. ${b.rep}</span>` : ''}</div>` : '<div class="small good">Nível máximo</div>'}</div>${b ? `<button class="sm ${busy ? '' : 'pri'}" data-act="build" data-k="${k}" ${busy || b.rep > c.rep || c.money < b.cost ? 'disabled' : ''}>${busy ? 'Em obra' : c.fac[k] ? 'Melhorar' : 'Construir'}</button>` : ''}</div>`; }).join('')}</section></div>`;
};
V.stadium = () => {
  const c = UC(); const cap = Math.round(c.cap * STADIUM_STEP[c.stadLvl]);
  const nx = nextUserMatches(4).find(f => isUserClub(f.h));
  const exp = nx ? attendanceFor(c, S.clubs[nx.a], S.comps[nx.cid].type !== 'league') : null;
  const bs = buildInfo('estadio'), bb = buildInfo('boxes');
  return `<div class="g2"><section class="card"><h2>Estádio do ${esc(c.name)}</h2><canvas id="stcv" class="pix" aria-label="Estádio em pixel art"></canvas>
   <div class="grid" style="margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
   <div><div class="mute small">Capacidade</div><div class="px" style="font-size:26px">${fmtInt(cap)}</div></div>
   <div><div class="mute small">Último público</div><div class="px" style="font-size:26px">${S.lastAtt ? fmtInt(S.lastAtt.att) : '—'}</div></div>
   <div><div class="mute small">Torcedores</div><div class="px" style="font-size:26px">${fmtInt(c.fans)}</div></div>
   <div><div class="mute small">Humor da torcida</div><div class="px" style="font-size:26px">${moodWord(c.mood || 60)}</div></div></div></section>
   <section class="card"><h2>Ingressos</h2><label>Preço médio: <b class="num" id="pval">R$ ${c.price}</b><br><input type="range" min="5" max="${Math.round(200 * (0.6 + 0.4 * wealthOf(c)))}" value="${c.price}" data-chg="price" style="width:100%"></label>
   ${nx ? `<p>Próximo jogo em casa: <b>${esc(S.clubs[nx.a].name)}</b> (sem. ${nx.w}). Público estimado: <b id="pexp">${fmtInt(exp)}</b> · renda ≈ <b id="pinc">${money(exp * c.price)}</b></p>` : '<p class="mute">Sem jogo em casa à vista.</p>'}
   <p class="small mute">Ingresso caro afasta torcida; lotar o estádio melhora o humor. Camarotes rendem em todo jogo em casa.</p>
   <h3>Obras</h3>
   <div class="fac"><div class="lv">${c.stadLvl}</div><div style="flex:1"><b>Ampliar arquibancadas</b>${bs ? `<div class="small">Para ${fmtInt(c.cap * STADIUM_STEP[bs.to])} lugares: ${money(bs.cost)} · ${bs.weeks} semanas${bs.rep > c.rep ? ` · <span class="bad">rep. ${bs.rep}</span>` : ''}</div>` : '<div class="small good">Máximo</div>'}</div>${bs ? `<button class="sm pri" data-act="build" data-k="estadio" ${c.builds.some(b => b.k === 'estadio') || bs.rep > c.rep || c.money < bs.cost ? 'disabled' : ''}>Ampliar</button>` : ''}</div>
   <div class="fac"><div class="lv">${c.boxes || 0}</div><div style="flex:1"><b>Camarotes</b>${bb ? `<div class="small">${money(bb.cost)} · ${bb.weeks} semanas (exige estádio nv ${bb.to + 1})</div>` : '<div class="small good">Máximo</div>'}</div>${bb ? `<button class="sm pri" data-act="build" data-k="boxes" ${c.builds.some(b => b.k === 'boxes') || c.stadLvl < bb.to + 1 || c.money < bb.cost ? 'disabled' : ''}>Construir</button>` : ''}</div>
   <p class="small mute">Nível 3 do estádio ganha refletores, nível 4 ganha telão e nível 5 ganha cobertura.</p></section></div>`;
};
// Alcance do mercado: no máximo uma divisão acima da sua (Série D contrata até Série C, etc.)
function marketReach() {
  const me = UC(); const co = S.countries[me.country]; const lg = S.comps[me.leagueId]; const t = lg.tier;
  const upTier = t >= 3 ? t - 1 : t; /* D→até C, C→até B, B→só B pra baixo, A→nível da A */ const upLid = co.leagues[upTier - 1]; const up = S.comps[upLid];
  const maxRep = Math.max(...up.clubs.map(id => S.clubs[id].rep)) + (t === 1 ? 4 : 0); /* clubes de outros países entram até esse tamanho */
  const ovrCap = Math.round(Math.max(...up.clubs.map(id => lvlCached(id))) + 3);
  const nm = l => l.name.replace(/^Liga Brasileira /, ''); const label = t === 1 ? `nível da ${nm(lg)}` : upTier === t ? `até a ${nm(up)} (sua divisão)` : `até a ${nm(up)}`;
  return { ok: cl => cl && (cl.country === me.country ? S.comps[cl.leagueId].tier >= upTier : cl.rep <= maxRep), ovr: ovrCap, label };
}
V.market = () => {
  const f = UI.mkt; const me = UC();
  let res = Object.values(S.players).filter(p => p.clubId !== me.id && !p.youth && !(p.loan && p.loan.from === me.id));
  if (f.reach === undefined) f.reach = true; const R = marketReach();
  if (f.reach) res = res.filter(p => p.clubId === 0 ? ovr(p) <= R.ovr : R.ok(S.clubs[p.clubId]));
  if (f.pos) res = res.filter(p => p.pos === f.pos);
  if (f.age) res = res.filter(p => p.age <= f.age);
  if (f.min) res = res.filter(p => ovr(p) >= f.min - (known(p) ? 0 : fuzz(p) / 2));
  if (f.max) res = res.filter(p => valueOf(p) <= f.max);
  if (f.cont) res = res.filter(p => p.clubId === 0 ? f.cont === 'free' : (f.cont === 'free' ? false : (S.clubs[p.clubId].country === f.cont || S.clubs[p.clubId].cont === f.cont)));
  if (f.only === 'listed') res = res.filter(p => p.listed);
  if (f.only === 'ending') res = res.filter(p => p.until <= S.season);
  if (f.only === 'watch') res = res.filter(p => (S.watch || []).includes(p.id));
  if (f.q) { const q = f.q.toLowerCase(); res = res.filter(p => p.n.toLowerCase().includes(q) || (S.clubs[p.clubId]?.name || '').toLowerCase().includes(q)); }
  res.sort((a, b) => ovr(b) - ovr(a)); const total = res.length; res = res.slice(0, 80);
  const mine = me.squad.map(id => S.players[id]).filter(p => p.listed);
  return `<section class="card"><div class="row" style="justify-content:space-between"><h2>Mercado</h2><span class="${inWindow() ? 'good' : 'bad'} small"><b>${inWindow() ? 'Janela de transferências ABERTA' : 'Janela fechada'}</b> · janelas nas semanas 1–8 e 23–27 · livres e pré-contratos a qualquer momento</span></div>
   <div class="row" style="margin:8px 0 12px">
    <input type="text" placeholder="Nome ou clube" value="${esc(f.q)}" data-chg="mq" style="width:170px">
    <select data-chg="mpos"><option value="">Todas posições</option>${POS.map(p => `<option ${f.pos === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
    <label class="small">Idade até <input type="number" min="16" max="40" value="${f.age}" data-chg="mage" style="width:70px"></label>
    <label class="small">Força mín. <input type="number" min="0" max="99" value="${f.min}" data-chg="mmin" style="width:70px"></label>
    <select data-chg="mmax"><option value="0">Qualquer valor</option>${[5e5, 2e6, 5e6, 15e6, 40e6].map(v => `<option value="${v}" ${f.max == v ? 'selected' : ''}>até ${money(v)}</option>`).join('')}</select>
    <select data-chg="mcont"><option value="">Mundo</option><option value="SUL" ${f.cont === 'SUL' ? 'selected' : ''}>América do Sul</option><option value="EUR" ${f.cont === 'EUR' ? 'selected' : ''}>Europa</option><option value="NCA" ${f.cont === 'NCA' ? 'selected' : ''}>Am. Norte/Central</option>${Object.values(S.countries).map(c => `<option value="${c.id}" ${f.cont === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="free" ${f.cont === 'free' ? 'selected' : ''}>Sem clube (livres)</option></select>
    <select data-chg="mreach"><option value="1" ${f.reach ? 'selected' : ''}>Do meu alcance: ${esc(R.label)}</option><option value="0" ${f.reach ? '' : 'selected'}>Mundo todo (sem filtro)</option></select>
    <select data-chg="monly"><option value="">Todos</option><option value="listed" ${f.only === 'listed' ? 'selected' : ''}>Só à venda</option><option value="ending" ${f.only === 'ending' ? 'selected' : ''}>Contrato acabando</option><option value="watch" ${f.only === 'watch' ? 'selected' : ''}>Minha lista de observação</option></select>
   </div>
   ${f.reach ? `<p class="small reachnote">🎯 Mostrando só jogadores que o clube consegue contratar: <b>${esc(R.label)}</b>. Série D contrata até a C, a C até a B e a B só da B para baixo. Times de fora entram se forem do mesmo tamanho.</p>` : ''}<p class="small mute">${total} jogadores encontrados${total > 80 ? ' (mostrando 80)' : ''}. Força com <b>~</b> é estimativa: abra o jogador e mande observar para ver o número exato. Olheiros melhores (nível ${fac('olheiros')}) erram menos.</p>${ovrLegend()}
   <div class="scroll"><table><thead><tr><th>Pos</th><th>Nome</th><th class="r">Id</th><th class="r">Força</th><th class="r">Valor</th><th class="r hide-s">Contrato</th></tr></thead><tbody>
   ${res.map(p => { const cl = S.clubs[p.clubId]; return `<tr class="click" data-act="player" data-id="${p.id}"><td>${posTag(p)}</td><td><b>${esc(p.n)}</b>${pTags(p)}<div class="small mute">${cl ? clubLink(cl, 14) : 'livre'}</div></td><td class="r">${p.age}</td><td class="r">${ovrBadge(p)}</td><td class="r small" style="white-space:nowrap">${money(valueOf(p))}</td><td class="r hide-s">${p.until}</td></tr>`; }).join('')}</tbody></table></div></section>
   <section class="card" style="margin-top:14px"><h2>Meus jogadores na vitrine</h2>${mine.length ? `<table><tbody>${mine.map(p => `<tr class="click" data-act="player" data-id="${p.id}"><td>${posTag(p)}</td><td>${esc(p.n)}</td><td>${p.listed === 1 ? 'à venda' : 'para empréstimo'}</td><td class="r">${money(valueOf(p))}</td></tr>`).join('')}</tbody></table>` : '<p class="mute">Nenhum. Abra a ficha de um jogador do elenco para colocá-lo à venda ou para empréstimo.</p>'}</section>`;
};
V.youth = () => {
  const c = UC(); const ys = c.squad.map(id => S.players[id]).filter(p => p.youth);
  const perYear = 2 + Math.floor(fac('aloj') / 2) + (fac('base') >= 4 ? 1 : 0);
  const lv = (n, max = 5) => `<span class="lvbar" aria-label="nível ${n} de ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  return `${assistOn('base') ? assistNote('base', 'A Coordenadora da Base promove quem fica pronto, dispensa quem não vai vingar e busca promessas dentro do orçamento.', 'Cuidar eu mesmo') : ''}<section class="card" style="margin-bottom:14px"><h2>Garotos da base</h2><canvas id="youthcv" class="pix" aria-label="Garotos da base treinando"></canvas></section>
  <div class="g2"><section class="card"><h2>Categorias de base</h2><p class="small mute" style="margin:4px 0 8px">${ys.length ? `${ys.length} jovem(ns) no grupo` : 'Nenhum jovem no grupo agora'}</p>
   ${ys.length ? `<div class="ylist">${ys.map(p => `<div class="yrow"><div class="yhead">${posTag(p)} <b class="click" data-act="player" data-id="${p.id}">${esc(p.n)}</b>${pTags(p)}</div>
     <div class="ystats"><span><small>Idade</small><b class="num">${p.age}</b></span><span><small>Força</small><b class="ovr">${ovrBadge(p)}</b></span><span><small>Potencial</small><b class="stars">${potTxt(p)}</b></span></div>
     <div class="ybtn"><button class="sm pri" data-act="promote" data-id="${p.id}">Promover</button><button class="sm warn" data-act="release" data-id="${p.id}">Dispensar</button></div></div>`).join('')}</div>` : '<p class="mute">Uma nova turma de garotos chega todo início de temporada. Você também pode buscar promessas com os olheiros, logo abaixo.</p>'}</section>
   <section class="card"><h2>Estrutura da base</h2>
    <div class="facrow"><b>Categorias de base</b><span>${lv(fac('base'))} <span class="num">${fac('base')}/5</span></span><span class="what">Quanto maior o nível, melhores e mais talentosos os garotos que chegam.</span></div>
    <div class="facrow"><b>Alojamento</b><span>${lv(fac('aloj'))} <span class="num">${fac('aloj')}/5</span></span><span class="what">Chegam <b>${perYear} garotos novos</b> por temporada.</span></div>
    <div class="facrow"><b>Treinador técnico</b><span>${lv(Math.round(staffQ('tec') / 4))} <span class="num">${staffQ('tec')}/20</span></span><span class="what">Faz os jovens evoluírem mais rápido.</span></div>
   <p class="small mute" style="margin-top:8px">Os jovens treinam com o elenco. Quando um estiver pronto, toque em <b>Promover</b> para poder escalá-lo. Craques raros (5 estrelas de potencial) aparecem quando a base é forte.</p>
   <button data-act="go" data-v="ct">Melhorar instalações</button></section></div>
  <section class="card" style="margin-top:14px"><h2>Caça a promessas</h2><p class="small mute">Mande olheiros para descobrir garotos de 15 a 18 anos. As estrelas são uma estimativa: quanto melhores seus olheiros, menor o erro (±${prospectStars({ id: 1, pot: 70 }).err} pontos). Depois de contratado, o futuro dele depende de você: minutos em campo, moral, treino e estrutura fazem uma joia estourar ou se perder no caminho.</p>
   <div class="row">${SCOUT_REGIONS.map(r => `<button class="sm" data-act="trip" data-r="${r[0]}">${esc(r[1])} · ${money(scoutCost(r))}</button>`).join('')}</div>
   ${(S.trips || []).length ? `<p class="small">Viagens em andamento: ${S.trips.map(t => esc(SCOUT_REGIONS.find(x => x[0] === t.r)[1]) + ' (' + t.left + ' sem.)').join(', ')}</p>` : ''}
   ${(S.prospects || []).length ? `<div class="scroll"><table><thead><tr><th>Pos</th><th>Nome</th><th class="r">Id</th><th>Origem</th><th class="r">Força</th><th>Potencial (estim.)</th><th class="r">Custo</th><th></th></tr></thead><tbody>${S.prospects.map(({ p }) => `<tr><td>${posTag(p)}</td><td><canvas class="portrait" data-pros="${p.id}" style="width:28px;height:28px;vertical-align:middle;border-width:1px"></canvas> <b>${esc(p.n)}</b><div class="small mute">${esc(PERSONAS[p.pers][0])}</div></td><td class="r">${p.age}</td><td class="small">${esc(p.prospect.from)}</td><td class="r">${ovrBadge(p)}</td><td class="stars">${prospectStars(p).txt}</td><td class="r">${money(p.prospect.fee)}</td><td><button class="sm pri" data-act="signPros" data-id="${p.id}">Contratar</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="mute small">Nenhuma promessa na lista. Mande uma viagem de olheiros.</p>'}</section>`;
};
V.staff = () => {
  const roles = Object.keys(STAFF_ROLES);
  const eff = { aux: 'Bônus nas partidas e na evolução mental', fis: 'Evolução física e recuperação', gol: 'Evolução dos goleiros', tec: 'Evolução técnica', med: 'Recuperação de lesões', scout: 'Precisão dos olheiros' };
  return `<div class="g2"><section class="card"><h2>Comissão técnica</h2><table><tbody>${roles.map(r => { const s = S.staff[r]; return `<tr><td><b>${STAFF_ROLES[r]}</b><div class="small mute">${eff[r]}</div></td><td>${s ? esc(s.n) : '<span class="mute">vago</span>'}</td><td style="min-width:90px">${s ? bar(s.q * 5) : ''}<span class="small num">${s ? s.q + '/20' : ''}</span></td><td class="r">${s ? money(s.wage) : ''}</td></tr>`; }).join('')}</tbody></table>
   <p class="small mute">Folha da comissão: ${money(staffBill())}/mês.</p></section>
   <section class="card"><h2>Profissionais disponíveis</h2><p class="small mute">A lista muda a cada 4 semanas. Contratar substitui o atual (multa de 2 meses do salário dele).</p>
   <table><tbody>${S.staffMarket.map((s, i) => `<tr><td><b>${STAFF_ROLES[s.role]}</b><div class="small">${esc(s.n)}</div></td><td style="min-width:80px">${bar(s.q * 5)}<span class="small num">${s.q}/20</span></td><td class="r">${money(s.wage)}/mês</td><td class="r"><button class="sm pri" data-act="hire" data-i="${i}">Contratar</button></td></tr>`).join('')}</tbody></table></section></div>`;
};
function extraCard() {
  const lv = (S.opts && S.opts.extra) || 0;
  return `<section class="card extra" style="margin-top:14px"><h2>💰 Aportador <span class="tag">opção para facilitar</span></h2>
   <p class="small">Um investidor amigo do clube que só faz aportes: entra dinheiro toda semana, sem meta, sem juros e sem cobrança. Escolha o tamanho da ajuda (dá para mudar quando quiser). Ao ligar ou aumentar, vem também um bônus de 2 meses, uma vez por temporada.</p>
   <div class="row">${EXTRA_LV.map(([n], i) => `<button class="${i === lv ? 'pri' : ''}" data-act="extra" data-lv="${i}">${n}${i ? ` · ${money(extraMonthly(i))}/mês` : ''}</button>`).join('')}</div>
   ${lv ? `<p class="small good">Ativo: <b>${money(extraWeekly())}</b> por semana entram no caixa.</p>` : '<p class="small mute">Desligado: o jogo fica no modo normal.</p>'}</section>`;
}
V.finance = () => {
  const c = UC(); const seas = S.fin.season;
  const ins = Object.entries(seas).filter(([k]) => k[0] === '+').sort((a, b) => b[1] - a[1]), outs = Object.entries(seas).filter(([k]) => k[0] === '-').sort((a, b) => a[1] - b[1]);
  const h = S.fin.hist; const mn = Math.min(0, ...h), mx = Math.max(1, ...h);
  const pts = h.map((v, i) => `${(i / Math.max(1, h.length - 1) * 100).toFixed(2)},${(100 - (v - mn) / (mx - mn) * 100).toFixed(2)}`).join(' ');
  const zero = 100 - (0 - mn) / (mx - mn) * 100;
  const wk = 4.33;
  return `<div class="g2"><section class="card"><h2>Caixa: ${money(c.money)}</h2>
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:180px;background:var(--panel2);border-radius:10px" aria-label="Evolução do caixa"><line x1="0" x2="100" y1="${zero}" y2="${zero}" stroke="var(--bad)" stroke-width=".4" stroke-dasharray="2 2"/><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>
   <p class="small mute">Caixa nas últimas ${h.length} semanas. A linha tracejada é o zero.</p>
   <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div><h3>Receitas da temporada</h3><table><tbody>${ins.map(([k, v]) => `<tr><td>${esc(k.slice(1))}</td><td class="r good">${money(v)}</td></tr>`).join('') || '<tr><td class="mute">—</td></tr>'}</tbody></table></div>
   <div><h3>Despesas da temporada</h3><table><tbody>${outs.map(([k, v]) => `<tr><td>${esc(k.slice(1))}</td><td class="r bad">${money(v)}</td></tr>`).join('') || '<tr><td class="mute">—</td></tr>'}</tbody></table></div></div></section>
   <section class="card"><h2>Custos fixos por semana</h2><dl class="kv"><dt>Salários</dt><dd>${money(wageBill() / wk)}</dd><dt>Comissão</dt><dd>${money(staffBill() / wk)}</dd><dt>Manutenção</dt><dd>${money(maintenance() / wk)}</dd>${S.loan ? `<dt>Empréstimo</dt><dd>${money(S.loan.wk)} (${S.loan.left} sem.)</dd>` : ''}${S.payables.length ? `<dt>Parcelas</dt><dd>${S.payables.map(p => money(p.v) + ' (sem. ' + p.w + ')').join(', ')}</dd>` : ''}</dl>
   <h3 style="margin-top:14px">Patrocínio máster</h3><p class="small mute">Porte do clube: <b>${SPONSOR_TIERS[S.sponsorPorte ?? sponsorTier(c)].n}</b>. Times maiores atraem marcas maiores, que pagam mais e cobram mais.</p>${S.sponsor ? `<p><span class="tag">${esc(S.sponsor.tier || '')}</span> <b>${esc(S.sponsor.n)}</b>: ${money(S.sponsor.wk)}/semana até ${S.sponsor.until}${S.sponsor.bonus ? ` · bônus de ${money(S.sponsor.bonus)} se terminar até o ${S.sponsor.goal || S.board.goal.pos}º lugar` : ''}.</p>` : `${S.sponsorOffers.map((o, i) => `<div class="fac"><div style="flex:1"><span class="tag ${o.ti >= 3 ? 'g' : ''}">${esc(o.tier)}</span> <b>${esc(o.n)}</b><div class="small">${money(o.wk)}/semana · ${o.years} temporada(s)${o.bonus ? ` · bônus ${money(o.bonus)}` : ''}${o.goal ? ` · <b>exige terminar até o ${o.goal}º</b>` : ''}</div></div><button class="sm pri" data-act="sponsor" data-i="${i}">Assinar</button></div>`).join('')}`}
   <h3 style="margin-top:14px">Banco</h3>${bankHTML()}</section></div>
  ${extraCard()}`;
};
function bankHTML() {
  const L = S.loan, cr = Math.round(S.credit ?? 60);
  const head = `<dl class="kv"><dt>Crédito</dt><dd>${cr}/100 ${bar(cr, cr < 30 ? 'r' : cr < 55 ? 'y' : '')}</dd><dt>Juros atuais</dt><dd>${loanRate().toFixed(2).replace('.', ',')}% ao mês</dd><dt>Limite</dt><dd>${money(creditLimit())}</dd></dl>`;
  if (L) return head + `<p class="small">Empréstimo de ${money(L.v)}: parcela de <b>${money(L.wk)}</b>/semana, faltam ${L.left} de ${L.total}.${L.missed ? ` <span class="bad">${L.missed} atraso(s)!</span>` : ''}</p><p class="small mute">A parcela é descontada toda semana. Sem caixa, você paga multa e perde crédito; 3 atrasos e o banco executa a dívida.</p><button class="sm" data-act="payoff">Quitar agora (8% de desconto)</button>`;
  const e = loanAllowed();
  if (e) return head + `<p class="small bad">${esc(e)}</p>`;
  const lim = creditLimit();
  if (lim < 1e5) return head + '<p class="small mute">Receita ainda pequena para ter crédito.</p>';
  const opts = [0.25, 0.5, 1].map(f => Math.round(lim * f / 1e5) * 1e5).filter((v, i, a) => v > 0 && a.indexOf(v) === i);
  return head + `<p class="small mute">Pague as parcelas em dia para melhorar o crédito e os juros. A parcela não pode passar de 35% da receita semanal.</p>
   <div class="row"><select id="loanV">${opts.map(v => `<option value="${v}">${money(v)}</option>`).join('')}</select><select id="loanW">${[26, 52, 104].map(w => `<option value="${w}" ${w === 52 ? 'selected' : ''}>${w} semanas</option>`).join('')}</select><button class="sm" data-act="loanQ">Simular</button><button class="sm pri" data-act="loanTake">Contratar</button></div><p class="small" id="loanQ"></p>`;
}
V.agents = () => {
  initAgents();
  return `<div class="g2"><section class="card"><h2>Agentes e empresários</h2><p class="small mute">Converse e mantenha boas relações. Agentes amigos indicam promessas, dão desconto nos clientes deles e espalham seu nome pelo mercado: isso aumenta sua reputação e traz propostas de clubes maiores.</p>
   ${S.agents.map(a => `<div class="fac"><canvas class="portrait" data-agent="${a.id}" style="width:56px;height:56px"></canvas><div style="flex:1"><b>${esc(a.n)}</b> <span class="stars">${'★'.repeat(a.inf)}</span><div class="small mute">Atua mais na ${a.cont === 'EUR' ? 'Europa' : a.cont === 'NCA' ? 'América do Norte' : 'América do Sul'} · relação ${Math.round(a.rel)}</div>${bar(a.rel, a.rel < 30 ? 'r' : a.rel < 60 ? 'y' : '')}
    <div class="row" style="margin-top:6px"><button class="sm" data-act="agTalk" data-a="${a.id}">Conversar</button><button class="sm" data-act="agLunch" data-a="${a.id}">Jantar (${money(Math.round(a.inf * 25000 * (0.5 + 0.5 * wealthOf(UC())) / 1000) * 1000)})</button><button class="sm pri" data-act="agPromo" data-a="${a.id}" ${a.rel >= 60 && a.promo !== S.season ? '' : 'disabled'}>Pedir divulgação</button></div></div></div>`).join('')}</section>
   <section class="card"><h2>Sua imagem</h2><dl class="kv"><dt>Reputação</dt><dd>${Math.round(S.user.rep)}/100 · <span class="stars">${'★'.repeat(mgrStars(S.user.rep))}${'☆'.repeat(5 - mgrStars(S.user.rep))}</span> ${mgrTitle(S.user.rep)}</dd><dt>Clube atual</dt><dd>${esc(UC().name)} · <span class="stars">${stars(UC().rep)}</span></dd></dl>
   <p class="small">Como virar um técnico estrela: cumpra as metas, ganhe de times mais fortes, conquiste títulos e use os agentes. A cada estrela a mais, clubes maiores ligam para você — inclusive no meio da temporada (semanas 22 e 40).</p></section></div>`;
};
V.comps = () => {
  const c = UC();
  const mine = Object.values(S.comps).filter(x => (x.clubs || []).includes(c.id));
  const id = UI.comp && S.comps[UI.comp] ? UI.comp : c.leagueId; const comp = S.comps[id];
  const opts = `<select data-chg="comp"><optgroup label="Minhas competições">${mine.map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>${Object.values(S.countries).map(co => `<optgroup label="${esc(co.name)}">${co.leagues.map(l => `<option value="${l}" ${l === id ? 'selected' : ''}>${esc(S.comps[l].name)}</option>`).join('')}</optgroup>`).join('')}<optgroup label="Copas">${cupList().map(k => `<option value="${k.id}" ${k.id === id ? 'selected' : ''}>${esc(k.name)}${k.state ? ' (estadual)' : k.country ? ' (' + esc(S.countries[k.country].name) + ')' : ''}</option>`).join('')}</optgroup></select>`;
  let body = '';
  const tableHTML = (tbl, mark) => `<div class="scroll"><table><thead><tr><th>#</th><th>Clube</th><th class="r">J</th><th class="r">V</th><th class="r">E</th><th class="r">D</th><th class="r hide-s">GP</th><th class="r hide-s">GC</th><th class="r">SG</th><th class="r">Pts</th><th class="hide-s">Últimos</th></tr></thead><tbody>${sortTable(tbl).map((r, i) => `<tr class="${r.id === c.id ? 'me' : ''}"><td class="num" style="${mark ? mark(i) : ''}">${i + 1}</td><td>${clubLink(S.clubs[r.id], 18)}</td><td class="r">${r.p}</td><td class="r">${r.w}</td><td class="r">${r.d}</td><td class="r">${r.l}</td><td class="r hide-s">${r.gf}</td><td class="r hide-s">${r.ga}</td><td class="r">${r.gf - r.ga}</td><td class="r num"><b>${r.pts}</b></td><td class="hide-s small">${r.form.map(x => `<span class="${x === 'V' ? 'good' : x === 'D' ? 'bad' : 'mute'}">${x}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>`;
  if (comp.type === 'league') {
    const co = S.countries[comp.country]; const n = comp.clubs.length;
    const mark = i => (comp.tier > 1 && i < co.move) ? 'box-shadow:inset 4px 0 var(--good)' : (i >= n - co.move && comp.tier < co.leagues.length) ? 'box-shadow:inset 4px 0 var(--bad)' : '';
    const played = comp.weekOf.filter(w => w < S.week || (w === S.week && S.slot > 1)).length;
    const r = UI.round != null && UI.comp === id ? UI.round : clamp(played - 1, 0, comp.rounds.length - 1);
    const scorers = Object.values(S.players).filter(p => comp.clubs.includes(p.clubId) && p.gls > 0).sort((a, b) => b.gls - a.gls).slice(0, 10);
    body = `<div class="g2"><div>${tableHTML(comp.table, mark)}<p class="small mute">${comp.tier > 1 ? 'Verde: acesso. ' : ''}${comp.tier < co.leagues.length ? 'Vermelho: rebaixamento.' : ''}</p></div>
     <div><h3>Rodada <select data-chg="round">${comp.rounds.map((_, i) => `<option value="${i}" ${i === r ? 'selected' : ''}>${i + 1} (sem. ${comp.weekOf[i]})</option>`).join('')}</select></h3>
     <table><tbody>${comp.rounds[r].map(([h, a], i) => { const res = comp.results[r + ':' + i]; return `<tr class="${h === c.id || a === c.id ? 'me' : ''}"><td class="r">${esc(S.clubs[h].short)} ${crestSVG(S.clubs[h], 16)}</td><td class="num" style="text-align:center">${res ? res[0] + ' × ' + res[1] : '–'}</td><td>${crestSVG(S.clubs[a], 16)} ${esc(S.clubs[a].short)}</td></tr>`; }).join('')}</tbody></table>
     <h3 style="margin-top:12px">Artilharia</h3><table><tbody>${scorers.map(p => `<tr><td>${esc(p.n)}</td><td class="small mute">${esc(S.clubs[p.clubId]?.short || '')}</td><td class="r num">${p.gls}</td></tr>`).join('') || '<tr><td class="mute">—</td></tr>'}</tbody></table></div></div>`;
  } else {
    if (comp.type === 'groups') body += `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))">${comp.groups.length === 1 ? `<div><h3>Primeira fase</h3>${tableHTML(comp.groups[0].table, i => i < 4 ? 'box-shadow:inset 4px 0 var(--good)' : '')}<p class="small mute">Os 4 primeiros vão à semifinal (1º × 4º, 2º × 3º).${comp.state ? ` Prêmios: ${money(comp.prizeWin)} por vitória, ${money(comp.prize[0])} por passar da semifinal e ${money(comp.prize[1] + comp.prize[2])} ao campeão. O título dá +1 de evolução a todo o elenco.` : ''}</p></div>` : comp.groups.map((g, gi) => `<div><h3>Grupo ${'ABCDEFGH'[gi]}</h3>${tableHTML(g.table, i => i < 2 ? 'box-shadow:inset 4px 0 var(--good)' : '')}</div>`).join('')}</div>`;
    body += comp.stages.length ? comp.stages.map((st, i) => `<h3 style="margin-top:12px">${koStageNames(st.length * 2)} · semana ${comp.weeks[i]}</h3><table><tbody>${st.map(t => `<tr class="${t.h === c.id || t.a === c.id ? 'me' : ''}"><td class="r" style="${t.w === t.h ? 'font-weight:700' : ''}">${esc(S.clubs[t.h].name)} ${crestSVG(S.clubs[t.h], 16)}</td><td class="num" style="text-align:center;white-space:nowrap">${t.res ? t.res[0] + ' × ' + t.res[1] + (t.res[2] ? ` (${t.res[2][0]}–${t.res[2][1]} pên.)` : '') : '–'}</td><td style="${t.w === t.a ? 'font-weight:700' : ''}">${crestSVG(S.clubs[t.a], 16)} ${esc(S.clubs[t.a].name)}</td></tr>`).join('')}</tbody></table>`).join('') : `<p class="mute">${comp.type === 'groups' ? 'O mata-mata começa na semana ' + comp.weeks[0] + '.' : comp.id === 'MUN' ? 'Semanas 43 e 44: os campeões da Copa Continental Sul, Copa dos Gigantes, Copa Norte e Caribe e Taça Continental Europeia.' : 'Sorteio em breve.'}</p>`;
  }
  return `<section class="card"><div class="row" style="justify-content:space-between"><h2>${esc(comp.name)}</h2>${opts}</div>${body}</section>`;
};
V.board = () => {
  const b = S.board, u = S.user, R = u.rec || {};
  const mine = S.champions.filter(x => x.user).slice().reverse();
  const grp = {}; for (const x of mine) grp[x.comp] = (grp[x.comp] || 0) + 1;
  const canSearch = (u.searchS || 0) !== S.season || (u.searchW || 0) + 8 <= S.week;
  const aw = (S.awards || []).slice(0, 6);
  return `<div class="g2"><section class="card"><h2>Diretoria</h2><dl class="kv"><dt>Meta da temporada</dt><dd><b>${esc(b.goal.t)}</b> (até ${b.goal.pos}º lugar)</dd><dt>Confiança</dt><dd>${Math.round(b.conf)}% ${bar(b.conf, b.conf < 30 ? 'r' : '')}</dd><dt>Sua reputação</dt><dd>${Math.round(u.rep)}/100 <span class="stars">${stars(u.rep)}</span></dd><dt>Reputação do clube</dt><dd>${UC().rep}/100</dd><dt>Títulos</dt><dd>${mine.length}</dd></dl>
   <p class="small mute">Com confiança abaixo de 12% você é demitido. Vitórias contra times mais fortes valem mais. Clubes da América do Norte se interessam a partir de reputação 35; os da Europa, a partir de 48.</p>
   <div class="row" style="margin:8px 0"><button data-act="jobsearch" ${canSearch ? '' : 'disabled'}>Procurar emprego</button><button class="warn" data-act="resign">Pedir demissão</button></div>
   <h3>Sua carreira</h3><table><tbody>${u.hist.map(h => `<tr><td>${h.s}</td><td>${esc(h.club)}</td><td>${h.pos}º · ${esc(h.comp)}</td><td class="${h.met ? 'good' : 'bad'}">${h.met ? 'meta ✔' : 'meta ✘'}</td></tr>`).join('') || '<tr><td class="mute">Primeira temporada em andamento.</td></tr>'}</tbody></table>
   <h3 style="margin-top:12px">Recordes</h3><dl class="kv"><dt>Jogos</dt><dd>${R.g || 0} · ${R.w || 0}V ${R.d || 0}E ${R.l || 0}D · gols ${R.gf || 0}–${R.ga || 0}</dd><dt>Aproveitamento</dt><dd>${R.g ? Math.round((R.w * 3 + R.d) / (R.g * 3) * 100) : 0}%</dd><dt>Maior invencibilidade</dt><dd>${R.bestRun || 0} jogos</dd><dt>Maior goleada</dt><dd>${R.bigWin ? esc(R.bigWin.txt) + ' (' + R.bigWin.s + ')' : '—'}</dd><dt>Pior derrota</dt><dd>${R.bigLoss ? esc(R.bigLoss.txt) + ' (' + R.bigLoss.s + ')' : '—'}</dd><dt>Artilheiro recorde</dt><dd>${S.rec && S.rec.gls ? esc(S.rec.gls.n) + ' · ' + S.rec.gls.gls + ' gols (' + S.rec.gls.s + ')' : '—'}</dd></dl></section>
   <div><section class="card"><h2>Sala de troféus</h2><canvas id="trophycv" style="width:100%;image-rendering:pixelated;border-radius:8px"></canvas>
    <div class="chips" style="margin-top:8px">${Object.entries(grp).map(([k, n]) => `<span class="chip">${esc(k)} ×${n}</span>`).join('') || '<span class="mute small">Ganhe um título para estrear a prateleira.</span>'}</div></section>
   <section class="card" style="margin-top:14px"><h2>Prêmios da temporada</h2>${aw.length ? `<table><tbody>${aw.map(a => `<tr><td class="num">${a.s}</td><td class="small">${a.ball ? `<b>Bola de Ouro:</b> ${esc(a.ball.n)}<br>` : ''}${a.top ? `Artilheiro: ${esc(a.top.n)} (${a.top.gls})` : ''}${a.best ? ` · Craque: ${esc(a.best.n)}` : ''}${a.young ? ` · Revelação: ${esc(a.young.n)}` : ''}<div class="mute">${esc(a.league)}</div></td></tr>`).join('')}</tbody></table>` : '<p class="mute">Os prêmios saem no fim da temporada.</p>'}</section>
   <section class="card" style="margin-top:14px"><h2>Galeria de campeões</h2><div class="scroll" style="max-height:360px"><table><tbody>${S.champions.slice(0, 80).map(x => `<tr><td>${x.s}</td><td class="small">${esc(x.comp)}</td><td>${clubLink(S.clubs[x.club], 16)}</td></tr>`).join('') || '<tr><td class="mute">Ainda sem campeões nesta carreira.</td></tr>'}</tbody></table></div></section></div></div>`;
};
V.news = () => `<section class="card"><h2>Notícias</h2><div class="list">${S.news.map(n => `<div><span class="small mute">S${n.w}/${n.s}</span> ${n.imp ? '<b>' : ''}${esc(n.t)}${n.imp ? '</b>' : ''}</div>`).join('') || '<p class="mute">Sem notícias.</p>'}</div></section>`;
V.system = () => `<div class="grid"><section class="card"><h2>1. Salvar no navegador</h2><p class="small mute">Três espaços fixos neste aparelho. Salvar de novo no mesmo slot substitui o anterior.</p><div class="row">${[1, 2, 3].map(i => { const m = saveMeta(i); return `<button data-act="save" data-slot="${i}">Salvar no slot ${i}${m ? ' · ' + esc(m.club) + ' ' + m.season : ''}</button>`; }).join('')}</div>
  <h3 style="margin-top:14px">Carregar</h3><div class="row">${[1, 2, 3, 9, 8].map(i => { const m = saveMeta(i); return m ? `<button data-act="load" data-slot="${i}">${i === 9 ? 'Auto' : i === 8 ? 'Auto anterior' : 'Slot ' + i} · ${esc(m.club)} ${m.season}/s${m.week}</button>` : ''; }).join('') || '<span class="mute">Nenhum save.</span>'}</div>
  <p class="small mute">2. <b>Automático:</b> o jogo salva sozinho a cada 4 semanas e no início de cada temporada, em dois slots que se revezam ("Auto" e "Auto anterior"). Se um der problema, o outro está lá.</p></section>
  <section class="card"><h2>3. Código de save</h2><p class="small">Um texto compactado com o jogo inteiro. Copie e guarde onde quiser (bloco de notas, e-mail, WhatsApp) ou cole em outro aparelho. O código tem verificação: se faltar um pedaço, o jogo avisa em vez de carregar errado.</p>
   <div class="row"><button class="pri" data-act="copyCode">Gerar e copiar código</button><button data-act="dlFile">4. Baixar arquivo .pfm</button></div>
   <textarea id="codeout" rows="3" readonly style="width:100%;margin-top:8px;font-family:monospace;font-size:11px;display:none"></textarea><p id="codeinfo" class="small mute"></p>
   <h3 style="margin-top:12px">Importar</h3>${importBox(false)}
   <p class="small mute">5. <b>Backup de emergência:</b> o último código gerado também fica guardado neste aparelho e aparece no botão acima.</p></section>
  ${editorCard()}
  <section class="card"><h2>Sobre</h2><p class="small">Prancheta é um jogo original. Todos os clubes, competições e jogadores são fictícios, gerados por procedimento; nomes, escudos e uniformes só lembram cores e cidades reais. Nomes trocados no Editor ou por pacote ficam só no seu aparelho.</p><button class="warn" data-act="title">Voltar ao menu inicial</button></section></div>`;

// ---------- Editor de clubes ----------
function editorCard() {
  const E = UI.ed = UI.ed || { co: UC().country, id: UC().id };
  const c = S.clubs[E.id] || UC();
  const clubs = Object.values(S.clubs).filter(x => x.country === E.co).sort((a, b) => a.name.localeCompare(b.name));
  const co = S.countries[E.co]; const pk = savedPack();
  return `<section class="card"><h2>Editor de nomes</h2><p class="small mute">Renomeie clubes, ligas e jogadores do seu jeito, como num "patch". As mudanças ficam <b>só no seu save e neste aparelho</b>.</p>
   <div class="row"><select data-chg="edCo">${Object.values(S.countries).map(co => `<option value="${co.id}" ${co.id === E.co ? 'selected' : ''}>${esc(co.name)}</option>`).join('')}</select>
   <select data-chg="edClub">${clubs.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
   <div class="row" style="margin-top:10px;align-items:center">${crestSVG(c, 48)}<div style="flex:1;display:grid;gap:6px">
    <div class="row"><label class="small" style="flex:2">Nome <input id="edName" value="${esc(c.name)}" maxlength="40" style="width:100%"></label>
    <label class="small" style="flex:1">Cidade <input id="edCity" value="${esc(c.city)}" maxlength="30" style="width:100%"></label></div>
    <div class="row"><label class="small">Sigla <input id="edShort" value="${esc(c.short)}" maxlength="3" size="4"></label>
    <label class="small">Cor 1 <input type="color" id="edC1" value="${c.c1}"></label><label class="small">Cor 2 <input type="color" id="edC2" value="${c.c2}"></label>
    <label class="small">Uniforme <select id="edPat">${PATTERNS.map(p => `<option ${p === c.pattern ? 'selected' : ''}>${p}</option>`).join('')}</select></label></div></div></div>
   <div class="row" style="margin-top:8px"><button class="pri" data-act="edSave">Salvar clube</button><button data-act="edSquad">✏️ Editar elenco (${c.squad.filter(id => S.players[id] && !S.players[id].youth && S.players[id].clubId === c.id).length})</button><button data-act="edLeagues">Nomes das ligas de ${esc(co.name)}</button></div>
   <h3 style="margin-top:14px">Pacote de nomes (arquivo)</h3>
   <p class="small mute">Baixe o modelo, troque os nomes num editor de texto (ou peça para alguém montar) e importe de volta. Cada jogador é uma linha: <code>POS; Nome; idade; força</code>.</p>
   <div class="row"><button data-act="packDl" data-co="${E.co}">Baixar modelo · ${esc(co.name)}</button><button data-act="packDl" data-co="">Baixar modelo · mundo todo</button>
    <label class="btnlike">Importar pacote<input type="file" accept=".json,application/json,text/plain" data-chg="packFile" hidden></label></div>
   ${pk ? `<p class="small" style="margin-top:8px">Pacote guardado neste aparelho: <b>${esc(pk.nome || 'pacote')}</b> (${pk.clubes.length} clubes). Ele é aplicado sozinho em cada <b>Novo jogo</b>. <button class="sm" data-act="packApply">Aplicar de novo neste save</button> <button class="sm warn" data-act="packDrop">Esquecer pacote</button></p>` : ''}</section>`;
}
function squadEditModal(cid) {
  const c = S.clubs[cid];
  openModal(`<h2>Elenco · ${esc(c.name)}</h2><p class="small mute">Uma linha por jogador: <code>POS; Nome; idade; força</code>. Posições: GOL, ZAG, LAT, VOL, MEI, PON, ATA. Pode colar uma lista nova: cada linha substitui um jogador da mesma posição, e linhas a mais viram jogadores novos. Ninguém é removido.</p>
   <textarea id="sqtxt" rows="16" style="width:100%;font-family:monospace;font-size:13px">${esc(squadText(c))}</textarea>
   <div class="row" style="margin-top:8px;justify-content:flex-end"><button class="alt" data-act="close">Cancelar</button><button class="pri" data-act="edSquadSave" data-id="${c.id}">Salvar elenco</button></div>`);
}
function leaguesEditModal(coId) {
  const co = S.countries[coId];
  openModal(`<h2>Ligas · ${esc(co.name)}</h2>${co.leagues.map((l, i) => `<label class="small" style="display:block;margin:6px 0">Divisão ${i + 1} <input data-lg="${l}" value="${esc(S.comps[l].name)}" maxlength="40" style="width:100%"></label>`).join('')}
   <div class="row" style="margin-top:8px;justify-content:flex-end"><button class="alt" data-act="close">Cancelar</button><button class="pri" data-act="edLeaguesSave">Salvar</button></div>`);
}
function playerEditModal(id) {
  const p = S.players[id];
  openModal(`<h2>Editar jogador</h2><div style="display:grid;gap:8px">
   <label class="small">Nome <input id="peN" value="${esc(p.n)}" maxlength="32" style="width:100%"></label>
   <div class="row"><label class="small">Posição <select id="peP">${POS_LIST.map(x => `<option value="${x}" ${x === p.pos ? 'selected' : ''}>${x} · ${POS_NAME[x]}</option>`).join('')}</select></label>
   <label class="small">Idade <input id="peA" type="number" min="15" max="45" value="${p.age}" style="width:70px"></label>
   <label class="small">Força <input id="peF" type="number" min="20" max="99" value="${ovr(p)}" style="width:70px"></label></div></div>
   <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="alt" data-act="player" data-id="${p.id}">Cancelar</button><button class="pri" data-act="pEditSave" data-id="${p.id}">Salvar</button></div>`);
}

// ---------- Ficha do jogador ----------
function playerModal(id) {
  const p = S.players[id]; if (!p) return; const c = S.clubs[p.clubId]; const me = UC(); const mine = p.clubId === me.id;
  const lentOut = p.loan && p.loan.from === me.id && !mine;
  const kn = known(p); const w = kn ? 0 : fuzz(p);
  const attrs = ATTRS.filter(k => k !== 'ref' || p.pos === 'GOL').map(k => { const v = p.a[k]; const lo = clamp(v - Math.ceil(w / 5), 1, 20), hi = clamp(v + Math.floor(w / 5), 1, 20); const sh = w ? Math.round((lo + hi) / 2) : v; return `<div class="attr"><span>${POS_W[p.pos][k] ? '<b>' + ATTR_NAME[k].replace(' (GOL)', '') + '</b>' : ATTR_NAME[k].replace(' (GOL)', '')}</span>${bar(sh * 5, POS_W[p.pos][k] ? '' : 'y')}<span class="num av ${sh >= 16 ? 'hi' : sh <= 7 ? 'lo' : ''}" ${w ? `title="entre ${lo} e ${hi}"` : ''}>${w ? '~' : ''}${sh}</span></div>`; }).join('');
  const watch = (S.watch || []).includes(p.id);
  let actions = '';
  if (mine) {
    actions = `<button data-act="talk" data-id="${p.id}" data-t="chat">Conversar</button>
      ${p.youth ? `<button class="pri" data-act="promote" data-id="${p.id}">Promover ao profissional</button>` : `<button data-act="renew" data-id="${p.id}">Renovar contrato</button>
      ${p.listed === 1 ? `<button data-act="unlist" data-id="${p.id}">Tirar da venda</button>` : `<button data-act="list" data-id="${p.id}" data-l="1">Colocar à venda</button>`}
      ${p.loan ? '' : p.listed === 2 ? `<button data-act="unlist" data-id="${p.id}">Tirar do empréstimo</button>` : `<button data-act="list" data-id="${p.id}" data-l="2">Oferecer por empréstimo</button>`}
      ${p.loan && p.loan.buyOpt ? `<button class="pri" data-act="buyopt" data-id="${p.id}">Exercer opção de compra (${money(p.loan.buyOpt)})</button>` : ''}
      ${p.loan ? '' : `<button class="warn" data-act="release" data-id="${p.id}">Rescindir</button>`}`}`;
  } else if (!lentOut) {
    actions = `${kn ? '' : `<button data-act="scout" data-id="${p.id}">Enviar olheiro</button>`}<button data-act="watch" data-id="${p.id}">${watch ? 'Tirar da observação' : 'Observar'}</button>
     ${c ? `<button class="pri" data-act="offer" data-id="${p.id}" data-k="buy">Fazer proposta</button><button data-act="offer" data-id="${p.id}" data-k="loan">Pedir empréstimo</button><button data-act="offer" data-id="${p.id}" data-k="clause">Pagar multa (${money(p.clause || valueOf(p) * 3)})</button>` : `<button class="pri" data-act="signFree" data-id="${p.id}">Contratar (livre)</button>`}
     ${c && p.until <= S.season && S.week >= 24 && !p.pre ? `<button data-act="preContract" data-id="${p.id}">Pré-contrato</button>` : ''}`;
  }
  openModal(`<div class="row" style="align-items:flex-start;gap:14px"><canvas class="portrait" data-portrait="${p.id}"></canvas><div style="flex:1"><h2 style="margin:0">${esc(p.n)} ${posTag(p)}</h2>
   <div class="small mute">${p.age} anos · ${esc(POS_NAME[p.pos])}${p.alt ? ' / ' + POS_NAME[p.alt[0]] : ''} · ${c ? clubLink(c, 16) : 'sem clube'} ${pTags(p)}</div>
   <div class="row" style="margin-top:6px">${ovrBadge(p, true)}${!kn && ovrRange(p) ? '<span class="small mute" style="max-width:170px">Estimativa dos olheiros. Mande observar para ver a força exata.</span>' : ''}<span class="chip">Potencial <span class="stars">${potTxt(p)}</span></span><span class="chip">Valor ${money(valueOf(p))}</span><span class="chip">${esc(PERSONAS[p.pers][0])}</span></div></div>
   <button class="sm" data-act="pEdit" data-id="${p.id}" title="Editar nome, posição, idade e força">✏️</button><button class="sm" data-act="close" aria-label="Fechar">✕</button></div>
   <div class="g2" style="margin-top:12px"><div>${attrs}</div><div><dl class="kv">
   <dt>Personalidade</dt><dd>${esc(PERSONAS[p.pers][1])}</dd>
   <dt>Agente</dt><dd>${esc(agentOf(p).n)} <span class="small mute">(relação ${Math.round(agentOf(p).rel)})</span></dd>
   ${mine || kn ? `<dt>Moral</dt><dd>${bar(p.mor)}</dd><dt>Satisfação</dt><dd>${bar(p.happy, 'y')}</dd>` : ''}
   <dt>Físico</dt><dd>${bar(p.fit)}</dd>
   <dt>Salário</dt><dd>${money(p.wage)}/mês</dd><dt>Contrato até</dt><dd>${p.until}</dd>
   <dt>Multa</dt><dd>${money(p.clause || valueOf(p) * 3)}</dd>
   ${p.sellOn ? `<dt>Revenda</dt><dd>${p.sellOn.pct}% para ${esc(S.clubs[p.sellOn.club]?.name || '?')}</dd>` : ''}
   ${p.loan ? `<dt>Empréstimo</dt><dd>de ${esc(S.clubs[p.loan.from]?.name || '?')}${p.loan.buyOpt ? ' · opção ' + money(p.loan.buyOpt) : ''}</dd>` : ''}
   <dt>Temporada</dt><dd>${p.apps} jogos · ${p.gls} gols · ${p.ast} assist. · nota ${p.rat.length ? avg(p.rat).toFixed(1) : '—'}</dd>
   ${p.hist.length ? `<dt>Histórico</dt><dd class="small">${p.hist.slice(-4).map(h => `${h.s}: ${esc(S.clubs[h.c]?.short || '—')} ${h.apps}j ${h.g}g`).join(' · ')}</dd>` : ''}
   </dl></div></div><div class="row" style="margin-top:14px">${actions}</div><div id="pmsg" class="small" style="margin-top:8px"></div>`);
}

// ---------- Negociação ----------
function offerModal(msg) {
  const o = UI.offer; const p = S.players[o.pid]; const seller = S.clubs[p.clubId]; const me = UC();
  const mySq = me.squad.map(id => S.players[id]).filter(x => !x.youth && x.clubId === me.id && !x.loan);
  let body = '';
  if (o.kind === 'buy') body = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
     <label>Valor em dinheiro<br><input type="number" step="50000" min="0" value="${o.money}" data-chg="o_money" style="width:100%"></label>
     <label>Parcelas<br><select data-chg="o_inst" style="width:100%">${[1, 2, 3, 4].map(n => `<option value="${n}" ${o.inst === n ? 'selected' : ''}>${n}x (a cada 4 semanas)</option>`).join('')}</select></label>
     <label>Cláusula de revenda para eles<br><select data-chg="o_sell" style="width:100%">${[0, 10, 20, 30].map(n => `<option value="${n}" ${o.sellOn === n ? 'selected' : ''}>${n ? n + '% numa venda futura' : 'nenhuma'}</option>`).join('')}</select></label></div>
     <h3 style="margin-top:12px">Incluir jogadores na troca (2 por 1, 3 por 1…)</h3>
     <div style="max-height:190px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px">${mySq.map(x => `<label class="row small" style="padding:3px 0"><input type="checkbox" data-chg="o_swap" value="${x.id}" ${o.swaps.includes(x.id) ? 'checked' : ''}> ${posTag(x)} ${esc(x.n)} · ${ovr(x)} · ${x.age} anos · ${money(valueOf(x))}</label>`).join('')}</div>`;
  else if (o.kind === 'loan') body = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
     <label>Taxa de empréstimo<br><input type="number" step="25000" min="0" value="${o.money}" data-chg="o_money" style="width:100%"></label>
     <label>Você paga do salário<br><select data-chg="o_share" style="width:100%">${[50, 75, 100].map(n => `<option value="${n}" ${o.share === n ? 'selected' : ''}>${n}%</option>`).join('')}</select></label>
     <label>Opção de compra no fim<br><input type="number" step="100000" min="0" value="${o.buyOpt}" data-chg="o_opt" style="width:100%"></label></div>
     <p class="small mute">O empréstimo vale até o fim da temporada. Uma opção de compra deixa você comprar o jogador por um valor fixo antes que ele volte.</p>`;
  else body = `<p>A multa rescisória de <b>${money(p.clause)}</b> obriga o ${esc(seller.name)} a liberar o jogador. Depois disso é só acertar com ele. Seu caixa: ${money(me.money)}.</p>`;
  openModal(`<div class="row" style="justify-content:space-between"><h2>${o.kind === 'buy' ? 'Proposta de compra' : o.kind === 'loan' ? 'Proposta de empréstimo' : 'Pagar a multa'}: ${esc(p.n)}</h2><button class="sm" data-act="close">✕</button></div>
   <p class="small">${clubLink(seller, 18)} · valor de mercado ${money(valueOf(p))} · contrato até ${p.until} · seu caixa ${money(me.money)}</p>${body}
   <div id="omsg" style="margin:12px 0;min-height:22px">${msg || ''}</div>
   <div class="row"><button class="pri" data-act="sendOffer">Enviar proposta</button>${o.counter ? `<button data-act="useCounter">Aceitar contraproposta</button>` : ''}<button data-act="close">Cancelar</button></div>`);
}
function contractModal(msg) {
  const k = UI.contract; const p = S.players[k.pid]; const me = UC(); const d = contractDemand(p, me);
  if (k.wage == null) k.wage = Math.round(d * 0.9 / 1000) * 1000;
  openModal(`<div class="row" style="justify-content:space-between"><h2>Contrato: ${esc(p.n)}</h2><button class="sm" data-act="close">✕</button></div>
   <div class="row"><canvas class="portrait" data-portrait="${p.id}"></canvas><p class="small">${esc(PERSONAS[p.pers][0])} · ${p.age} anos · salário atual ${money(p.wage)}/mês<br>O empresário diz que ele espera algo perto de <b>${money(Math.round(d / 1e4) * 1e4)}/mês</b>.<br><span class="mute">Folha atual ${money(wageBill())}/mês · teto da diretoria ${money(wageCap())}/mês.</span></p></div>
   <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
   <label>Salário mensal<br><input type="number" step="1000" min="1000" value="${k.wage}" data-chg="k_wage" style="width:100%"></label>
   <label>Duração<br><select data-chg="k_years" style="width:100%">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${k.years === n ? 'selected' : ''}>${n} ano${n > 1 ? 's' : ''}</option>`).join('')}</select></label>
   <label>Luvas (bônus de assinatura)<br><input type="number" step="10000" min="0" value="${k.bonus}" data-chg="k_bonus" style="width:100%"></label>
   <label>Papel prometido<br><select data-chg="k_role" style="width:100%">${[['tit', 'Titular'], ['rot', 'Rotação'], ['res', 'Reserva']].map(([v, n]) => `<option value="${v}" ${k.role === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
   <div id="kmsg" style="margin:12px 0;min-height:22px">${msg || ''}</div>
   <div class="row"><button class="pri" data-act="sendContract">Oferecer contrato</button><button data-act="close">Cancelar</button></div>`);
}

// ---------- Conversa ----------
function talkModal(pid, topic, mailId, result) {
  const p = S.players[pid]; if (!p) return closeModal();
  const t = result ? null : talkOpen(p, topic);
  UI.talk = { pid, topic, mailId };
  openModal(`<div class="row" style="align-items:flex-start"><canvas class="portrait" data-portrait="${p.id}" style="width:96px;height:96px"></canvas><div style="flex:1"><h2>${esc(p.n)}</h2><div class="small mute">${esc(PERSONAS[p.pers][0])} · moral ${moodWord(p.mor)} · satisfação ${moodWord(p.happy)}</div>
   <div class="card" style="margin-top:10px;background:var(--panel2);font-size:16px">${result ? esc(result) : esc(t.say)}</div></div></div>
   <div class="grid" style="margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">${result ? `<button class="pri" data-act="close">Fechar</button>${topic === 'chat' ? `<button data-act="talk" data-id="${p.id}" data-t="chat">Continuar conversando</button>` : ''}` : t.opts.map(([l, k]) => `<button data-act="talkPick" data-k="${k}">${esc(l)}</button>`).join('')}</div>`, !result && topic !== 'chat');
}

// ---------- Inbox ----------
function openMail(id) {
  const m = S.inbox.find(x => x.id === +id); if (!m) return; m.read = true;
  if (m.kind === 'talk' && !m.done) return talkModal(m.data.pid, m.data.topic, m.id);
  if (m.kind === 'press' && !m.done) { const q = PRESS_Q[m.data.q]; return openModal(`<h2>Coletiva de imprensa</h2><p style="font-size:17px">"${esc(q.q)}"</p><div class="grid" style="grid-template-columns:minmax(0,1fr);gap:8px">${q.a.map((a, i) => `<button data-act="press" data-m="${m.id}" data-i="${i}">${esc(a[0])}</button>`).join('')}</div>`); }
  let acts = '';
  if (!m.done && m.kind === 'offer_in') { const p = S.players[m.data.pid]; acts = p && p.clubId === S.user.clubId ? `<button class="pri" data-act="offerIn" data-m="${m.id}" data-r="yes">Aceitar${m.data.loan ? '' : ' ' + money(m.data.fee)}</button>${m.data.loan ? '' : `<button data-act="offerIn" data-m="${m.id}" data-r="c15">Pedir +15%</button><button data-act="offerIn" data-m="${m.id}" data-r="c30">Pedir +30%</button>`}<button class="warn" data-act="offerIn" data-m="${m.id}" data-r="no">Recusar</button>` : '<span class="mute">Proposta expirada.</span>'; }
  if (!m.done && m.kind === 'aporte') acts = `<button class="pri" data-act="aporte" data-m="${m.id}" data-r="yes">Aceitar ${money(m.data.v)}</button><button data-act="aporte" data-m="${m.id}" data-r="no">Recusar</button>`;
  if (!m.done && m.kind === 'job') acts = `<button class="pri" data-act="job" data-m="${m.id}" data-r="yes">Aceitar o cargo</button><button data-act="job" data-m="${m.id}" data-r="no">Recusar</button>`;
  if (m.kind === 'sponsor') acts = `<button data-act="go" data-v="finance">Ver propostas</button>`;
  openModal(`<div class="row" style="justify-content:space-between"><h2>${esc(m.title)}</h2><button class="sm" data-act="close">✕</button></div><p class="small mute">Semana ${m.w} · ${m.s}</p><p style="white-space:pre-line">${esc(m.body)}</p><div class="row">${acts}</div>`);
  if (m.kind === 'info') m.done = true;
  const b = document.querySelector('nav.tabs .badge'); const n = S.inbox.filter(x => !x.read).length; if (b) { if (n) b.textContent = n; else b.remove(); }
}

// ---------- Avanço e partida ----------
// Simula a partida do usuário sem mostrar (pular / avanço rápido)
function quickUserMatch(f) {
  const c = UC(); const side = isUserClub(f.h) ? 'h' : 'a'; const opp = S.clubs[side === 'h' ? f.a : f.h];
  const eff = teamTalkEffect('calm', clubStrength(c), clubStrength(opp));
  const boost = eff.b + fac('video') * 0.005 + (side === 'h' ? fac('hotel') * 0.004 : 0);
  const m = new LiveMatch(S.clubs[f.h], S.clubs[f.a], { userSide: side, ko: !!f.ko, neutral: !!f.neutral, boostH: side === 'h' ? boost : 0, boostA: side === 'a' ? boost : 0 });
  while (!m.done) { m.step(); m.paused = null; }
  for (const cl of [m.h, m.a]) for (const id of cl.squad) { const p = S.players[id]; if (p.sus > 0 && !m.stats[id]) p.sus--; }
  m.applyStats(); S.lastMatch = { stats: m.stats };
  const label = fixLabel(f);
  recordResult(f, m.score.h, m.score.a, m.pens || null);
  const my = m.score[side], op = m.score[side === 'h' ? 'a' : 'h'];
  const win = my > op || (m.pens && ((side === 'h') === (m.pens[0] > m.pens[1])));
  return { r: win ? 'V' : my === op ? 'E' : 'D', h: f.h, a: f.a, sh: m.score.h, sa: m.score.a, pens: m.pens, label, w: S.week };
}
const resLine = x => `<tr><td><span class="tag ${x.r === 'V' ? 'g' : x.r === 'D' ? 'red' : 'y'}">${x.r}</span></td><td class="num small">S${x.w}</td><td>${esc(S.clubs[x.h].short)} <b>${x.sh} × ${x.sa}</b> ${esc(S.clubs[x.a].short)}${x.pens ? ` <span class="small mute">(pên. ${x.pens[0]}–${x.pens[1]})</span>` : ''}</td><td class="small mute hide-s">${esc(x.label)}</td></tr>`;
function fastForward(nw) {
  if (UI.match) { resumeMatch(); return; } closeModal();
  if (S.user.fired) { go('office'); toast('Você está sem clube. Aceite uma proposta de emprego na caixa de entrada.'); return; }
  const s0 = S.season, tgt = nw >= 99 ? 999 : S.week + nw, nid0 = S.nid, res = []; let stop = '';
  for (let g = 0; g < 400; g++) {
    const r = advance();
    if (r.fired) { stop = 'Você foi demitido.'; break; }
    if (r.match) { res.push(quickUserMatch(r.match)); continue; }
    if (S.season !== s0) { stop = `Começa a temporada ${S.season}!`; break; }
    if (S.slot === 0 && S.week >= tgt) break;
    if (S.inbox.some(m => m.id >= nid0 && !m.done && m.kind === 'job')) { stop = 'Chegou uma proposta que precisa da sua resposta.'; break; }
  }
  saveGame(9).catch(() => { });
  UI.view = S.season !== s0 || S.user.fired ? 'office' : UI.view;
  renderGame();
  const v = res.filter(x => x.r === 'V').length, e = res.filter(x => x.r === 'E').length, d = res.filter(x => x.r === 'D').length;
  openModal(`<div class="row" style="justify-content:space-between"><h2>Avanço rápido</h2><button class="sm" data-act="close">✕</button></div>
    <p>${res.length ? `<b>${v}</b> vitória(s), <b>${e}</b> empate(s), <b>${d}</b> derrota(s).` : 'Sem jogos seus neste período.'} ${stop ? '<br><b>' + esc(stop) + '</b>' : ''}</p>
    ${res.length ? `<div class="scroll" style="max-height:50vh"><table><tbody>${res.map(resLine).join('')}</tbody></table></div>` : ''}
    <div class="row" style="margin-top:10px"><button class="pri" data-act="close">OK</button></div>`);
}
function ffMenu() {
  openModal(`<div class="row" style="justify-content:space-between"><h2>Avançar várias semanas</h2><button class="sm" data-act="close">✕</button></div>
    <p class="small mute">Seus jogos são simulados com a escalação e a tática atuais. O avanço para se chegar uma proposta de emprego.</p>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
     <button data-act="ff" data-n="1">1 semana</button><button data-act="ff" data-n="4">4 semanas</button><button data-act="ff" data-n="10">10 semanas</button><button class="pri" data-act="ff" data-n="99">Até o fim da temporada</button></div>
    <label class="row" style="margin-top:12px"><input type="checkbox" data-chg="autosim" ${S.opts && S.opts.autoSim ? 'checked' : ''}> Sempre simular meus jogos ao clicar em Avançar (sem tela de partida)</label>`);
}
function doAdvance() {
  if (UI.match) { resumeMatch(); return; }
  closeModal();
  if (S.user.fired) { go('office'); toast('Você está sem clube. Aceite uma proposta de emprego na caixa de entrada.'); return; }
  const startWeek = S.week, startSeason = S.season;
  for (let guard = 0; guard < 6; guard++) {
    const r = advance();
    if (r.fired) break;
    if (r.match) {
      if (S.opts && S.opts.autoSim) { const x = quickUserMatch(r.match); toast(`${x.r === 'V' ? 'Vitória' : x.r === 'E' ? 'Empate' : 'Derrota'}: ${S.clubs[x.h].short} ${x.sh} × ${x.sa} ${S.clubs[x.a].short}`); continue; }
      preMatch(r.match); return;
    }
    if (S.slot === 0) break;
  }
  if (S.week % 4 === 0 || S.season !== startSeason) saveGame(9).catch(() => { });
  if (S.season !== startSeason) { UI.view = 'office'; toast(`Começa a temporada ${S.season}!`); }
  else toast(`Semana ${S.week}${S.user.fired ? ' · você foi demitido' : ''}`);
  if (S.user.fired) UI.view = 'office';
  renderGame();
}
function preMatch(f) {
  cancelAnimationFrame(UI.anim); UI.scene = null;
  const c = UC(); const side = isUserClub(f.h) ? 'h' : 'a'; const opp = S.clubs[side === 'h' ? f.a : f.h];
  const ms = clubStrength(c), os = clubStrength(opp);
  UI.pre = { f, talk: 'calm', mode: UI.pre?.mode || '2d', speed: UI.pre?.speed || 1 };
  const L = lineupFor(c);
  $('#view').innerHTML = `<section class="card"><h2>${esc(fixLabel(f))}</h2>
   <div class="score" style="margin:10px 0">${crestSVG(S.clubs[f.h], 44)}<span>${esc(S.clubs[f.h].short)}</span><span class="min">×</span><span>${esc(S.clubs[f.a].short)}</span>${crestSVG(S.clubs[f.a], 44)}</div>
   <p style="text-align:center">${esc(S.clubs[f.h].name)} × ${esc(S.clubs[f.a].name)} · ${f.neutral ? 'campo neutro' : 'no estádio do ' + esc(S.clubs[f.h].name)}</p>
   <div class="g2"><div><h3>Comparativo</h3>
     <div class="attr"><span>${esc(c.short)}</span>${bar(ms / Math.max(ms, os) * 100)}<span class="num">${Math.round(ms)}</span></div>
     <div class="attr"><span>${esc(opp.short)}</span>${bar(os / Math.max(ms, os) * 100, 'y')}<span class="num">${Math.round(os)}</span></div>
     <p class="small mute">${ms > os + 3 ? 'Você é favorito.' : os > ms + 3 ? 'O adversário é favorito.' : 'Jogo equilibrado.'} Formação ${c.form}, mentalidade ${MENTS.find(m => m[0] === (c.ment || 0))[1].toLowerCase()}.</p>
     <h3>Seus titulares</h3><div class="small">${L.slots.map(s => { const p = S.players[s.pid]; return p ? `<span class="chip" style="display:inline-block;margin:2px">${s.role} ${esc(p.n)} ${p.fit < 70 ? '<span class="bad">●</span>' : ''}</span>` : `<span class="chip bad">${s.role} vazio</span>`; }).join('')}</div>
     <button class="sm" data-act="go" data-v="tactics" style="margin-top:8px">Ajustar escalação</button></div>
   <div><h3>Preleção</h3>${TEAM_TALKS.map(([l, k]) => `<label class="row" style="padding:4px 0"><input type="radio" name="talk" value="${k}" data-chg="pretalk" ${k === 'calm' ? 'checked' : ''}> ${esc(l)}</label>`).join('')}
     <h3 style="margin-top:10px">Como assistir</h3>
     <div class="row"><select data-chg="pmode">${[['2d', 'Campo 2D com bonequinhos'], ['text', 'Narração em texto'], ['quick', 'Só o resultado']].map(([v, n]) => `<option value="${v}" ${UI.pre.mode === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
     <select data-chg="pspeed">${[1, 2, 4].map(v => `<option value="${v}" ${UI.pre.speed === v ? 'selected' : ''}>${v}x</option>`).join('')}</select></div>
     <button class="pri" data-act="kickoff" style="margin-top:14px;width:100%;font-family:'Pixelify Sans';font-size:20px">Começar partida ▶</button>
     <button data-act="skipmatch" style="margin-top:8px;width:100%">Pular partida ⏭ (só o resultado)</button></div></div></section>`;
  document.querySelectorAll('nav.tabs button').forEach(b => b.classList.remove('on'));
}
function kickoff() {
  const { f, talk, mode, speed } = UI.pre; const c = UC();
  const side = isUserClub(f.h) ? 'h' : 'a'; const opp = S.clubs[side === 'h' ? f.a : f.h];
  const eff = teamTalkEffect(talk, clubStrength(c), clubStrength(opp));
  const boost = eff.b + fac('video') * 0.005 + (side === 'h' ? fac('hotel') * 0.004 : 0);
  const m = new LiveMatch(S.clubs[f.h], S.clubs[f.a], { userSide: side, ko: !!f.ko, neutral: !!f.neutral, boostH: side === 'h' ? boost : 0, boostA: side === 'a' ? boost : 0 });
  m.log('talk', side, 'Preleção: ' + eff.msg);
  UI.match = { m, f, side, mode, speed, running: true, cur: null, t0: 0, logN: 0 };
  if (mode === 'quick') { while (!m.done) { m.step(); m.paused = null; } return endMatch(); }
  renderMatch();
  UI.anim = requestAnimationFrame(matchLoop);
}
function renderMatch() {
  const M = UI.match, m = M.m; UI.matchAway = false; const side = M.side;
  const onp = m.onPitch(side), bench = m.L[side].subs;
  $('#view').innerHTML = `<section class="card"><div class="score" id="sc"></div>
   <div class="g2" style="margin-top:12px"><div>${M.mode === '2d' ? '<canvas id="mcv" class="pix"></canvas>' : ''}<div class="log" id="mlog" style="${M.mode === '2d' ? 'margin-top:10px;max-height:180px' : 'max-height:460px'}" aria-live="polite"></div></div>
   <div><div class="row"><button class="pri" data-act="mpause" id="mpb">${M.running ? 'Pausar' : 'Continuar'}</button><select data-chg="mspeed">${[1, 2, 4, 8].map(v => `<option value="${v}" ${M.speed === v ? 'selected' : ''}>${v}x</option>`).join('')}</select><button class="sm" data-act="mskip">Pular para o fim</button></div>
   <h3 style="margin-top:12px">Mentalidade</h3><select data-chg="mment">${MENTS.map(([v, n]) => `<option value="${v}" ${v === m.ment[side] ? 'selected' : ''}>${n}</option>`).join('')}</select>
   <h3 style="margin-top:12px">Substituição (${m.subsLeft[side]} restantes)</h3>
   <div class="row"><select id="sout">${onp.map(s => { const p = S.players[s.pid]; return `<option value="${p.id}">${s.role} ${esc(p.n)} · físico ${Math.round(p.fit)}</option>`; }).join('')}</select>
   <select id="sin">${bench.map(id => { const p = S.players[id]; return `<option value="${id}">${p.pos} ${esc(p.n)} · ${ovr(p)}</option>`; }).join('')}</select>
   <button data-act="msub" ${m.subsLeft[side] && bench.length ? '' : 'disabled'}>Trocar</button></div>
   <h3 style="margin-top:12px">Estatísticas</h3><div id="mstats" class="small"></div></div></div></section>`;
  if (M.mode === '2d') M.view = withSceneRng(() => new MatchView($('#mcv'), m));
  M.logN = 0; updateMatchUI();
}
function updateMatchUI() {
  const M = UI.match, m = M.m;
  $('#sc').innerHTML = `${crestSVG(m.h, 40)}<span>${esc(m.h.short)}</span><span>${m.score.h}</span><span class="min">${m.min}'${m.extra ? ' prorr.' : ''}</span><span>${m.score.a}</span><span>${esc(m.a.short)}</span>${crestSVG(m.a, 40)}`;
  const log = $('#mlog');
  if (log) {
    for (; M.logN < m.events.length; M.logN++) { const e = m.events[M.logN]; const d = document.createElement('div'); d.className = e.type === 'goal' ? 'goal' : e.type === 'red' ? 'red' : ''; d.textContent = `${e.m}' ${e.text}`; log.prepend(d); }
  }
  const tp = m.st.h.pos + m.st.a.pos || 1;
  const st = $('#mstats'); if (st) st.innerHTML = `<table><tbody>${[['Posse', Math.round(m.st.h.pos / tp * 100) + '%', Math.round(m.st.a.pos / tp * 100) + '%'], ['Finalizações', m.st.h.sh, m.st.a.sh], ['No alvo', m.st.h.ot, m.st.a.ot], ['Escanteios', m.st.h.co, m.st.a.co], ['Faltas', m.st.h.fo, m.st.a.fo], ['Cartões', m.st.h.ye + '/' + m.st.h.re, m.st.a.ye + '/' + m.st.a.re]].map(r => `<tr><td class="r num">${r[1]}</td><td style="text-align:center" class="mute">${r[0]}</td><td class="num">${r[2]}</td></tr>`).join('')}</tbody></table>`;
}
// Volta para a partida em andamento (o técnico saiu para outra aba no meio do jogo)
function resumeMatch() {
  const M = UI.match; if (!M) return false;
  closeModal(); cancelAnimationFrame(UI.anim); UI.scene = null; UI.matchAway = false;
  renderTop(); document.querySelectorAll('nav.tabs button').forEach(b => b.classList.remove('on'));
  if (M.m.done) { endMatch(); return true; }
  renderMatch(); M.cur = null;
  if (M.htPending) halftime(); else UI.anim = requestAnimationFrame(matchLoop);
  return true;
}
function matchLoop(ts) {
  const M = UI.match; if (!M) return; const m = M.m;
  if (M.running) {
    const dur = (M.mode === '2d' ? 1000 : 330) / M.speed;
    if (!M.cur || ts - M.t0 >= dur) {
      if (m.paused === 'ht') { m.paused = null; M.running = false; M.htPending = true; halftime(); return; }
      if (m.done) return endMatch();
      const subsBefore = m.subsLeft[M.side];
      M.cur = m.step(); M.t0 = ts;
      if (M.cur && M.cur.ev && M.cur.ev.type === 'goal') { M.flash = ts + 1400 / M.speed; M.flashSide = M.cur.ev.side || M.cur.side; }
      if (m.subsLeft[M.side] !== subsBefore || m.pendingInj) { m.pendingInj = false; renderMatch(); }
      else updateMatchUI();
    }
  }
  if (M.view && M.cur) {
    const t = clamp((ts - M.t0) / ((M.mode === '2d' ? 1000 : 330) / M.speed), 0, 1);
    const P = M.cur.path; const seg = Math.min(P.length - 2, Math.floor(t * (P.length - 1))); const lt = t * (P.length - 1) - seg;
    const a = P[seg], b = P[seg + 1] || a; const e = lt * lt * (3 - 2 * lt);
    withSceneRng(() => M.view.draw([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], M.cur.side, ts < (M.flash || 0) ? (M.flashSide || M.cur.side) : null));
  }
  UI.anim = requestAnimationFrame(matchLoop);
}
function halftime() {
  const M = UI.match, m = M.m; const diff = m.score[M.side] - m.score[M.side === 'h' ? 'a' : 'h'];
  openModal(`<h2>Intervalo</h2><div class="score">${esc(m.h.short)} ${m.score.h} × ${m.score.a} ${esc(m.a.short)}</div>
   <p>O que dizer no vestiário?</p><div class="grid" style="grid-template-columns:minmax(0,1fr);gap:8px">
   ${[['Estão jogando bem, mantenham!', 'calm'], ['Quero mais! Acordem!', 'pressure'], ['Vamos lá, o jogo é nosso!', 'motivate'], ['Somos melhores, confiem.', 'confident']].map(([l, k]) => `<button data-act="htTalk" data-k="${k}">${l}</button>`).join('')}</div>
   <p class="small mute">Situação: ${diff > 0 ? 'vencendo' : diff < 0 ? 'perdendo' : 'empatando'}. Depois da conversa você pode fazer substituições no painel.</p>`, true);
}
function endMatch() {
  const M = UI.match, m = M.m, f = M.f; cancelAnimationFrame(UI.anim);
  for (const cl of [m.h, m.a]) for (const id of cl.squad) { const p = S.players[id]; if (p.sus > 0 && !m.stats[id]) p.sus--; }
  m.applyStats();
  S.lastMatch = { stats: m.stats };
  recordResult(f, m.score.h, m.score.a, m.pens || null);
  const side = M.side; const c = UC();
  const rows = Object.entries(m.stats).filter(([id]) => S.players[id] && m.L[side].slots.concat().some(() => true) && (S.players[id].clubId === c.id)).map(([id, st]) => ({ p: S.players[id], st })).sort((a, b) => b.st.rat - a.st.rat);
  const goals = m.events.filter(e => e.type === 'goal' || e.type === 'red' || e.type === 'pens');
  const my = m.score[side], op = m.score[side === 'h' ? 'a' : 'h'];
  const res = my > op || (m.pens && ((side === 'h') === (m.pens[0] > m.pens[1]))) ? 'Vitória!' : my === op ? 'Empate.' : 'Derrota.';
  UI.match = null;
  $('#view').innerHTML = `<section class="card"><h2>${res} ${esc(fixLabel(f))}</h2><div class="score">${crestSVG(m.h, 40)}${esc(m.h.short)} ${m.score.h} × ${m.score.a} ${esc(m.a.short)}${crestSVG(m.a, 40)}${m.pens ? `<span class="min">pên. ${m.pens[0]}×${m.pens[1]}</span>` : ''}</div>
   <div class="g2" style="margin-top:12px"><div><h3>Lances</h3><div class="list small">${goals.map(e => `<div>${e.m}' ${esc(e.text)}</div>`).join('') || '<div class="mute">Sem gols.</div>'}</div>
   ${side === 'h' && S.lastAtt && !f.neutral ? `<p>Público: <b>${fmtInt(S.lastAtt.att)}</b> de ${fmtInt(S.lastAtt.cap)} · renda ${money(S.lastAtt.inc)}</p>` : ''}
   <h3>Estatísticas</h3><div id="mstats-end" class="small"></div></div>
   <div><h3>Notas dos seus jogadores</h3><table><tbody>${rows.map(r => `<tr><td>${posTag(r.p)}</td><td>${esc(r.p.n)}${r.st.g ? `<span class="tag y">${r.st.g} gol${r.st.g > 1 ? 's' : ''}</span>` : ''}${r.st.red ? '<span class="tag red">expulso</span>' : r.st.ye ? '<span class="tag y">amarelo</span>' : ''}</td><td class="r num" style="color:${r.st.rat >= 7 ? 'var(--good)' : r.st.rat < 6 ? 'var(--bad)' : 'inherit'}">${r.st.rat.toFixed(1)}</td></tr>`).join('')}</tbody></table></div></div>
   <button class="pri" data-act="advance" style="margin-top:14px;font-family:'Pixelify Sans';font-size:18px">Continuar ▶</button></section>`;
  const tp = m.st.h.pos + m.st.a.pos || 1;
  $('#mstats-end').innerHTML = `<table><tbody>${[['Posse', Math.round(m.st.h.pos / tp * 100) + '%', Math.round(m.st.a.pos / tp * 100) + '%'], ['Finalizações', m.st.h.sh, m.st.a.sh], ['No alvo', m.st.h.ot, m.st.a.ot], ['Escanteios', m.st.h.co, m.st.a.co], ['Faltas', m.st.h.fo, m.st.a.fo]].map(r => `<tr><td class="r num">${r[1]}</td><td style="text-align:center" class="mute">${r[0]}</td><td class="num">${r[2]}</td></tr>`).join('')}</tbody></table>`;
  renderTop();
}

// ---------- Ações ----------
// ---------- Equipe de gestão ----------
function runAssist(k) { const n0 = (S.alog || []).length; const top = S.alog && S.alog[0]; ({ fin: finTick, base: baseTick, tec: tecTick, dev: devTick, ger: gerTick })[k](); const i = top ? S.alog.indexOf(top) : S.alog.length; return Math.max(0, i < 0 ? S.alog.length : i); }
function assistNote(k, txt, off) { const a = ASSIST[k]; return `<div class="anote" style="--ac:${a.cor}"><canvas class="portrait" data-asst="${k}"></canvas><div><b>${a.n} ligado.</b> <span class="small">${txt}</span></div><button class="sm" data-act="assistOff" data-k="${k}">${off}</button></div>`; }
function pranchetaCard() {
  assistInit(); const it = pendencias(); const on = ASSIST_KEYS.filter(assistOn).length;
  const wk = S.alog.filter(x => x.s === S.season && x.w >= S.week - 1).slice(0, 6);
  return `<section class="card prancheta" style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Prancheta do dia</h2><span class="small ${it.length ? '' : 'good'}">${it.length ? it.length + ' pendência(s)' : 'Tudo em dia ✓'}</span></div>
   ${it.length ? `<div class="plist">${it.slice(0, 7).map(x => `<div class="pitem s${x.sev}"><span class="pdot"></span><div class="ptxt">${esc(x.t)}</div><div class="pbtn"><button class="sm pri" data-act="pend" data-a="${x.act}" data-v="${x.v || ''}" data-id="${x.id || ''}">${x.lbl || 'Ver'}</button>${x.who && !assistOn(x.who) ? `<button class="sm" data-act="pendAssist" data-k="${x.who}" title="Ligar ${ASSIST[x.who].n}">Delegar</button>` : ''}</div></div>`).join('')}</div>` : '<p class="mute" style="margin:8px 0">Nada pendente. É só clicar em Avançar.</p>'}
   ${(() => { const d = dicas(); if (!d.length) return ''; const k = S.week % d.length; const two = [d[k], d[(k + 1) % d.length]].filter((x, i, a) => a.indexOf(x) === i); return `<h3 style="margin:12px 0 4px">Dicas da comissão</h3><div class="plist">${two.map(x => `<div class="pitem tip"><span class="pdot">💡</span><div class="ptxt">${esc(x.t)}</div><div class="pbtn"><button class="sm" data-act="pend" data-a="${x.act}" data-v="${x.v}" data-id="${x.act === 'player' ? x.v : ''}">Ver</button></div></div>`).join('')}</div>`; })()}
   ${wk.length ? `<h3 style="margin:12px 0 4px">Sua equipe resolveu</h3><div class="alog">${wk.map(x => `<div><span class="adot" style="background:${ASSIST[x.k].cor}"></span><b>${ASSIST[x.k].n.split(' ').slice(0, 1)}</b> ${esc(x.t)}</div>`).join('')}</div>` : ''}
   <div class="row" style="margin-top:10px"><button class="sm" data-act="go" data-v="assist">Equipe de gestão · ${on}/${ASSIST_KEYS.length} ligados</button>${on < ASSIST_KEYS.length ? '<button class="sm" data-act="assistAll" data-on="1">Modo Tranquilo</button>' : ''}</div></section>`;
}
V.assist = () => {
  const A = assistInit(); const n = ASSIST_KEYS.filter(assistOn).length;
  return `<section class="card" style="margin-bottom:14px"><h2>Equipe de gestão</h2><p class="small mute">Cuidar de tudo cansa. Ligue um assistente e ele cuida daquela área toda semana, sem mensagens e sem cliques. Você pode continuar fazendo tudo na mão quando quiser. As decisões grandes (vender titular, trocar de clube, contratar reforço) são sempre suas.</p>
   <div class="row"><button class="${n === ASSIST_KEYS.length ? '' : 'pri'}" data-act="assistAll" data-on="1">Modo Tranquilo: ligar todos</button><button data-act="assistAll" data-on="0">Modo Completo: desligar todos</button></div></section>
  <div class="g2">${ASSIST_KEYS.map(k => { const a = ASSIST[k]; const on = A[k]; const last = S.alog.filter(x => x.k === k).slice(0, 4);
    return `<section class="card asst ${on ? 'on' : ''}" style="--ac:${a.cor}"><div class="row" style="align-items:center;gap:12px;flex-wrap:nowrap"><canvas class="portrait" data-asst="${k}" style="width:56px;height:56px"></canvas><div style="flex:1"><h2 style="margin:0">${a.n}</h2><div class="small mute">${a.who}</div></div><label class="sw" title="Ligar/desligar"><input type="checkbox" data-chg="assist" data-k="${k}" ${on ? 'checked' : ''}><span></span></label></div>
     <ul class="small adoes">${a.does.map(t => `<li>${t}</li>`).join('')}</ul>
     ${a.opt.map(([o, t]) => `<label class="row small" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" data-chg="assistOpt" data-o="${o}" ${A.opts[o] ? 'checked' : ''}> ${t}</label>`).join('')}
     <div class="row" style="align-items:center;margin-top:8px"><button class="sm" data-act="assistRun" data-k="${k}">Resolver agora</button><span class="small ${on ? 'good' : 'mute'}">${on ? '● Trabalhando toda semana' : '○ Desligado: você decide'}</span></div>
     ${last.length ? `<div class="alog small" style="margin-top:8px">${last.map(x => `<div><span class="mute">S${x.w}/${x.s}</span> ${esc(x.t)}</div>`).join('')}</div>` : ''}</section>`; }).join('')}</div>`;
};
const ACT = {
  go: d => go(d.v), close: () => closeModal(), title: () => renderTitle(),
  newgame: () => { const seed = (Date.now() % 1e9) | 0; buildWorld(seed); const pk = savedPack(); let pr = null; if (pk) { try { pr = applyPack(pk); } catch (e) { } } UI.setup = { seed, country: 'BRA', tier: 0, club: null, name: 'Professor' }; renderSetup(); if (pr) toast('Pacote de nomes aplicado: ' + packSummary(pr)); },
  pickClub: d => { UI.setup.name = $('#mgr').value; UI.setup.club = +d.id; renderSetup(); },
  start: () => { const nm = ($('#mgr').value || 'Professor').trim().slice(0, 24); newGame(UI.setup.seed, UI.setup.club, nm); assistInit(); if (UI.setup.easy) for (const k of ASSIST_KEYS) { S.assist[k] = true; runAssist(k); } if (UI.setup.zero) { S.user.rep = 8; S.user.zero = true; mail('Primeira chance', `Ninguém conhecia ${nm}, mas o ${UC().name} apostou em você. Faça um bom trabalho: os clubes maiores vão começar a ligar.`, 'info'); } UI.view = 'office'; renderGame(); toast('Boa sorte, ' + nm + '!'); },
  load: async d => { try { const ok = await loadGame(+d.slot); if (!ok) return toast('Save vazio.'); UI.view = 'office'; UI.match = null; renderGame(); toast('Jogo carregado.'); } catch (e) { toast('Não foi possível carregar: ' + e.message); } },
  save: async d => { try { await saveGame(+(d.slot || 1)); toast('Jogo salvo no slot ' + (d.slot || 1) + '.'); if (UI.view === 'system') renderView(); } catch (e) { toast('Não foi possível salvar neste navegador.'); } },
  copyCode: async () => {
    toast('Gerando código...'); let code; try { code = await exportCode(); } catch (e) { return toast('Não foi possível gerar o código: ' + e.message); }
    const ta = $('#codeout'); if (ta) { ta.style.display = ''; ta.value = code; ta.select(); }
    const info = $('#codeinfo'); if (info) info.textContent = `Código com ${(code.length / 1024 / 1024).toFixed(2)} MB de texto. Guarde o texto inteiro.`;
    try { await navigator.clipboard.writeText(code); toast('Código copiado! Cole onde quiser guardar.'); } catch (e) { try { document.execCommand('copy'); toast('Código copiado!'); } catch (e2) { toast('Copie o texto do quadro manualmente.'); } }
  },
  dlFile: async () => { try { const code = await exportCode(); const nm = downloadSaveFile(code); toast('Arquivo baixado: ' + nm); } catch (e) { toast('Não foi possível gerar o arquivo: ' + e.message); } },
  import: async () => { try { await importCode($('#imp').value); afterImport('Save importado!'); } catch (e) { toast(e.message || 'Código de save inválido.'); } },
  loadBackup: async () => { try { await importCode(localStorage.getItem('prancheta-backup-code')); afterImport('Backup de emergência carregado.'); } catch (e) { toast('Backup inválido: ' + e.message); } },
  advance: () => doAdvance(),
  extra: d => { const b = setExtra(+d.lv); renderGame(); toast(+d.lv ? `Aportador: ${EXTRA_LV[+d.lv][0]}${b ? ` · bônus de ${money(b)} já no caixa!` : ''}` : 'Aportador desligado.'); }, backMatch: () => resumeMatch(),
  setEasy: d => { UI.setup.name = $('#mgr').value; UI.setup.easy = d.on === '1'; renderSetup(); },
  applyTips: () => { const c = UC(); const P = trainPlanFor(c); S.train.plan = P.plan; S.train.int = P.int; let n = 0; for (const id of c.squad) { const p = S.players[id]; if (!p || p.clubId !== c.id) continue; const sg = trainSuggest(p); if (sg && p.focus !== sg.k) { p.focus = sg.k; n++; } } renderView(); toast(`Agenda ajustada e ${n} treino(s) individual(is) definidos.`); },
  readAll: () => { for (const m of S.inbox) if (m.kind === 'info' || m.done) { m.read = true; if (m.kind === 'info') m.done = true; } renderGame(); },
  pend: d => { if (d.a === 'mkt') { UI.mkt.pos = d.v; UI.mkt.reach = true; return go('market'); } if (d.a === 'player') return playerModal(+d.id); if (d.a === 'openMail') openMail(d.id); else if (d.a === 'go') go(d.v); else if (d.a === 'renew') ACT.renew({ id: d.id }); else if (d.a === 'allMail') ACT.allMail(); },
  pendAssist: d => { assistInit(); S.assist[d.k] = true; const n = runAssist(d.k); renderGame(); toast(`${ASSIST[d.k].n} assumiu essa área${n ? ` e já resolveu ${n} coisa(s)` : ''}.`); },
  assistAll: d => { assistInit(); let n = 0; for (const k of ASSIST_KEYS) { S.assist[k] = d.on === '1'; if (d.on === '1') n += runAssist(k); } renderGame(); toast(d.on === '1' ? `Modo Tranquilo: a equipe toda está trabalhando${n ? ` (${n} ação(ões) agora)` : ''}.` : 'Modo Completo: você decide tudo.'); },
  assistRun: d => { assistInit(); const n = runAssist(d.k); renderGame(); toast(n ? `${ASSIST[d.k].n}: ${n} ação(ões). Veja o resumo no cartão.` : `${ASSIST[d.k].n}: nada a fazer agora.`); },
  assistOff: d => { assistInit(); S.assist[d.k] = false; renderGame(); toast(`${ASSIST[d.k].n} desligado: agora é com você.`); },
  jobsearch: () => { S.user.searchS = S.season; S.user.searchW = S.week; const n0 = S.inbox.filter(m => m.kind === 'job' && !m.done).length; jobOffers(false, true); const n = S.inbox.filter(m => m.kind === 'job' && !m.done).length - n0; toast(n ? `Seu empresário conseguiu ${n} proposta(s). Veja a caixa de entrada.` : 'Nenhum clube respondeu agora. Tente daqui a algumas semanas.'); renderGame(); },
  resign: () => openModal(`<h2>Pedir demissão?</h2><p>Você deixa o ${esc(UC().name)} agora e fica sem clube até aceitar uma proposta. Sua reputação cai um pouco.</p><div class="row"><button class="warn" data-act="resignOk">Sim, pedir demissão</button><button data-act="close">Cancelar</button></div>`),
  resignOk: () => { closeModal(); S.user.rep = clamp(S.user.rep + 5, 0, 100); fireUser(true); go('office'); },
  edSquad: () => squadEditModal(UI.ed.id),
  edSquadSave: d => { const c = S.clubs[+d.id]; const r = applySquadList(c, parseSquadText($('#sqtxt').value)); LVL_CACHE = {}; closeModal(); renderGame(); toast(`${r.n} jogadores atualizados${r.add ? ', ' + r.add + ' novos' : ''}.`); },
  edLeagues: () => leaguesEditModal(UI.ed.co),
  edLeaguesSave: () => { document.querySelectorAll('#mbox [data-lg]').forEach(i => { const v = i.value.trim(); if (v.length >= 2) S.comps[i.dataset.lg].name = v.slice(0, 40); }); closeModal(); renderGame(); toast('Ligas renomeadas.'); },
  pEdit: d => playerEditModal(+d.id),
  pEditSave: d => { const p = S.players[+d.id]; const nm = $('#peN').value.trim(); if (nm.length < 2) return toast('Nome muito curto.'); editPlayer(p, { nome: nm, pos: $('#peP').value, idade: $('#peA').value, forca: $('#peF').value }); LVL_CACHE = {}; renderGame(); playerModal(p.id); toast('Jogador atualizado.'); },
  packDl: d => { const nm = downloadPack(d.co || null); toast('Modelo baixado: ' + nm); },
  packApply: () => { const pk = savedPack(); if (!pk) return; const r = applyPack(pk); renderGame(); toast(packSummary(r)); },
  packDrop: () => { dropPack(); renderView(); toast('Pacote removido deste aparelho. Os nomes já aplicados no save continuam.'); },
  edSave: () => { const c = S.clubs[UI.ed.id]; const nm = $('#edName').value.trim(); if (nm.length < 2) return toast('Nome muito curto.'); c.name = nm.slice(0, 40); c.city = ($('#edCity').value.trim() || c.city).slice(0, 30); c.short = ($('#edShort').value.trim().toUpperCase() || c.short).slice(0, 3); c.c1 = $('#edC1').value; c.c2 = $('#edC2').value; c.pattern = $('#edPat').value; renderGame(); toast('Clube atualizado.'); },
  ffmenu: () => ffMenu(),
  trip: d => { const r = startScoutTrip(d.r); if (r === true) { toast('Olheiros a caminho!'); renderTop(); renderView(); } else toast(r); },
  signPros: d => { const r = signProspect(+d.id); if (r === true) { toast('Promessa contratada para a base!'); renderTop(); renderView(); } else toast(r); },
  agTalk: d => { const r = agentTalkOpen(+d.a); if (r.err) return toast(r.err); openModal(`<div class="row" style="gap:12px"><canvas class="portrait" data-agent="${r.a.id}"></canvas><div><h2 style="margin:0">${esc(r.a.n)}</h2><span class="stars">${'★'.repeat(r.a.inf)}</span></div></div><p style="font-size:17px;margin-top:12px">${esc(r.t.q)}</p><div class="grid" style="grid-template-columns:minmax(0,1fr);gap:8px">${r.t.a.map(([l, k]) => `<button data-act="agPick" data-a="${r.a.id}" data-k="${k}">${esc(l)}</button>`).join('')}</div>`); },
  agPick: d => { const msg = agentTalkPick(+d.a, d.k); closeModal(); toast(msg); renderTop(); renderView(); },
  agLunch: d => { toast(agentLunch(+d.a)); renderTop(); renderView(); },
  agPromo: d => { toast(agentPromote(+d.a)); renderTop(); renderView(); },
  loanQ: () => { const q = loanQuote(+$('#loanV').value, +$('#loanW').value); $('#loanQ').innerHTML = `Parcela de <b>${money(q.wk)}</b>/semana · total ${money(q.total)} · juros ${q.rate.toFixed(2).replace('.', ',')}% ao mês.`; },
  loanTake: () => { const r = takeLoan(+$('#loanV').value, +$('#loanW').value); if (r === true) { toast('Empréstimo aprovado. Pague as parcelas em dia!'); renderTop(); renderView(); } else toast(r); },
  payoff: () => { const r = payoffLoan(); if (r === true) { toast('Dívida quitada!'); renderTop(); renderView(); } else toast(r); },
  career0: () => { UI.setup.name = $('#mgr').value; const co = S.countries[UI.setup.country]; UI.setup.zero = careerStartOffers(co.cont); UI.setup.club = null; renderSetup(); },
  careerPick: () => { UI.setup.zero = null; UI.setup.club = null; renderSetup(); }, ff: d => fastForward(+d.n),
  skipmatch: () => { const keep = UI.pre.mode; UI.pre.mode = 'quick'; kickoff(); UI.pre.mode = keep; },
  sort: d => { UI.sort = { k: d.sort, d: UI.sort.k === d.sort ? -UI.sort.d : 1 }; renderView(); },
  player: d => playerModal(+d.id),
  openMail: d => openMail(d.id),
  allMail: () => openModal(`<div class="row" style="justify-content:space-between"><h2>Caixa de entrada</h2><button class="sm" data-act="close">✕</button></div><div class="list">${S.inbox.map(m => `<div class="mail ${m.read ? '' : 'unread'}" data-act="openMail" data-id="${m.id}"><div><b>${esc(m.title)}</b><div class="small mute">Sem. ${m.w}/${m.s}</div></div></div>`).join('')}</div>`),
  autoXI: () => { const c = UC(); const L = autoLineup(c); c.lineup = { form: c.form, slots: L.slots.map(s => ({ pid: s.pid })), subs: L.subs }; renderView(); toast('Time escalado pelo auxiliar.'); },
  build: d => { const err = startBuild(d.k); if (err) return toast(err); toast('Obra iniciada!'); renderTop(); renderView(); },
  promote: d => { const p = S.players[d.id]; p.youth = false; p.wage = Math.max(p.wage, fairWage(p, wealthOf(UC())) * 0.6 | 0); p.mor = 85; closeModal(); toast(`${p.n} subiu para o profissional!`); renderView(); },
  release: d => { const p = S.players[d.id]; if (!p.youth && UC().squad.filter(id => !S.players[id].youth).length <= 16) return toast('Elenco curto: são precisos pelo menos 16 profissionais.'); const cost = p.youth ? 0 : Math.round(p.wage * Math.max(1, yearsLeft(p)) * 12 * 0.5); if (UI.confirm !== p.id) { UI.confirm = p.id; const el = $('#pmsg'); if (el) el.innerHTML = `<b class="bad">Clique de novo para confirmar.</b> Custo da rescisão: ${money(cost)}.`; else toast(`Clique de novo para dispensar (custo ${money(cost)}).`); return; } UI.confirm = null; addMoney(-cost, 'Rescisões'); moveTo(p, 0); p.until = S.season; closeModal(); toast(`${p.n} foi dispensado.`); renderView(); renderTop(); },
  list: d => { const p = S.players[d.id]; p.listed = +d.l; toast(d.l === '1' ? 'Jogador à venda: propostas chegam na janela.' : 'Jogador disponível para empréstimo.'); playerModal(p.id); },
  unlist: d => { S.players[d.id].listed = 0; playerModal(+d.id); },
  watch: d => { S.watch = S.watch || []; const i = S.watch.indexOf(+d.id); if (i >= 0) S.watch.splice(i, 1); else S.watch.push(+d.id); playerModal(+d.id); },
  scout: d => { if (!S.scouting.includes(+d.id)) S.scouting.push(+d.id); $('#pmsg').textContent = 'Olheiro enviado: relatório na próxima semana.'; },
  talk: d => talkModal(+d.id, d.t),
  talkPick: d => {
    const T = UI.talk; const p = S.players[T.pid];
    if (d.k === 'bye') return closeModal();
    if (d.k === 'renew') { UI.contract = { pid: p.id, years: 3, bonus: 0, role: 'rot', deal: { kind: 'renew' } }; return contractModal(); }
    if (d.k === 'focus') { closeModal(); return go('training'); }
    const r = talkPick(p, d.k);
    if (T.mailId) { const m = S.inbox.find(x => x.id === T.mailId); if (m) m.done = true; }
    talkModal(p.id, T.topic, null, r.txt);
  },
  press: d => { const m = S.inbox.find(x => x.id === +d.m); const a = PRESS_Q[m.data.q].a[+d.i]; applyFx(a[1]); m.done = true; openModal(`<h2>Coletiva</h2><p>${esc(a[0])}</p><p class="small mute">${a[1].mor > 0 ? 'O elenco gostou. ' : a[1].mor < 0 ? 'O elenco não gostou. ' : ''}${a[1].fans > 0 ? 'A torcida aprovou. ' : a[1].fans < 0 ? 'A torcida ficou irritada. ' : ''}${a[1].conf > 0 ? 'A diretoria aprovou.' : a[1].conf < 0 ? 'A diretoria não gostou.' : ''}</p><button class="pri" data-act="close">Fechar</button>`); },
  offerIn: d => {
    const m = S.inbox.find(x => x.id === +d.m); const D = m.data; const p = S.players[D.pid];
    if (!p || p.clubId !== S.user.clubId) { m.done = true; closeModal(); return toast('O jogador não está mais no clube.'); }
    if ((d.r === 'yes' || d.r === 'c15' || d.r === 'c30') && !p.youth && UC().squad.filter(id => !S.players[id].youth).length <= 16) { closeModal(); return toast('Elenco curto: contrate antes de vender (mínimo 16 profissionais).'); }
    if (d.r === 'yes') { if (!D.loan && !inWindow()) { m.done = true; closeModal(); return toast('A janela fechou.'); } completeSale(p.id, D.buyer, D.fee, D.loan); m.done = true; closeModal(); toast(D.loan ? 'Empréstimo fechado.' : `Vendido por ${money(D.fee)}!`); renderGame(); return; }
    if (d.r === 'no') { m.done = true; closeModal(); toast('Proposta recusada.'); renderView(); return; }
    const want = Math.round(D.fee * (d.r === 'c15' ? 1.15 : 1.3) / 1e4) * 1e4;
    if (want <= D.max) { completeSale(p.id, D.buyer, want, false); m.done = true; closeModal(); toast(`Eles aceitaram! Vendido por ${money(want)}.`); renderGame(); }
    else if (chance(0.45) || D.final) { m.done = true; closeModal(); toast(`O ${S.clubs[D.buyer].name} desistiu da negociação.`); renderView(); }
    else { D.fee = D.max; D.final = true; m.body = `Oferta final do ${S.clubs[D.buyer].name}: ${money(D.max)} por ${p.n}.`; openMail(m.id); toast('Eles voltaram com uma oferta final.'); }
  },
  aporte: d => { const m = S.inbox.find(x => x.id === +d.m); if (!m || m.done) return closeModal(); closeModal(); if (d.r === 'yes') { acceptAporte(m); toast(`Investimento aceito: +${money(m.data.v)} no caixa!`); } else { m.done = true; toast('Proposta recusada. O clube segue independente.'); } renderGame(); },
  job: d => { const m = S.inbox.find(x => x.id === +d.m); m.done = true; closeModal(); if (d.r === 'yes') { takeJob(m.data.club); UI.view = 'office'; renderGame(); toast('Novo clube, novo desafio!'); } else renderView(); },
  offer: d => { const p = S.players[d.id]; UI.offer = { pid: p.id, kind: d.k, money: d.k === 'buy' ? Math.round(valueOf(p) / 1e4) * 1e4 : d.k === 'loan' ? Math.round(valueOf(p) * 0.08 / 1e4) * 1e4 : 0, inst: 1, sellOn: 0, swaps: [], share: 100, buyOpt: 0 }; if (d.k === 'clause') p.clause = p.clause || Math.round(valueOf(p) * 3); offerModal(); },
  sendOffer: () => { const o = UI.offer; const r = evaluateOffer(o); o.counter = r.counter || null; if (r.st === 'accept') { const p = S.players[o.pid]; UI.contract = { pid: p.id, years: 3, bonus: 0, role: 'rot', deal: { ...o } }; return contractModal(`<span class="good">${esc(r.msg)}</span> Agora negocie com o jogador.`); } offerModal(`<span class="${r.st === 'counter' ? '' : 'bad'}">${esc(r.msg)}</span>`); },
  useCounter: () => { const o = UI.offer; Object.assign(o, o.counter); o.counter = null; ACT.sendOffer(); },
  signFree: d => { UI.contract = { pid: +d.id, years: 2, bonus: 0, role: 'rot', deal: { kind: 'free', pid: +d.id } }; contractModal(); },
  preContract: d => { UI.contract = { pid: +d.id, years: 3, bonus: 0, role: 'rot', deal: { kind: 'pre', pid: +d.id } }; contractModal('Pré-contrato: ele chega de graça no fim da temporada.'); },
  renew: d => { UI.contract = { pid: +d.id, years: 3, bonus: 0, role: 'rot', deal: { kind: 'renew' } }; contractModal(); },
  sendContract: () => {
    const k = UI.contract; const p = S.players[k.pid]; const me = UC();
    if ((k.bonus || 0) > me.money) return contractModal('<span class="bad">Caixa insuficiente para as luvas.</span>');
    if (k.deal.kind !== 'renew') { const acc = playerAcceptsMove(p, me); if (!acc.ok && k.deal.kind !== 'clause') return contractModal(`<span class="bad">${esc(acc.why)}</span>`); }
    { const extra = k.wage - (k.deal.kind === 'renew' ? p.wage : 0); const wr = wageRoom(extra); if (!wr.ok) return contractModal(`<span class="bad">A diretoria vetou: a folha iria para ${money(wr.bill + extra)}/mês e o teto aprovado é ${money(wr.cap)}/mês (85% da receita recorrente). Venda alguém ou ofereça menos.</span>`); }
    const r = evaluateContract(p, me, k);
    if (r.st !== 'accept') return contractModal(`<span class="${r.st === 'counter' ? '' : 'bad'}">${esc(r.msg)}</span>`);
    if (k.deal.kind === 'renew') { p.wage = k.wage; p.until = S.season + k.years; if (k.bonus) addMoney(-k.bonus, 'Luvas'); p.happy = clamp(p.happy + 12, 0, 100); if (p.prom && p.prom.type === 'raise') p.prom = null; delete S.neg['c' + p.id]; }
    else if (k.deal.kind === 'pre') { p.pre = { club: me.id, wage: k.wage, years: k.years }; news(`${me.name} acerta pré-contrato com ${p.n}.`); }
    else executeBuy(k.deal.kind === 'free' ? { pid: p.id, kind: 'free', money: 0 } : k.deal, k);
    closeModal(); toast(r.msg); renderGame();
  },
  hire: d => { const s = S.staffMarket[+d.i]; const old = S.staff[s.role]; if (old) addMoney(-old.wage * 2, 'Comissão técnica'); S.staff[s.role] = s; S.staffMarket.splice(+d.i, 1); toast(`${s.n} contratado como ${STAFF_ROLES[s.role]}.`); renderView(); renderTop(); },
  sponsor: d => { S.sponsor = { ...S.sponsorOffers[+d.i], club: UC().id }; S.sponsor.until = S.season + S.sponsor.years - 1; toast('Patrocínio assinado!'); S.inbox.forEach(m => { if (m.kind === 'sponsor') m.done = m.read = true; }); renderView(); },
  buyopt: d => { const p = S.players[d.id]; if (UC().money < p.loan.buyOpt) return toast('Caixa insuficiente.'); addMoney(-p.loan.buyOpt, 'Compras'); p.loan = null; p.until = Math.max(p.until, S.season + 2); closeModal(); toast(`${p.n} agora é seu em definitivo!`); renderView(); },
  kickoff: () => kickoff(),
  mpause: () => { const M = UI.match; M.running = !M.running; $('#mpb').textContent = M.running ? 'Pausar' : 'Continuar'; },
  mskip: () => { const M = UI.match, m = M.m; while (!m.done) { m.step(); m.paused = null; } endMatch(); },
  msub: () => { const M = UI.match; if (M.m.sub(M.side, +$('#sout').value, +$('#sin').value)) renderMatch(); },
  htTalk: d => { const M = UI.match, m = M.m; M.htPending = false; const diff = m.score[M.side] - m.score[M.side === 'h' ? 'a' : 'h']; const opp = M.side === 'h' ? m.a : m.h; const eff = teamTalkEffect(d.k, clubStrength(UC()), clubStrength(opp), diff); m.boost[M.side] += eff.b * 0.7; m.recalc(); m.log('talk', M.side, 'Intervalo: ' + eff.msg); closeModal(); M.running = true; M.cur = null; renderMatch(); UI.anim = requestAnimationFrame(matchLoop); }
};
function afterImport(msg) { UI.view = 'office'; UI.match = null; renderGame(); toast(msg); }
const CHG = {
  impfile: async el => { const f = el.files && el.files[0]; if (!f) return; try { await importCode(await f.text()); afterImport('Save carregado do arquivo!'); } catch (e) { toast(e.message || 'Arquivo inválido.'); } el.value = ''; },
  setCountry: el => { UI.setup.name = $('#mgr').value; UI.setup.country = el.value; UI.setup.tier = 0; UI.setup.club = null; renderSetup(); },
  setTier: el => { UI.setup.name = $('#mgr').value; UI.setup.tier = +el.value; UI.setup.club = null; renderSetup(); },
  sqf: el => { UI.sqf = el.value; renderView(); },
  slot: el => { const c = UC(); const i = +el.dataset.i, pid = +el.value; const j = c.lineup.slots.findIndex(s => s.pid === pid); const old = c.lineup.slots[i].pid; if (j >= 0) c.lineup.slots[j].pid = old; c.lineup.slots[i].pid = pid; c.lineup.subs = c.lineup.subs.filter(x => x !== pid); renderView(); },
  bench: el => { const c = UC(); const i = +el.dataset.i; const v = el.value ? +el.value : null; c.lineup.subs = c.lineup.subs.filter(x => x !== v); if (v) c.lineup.subs.splice(i, 0, v); c.lineup.subs = c.lineup.subs.slice(0, 7); renderView(); },
  form: el => { const c = UC(); c.form = el.value; const L = autoLineup(c); c.lineup = { form: c.form, slots: L.slots.map(s => ({ pid: s.pid })), subs: L.subs }; renderView(); },
  ment: el => { UC().ment = +el.value; renderView(); }, press: el => { UC().press = +el.value; },
  plan: el => { S.train.plan[+el.dataset.i] = el.value; }, int: el => { S.train.int = +el.value; },
  focus: el => { S.players[el.dataset.id].focus = el.value || null; renderView(); },
  price: el => { const c = UC(); c.price = +el.value; $('#pval').textContent = 'R$ ' + c.price; const nx = nextUserMatches(4).find(f => isUserClub(f.h)); if (nx && $('#pexp')) { const e = attendanceFor(c, S.clubs[nx.a], S.comps[nx.cid].type !== 'league'); $('#pexp').textContent = fmtInt(e); $('#pinc').textContent = money(e * c.price); } },
  packFile: async el => { const f = el.files && el.files[0]; if (!f) return; try { const pk = parsePack(await f.text()); const r = applyPack(pk); const kept = storePack(pk); if (S.user) renderGame(); else renderSetup(); toast(packSummary(r) + (kept ? '' : ' (pacote grande demais para guardar)')); } catch (e) { toast(e.message || 'Pacote inválido.'); } el.value = ''; },
  edCo: el => { UI.ed.co = el.value; UI.ed.id = Object.values(S.clubs).find(x => x.country === el.value).id; renderView(); },
  edClub: el => { UI.ed.id = +el.value; renderView(); },
  assist: el => { assistInit(); const k = el.dataset.k; S.assist[k] = el.checked; const n = el.checked ? runAssist(k) : 0; renderGame(); toast(el.checked ? `${ASSIST[k].n} ligado${n ? `: ${n} ação(ões) agora` : ''}.` : `${ASSIST[k].n} desligado.`); },
  assistOpt: el => { assistInit(); S.assist.opts[el.dataset.o] = el.checked; },
  autosim: el => { S.opts = S.opts || {}; S.opts.autoSim = el.checked; toast(el.checked ? 'Jogos serão simulados automaticamente.' : 'Você verá a tela de cada partida.'); },
  mreach: el => { UI.mkt.reach = el.value === '1'; renderView(); },
  mq: el => { UI.mkt.q = el.value; renderView(); }, mpos: el => { UI.mkt.pos = el.value; renderView(); }, mage: el => { UI.mkt.age = +el.value || 40; renderView(); }, mmin: el => { UI.mkt.min = +el.value || 0; renderView(); }, mmax: el => { UI.mkt.max = +el.value; renderView(); }, mcont: el => { UI.mkt.cont = el.value; renderView(); }, monly: el => { UI.mkt.only = el.value; renderView(); },
  comp: el => { UI.comp = el.value; UI.round = null; renderView(); }, round: el => { UI.round = +el.value; renderView(); },
  o_money: el => { UI.offer.money = Math.max(0, +el.value || 0); }, o_inst: el => { UI.offer.inst = +el.value; }, o_sell: el => { UI.offer.sellOn = +el.value; }, o_share: el => { UI.offer.share = +el.value; }, o_opt: el => { UI.offer.buyOpt = Math.max(0, +el.value || 0); },
  o_swap: el => { const o = UI.offer; const id = +el.value; if (el.checked) { if (!o.swaps.includes(id)) o.swaps.push(id); } else o.swaps = o.swaps.filter(x => x !== id); },
  k_wage: el => { UI.contract.wage = Math.max(1000, +el.value || 0); }, k_years: el => { UI.contract.years = +el.value; }, k_bonus: el => { UI.contract.bonus = Math.max(0, +el.value || 0); }, k_role: el => { UI.contract.role = el.value; },
  pretalk: el => { UI.pre.talk = el.value; }, pmode: el => { UI.pre.mode = el.value; }, pspeed: el => { UI.pre.speed = +el.value; },
  mspeed: el => { UI.match.speed = +el.value; }, mment: el => { const M = UI.match; M.m.ment[M.side] = +el.value; M.m.recalc(); UC().ment = +el.value; }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const fn = ACT[b.dataset.act]; if (fn) { e.preventDefault(); fn(b.dataset, b, e); } });
document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el); });
document.addEventListener('input', e => { const el = e.target.closest('[data-chg="price"]'); if (el) CHG.price(el); });
renderTitle();
