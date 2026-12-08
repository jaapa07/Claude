// ===== Interface (HUD, janelas, lojas, diálogos, tela de título e criação) =====
const $ = (s) => document.querySelector(s);
function describeFx(fx) {
  const out = [];
  const N = { atk: 'ATQ', matk: 'ATQ mágico', def: 'DEF', mdef: 'DEF mágica', hit: 'Precisão', flee: 'Esquiva', crit: '% Crítico', maxHp: 'HP máx.', maxSp: 'SP máx.', maxHpPct: '% HP máx.', maxSpPct: '% SP máx.', aspdPct: '% Vel. ataque', atkPct: '% ATQ', matkPct: '% ATQ mágico', hpRegenPct: '% Regen. HP', spRegenPct: '% Regen. SP', castPct: '% Conjuração rápida', moveSpd: '% Movimento', range: ' Alcance' };
  for (const k in fx) {
    const v = fx[k];
    if (STAT_NAMES[k]) out.push(`+${v} ${STAT_NAMES[k]}`);
    else if (k === 'race') for (const r in v) out.push(`+${v[r]}% dano vs ${RACES[r]}`);
    else if (k === 'resist') for (const r in v) out.push(`${v[r]}% resist. ${ELEM[r].n}`);
    else if (k === 'elemDmg') continue;
    else if (N[k]) out.push(`+${v}${N[k].startsWith('%') || N[k].startsWith(' ') ? '' : ' '}${N[k]}`);
  }
  return out.join(', ');
}
const UI = {
  dirty: true, open: {}, logLines: [], tags: new Map(), refreshT: 0, hoverItem: null,
  init() {
    this.root = $('#ui');
    document.addEventListener('mousemove', (e) => { const t = $('#tip'); if (t.style.display === 'block') { const x = Math.min(e.clientX + 16, window.innerWidth - t.offsetWidth - 8), y = Math.min(e.clientY + 16, window.innerHeight - t.offsetHeight - 8); t.style.left = x + 'px'; t.style.top = y + 'px'; } });
    // botões do menu
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { Audio.init(); this.toggle(b.dataset.open); }));
    // hotbar
    const hb = $('#hotbar');
    for (let i = 0; i < 9; i++) {
      const s = el('div', 'slot'); s.dataset.i = i; s.innerHTML = `<span class="key">${i + 1}</span><span class="qty"></span><div class="cd"></div>`;
      s.addEventListener('click', () => G.useHotbar(i));
      s.addEventListener('contextmenu', (e) => { e.preventDefault(); G.p.hotbar[i] = null; this.dirty = true; });
      s.addEventListener('dragover', (e) => e.preventDefault());
      s.addEventListener('drop', (e) => { e.preventDefault(); try { const d = JSON.parse(e.dataTransfer.getData('text/plain')); G.p.hotbar[i] = d; this.dirty = true; Audio.fx('click'); } catch (er) { } });
      s.addEventListener('mouseenter', () => { const sl = G.p && G.p.hotbar[i]; if (sl) this.showTip(sl.kind === 'skill' ? this.skillTip(sl.id) : this.itemTip({ id: sl.id })); });
      s.addEventListener('mouseleave', () => this.hideTip());
      hb.appendChild(s);
    }
    this.initTitle();
  },
  // ---------- título e criação ----------
  initTitle() {
    Audio.play('titulo');
    const deco = $('#title-deco');
    ['gotinha', 'coelhopa', 'cogumelo', 'brotinho', 'raposaBrasa', 'medusinha', 'coruja', 'reiGotao'].forEach((id, i) => {
      const c = makeMonsterCanvas(MONSTERS[id].sprite, MONSTERS[id].boss); c.className = 'tmob'; c.style.left = (6 + i * 12) + '%'; c.style.animationDelay = (i * 0.35) + 's'; c.style.width = (MONSTERS[id].boss ? 130 : 80) + 'px'; deco.appendChild(c);
    });
    const save = G.loadSave();
    if (save) { $('#btn-continue').style.display = ''; $('#save-info').textContent = `${save.name} — ${CLASSES[save.cls].n} Nv. ${save.baseLv} / Classe ${save.jobLv} — ${MAPS[save.map].n}`; }
    $('#btn-continue').onclick = () => { Audio.init(); Audio.fx('click'); const s = G.loadSave(); if (s) this.begin(s); };
    $('#btn-new').onclick = () => { Audio.init(); Audio.fx('click'); if (save && !confirm('Começar um novo jogo vai apagar o progresso salvo. Continuar?')) return; this.openCreate(); };
    document.body.addEventListener('pointerdown', () => { Audio.init(); if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume(); }, { once: true });
  },
  openCreate() {
    $('#title-menu').style.display = 'none'; $('#create').style.display = 'flex';
    const look = { hair: HAIR_COLORS[1], hairStyle: 0, skin: SKIN_TONES[0], eye: '#3a5a9a' };
    const EYES = ['#3a5a9a', '#4a8a4a', '#8a4a2a', '#8a3aa8', '#c83a3a'];
    const prev = $('#create-prev'), ctx = prev.getContext('2d');
    let f = 0;
    const draw = () => { ctx.clearRect(0, 0, prev.width, prev.height); ctx.save(); ctx.scale(prev.width / 100, prev.height / 140); drawHero(ctx, { outfit: 'aprendiz', ...look, weapon: 'adaga' }, this._view || 'front', [0, 1, 0, 2][f % 4]); ctx.restore(); };
    clearInterval(this._ci); this._ci = setInterval(() => { f++; draw(); }, 220);
    const row = (id, items, fn, render, sel = 0) => { const r = $(id); r.innerHTML = ''; items.forEach((v, i) => { const b = el('button', 'opt'); render(b, v, i); b.onclick = () => { fn(v, i); r.querySelectorAll('.opt').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); Audio.fx('click'); draw(); }; if (i === sel) b.classList.add('sel'); r.appendChild(b); }); };
    row('#opt-style', HAIR_STYLES, (v, i) => (look.hairStyle = i), (b, v) => (b.textContent = v));
    row('#opt-hair', HAIR_COLORS, (v) => (look.hair = v), (b, v) => { b.classList.add('sw'); b.style.background = v; }, 1);
    row('#opt-skin', SKIN_TONES, (v) => (look.skin = v), (b, v) => { b.classList.add('sw'); b.style.background = v; });
    row('#opt-eye', EYES, (v) => (look.eye = v), (b, v) => { b.classList.add('sw'); b.style.background = v; });
    $('#turn').onclick = () => { this._view = this._view === 'back' ? 'front' : 'back'; draw(); };
    $('#rand-name').onclick = () => { const a = ['Lu', 'Ka', 'Mi', 'Ra', 'Te', 'Jo', 'Ni', 'Sa', 'Bel', 'Dan', 'Iri', 'Yu']; const b = ['na', 'ro', 'ka', 'el', 'ris', 'mi', 'tô', 'lia', 'zen', 'dor', 'ane', 'kai']; $('#cname').value = pick(a) + pick(b) + (Math.random() < 0.3 ? pick(b) : ''); };
    $('#btn-create').onclick = () => {
      const name = ($('#cname').value || '').trim().slice(0, 16);
      if (name.length < 2) { $('#cname').focus(); $('#cname').classList.add('err'); return; }
      clearInterval(this._ci);
      const p = newPlayer(name, look); starterKit(p); p.hp = 999; p.sp = 999;
      this.begin(p, true);
    };
    $('#btn-back').onclick = () => { clearInterval(this._ci); $('#create').style.display = 'none'; $('#title-menu').style.display = ''; };
    draw();
  },
  begin(p, isNew) {
    $('#title').style.display = 'none'; $('#hud').style.display = '';
    G.start(p);
    if (isNew) { G.recalc(); p.hp = G.D.maxHp; p.sp = G.D.maxSp; this.showHelp(); }
  },
  onStart() { this.dirty = true; this.log(`Bem-vindo(a) a Ecos de Aurora, ${G.p.name}!`, 'lvl'); },
  onMap(map) { $('#mapname').textContent = map.def.n; this.closeNpcWins(); this.dirty = true; },
  showHelp() {
    this.dialog('Como jogar', `
      <div class="help">
      <p><b>Clique no chão</b> para andar (segure o botão para andar seguindo o mouse). <b>Clique em um monstro</b> para atacar sem parar.</p>
      <p><b>Botão direito + arrastar</b> gira a câmera; <b>roda do mouse</b> dá zoom. <b>Q/E</b> também giram.</p>
      <p><b>1–9</b>: atalhos (arraste habilidades e itens para a barra). <b>Espaço</b>: atacar o monstro mais próximo. <b>X</b>: sentar e regenerar mais rápido.</p>
      <p><b>C</b> status e equipamentos · <b>I</b> inventário · <b>K</b> habilidades · <b>M</b> mapa-múndi · <b>J</b> caçadas · <b>O</b> opções.</p>
      <p>Comece no <b>Prado das Flores</b> (portal a leste). No nível de classe 10, fale com o <b>Mestre Orion</b> para virar Guardião, Arcanista, Patrulheiro ou Clérigo.</p>
      <p>Monstros deixam <b>Essências</b> raras: encaixe-as nos equipamentos com espaço [1]. O jogo salva sozinho no navegador.</p>
      </div>`, [{ t: 'Vamos lá!' }]);
  },
  // ---------- utilitários ----------
  log(msg, cls = '') {
    const c = $('#chat'); const l = el('div', 'ln ' + cls); l.textContent = msg; c.appendChild(l);
    while (c.children.length > 80) c.removeChild(c.firstChild);
    c.scrollTop = c.scrollHeight;
  },
  float(pos, text, cls) {
    const e = el('div', 'float ' + cls); e.textContent = text; $('#floats').appendChild(e);
    const p = pos.clone ? pos.clone() : new THREE.Vector3(pos.x, pos.y, pos.z);
    const ox = rand(-14, 14);
    const born = performance.now(), life = cls === 'crit' ? 1100 : 900;
    const tick = () => {
      const t = (performance.now() - born) / life;
      if (t >= 1 || !G.camera) { e.remove(); return; }
      const s = G.screenOf(p);
      e.style.transform = `translate(${s.x + ox - e.offsetWidth / 2}px, ${s.y - t * 50 - (cls === 'crit' ? Math.sin(t * Math.PI) * 14 : 0)}px) scale(${cls === 'crit' ? 1 + Math.max(0, 0.6 - t * 3) : 1})`;
      e.style.opacity = t > 0.65 ? (1 - t) / 0.35 : 1;
      requestAnimationFrame(tick);
    };
    tick();
  },
  banner(title, sub) {
    const b = $('#banner'); b.innerHTML = `<div class="bt">${title}</div><div class="bs">${sub || ''}</div>`;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  },
  fade(on) { $('#fade').classList.toggle('on', on); },
  saved() { const s = $('#savedot'); s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); },
  setCursor(kind) { document.getElementById('game').style.cursor = kind === 'mob' ? 'crosshair' : kind === 'npc' || kind === 'drop' ? 'pointer' : kind === 'target' ? 'cell' : 'default'; },
  castBar(name, k) {
    const c = $('#castbar');
    if (!name) { c.style.display = 'none'; return; }
    c.style.display = 'block'; c.querySelector('.fill').style.width = Math.round(clamp(k, 0, 1) * 100) + '%'; c.querySelector('.lbl').textContent = name;
  },
  showTip(html) { const t = $('#tip'); t.innerHTML = html; t.style.display = 'block'; },
  hideTip() { $('#tip').style.display = 'none'; this.hoverItem = null; },
  itemTip(e) {
    const it = ITEMS[e.id]; const lines = [];
    const typeN = { use: 'Consumível', etc: 'Material', weapon: 'Arma', armor: 'Armadura', head: 'Chapéu', acc: 'Acessório', essence: 'Essência' }[it.type];
    lines.push(`<div class="tn">${e.uid ? itemName(e) : it.n}</div><div class="tt">${typeN}${it.wtype ? ' · ' + WEAPON_NAMES[it.wtype] : ''}</div>`);
    if (it.atk) lines.push(`ATQ ${it.atk}${e.ref ? ` <span class="g">(+${e.ref * REFINE_ATK[it.tier]})</span>` : ''}`);
    if (it.matk) lines.push(`ATQ mágico ${it.matk}`);
    if (it.def != null && it.type !== 'weapon' && it.type !== 'acc') lines.push(`DEF ${it.def}${e.ref ? ` <span class="g">(+${Math.floor(e.ref * (it.type === 'armor' ? 1.5 : 1))})</span>` : ''}`);
    if (it.mdef) lines.push(`DEF mágica ${it.mdef}`);
    if (it.elem) lines.push(`Elemento: <span style="color:${ELEM[it.elem].c}">${ELEM[it.elem].n}</span>`);
    if (it.bonus) lines.push(`<span class="g">${describeFx(it.bonus)}</span>`);
    if (it.resist) lines.push(`<span class="g">${describeFx({ resist: it.resist })}</span>`);
    if (it.type === 'essence') lines.push(`<span class="g">${it.d}</span><br>Encaixa em: <b>${{ weapon: 'Arma', armor: 'Armadura', head: 'Chapéu', acc: 'Acessório' }[it.slot]}</b>`);
    else if (it.d) lines.push(it.d);
    if (it.slots) { const es = (e.ess || []).map((x) => `<span class="g">◆ ${ITEMS[x].n}</span>`); for (let i = es.length; i < it.slots; i++) es.push('<span class="m">◇ espaço vazio</span>'); lines.push(es.join('<br>')); }
    if (it.lv && it.lv > 1) lines.push(`<span class="${G.p && G.p.baseLv < it.lv ? 'r' : 'm'}">Requer nível ${it.lv}</span>`);
    if (it.type === 'weapon' && G.p) { const ok = CLASSES[G.p.cls].weapons.includes(it.wtype); if (!ok) lines.push(`<span class="r">Sua classe não pode usar.</span>`); }
    if (G.p && (e.uid || isStack(e.id))) lines.push(`<span class="m">Venda: ${fmt(G.sellPrice(e))} z</span>`);
    return lines.join('<br>');
  },
  skillTip(id) {
    const sk = SKILLS[id], lv = G.skillLv(id) || 1;
    const t = { melee: 'Ataque', aoeSelf: 'Área ao redor', bolt: 'Magia em alvo', aoeTarget: 'Magia em área', ranged: 'Ataque à distância', line: 'Ataque em linha', heal: 'Cura', buff: 'Bônus temporário', passive: 'Passiva', dash: 'Investida' }[sk.type];
    let s = `<div class="tn">${sk.n} <span class="m">Nv. ${G.skillLv(id)}/${sk.max}</span></div><div class="tt">${t}${sk.elem ? ' · <span style="color:' + ELEM[sk.elem].c + '">' + ELEM[sk.elem].n + '</span>' : ''}</div>${sk.desc(lv)}`;
    if (sk.type !== 'passive') s += `<br><span class="m">SP ${sk.sp(lv)}${sk.cast(lv) ? ' · Conjuração ' + (sk.cast(lv) * (G.D ? G.D.castMul : 1)).toFixed(1) + 's' : ''}</span>`;
    if (G.skillLv(id) < sk.max) s += `<br><span class="m">Próximo nível: ${sk.desc(G.skillLv(id) + 1)}</span>`;
    return s;
  },
  // ---------- janelas ----------
  win(id, title, w = 360) {
    let wv = document.getElementById('w-' + id);
    if (!wv) {
      wv = el('div', 'win'); wv.id = 'w-' + id; wv.style.width = w + 'px';
      wv.innerHTML = `<div class="wh"><span>${title}</span><button class="x">×</button></div><div class="wb"></div>`;
      wv.querySelector('.x').onclick = () => this.close(id);
      this.makeDrag(wv, wv.querySelector('.wh'));
      const n = Object.keys(this.open).length;
      wv.style.left = (120 + n * 30) + 'px'; wv.style.top = (90 + n * 26) + 'px';
      $('#windows').appendChild(wv);
      wv.addEventListener('mousedown', () => this.front(wv));
    }
    wv.querySelector('.wh span').textContent = title;
    this.front(wv);
    return wv;
  },
  front(wv) { this.z = (this.z || 10) + 1; wv.style.zIndex = this.z; },
  makeDrag(wv, h) {
    h.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      const sx = e.clientX - wv.offsetLeft, sy = e.clientY - wv.offsetTop;
      const mv = (ev) => { wv.style.left = clamp(ev.clientX - sx, 0, window.innerWidth - 60) + 'px'; wv.style.top = clamp(ev.clientY - sy, 0, window.innerHeight - 30) + 'px'; };
      const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
      window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
    });
  },
  toggle(id) { if (this.open[id]) this.close(id); else { this.open[id] = true; this.render(id); Audio.fx('click'); } },
  close(id) { delete this.open[id]; const w = document.getElementById('w-' + id); if (w) w.remove(); this.hideTip(); },
  closeAll() { for (const id of Object.keys(this.open)) this.close(id); this.closeDialog(); },
  closeNpcWins() { ['shop', 'refine', 'portals', 'board', 'classes', 'socket'].forEach((id) => this.close(id)); this.closeDialog(); },
  render(id) {
    if (!this.open[id] || !G.p) return;
    const f = this['r_' + id]; if (f) f.call(this);
  },
  // status
  r_status() {
    const p = G.p, D = G.D, w = this.win('status', 'Personagem', 430), b = w.querySelector('.wb');
    const st = STATS.map((s) => `<div class="strow" title="${STAT_DESC[s]}"><b>${STAT_NAMES[s]}</b><span>${p.st[s]}${D[s] - p.st[s] ? `<i class="g"> +${D[s] - p.st[s]}</i>` : ''}</span><button class="plus" data-s="${s}" ${p.statPts >= statCost(p.st[s]) && p.st[s] < 99 ? '' : 'disabled'}>+</button><small>${statCost(p.st[s])}</small></div>`).join('');
    const eq = ['weapon', 'head', 'armor', 'acc'].map((s) => { const e = p.equip[s]; const n = { weapon: 'Arma', head: 'Cabeça', armor: 'Armadura', acc: 'Acessório' }[s]; return `<div class="eqs" data-slot="${s}">${e ? `<img src="${itemIcon(e.id)}">` : '<div class="emp"></div>'}<div><small>${n}</small><br>${e ? itemName(e) : '<span class="m">—</span>'}</div></div>`; }).join('');
    b.innerHTML = `<div class="stwrap"><div class="stleft"><canvas id="st-prev" width="100" height="140"></canvas><div class="cname">${p.name}</div><div class="m">${CLASSES[p.cls].n}</div></div>
      <div class="stmid">${st}<div class="pts">Pontos: <b>${p.statPts}</b></div></div>
      <div class="stright">
        <div>ATQ <b>${D.atk}</b></div><div>ATQ mág. <b>${D.matk}</b></div><div>DEF <b>${D.def}</b> + ${D.vitDef}</div><div>DEF mág. <b>${D.mdef}</b></div>
        <div>Precisão <b>${D.hit}</b></div><div>Esquiva <b>${D.flee}</b></div><div>Crítico <b>${D.crit}%</b></div><div>Vel. ataque <b>${D.aspd.toFixed(2)}/s</b></div>
        <div>Alcance <b>${D.range.toFixed(1)}</b></div><div>Arma <b>${WEAPON_NAMES[D.wtype]}</b></div>
      </div></div><div class="eqgrid">${eq}</div>
      <div class="m small">Clique em um equipamento para removê-lo. Passe o mouse nos atributos para ver o que fazem.</div>`;
    const c = b.querySelector('#st-prev').getContext('2d'); drawHero(c, G.heroLook(), 'front', 0);
    b.querySelectorAll('.plus').forEach((x) => (x.onclick = () => G.addStat(x.dataset.s)));
    b.querySelectorAll('.eqs').forEach((x) => {
      const e = p.equip[x.dataset.slot];
      x.onclick = () => { if (e) G.unequip(x.dataset.slot); };
      x.onmouseenter = () => { if (e) this.showTip(this.itemTip(e)); }; x.onmouseleave = () => this.hideTip();
    });
  },
  // inventário
  r_inv() {
    const p = G.p, w = this.win('inv', 'Inventário', 380), b = w.querySelector('.wb');
    this.invTab = this.invTab || 'use';
    const tabs = [['use', 'Itens'], ['equip', 'Equipamentos'], ['etc', 'Materiais']];
    const filt = (e) => { const t = ITEMS[e.id].type; return this.invTab === 'use' ? t === 'use' : this.invTab === 'equip' ? ['weapon', 'armor', 'head', 'acc'].includes(t) : t === 'etc' || t === 'essence'; };
    const list = p.inv.filter(filt);
    b.innerHTML = `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${k === this.invTab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
      <div class="grid">${list.map((e, i) => `<div class="cell" data-i="${p.inv.indexOf(e)}" draggable="${ITEMS[e.id].type === 'use'}"><img src="${itemIcon(e.id)}">${e.qty > 1 ? `<span class="q">${e.qty}</span>` : ''}${e.ref ? `<span class="rf">+${e.ref}</span>` : ''}</div>`).join('')}${'<div class="cell empty"></div>'.repeat(Math.max(0, 30 - list.length))}</div>
      <div class="invfoot"><span>💰 <b>${fmt(p.zeny)}</b> z</span><span class="m">Clique duplo: usar/equipar</span></div>`;
    b.querySelectorAll('.tab').forEach((t) => (t.onclick = () => { this.invTab = t.dataset.t; this.render('inv'); }));
    b.querySelectorAll('.cell[data-i]').forEach((c) => {
      const e = p.inv[+c.dataset.i];
      c.ondblclick = () => { this.hideTip(); G.useItem(e); };
      c.onmouseenter = () => { this.hoverItem = { kind: 'item', id: e.id, ok: ITEMS[e.id].type === 'use' }; this.showTip(this.itemTip(e)); };
      c.onmouseleave = () => this.hideTip();
      c.ondragstart = (ev) => ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'item', id: e.id }));
    });
  },
  hoverAssign(i) {
    if (!this.hoverItem || !this.hoverItem.ok) return false;
    G.p.hotbar[i] = { kind: this.hoverItem.kind, id: this.hoverItem.id }; this.dirty = true; Audio.fx('click');
    this.log(`Atalho ${i + 1} definido.`, 'sys');
    return true;
  },
  // habilidades
  r_skills() {
    const p = G.p, w = this.win('skills', 'Habilidades', 420), b = w.querySelector('.wb');
    const ids = [...CLASSES.aprendiz.skills, ...(p.cls !== 'aprendiz' ? CLASSES[p.cls].skills : [])];
    b.innerHTML = `<div class="pts">Pontos de habilidade: <b>${p.skillPts}</b></div>` + ids.map((id) => {
      const sk = SKILLS[id], lv = p.skills[id] || 0, can = p.skillPts > 0 && lv < sk.max && (!sk.req || p.jobLv >= sk.req);
      return `<div class="skrow"><img src="${skillIcon(id)}" draggable="${lv > 0 && sk.type !== 'passive'}" data-id="${id}" class="${lv ? '' : 'dim'}"><div class="skn"><b>${sk.n}</b> <span class="m">${lv}/${sk.max}${sk.type === 'passive' ? ' · passiva' : ''}</span><div class="small">${sk.desc(Math.max(1, lv))}</div></div><button class="plus" data-id="${id}" ${can ? '' : 'disabled'}>+</button></div>`;
    }).join('') + `<div class="m small">Arraste o ícone para a barra de atalhos (ou passe o mouse e aperte 1–9).</div>`;
    b.querySelectorAll('.plus').forEach((x) => (x.onclick = () => G.learnSkill(x.dataset.id)));
    b.querySelectorAll('img[data-id]').forEach((im) => {
      const id = im.dataset.id;
      im.ondragstart = (ev) => ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'skill', id }));
      im.onmouseenter = () => { this.hoverItem = { kind: 'skill', id, ok: (G.p.skills[id] || 0) > 0 && SKILLS[id].type !== 'passive' }; this.showTip(this.skillTip(id)); };
      im.onmouseleave = () => this.hideTip();
      im.onclick = () => G.trySkill(id);
    });
  },
  // mapa-múndi
  r_worldmap() {
    const p = G.p, w = this.win('worldmap', 'Mapa-múndi', 520), b = w.querySelector('.wb');
    b.innerHTML = `<div class="wmap">${MAP_ORDER.map((id, i) => { const m = MAPS[id]; const v = p.visited.includes(id); const boss = m.boss ? MONSTERS[m.boss] : null; return `<div class="wm ${id === p.map ? 'here' : ''} ${v ? '' : 'unk'}"><div class="wmn">${i ? i + '. ' : '🏠 '}${m.n}</div><div class="small">${m.town ? 'Cidade' : 'Nível ' + m.lv}</div>${v ? `<div class="small m">${m.spawns.map(([s]) => MONSTERS[s].n).join(', ')}</div>${boss ? `<div class="small r">Chefe: ${boss.n} (Nv. ${boss.lv})</div>` : ''}` : '<div class="small m">Ainda não explorado</div>'}</div>`; }).join('<div class="arrow">➜</div>')}</div>
    <div class="small m">Portais nas bordas de cada mapa levam ao próximo. A Guia dos Portais na vila teleporta para mapas já visitados.</div>`;
  },
  // missões
  r_quests() {
    const p = G.p, w = this.win('quests', 'Caçadas ativas', 360), b = w.querySelector('.wb');
    b.innerHTML = p.quests.length ? p.quests.map((q, i) => `<div class="qrow"><b>${MONSTERS[q.mob].n}</b> <span>${q.count}/${q.need}</span><div class="small m">Recompensa: ${fmt(q.exp)} EXP · ${fmt(q.zeny)} z</div><button class="mini" data-i="${i}">Desistir</button></div>`).join('') : '<div class="m">Nenhuma caçada ativa. Visite o Quadro de Caçadas na Vila Aurora.</div>';
    b.querySelectorAll('button[data-i]').forEach((x) => (x.onclick = () => { p.quests.splice(+x.dataset.i, 1); this.dirty = true; }));
  },
  r_options() {
    const p = G.p, w = this.win('options', 'Opções', 340), b = w.querySelector('.wb');
    const ck = (k, n) => `<label class="ck"><input type="checkbox" data-k="${k}" ${p.opts[k] ? 'checked' : ''}> ${n}</label>`;
    b.innerHTML = ck('music', 'Música') + ck('sfx', 'Efeitos sonoros') + ck('autoLoot', 'Coletar itens automaticamente') + ck('showNames', 'Mostrar nomes dos monstros') +
      `<div class="btnrow"><button id="o-save">Salvar agora</button><button id="o-help">Controles</button></div><div class="btnrow"><button id="o-title">Voltar ao título</button><button id="o-del" class="danger">Apagar save</button></div>
      <div class="small m">Tempo de jogo: ${Math.floor(p.playTime / 3600)}h ${Math.floor(p.playTime / 60) % 60}min · Monstros derrotados: ${fmt(Object.values(p.kills).reduce((a, b) => a + b, 0))}</div>`;
    b.querySelectorAll('input[data-k]').forEach((i) => (i.onchange = () => { p.opts[i.dataset.k] = i.checked; Audio.setMusic(p.opts.music); Audio.setSfx(p.opts.sfx); }));
    $('#o-save').onclick = () => { G.save(); this.log('Jogo salvo.', 'sys'); };
    $('#o-help').onclick = () => this.showHelp();
    $('#o-title').onclick = () => { G.save(); location.reload(); };
    $('#o-del').onclick = () => { if (confirm('Apagar todo o progresso salvo?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } };
  },
  // ---------- NPCs ----------
  openNpc(n) {
    Audio.fx('click');
    const p = G.p;
    if (n.id === 'loja') return this.openShop();
    if (n.id === 'ferreiro') return this.openRefine();
    if (n.id === 'portais') return this.openPortals();
    if (n.id === 'quadro') return this.openBoard();
    if (n.id === 'cura') {
      p.hp = G.D.maxHp; p.sp = G.D.maxSp; G.fx.pillar(G.hero.pos, '#9bffb0', 4, 1, 0.8); Audio.fx('heal');
      G.buffs = G.buffs.filter((b) => b.id !== 'bencaoVila'); G.buffs.push({ id: 'bencaoVila', n: 'Bênção da Vila', until: G.now + 240, fx: { for: 2, agi: 2, des: 2, int: 2 } }); G.recalc();
      return this.dialog('Curandeira Mel', 'Pronto! Seus ferimentos estão curados e lancei uma <b>Bênção da Vila</b> sobre você (+2 FOR/AGI/INT/DES por 4 minutos). Volte sempre que precisar!', [{ t: 'Obrigado!' }]);
    }
    if (n.id === 'mestre') {
      if (p.cls !== 'aprendiz') return this.dialog('Mestre Orion', `Olá, ${CLASSES[p.cls].n} ${p.name}! Continue treinando. Dizem que o <b>Senhor das Sombras</b> nas Ruínas Sombrias é o desafio final deste mundo...`, [{ t: 'Até mais' }]);
      if (p.jobLv < 10) return this.dialog('Mestre Orion', `Bem-vindo(a), aprendiz! Quando chegar ao <b>nível de classe 10</b> (você está no ${p.jobLv}), volte aqui e escolha seu caminho. Dica: o Prado das Flores, a leste, é ótimo para treinar.`, [{ t: 'Entendi' }]);
      return this.openClasses();
    }
  },
  dialog(title, html, buttons) {
    const d = $('#dialog'); d.style.display = 'block';
    d.innerHTML = `<div class="dh">${title}</div><div class="db">${html}</div><div class="btnrow">${buttons.map((b, i) => `<button data-i="${i}">${b.t}</button>`).join('')}</div>`;
    d.querySelectorAll('button').forEach((x) => (x.onclick = () => { const b = buttons[+x.dataset.i]; this.closeDialog(); b.f && b.f(); }));
  },
  closeDialog() { $('#dialog').style.display = 'none'; },
  openClasses() {
    this.open.classes = true; const w = this.win('classes', 'Escolha sua classe', 640), b = w.querySelector('.wb');
    const ids = ['guardiao', 'arcanista', 'patrulheiro', 'clerigo'];
    b.innerHTML = `<div class="classes">${ids.map((id) => { const c = CLASSES[id]; return `<div class="ccard"><canvas width="100" height="140" data-c="${id}"></canvas><b>${c.n}</b><div class="small">${c.desc}</div><div class="small m">Armas: ${c.weapons.filter((x) => x !== 'punho').map((x) => WEAPON_NAMES[x]).join(', ')}</div><button data-id="${id}">Escolher</button></div>`; }).join('')}</div>`;
    b.querySelectorAll('canvas').forEach((cv) => { const id = cv.dataset.c; const wpn = { guardiao: 'espada', arcanista: 'cajado', patrulheiro: 'arco', clerigo: 'maca' }[id]; drawHero(cv.getContext('2d'), { outfit: id, hair: G.p.look.hair, hairStyle: G.p.look.hairStyle, skin: G.p.look.skin, eye: G.p.look.eye, weapon: wpn }, 'front', 0); });
    b.querySelectorAll('button[data-id]').forEach((x) => (x.onclick = () => { const id = x.dataset.id; if (confirm(`Tornar-se ${CLASSES[id].n}? Essa escolha é permanente.`)) { G.changeClass(id); this.close('classes'); } }));
  },
  openShop() {
    this.open.shop = true; const p = G.p, w = this.win('shop', 'Loja da Lina', 680), b = w.querySelector('.wb');
    const buy = SHOP_ITEMS.filter((id) => !ITEMS[id].lv || ITEMS[id].lv <= p.baseLv + 10);
    const sell = p.inv.filter(() => true);
    b.innerHTML = `<div class="shop"><div class="col"><h4>Comprar</h4><div class="list">${buy.map((id) => `<div class="row" data-id="${id}"><img src="${itemIcon(id)}"><span>${ITEMS[id].n}</span><b>${fmt(ITEMS[id].price)} z</b>${isStack(id) ? `<input type="number" min="1" max="99" value="1">` : ''}<button class="mini" ${p.zeny >= ITEMS[id].price ? '' : 'disabled'}>Comprar</button></div>`).join('')}</div></div>
      <div class="col"><h4>Vender</h4><div class="list">${sell.map((e) => `<div class="row" data-i="${p.inv.indexOf(e)}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}${e.qty > 1 ? ' ×' + e.qty : ''}</span><b>${fmt(G.sellPrice(e))} z</b><button class="mini">Vender</button></div>`).join('') || '<div class="m">Nada para vender.</div>'}</div>
      <button id="sell-loot" class="wide">Vender todos os materiais</button></div></div><div class="invfoot"><span>💰 <b>${fmt(p.zeny)}</b> z</span></div>`;
    b.querySelectorAll('.row[data-id]').forEach((r) => {
      const id = r.dataset.id;
      r.onmouseenter = () => this.showTip(this.itemTip({ id })); r.onmouseleave = () => this.hideTip();
      r.querySelector('button').onclick = () => {
        const q = r.querySelector('input') ? clamp(+r.querySelector('input').value || 1, 1, 99) : 1;
        const cost = ITEMS[id].price * q; if (p.zeny < cost) { this.log('Zeny insuficiente.', 'warn'); return; }
        p.zeny -= cost; addItem(p, id, q); Audio.fx('coin'); this.log(`Comprou ${q}× ${ITEMS[id].n}.`, 'loot'); this.openShop();
      };
    });
    b.querySelectorAll('.row[data-i]').forEach((r) => {
      const e = p.inv[+r.dataset.i];
      r.onmouseenter = () => this.showTip(this.itemTip(e)); r.onmouseleave = () => this.hideTip();
      r.querySelector('button').onclick = () => {
        if ((!isStack(e.id) && (e.ref > 2 || (e.ess || []).length)) || ITEMS[e.id].type === 'essence') { if (!confirm(`Vender ${itemName(e)}?`)) return; }
        p.zeny += G.sellPrice(e); removeInv(p, e, 1); Audio.fx('coin'); this.hideTip(); this.openShop();
      };
    });
    $('#sell-loot').onclick = () => { let t = 0; for (const e of p.inv.slice()) if (ITEMS[e.id].type === 'etc' && e.id.startsWith('loot_')) { t += G.sellPrice(e) * e.qty; removeInv(p, e); } p.zeny += t; if (t) { Audio.fx('coin'); this.log(`Vendeu materiais por ${fmt(t)} z.`, 'loot'); } this.openShop(); };
  },
  openRefine() {
    this.open.refine = true; const p = G.p, w = this.win('refine', 'Forja do Bruno — Refino', 460), b = w.querySelector('.wb');
    const items = [];
    for (const s of ['weapon', 'armor', 'head']) if (p.equip[s]) items.push(p.equip[s]);
    for (const e of p.inv) if (['weapon', 'armor', 'head'].includes(ITEMS[e.id].type)) items.push(e);
    const prot = countItem(p, 'pergaminhoProtecao');
    b.innerHTML = `<div class="small">Refinar aumenta ATQ (armas) ou DEF (armaduras e chapéus). Até <b>+4</b> é sempre seguro. Acima disso, a falha <b class="r">quebra o item</b>, a não ser que você tenha um <b>Pergaminho de Proteção</b> (você tem ${prot}).</div>
      <div class="list">${items.map((e, i) => { const r = G.refineInfo(e); const eq = Object.values(p.equip).includes(e); return `<div class="row" data-i="${i}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}${eq ? ' <i class="m">(equipado)</i>' : ''}</span>${r.max ? '<b>MÁX</b>' : `<b>${fmt(r.cost)} z · ${r.chance}%</b><button class="mini" ${p.zeny >= r.cost ? '' : 'disabled'}>Refinar</button>`}</div>`; }).join('') || '<div class="m">Você não tem equipamentos refináveis.</div>'}</div>
      <div id="ref-msg" class="small"></div><div class="invfoot"><span>💰 <b>${fmt(p.zeny)}</b> z</span></div>`;
    b.querySelectorAll('.row').forEach((r) => {
      const e = items[+r.dataset.i];
      r.onmouseenter = () => this.showTip(this.itemTip(e)); r.onmouseleave = () => this.hideTip();
      const btn = r.querySelector('button'); if (!btn) return;
      btn.onclick = () => {
        const info = G.refineInfo(e);
        if (info.chance < 100 && !prot && !confirm(`Chance de sucesso: ${info.chance}%. Se falhar, o item QUEBRA. Continuar?`)) return;
        const res = G.refine(e); this.hideTip(); this.openRefine(); const m = $('#ref-msg'); m.textContent = res.msg; m.className = 'small ' + (res.ok ? 'g' : 'r');
        this.log(res.msg, res.ok ? 'lvl' : 'warn');
      };
    });
  },
  openPortals() {
    this.open.portals = true; const p = G.p, w = this.win('portals', 'Guia dos Portais', 360), b = w.querySelector('.wb');
    const list = MAP_ORDER.filter((id) => id !== 'vila' && p.visited.includes(id));
    b.innerHTML = `<div class="small">Posso levar você a qualquer lugar que já tenha visitado.</div><div class="list">${list.map((id) => { const c = MAP_ORDER.indexOf(id) * 150; return `<div class="row" data-id="${id}"><span>${MAPS[id].n} <i class="m">(Nv. ${MAPS[id].lv})</i></span><b>${fmt(c)} z</b><button class="mini" ${p.zeny >= c ? '' : 'disabled'}>Ir</button></div>`; }).join('') || '<div class="m">Explore primeiro! O portal a leste leva ao Prado das Flores.</div>'}</div>`;
    b.querySelectorAll('.row').forEach((r) => (r.querySelector('button').onclick = () => { const id = r.dataset.id, c = MAP_ORDER.indexOf(id) * 150; if (p.zeny < c) return; p.zeny -= c; this.close('portals'); Audio.fx('portal'); G.fx.pillar(G.hero.pos, '#8fe8ff', 5, 0.6); setTimeout(() => G.loadMap(id, null, MAP_ORDER[MAP_ORDER.indexOf(id) - 1]), 300); }));
  },
  openBoard() {
    this.open.board = true; const p = G.p, w = this.win('board', 'Quadro de Caçadas', 520), b = w.querySelector('.wb');
    const offers = G.questOffers().filter((q) => !p.quests.some((a) => a.mob === q.mob));
    b.innerHTML = `<div class="small">Aceite até <b>3</b> caçadas. A recompensa é entregue automaticamente ao completar. Ativas: ${p.quests.length}/3</div>
      <div class="list">${offers.map((q, i) => `<div class="row" data-i="${i}"><canvas width="44" height="44" data-m="${q.mob}"></canvas><span><b>${q.need}× ${MONSTERS[q.mob].n}</b><br><i class="m small">${MAPS[q.map].n} · ${fmt(q.exp)} EXP · ${fmt(q.jexp)} EXP classe · ${fmt(q.zeny)} z</i></span><button class="mini" ${p.quests.length < 3 ? '' : 'disabled'}>Aceitar</button></div>`).join('') || '<div class="m">Visite novos mapas para desbloquear caçadas.</div>'}</div>`;
    b.querySelectorAll('canvas[data-m]').forEach((cv) => { const c = makeMonsterCanvas(MONSTERS[cv.dataset.m].sprite, false); cv.getContext('2d').drawImage(c, 0, 0, 44, 44); });
    b.querySelectorAll('.row').forEach((r) => (r.querySelector('button').onclick = () => { if (p.quests.length >= 3) return; p.quests.push(offers[+r.dataset.i]); Audio.fx('click'); this.log(`Caçada aceita: ${offers[+r.dataset.i].need}× ${MONSTERS[offers[+r.dataset.i].mob].n}.`, 'sys'); this.openBoard(); this.dirty = true; }));
  },
  openSocket(ess) {
    this.open.socket = true; const p = G.p, it = ITEMS[ess.id], w = this.win('socket', 'Encaixar ' + it.n, 380), b = w.querySelector('.wb');
    const cands = [...Object.values(p.equip).filter(Boolean), ...p.inv].filter((e) => e.uid && ITEMS[e.id].type === it.slot && (e.ess || []).length < (ITEMS[e.id].slots || 0));
    b.innerHTML = `<div class="small g">${it.d}</div><div class="list">${cands.map((e, i) => `<div class="row" data-i="${i}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}</span><button class="mini">Encaixar</button></div>`).join('') || `<div class="m">Nenhum(a) ${{ weapon: 'arma', armor: 'armadura', head: 'chapéu', acc: 'acessório' }[it.slot]} com espaço livre. Procure itens com [1] ou [2] no nome.</div>`}</div><div class="small m">Atenção: a essência não pode ser removida depois.</div>`;
    b.querySelectorAll('.row').forEach((r) => (r.querySelector('button').onclick = () => { G.socket(ess, cands[+r.dataset.i]); this.close('socket'); }));
  },
  showDeath() {
    this.dialog('Você desmaiou...', 'Os monstros foram mais fortes desta vez. Você será levado(a) de volta à Vila Aurora e perderá um pouco de experiência (1%).', [{ t: 'Voltar à Vila', f: () => G.respawn() }]);
  },
  // ---------- HUD por quadro ----------
  frame(dt) {
    const p = G.p, D = G.D;
    this.refreshT -= dt;
    if (this.dirty && this.refreshT <= 0) {
      this.refreshT = 0.15; this.dirty = false;
      for (const id of ['status', 'inv', 'skills', 'quests']) if (this.open[id]) this.render(id);
      this.renderHotbar(); this.renderTracker();
      $('#c-name').textContent = p.name; $('#c-cls').textContent = `${CLASSES[p.cls].n}`;
      $('#c-lv').textContent = `Nv. ${p.baseLv}`; $('#c-jlv').textContent = `Classe ${p.jobLv}`;
      $('#zeny').textContent = fmt(p.zeny) + ' z';
      const alert = $('#alerts'); alert.innerHTML = (p.statPts > 0 ? `<button data-open2="status">✦ ${p.statPts} pontos de atributo</button>` : '') + (p.skillPts > 0 ? `<button data-open2="skills">✦ ${p.skillPts} pontos de habilidade</button>` : '');
      alert.querySelectorAll('button').forEach((b) => (b.onclick = () => { if (!this.open[b.dataset.open2]) this.toggle(b.dataset.open2); }));
    }
    const bar = (id, v, m, txt) => { const e = $(id); e.querySelector('.fill').style.width = (clamp(v / m, 0, 1) * 100) + '%'; e.querySelector('.txt').textContent = txt; };
    bar('#b-hp', p.hp, D.maxHp, `${fmt(p.hp)} / ${fmt(D.maxHp)}`);
    bar('#b-sp', p.sp, D.maxSp, `${fmt(p.sp)} / ${fmt(D.maxSp)}`);
    const en = expNeed(p.baseLv), jn = jobNeed(p.jobLv, p.cls);
    bar('#b-exp', p.exp, en, p.baseLv >= BASE_MAX ? 'MÁX' : `${(p.exp / en * 100).toFixed(1)}%`);
    bar('#b-jexp', p.jexp, jn, p.jobLv >= CLASSES[p.cls].maxJob ? 'MÁX' : `${(p.jexp / jn * 100).toFixed(1)}%`);
    $('#b-hp').classList.toggle('low', p.hp < D.maxHp * 0.25);
    // buffs
    const bf = $('#buffs'); const bh = G.buffs.map((b) => `<div class="buff" title="${b.n}">${b.n.split(' ').map((w) => w[0]).join('').slice(0, 2)}<i>${Math.ceil(b.until - G.now)}</i></div>`).join('');
    if (bf._h !== bh) { bf.innerHTML = bh; bf._h = bh; }
    // cooldowns da hotbar
    document.querySelectorAll('#hotbar .slot').forEach((s, i) => { const sl = p.hotbar[i]; const cd = s.querySelector('.cd'); if (sl && sl.kind === 'skill') { const r = (G.cooldowns[sl.id] || 0) - G.now; cd.style.height = r > 0 ? Math.min(100, r / (SKILLS[sl.id].cd || 1) * 100) + '%' : '0'; } else cd.style.height = '0'; });
    this.drawMinimap();
    this.updateTags();
    this.updateTarget();
  },
  renderHotbar() {
    const p = G.p;
    document.querySelectorAll('#hotbar .slot').forEach((s, i) => {
      const sl = p.hotbar[i]; let img = s.querySelector('img'); const q = s.querySelector('.qty');
      if (!sl) { if (img) img.remove(); q.textContent = ''; s.classList.remove('na'); return; }
      const src = sl.kind === 'skill' ? skillIcon(sl.id) : itemIcon(sl.id);
      if (!img) { img = el('img'); s.insertBefore(img, s.firstChild); }
      if (img.getAttribute('src') !== src) img.src = src;
      if (sl.kind === 'item') { const c = countItem(p, sl.id); q.textContent = c; s.classList.toggle('na', c === 0); } else { q.textContent = ''; s.classList.toggle('na', !(p.skills[sl.id] > 0)); }
    });
  },
  renderTracker() {
    const p = G.p, t = $('#tracker');
    t.innerHTML = p.quests.map((q) => `<div>${MONSTERS[q.mob].n}: <b>${q.count}/${q.need}</b></div>`).join('');
  },
  drawMinimap() {
    const map = G.map; if (!map) return;
    const c = $('#minimap'), ctx = c.getContext('2d'), S = c.width; const k = S / map.W;
    ctx.clearRect(0, 0, S, S); ctx.drawImage(map.minimap, 0, 0, S, S);
    for (const pt of map.portals) { ctx.fillStyle = '#7fe0ff'; ctx.beginPath(); ctx.arc((pt.x + 0.5) * k, (pt.z + 0.5) * k, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.stroke(); }
    for (const n of G.npcs) { ctx.fillStyle = '#ffd76b'; ctx.fillRect(n.x * k - 2, n.z * k - 2, 4, 4); }
    for (const m of G.mobs) { if (m.dead) continue; ctx.fillStyle = m.def.boss ? '#ff3a8a' : m.state === 'chase' ? '#ff5a3a' : '#e8e8e8'; const r = m.def.boss ? 4 : 2; ctx.fillRect(m.pos.x * k - r / 2, m.pos.z * k - r / 2, r, r); }
    const h = G.hero.pos; ctx.save(); ctx.translate(h.x * k, h.z * k); ctx.rotate(-G.yaw + Math.PI);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(4, -4); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    $('#coords').textContent = `${Math.floor(h.x)}, ${Math.floor(h.z)}`;
  },
  tag(key, cls) {
    let e = this.tags.get(key);
    if (!e) { e = el('div', 'tag ' + cls); $('#tags').appendChild(e); this.tags.set(key, e); }
    e._seen = true; return e;
  },
  updateTags() {
    const p = G.p;
    for (const e of this.tags.values()) e._seen = false;
    // herói: barras sob os pés
    const hpos = G.hero.pos; const s = G.screenOf(new THREE.Vector3(hpos.x, hpos.y, hpos.z));
    const he = this.tag('hero', 'herobar');
    he.innerHTML = `<div class="hb"><i style="width:${p.hp / G.D.maxHp * 100}%" class="${p.hp < G.D.maxHp * 0.25 ? 'low' : ''}"></i></div><div class="sb"><i style="width:${p.sp / G.D.maxSp * 100}%"></i></div>`;
    he.style.transform = `translate(${s.x - 30}px, ${s.y + 6}px)`;
    const cb = $('#castbar'); if (cb.style.display === 'block') cb.style.transform = `translate(${s.x - 60}px, ${s.y - 150}px)`;
    // monstros
    const hov = G.hover && G.hover.kind === 'mob' ? G.hover.ent : null;
    const tgt = G.action && G.action.target && !G.action.target.dead ? G.action.target : null;
    for (const m of G.mobs) {
      if (m.dead) continue;
      const show = m === hov || m === tgt || m.showHpT > 0 || m.def.boss;
      if (!show) continue;
      const sp = G.screenOf(m.pos); if (sp.z > 1) continue;
      const e = this.tag(m, 'mobtag' + (m.def.boss ? ' boss' : ''));
      const nm = (p.opts.showNames && (m === hov || m === tgt || m.def.boss)) ? `<div class="nm">${m.def.n} <small>Nv.${m.def.lv}</small></div>` : '';
      const hb = (m.hp < m.maxHp || m === tgt) ? `<div class="hb"><i style="width:${m.hp / m.maxHp * 100}%"></i></div>` : '';
      const html = nm + hb; if (e._h !== html) { e.innerHTML = html; e._h = html; }
      e.style.transform = `translate(${sp.x - 50}px, ${sp.y + 4}px)`;
    }
    for (const n of G.npcs) {
      const top = n.ent.sprite.position.clone(); top.y += 2.25; const sp = G.screenOf(top); if (sp.z > 1) continue;
      const e = this.tag(n, 'npctag'); if (!e._h) { e.innerHTML = n.n; e._h = 1; }
      e.style.transform = `translate(${sp.x - 70}px, ${sp.y - 10}px)`;
    }
    if (G.hover && G.hover.kind === 'drop') {
      const d = G.hover.ent; const sp = G.screenOf(d.sprite.position.clone().setY(d.sprite.position.y + 0.8)); const e = this.tag(d, 'droptag'); if (!e._h) { e.textContent = ITEMS[d.id].n; e._h = 1; }
      e.style.transform = `translate(${sp.x - 70}px, ${sp.y - 10}px)`;
    }
    for (const [k, e] of this.tags) if (!e._seen) { e.remove(); this.tags.delete(k); }
  },
  updateTarget() {
    const t = G.action && G.action.target && !G.action.target.dead ? G.action.target : (G.hover && G.hover.kind === 'mob' ? G.hover.ent : null);
    const box = $('#target');
    if (!t) { box.style.display = 'none'; return; }
    box.style.display = 'block'; const d = t.def;
    const html = `<div class="tn">${d.boss ? '👑 ' : ''}${d.n} <small>Nv. ${d.lv}</small></div><div class="tinfo"><span style="color:${ELEM[d.elem].c}">${ELEM[d.elem].n}</span> · ${RACES[d.race]} · ${SIZES[d.size]}${d.aggro ? ' · <span class="r">Agressivo</span>' : ''}</div><div class="thb"><i style="width:${t.hp / t.maxHp * 100}%"></i><span>${fmt(Math.max(0, t.hp))} / ${fmt(t.maxHp)}</span></div>`;
    if (box._h !== html) { box.innerHTML = html; box._h = html; }
  },
};
