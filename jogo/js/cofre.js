// Jogos salvos: três espaços neste aparelho e um código para levar o progresso a outro.
import { MAPS } from './data.js';
const K = ['mare-de-vidro-1', 'mare-de-vidro-2', 'mare-de-vidro-3'], ATUAL = 'mare-de-vidro-atual';
const pega = k => { try { return localStorage.getItem(k); } catch { return null; } }, poe = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
export const vale = d => !!(d && d.party?.teo && MAPS[d.map]);
export const espaco = () => Math.max(0, Math.min(2, +pega(ATUAL) || 0));
export const troca = n => poe(ATUAL, String(n));
export function le(n = espaco()) { try { const d = JSON.parse(pega(K[n])); return vale(d) ? d : null; } catch { return null; } }
export const grava = (S, n = espaco()) => poe(K[n], JSON.stringify(S));
export const apaga = n => poe(K[n], null);
// ---------- código para copiar ----------
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const soma = u => { let h = 2166136261; for (const b of u) h = Math.imul(h ^ b, 16777619); return (h >>> 0).toString(36); };
const passa = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
export async function codigo(S) { const u = new TextEncoder().encode(JSON.stringify(S)); if (typeof CompressionStream === 'function') try { return `MARE2.${soma(u)}.${b64(await passa(u, new CompressionStream('deflate-raw')))}`; } catch { } return `MARE1.${soma(u)}.${b64(u)}`; }
/** só entram números, listas e textos simples: um código vindo de outra pessoa não pode trazer mais nada */
function limpo(v, p = 0) {
  if (p > 6) throw 0; if (v === null || typeof v === 'boolean') return v; if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (typeof v === 'string') { if (!/^[\w.,:+-]{0,60}$/.test(v)) throw 0; return v; }
  if (Array.isArray(v)) return v.slice(0, 500).map(q => limpo(q, p + 1)); const o = {}; for (const [k, q] of Object.entries(v)) { if (k === '__proto__' || k === 'constructor' || !/^[\w.,+-]{1,40}$/.test(k)) continue; o[k] = limpo(q, p + 1); } return o;
}
/** devolve o jogo salvo que está no código, ou null se ele estiver incompleto ou errado */
export async function abre(txt) {
  try { const m = /^MARE([12])\.(\w+)\.([\w-]+)$/.exec(txt.replace(/\s+/g, '')); if (!m) return null; let u = de64(m[3]); if (m[1] === '2') { if (typeof DecompressionStream !== 'function') return null; u = await passa(u, new DecompressionStream('deflate-raw')); } if (u.length > 4e5 || soma(u) !== m[2]) return null; const d = limpo(JSON.parse(new TextDecoder().decode(u))); return vale(d) ? d : null; } catch { return null; }
}
