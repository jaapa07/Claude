// ===== Núcleo do jogo: cena, câmera, entrada, lógica de combate, IA, progressão e salvamento =====
const SAVE_KEY = 'ecosAurora.save.v1';
const LIGHTING = {
  vila: { hemi: ['#ffffff', '#8a7a5a', 0.62], sun: ['#fff4dc', 0.62] },
  prado: { hemi: ['#ffffff', '#7a8a5a', 0.6], sun: ['#fff4dc', 0.62] },
  bosque: { hemi: ['#d8ffe0', '#3a4a2a', 0.58], sun: ['#ffe8b0', 0.55] },
  praia: { hemi: ['#ffffff', '#9a8a6a', 0.62], sun: ['#ffffff', 0.6] },
  dunas: { hemi: ['#fff0d8', '#8a5a3a', 0.6], sun: ['#ffd8a0', 0.62] },
  caverna: { hemi: ['#6a7aaa', '#1a1a2a', 0.42], sun: ['#8a9aff', 0.22], playerLight: 1.4 },
  pico: { hemi: ['#ffffff', '#8a9ab0', 0.62], sun: ['#ffffff', 0.55] },
  ruinas: { hemi: ['#b89ad8', '#2a1a3a', 0.5], sun: ['#ff9ac8', 0.42], playerLight: 0.8 },
};
const G = {
  p: null, D: null, map: null, hero: null, mobs: [], drops: [], npcs: [], buffs: [], cooldowns: {},
  yaw: 0.55, pitch: 0.92, dist: 20, now: 0, running: false, paused: false,
  mouse: { x: 0, y: 0, nx: 0, ny: 0, down: false, rdown: false, lastX: 0 }, hover: null, targeting: null,
  timers: [], path: null, action: null, atkCd: 0, casting: null, regenT: 0, saveT: 0, respawnQ: [], portalLock: 0,
  init() {
    const canvas = document.getElementById('game');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#7a8a5a', 0.95); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff4dc', 0.95); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 80;
    this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.plight = new THREE.PointLight('#ffe8c0', 0, 12, 1.5); this.scene.add(this.plight);
    this.fx = new FXManager(this.scene);
    this.raycaster = new THREE.Raycaster();
    this.aim = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    this.aim.rotation.x = -Math.PI / 2; this.aim.visible = false; this.scene.add(this.aim);
    window.addEventListener('resize', () => this.resize()); this.resize();
    this.bindInput();
    let last = performance.now();
    const loop = (t) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (this.running && !this.paused) this.update(dt);
      if (this.map) this.renderer.render(this.scene, this.camera);
    };
    requestAnimationFrame(loop);
  },
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  },
  // ---------------- início / mapas ----------------
  start(p) {
    this.p = p; this.buffs = []; this.cooldowns = {};
    if (this.hero) this.hero.dispose();
    this.hero = new HeroEntity(this.scene, this.heroLook());
    this.recalc();
    Audio.setMusic(p.opts.music); Audio.setSfx(p.opts.sfx);
    this.loadMap(p.map, { x: p.x, z: p.z });
    this.running = true;
    UI.onStart();
    if (p.statPts > 0 && p.baseLv === 1 && p.exp === 0) UI.log('Dica: você tem pontos de atributo para distribuir. Abra a janela de Status (tecla C).', 'tip');
  },
  heroLook() {
    const p = this.p, w = p.equip.weapon ? ITEMS[p.equip.weapon.id] : null, h = p.equip.head ? ITEMS[p.equip.head.id] : null;
    return { outfit: p.cls, hair: p.look.hair, hairStyle: p.look.hairStyle, skin: p.look.skin, eye: p.look.eye, hat: h ? h.hat : null, weapon: w ? w.wtype : null, weaponColor: w && w.icon.c ? w.icon.c : null };
  },
  loadMap(id, at, fromId) {
    const p = this.p;
    UI.fade(true);
    if (this.map) { this.scene.remove(this.map.group); this.map.dispose(); }
    for (const m of this.mobs) m.dispose(); for (const d of this.drops) d.dispose(); for (const n of this.npcs) n.ent.dispose();
    this.mobs = []; this.drops = []; this.npcs = []; this.respawnQ = []; this.timers = []; this.fx.clear();
    this.action = null; this.path = null; this.casting = null; this.targeting = null; this.endCast();
    const map = new GameMap(id); this.map = map; this.scene.add(map.group);
    const d = map.def;
    this.scene.background = new THREE.Color(d.sky);
    this.scene.fog = new THREE.Fog(d.sky, d.fog[0], d.fog[1]);
    const L = LIGHTING[id] || LIGHTING.vila;
    this.hemi.color.set(L.hemi[0]); this.hemi.groundColor.set(L.hemi[1]); this.hemi.intensity = L.hemi[2];
    this.sun.color.set(L.sun[0]); this.sun.intensity = L.sun[1];
    this.plight.intensity = L.playerLight || 0;
    // posição
    let pos = at;
    if (fromId) { const back = map.portals.find((q) => q.to === fromId) || map.portals[0]; const inward = { E: [-2.5, 0], W: [2.5, 0], N: [0, 2.5], S: [0, -2.5] }[back.side]; pos = { x: back.x + 0.5 + inward[0], z: back.z + 0.5 + inward[1] }; this.portalLock = 1.2; }
    if (!pos || map.blocked(pos.x, pos.z)) { const c = map.portals[0]; const inward = { E: [-2.5, 0], W: [2.5, 0], N: [0, 2.5], S: [0, -2.5] }[c.side]; pos = d.town ? { x: map.W / 2, z: map.H / 2 + 4 } : { x: c.x + 0.5 + inward[0], z: c.z + 0.5 + inward[1] }; }
    this.hero.pos.set(pos.x, 0, pos.z);
    p.map = id; p.x = pos.x; p.z = pos.z;
    if (!p.visited.includes(id)) p.visited.push(id);
    // NPCs
    if (d.town) this.spawnNpcs();
    // monstros
    for (const [mid, n] of d.spawns) for (let i = 0; i < n; i++) { const s = map.randomSpawn(pos, 8); this.spawnMob(mid, s.x, s.z); }
    if (d.boss && (p.bossTimers[id] || 0) <= p.playTime) this.respawnQ.push({ id: d.boss, t: 8, boss: true });
    Audio.play(d.music);
    UI.onMap(map);
    this.updateCamera(1);
    setTimeout(() => UI.fade(false), 60);
    UI.banner(d.n, d.town ? 'Zona segura' : `Nível recomendado ${d.lv}`);
    this.save();
  },
  after(sec, fn) { this.timers.push({ t: this.now + sec, fn }); },
  spawnMob(id, x, z) { const m = new MobEntity(this.scene, id, x, z); this.mobs.push(m); m.update(0, this.map, this.now); return m; },
  spawnNpcs() {
    const cx = this.map.W / 2, cz = this.map.H / 2;
    const list = [
      { id: 'loja', n: 'Mercadora Lina', x: cx - 5.5, z: cz - 4.5, look: { outfit: 'mercador', hair: '#d84a3a', hairStyle: 3, skin: '#ffe0c8', hat: 'laco', weapon: null } },
      { id: 'ferreiro', n: 'Ferreiro Bruno', x: cx + 5.5, z: cz - 4.5, look: { outfit: 'ferreiro', hair: '#3a2a22', hairStyle: 1, skin: '#d8a078', hat: 'bandana', weapon: 'maca', weaponColor: '#8a8a9a' } },
      { id: 'mestre', n: 'Mestre Orion', x: cx, z: cz - 6.5, look: { outfit: 'mestre', hair: '#f0f0f0', hairStyle: 2, skin: '#f2c8a0', hat: 'bruxo', weapon: 'cajado', weaponColor: '#ffd36b', beard: true } },
      { id: 'cura', n: 'Curandeira Mel', x: cx - 6.5, z: cz + 3.5, look: { outfit: 'curandeira', hair: '#e88ab8', hairStyle: 4, skin: '#ffe0c8', hat: 'flores', weapon: null } },
      { id: 'portais', n: 'Guia dos Portais', x: cx + 6.5, z: cz + 3.5, look: { outfit: 'guia', hair: '#5a7ad6', hairStyle: 2, skin: '#a8704a', hat: 'tiaraGelo', weapon: 'cajado', weaponColor: '#8fe8ff' } },
      { id: 'quadro', n: 'Quadro de Caçadas', x: cx + 1.5, z: cz + 6.5, look: { outfit: 'aprendiz', hair: '#8a4a2a', hairStyle: 0, skin: '#f2c8a0', hat: 'palha', weapon: 'espada' } },
    ];
    for (const n of list) {
      const ent = new HeroEntity(this.scene, n.look, true); ent.pos.set(n.x, 0, n.z);
      this.map.block[this.map.ti(Math.floor(n.x), Math.floor(n.z))] = 1;
      this.npcs.push({ ...n, ent });
    }
  },
  // ---------------- atributos ----------------
  recalc() {
    const p = this.p; const old = this.D;
    this.D = calcStats(p, this.buffs);
    p.hp = Math.min(p.hp, this.D.maxHp); p.sp = Math.min(p.sp, this.D.maxSp);
    if (this.hero) this.hero.setLook(this.heroLook());
    UI.dirty = true;
  },
  // ---------------- entrada ----------------
  bindInput() {
    const c = document.getElementById('game');
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('mousemove', (e) => {
      const m = this.mouse;
      if (m.rdown) { this.yaw -= (e.clientX - m.lastX) * 0.008; this.pitch = clamp(this.pitch + (e.clientY - m.lastY) * 0.004, 0.55, 1.25); }
      m.lastX = e.clientX; m.lastY = e.clientY;
      m.x = e.clientX; m.y = e.clientY; m.nx = (e.clientX / window.innerWidth) * 2 - 1; m.ny = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    c.addEventListener('mousedown', (e) => {
      Audio.init(); if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume();
      const m = this.mouse; m.lastX = e.clientX; m.lastY = e.clientY;
      if (!this.running || this.paused) return;
      if (e.button === 2) { if (this.targeting) { this.targeting = null; this.aim.visible = false; return; } m.rdown = true; return; }
      if (e.button !== 0) return;
      m.down = true; m.holdT = 0;
      this.onLeftClick();
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 2) this.mouse.rdown = false; if (e.button === 0) this.mouse.down = false; });
    c.addEventListener('wheel', (e) => { this.dist = clamp(this.dist + Math.sign(e.deltaY) * 1.5, 9, 34); e.preventDefault(); }, { passive: false });
    window.addEventListener('keydown', (e) => {
      if (!this.running) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      Audio.init();
      const k = e.key.toLowerCase();
      if (k === 'escape') { if (this.targeting) { this.targeting = null; this.aim.visible = false; } else if (this.casting) this.cancelCast(); else UI.closeAll(); return; }
      if (this.paused || this.p.dead) return;
      if (k >= '1' && k <= '9') { if (UI.hoverAssign(+k - 1)) return; this.useHotbar(+k - 1); return; }
      if (k === 'q') this.yaw += 0.3; if (k === 'e') this.yaw -= 0.3;
      if (k === 'c' || (e.altKey && k === 'a')) UI.toggle('status');
      if (k === 'i') UI.toggle('inv');
      if (k === 'k' || (e.altKey && k === 's')) UI.toggle('skills');
      if (k === 'm') UI.toggle('worldmap');
      if (k === 'j') UI.toggle('quests');
      if (k === 'o') UI.toggle('options');
      if (k === 'x' || k === 'insert') this.toggleSit();
      if (k === ' ' || k === 'tab') { e.preventDefault(); this.attackNearest(); }
      if (e.altKey) e.preventDefault();
    });
  },
  screenOf(v) { const p = v.clone().project(this.camera); return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, z: p.z }; },
  pickEntity() {
    const m = this.mouse; let best = null, bd = 1e9;
    const test = (kind, ent, pos, h, w) => {
      const base = this.screenOf(pos), top = this.screenOf(pos.clone().add(new THREE.Vector3(0, h, 0)));
      if (base.z > 1) return;
      const sh = Math.max(24, base.y - top.y), sw = Math.max(24, sh * w);
      const cx = base.x, cy = base.y - sh / 2;
      if (Math.abs(m.x - cx) < sw / 2 && Math.abs(m.y - cy) < sh / 2) {
        const d = Math.hypot(m.x - cx, m.y - cy) - (kind === 'mob' ? 40 : kind === 'drop' ? 30 : 0);
        if (d < bd) { bd = d; best = { kind, ent }; }
      }
    };
    for (const mob of this.mobs) if (!mob.dead) test('mob', mob, mob.sprite.position, mob.h * 0.95, Math.min(1.1, mob.w / mob.h) * 0.8);
    for (const n of this.npcs) test('npc', n, n.ent.sprite.position, 1.9, 0.6);
    for (const d of this.drops) test('drop', d, d.sprite.position, 0.6, 1);
    return best;
  },
  groundPoint() {
    this.raycaster.setFromCamera({ x: this.mouse.nx, y: this.mouse.ny }, this.camera);
    const hit = this.raycaster.intersectObject(this.map.terrain, false)[0];
    return hit ? hit.point : null;
  },
  onLeftClick() {
    const p = this.p; if (p.dead) return;
    const hov = this.pickEntity();
    if (this.targeting) {
      const t = this.targeting;
      if (t.unit) { if (hov && hov.kind === 'mob') { this.targeting = null; this.aim.visible = false; this.trySkill(t.id, hov.ent); } else UI.log('Escolha um monstro como alvo.', 'warn'); return; }
      const gp = this.groundPoint(); if (gp) { this.targeting = null; this.aim.visible = false; this.trySkill(t.id, null, gp); }
      return;
    }
    if (this.casting) return;
    if (this.hero.sitting) this.toggleSit();
    if (hov) {
      if (hov.kind === 'mob') { this.action = { type: 'attack', target: hov.ent }; this.mouse.down = false; return; }
      if (hov.kind === 'npc') { this.action = { type: 'npc', npc: hov.ent }; this.walkTo(hov.ent.x, hov.ent.z); this.mouse.down = false; return; }
      if (hov.kind === 'drop') { this.action = { type: 'pick', drop: hov.ent }; this.walkTo(hov.ent.pos.x, hov.ent.pos.z); this.mouse.down = false; return; }
    }
    const gp = this.groundPoint();
    if (gp) { this.action = null; this.walkTo(gp.x, gp.z); this.fx.marker(gp); }
  },
  walkTo(x, z) {
    const h = this.hero.pos;
    if (this.map.lineFree(h.x, h.z, x, z) && !this.map.blocked(x, z)) { this.path = [[x, z]]; return true; }
    const path = this.map.findPath(h.x, h.z, x, z);
    this.path = path && path.length ? path : null;
    return !!this.path;
  },
  toggleSit() {
    if (this.p.dead || this.casting) return;
    this.hero.sitting = !this.hero.sitting; this.path = null; this.action = null;
    UI.log(this.hero.sitting ? 'Você sentou para descansar (regeneração dobrada).' : 'Você se levantou.', 'sys');
  },
  attackNearest() {
    const h = this.hero.pos;
    const list = this.mobs.filter((m) => !m.dead).map((m) => ({ m, d: Math.hypot(m.pos.x - h.x, m.pos.z - h.z) })).filter((o) => o.d < 14).sort((a, b) => a.d - b.d);
    for (const { m } of list.slice(0, 6)) {
      if (!this.map.lineFree(h.x, h.z, m.pos.x, m.pos.z)) { const path = this.map.findPath(h.x, h.z, m.pos.x, m.pos.z, 3000); if (!path) continue; let len = 0, px = h.x, pz = h.z; for (const [x, z] of path) { len += Math.hypot(x - px, z - pz); px = x; pz = z; } if (len > 22) continue; }
      if (this.hero.sitting) this.toggleSit(); this.action = { type: 'attack', target: m }; return true;
    }
    return false;
  },
  // ---------------- hotbar / habilidades ----------------
  useHotbar(i) {
    const s = this.p.hotbar[i]; if (!s) return;
    if (s.kind === 'item') { const e = this.p.inv.find((e) => e.id === s.id); if (e) this.useItem(e); else UI.log('Você não tem ' + ITEMS[s.id].n + '.', 'warn'); }
    else this.trySkill(s.id);
  },
  skillLv(id) { return this.p.skills[id] || 0; },
  trySkill(id, target, point) {
    const p = this.p, sk = SKILLS[id], lv = this.skillLv(id);
    if (!sk || lv <= 0 || sk.type === 'passive') return;
    if (this.casting) return;
    if ((this.cooldowns[id] || 0) > this.now) return;
    if (p.sp < sk.sp(lv)) { UI.log('SP insuficiente.', 'warn'); UI.float(this.hero.pos, 'SP!', 'sp'); return; }
    const needBow = (sk.type === 'ranged' || sk.type === 'line' || (id === 'chuvaFlechas'));
    if (needBow && this.D.wtype !== 'arco') { UI.log('Essa habilidade requer um arco equipado.', 'warn'); return; }
    if (this.hero.sitting) this.toggleSit();
    const unitTypes = ['melee', 'bolt', 'ranged', 'line', 'dash'];
    if (unitTypes.includes(sk.type) && !target) {
      const hov = this.pickEntity();
      if (hov && hov.kind === 'mob') target = hov.ent;
      else if (this.action && this.action.type === 'attack' && !this.action.target.dead) target = this.action.target;
      else { this.targeting = { id, unit: true }; UI.log(`${sk.n}: clique em um monstro.`, 'sys'); return; }
    }
    if (sk.type === 'aoeTarget' && !point && !target) {
      const hov = this.pickEntity();
      if (hov && hov.kind === 'mob') target = hov.ent;
      else { this.targeting = { id, unit: false, radius: sk.radius(lv) }; return; }
    }
    if (target && sk.type === 'aoeTarget') point = target.pos.clone();
    this.action = { type: 'skill', id, lv, target, point };
  },
  skillRange(sk) {
    if (sk.type === 'melee' || sk.type === 'dash') return sk.type === 'dash' ? sk.range(this.skillLv('investida')) : Math.max(1.6, this.D.wtype === 'arco' ? 1.6 : this.D.range);
    if (sk.type === 'ranged' || sk.type === 'line') return this.D.range;
    if (sk.type === 'chuvaFlechas' || sk.physical) return this.D.range + 1;
    return sk.range || 9;
  },
  beginCast(a) {
    const sk = SKILLS[a.id], lv = a.lv;
    const ct = sk.cast(lv) * this.D.castMul;
    this.path = null;
    if (a.target) this.hero.face(a.target.pos.x - this.hero.pos.x, a.target.pos.z - this.hero.pos.z, this.yaw);
    if (ct <= 0.05) { this.execSkill(a); return; }
    const color = sk.elem ? ELEM[sk.elem].c : '#ffffff';
    const circle = this.fx.castCircle(color, sk.magic ? 2 : 1.4); circle.follow = this.hero.pos;
    this.casting = { a, t: 0, total: ct, circle };
    UI.castBar(sk.n, 0);
  },
  endCast() { if (this.casting && this.casting.circle) this.casting.circle.kill = true; this.casting = null; UI.castBar(null); },
  cancelCast() { this.endCast(); UI.log('Conjuração cancelada.', 'sys'); },
  execSkill(a) {
    const p = this.p, sk = SKILLS[a.id], lv = a.lv, D = this.D, hp = this.hero.pos;
    if (a.target && a.target.dead && sk.type !== 'aoeTarget') { this.endCast(); return; }
    p.sp -= sk.sp(lv); this.cooldowns[a.id] = this.now + (sk.cd || 0.3);
    this.hero.atkT = 0.3;
    const from = new THREE.Vector3(hp.x, hp.y + 1.1, hp.z);
    const elem = sk.elem;
    switch (sk.type) {
      case 'heal': {
        const v = Math.floor(sk.heal(lv, p)); p.hp = Math.min(D.maxHp, p.hp + v);
        UI.float(hp, '+' + v, 'heal'); this.fx.pillar(hp, '#9bffb0', 3, 0.8, 0.7); this.fx.burst({ x: hp.x, y: hp.y + 0.6, z: hp.z }, '#c8ffd0', 18, 1.2, 0.9, 0.3, 2); Audio.fx('heal');
        break;
      }
      case 'buff': {
        this.buffs = this.buffs.filter((b) => b.id !== a.id);
        this.buffs.push({ id: a.id, n: sk.n, until: this.now + sk.dur(lv), fx: sk.buff(lv) });
        this.recalc(); this.fx.ring(hp, '#ffd36b', 0.3, 2, 0.6); this.fx.pillar(hp, '#ffd36b', 3, 0.7, 0.6); Audio.fx('buff');
        UI.log(`${sk.n} ativada por ${sk.dur(lv)}s.`, 'sys');
        break;
      }
      case 'melee': {
        const t = a.target; const r = physDamage(D, t, sk.mult(lv), elem, { sure: false });
        this.dealDamage(t, r, true); this.fx.burst(t.pos.clone().setY(t.pos.y + t.h * 0.5), '#ffffff', 14, 3, 0.4, 0.3); this.fx.ring(t.pos, '#ffffff', 0.2, 1.2, 0.3);
        Audio.fx(r.crit ? 'crit' : 'hit');
        break;
      }
      case 'dash': {
        const t = a.target; const dx = t.pos.x - hp.x, dz = t.pos.z - hp.z, dd = Math.hypot(dx, dz);
        if (dd > 1.2) { const k = (dd - 1.1) / dd; const nx = hp.x + dx * k, nz = hp.z + dz * k; if (!this.map.blocked(nx, nz)) { this.fx.burst({ x: hp.x, y: hp.y + 0.5, z: hp.z }, '#9be6ff', 12, 2, 0.4); hp.x = nx; hp.z = nz; } }
        const r = physDamage(D, t, sk.mult(lv), null, { sure: true }); this.dealDamage(t, r, true); t.stunUntil = this.now + 1.5;
        this.fx.ring(t.pos, '#9be6ff', 0.3, 1.8, 0.4); Audio.fx('crit');
        break;
      }
      case 'aoeSelf': {
        this.fx.ring(hp, ELEM[elem].c, 0.3, sk.radius(lv), 0.5, 0.1, 0.35); this.fx.burst({ x: hp.x, y: hp.y + 0.2, z: hp.z }, ELEM[elem].c, 30, 5, 0.6, 0.35, 2.5); Audio.fx('boom');
        for (const m of this.mobsNear(hp, sk.radius(lv))) { const r = physDamage(D, m, sk.mult(lv), elem, { sure: true }); this.dealDamage(m, r, true); m.stunUntil = this.now + 0.8; }
        break;
      }
      case 'bolt': {
        const t = a.target, n = sk.hits(lv), col = ELEM[elem].c;
        Audio.fx('magic', elem);
        for (let i = 0; i < n; i++) this.after((i * 140) / 1000, () => {
          if (!this.map) return;
          this.fx.projectile(from, t, col, elem === 'agua' ? 'ice' : 'orb', 16, () => {
            if (t.dead) return; const r = magicDamage(D, t, sk.mult(lv), elem); this.dealDamage(t, r, true);
            this.fx.burst(t.sprite.position.clone().setY(t.sprite.position.y + t.h * 0.4), col, 10, 2.5, 0.45, 0.3);
            if (sk.slow) t.slowUntil = this.now + 4;
            if (elem === 'sagrado') this.fx.pillar(t.pos, col, 3, 0.5, 0.5);
          });
        });
        break;
      }
      case 'ranged': {
        const t = a.target, n = sk.hits(lv);
        for (let i = 0; i < n; i++) this.after((i * 120) / 1000, () => { if (!this.map) return; Audio.fx('arrow'); this.fx.projectile(from, t, '#ffffff', 'arrow', 22, () => { if (t.dead) return; const r = physDamage(D, t, sk.mult(lv), null); this.dealDamage(t, r, true); }); });
        break;
      }
      case 'line': {
        const t = a.target; const dir = new THREE.Vector3(t.pos.x - hp.x, 0, t.pos.z - hp.z).normalize(); const L = sk.length;
        const end = new THREE.Vector3(hp.x + dir.x * L, hp.y + 1, hp.z + dir.z * L);
        Audio.fx('arrow'); this.fx.projectile(from, end, '#ffffff', 'arrow', 30, null);
        const hits = this.mobs.filter((m) => { if (m.dead) return false; const rx = m.pos.x - hp.x, rz = m.pos.z - hp.z; const proj = rx * dir.x + rz * dir.z; if (proj < 0 || proj > L) return false; return Math.abs(rx * dir.z - rz * dir.x) < 0.9; });
        hits.forEach((m, i) => this.after((60 + i * 40) / 1000, () => { if (m.dead) return; const r = physDamage(D, m, sk.mult(lv), null, { sure: true }); this.dealDamage(m, r, true); this.fx.burst(m.pos.clone().setY(m.pos.y + 0.6), '#ffffff', 10, 2, 0.4); }));
        break;
      }
      case 'aoeTarget': {
        const pt = a.point || (a.target && a.target.pos.clone()); if (!pt) break;
        pt.y = this.map.heightAt(pt.x, pt.z);
        const R = sk.radius(lv), n = sk.hits(lv), col = elem ? ELEM[elem].c : '#ffffff';
        for (let i = 0; i < n; i++) this.after((i * 380) / 1000, () => {
          if (!this.map) return;
          const hitAll = () => { for (const m of this.mobsNear(pt, R)) { const r = sk.magic ? magicDamage(D, m, sk.mult(lv), elem) : physDamage(D, m, sk.mult(lv), null, { sure: true }); this.dealDamage(m, r, true); } };
          if (a.id === 'chuvaMeteoros') { for (let j = 0; j < 3; j++) { const off = { x: pt.x + rand(-R * 0.6, R * 0.6), y: pt.y, z: pt.z + rand(-R * 0.6, R * 0.6) }; this.after(j * 0.12, () => this.fx.meteor(new THREE.Vector3(off.x, this.map.heightAt(off.x, off.z), off.z), j === 0 ? () => { hitAll(); Audio.fx('boom'); } : () => Audio.fx('boom'))); } }
          else if (a.id === 'relampago') { for (let j = 0; j < 4; j++) { const ox = pt.x + rand(-R * 0.7, R * 0.7), oz = pt.z + rand(-R * 0.7, R * 0.7); this.fx.lightning(new THREE.Vector3(ox, this.map.heightAt(ox, oz), oz), col); } hitAll(); Audio.fx('magic', 'vento'); }
          else if (a.id === 'chuvaFlechas') { for (let j = 0; j < 10; j++) { const ox = pt.x + rand(-R, R) * 0.8, oz = pt.z + rand(-R, R) * 0.8; const to = new THREE.Vector3(ox, this.map.heightAt(ox, oz), oz); this.fx.projectile(new THREE.Vector3(ox - 1, to.y + 9, oz - 1), to, '#ffffff', 'arrow', 26, null); } this.after(0.35, hitAll); Audio.fx('arrow'); }
          else { this.fx.pillar(pt, col, 6, 0.8, R * 0.9); this.fx.burst({ x: pt.x, y: pt.y + 0.3, z: pt.z }, col, 30, 4, 0.7, 0.35, 3); hitAll(); Audio.fx('magic', elem); }
          this.fx.ring(pt, col, 0.3, R, 0.5, 0.1, 0.2);
        });
        break;
      }
    }
    this.endCast();
  },
  mobsNear(p, r) { return this.mobs.filter((m) => !m.dead && Math.hypot(m.pos.x - p.x, m.pos.z - p.z) <= r + m.w * 0.2); },
  // ---------------- dano / morte ----------------
  dealDamage(mob, r, byPlayer) {
    if (mob.dead) return;
    const top = mob.sprite.position.clone(); top.y += mob.h * 0.85;
    if (r.miss) { UI.float(top, 'Errou', 'miss'); Audio.fx('miss'); }
    else {
      mob.hp -= r.dmg; mob.flash = 0.12; mob.showHpT = 5;
      UI.float(top, fmt(r.dmg), r.crit ? 'crit' : 'dmg');
      if (mob.def.boss && !mob.enraged && mob.hp < mob.maxHp * 0.35) { mob.enraged = true; UI.log(`${mob.def.n} ficou furioso!`, 'boss'); }
    }
    if (byPlayer && mob.state !== 'chase') { mob.state = 'chase'; mob.path = null; }
    if (mob.hp <= 0) this.killMob(mob);
  },
  killMob(mob) {
    const p = this.p, d = mob.def;
    mob.dead = true; mob.hp = 0; Audio.fx('mobdie');
    this.fx.burst(mob.pos.clone().setY(mob.pos.y + mob.h * 0.4), d.sprite.c, 16, 2.5, 0.6, 0.35);
    // experiência
    let mul = 1; const diff = p.baseLv - d.lv; if (diff > 15) mul = 0.4; else if (diff > 10) mul = 0.7; else if (diff < -5) mul = 1.15;
    this.gainExp(Math.round(d.exp * mul), Math.round(d.jexp * mul));
    // zeny
    const z = Math.round(d.lv * rand(1, 2.2) * (d.boss ? 25 : 1)); p.zeny += z;
    // drops
    for (const [id, ch] of d.drops) {
      const chance = ch * (1 + this.D.sor * 0.003);
      if (Math.random() < chance) { const a = rand(0, TAU), rr = rand(0.3, 1.1); this.drops.push(new DropEntity(this.scene, id, 1, mob.pos.x + Math.cos(a) * rr, mob.pos.z + Math.sin(a) * rr, mob.pos.y + 0.6)); if (ITEMS[id].type === 'essence') UI.log(`✨ Uma ${ITEMS[id].n} caiu no chão!`, 'rare'); }
    }
    // missões e contagem
    p.kills[mob.id] = (p.kills[mob.id] || 0) + 1;
    for (const q of p.quests) if (q.mob === mob.id && q.count < q.need) { q.count++; if (q.count >= q.need) this.completeQuest(q); }
    if (d.boss) {
      p.bossTimers[this.map.id] = p.playTime + 300;
      UI.log(`🏆 Você derrotou ${d.n}! Ele voltará em 5 minutos.`, 'boss'); this.fx.levelUp(mob.pos, '#ff9ad6');
    } else this.respawnQ.push({ id: mob.id, t: rand(9, 16) });
    if (this.action && this.action.target === mob) this.action = null;
    UI.dirty = true;
  },
  gainExp(b, j) {
    const p = this.p, cls = CLASSES[p.cls];
    if (p.baseLv < BASE_MAX) p.exp += b;
    if (p.jobLv < cls.maxJob) p.jexp += j;
    let lvUp = false, jobUp = false;
    while (p.baseLv < BASE_MAX && p.exp >= expNeed(p.baseLv)) { p.exp -= expNeed(p.baseLv); p.baseLv++; p.statPts += Math.floor(p.baseLv / 5) + 3; lvUp = true; }
    while (p.jobLv < cls.maxJob && p.jexp >= jobNeed(p.jobLv, p.cls)) { p.jexp -= jobNeed(p.jobLv, p.cls); p.jobLv++; p.skillPts++; jobUp = true; }
    if (p.jobLv >= cls.maxJob) p.jexp = 0;
    if (lvUp) { this.recalc(); p.hp = this.D.maxHp; p.sp = this.D.maxSp; this.fx.levelUp(this.hero.pos); Audio.fx('levelup'); UI.log(`⭐ Nível de base ${p.baseLv}! Você ganhou pontos de atributo.`, 'lvl'); UI.banner('Nível ' + p.baseLv + '!', 'Distribua seus pontos de atributo (C)'); this.save(); }
    if (jobUp) { this.fx.levelUp(this.hero.pos, '#9be6ff'); Audio.fx('job'); UI.log(`🔷 Nível de classe ${p.jobLv}! +1 ponto de habilidade.`, 'lvl'); if (p.cls === 'aprendiz' && p.jobLv >= 10) UI.log('Você já pode trocar de classe! Fale com o Mestre Orion na Vila Aurora.', 'tip'); }
    UI.dirty = true;
  },
  hurtPlayer(mob, magic) {
    const p = this.p; if (p.dead) return;
    const r = mobDamage(mob, this.D, magic);
    const top = this.hero.pos.clone(); top.y += 2;
    if (r.miss) { UI.float(top, 'Esquivou', 'miss'); return; }
    this.applyPlayerDamage(r.dmg);
  },
  applyPlayerDamage(dmg) {
    const p = this.p; if (p.dead) return;
    const top = this.hero.pos.clone(); top.y += 2;
    p.hp -= dmg; this.hero.flash = 0.15; UI.float(top, fmt(dmg), 'hurt'); Audio.fx('hurt');
    if (this.hero.sitting) this.hero.sitting = false;
    this.lastHurt = this.now;
    if (p.hp <= 0) this.die();
    UI.dirty = true;
  },
  die() {
    const p = this.p; p.hp = 0; p.dead = true; this.hero.dead = true; this.path = null; this.action = null; this.endCast();
    Audio.fx('die'); UI.log('Você desmaiou...', 'warn'); UI.showDeath();
  },
  respawn() {
    const p = this.p; const loss = Math.floor(expNeed(p.baseLv) * 0.01);
    p.exp = Math.max(0, p.exp - loss); p.dead = false; this.hero.dead = false;
    p.hp = this.D.maxHp; p.sp = this.D.maxSp; this.buffs = []; this.recalc();
    this.loadMap('vila'); if (loss) UI.log(`Você perdeu ${fmt(loss)} de experiência.`, 'warn');
  },
  // ---------------- missões ----------------
  completeQuest(q) {
    const p = this.p; const d = MONSTERS[q.mob];
    p.zeny += q.zeny; this.gainExp(q.exp, q.jexp);
    p.quests = p.quests.filter((x) => x !== q);
    UI.log(`📜 Caçada concluída: ${q.need}× ${d.n}! +${fmt(q.exp)} EXP, +${fmt(q.zeny)} z.`, 'lvl'); Audio.fx('coin');
  },
  questOffers() {
    const out = [];
    for (const mid of MAP_ORDER) {
      if (mid === 'vila' || !this.p.visited.includes(mid)) continue;
      for (const [mob] of MAPS[mid].spawns) { const d = MONSTERS[mob]; const need = 15 + Math.floor(d.lv / 10) * 5; out.push({ mob, map: mid, need, count: 0, exp: Math.round(d.exp * need * 0.6), jexp: Math.round(d.jexp * need * 0.6), zeny: Math.round(d.lv * need * 4 + 100) }); }
    }
    return out;
  },
  // ---------------- itens ----------------
  useItem(e) {
    const p = this.p, it = ITEMS[e.id];
    if (p.dead) return;
    if (it.type === 'use') {
      if ((this.cooldowns['item'] || 0) > this.now) return;
      this.cooldowns['item'] = this.now + 0.35;
      if (it.heal || it.sp) {
        if (it.heal) { const v = Math.round(it.heal * (1 + this.D.vit * 0.02)); p.hp = Math.min(this.D.maxHp, p.hp + v); UI.float(this.hero.pos.clone().setY(this.hero.pos.y + 2), '+' + v, 'heal'); }
        if (it.sp) { p.sp = Math.min(this.D.maxSp, p.sp + it.sp); UI.float(this.hero.pos.clone().setY(this.hero.pos.y + 2.3), '+' + it.sp + ' SP', 'sp'); }
        this.fx.burst({ x: this.hero.pos.x, y: this.hero.pos.y + 0.8, z: this.hero.pos.z }, it.icon.c, 12, 1, 0.6, 0.25, 1.5); Audio.fx('heal');
      }
      if (it.warp === 'home') { removeInv(p, e, 1); this.fx.pillar(this.hero.pos, '#ffd76b', 4, 0.6); Audio.fx('portal'); this.after((350) / 1000, () => this.loadMap('vila')); UI.dirty = true; return; }
      if (it.warp === 'random') { const s = this.map.randomSpawn(); this.hero.pos.x = s.x; this.hero.pos.z = s.z; this.path = null; this.action = null; Audio.fx('portal'); this.fx.pillar(this.hero.pos, '#9be6ff', 4, 0.6); }
      removeInv(p, e, 1); UI.dirty = true; return;
    }
    if (['weapon', 'armor', 'head', 'acc'].includes(it.type)) return this.equip(e);
    if (it.type === 'essence') return UI.openSocket(e);
  },
  canEquip(e) {
    const p = this.p, it = ITEMS[e.id];
    if (it.lv > p.baseLv) return `Requer nível de base ${it.lv}.`;
    if (it.type === 'weapon' && !CLASSES[p.cls].weapons.includes(it.wtype)) return `${CLASSES[p.cls].n} não pode usar ${WEAPON_NAMES[it.wtype]}.`;
    return null;
  },
  equip(e) {
    const p = this.p, it = ITEMS[e.id]; const why = this.canEquip(e);
    if (why) { UI.log(why, 'warn'); return; }
    const slot = it.type; const old = p.equip[slot];
    removeInv(p, e); if (old) p.inv.push(old);
    p.equip[slot] = e; this.recalc(); Audio.fx('click'); UI.log(`Equipou ${itemName(e)}.`, 'sys');
  },
  unequip(slot) {
    const p = this.p, e = p.equip[slot]; if (!e) return;
    p.equip[slot] = null; p.inv.push(e); this.recalc(); Audio.fx('click');
  },
  sellPrice(e) { const it = ITEMS[e.id]; if (it.type === 'etc' && e.id.startsWith('loot_')) return it.price; if (!it.price) return it.lv ? it.lv * 120 : 10; return Math.floor(it.price / 2); },
  socket(ess, target) {
    const p = this.p, it = ITEMS[target.id];
    if ((target.ess || []).length >= (it.slots || 0)) return false;
    target.ess.push(ess.id); removeInv(p, ess, 1); this.recalc(); Audio.fx('buff');
    UI.log(`Você encaixou ${ITEMS[ess.id].n} em ${itemName(target)}.`, 'rare');
    return true;
  },
  refineInfo(e) {
    const it = ITEMS[e.id]; const tier = it.tier || (it.lv >= 50 ? 4 : it.lv >= 30 ? 3 : it.lv >= 12 ? 2 : 1);
    const cost = (e.ref + 1) * [0, 200, 900, 2500, 6000][tier];
    const chance = [100, 100, 100, 100, 80, 60, 45, 30, 20, 10][e.ref] || 0;
    return { cost, chance, max: e.ref >= 10 };
  },
  refine(e) {
    const p = this.p, info = this.refineInfo(e);
    if (info.max) return { msg: 'Esse item já está no refino máximo.' };
    if (p.zeny < info.cost) return { msg: 'Zeny insuficiente.' };
    p.zeny -= info.cost;
    if (Math.random() * 100 < info.chance) { e.ref++; this.recalc(); Audio.fx('levelup'); this.fx.levelUp(this.hero.pos, '#9be6ff'); return { ok: true, msg: `Sucesso! Agora é ${itemName(e)}.` }; }
    Audio.fx('fail');
    const prot = p.inv.find((x) => x.id === 'pergaminhoProtecao');
    if (prot) { removeInv(p, prot, 1); e.ref = Math.max(0, e.ref - 1); this.recalc(); return { ok: false, msg: `Falhou... O Pergaminho de Proteção salvou o item (agora ${itemName(e)}).` }; }
    // destrói
    for (const s in p.equip) if (p.equip[s] === e) p.equip[s] = null;
    removeInv(p, e); this.recalc();
    return { ok: false, broke: true, msg: `Falhou! ${ITEMS[e.id].n} quebrou...` };
  },
  changeClass(cls) {
    const p = this.p; if (p.cls !== 'aprendiz' || p.jobLv < 10) return;
    p.cls = cls; p.jobLv = 1; p.jexp = 0;
    const w = p.equip.weapon; if (w && !CLASSES[cls].weapons.includes(ITEMS[w.id].wtype)) this.unequip('weapon');
    const gift = { guardiao: 'espadaCurta', arcanista: 'cajadoAprendiz', patrulheiro: 'arcoSimples', clerigo: 'macaLeve' }[cls];
    const g = addItem(p, gift, 1); this.equip(g);
    addItem(p, 'pocaoLaranja', 10);
    this.recalc(); p.hp = this.D.maxHp; p.sp = this.D.maxSp;
    this.fx.levelUp(this.hero.pos, CLASSES[cls].color); Audio.fx('levelup');
    UI.log(`🎉 Você agora é ${CLASSES[cls].n}! Recebeu ${ITEMS[gift].n} e 10 Poções Laranjas.`, 'lvl'); UI.banner(CLASSES[cls].n, 'Uma nova jornada começa!');
    this.save();
  },
  learnSkill(id) {
    const p = this.p, sk = SKILLS[id];
    const lv = p.skills[id] || 0;
    if (p.skillPts <= 0 || lv >= sk.max) return;
    if (sk.req && p.jobLv < sk.req) { UI.log(`${sk.n} requer nível de classe ${sk.req}.`, 'warn'); return; }
    p.skills[id] = lv + 1; p.skillPts--;
    if (lv === 0 && sk.type !== 'passive') { const i = p.hotbar.findIndex((s) => !s); if (i >= 0) p.hotbar[i] = { kind: 'skill', id }; }
    this.recalc(); Audio.fx('click');
  },
  addStat(s) {
    const p = this.p; const c = statCost(p.st[s]);
    if (p.statPts < c || p.st[s] >= 99) return;
    p.st[s]++; p.statPts -= c; this.recalc(); Audio.fx('click');
  },
  // ---------------- loop ----------------
  update(dt) {
    const p = this.p; this.now += dt; p.playTime += dt;
    const D = this.D, h = this.hero, map = this.map;
    if (this.timers.length) { const due = this.timers.filter((x) => x.t <= this.now); if (due.length) { this.timers = this.timers.filter((x) => x.t > this.now); for (const x of due) { x.fn(); if (this.map !== map) return; } } }
    // buffs
    if (this.buffs.some((b) => b.until <= this.now)) { const gone = this.buffs.filter((b) => b.until <= this.now); this.buffs = this.buffs.filter((b) => b.until > this.now); gone.forEach((b) => UI.log(`${b.n} acabou.`, 'sys')); this.recalc(); }
    // regeneração
    this.regenT += dt;
    if (this.regenT >= 3 && !p.dead) { this.regenT = 0; const m = h.sitting ? 2 : 1; const fight = this.now - (this.lastHurt || -99) < 5 ? 0.5 : 1; p.hp = Math.min(D.maxHp, p.hp + Math.round(D.hpRegen * m * fight)); p.sp = Math.min(D.maxSp, p.sp + Math.round(D.spRegen * m)); UI.dirty = true; }
    // segurar botão = andar contínuo
    if (this.mouse.down && !this.targeting && !p.dead && !this.casting && (!this.action || this.action.type === 'move')) {
      this.mouse.holdT = (this.mouse.holdT || 0) + dt;
      if (this.mouse.holdT > 0.25) { this.mouse.holdT = 0.05; const gp = this.groundPoint(); if (gp) this.walkTo(gp.x, gp.z); }
    }
    // conjuração
    if (this.casting) {
      this.casting.t += dt; UI.castBar(SKILLS[this.casting.a.id].n, this.casting.t / this.casting.total);
      if (this.casting.t >= this.casting.total) this.execSkill(this.casting.a);
    }
    // ações
    const a = this.action;
    if (a && !p.dead && !this.casting) {
      if (a.type === 'attack') {
        const t = a.target;
        if (t.dead) this.action = null;
        else {
          const dd = Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z);
          if (dd <= D.range + t.w * 0.15) {
            this.path = null; h.face(t.pos.x - h.pos.x, t.pos.z - h.pos.z, this.yaw);
            if (this.atkCd <= 0) { this.atkCd = 1 / D.aspd; this.basicAttack(t); }
          } else { a.repath = (a.repath || 0) - dt; if (a.repath <= 0 || !this.path) { a.repath = 0.3; if (!this.walkTo(t.pos.x, t.pos.z)) { a.fail = (a.fail || 0) + 1; if (a.fail > 3) { this.action = null; UI.log('Não há caminho até esse alvo.', 'warn'); } } else a.fail = 0; } }
        }
      } else if (a.type === 'skill') {
        const sk = SKILLS[a.id]; const tp = a.target ? a.target.pos : a.point;
        if (a.target && a.target.dead) this.action = null;
        else if (!tp || sk.type === 'heal' || sk.type === 'buff' || sk.type === 'aoeSelf') { this.action = null; this.beginCast(a); }
        else {
          const dd = Math.hypot(tp.x - h.pos.x, tp.z - h.pos.z);
          if (dd <= this.skillRange(sk) + (a.target ? a.target.w * 0.15 : 0)) {
            this.action = a.target && !['aoeTarget'].includes(sk.type) ? { type: 'attack', target: a.target } : null;
            this.beginCast(a);
          } else { a.repath = (a.repath || 0) - dt; if (a.repath <= 0 || !this.path) { a.repath = 0.3; this.walkTo(tp.x, tp.z); } }
        }
      } else if (a.type === 'npc') {
        const n = a.npc; if (Math.hypot(n.x - h.pos.x, n.z - h.pos.z) < 2.4) { this.path = null; this.action = null; h.face(n.x - h.pos.x, n.z - h.pos.z, this.yaw); UI.openNpc(n); }
      } else if (a.type === 'pick') {
        const d = a.drop; if (!this.drops.includes(d)) this.action = null; else if (Math.hypot(d.pos.x - h.pos.x, d.pos.z - h.pos.z) < 1.2) { this.pickup(d); this.action = null; }
      }
    }
    this.atkCd -= dt;
    // movimento
    h.moving = false;
    if (this.path && this.path.length && !p.dead && !this.casting) {
      const [tx, tz] = this.path[0]; const dx = tx - h.pos.x, dz = tz - h.pos.z, dd = Math.hypot(dx, dz);
      const step = D.moveSpd * dt;
      if (dd <= step) { h.pos.x = tx; h.pos.z = tz; this.path.shift(); if (!this.path.length) this.path = null; }
      else { h.pos.x += dx / dd * step; h.pos.z += dz / dd * step; }
      h.face(dx, dz, this.yaw); h.moving = true;
    }
    p.x = h.pos.x; p.z = h.pos.z;
    h.update(dt, map);
    // coleta automática
    for (const d of this.drops) { if (d.t > 0.6 && p.opts.autoLoot && Math.hypot(d.pos.x - h.pos.x, d.pos.z - h.pos.z) < 1.1) { this.pickup(d); break; } }
    for (let i = this.drops.length - 1; i >= 0; i--) { const d = this.drops[i]; d.update(dt, map); if (d.life <= 0) { d.dispose(); this.drops.splice(i, 1); } }
    // portais
    this.portalLock -= dt;
    if (this.portalLock <= 0 && !p.dead) for (const pt of map.portals) if (Math.hypot(pt.x + 0.5 - h.pos.x, pt.z + 0.5 - h.pos.z) < 1.0) { Audio.fx('portal'); const from = map.id; this.loadMap(pt.to, null, from); return; }
    // monstros
    this.updateMobs(dt);
    // NPCs
    for (const n of this.npcs) { const dx = h.pos.x - n.x, dz = h.pos.z - n.z; if (Math.hypot(dx, dz) < 6) n.ent.face(dx, dz, this.yaw); else n.ent.view = 'front'; n.ent.update(dt, map); }
    // efeitos
    this.fx.update(dt);
    map.update(this.now, dt, h.pos);
    this.updateCamera(dt);
    // mira
    if (this.targeting && !this.targeting.unit) { const gp = this.groundPoint(); if (gp) { this.aim.visible = true; this.aim.position.set(gp.x, gp.y + 0.1, gp.z); this.aim.scale.setScalar(this.targeting.radius); } }
    else this.aim.visible = false;
    // hover
    this.hoverT = (this.hoverT || 0) - dt;
    if (this.hoverT <= 0) { this.hoverT = 0.08; this.hover = this.pickEntity(); UI.setCursor(this.targeting ? 'target' : this.hover ? this.hover.kind : null); }
    // autosave
    this.saveT += dt; if (this.saveT > 20) { this.saveT = 0; this.save(); }
    UI.frame(dt);
  },
  basicAttack(t) {
    const h = this.hero, D = this.D;
    h.atkT = 0.25;
    if (D.wtype === 'arco') {
      Audio.fx('arrow');
      this.fx.projectile(new THREE.Vector3(h.pos.x, h.pos.y + 1.1, h.pos.z), t, '#ffffff', 'arrow', 22, () => { if (!t.dead) { const r = physDamage(D, t, 1); this.dealDamage(t, r, true); if (!r.miss) Audio.fx(r.crit ? 'crit' : 'hit'); } });
    } else {
      Audio.fx('swing');
      this.after((120) / 1000, () => {
        if (t.dead || !this.map) return; const r = physDamage(D, t, 1); this.dealDamage(t, r, true);
        if (!r.miss) { Audio.fx(r.crit ? 'crit' : 'hit'); this.fx.burst(t.sprite.position.clone().setY(t.sprite.position.y + t.h * 0.45), r.crit ? '#ffd76b' : '#ffffff', r.crit ? 14 : 7, 2.5, 0.35, 0.25, 1); }
      });
    }
  },
  pickup(d) {
    const p = this.p; addItem(p, d.id, d.qty); d.dispose(); this.drops.splice(this.drops.indexOf(d), 1);
    Audio.fx('pickup'); UI.log(`Você pegou ${ITEMS[d.id].n}.`, ITEMS[d.id].type === 'essence' ? 'rare' : 'loot'); UI.dirty = true;
  },
  updateMobs(dt) {
    const p = this.p, h = this.hero, map = this.map, now = this.now, town = map.def.town;
    for (let i = this.respawnQ.length - 1; i >= 0; i--) {
      const r = this.respawnQ[i]; r.t -= dt;
      if (r.t <= 0) {
        this.respawnQ.splice(i, 1);
        const s = map.randomSpawn(h.pos, r.boss ? 14 : 9); const m = this.spawnMob(r.id, s.x, s.z);
        if (r.boss) { UI.log(`⚠️ ${m.def.n} apareceu em ${map.def.n}!`, 'boss'); UI.banner(m.def.n, 'Um chefe apareceu!'); Audio.fx('boss'); }
      }
    }
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      m.update(dt, map, now);
      if (m.dead) { if (m.deadT > 1) { m.dispose(); this.mobs.splice(i, 1); } continue; }
      m.moving = false;
      if (now < m.stunUntil) continue;
      const d = m.def; const dx = h.pos.x - m.pos.x, dz = h.pos.z - m.pos.z, dist = Math.hypot(dx, dz);
      const spd = d.spd * (now < m.slowUntil ? 0.5 : 1) * (m.enraged ? 1.25 : 1);
      if (m.state === 'idle') {
        if (d.aggro && !p.dead && !town && dist < (d.boss ? 9 : 6)) { m.state = 'chase'; continue; }
        m.wanderT -= dt;
        if (m.wanderT <= 0) { m.wanderT = rand(2.5, 6); const a = rand(0, TAU), r = rand(1, 4); const tx = m.home.x + Math.cos(a) * r, tz = m.home.z + Math.sin(a) * r; if (!map.blocked(tx, tz) && map.lineFree(m.pos.x, m.pos.z, tx, tz)) m.dest = { x: tx, z: tz }; }
        if (m.dest) { this.moveMob(m, m.dest.x, m.dest.z, spd * 0.6, dt); if (Math.hypot(m.dest.x - m.pos.x, m.dest.z - m.pos.z) < 0.1) m.dest = null; }
      } else if (m.state === 'chase') {
        if (p.dead || dist > 18) { m.state = 'idle'; m.home = { x: m.pos.x, z: m.pos.z }; m.path = null; continue; }
        const reach = d.range + 0.3;
        if (dist <= reach) {
          m.left = dx > 0; m.atkCd -= dt;
          if (m.atkCd <= 0) {
            m.atkCd = d.aspd * (m.enraged ? 0.7 : 1); m.atkAnim = 0.2;
            if (d.caster && dist > 2) {
              const col = ELEM[d.caster].c;
              this.fx.projectile(new THREE.Vector3(m.pos.x, m.pos.y + m.h * 0.6, m.pos.z), h, col, 'orb', 10, () => { if (!m.dead) this.hurtPlayer(m, true); });
            } else this.after((150) / 1000, () => { if (!m.dead && !p.dead && Math.hypot(h.pos.x - m.pos.x, h.pos.z - m.pos.z) <= reach + 0.8) this.hurtPlayer(m, false); });
          }
        } else { m.atkCd = Math.max(m.atkCd, 0.25); this.chaseMove(m, spd, dt); }
        // habilidade especial de chefe
        if (d.boss) {
          m.skillCd -= dt;
          if (m.skillCd <= 0 && dist < 12) {
            m.skillCd = m.enraged ? rand(4, 6) : rand(6, 9);
            const pt = new THREE.Vector3(h.pos.x, h.pos.y, h.pos.z); const R = d.breath ? 3.4 : 2.8;
            UI.log(`${d.n} prepara um ataque poderoso! Saia da área vermelha!`, 'boss');
            this.fx.telegraph(pt, R, 1.4, () => {
              if (m.dead || !this.map) return;
              const col = d.caster ? ELEM[d.caster].c : ELEM[d.elem].c;
              this.fx.burst({ x: pt.x, y: pt.y + 0.3, z: pt.z }, col, 34, 5, 0.8, 0.4, 3); this.fx.ring(pt, col, 0.3, R, 0.5, 0.1, 0.3); Audio.fx('boom');
              if (!p.dead && Math.hypot(h.pos.x - pt.x, h.pos.z - pt.z) <= R) { const r = mobDamage(m, this.D, true); this.applyPlayerDamage(Math.round(r.dmg * 1.9)); }
            });
          }
        }
      }
    }
  },
  moveMob(m, tx, tz, spd, dt) {
    const dx = tx - m.pos.x, dz = tz - m.pos.z, dd = Math.hypot(dx, dz); if (dd < 0.01) return;
    const step = Math.min(dd, spd * dt); const nx = m.pos.x + dx / dd * step, nz = m.pos.z + dz / dd * step;
    if (!this.map.blocked(nx, nz) || m.def.fly) { m.pos.x = nx; m.pos.z = nz; }
    else if (!this.map.blocked(nx, m.pos.z)) m.pos.x = nx; else if (!this.map.blocked(m.pos.x, nz)) m.pos.z = nz;
    m.left = dx > 0; m.moving = true;
  },
  chaseMove(m, spd, dt) {
    const h = this.hero.pos, map = this.map;
    if (map.lineFree(m.pos.x, m.pos.z, h.x, h.z)) { m.path = null; this.moveMob(m, h.x, h.z, spd, dt); return; }
    m.pathT -= dt;
    if (!m.path || m.pathT <= 0) { m.pathT = 0.7; m.path = map.findPath(m.pos.x, m.pos.z, h.x, h.z, 1500); }
    if (m.path && m.path.length) { const [tx, tz] = m.path[0]; this.moveMob(m, tx, tz, spd, dt); if (Math.hypot(tx - m.pos.x, tz - m.pos.z) < 0.15) m.path.shift(); }
  },
  updateCamera(dt) {
    const h = this.hero.pos; const ty = h.y + 0.9;
    if (!this.camT) this.camT = new THREE.Vector3(h.x, ty, h.z);
    const k = dt >= 1 ? 1 : 1 - Math.pow(0.0005, dt);
    this.camT.x = lerp(this.camT.x, h.x, k); this.camT.y = lerp(this.camT.y, ty, k); this.camT.z = lerp(this.camT.z, h.z, k);
    const cd = this.dist;
    this.camera.position.set(this.camT.x + Math.sin(this.yaw) * Math.cos(this.pitch) * cd, this.camT.y + Math.sin(this.pitch) * cd, this.camT.z + Math.cos(this.yaw) * Math.cos(this.pitch) * cd);
    this.camera.lookAt(this.camT);
    this.sun.position.set(this.camT.x + 14, this.camT.y + 30, this.camT.z + 10); this.sun.target.position.copy(this.camT);
    this.plight.position.set(h.x, h.y + 2.2, h.z);
  },
  // ---------------- salvar ----------------
  save() {
    if (!this.p) return;
    try { const p = this.p; const copy = Object.assign({}, p, { dead: false, hp: Math.max(1, p.hp) }); if (p.dead) { copy.map = 'vila'; copy.x = 24; copy.z = 28; } localStorage.setItem(SAVE_KEY, JSON.stringify(copy)); UI.saved(); } catch (e) { /* armazenamento indisponível */ }
  },
  loadSave() { try { const s = localStorage.getItem(SAVE_KEY); if (!s) return null; const p = JSON.parse(s); return p && p.v === 1 ? p : null; } catch (e) { return null; } },
};
