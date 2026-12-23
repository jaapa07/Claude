// Laço principal: entrada, exploração, diálogos, menus, salvamento.
import * as THREE from 'three';
import { personFrames, portrait, trabalha } from './sprites.js';
import { folha, ilustrado, corpo, razao } from './estampas.js';
import { Post, HERO } from './post.js';
import { Field, Ent } from './world.js';
import { Battle, stats, ARTS, IDS } from './battle.js';
import { MAPS, MONS, ITEMS, NAMES, TALK, goal, CLIMA } from './data.js';
import { LOOKS, personArt, tela } from './chars.js';
import * as snd from './audio.js';
import { need, abas, aba, loja, vitoria, icone, hora, destino, vencidos, pagaCacas, metade } from './menus.js';
import { DIF } from './battle.js';
import { EQ, ESPACOS, peca, ganha, veste, tira, otimiza, converte, PREMIOS, efeito } from './equipo.js';
import { ENFEITES } from './pecas-folha.js';
import { temFera, corpoFera } from './feras.js';

const $ = id => document.getElementById(id), KEY = 'mare-de-vidro-1', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch', touch);
const fresh = () => ({ map: 'vila', x: 11.8, z: 8.5, gold: 60, items: { gelM: 3, gelL: 1, gelG: 0 }, flags: {}, braz: [], time: 0, vistos: {}, cacas: {}, bolsa: {}, premiado: 1, dif: 1, party: { teo: { on: 1, lv: 1, xp: 0, hp: 466, tp: 56 }, iara: { on: 0, lv: 1, xp: 0, hp: 334, tp: 89 }, sigrun: { on: 0, lv: 1, xp: 0, hp: 422, tp: 63 }, anubis: { on: 0, lv: 1, xp: 0, hp: 484, tp: 60 } }, lead: 'teo' });
const team = () => IDS.filter(k => S.party[k].on);
let S = fresh(), mode = 'title', field, hero, mates = [], trail = [], battle, busy = false, clock = 0, safe = 0, camPos = new THREE.Vector3(), yaw = 0, first = true;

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
const post = new Post(R); let q = 1, slow = 0, cnt = 0;
function size() { vw = innerWidth; vh = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.6 : 2) * q); R.setSize(vw, vh, false); post.size(); }
/** baixa a resolução sozinho em aparelhos lentos */
function pace(ms) { slow += ms; if (++cnt < 50) return; const a = slow / cnt; slow = cnt = 0; if (a > 26 && !post.low) post.low = true; else if (a > 30 && q > .5) { q = Math.max(.5, q - .17); size(); } } addEventListener('resize', size); size();
function fieldCam(snap) {
  if (field.def.world) {
    const d = vw < vh ? 9.2 : 8.4, want = new THREE.Vector3(hero.x + Math.sin(yaw) * d, hero.y + (vw < vh ? 5.6 : 4.4), hero.z + Math.cos(yaw) * d); want.y = Math.max(want.y, field.height(want.x, want.z) + 1.4); snap ? camPos.copy(want) : camPos.lerp(want, .12); per.aspect = vw / vh; per.fov = vw < vh ? 58 : 42; per.position.copy(camPos); per.lookAt(hero.x, hero.y + (vw < vh ? 1 : 1.5), hero.z); per.updateProjectionMatrix(); field.bill = yaw; return per;
  }
  const h = Math.max(9.4, 8.6 * vh / vw), w = h * vw / vh; iso.left = -w / 2; iso.right = w / 2; iso.top = h / 2; iso.bottom = -h / 2; const t = new THREE.Vector3(hero.x, hero.y + .8, hero.z); snap ? camPos.copy(t) : camPos.lerp(t, .1); iso.position.set(camPos.x + 26, camPos.y + 26, camPos.z + 26); iso.lookAt(camPos); iso.updateProjectionMatrix(); return iso;
}
const project = (v, cam) => { v.project(cam); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; };
const fade = async on => { $('fade').classList.toggle('on', on); await wait(calm ? 60 : 340); }, wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- mapa ----------
async function enter(id, at, quiet) {
  busy = true; if (!quiet) await fade(true); wipe(field?.scene); field = new Field(id, S); S.map = id; [S.x, S.z] = at; spawn(at); hideGone(); yaw = field.def.world ? (at[1] < -10 && at[0] < 5 ? 1.75 : at[1] > 11 && at[0] > 0 ? -1.2 : at[0] > 0 ? 1.1 : .05) : 0; fieldCam(true); snd.play(field.def.music); $('mini').hidden = !field.def.world; hudField(); safe = 1.5; save(); const p = $('place'); p.textContent = field.def.name; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show'); mode = 'field'; await fade(false); busy = false;
}
const wipe = s => s?.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
function person(who, at) { const e = new Ent({ ...at, who }); field.scene.add(e.attachSprite('p', personFrames(who), field.porte, field.def.tint)); field.ents.push(e); return e; }
function spawn(at) { hero = person(S.lead, { x: at[0], z: at[1] }); hero.y = field.ground(...at) ?? 0; trail = []; for (const k of team()) personFrames(k).aquece(['s', 'd', 'u'].flatMap(v => [0, 1, 2, 3, 4, 5, 6, 7].map(i => `${v}.${i}`))); mates = []; for (const k of team()) if (k !== S.lead) joinMate(k); }
function joinMate(who) { const q = field.ents.find(e => e.who === who && !mates.includes(e)), m = person(who, { x: q?.x ?? hero.x, y: q?.y ?? hero.y, z: q?.z ?? hero.z }); m.spr.visible = Math.hypot(m.x - hero.x, m.z - hero.z) > .25; mates.push(m); return m; }
function recruit(who) { const p = S.party[who], lv = Math.max(...team().map(k => S.party[k].lv)); p.on = 1; p.lv = Math.max(p.lv, lv); Object.assign(p, (({ hp, tp }) => ({ hp, tp }))(stats(who, p.lv))); S.flags[who] = 1; joinMate(who); hideGone(); toast(`${NAMES[who]} entrou no grupo!`); snd.sfx('chest'); save(); hudField(); }
function setLead(who) { S.lead = who; const at = [hero.x, hero.z]; for (const e of [hero, ...mates]) { field.scene.remove(e.spr); field.ents.splice(field.ents.indexOf(e), 1); } spawn(at); save(); }
function hideGone() { for (const o of [...field.objs]) if (o.until && S.flags[o.until]) { field.objs.splice(field.objs.indexOf(o), 1); field.scene.remove(o.ent.spr); field.ents.splice(field.ents.indexOf(o.ent), 1); field.colliders.splice(field.colliders.indexOf(o.ent), 1); } }
function save() { S.x = hero.x; S.z = hero.z; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }
function hudField() { $('goal').textContent = goal(S.flags); $('goal').hidden = mode === 'talk'; }
let nearObj = null;
function stepField(dt) {
  const l = Math.min(1, Math.hypot(inp.x, inp.y)); hero.moving = l > .2; safe -= dt;
  if (hero.moving) {
    const sx = inp.x / Math.hypot(inp.x, inp.y) * l, sy = inp.y / Math.hypot(inp.x, inp.y) * l, A = field.def.world ? yaw : Math.PI / 4, sp = (field.def.world ? 4.6 : 4.1) * dt, c = Math.cos(A), s = Math.sin(A), iy = field.def.world ? sy : sy * 1.25;
    field.move(hero, (sx * c - iy * s) * sp, (-sx * s - iy * c) * sp); hero.look(sx, sy); if (field.def.world) yaw -= sx * dt * 1.25; const q = trail[0]; if (!q || Math.hypot(q.x - hero.x, q.z - hero.z) > .1) { trail.unshift({ x: hero.x, y: hero.y, z: hero.z, face: hero.face, flip: hero.flip }); trail.length = Math.min(trail.length, 38); }
  }
  mates.forEach((m, i) => { const n = [7, 9, 13][i], p = trail[Math.min(n, trail.length - 1)] || hero, a = trail[Math.min(n + 4, trail.length - 1)] || p, A = field.def.world ? yaw : Math.PI / 4; let dx = p.x - a.x, dz = p.z - a.z, L = Math.hypot(dx, dz); if (L < .05) { dx = -Math.sin(A); dz = -Math.cos(A); L = 1; } let q = p; m.moving = false; /* cada um de um lado da trilha, para ninguém tapar ninguém */ for (const f of [1, .6]) { const k = [1.15, -1.15, 2.1][i] * f * field.porte / L, x = p.x - dz * k, z = p.z + dx * k; if (field.free(x, z, p.y, m)) { q = { ...p, face: p.face, x, z }; break; } } if (q) { const d = Math.hypot(q.x - m.x, q.z - m.z); m.moving = d > .03 && hero.moving; m.x += (q.x - m.x) * .18; m.z += (q.z - m.z) * .18; m.y += (q.y - m.y) * .4; m.face = q.face; m.flip = q.flip; } m.spr.visible = Math.hypot(m.x - hero.x, m.z - hero.z) > .25; });
  for (const e of field.ents) {
    if (e.wander) { e.wt = (e.wt || 0) - dt; if (e.wt < 0) { e.wt = 1 + Math.random() * 2; const a = Math.random() * 6.3; e.dir = Math.random() < .5 ? null : [Math.cos(a), Math.sin(a)]; } e.moving = !!e.dir; if (e.dir) { const [a, b] = e.dir; if (Math.hypot(e.x + a - e.home[0], e.z + b - e.home[1]) > 2.4 || !field.move(e, a * dt, b * dt)) e.dir = null; else e.look((a - b) * .7, -(a + b) * .7); } }
    if (e.mon) { const dx = hero.x - e.x, dz = hero.z - e.z, d = Math.hypot(dx, dz), away = Math.hypot(e.x - e.home[0], e.z - e.home[1]); e.hop = Math.abs(Math.sin(e.rel * 4)) * .12; if (e.boss || e.fixo) e.flip = 1; else if (d < 4.2 && away < 6 && safe < 0) { field.move(e, dx / d * 2.3 * dt, dz / d * 2.3 * dt); const A = field.bill; e.flip = dx * Math.cos(A) - dz * Math.sin(A) > 0 ? 1 : -1; } else if (away > .3) field.move(e, (e.home[0] - e.x) * dt * .5, (e.home[1] - e.z) * dt * .5); if (e.fixo) { if (d > 3) e.nao = 0; else if (d < 1.8 && safe < 0 && !e.nao) return desafio(e); } else if (d < (e.boss ? 1.9 : .75) && safe < 0) return fight(e); }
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
    if (o.id === 'bere' || o.id === 'iara') { if (!F.iara) { await talk('bere0'); recruit('iara'); } else if (F.boss && F.norte && F.sol && !F.fim) { await talk('bereFim'); F.fim = 1; hudField(); snd.sfx('win'); save(); ending(); } else await talk(F.fim ? 'bere2' : 'bere1'); }
    else if (o.id === 'thor') { if (!F.sigrun) { await talk('thor0'); recruit('sigrun'); } else talk(F.norte ? 'thor2' : 'thor1'); }
    else if (o.id === 'loki') { if (!F.sigrun) talk('loki0'); else if (F.norte) talk('loki2'); else if (F.vento) talk('loki1'); else { await talk('lokiQ'); if (await ask('Loki pergunta', 'Quem entrou na festa de Thrym vestido de noiva?', ['Freyja', 'Thor', 'Odin']) === 1) { await talk('lokiOk'); unlock('vento'); } else talk('lokiNao'); } }
    else if (o.id === 'anubis') { await talk('anubis0'); for (const [t, a, ok] of HEART) if (await ask('A balança de Maat', t, a) !== ok) { snd.sfx('no'); return talk('anubisNao'); } await talk('anubisOk'); unlock('balanca'); recruit('anubis'); }
    else if (o.id === 'isis') { if (!F.isis) { await talk('isis0'); F.isis = 1; S.items.gelG++; snd.sfx('chest'); toast('Ísis deu 1 Gel dourado'); save(); } else talk(F.sol ? 'isis2' : 'isis1'); }
    else if (o.id === 'zito') shop('Barraca do Zito', 'Armas forjadas, mantos encantados e gel fresquinho para sua jornada!', 520); else if (o.id === 'bastet') shop('Tenda de Bastet', 'Enfrentei Apófis com uma faca e nove vidas. As lâminas daqui são melhores.', 9999); else if (o.id === 'nino') talk(F.boss ? 'ninoFim' : 'nino'); else talk(o.id);
  }
  if (o.t === 'save') { for (const k of team()) { const s = stats(k, S.party[k].lv, S.party[k]); S.party[k].hp = s.hp; S.party[k].tp = s.tp; } snd.sfx('heal'); save(); toast('HP e TP recuperados. Progresso salvo.'); }
  if (o.t === 'chest') { S.flags[o.key] = 1; const [id, n] = o.item; if (EQ[id]) ganha(S, id); else S.items[id] += n; snd.sfx('chest'); toast(EQ[id] ? `Você achou ${EQ[id].nome}! Equipe em Menu, Grupo` : `Você achou ${ITEMS[id].name} ×${n}`); let a = 0; field.anim.push(dt => { a = Math.min(1.9, a + dt * 5); o.mesh.userData.lid.rotation.x = -a; }); save(); }
  if (o.t === 'sign') talk('placa');
  if (o.t === 'braz') { snd.sfx('fire'); S.braz.push(o.n); if (S.braz.some((n, i) => n !== i)) { busy = true; await wait(600); busy = false; S.braz = []; snd.sfx('no'); await talk('erro'); } else if (S.braz.length === 3) { unlock('portao'); await talk('abriu'); } hudField(); }
}

const HEART = [['“Você já teve vontade de desistir?”', ['Nunca, nem uma vez', 'Já, e continuei mesmo assim'], 1], ['“A Chama pertence a você?”', ['Não. Ela é de quem precisa de luz', 'Sim. Quem acha é dono'], 0], ['“Por que você luta?”', ['Para ficar famoso', 'Porque todos dizem que eu devo', 'Para o farol voltar a brilhar na minha vila'], 2]];
function unlock(f) { S.flags[f] = 1; field.openGate(); snd.sfx('boom'); save(); hudField(); }
const ask = (title, text, opts) => new Promise(ok => { mode = 'menu'; panel(title, `<p class="q">${text}</p>`, opts.map((t, i) => [t, () => { shut(); mode = 'field'; ok(i); }]), null); });

// ---------- diálogo ----------
let line = null; const WHO = { hrym: 'jotun' };
function talk(k) { return say(TALK[k], CLIMA[k]); }
const HUMOR = { n: 'neutro', f: 'feliz', b: 'bravo', t: 'triste', s: 'susto' }; 
/** retrato de quem fala: a boca acompanha o texto e os olhos piscam */
function cara(L, fala) { const p = clock % 3.4 < .14, k = [L.who, L.humor, fala, p].join(); if (!LOOKS[L.who] || k === L.cara) return; L.cara = k; $('face').replaceChildren(portrait(L.who, L.humor, fala, p)); }
async function say(lines, clima = '') { mode = 'talk'; $('goal').hidden = true; for (const m of [hero, ...mates]) m.moving = false; for (const k in hits) hits[k] = 0; for (const [i, [who, text]] of lines.entries()) await new Promise(done => { line = { who, text, n: 0, done, humor: HUMOR[clima[i]] || 'neutro' }; const b = $('bubble'); b.hidden = false; b.classList.toggle('note', who === 'aviso'); $('who').textContent = NAMES[who]; $('face').replaceChildren(); b.classList.toggle('busto', !!LOOKS[who]); cara(line, false); $('who').hidden = !NAMES[who]; $('said').textContent = text; $('said').setAttribute('aria-label', text); }); $('bubble').hidden = true; line = null; mode = 'field'; hudField(); }
function stepTalk(dt) { const L = line; if (!L) return; const o = L.n | 0; L.n += dt * 48; if ((L.n | 0) > o && (L.n | 0) % 3 === 0 && L.n < L.text.length) snd.sfx('talk'); $('said').innerHTML = ''; $('said').append(L.text.slice(0, L.n | 0)); const g = document.createElement('i'); g.textContent = L.text.slice(L.n | 0); $('said').append(g); $('more').hidden = L.n < L.text.length; cara(L, L.n < L.text.length && (L.n / 5 | 0) % 2 === 0); if (inp.hit('a') || inp.hit('j')) { if (L.n < L.text.length) L.n = L.text.length; else { snd.sfx('ok'); line = null; L.done(); } } }
function placeBubble(cam) { const L = line; if (!L) return; const b = $('bubble'), e = [hero, ...mates].find(q => q.who === L.who) || field.ents.find(q => q.who === (WHO[L.who] || L.who)); let x = vw / 2, y = vh * .3; if (e) [x, y] = project(new THREE.Vector3(e.x, e.y + 2.15 * field.porte, e.z), cam); const w = b.offsetWidth, h = b.offsetHeight, X = Math.max(10, Math.min(vw - w - 10, x - w / 2)), Y = Math.max(54, Math.min(vh - h - 20, y - h - 14)); b.style.transform = `translate(${X}px,${Y}px)`; b.style.setProperty('--tip', Math.max(24, Math.min(w - 24, x - X)) + 'px'); }
let tt; function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

// ---------- batalha ----------
const nums = []; const HUD = {
  start(b) { $('rapido').innerHTML = Object.keys(ITEMS).map((id, i) => `<button data-i="${id}" aria-label="${ITEMS[id].name}">${icone(id)}<b></b><kbd class="kb">${i + 1}</kbd></button>`).join(''); $('party').innerHTML = b.units.filter(u => !u.team).map(u => `<div class="card" id="c_${u.id}"><span class="mug"></span><b>${NAMES[u.id]}</b><strong></strong><span class="bar hp"><i></i></span><span class="bar tp"><i></i></span><small></small>${u.id !== 'iara' ? '<span class="bar sp" title="Fôlego"><i></i></span>' : ''}</div>`).join(''); for (const u of b.units) if (!u.team) { u.cara = 'neutro'; $('c_' + u.id).firstChild.append(portrait(u.id)); } $('bossbar').hidden = !b.boss; if (b.boss) $('bossbar').firstElementChild.textContent = b.units.find(u => u.team).name; },
  update(b) { for (const q of $('rapido').children) { const n = b.items[q.dataset.i], d = !n || !b.serve(q.dataset.i); if (q.n !== n) q.children[1].textContent = q.n = n; if (q.disabled !== d) q.disabled = d; } for (const u of b.units) if (!u.team) { const c = $('c_' + u.id); if (!c) continue; c.querySelector('strong').textContent = Math.ceil(u.hp); const h = u.dead || u.hurt > 0 ? 'dor' : b.over && b.win ? 'feliz' : u.hp < u.max * .3 ? 'triste' : u.act ? 'bravo' : 'neutro'; if (h !== u.cara) { u.cara = h; c.firstChild.replaceChildren(portrait(u.id, h)); } c.querySelector('small').textContent = 'TP ' + Math.floor(u.tp); c.querySelector('.hp i').style.width = u.hp / u.max * 100 + '%'; c.querySelector('.tp i').style.width = u.tp / u.maxTp * 100 + '%'; const s = c.querySelector('.sp i'); if (s) s.style.width = u.sp + '%'; c.classList.toggle('low', u.hp < u.max * .3); c.classList.toggle('me', u === b.hero); } if (b.boss) { const u = b.units.find(u => u.team); $('bossbar').lastElementChild.firstElementChild.style.width = u.hp / u.max * 100 + '%'; } const c = $('combo'); c.hidden = b.combo < 2; c.firstElementChild.textContent = b.combo; },
  num(u, v, cls) { const e = document.createElement('span'); e.className = 'num ' + cls; e.textContent = v; $('nums').append(e); nums.push({ e, t: 0, x: u.x + (Math.random() - .5) * .8, y: u.y + u.fly + u.h + .1 }); },
  warn(u) { const e = document.createElement('span'); e.className = 'num warn'; e.textContent = '!'; $('nums').append(e); nums.push({ e, t: 0, x: u.x, y: u.y + u.fly + u.h + .35, still: 1 }); },
  label(s) { const a = $('art'); a.textContent = s; a.classList.remove('show'); void a.offsetWidth; a.classList.add('show'); },
};
$('rapido').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && battle && mode === 'battle') { e.preventDefault(); battle.use(b.dataset.i); } });
addEventListener('keydown', e => { const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0 && battle && mode === 'battle' && !e.repeat) battle.use(Object.keys(ITEMS)[i]); });
function stepNums(dt, cam) { for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.t += dt; if (n.t > .85 || !battle) { n.e.remove(); nums.splice(i, 1); continue; } const [x, y] = project(new THREE.Vector3(n.x, n.y + (n.still ? 0 : Math.sin(Math.min(1, n.t * 2.2) * 1.8) * .8), .5), cam); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; n.e.style.opacity = Math.min(1, (.85 - n.t) * 5); } }
async function desafio(e) { hero.moving = false; const m = MONS[e.who]; e.nao = 1; if (await ask(m.name, `Um adversário opcional, dos mais fortes da ilha. Ele tem ${m.hp} pontos de vida. Quer lutar?`, ['Lutar', 'Agora não']) === 0) fight(e); }
async function fight(e) {
  if (busy) return; busy = true; hero.moving = false; if (e.boss) { busy = false; await talk({ norte: 'chefe_norte', sol: 'chefe_sol' }[e.gone] || 'chefe'); busy = true; } mode = 'cut'; const before = structuredClone({ party: S.party, items: S.items });
  snd.sfx('enter'); $('swipe').className = 'go'; await wait(calm ? 150 : 520); battle = new Battle({ party: S.party, items: S.items, foes: e.foes, lead: S.lead, bless: { thor: S.flags.norte, isis: S.flags.sol }, theme: field.def.arena || (field.def.world ? (c => c > .3 ? 'norte' : c < -.3 ? 'sol' : 'mundo')(field.climate(hero.x, hero.z)) : 'mundo'), hud: HUD, calm, boss: e.boss || e.fixo, fuga: e.fixo, dif: S.dif, onEnd: b => endFight(b, e, before) });
  document.body.classList.add('fighting'); snd.play(e.boss || e.fixo ? 'chefe' : 'luta'); mode = 'battle'; HUD.label(e.foes.map(f => MONS[f].name).filter((v, i, a) => a.indexOf(v) === i).join(' e ')); $('swipe').className = 'out'; busy = false; for (const k in hits) hits[k] = 0;
}
async function leaveFight() { await fade(true); wipe(battle.scene); battle = null; document.body.classList.remove('fighting'); $('bossbar').hidden = $('combo').hidden = true; snd.play(field.def.music); safe = 2; mode = 'field'; }
async function endFight(b, e, before) {
  mode = 'cut';
  if (b.fled) { await leaveFight(); await fade(false); return; }
  if (!b.win) { panel('O grupo caiu', `<p>A maré recuou, mas a história não acabou.</p><p class="dica">${S.dif && e.tentou ? 'Está difícil? Em Menu, Opções, dá para baixar a dificuldade.' : 'Segure Defesa quando aparecer o ! em cima do inimigo.'}</p>`, [['Tentar de novo', async () => { shut(); S.party = before.party; S.items = before.items; for (const k of team()) { const p = S.party[k]; p.hp = Math.max(p.hp, stats(k, p.lv, p).hp * .6 | 0); } await leaveFight(); await fade(false); e.tentou = 1; fight(e); }], ['Voltar ao último ponto salvo', async () => { shut(); await leaveFight(); load(); enter(S.map, [S.x, S.z]); }]], null); return; }
  const G = DIF[S.dif].ganho, xp = Math.round(e.foes.reduce((a, f) => a + MONS[f].xp, 0) * G), gold = Math.round(e.foes.reduce((a, f) => a + MONS[f].gold, 0) * G), ups = {}, avisos = []; S.gold += gold;
  for (const f of e.foes) { if (!S.vistos[f]) avisos.push(`Nova ficha em Criaturas: ${MONS[f].name}.`); S.vistos[f] = (S.vistos[f] || 0) + 1; }
  for (const k of team()) { const p = S.party[k]; p.xp += xp; while (p.xp >= need(p.lv)) { p.xp -= need(p.lv); p.lv++; const s = stats(k, p.lv, p); p.hp = s.hp; p.tp = s.tp; ups[k] = `Subiu para o nível ${p.lv}!`; if (ARTS[k] && p.lv === 3) avisos.push(`${NAMES[k]} aprendeu ${ARTS[k].d.name}!`); } if (!ups[k]) p.tp = Math.min(stats(k, p.lv, p).tp, p.tp + 8); }
  if (Math.random() < .35) { const id = Math.random() < .7 ? 'gelM' : 'gelL'; S.items[id]++; avisos.push(`Encontrou 1 ${ITEMS[id].name}.`); } if (e.gone) S.flags[e.gone] = 1; if (e.fixo && PREMIOS[e.who]) { ganha(S, PREMIOS[e.who]); avisos.push(`Prêmio: ${EQ[PREMIOS[e.who]].nome} (${efeito(EQ[PREMIOS[e.who]])}). Está na sua bolsa.`); } avisos.push(...pagaCacas(S)); if (e.fixo && vencidos(S) === 6) { S.gold += 3000; S.items.gelG += 5; avisos.push('Os seis grandes adversários caíram! Areluz te deve 3000 de ouro e 5 Géis dourados.'); }
  panel('Vitória', vitoria({ S, team: team(), xp, gold, best: b.best, ups, avisos }), [['Continuar', async () => { shut(); await leaveFight(); field.scene.remove(e.spr); field.ents.splice(field.ents.indexOf(e), 1); await fade(false); if (e.boss) await talk({ norte: 'venceu_norte', sol: 'venceu_sol' }[e.gone] || 'venceu'); hudField(); save(); }]], null); if (Object.keys(ups).length) snd.sfx('chest');
}

// ---------- painéis ----------
let closer = null; for (const k in ENFEITES) document.documentElement.style.setProperty('--e-' + k, `url(${ENFEITES[k]})`);
function panel(title, html, acts = [], onClose, tabs = '', op = {}) { const p = $('panel'); p.hidden = false; p.classList.toggle('grande', !!tabs || !!op.loja); p.classList.toggle('loja', !!op.loja); $('psub').textContent = op.fala || ''; $('emblema').className = op.loja ? 'bolsa' : ''; $('ptabs').innerHTML = tabs; $('ptabs').hidden = !tabs; $('ptitle').textContent = title; $('pbody').innerHTML = html; enfeita($('pbody')); const a = $('pacts'); a.replaceChildren(...acts.map(([t, f, off]) => { const b = document.createElement('button'); b.textContent = t; b.disabled = !!off; b.onclick = () => { snd.sfx('ok'); f(); }; return b; })); closer = onClose; $('close').hidden = !onClose; if (!tabs && !op.loja) (a.firstChild || $('close')).focus({ preventScroll: true }); held.clear(); }
function shut() { $('panel').hidden = true; for (const k in hits) hits[k] = 0; closer = null; document.activeElement?.blur(); }
$('close').onclick = () => closer?.();
const back = () => { shut(); mode = battle ? 'battle' : 'field'; };
const MINI = {};
/** desenha retratos e criaturas nos espaços marcados */
function enfeita(root) {
  for (const e of root.querySelectorAll('[data-cara]')) e.replaceChildren(portrait(e.dataset.cara, e.dataset.h || 'neutro'));
  for (const e of root.querySelectorAll('[data-fera]')) { const id = e.dataset.fera; if (!temFera(id)) continue; const f = MINI[id] ||= corpoFera(id, 'i0').c, c = document.createElement('canvas'), T = 144, z = Math.min(T / f.width, T / f.height) * 1.08; c.width = c.height = T; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(f, (T - f.width * z) / 2, (T - f.height * z) / 2, f.width * z, f.height * z); e.replaceChildren(c); }
}
const tela0 = { aba: 'grupo', quem: null, fera: null }; let agora = null;
/** fora da luta: o item faria diferença? */
const serve = id => { const i = ITEMS[id]; return battle ? battle.serve(id) : team().some(k => { const p = S.party[k], s = stats(k, p.lv, p); return (i.hp && p.hp < s.hp) || (i.tp && p.tp < s.tp); }); };
function menu(a) {
  if (mode !== 'menu') tela0.vaga = null;
  mode = 'menu'; agora = 'menu'; if (typeof a === 'string') tela0.aba = a; if (battle && !['itens', 'golpes', 'opcoes'].includes(tela0.aba)) tela0.aba = 'itens'; const t = team(); if (!t.includes(tela0.quem)) tela0.quem = battle ? battle.hero.id : S.lead;
  const c = { S, team: t, aba: tela0.aba, quem: tela0.quem, fera: tela0.fera, vaga: tela0.vaga, luta: !!battle, itens: battle ? battle.items : S.items, serve, som: !snd.muted, touch };
  panel(battle ? 'Pausa' : 'Menu', aba(c), battle ? [['Voltar à luta', back], ...(!battle.over && (!battle.boss || battle.fuga) ? [['Fugir', () => { battle.flee(); back(); }]] : [])] : [], back, abas(c));
}
let venda = null; function shop(nome, fala, teto) { venda = { nome, fala, teto, sec: 'itens' }; verLoja(); }
function verLoja() { mode = 'menu'; agora = 'loja'; const f = ['arma', 'veste', 'escudo'].includes(venda.sec) && venda.teto < 999; panel(f ? 'Barraca do Ferreiro' : venda.nome, loja({ S, team: team(), ...venda }), [], back, '', { fala: venda.fala, loja: 1 }); }
/** HP e TP não passam do máximo depois de trocar de peça */
function ajusta() { for (const k of team()) { const p = S.party[k], s = stats(k, p.lv, p); p.hp = Math.min(p.hp, s.hp); p.tp = Math.min(p.tp, s.tp); } }
const caixa = () => { const y = $('pbody').scrollTop; snd.sfx('chest'); save(); verLoja(); $('pbody').scrollTop = y; };
const AC = {
  aba(v) { tela0.fera = tela0.vaga = null; menu(v); $('pbody').scrollTop = 0; }, quem(v) { tela0.quem = v; menu(); }, fera(v) { tela0.fera = v; const y = $('pbody').scrollTop; menu(); $('pbody').scrollTop = y; },
  lider(v) { setLead(v); menu(); }, dif(v) { S.dif = +v; save(); menu(); }, som(v) { snd.mute(v === '0'); menu(); }, salvar() { save(); toast('Jogo salvo'); }, titulo() { save(); irTitulo(); },
  usar(v) { if (!serve(v)) return; if (battle) { battle.use(v); back(); return; } const i = ITEMS[v]; S.items[v]--; for (const k of team()) { const p = S.party[k], s = stats(k, p.lv, p); if (i.hp) p.hp = Math.min(s.hp, p.hp + s.hp * i.hp | 0); if (i.tp) p.tp = Math.min(s.tp, p.tp + s.tp * i.tp | 0); } snd.sfx('heal'); save(); menu(); },
  sec(v) { venda.sec = v; venda.prova = null; verLoja(); $('pbody').scrollTop = 0; }, comprar(v) { S.gold -= ITEMS[v].price; S.items[v]++; caixa(); }, levar(v) { S.gold -= EQ[v].preco; ganha(S, v); if (EQ[v].quem) veste(S, EQ[v].quem, v); else venda.prova = v; caixa(); toast(EQ[v].quem ? `${NAMES[EQ[v].quem]} equipou ${EQ[v].nome}` : `${EQ[v].nome} é sua!`); },
  testar(v) { if (EQ[v].quem) { veste(S, EQ[v].quem, v); caixa(); } else { venda.prova = v; verLoja(); } }, provar(v) { const [k, id] = v.split(':'); veste(S, k, id); venda.prova = null; ajusta(); caixa(); toast(`${NAMES[k]} equipou ${EQ[id].nome}`); }, vender(v) { S.gold += metade(v); if (!--S.bolsa[v]) delete S.bolsa[v]; caixa(); },
  vaga(v) { tela0.vaga = v; menu(); $('pbody').scrollTop = 0; }, por(v) { const [k, , id] = v.split(':'); veste(S, k, id); tela0.vaga = null; ajusta(); snd.sfx('chest'); save(); menu(); }, tirar(v) { const [k, t] = v.split(':'); tira(S, k, t); ajusta(); save(); menu(); }, otimo() { otimiza(S, team()); ajusta(); snd.sfx('chest'); save(); menu(); toast('Todos com o melhor da bolsa'); },
};
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, v } = b.dataset; if (['aba', 'quem', 'fera', 'sec', 'vaga', 'dif', 'som', 'lider', 'testar'].includes(a)) snd.sfx('ok'); AC[a](v); if (!$('panel').hidden) [...$('panel').querySelectorAll('[data-a]')].find(q => q.dataset.a === a && q.dataset.v === v && !q.disabled)?.focus({ preventScroll: true }); });
async function irTitulo() { shut(); mode = 'cut'; await fade(true); wipe(field.scene); hero = null; mates = []; S = { ...S, flags: { ...S.flags, fim: 1 } }; field = new Field('mundo', S); yaw = 0; document.body.classList.remove('playing'); $('goal').hidden = $('mini').hidden = dirMsg.hidden = true; snd.play(null); botoesTitulo(); $('title').hidden = false; mode = 'title'; await fade(false); }
/** resumo do jogo salvo na tela de título */
function botoesTitulo() { let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch { } const ok = !!(d?.party && MAPS[d.map]); $('cont').hidden = !ok; $('resumo').textContent = ok ? `Jogo salvo: ${NAMES[d.lead || 'teo']}, nível ${d.party[d.lead || 'teo'].lv}, em ${MAPS[d.map].name}, ${hora(d.time || 0)} de jogo` : ''; $('new').textContent = 'Novo jogo'; delete $('new').dataset.certo; (ok ? $('cont') : $('new')).focus({ preventScroll: true }); }
function ending() { mode = 'menu'; panel('As três centelhas', '<p>O farol voltou a girar sobre Areluz. Thor brinda no Norte, Rá navega em paz no Egito.</p><p>Mas, muito longe, um lobo levantou a cabeça e viu a luz.</p><p>Você pode continuar explorando.</p>', [['Continuar explorando', back]], back); }

// ---------- início ----------
function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.party && MAPS[d.map]) { const n = fresh(); S = { ...n, premiado: 0, ...d, party: { ...n.party, ...d.party } }; const o = converte(S); if (o) setTimeout(() => toast(`A forja virou loja de equipamentos: ${o} de ouro devolvidos`), 1500); return true; } } catch { } return false; }
async function begin(cont) { if (mode !== 'title') return; snd.start(); if (cont) load(); else S = fresh(); mode = 'cut'; await fade(true); $('title').hidden = true; document.body.classList.add('playing'); await enter(S.map, [S.x, S.z], true); if (!cont) talk('intro'); }
$('new').onclick = () => { const b = $('new'); if (!$('cont').hidden && !b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Apagar o salvo e começar'; return; } begin(false); }; $('cont').onclick = () => begin(true); $('mbtn').onclick = () => { if (mode === 'field' || mode === 'battle') menu(); };
const dirMsg = $('hint'), bA = document.querySelector('#pad .a'), botaoA = t => { if (bA.textContent !== t) { bA.textContent = t; bA.classList.toggle('longo', t.length > 1); } }; let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const ms = Math.max(0, now - last), dt = Math.min(.05, ms / 1000); last = now; if (ms < 400) pace(ms); step(dt); trabalha();
}
function step(dt) {
  clock += dt; poll(); S.time += dt; let cam;
  if (mode === 'title') { yaw += calm ? 0 : dt * .05; const t = clock * .06; per.aspect = vw / vh; per.fov = vw < vh ? 62 : 44; per.position.set(-23 + Math.sin(yaw + .6) * 11, 7.4, 14.5 + Math.cos(yaw + .6) * 11); per.lookAt(-23, vw < vh ? 1.5 : 3, 14.5); per.updateProjectionMatrix(); field.update(dt, clock, { x: -23, y: 1, z: 14 }); HERO.value.set(0, -999, 0); post.render(field.scene, per, HERO.at.set(-23, 2, 14.5), clock, field.def.grade); return; }
  if (mode === 'field' && !busy) stepField(dt); else if (mode === 'talk') stepTalk(dt);
  if (battle) { if (mode === 'battle') { if (inp.hit('m')) menu(); else battle.update(dt, inp); } else if (mode === 'cut') battle.animate(dt); cam = battle.view(vw / vh, vw < vh); HERO.value.set(0, -999, 0); post.render(battle.scene, cam, HERO.at.set(cam.position.x, 1, 0), clock, battle.scene.userData.grade); stepNums(dt, cam); dirMsg.hidden = true; botaoA('Atacar'); }
  else if (field && hero) { cam = fieldCam(); field.update(mode === 'menu' ? 0 : dt, clock, hero); HERO.value.set(hero.x, hero.y + .95 * field.porte, hero.z); post.render(field.scene, cam, HERO.at.copy(HERO.value), clock, field.def.grade); stepNums(dt, cam); placeBubble(cam); const on = mode === 'field' && !busy && nearObj; dirMsg.hidden = !on; botaoA(on ? VERB[nearObj.t].split(' ')[0] : 'A'); if (on) { const q = nearObj.ent || nearObj, [x, y] = project(new THREE.Vector3(q.x, q.y + (nearObj.ent ? 2.4 * field.porte : 2.4), q.z), cam); dirMsg.textContent = VERB[nearObj.t]; dirMsg.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } if (field.mini) { const g = $('mini').getContext('2d'); g.drawImage(field.mini, 0, 0); const P = (x, z, c, r) => { const X = (x / .9 + 48) * 2, Y = (z / .9 + 48) * 2; g.fillStyle = '#132a3a'; g.beginPath(); g.arc(X, Y, r + 2, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }; for (const p of field.def.places) P(p.x, p.z, p.color || '#5fe3ee', 5); for (const e of field.ents) if (e.fixo) P(e.x, e.z, '#b06bff', 3.5); const D = field.def.places.find(p => p.to === destino(S.flags)); if (D) { const X = (D.x / .9 + 48) * 2, Y = (D.z / .9 + 48) * 2, k = clock * 1.2 % 1; g.strokeStyle = '#ffc53d'; g.globalAlpha = 1 - k * .8; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 7 + k * 13, 0, 7); g.stroke(); g.globalAlpha = 1; } P(hero.x, hero.z, '#ff5a4a', 5); } }
  for (const k in hits) if (hits[k] > 0 && mode !== 'battle') hits[k]--;
}
folha.then(() => {
field = new Field('mundo', S); S.flags.fim = 1; 
for (const id of IDS) { const c = tela(ilustrado(id) ? corpo(id, 'idle', 0, 0) : personArt(id, 'idle')); if (ilustrado(id)) c.style.cssText = `width:${c.width / razao(id)}px;image-rendering:auto`; $('herois').append(c); }; $('load').hidden = true; $('choices').hidden = false; botoesTitulo(); requestAnimationFrame(frame);
window.claude?.hot?.snapshot?.(() => mode === 'title' ? null : S);
window.jogo = { get S() { return S; }, get mode() { return mode; }, get battle() { return battle; }, get hero() { return hero; }, get field() { return field; }, enter, fight, held, press, step, recruit, setLead, get info() { return R.info.render; } };
});
