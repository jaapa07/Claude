// Laço principal: entrada, exploração, diálogos, menus, salvamento.
import * as THREE from 'three';
import { personFrames, makeSprite, monFrames } from './sprites.js';
import { Field, Ent } from './world.js';
import { Battle, stats, ARTS } from './battle.js';
import { MAPS, MONS, ITEMS, NAMES, TALK, goal } from './data.js';
import * as snd from './audio.js';

const $ = id => document.getElementById(id), KEY = 'mare-de-vidro-1', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch', touch);
const fresh = () => ({ map: 'vila', x: 11.8, z: 8.5, gold: 60, items: { gelM: 3, gelL: 1, gelG: 0 }, flags: {}, braz: [], time: 0, party: { teo: { on: 1, lv: 1, xp: 0, hp: 466, tp: 56 }, iara: { on: 0, lv: 1, xp: 0, hp: 334, tp: 89 } } });
let S = fresh(), mode = 'title', field, hero, mate, trail = [], battle, busy = false, clock = 0, safe = 0, camPos = new THREE.Vector3(), yaw = 0, first = true;

// ---------- entrada ----------
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyJ: 'a', KeyZ: 'a', Enter: 'a', KeyE: 'a', KeyK: 'b', KeyX: 'b', KeyL: 'g', KeyC: 'g', ShiftLeft: 'g', Space: 'j', Escape: 'm', KeyM: 'm' };
const held = new Set(), hits = {}, stick = { x: 0, y: 0 };
const inp = { x: 0, y: 0, hit: k => { const v = hits[k] > 0; hits[k] = 0; return v; }, down: k => held.has(k) };
const press = k => { held.add(k); hits[k] = 3; };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; if (!$('panel').hidden || mode === 'title') { panelKey(e, k); return; } e.preventDefault(); if (!e.repeat) press(k); });
addEventListener('keyup', e => held.delete(KEYS[e.code])); addEventListener('blur', () => held.clear());
function panelKey(e, k) { const root = mode === 'title' ? $('title') : $('panel'), b = [...root.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); if ('lrud'.includes(k)) { e.preventDefault(); b[(i + (k === 'd' || k === 'r' ? 1 : -1) + b.length) % b.length]?.focus(); } else if (k === 'm' && mode !== 'title') { e.preventDefault(); closer?.(); } else if (k === 'a' && e.code !== 'Enter' && i >= 0) { e.preventDefault(); b[i].click(); } }
for (const b of document.querySelectorAll('#pad button')) { b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(b.dataset.k); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => held.delete(b.dataset.k)); }
{ const s = $('stick'), n = s.firstElementChild, mv = e => { const r = s.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = -((e.clientY - r.top) / r.height * 2 - 1); const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; n.style.transform = `translate(${stick.x * 34}px,${-stick.y * 34}px)`; }, up = () => { stick.x = stick.y = 0; n.style.transform = ''; }; s.addEventListener('pointerdown', e => { e.preventDefault(); s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', e => { if (s.hasPointerCapture(e.pointerId)) mv(e); }); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); }
$('view').addEventListener('pointerdown', () => { if (mode === 'talk') press('a'); });
function poll() { inp.x = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0) || stick.x; inp.y = (held.has('u') ? 1 : 0) - (held.has('d') ? 1 : 0) || stick.y; }

// ---------- vídeo ----------
const R = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const iso = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 120), per = new THREE.PerspectiveCamera(42, 1, .1, 170); let vw = 1, vh = 1;
function size() { vw = innerWidth; vh = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2)); R.setSize(vw, vh, false); } addEventListener('resize', size); size();
function fieldCam(snap) {
  if (field.def.world) {
    const d = 8.4, want = new THREE.Vector3(hero.x + Math.sin(yaw) * d, hero.y + 4.1, hero.z + Math.cos(yaw) * d); want.y = Math.max(want.y, field.height(want.x, want.z) + 1.4); snap ? camPos.copy(want) : camPos.lerp(want, .12); per.aspect = vw / vh; per.fov = vw < vh ? 58 : 42; per.position.copy(camPos); per.lookAt(hero.x, hero.y + 1.5, hero.z); per.updateProjectionMatrix(); field.bill = yaw; return per;
  }
  const h = Math.max(9.4, 8.6 * vh / vw), w = h * vw / vh; iso.left = -w / 2; iso.right = w / 2; iso.top = h / 2; iso.bottom = -h / 2; const t = new THREE.Vector3(hero.x, hero.y + .8, hero.z); snap ? camPos.copy(t) : camPos.lerp(t, .1); iso.position.set(camPos.x + 26, camPos.y + 26, camPos.z + 26); iso.lookAt(camPos); iso.updateProjectionMatrix(); return iso;
}
const project = (v, cam) => { v.project(cam); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; };
const fade = async on => { $('fade').classList.toggle('on', on); await wait(calm ? 60 : 340); }, wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- mapa ----------
async function enter(id, at, quiet) {
  busy = true; if (!quiet) await fade(true); field = new Field(id, S); S.map = id; [S.x, S.z] = at; hero = new Ent({ x: at[0], z: at[1], who: 'teo' }); hero.y = field.ground(...at) ?? 0; field.scene.add(hero.attachSprite('p', personFrames('teo'))); field.ents.push(hero); mate = null; trail = []; if (S.party.iara.on) joinMate();
  hideGone(); yaw = field.def.world ? (id === 'mundo' && at[0] > 0 ? 1.1 : -.7) : 0; fieldCam(true); snd.play(field.def.music); $('mini').hidden = !field.def.world; hudField(); safe = 1.5; save(); const p = $('place'); p.textContent = field.def.name; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show'); mode = 'field'; await fade(false); busy = false;
}
function joinMate() { mate = new Ent({ x: hero.x, y: hero.y, z: hero.z, who: 'iara' }); field.scene.add(mate.attachSprite('p', personFrames('iara'))); field.ents.push(mate); }
function hideGone() { for (const o of [...field.objs]) if (o.until && S.flags[o.until]) { field.objs.splice(field.objs.indexOf(o), 1); field.scene.remove(o.ent.spr); field.ents.splice(field.ents.indexOf(o.ent), 1); field.colliders.splice(field.colliders.indexOf(o.ent), 1); } }
function save() { S.x = hero.x; S.z = hero.z; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }
function hudField() { $('goal').textContent = goal(S.flags); $('goal').hidden = false; }
let nearObj = null;
function stepField(dt) {
  const l = Math.min(1, Math.hypot(inp.x, inp.y)); hero.moving = l > .2; safe -= dt;
  if (hero.moving) {
    const sx = inp.x / Math.hypot(inp.x, inp.y) * l, sy = inp.y / Math.hypot(inp.x, inp.y) * l, A = field.def.world ? yaw : Math.PI / 4, sp = (field.def.world ? 4.6 : 4.1) * dt, c = Math.cos(A), s = Math.sin(A), iy = field.def.world ? sy : sy * 1.25;
    field.move(hero, (sx * c - iy * s) * sp, (-sx * s - iy * c) * sp); hero.look(sx, sy); if (field.def.world) yaw -= sx * dt * 1.25; const q = trail[0]; if (!q || Math.hypot(q.x - hero.x, q.z - hero.z) > .1) { trail.unshift({ x: hero.x, y: hero.y, z: hero.z, face: hero.face, flip: hero.flip }); trail.length = Math.min(trail.length, 12); }
  }
  if (mate) { const q = trail[Math.min(10, trail.length - 1)]; mate.moving = false; if (q && trail.length > 9) { const d = Math.hypot(q.x - mate.x, q.z - mate.z); mate.moving = d > .03 && hero.moving; mate.x += (q.x - mate.x) * .3; mate.z += (q.z - mate.z) * .3; mate.y += (q.y - mate.y) * .4; mate.face = q.face; mate.flip = q.flip; } mate.spr.visible = Math.hypot(mate.x - hero.x, mate.z - hero.z) > .25; }
  for (const e of field.ents) {
    if (e.wander) { e.wt = (e.wt || 0) - dt; if (e.wt < 0) { e.wt = 1 + Math.random() * 2; const a = Math.random() * 6.3; e.dir = Math.random() < .5 ? null : [Math.cos(a), Math.sin(a)]; } e.moving = !!e.dir; if (e.dir) { const [a, b] = e.dir; if (Math.hypot(e.x + a - e.home[0], e.z + b - e.home[1]) > 2.4 || !field.move(e, a * dt, b * dt)) e.dir = null; else e.look((a - b) * .7, -(a + b) * .7); } }
    if (e.mon) { const dx = hero.x - e.x, dz = hero.z - e.z, d = Math.hypot(dx, dz), away = Math.hypot(e.x - e.home[0], e.z - e.home[1]); e.hop = Math.abs(Math.sin(e.t * 4)) * .12; if (e.boss) e.flip = 1; else if (d < 4.2 && away < 6 && safe < 0) { field.move(e, dx / d * 2.3 * dt, dz / d * 2.3 * dt); const A = field.bill; e.flip = dx * Math.cos(A) - dz * Math.sin(A) > 0 ? 1 : -1; } else if (away > .3) field.move(e, (e.home[0] - e.x) * dt * .5, (e.home[1] - e.z) * dt * .5); if (d < (e.boss ? 1.9 : .75) && safe < 0) return fight(e); }
  }
  nearObj = null; let best = 1.65; for (const o of field.objs) { const q = o.ent || o, d = Math.hypot(q.x - hero.x, q.z - hero.z); if (d < best && !(o.t === 'chest' && S.flags[o.key]) && !(o.t === 'braz' && (S.flags.portao || S.braz.includes(o.n)))) { best = d; nearObj = o; } }
  let door = null; for (const x of field.def.exits || []) if (hero.z > x.z0) door = x; if (door) { if (door.needs && !S.flags[door.needs]) { hero.z -= .5; talk('trava'); return; } enter(door.to, door.at); return; }
  if (field.def.places) for (const p of field.def.places) if (Math.hypot(p.x - hero.x, p.z - hero.z) < p.r) { enter(p.to, MAPS[p.to].entry); return; }
  if (inp.hit('m')) { menu(); return; } if (inp.hit('a') && nearObj) interact(nearObj);
}
const VERB = { npc: 'Falar', save: 'Descansar e salvar', chest: 'Abrir', braz: 'Acender', sign: 'Ler' };
async function interact(o) {
  if (o.ent) { const e = o.ent, dx = hero.x - e.x, dz = hero.z - e.z; e.look((dx - dz) * .7, -(dx + dz) * .7); hero.look(-(dx - dz) * .7, (dx + dz) * .7); e.moving = false; e.dir = null; }
  if (o.t === 'npc') {
    const F = S.flags;
    if (o.id === 'bere' || o.id === 'iara') { if (!F.iara) { await talk('bere0'); F.iara = 1; S.party.iara.on = 1; const q = field.ents.find(e => e.who === 'iara'); joinMate(); if (q) { mate.x = q.x; mate.z = q.z; } hideGone(); toast('Iara entrou no grupo!'); snd.sfx('chest'); save(); } else if (F.boss && !F.fim) { await talk('bereFim'); F.fim = 1; hudField(); snd.sfx('win'); save(); ending(); } else await talk(F.fim ? 'bere2' : 'bere1'); }
    else if (o.id === 'zito') shop(); else if (o.id === 'nino') talk(F.boss ? 'ninoFim' : 'nino'); else talk(o.id);
  }
  if (o.t === 'save') { for (const k of ['teo', 'iara']) { const s = stats(k, S.party[k].lv); S.party[k].hp = s.hp; S.party[k].tp = s.tp; } snd.sfx('heal'); save(); toast('HP e TP recuperados. Progresso salvo.'); }
  if (o.t === 'chest') { S.flags[o.key] = 1; const [id, n] = o.item; S.items[id] += n; snd.sfx('chest'); toast(`Você achou ${ITEMS[id].name} ×${n}`); let a = 0; field.anim.push(dt => { a = Math.min(1.9, a + dt * 5); o.mesh.userData.lid.rotation.x = -a; }); save(); }
  if (o.t === 'sign') talk('placa');
  if (o.t === 'braz') { snd.sfx('fire'); S.braz.push(o.n); if (S.braz.some((n, i) => n !== i)) { busy = true; await wait(600); busy = false; S.braz = []; snd.sfx('no'); await talk('erro'); } else if (S.braz.length === 3) { S.flags.portao = 1; field.openGate(); snd.sfx('boom'); await talk('abriu'); save(); } hudField(); }
}

// ---------- diálogo ----------
let line = null;
function talk(k) { return say(TALK[k]); }
async function say(lines) { mode = 'talk'; hero.moving = false; if (mate) mate.moving = false; for (const k in hits) hits[k] = 0; for (const [who, text] of lines) await new Promise(done => { line = { who, text, n: 0, done }; const b = $('bubble'); b.hidden = false; b.classList.toggle('note', who === 'aviso'); $('who').textContent = NAMES[who]; $('who').hidden = !NAMES[who]; $('said').textContent = text; $('said').setAttribute('aria-label', text); }); $('bubble').hidden = true; line = null; mode = 'field'; hudField(); }
function stepTalk(dt) { const L = line; if (!L) return; const o = L.n | 0; L.n += dt * 48; if ((L.n | 0) > o && (L.n | 0) % 3 === 0 && L.n < L.text.length) snd.sfx('talk'); $('said').innerHTML = ''; $('said').append(L.text.slice(0, L.n | 0)); const g = document.createElement('i'); g.textContent = L.text.slice(L.n | 0); $('said').append(g); $('more').hidden = L.n < L.text.length; if (inp.hit('a') || inp.hit('j')) { if (L.n < L.text.length) L.n = L.text.length; else { snd.sfx('ok'); line = null; L.done(); } } }
function placeBubble(cam) { const L = line; if (!L) return; const b = $('bubble'), e = L.who === 'teo' ? hero : L.who === 'iara' && mate ? mate : field.ents.find(q => q.who === L.who); let x = vw / 2, y = vh * .3; if (e) [x, y] = project(new THREE.Vector3(e.x, e.y + 1.85, e.z), cam); const w = b.offsetWidth, h = b.offsetHeight, X = Math.max(10, Math.min(vw - w - 10, x - w / 2)), Y = Math.max(54, Math.min(vh - h - 20, y - h - 14)); b.style.transform = `translate(${X}px,${Y}px)`; b.style.setProperty('--tip', Math.max(24, Math.min(w - 24, x - X)) + 'px'); }
let tt; function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

// ---------- batalha ----------
const nums = []; const HUD = {
  start(b) { $('party').innerHTML = b.units.filter(u => !u.team).map(u => `<div class="card" id="c_${u.id}"><canvas width="26" height="24"></canvas><b>${NAMES[u.id]}</b><strong></strong><span class="bar hp"><i></i></span><span class="bar tp"><i></i></span><small></small>${u === b.hero ? '<span class="bar sp" title="Fôlego"><i></i></span>' : ''}</div>`).join(''); for (const u of b.units) if (!u.team) $('c_' + u.id).firstChild.getContext('2d').drawImage(personFrames(u.id).d0.image, 15, 11, 26, 24, 0, 0, 26, 24); $('bossbar').hidden = !b.boss; if (b.boss) $('bossbar').firstElementChild.textContent = b.units.find(u => u.team).name; },
  update(b) { for (const u of b.units) if (!u.team) { const c = $('c_' + u.id); if (!c) continue; c.querySelector('strong').textContent = Math.ceil(u.hp); c.querySelector('small').textContent = 'TP ' + Math.floor(u.tp); c.querySelector('.hp i').style.width = u.hp / u.max * 100 + '%'; c.querySelector('.tp i').style.width = u.tp / u.maxTp * 100 + '%'; const s = c.querySelector('.sp i'); if (s) s.style.width = u.sp + '%'; c.classList.toggle('low', u.hp < u.max * .3); } if (b.boss) { const u = b.units.find(u => u.team); $('bossbar').lastElementChild.firstElementChild.style.width = u.hp / u.max * 100 + '%'; } const c = $('combo'); c.hidden = b.combo < 2; c.firstElementChild.textContent = b.combo; },
  num(u, v, cls) { const e = document.createElement('span'); e.className = 'num ' + cls; e.textContent = v; $('nums').append(e); nums.push({ e, t: 0, x: u.x + (Math.random() - .5) * .8, y: u.y + u.fly + u.h + .1 }); },
  warn(u) { const e = document.createElement('span'); e.className = 'num warn'; e.textContent = '!'; $('nums').append(e); nums.push({ e, t: 0, x: u.x, y: u.y + u.fly + u.h + .35, still: 1 }); },
  label(s) { const a = $('art'); a.textContent = s; a.classList.remove('show'); void a.offsetWidth; a.classList.add('show'); },
};
function stepNums(dt, cam) { for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.t += dt; if (n.t > .85 || !battle) { n.e.remove(); nums.splice(i, 1); continue; } const [x, y] = project(new THREE.Vector3(n.x, n.y + (n.still ? 0 : Math.sin(Math.min(1, n.t * 2.2) * 1.8) * .8), .5), cam); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; n.e.style.opacity = Math.min(1, (.85 - n.t) * 5); } }
async function fight(e) {
  if (busy) return; busy = true; hero.moving = false; if (e.boss) { busy = false; await talk('chefe'); busy = true; } mode = 'cut'; const before = structuredClone({ party: S.party, items: S.items });
  snd.sfx('enter'); $('swipe').className = 'go'; await wait(calm ? 150 : 520); battle = new Battle({ party: S.party, items: S.items, foes: e.foes, theme: S.map === 'santuario' ? 'santuario' : 'mundo', hud: HUD, calm, boss: e.boss, onEnd: b => endFight(b, e, before) });
  document.body.classList.add('fighting'); snd.play(e.boss ? 'chefe' : 'luta'); mode = 'battle'; HUD.label(e.foes.map(f => MONS[f].name).filter((v, i, a) => a.indexOf(v) === i).join(' e ')); $('swipe').className = 'out'; busy = false; for (const k in hits) hits[k] = 0;
}
async function leaveFight() { await fade(true); battle.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } }); battle = null; document.body.classList.remove('fighting'); $('bossbar').hidden = $('combo').hidden = true; snd.play(field.def.music); safe = 2; mode = 'field'; }
async function endFight(b, e, before) {
  mode = 'cut';
  if (b.fled) { await leaveFight(); await fade(false); return; }
  if (!b.win) { panel('Téo caiu', '<p>A maré recuou, mas a história não acabou.</p>', [['Tentar de novo', async () => { shut(); S.party = before.party; S.items = before.items; const p = S.party, st = stats('teo', p.teo.lv); p.teo.hp = Math.max(p.teo.hp, st.hp * .6 | 0); await leaveFight(); await fade(false); fight(e); }], ['Voltar ao último ponto salvo', async () => { shut(); await leaveFight(); load(); enter(S.map, [S.x, S.z]); }]], null); return; }
  const xp = e.foes.reduce((a, f) => a + MONS[f].xp, 0), gold = e.foes.reduce((a, f) => a + MONS[f].gold, 0); S.gold += gold; const ups = [];
  for (const k of ['teo', 'iara']) { const p = S.party[k]; if (!p.on) continue; p.xp += xp; while (p.xp >= need(p.lv)) { p.xp -= need(p.lv); p.lv++; const s = stats(k, p.lv); p.hp = s.hp; p.tp = s.tp; ups.push(`${NAMES[k]} subiu para o nível ${p.lv}!`); if (k === 'teo' && p.lv === 3) ups.push('Téo aprendeu Clarão do Farol!'); } }
  if (!ups.length) for (const k of ['teo', 'iara']) { const p = S.party[k]; p.tp = Math.min(stats(k, p.lv).tp, p.tp + 8); } let drop = ''; if (Math.random() < .35) { S.items.gelM++; drop = '<p>Encontrou 1 Gel de maçã.</p>'; } if (e.boss) S.flags.boss = 1;
  panel('Vitória', `<dl><dt>Experiência</dt><dd>${xp}</dd><dt>Ouro</dt><dd>${gold}</dd><dt>Maior sequência</dt><dd>${b.best} acertos</dd></dl>${ups.map(u => `<p class="up">${u}</p>`).join('')}${drop}`, [['Continuar', async () => { shut(); await leaveFight(); field.scene.remove(e.spr); field.ents.splice(field.ents.indexOf(e), 1); await fade(false); if (e.boss) await talk('venceu'); hudField(); save(); }]], null); if (ups.length) snd.sfx('chest');
}
const need = lv => 40 + lv * 45;

// ---------- painéis ----------
let closer = null;
function panel(title, html, acts = [], onClose) { const p = $('panel'); p.hidden = false; $('ptitle').textContent = title; $('pbody').innerHTML = html; const a = $('pacts'); a.replaceChildren(...acts.map(([t, f, off]) => { const b = document.createElement('button'); b.textContent = t; b.disabled = !!off; b.onclick = () => { snd.sfx('ok'); f(); }; return b; })); closer = onClose; $('close').hidden = !onClose; (a.firstChild || $('close')).focus({ preventScroll: true }); held.clear(); }
function shut() { $('panel').hidden = true; for (const k in hits) hits[k] = 0; closer = null; document.activeElement?.blur(); }
$('close').onclick = () => closer?.();
const back = () => { shut(); mode = battle ? 'battle' : 'field'; };
function items(refresh) { return Object.entries(ITEMS).map(([id, i]) => [`${i.name} ×${S.items[id]}`, () => { if (battle) { battle.use(id); back(); } else { S.items[id]--; for (const k of ['teo', 'iara']) { const p = S.party[k], s = stats(k, p.lv); if (i.hp) p.hp = Math.min(s.hp, p.hp + s.hp * i.hp | 0); if (i.tp) p.tp = Math.min(s.tp, p.tp + s.tp * i.tp | 0); } snd.sfx('heal'); refresh(); } }, !S.items[id]]); }
function menu() {
  mode = 'menu'; const who = ['teo', 'iara'].filter(k => S.party[k].on).map(k => { const p = S.party[k], s = stats(k, p.lv), u = battle?.units.find(q => q.id === k); return `<div class="row"><b>${NAMES[k]}</b> <span>Nível ${p.lv}</span><span>HP ${Math.ceil(u ? u.hp : p.hp)}/${s.hp}</span><span>TP ${Math.floor(u ? u.tp : p.tp)}/${s.tp}</span>${battle ? '' : `<span>Falta ${need(p.lv) - p.xp} de experiência</span>`}</div>`; }).join('');
  const arts = `<details ${battle ? 'open' : ''}><summary>Golpes de Téo</summary>${Object.values(ARTS).map(a => `<p><b>${a.name}</b> (${a.key}, ${a.tp} TP)${a.lv && S.party.teo.lv < a.lv ? ` aprende no nível ${a.lv}` : ''}. ${a.desc}</p>`).join('')}</details>`;
  panel(battle ? 'Pausa' : 'Grupo', who + (battle ? '' : `<p>Ouro: ${S.gold}</p>`) + arts + `<details><summary>Controles</summary>${$('keys').innerHTML}</details>`, [['Continuar', back], ...items(menu), ...(battle && !battle.boss ? [['Fugir', () => { battle.flee(); back(); }]] : []), [snd.muted ? 'Ligar o som' : 'Desligar o som', () => { snd.mute(!snd.muted); menu(); }]], back);
}
function shop() { mode = 'menu'; panel('Barraca do Zito', `<p>“Gel fresquinho! Bom, geladinho. Bom... é gel.”</p><p>Seu ouro: <b>${S.gold}</b></p>`, [...Object.entries(ITEMS).map(([id, i]) => [`${i.name}: ${i.price} de ouro (você tem ${S.items[id]})`, () => { S.gold -= i.price; S.items[id]++; save(); shop(); }, S.gold < i.price]), ['Sair', back]], back); }
function ending() { mode = 'menu'; panel('Fim do capítulo 1', '<p>O farol voltou a girar sobre Areluz. Mas, no fundo do mar, alguém percebeu a luz.</p><p>Você pode continuar explorando a ilha.</p>', [['Continuar explorando', back]], back); }

// ---------- início ----------
function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.party && MAPS[d.map]) { S = { ...fresh(), ...d }; return true; } } catch { } return false; }
async function begin(cont) { if (mode !== 'title') return; snd.start(); if (cont) load(); else S = fresh(); mode = 'cut'; await fade(true); $('title').hidden = true; document.body.classList.add('playing'); await enter(S.map, [S.x, S.z], true); if (!cont) talk('intro'); }
$('new').onclick = () => begin(false); $('cont').onclick = () => begin(true); $('mbtn').onclick = () => { if (mode === 'field' || mode === 'battle') menu(); };
const dirMsg = $('hint'); let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; step(dt);
}
function step(dt) {
  clock += dt; poll(); S.time += dt; let cam;
  if (mode === 'title') { yaw += calm ? 0 : dt * .05; const t = clock * .06; per.aspect = vw / vh; per.fov = vw < vh ? 62 : 44; per.position.set(-23 + Math.sin(yaw + .6) * 11, 7.4, 14.5 + Math.cos(yaw + .6) * 11); per.lookAt(-23, vw < vh ? 1.5 : 3, 14.5); per.updateProjectionMatrix(); field.update(dt, clock, { x: -23, y: 1, z: 14 }); R.render(field.scene, per); return; }
  if (mode === 'field' && !busy) stepField(dt); else if (mode === 'talk') stepTalk(dt);
  if (battle) { if (mode === 'battle') { if (inp.hit('m')) menu(); else battle.update(dt, inp); } else if (mode === 'cut') battle.animate(dt); cam = battle.view(vw / vh, vw < vh); R.render(battle.scene, cam); stepNums(dt, cam); dirMsg.hidden = true; }
  else if (field && hero) { cam = fieldCam(); field.update(mode === 'menu' ? 0 : dt, clock, hero); R.render(field.scene, cam); stepNums(dt, cam); placeBubble(cam); const on = mode === 'field' && !busy && nearObj; dirMsg.hidden = !on; if (on) { const q = nearObj.ent || nearObj, [x, y] = project(new THREE.Vector3(q.x, q.y + 2.1, q.z), cam); dirMsg.textContent = VERB[nearObj.t]; dirMsg.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } if (field.mini) { const g = $('mini').getContext('2d'); g.drawImage(field.mini, 0, 0); const P = (x, z, c, r) => { g.fillStyle = '#132a3a'; g.beginPath(); g.arc(x / .9 + 48, z / .9 + 48, r + 1, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x / .9 + 48, z / .9 + 48, r, 0, 7); g.fill(); }; for (const p of field.def.places) P(p.x, p.z, '#5fe3ee', 2.5); P(hero.x, hero.z, '#ff5a4a', 2.5); } }
  for (const k in hits) if (hits[k] > 0 && mode !== 'battle') hits[k]--;
}
field = new Field('mundo', S); S.flags.fim = 1; $('cont').hidden = !localStorageHas(); function localStorageHas() { try { return !!localStorage.getItem(KEY); } catch { return false; } }
$('load').hidden = true; $('choices').hidden = false; ($('cont').hidden ? $('new') : $('cont')).focus({ preventScroll: true }); requestAnimationFrame(frame);
window.claude?.hot?.snapshot?.(() => mode === 'title' ? null : S);
window.jogo = { get S() { return S; }, get mode() { return mode; }, get battle() { return battle; }, get hero() { return hero; }, get field() { return field; }, enter, fight, held, press, step };
