// Caixa de fala: letras, escolhas e continuação.
import { $ } from './ui-base.js';

export const UI_FALA = {
  // falas
  fala(nome, linhas, op, voz = 440) { $('#cartao').classList.remove('on'); return new Promise(ok => { this.fl = { nome, linhas: [].concat(linhas), i: 0, op, ok, voz, n: 0 }; this.el.fala.hidden = false; this.el.fala.firstElementChild.textContent = nome; this.mostra(); }); },
  mostra() { const f = this.fl; f.n = 0; f.txt = f.linhas[f.i]; this.el.fala.children[1].textContent = ''; this.el.fala.children[2].innerHTML = ''; f.pronta = false; },
  letras(dt, som) { const f = this.fl; if (!f || f.pronta) return; const a = f.n | 0; f.n += dt * 46; const b = Math.min(f.txt.length, f.n | 0); if (b > a) { this.el.fala.children[1].textContent = f.txt.slice(0, b); if (b % 3 === 0 && /\S/.test(f.txt[b - 1])) som(f.voz); } if (b >= f.txt.length) { this.el.fala.children[1].textContent = f.txt; f.pronta = true; if (f.op && f.i === f.linhas.length - 1) { const D = this.el.fala.children[2]; f.op.forEach((o, i) => { const k = document.createElement('button'); k.textContent = o; k.onclick = () => this.responde(i); D.append(k); }); document.exitPointerLock?.(); D.firstChild?.focus({ preventScroll: true }); } } },
  avanca() { const f = this.fl; if (!f) return; if (!f.pronta) { f.n = 1e4; return; } if (f.i < f.linhas.length - 1) { f.i++; this.mostra(); } else if (!f.op) this.responde(0); },
  responde(i) { const f = this.fl; if (f.op) this.trava?.(); this.fl = null; this.el.fala.hidden = true; f.ok(i); },
};
