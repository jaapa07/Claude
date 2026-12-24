// Vendinha da Dora.
import { PIPAS } from './gente.js';
import { VELAS } from './jangada.js';
import { veste } from './mat.js';
import { lerp } from './ruido.js';
import { PEIXES, LOJA, ICO } from './dados.js';
import { $ } from './ui-base.js';

export const VENDINHA = {
  // ---------- vendinha
  loja() { const j = this.j; j.preso = true; this.naLoja = 1; $('#loja').hidden = false; document.exitPointerLock?.(); this.poeLoja(); },
  fechaLoja() { if (!this.naLoja) return; this.naLoja = 0; $('#loja').hidden = true; this.j.preso = false; this.j.trava?.(); this.j.salva(); },
  poeLoja() { const j = this.j, E = j.E, D = $('#loja ul'); D.innerHTML = ''; $('#loja .saldo').textContent = E.buz || 0; const li = (nome, sub, txt, f, off, cor) => { const l = document.createElement('li'), s = document.createElement('span'), i = document.createElement('i'), m = document.createElement('small'), b = document.createElement('button'); s.textContent = nome; m.textContent = sub; s.append(m); if (Array.isArray(cor)) i.style.background = `linear-gradient(${cor[0]} 0 45%,${cor[1]} 0 60%,${cor[0]} 0)`; else { i.className = 'v'; i.innerHTML = `<svg viewBox="0 0 40 40" fill="none" stroke="#0b3440" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICO[cor] || ICO.peixe}</svg>`; } b.textContent = txt; b.disabled = !!off; b.onclick = f; l.append(i, s, b); D.append(l); }; const bo = E.bolsa || []; if (bo.length) { const v = bo.reduce((a, [id, cm]) => a + this.preco(id, cm), 0); li(`Vender ${bo.length} ${bo.length > 1 ? 'peixes' : 'peixe'}`, 'O álbum guarda o recorde', `+${v}`, () => { E.bolsa = []; this.paga(v); this.poeLoja(); }); }
    for (const it of LOJA) { const tem = E.itens[it.id], usa = it.roupa ? E.roupa === it.id : it.id === 'chapeu' ? E.chapeu : it.vela ? E.vela === it.vela : it.pipa ? E.pipa === it.pipa : 0, veste = it.roupa || it.id === 'chapeu' || it.vela || it.pipa; li(it.nome, it.sub, tem ? veste ? (usa ? 'Tirar' : 'Usar') : 'Seu' : `${it.preco}`, () => { if (!tem) { if ((E.buz || 0) < it.preco) return; this.paga(-it.preco); E.itens[it.id] = 1; j.som.toca('ok'); if (it.id === 'garrafao') { E.extra += 24; j.fol(); } if (it.pipa) E.pipas.push(it.pipa); j.camp?.evento('compra', it.id); } if (veste) { if (it.roupa) E.roupa = usa ? '' : it.id; else if (it.vela) E.vela = usa ? 0 : it.vela; else if (it.pipa) { E.pipa = usa ? 0 : it.pipa; j.jog.trocaPipa(E.pipa); } else E.chapeu = usa ? 0 : 1; this.veste(); j.som.toca('ui'); } this.poeLoja(); }, !tem && (E.buz || 0) < it.preco || tem && !veste, it.roupa || (it.vela ? VELAS[it.vela] : it.pipa ? PIPAS[it.pipa] : it.id)); } },
  preco(id, cm) { const [, , a, b, , p] = PEIXES[id]; return Math.max(2, Math.round(p * lerp(.6, 1.7, (cm - a) / (b - a)))); }
,
};
