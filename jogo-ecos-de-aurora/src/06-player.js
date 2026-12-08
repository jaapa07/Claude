// ===== Estado do personagem, atributos derivados, inventário e fórmulas de combate =====
function newPlayer(name, look) {
  return {
    v: 1, name, cls: 'aprendiz', baseLv: 1, jobLv: 1, exp: 0, jexp: 0,
    st: { for: 5, agi: 5, vit: 5, int: 5, des: 5, sor: 5 }, statPts: 18, skillPts: 0,
    hp: 60, sp: 15, zeny: 300, skills: {}, inv: [], equip: { weapon: null, armor: null, head: null, acc: null },
    hotbar: [null, null, null, null, null, null, null, { kind: 'item', id: 'pocaoVermelha' }, { kind: 'item', id: 'asaRetorno' }],
    look, map: 'vila', x: 24, z: 28, visited: ['vila'], quests: [], kills: {}, bossTimers: {}, playTime: 0,
    opts: { autoLoot: true, music: true, sfx: true, showNames: true },
  };
}
function starterKit(p) {
  addItem(p, 'pocaoVermelha', 10); addItem(p, 'macaVerde', 5); addItem(p, 'asaRetorno', 2);
  const w = addItem(p, 'adagaTreino', 1); const a = addItem(p, 'roupaAlgodao', 1);
  p.equip.weapon = w; p.equip.armor = a;
  removeInv(p, w); removeInv(p, a);
}
const isStack = (id) => { const t = ITEMS[id].type; return t === 'use' || t === 'etc' || t === 'essence'; };
function addItem(p, id, qty = 1) {
  if (!ITEMS[id]) return null;
  if (isStack(id)) {
    let e = p.inv.find((e) => e.id === id);
    if (e) e.qty += qty; else { e = { id, qty }; p.inv.push(e); }
    return e;
  }
  let last = null;
  for (let i = 0; i < qty; i++) { last = { id, uid: uid(), ref: 0, ess: [] }; p.inv.push(last); }
  return last;
}
function removeInv(p, entry, qty) {
  const i = p.inv.indexOf(entry); if (i < 0) return;
  if (entry.qty != null && qty != null && entry.qty > qty) entry.qty -= qty; else p.inv.splice(i, 1);
}
function countItem(p, id) { const e = p.inv.find((e) => e.id === id); return e ? e.qty || 1 : 0; }
function itemName(e) {
  const it = ITEMS[e.id]; let n = it.n;
  if (e.ref) n = `+${e.ref} ` + n;
  if (it.slots != null && !isStack(e.id) && it.slots > 0) n += ` [${it.slots}]`;
  return n;
}

function addFx(acc, fx, mult = 1) {
  for (const k in fx) {
    const v = fx[k];
    if (typeof v === 'object') { acc[k] = acc[k] || {}; for (const kk in v) acc[k][kk] = (acc[k][kk] || 0) + v[kk] * mult; }
    else acc[k] = (acc[k] || 0) + v * mult;
  }
}
const REFINE_ATK = [0, 2, 3, 5, 7];
function calcStats(p, buffs = []) {
  const cls = CLASSES[p.cls], b = {};
  for (const slot in p.equip) {
    const e = p.equip[slot]; if (!e) continue; const it = ITEMS[e.id];
    if (it.bonus) addFx(b, it.bonus);
    if (it.resist) addFx(b, { resist: it.resist });
    for (const es of e.ess || []) addFx(b, ITEMS[es].fx);
  }
  for (const sid in p.skills) { const sk = SKILLS[sid], lv = p.skills[sid]; if (sk && sk.type === 'passive' && lv > 0) addFx(b, sk.passive(lv)); }
  for (const bf of buffs) addFx(b, bf.fx);
  const D = { bonus: b };
  for (const s of STATS) D[s] = p.st[s] + (b[s] || 0);
  const w = p.equip.weapon ? ITEMS[p.equip.weapon.id] : null;
  D.wtype = w ? w.wtype : 'punho';
  D.welem = w && w.elem ? w.elem : 'neutro';
  const wref = p.equip.weapon ? p.equip.weapon.ref : 0;
  const watk = w ? w.atk + wref * REFINE_ATK[w.tier] + (wref > 7 ? (wref - 7) * REFINE_ATK[w.tier] : 0) : 0;
  const ranged = D.wtype === 'arco';
  const main = ranged ? D.des : D.for, sec = ranged ? D.for : D.des;
  D.atk = Math.floor((main + Math.pow(Math.floor(main / 10), 2) + Math.floor(sec / 5) + Math.floor(D.sor / 5) + p.baseLv / 4 + watk * (1 + main / 200) + (b.atk || 0)) * (1 + (b.atkPct || 0) / 100));
  const wmatk = w && w.matk ? w.matk + wref * REFINE_ATK[w.tier] : 0;
  D.matk = Math.floor((D.int * 1.2 + Math.pow(Math.floor(D.int / 7), 2) + p.baseLv / 4 + wmatk * (1 + D.int / 200) + (b.matk || 0)) * (1 + (b.matkPct || 0) / 100));
  let def = 0, mdef = 0;
  for (const slot of ['armor', 'head']) { const e = p.equip[slot]; if (!e) continue; const it = ITEMS[e.id]; def += it.def + e.ref * (slot === 'armor' ? 1.5 : 1); mdef += it.mdef || 0; }
  D.def = Math.floor(def + (b.def || 0));
  D.vitDef = Math.floor(D.vit * 0.5 + p.baseLv * 0.2);
  D.mdef = Math.floor(mdef + D.int / 2 + (b.mdef || 0));
  D.hit = Math.floor(p.baseLv + D.des + D.sor / 3 + 10 + (b.hit || 0));
  D.flee = Math.floor(p.baseLv + D.agi + D.sor / 5 + 10 + (b.flee || 0));
  D.crit = Math.round((1 + D.sor * 0.3 + (b.crit || 0)) * 10) / 10;
  const wmod = { punho: 1.05, adaga: 1.12, espada: 1, cajado: 0.9, arco: 0.95, maca: 0.95 }[D.wtype];
  D.aspd = Math.min(5, cls.aspd * wmod * (1 + D.agi * 0.012 + D.des * 0.003) * (1 + (b.aspdPct || 0) / 100));
  D.maxHp = Math.floor(((40 + cls.hp * p.baseLv + cls.hp * p.baseLv * p.baseLv * 0.06) * (1 + D.vit / 100) + (b.maxHp || 0)) * (1 + (b.maxHpPct || 0) / 100));
  D.maxSp = Math.floor(((12 + cls.sp * p.baseLv * 1.2) * (1 + D.int / 100) + (b.maxSp || 0)) * (1 + (b.maxSpPct || 0) / 100));
  D.range = ranged ? 7 + (b.range || 0) : 1.6;
  D.moveSpd = 4.3 * (1 + (b.moveSpd || 0) / 100);
  D.castMul = Math.max(0.15, (1 - D.des / 150) * (1 - (b.castPct || 0) / 100));
  D.hpRegen = (D.maxHp * 0.012 + D.vit * 0.3 + 1) * (1 + (b.hpRegenPct || 0) / 100);
  D.spRegen = (D.maxSp * 0.02 + D.int * 0.25 + 1) * (1 + (b.spRegenPct || 0) / 100);
  D.race = b.race || {}; D.resist = b.resist || {};
  return D;
}

// ---- Fórmulas de dano ----
function physDamage(D, mob, mult = 1, elem = null, opts = {}) {
  const md = mob.def;
  const critChance = opts.noCrit ? 0 : D.crit;
  const crit = Math.random() * 100 < critChance;
  if (!crit && !opts.sure) {
    const chance = clamp(80 + D.hit - md.flee, 5, 100);
    if (Math.random() * 100 >= chance) return { miss: true, dmg: 0 };
  }
  let dmg = D.atk * rand(0.9, 1.1) * mult;
  dmg *= WEAPON_SIZE[D.wtype][md.size];
  dmg *= elemMod(elem || D.welem, md.elem);
  dmg *= 1 + (D.race[md.race] || 0) / 100;
  if (crit) dmg *= 1.4; else dmg *= 100 / (100 + md.def);
  return { dmg: Math.max(1, Math.round(dmg)), crit };
}
function magicDamage(D, mob, mult = 1, elem = 'neutro') {
  const md = mob.def;
  let dmg = D.matk * rand(0.92, 1.08) * mult * elemMod(elem, md.elem);
  dmg *= 1 + (D.race[md.race] || 0) / 100;
  dmg *= 100 / (100 + md.mdef);
  return { dmg: Math.max(1, Math.round(dmg)), crit: false };
}
function mobDamage(mob, D, magic = false) {
  const md = mob.def;
  if (!magic) {
    const chance = clamp(80 + md.hit - D.flee, 5, 95);
    if (Math.random() * 100 >= chance) return { miss: true, dmg: 0 };
  }
  let dmg = rand(md.atk[0], md.atk[1]) * (mob.enraged ? 1.25 : 1);
  if (magic) dmg = dmg * 1.05 * 100 / (100 + D.mdef);
  else dmg = dmg * 120 / (120 + D.def * 2) - D.vitDef;
  dmg *= 1 - clamp(D.resist[md.elem] || 0, 0, 80) / 100;
  return { dmg: Math.max(1, Math.round(dmg)) };
}
