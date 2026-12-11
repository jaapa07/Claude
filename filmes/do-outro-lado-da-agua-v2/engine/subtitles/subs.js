// Overlay layer: series title + episode badge (cover), speaker-coloured captions with highlighted words,
// closing motto + next-episode card, and "writings" (text that appears in the world, e.g. letters on the water).
// Everything is laid out on a 1080×1920 board and scaled to the render size.
import * as THREE from 'three';
import { ss, seg } from '../core/lib.js';

export function buildOverlay(TL, W, H) {
  const board = document.createElement('div'); board.id = 'board'; board.style.transform = `scale(${W / 1080}, ${H / 1920})`;
  const EP = TL.EP || {};
  board.innerHTML = `
  <div id="title" class="ov"><div class="k">TEMPORADA 1</div><div class="l1">Do Outro Lado</div><div class="l2">da Água</div><div class="hanko">水</div>
    <div><span class="n">EP. ${EP.num ?? ''}</span><span class="et">${EP.title ?? ''}</span></div></div>
  <div id="motto" class="ov">${EP.motto || 'Toda água tem<br>dois lados.'}<span class="b">${EP.next ? 'PRÓXIMO EPISÓDIO' : 'FIM DA TEMPORADA'}</span><span class="nt">${EP.next || ''}</span></div>
  <div id="sub" class="ov"></div>`;
  document.body.appendChild(board);
  const $ = id => board.querySelector('#' + id), writes = [], v = new THREE.Vector3();
  const NAMES = TL.NAMES || {};
  return {
    update(s, t, a) {
      const o = s.ov ? s.ov(t) : {};
      for (const k of ['title', 'motto']) $(k).style.opacity = (o[k] ?? 0) * a;
      const sub = (TL.cues || []).find(q => t > q.t0 && t < q.t1), el = $('sub');
      el.innerHTML = sub ? sub.html : ''; el.className = 'ov ' + (sub?.who || '');
      el.style.opacity = sub ? Math.min(ss(seg(t, sub.t0, sub.t0 + .15)), 1 - ss(seg(t, sub.t1 - .15, sub.t1))) * (o.subs ?? 1) : 0;
      if (o.subTop !== undefined) el.style.top = o.subTop + 'px'; else el.style.top = '';
      // writings anchored in the world (projected through the shot camera)
      const ws = o.writes || [];
      while (writes.length < ws.length) { const d = document.createElement('div'); d.className = 'write'; board.appendChild(d); writes.push(d); }
      writes.forEach((d, i) => { const w = ws[i]; if (!w) { d.style.opacity = 0; return; }
        v.set(...w.p).project(s.S.cam); d.style.left = ((v.x + 1) / 2 * 1080) + 'px'; d.style.top = ((1 - v.y) / 2 * 1920) + 'px';
        d.textContent = w.text; d.style.fontSize = (w.size || 90) + 'px'; d.style.opacity = (w.k ?? 1) * a; d.style.transform = `translate(-50%,-50%) ${w.flip ? 'scaleY(-1)' : ''} rotate(${w.rot || 0}deg)`; if (w.color) d.style.color = w.color; });
    },
  };
}
