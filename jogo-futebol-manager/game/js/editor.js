// Editor e pacotes de nomes: o jogador pode renomear clubes, ligas e atletas.
// Tudo fica só neste aparelho (no save e no localStorage); o jogo publicado continua fictício.
const PACK_KEY = 'prancheta-pacote';
const POS_LIST = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PON', 'ATA'];
const POS_ALIAS = { GK: 'GOL', GOLEIRO: 'GOL', ZAG: 'ZAG', ZAGUEIRO: 'ZAG', CB: 'ZAG', DEF: 'ZAG', LD: 'LAT', LE: 'LAT', LAT: 'LAT', LATERAL: 'LAT', LB: 'LAT', RB: 'LAT', VOL: 'VOL', VOLANTE: 'VOL', DM: 'VOL', CDM: 'VOL', MC: 'MEI', MEI: 'MEI', MEIA: 'MEI', CM: 'MEI', CAM: 'MEI', MID: 'MEI', PE: 'PON', PD: 'PON', PON: 'PON', PONTA: 'PON', LW: 'PON', RW: 'PON', ATA: 'ATA', ATACANTE: 'ATA', CA: 'ATA', ST: 'ATA', CF: 'ATA', FW: 'ATA' };
function normPos(s) { const k = String(s || '').trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return POS_ALIAS[k] || (POS_LIST.includes(k) ? k : null); }

// refaz os atributos para outra posição mantendo (ou mudando) o nível
function rebuildAttrs(p, pos, target) {
  const base = target / 5, w = POS_W[pos];
  for (const k of ATTRS) {
    let v = w[k] ? base + 0.4 + gauss() * 1.2 : base - 3 + gauss() * 2;
    if (k === 'ref' && pos !== 'GOL') v = ri(1, 5);
    if (pos === 'GOL' && (k === 'fin' || k === 'dri')) v = ri(1, 6);
    p.a[k] = clamp(Math.round(v), 1, 20);
  }
  p.pos = pos; p.alt = null; setPlayerLevel(p, target);
}
function setPlayerLevel(p, target) {
  target = clamp(Math.round(target), 20, 99);
  let prev = 0;
  for (let i = 0; i < 240; i++) {
    const o = ovr(p); if (o === target) break;
    const st = o < target ? 1 : -1;
    if (prev && st !== prev) break; prev = st;
    const keys = ATTRS.filter(k => POS_W[p.pos][k] && (st > 0 ? p.a[k] < 20 : p.a[k] > 1));
    if (!keys.length) break;
    const k = st > 0 ? keys.reduce((a, b) => p.a[a] <= p.a[b] ? a : b) : keys.reduce((a, b) => p.a[a] >= p.a[b] ? a : b);
    p.a[k] += st;
  }
  p.pot = Math.max(p.pot || 0, ovr(p));
}
function editPlayer(p, d) {
  if (d.nome) p.n = String(d.nome).trim().slice(0, 32);
  const age = parseInt(d.idade, 10); if (age >= 15 && age <= 45) p.age = age;
  const pos = normPos(d.pos); const lv = parseInt(d.forca, 10);
  if (pos && pos !== p.pos) rebuildAttrs(p, pos, lv >= 20 ? lv : ovr(p));
  else if (lv >= 20 && lv <= 99 && lv !== ovr(p)) setPlayerLevel(p, lv);
  if (d.nac && NAMES[d.nac]) p.nat = d.nac;
  S.known[p.id] = 1;
}

// aplica uma lista de jogadores ao elenco: casa por posição, depois qualquer um; sobra vira jogador novo
function applySquadList(c, list) {
  const co = countryOf(c);
  const sq = c.squad.map(id => S.players[id]).filter(p => p && !p.youth && p.clubId === c.id && !(p.loan && p.loan.from === c.id));
  const used = new Set(); let n = 0, add = 0;
  const firstFree = pos => sq.find(p => !used.has(p.id) && (!pos || p.pos === pos));
  for (const d of list) {
    if (!d || !d.nome) continue;
    const pos = normPos(d.pos);
    let p = firstFree(pos) || firstFree(null);
    if (!p) {
      if (c.squad.length >= 40) continue;
      const lv = parseInt(d.forca, 10) || Math.round(28 + c.rep * 0.52);
      p = genPlayer(pos || 'MEI', clamp(lv, 25, 95), parseInt(d.idade, 10) || 24, co.nat, c.id);
      p.wage = fairWage(p, co.wealth); p.until = S.season + ri(1, 3); p.clause = Math.round(valueOf(p) * 3);
      S.players[p.id] = p; c.squad.push(p.id); add++;
    }
    used.add(p.id); editPlayer(p, d); n++;
  }
  return { n, add };
}
function parseSquadText(txt) {
  return String(txt || '').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => {
    const f = l.split(/[;\t|]/).map(x => x.trim());
    // aceita "POS; Nome; idade; força" ou "Nome; POS; idade; força"
    let pos = f[0], nome = f[1]; if (!normPos(pos) && normPos(f[1])) { pos = f[1]; nome = f[0]; }
    if (f.length === 1) { nome = f[0]; pos = ''; }
    return { pos, nome, idade: f[2], forca: f[3] };
  });
}
function squadText(c) {
  const order = POS_LIST;
  return c.squad.map(id => S.players[id]).filter(p => p && !p.youth && p.clubId === c.id).sort((a, b) => order.indexOf(a.pos) - order.indexOf(b.pos) || ovr(b) - ovr(a))
    .map(p => `${p.pos}; ${p.n}; ${p.age}; ${ovr(p)}`).join('\n');
}

// ---------- pacote (arquivo .json) ----------
function buildPack(countryId) {
  const clubs = Object.values(S.clubs).filter(c => !countryId || c.country === countryId);
  const ligas = {}; for (const co of Object.values(S.countries)) if (!countryId || co.id === countryId) for (const l of co.leagues) ligas[l] = S.comps[l].name;
  return {
    formato: 'prancheta-pacote-1', nome: 'Meu pacote', ligas,
    clubes: clubs.map(c => ({ id: c.id, pais: c.country, de: c.name, nome: c.name, sigla: c.short, cidade: c.city, cores: [c.c1, c.c2], uniforme: c.pattern, jogadores: squadText(c).split('\n').filter(Boolean) }))
  };
}
function downloadPack(countryId) {
  const pk = buildPack(countryId);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(pk, null, 1)], { type: 'application/json' }));
  a.download = `prancheta_pacote_${(countryId || 'mundo').toLowerCase()}.json`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return a.download;
}
function parsePack(txt) {
  let pk; try { pk = JSON.parse(txt); } catch (e) { throw new Error('Arquivo não é um pacote válido (JSON com erro).'); }
  if (!pk || !Array.isArray(pk.clubes)) throw new Error('Pacote sem a lista "clubes".');
  return pk;
}
function applyPack(pk) {
  const r = { clubes: 0, jogadores: 0, ligas: 0, faltou: [] };
  const taken = new Set();
  const byName = {}; for (const c of Object.values(S.clubs)) byName[c.name.toLowerCase()] = c;
  for (const e of pk.clubes) {
    let c = (e.de && byName[String(e.de).toLowerCase()]) || (e.nome && byName[String(e.nome).toLowerCase()]);
    if ((!c || taken.has(c.id)) && e.id && S.clubs[e.id] && (!e.pais || S.clubs[e.id].country === e.pais)) c = S.clubs[e.id];
    if (!c || taken.has(c.id)) { r.faltou.push(e.de || e.nome || '?'); continue; }
    taken.add(c.id);
    if (e.nome && String(e.nome).trim().length >= 2) c.name = String(e.nome).trim().slice(0, 40);
    if (e.sigla) c.short = String(e.sigla).trim().toUpperCase().slice(0, 3);
    if (e.cidade) c.city = String(e.cidade).trim().slice(0, 30);
    if (Array.isArray(e.cores)) { if (/^#[0-9a-f]{6}$/i.test(e.cores[0])) c.c1 = e.cores[0]; if (/^#[0-9a-f]{6}$/i.test(e.cores[1])) c.c2 = e.cores[1]; }
    if (e.uniforme && PATTERNS.includes(e.uniforme)) c.pattern = e.uniforme;
    if (Array.isArray(e.jogadores) && e.jogadores.length) {
      const list = e.jogadores.map(j => typeof j === 'string' ? parseSquadText(j)[0] : j);
      r.jogadores += applySquadList(c, list).n;
    }
    r.clubes++;
  }
  if (pk.ligas) for (const [k, v] of Object.entries(pk.ligas)) {
    const comp = S.comps[k] || Object.values(S.comps).find(x => x.name === k);
    if (comp && v && String(v).trim()) { comp.name = String(v).trim().slice(0, 40); r.ligas++; }
  }
  if (typeof LVL_CACHE !== 'undefined') LVL_CACHE = {};
  return r;
}
function savedPack() { try { const t = localStorage.getItem(PACK_KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function storePack(pk) { try { localStorage.setItem(PACK_KEY, JSON.stringify(pk)); return true; } catch (e) { return false; } }
function dropPack() { try { localStorage.removeItem(PACK_KEY); } catch (e) { } }
function packSummary(r) { return `${r.clubes} clubes, ${r.jogadores} jogadores e ${r.ligas} ligas renomeados${r.faltou.length ? ` · ${r.faltou.length} clubes não encontrados` : ''}`; }
