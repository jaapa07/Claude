// ---------- Salvar / carregar ----------
// Formas de guardar o jogo:
//  1) Slots 1–3 no navegador (IndexedDB)
//  2) Salvamento automático em dois slots que se revezam (Auto e Auto anterior)
//  3) Código de save: texto compactado para copiar e colar (outro aparelho, bloco de notas, e-mail)
//  4) Arquivo .pfm para baixar e enviar de volta (mesmo conteúdo do código)
//  5) Backup de emergência do último código no armazenamento local, quando couber
let LAST_REPAIR = [];
const DB_NAME = 'prancheta-fm', DB_STORE = 'saves', SAVE_FMT = 3;
function idb() { return new Promise((res, rej) => { try { const r = indexedDB.open(DB_NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore(DB_STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); }
function idbPut(key, val) { return idb().then(db => new Promise((res, rej) => { const t = db.transaction(DB_STORE, 'readwrite'); t.objectStore(DB_STORE).put(val, key); t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('abortado')); })); }
function idbGet(key) { return idb().then(db => new Promise((res, rej) => { const t = db.transaction(DB_STORE, 'readonly'); const r = t.objectStore(DB_STORE).get(key); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); }

function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }
function serializeState() { S.rng = RNG_STATE; S.nextPid = NEXT_PID; S.nextCid = NEXT_CID; S.saveFmt = SAVE_FMT; return JSON.stringify(S); }
function metaOf() { const c = S.user.fired ? null : UC(); return { club: c ? c.name : 'Sem clube', season: S.season, week: S.week, t: S.savedAt, mgr: S.user.name }; }

let SAVE_Q = Promise.resolve();
// fila: dois salvamentos nunca rodam ao mesmo tempo
function saveGame(slot = 1) { const r = SAVE_Q.then(() => saveGameNow(slot)); SAVE_Q = r.catch(() => { }); return r; }
async function saveGameNow(slot) {
  S.savedAt = Date.now();
  const txt = serializeState(); const sum = fnv(txt);
  if (slot === 9) { // revezamento do automático: o anterior vira "Auto anterior"
    try { const prev = await idbGet('slot9'); if (prev) { await idbPut('slot8', prev); const m = saveMeta(9); if (m) localStorage.setItem('prancheta-meta-8', JSON.stringify(m)); } } catch (e) { }
  }
  await idbPut('slot' + slot, JSON.stringify({ fmt: SAVE_FMT, sum, len: txt.length, data: txt }));
  try { localStorage.setItem('prancheta-meta-' + slot, JSON.stringify(metaOf())); } catch (e) { }
  return { bytes: txt.length, sum };
}
async function loadGame(slot = 1) {
  const raw = await idbGet('slot' + slot);
  if (!raw) return false;
  let txt = raw;
  if (raw[0] === '{' && raw.startsWith('{"fmt":')) { const w = JSON.parse(raw); txt = w.data; if (fnv(txt) !== w.sum) throw new Error('save danificado (verificação falhou)'); }
  const obj = JSON.parse(txt); checkSaveShape(obj); restoreState(obj); return true;
}
function saveMeta(slot) { try { return JSON.parse(localStorage.getItem('prancheta-meta-' + slot)); } catch (e) { return null; } }

// ---- código de save (texto) ----
function b64FromBytes(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function bytesFromB64(b64) { const s = atob(b64); const u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return u8; }
async function gz(u8, mode) { const cs = mode === 'c' ? new CompressionStream('gzip') : new DecompressionStream('gzip'); const out = new Response(new Blob([u8]).stream().pipeThrough(cs)); return new Uint8Array(await out.arrayBuffer()); }
const canGzip = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
// Formato: PFM3.<z|r>.<soma>.<tamanho>.<base64>   (z = gzip, r = sem compressão)
async function exportCode() {
  const txt = serializeState(); const sum = fnv(txt); const bytes = new TextEncoder().encode(txt);
  const z = canGzip(); const body = b64FromBytes(z ? await gz(bytes, 'c') : bytes);
  const code = `PFM${SAVE_FMT}.${z ? 'z' : 'r'}.${sum}.${txt.length}.${body}`;
  try { if (code.length < 4.5e6) { localStorage.setItem('prancheta-backup-code', code); localStorage.setItem('prancheta-backup-meta', JSON.stringify(metaOf())); } } catch (e) { }
  return code;
}
async function decodeCode(code) {
  code = String(code || '').replace(/\s+/g, '');
  if (!code) throw new Error('Cole o código do save.');
  if (code[0] === '{') { const obj = JSON.parse(code); checkSaveShape(obj); return obj; } // saves antigos (JSON puro)
  const m = code.match(/^PFM(\d+)\.([zr])\.([0-9a-f]{8})\.(\d+)\.([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Error('Isso não parece um código de save do Prancheta.');
  if (+m[1] > SAVE_FMT) throw new Error('Este save é de uma versão mais nova do jogo.');
  let bytes; try { bytes = bytesFromB64(m[5]); } catch (e) { throw new Error('Código incompleto: copie o texto inteiro.'); }
  if (m[2] === 'z') { if (!canGzip()) throw new Error('Este navegador não abre saves compactados. Atualize o navegador.'); try { bytes = await gz(bytes, 'd'); } catch (e) { throw new Error('Código incompleto ou alterado: copie o texto inteiro.'); } }
  const txt = new TextDecoder().decode(bytes);
  if (txt.length !== +m[4] || fnv(txt) !== m[3]) throw new Error('Código incompleto ou alterado (verificação falhou).');
  const obj = JSON.parse(txt); checkSaveShape(obj); return obj;
}
async function importCode(code) { const obj = await decodeCode(code); restoreState(obj); return true; }
function downloadSaveFile(code) {
  const c = S.user.fired ? { short: 'SC' } : UC();
  const name = `prancheta_${(c.short || 'save').toLowerCase()}_${S.season}_s${S.week}.pfm`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return name;
}
function backupMeta() { try { return localStorage.getItem('prancheta-backup-code') ? JSON.parse(localStorage.getItem('prancheta-backup-meta')) : null; } catch (e) { return null; } }

// ---- verificação e reparo ----
function checkSaveShape(o) {
  const ok = o && typeof o === 'object' && o.clubs && o.players && o.comps && o.user && o.countries && typeof o.season === 'number' && typeof o.week === 'number';
  if (!ok) throw new Error('O save está incompleto.');
}
function restoreState(obj) {
  S = obj; if (S.credit == null) S.credit = 60;
  for (const c of Object.values(S.comps)) if (c.type === 'league') c.name = leagueName(c.country, c.tier);
  RNG_STATE = S.rng || 1; NEXT_PID = S.nextPid || (Math.max(...Object.keys(S.players).map(Number)) + 1); NEXT_CID = S.nextCid || 9999;
  LAST_REPAIR = repairState(); delete S.lastRepair;
}
// Corrige referências quebradas (nunca deveria ser preciso; o QA confere que volta vazio)
function repairState() {
  const fix = [];
  for (const c of Object.values(S.clubs)) {
    const seen = new Set(); const before = c.squad.length;
    c.squad = c.squad.filter(id => { const p = S.players[id]; if (!p || p.clubId !== c.id || seen.has(id)) return false; seen.add(id); return true; });
    if (c.squad.length !== before) { fix.push(`elenco ${c.short}: ${before - c.squad.length} ref.`); c.lineup = null; }
    if (!Number.isFinite(c.money)) { fix.push(`caixa ${c.short}`); c.money = 0; }
  }
  for (const p of Object.values(S.players)) {
    if (p.clubId && !S.clubs[p.clubId]) { fix.push(`clube inexistente ${p.id}`); p.clubId = 0; }
    else if (p.clubId && !S.clubs[p.clubId].squad.includes(p.id)) { S.clubs[p.clubId].squad.push(p.id); fix.push(`fora do elenco ${p.id}`); }
  }
  if (!S.clubs[S.user.clubId] && !S.user.fired) { fix.push('clube do técnico'); S.user.fired = true; }
  return fix;
}
