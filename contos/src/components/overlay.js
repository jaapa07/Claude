import { sseg, clamp } from '../timeline/util.js';

// Legendas no estilo dos vídeos curtos virais, desenhadas em função de T (entram no quadro exportado):
// blocos de até 3 palavras, palavra falada em destaque, "pop" ao entrar. As falas do gancho (0–5 s) são gigantes
// e centralizadas. Texto final da história ao fim.
const WHO = { narrador: '#ffffff', hana: '#ffd2e0', vovo: '#cfe2ff', espirito: '#ffe6a0', takeshi: '#ffe08a', ren: '#bfe4ff', mei: '#bff4ff' };
const NAMES = { hana: 'HANA', vovo: 'VOVÔ KENJI', espirito: 'ESPÍRITO DO TEMPLO', takeshi: 'TAKESHI', ren: 'REN', mei: 'PRINCESA MEI' };

function chunks(text) {                                         // agrupa em blocos curtos (≤ 3 palavras, ≤ 18 letras)
  const words = text.split(/\s+/), out = []; let cur = [];
  for (const w of words) { const len = cur.join(' ').length + w.length; if (cur.length && (cur.length >= 3 || len > 18)) { out.push(cur); cur = []; } cur.push(w); if (/[.!?…,:]$/.test(w) && cur.length >= 2) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur); return out;
}

export class Overlay {
  constructor(root, spec) {
    this.spec = spec;
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('clean')) root.style.display = 'none'; // quadros sem legenda (trailers)
    root.innerHTML = '<div class="cap"><div class="who"></div><div class="txt"></div></div><div class="final"><div class="f1"></div><div class="f2"></div></div><div class="brand"></div>';
    const $ = (s) => root.querySelector(s);
    this.el = { cap: $('.cap'), who: $('.who'), txt: $('.txt'), final: $('.final'), f1: $('.f1'), f2: $('.f2'), brand: $('.brand') };
    this.el.f1.textContent = spec.final[0]; this.el.f2.textContent = spec.final[1]; this.el.brand.textContent = spec.title.toUpperCase();
    // pré-calcula os blocos de cada fala com o seu tempo (proporcional às letras)
    for (const l of spec.lines) {
      const cs = chunks(l.text), total = l.text.replace(/\s+/g, '').length; let acc = 0;
      l.chunks = cs.map((ws) => { const words = ws.map((w) => { const s = acc / total; acc += w.length; return { w, s, e: acc / total }; }); return { words, s: words[0].s, e: words[words.length - 1].e }; });
    }
    this.key = '';
  }
  update(T) {
    const e = this.el, line = this.spec.lines.find((l) => T >= l.at - 0.04 && T <= l.at + l.dur + 0.25);
    if (line) {
      const k = clamp((T - line.at) / line.dur), ci = Math.max(0, line.chunks.findIndex((c) => k < c.e + 0.001)), ch = line.chunks[ci === -1 ? line.chunks.length - 1 : ci];
      const key = line.id + ':' + ci;
      if (key !== this.key) {
        this.key = key; e.cap.className = 'cap' + (line.hook ? ' hook' : '') + (line.who === 'narrador' ? ' narr' : '');
        e.who.textContent = NAMES[line.who] ?? ''; e.who.style.display = NAMES[line.who] && !line.hook ? '' : 'none'; e.who.style.color = WHO[line.who];
        e.txt.innerHTML = ch.words.map((w) => `<span>${w.w}</span>`).join(' '); this.spans = [...e.txt.children]; this.chStart = line.at + ch.s * line.dur;
      }
      ch.words.forEach((w, i) => { const s = this.spans[i], on = k >= w.s - 0.02, active = k >= w.s - 0.02 && k < w.e + 0.02; s.style.opacity = on ? '1' : (line.hook ? '0' : '0.35'); s.className = active ? 'on' : ''; });
      const pop = clamp((T - this.chStart) / 0.12); e.txt.style.transform = `scale(${(line.hook ? 1.18 : 1.1) - (line.hook ? 0.18 : 0.1) * (1 - Math.pow(1 - pop, 3))})`;
      e.cap.style.display = ''; e.cap.style.opacity = 1 - sseg(T, line.at + line.dur + 0.05, line.at + line.dur + 0.25);
    } else { e.cap.style.display = 'none'; this.key = ''; }
    const fin = sseg(T, 87.5, 88.2);
    e.final.style.display = fin > 0.002 ? '' : 'none';
    if (fin > 0.002) { e.final.style.opacity = 1 - sseg(T, 89.55, 89.97); e.f1.style.opacity = sseg(T, 87.5, 88.1); e.f2.style.opacity = sseg(T, 88.0, 88.6); e.f2.style.transform = `scale(${(1.15 - 0.15 * sseg(T, 88.0, 88.8)).toFixed(3)})`; }
    e.brand.style.opacity = (T < 5.6 ? sseg(T, 4.2, 4.8) * (1 - sseg(T, 5.4, 5.9)) : 0) + (T > 88 ? 0 : 0);
  }
}
