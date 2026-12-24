// Caixa de fala: retrato de quem fala, letras, escolhas e continuação.
import { $, tecla } from './ui-base.js';
import { retrato, preparaRetratos } from './retratos.js';

// letras por segundo: a preguiça e o jabuti falam devagar, o mico e a maritaca atropelam
const RITMO = { Moacir: 25, Raimundo: 30, Tonho: 38, Nina: 58, Bel: 66, Lia: 56 }, PAPEL = /^(Papel|Diário)/; setTimeout(preparaRetratos, 5000);
export const UI_FALA = {
  // falas
  fala(nome, linhas, op, voz = 440) {
    { const c = this.jogo?.cia; if (c && c.eu !== 'teo') { nome = c.trata(nome); linhas = [].concat(linhas).map(l => c.trata(l)); } }
    $('#cartao').classList.remove('on'); const c = this.el.fala, [b, , , im] = c.children, r = retrato(nome); im.onerror ||= () => { im.hidden = true; im.removeAttribute('src'); c.classList.add('sem'); };
    return new Promise(ok => {
      this.fl = { nome, linhas: [].concat(linhas), i: 0, op, ok, voz, n: 0, v: RITMO[nome] || 46 }; const novo = c.hidden ? 'entra' : b.textContent !== nome ? 'troca' : ''; c.hidden = false; b.textContent = nome; c.classList.toggle('sem', !r); c.classList.toggle('papel', PAPEL.test(nome));
      im.hidden = !r; if (r && im.getAttribute('src') !== r) im.src = r; c.classList.remove('entra', 'troca'); if (novo) { void c.offsetWidth; c.classList.add(novo); } this.mostra();
    });
  },
  // a frase inteira já ocupa o lugar dela: a caixa não cresce nem a palavra pula de linha enquanto as letras saem
  mostra() { const f = this.fl, c = this.el.fala, p = c.children[1]; f.n = 0; f.esp = 0; f.txt = f.linhas[f.i]; p.innerHTML = '<span></span><i></i>'; p.lastChild.textContent = f.txt; c.children[2].innerHTML = ''; c.children[2].dataset.k = tecla('E'); f.pronta = false; c.classList.add('fala'); c.classList.remove('escolhe'); this.jogo?.aoLinha?.(f); },
  letras(dt, som) {
    const f = this.fl; if (!f || f.pronta) return; if (f.esp > 0 && f.n < 1e3) { f.esp -= dt; return; } const c = this.el.fala, [d, r] = c.children[1].children, a = f.n | 0; f.n += dt * f.v; const b = Math.min(f.txt.length, f.n | 0); if (b > a) { d.textContent = f.txt.slice(0, b); r.textContent = f.txt.slice(b); if (b % 3 === 0 && /\S/.test(f.txt[b - 1])) som(f.voz); }
    // respira nas vírgulas e nos pontos
    if (b > a && b < f.txt.length && f.n < 1e3) f.esp = /[.!?]/.test(f.txt[b - 1]) && f.txt[b] === ' ' ? .22 : /[,:;]/.test(f.txt[b - 1]) ? .09 : 0;
    if (b >= f.txt.length) { d.textContent = f.txt; r.textContent = ''; f.pronta = true; c.classList.remove('fala'); if (f.op && f.i === f.linhas.length - 1) { const D = c.children[2]; c.classList.add('escolhe'); f.op.forEach((o, i) => { const k = document.createElement('button'); k.textContent = o; k.onclick = () => this.responde(i); D.append(k); }); document.exitPointerLock?.(); D.firstChild?.focus({ preventScroll: true }); } }
  },
  avanca() { const f = this.fl; if (!f) return; if (!f.pronta) { f.n = 1e4; return; } if (f.i < f.linhas.length - 1) { f.i++; this.mostra(); } else if (!f.op) this.responde(0); },
  responde(i) { const f = this.fl; if (f.op) this.trava?.(); this.fl = null; this.el.fala.hidden = true; f.ok(i); },
  // onde começa o que a caixa tapa, em pixels do alto da tela
  topoFala() { const c = this.el.fala; return c.hidden ? innerHeight * .7 : c.getBoundingClientRect().top - (innerWidth < innerHeight ? 44 : 12); },
};
