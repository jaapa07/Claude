// Página "Editar jogos" (#editar): monta um novo data/games.json no navegador.
// Nada é gravado daqui. Para publicar, o dono cola o arquivo no editor do GitHub com a
// própria conta; sem acesso ao repositório, o GitHub não deixa salvar. Nenhuma chave ou
// senha passa por esta página.
import { esc, safeUrl, icon, toast, store } from './util.js';
import { DB, GENRES, COLLECTIONS, playUrl, STATUS_COLORS, statusColorOf } from './data.js';
import { EN } from './i18n.js';

const DRAFT = 'hgs:editor';
const PLATS = ['Navegador', 'Celular', 'PC'];
// Sugestões de status com a cor de cada um; o dono pode criar outros.
const STATUS_SUG = [['Finalizado', 'verde'], ['Versão 1.0', 'verde'], ['Em andamento', 'amarelo'], ['Jogável, faltando coisas', 'amarelo'], ['Em testes', 'vermelho'], ['Protótipo', 'vermelho']];
const GUIDE = 'docs/COMO-EDITAR-JOGOS.md';
const okId = (s) => /^[a-z0-9-]{2,60}$/.test(s);
const okRepo = (s) => /^[A-Za-z0-9_.-]{1,100}$/.test(s);
const today = () => new Date().toISOString().slice(0, 10);
export const serialize = (list) => `[\n${list.map((g) => JSON.stringify(g)).join(',\n')}\n]\n`;

function repoInfo() {
  const r = String(DB.studio.siteRepo || '');
  const b = String(DB.studio.siteBranch || 'main');
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r) || !/^[A-Za-z0-9_./-]+$/.test(b)) return null;
  return {
    edit: safeUrl(`https://github.com/${r}/edit/${b}/data/games.json`),
    guide: safeUrl(`https://github.com/${r}/blob/${b}/${GUIDE}`),
  };
}

// Mostra o que mudou entre o arquivo publicado e o rascunho.
const LABEL = { title: 'nome', tagline: 'frase', description: 'descrição', genre: 'gênero', kind: 'tipo', status: 'status', statusColor: 'cor do status', missing: 'o que falta', top: 'Prontos para jogar', playHidden: 'esconder botão Jogar', repoHidden: 'esconder código no GitHub', consultOnly: 'só para consultar (sem botões)', platforms: 'plataformas', collections: 'coleções', play: 'link Jogar', version: 'versão', updated: 'atualizado em', tech: 'tecnologias' };
const show = (v) => (v === true ? 'sim' : v === false ? 'não' : v === null || v === undefined || v === '' ? '(vazio)' : Array.isArray(v) ? v.join(', ') || '(vazio)' : String(v));
function diff(base, cur) {
  const byId = Object.fromEntries(base.map((g) => [g.id, g]));
  const out = [];
  for (const g of cur) {
    const o = byId[g.id];
    if (!o) { out.push({ id: g.id, title: g.title, lines: ['jogo novo'] }); continue; }
    const lines = Object.keys(LABEL).filter((k) => JSON.stringify(o[k] ?? null) !== JSON.stringify(g[k] ?? null))
      .map((k) => `${LABEL[k]}: ${show(o[k])} → ${show(g[k])}`);
    if (lines.length) out.push({ id: g.id, title: g.title, lines });
  }
  const ids = new Set(cur.map((g) => g.id));
  base.filter((g) => !ids.has(g.id)).forEach((g) => out.push({ id: g.id, title: g.title, lines: ['removido'] }));
  return out;
}

function problems(list) {
  const errs = [];
  const seen = new Set();
  for (const g of list) {
    const name = g.title || g.id || 'jogo sem nome';
    if (!okId(g.id || '')) errs.push(`${name}: o código (id) precisa ter só letras minúsculas, números e hífen.`);
    if (seen.has(g.id)) errs.push(`${name}: o código "${g.id}" está repetido.`);
    seen.add(g.id);
    if (!String(g.title || '').trim()) errs.push(`${g.id}: falta o nome.`);
    if (!String(g.status || '').trim()) errs.push(`${name}: falta o status.`);
    if (!STATUS_COLORS[g.statusColor]) errs.push(`${name}: escolha a cor do status.`);
    if (g.play && !playUrl(g.play)) errs.push(`${name}: o link Jogar precisa começar com https:// e ser do GitHub Pages (jaapa07.github.io), ou ser uma pasta do site como prototipos/nome/.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g.updated || '')) errs.push(`${name}: a data precisa estar no formato ano-mês-dia.`);
    if (!g.repo || !okRepo(g.repo.owner || '') || !okRepo(g.repo.name || '')) errs.push(`${name}: falta o repositório (dono e nome).`);
  }
  return errs;
}

// Itens que um jogo de celular precisa (ver docs/COMO-EDITAR-JOGOS.md).
function mobileCheck(g) {
  const plat = (g.platforms || []).includes('Celular');
  const col = (g.collections || []).includes('celular');
  if (!plat && !col) return '';
  const shot = (DB.media[g.id]?.gallery || []).some((s) => /celular/i.test(s.cap || ''));
  const row = (ok, txt, fix) => `<li class="${ok ? 'ok' : 'no'}">${icon(ok ? 'check' : 'x')}<span><b>${txt}</b>${ok ? '' : `<small>${fix}</small>`}</span></li>`;
  return `<div class="ed-mobile" role="status"><h3>${icon('phone')}Jogo para celular: confira as 3 etapas</h3><ul>
    ${row(plat, '"Celular" em plataformas', 'Marque Celular em Plataformas, acima.')}
    ${row(col, 'Coleção "Jogue no celular"', 'Marque "Jogue no celular" em Coleções, acima.')}
    ${row(shot, 'Imagem da tela no celular na galeria', 'Tire um print do jogo rodando no celular, com os botões de toque, e coloque na galeria. Isso não dá para fazer por aqui: veja a seção "Jogo que roda no celular" do guia.')}
  </ul></div>`;
}

export function editor() {
  const gi = repoInfo();
  const html = `<div class="view"><div class="wrap">
  <header class="page-h"><h1>Editar jogos</h1>
    ${EN ? '<p lang="en"><b>This page is only in Portuguese.</b> It is the owner\'s tool for editing the game list. The English texts of each game are in <code>data/en.json</code>.</p>' : ''}
    <p>Mude status, textos, plataformas e links dos jogos. Esta página só monta o arquivo <code>data/games.json</code>: nada é salvo por aqui. Para publicar, você cola o arquivo no GitHub com a sua conta, e só quem tem acesso ao repositório consegue salvar. O rascunho fica guardado só neste navegador.</p>
    ${gi?.guide ? `<p><a href="${esc(gi.guide)}" target="_blank" rel="noopener">${icon('book')} Guia: como mudar os jogos</a></p>` : ''}
  </header>
  <ol class="ed-steps"><li><b>1</b>Escolha o jogo e mude</li><li><b>2</b>Revise as mudanças</li><li><b>3</b>Salve no GitHub</li></ol>
  <div id="ed-root"><p class="ed-load">Carregando o arquivo dos jogos…</p></div>
  </div></div>`;
  return { html, title: `Editar jogos · ${DB.studio.name || 'HAJIME GAME STUDIO'}`, desc: 'Editor dos jogos do catálogo.', mount };
}

async function mount(root) {
  const box = root.querySelector('#ed-root');
  let baseText;
  try {
    const r = await fetch('data/games.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    baseText = await r.text();
  } catch {
    box.innerHTML = '<div class="empty"><h3>Não foi possível carregar data/games.json</h3><p>Confira a conexão e recarregue a página.</p></div>';
    return;
  }
  let base;
  try { base = JSON.parse(baseText); if (!Array.isArray(base)) throw 0; } catch { box.innerHTML = '<div class="empty"><h3>O arquivo data/games.json publicado está com erro</h3><p>Corrija pelo GitHub.</p></div>'; return; }

  const d = store.get(DRAFT, null);
  let list = d && d.base === baseText && Array.isArray(d.list) ? d.list : structuredClone(base);
  let restored = list !== null && d && d.base === baseText && diff(base, list).length > 0;
  if (d && d.base !== baseText && Array.isArray(d.list)) toast('O arquivo publicado mudou desde o seu rascunho. Comecei do arquivo novo.');
  let cur = list[0]?.id || '';
  const save = () => store.set(DRAFT, { base: baseText, list });
  const gi = repoInfo();

  // nome do status → cor (os já usados nos jogos valem mais que as sugestões)
  const colorOf = (skip) => { const m = new Map(STATUS_SUG); list.forEach((g) => g !== skip && g.status && m.set(g.status, statusColorOf(g))); return m; };
  const genres = Object.keys(GENRES);

  function form(g) {
    if (!g) return '<p>Nenhum jogo.</p>';
    const isNew = !base.some((b) => b.id === g.id);
    const f = (k, label, v, extra = '') => `<label class="ed-f"><span>${label}</span><input class="input" data-k="${k}" value="${esc(v ?? '')}" ${extra}></label>`;
    return `<div class="ed-form">
      ${isNew ? `<div class="ed-row3">${f('id', 'Código (vira o endereço #código)', g.id, 'pattern="[a-z0-9-]{2,60}" required')}${f('repo.owner', 'Dono do repositório', g.repo?.owner)}${f('repo.name', 'Nome do repositório', g.repo?.name)}</div>` : ''}
      <div class="ed-row2">${f('title', 'Nome do jogo', g.title, 'required maxlength="120"')}
        <label class="ed-f"><span>Status</span><input class="input" data-k="status" list="ed-status" value="${esc(g.status || '')}" required maxlength="60"><small>Escolha da lista ou escreva um nome novo para criar um status.</small></label></div>
      <fieldset class="ed-fs ed-colors"><legend>Cor do status</legend>${Object.entries(STATUS_COLORS).map(([k, v]) => `<label class="ed-ck st-opt ${k}"><input type="radio" name="ed-color" data-color value="${k}" ${statusColorOf(g) === k ? 'checked' : ''}><i class="dot" aria-hidden="true"></i>${esc(v.label)}</label>`).join('')}</fieldset>
      <label class="ed-f"><span>O que falta <small>(opcional, aparece no card e na página do jogo)</small></span><textarea class="input ed-ta" data-k="missing" rows="2" maxlength="300" placeholder="Ex.: faltam as fases 3 e 4; ainda sem som">${esc(g.missing || '')}</textarea></label>
      <label class="ed-f"><span>Frase curta (card)</span><input class="input" data-k="tagline" value="${esc(g.tagline || '')}" maxlength="200"></label>
      <label class="ed-f"><span>Descrição (página do jogo)</span><textarea class="input ed-ta" data-k="description" rows="4" maxlength="4000">${esc(g.description || '')}</textarea></label>
      <div class="ed-row3">
        <label class="ed-f"><span>Gênero</span><select data-k="genre">${genres.map((x) => `<option ${x === g.genre ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        <label class="ed-f"><span>Tipo</span><select data-k="kind"><option value="jogo" ${g.kind !== 'prototipo' ? 'selected' : ''}>Jogo</option><option value="prototipo" ${g.kind === 'prototipo' ? 'selected' : ''}>Protótipo</option></select></label>
        ${f('updated', 'Atualizado em (ano-mês-dia)', g.updated, 'pattern="\\d{4}-\\d{2}-\\d{2}"')}
      </div>
      <fieldset class="ed-fs"><legend>Plataformas</legend>${PLATS.map((p) => `<label class="ed-ck"><input type="checkbox" data-arr="platforms" value="${p}" ${(g.platforms || []).includes(p) ? 'checked' : ''}>${icon(p === 'Celular' ? 'phone' : p === 'PC' ? 'monitor' : 'globe')}${p}</label>`).join('')}</fieldset>
      <fieldset class="ed-fs"><legend>Coleções</legend>${Object.entries(COLLECTIONS).map(([k, c]) => `<label class="ed-ck"><input type="checkbox" data-arr="collections" value="${k}" ${(g.collections || []).includes(k) ? 'checked' : ''}>${esc(c.title)}</label>`).join('')}</fieldset>
      <div id="ed-mob">${mobileCheck(g)}</div>
      <fieldset class="ed-fs"><legend>Links no site</legend>
        <label class="ed-ck"><input type="checkbox" data-top ${g.top ? 'checked' : ''}>${icon('gamepad')}Mostrar em "Prontos para jogar" (precisa do link Jogar)</label>
        <label class="ed-ck"><input type="checkbox" data-flag="playHidden" ${g.playHidden ? '' : 'checked'}>${icon('play')}Mostrar botão Jogar</label>
        <label class="ed-ck"><input type="checkbox" data-flag="repoHidden" ${g.repoHidden ? '' : 'checked'}>${icon('github')}Mostrar links do código no GitHub</label>
        <label class="ed-ck"><input type="checkbox" data-flag="consultOnly" ${g.consultOnly ? '' : 'checked'}>${icon('sliders')}Mostrar botões na página do jogo (desmarcado: só para consultar)</label>
        <small class="ed-small">Desmarcado, o link some do site mas continua guardado aqui. Marque de novo quando quiser mostrar.</small></fieldset>
      <div class="ed-row2">${f('play', 'Link Jogar (deixe vazio se não houver)', g.play || '', 'type="url" placeholder="https://jaapa07.github.io/..."')}${f('version', 'Versão (opcional)', g.version || '')}</div>
      ${f('tech', 'Tecnologias (separe por vírgula)', (g.tech || []).join(', '))}
      <p class="ed-hint">${icon('info')}Verde: finalizado ou versionado. Amarelo: em andamento. Vermelho: em testes ou parado. Só use verde quando o jogo estiver mesmo pronto.</p>
      <div class="ed-acts">${isNew ? '' : `<button class="btn sm" type="button" data-ed="undo">${icon('refresh')}Desfazer mudanças deste jogo</button>`}${isNew ? `<button class="btn sm" type="button" data-ed="remove">${icon('trash')}Remover este jogo novo</button>` : ''}</div>
    </div>`;
  }

  function review() {
    const ch = diff(base, list);
    const errs = problems(list);
    const blocked = errs.length > 0;
    return `<div class="panel ed-rev"><h2>${icon('check')}Mudanças (${ch.length})</h2>
      ${ch.length ? `<ul class="ed-ch">${ch.map((c) => `<li><a href="#editar" data-pick="${esc(c.id)}">${esc(c.title || c.id)}</a><ul>${c.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></li>`).join('')}</ul>` : '<p class="ed-none">Nenhuma mudança ainda.</p>'}
      ${errs.length ? `<div class="ed-err" role="alert"><b>Corrija antes de salvar:</b><ul>${errs.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
      ${ch.length && !blocked ? `<h3>Salvar no GitHub</h3><ol class="ed-how">
        <li><button class="btn primary sm" type="button" data-ed="copy">${icon('copy')}Copiar o arquivo</button></li>
        <li>${gi?.edit ? `<a class="btn sm" href="${esc(gi.edit)}" target="_blank" rel="noopener">${icon('github')}Abrir o editor do GitHub</a>` : 'Abra data/games.json no GitHub e clique no lápis.'} <small>Entre com a sua conta se o GitHub pedir.</small></li>
        <li>No editor, apague tudo (<kbd>Ctrl</kbd>+<kbd>A</kbd>) e cole (<kbd>Ctrl</kbd>+<kbd>V</kbd>).</li>
        <li>Clique em <b>Commit changes</b> e confirme. A Vercel publica em 1 a 2 minutos.</li>
      </ol>
      <p class="ed-alt"><button class="btn sm ghost" type="button" data-ed="download">${icon('file')}Baixar games.json</button><button class="btn sm ghost" type="button" data-ed="discard">${icon('trash')}Descartar todas as mudanças</button></p>` : ch.length ? `<p class="ed-alt"><button class="btn sm ghost" type="button" data-ed="discard">${icon('trash')}Descartar todas as mudanças</button></p>` : ''}
    </div>`;
  }

  function draw(focusSel) {
    const g = list.find((x) => x.id === cur);
    box.innerHTML = `${restored ? `<p class="ed-note">${icon('info')}Continuando o rascunho salvo neste navegador.</p>` : ''}
      <datalist id="ed-status">${[...colorOf()].map(([s, c]) => `<option value="${esc(s)}">${esc(STATUS_COLORS[c].label)}</option>`).join('')}</datalist>
      <div class="ed-grid">
        <div class="panel">
          <div class="ed-pick"><label class="ed-f"><span>Jogo</span><select id="ed-pick">${list.map((x) => `<option value="${esc(x.id)}" ${x.id === cur ? 'selected' : ''}>${esc(x.title || x.id)}${diff(base.filter((b) => b.id === x.id), [x]).length ? ' •' : ''}</option>`).join('')}</select></label>
            <button class="btn sm" type="button" data-ed="new">${icon('sparkles')}Novo jogo</button></div>
          ${form(g)}
        </div>
        <div id="ed-review">${review()}</div>
      </div>`;
    restored = false;
    if (focusSel) box.querySelector(focusSel)?.focus();
  }
  const refreshSide = () => {
    box.querySelector('#ed-review').innerHTML = review();
    const g = list.find((x) => x.id === cur);
    const mob = box.querySelector('#ed-mob'); if (mob && g) mob.innerHTML = mobileCheck(g);
  };

  box.addEventListener('input', (e) => {
    const el = e.target; const g = list.find((x) => x.id === cur); if (!g) return;
    if (el.dataset.k) {
      const k = el.dataset.k; let v = el.value;
      if (k === 'tech') g.tech = v.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12);
      else if (k === 'repo.owner' || k === 'repo.name') { g.repo = g.repo || {}; g.repo[k.slice(5)] = v.trim(); }
      else if (k === 'id') { const nv = v.trim().toLowerCase(); g.id = nv; cur = nv; }
      else if (k === 'play' || k === 'version') g[k] = v.trim() || null;
      else if (k === 'missing') { if (v.trim()) g.missing = v; else delete g.missing; }
      else if (k === 'status') {
        g.status = v;
        // status que já existe: usa a mesma cor
        const c = colorOf(g).get(v.trim());
        if (c && c !== g.statusColor) { g.statusColor = c; const r = box.querySelector(`input[data-color][value="${c}"]`); if (r) r.checked = true; }
      } else g[k] = v;
    } else if (el.dataset.color !== undefined) {
      g.statusColor = el.value;
    } else if (el.hasAttribute('data-top')) {
      if (el.checked) g.top = true; else delete g.top;
    } else if (el.dataset.flag) {
      if (el.checked) delete g[el.dataset.flag]; else g[el.dataset.flag] = true;
    } else if (el.dataset.arr) {
      const k = el.dataset.arr; const set = new Set(g[k] || []);
      el.checked ? set.add(el.value) : set.delete(el.value);
      // Marcar Celular em plataformas também põe o jogo na coleção de celular.
      if (k === 'platforms' && el.value === 'Celular' && el.checked && !set.has('celular')) {
        g.collections = [...new Set([...(g.collections || []), 'celular'])];
        const c = box.querySelector('input[data-arr="collections"][value="celular"]'); if (c) c.checked = true;
        toast('Também marquei a coleção "Jogue no celular"');
      }
      const order = k === 'platforms' ? PLATS : Object.keys(COLLECTIONS);
      g[k] = order.filter((x) => set.has(x)).concat([...set].filter((x) => !order.includes(x)));
    } else return;
    save(); refreshSide();
  });
  box.addEventListener('change', (e) => {
    if (e.target.id === 'ed-pick') { cur = e.target.value; draw('#ed-pick'); }
    else if (e.target.dataset.k === 'genre' || e.target.dataset.k === 'kind') { const g = list.find((x) => x.id === cur); g[e.target.dataset.k] = e.target.value; save(); refreshSide(); }
  });
  box.addEventListener('click', async (e) => {
    const pick = e.target.closest('[data-pick]');
    if (pick) { e.preventDefault(); cur = pick.dataset.pick; draw('#ed-pick'); return; }
    const b = e.target.closest('[data-ed]'); if (!b) return;
    const a = b.dataset.ed;
    if (a === 'new') {
      let n = 1; while (list.some((x) => x.id === `novo-jogo-${n}`)) n++;
      const g = { id: `novo-jogo-${n}`, title: '', genre: 'Ação', kind: 'jogo', tagline: '', description: '', tech: [], platforms: ['Navegador'], status: 'Em andamento', statusColor: 'amarelo', version: null, updated: today(), repo: { owner: 'jaapa07', name: '' }, play: null, links: [], collections: [], mood: '', theme: { a: '#8ecae6', b: '#14324a', accent: '#ffb703' }, origins: [] };
      list.push(g); cur = g.id; save(); draw('input[data-k="title"]');
      toast('Jogo novo criado. Ele aparece sem imagens até elas serem geradas.');
    } else if (a === 'remove') {
      list = list.filter((x) => x.id !== cur); cur = list[0]?.id || ''; save(); draw('#ed-pick');
    } else if (a === 'undo') {
      const o = base.find((x) => x.id === cur); if (o) { list = list.map((x) => (x.id === cur ? structuredClone(o) : x)); save(); draw('#ed-pick'); toast('Mudanças deste jogo desfeitas'); }
    } else if (a === 'discard') {
      if (!confirm('Descartar todas as mudanças do rascunho?')) return;
      list = structuredClone(base); cur = list[0]?.id || ''; store.set(DRAFT, null); draw('#ed-pick'); toast('Rascunho descartado');
    } else if (a === 'copy') {
      const txt = serialize(list);
      try { await navigator.clipboard.writeText(txt); toast('Arquivo copiado. Agora abra o editor do GitHub e cole.'); }
      catch { toast('Não consegui copiar. Use "Baixar games.json".'); }
    } else if (a === 'download') {
      const url = URL.createObjectURL(new Blob([serialize(list)], { type: 'application/json' }));
      const l = document.createElement('a'); l.href = url; l.download = 'games.json'; document.body.append(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  draw();
}
