const { seg, eo, eio, eob, lerp } = kit;
Object.assign(W, {
  // Lumis da rua: gota com folha, nuvem flutuante e pedrinha com cristal. Pes em (0,0).
  lumi(cls, kind, tone) {
    const e = (x, y, r) => '<ellipse class="o" cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 1.25) + '" style="fill:var(--ground);stroke-width:6px"/><ellipse cx="' + (x + 2) + '" cy="' + (y + 3) + '" rx="' + (r * 0.55) + '" ry="' + (r * 0.75) + '" style="fill:var(--second)"/><circle cx="' + (x - 4) + '" cy="' + (y - 6) + '" r="' + (r * 0.24) + '" style="fill:var(--ground)"/>';
    const smile = (y) => '<path d="M-14 ' + y + ' Q0 ' + (y + 16) + ' 14 ' + y + '" style="fill:none;stroke:var(--second);stroke-width:7;stroke-linecap:round"/>';
    let b;
    if (kind === 'gota') b = '<path class="o" d="M0 -196 Q96 -92 80 -40 Q62 0 0 0 Q-62 0 -80 -40 Q-96 -92 0 -196 Z" style="fill:' + tone + '"/><path class="o" d="M0 -192 q28 -54 74 -38 q-18 48 -74 38 Z" style="fill:var(--accent);stroke-width:7px"/><ellipse cx="-34" cy="-36" rx="16" ry="9" style="fill:var(--cheek)"/><ellipse cx="34" cy="-36" rx="16" ry="9" style="fill:var(--cheek)"/>' + e(-28, -74, 20) + e(28, -74, 20) + smile(-40);
    else if (kind === 'nuvem') b = '<circle class="o" cx="-46" cy="-112" r="50" style="fill:' + tone + '"/><circle class="o" cx="36" cy="-124" r="58" style="fill:' + tone + '"/><ellipse class="o" cx="0" cy="-66" rx="116" ry="62" style="fill:' + tone + '"/><path d="M-60 -6 q10 30 0 54 M0 0 q10 34 0 62 M60 -6 q10 30 0 54" style="fill:none;stroke:var(--main);stroke-width:9;stroke-linecap:round"/>' + e(-34, -76, 18) + e(34, -76, 18) + smile(-44);
    else b = '<ellipse class="o" cx="-40" cy="-6" rx="26" ry="14" style="fill:var(--second);stroke-width:6px"/><ellipse class="o" cx="40" cy="-6" rx="26" ry="14" style="fill:var(--second);stroke-width:6px"/><path class="o" d="M-20 -140 L4 -212 L30 -140 Z" style="fill:var(--accent);stroke-width:7px"/><rect class="o" x="-86" y="-146" width="172" height="140" rx="38" style="fill:' + tone + '"/><path d="M-80 -112 Q-40 -86 0 -112 T80 -112 V-120 Q80 -140 54 -140 H-54 Q-80 -140 -80 -120 Z" style="fill:var(--glow)"/>' + e(-32, -66, 19) + e(32, -66, 19) + smile(-30);
    return '<g class="' + cls + '"><ellipse cx="0" cy="' + (kind === 'nuvem' ? 90 : 4) + '" rx="80" ry="13" style="fill:var(--shade)"/>' + b + '</g>';
  },
  // A turma espalhada pela rua. Cada um: lugar, tamanho, quando aparece e como se mexe.
  crowd: [['gota', 'var(--main)', 150, 1500, 1, 1.5, 0], ['pedra', 'var(--hill)', 350, 1330, 0.7, 1.9, 1], ['nuvem', 'var(--ground)', 240, 830, 0.9, 2.3, 2], ['gota', 'var(--cheek)', 940, 1540, 0.9, 2.7, 0],
    ['pedra', 'var(--lilac)', 800, 1300, 0.6, 3.1, 1], ['nuvem', 'var(--cheek)', 830, 930, 0.7, 3.5, 2], ['gota', 'var(--glow)', 190, 925, 0.5, 3.9, 0]],
  crowdMarkup(id) { return W.crowd.map((c, i) => '<g class="' + id + '-lumi' + i + '">' + W.lumi(id + '-l' + i, c[0], c[1]) + '</g>').join(''); },
  crowdRender(kit, els, t, t0) {
    W.crowd.forEach((c, i) => {
      const k = kit.eob(kit.seg(t, c[5] - t0, c[5] - t0 + 0.5), 1.7), ph = t * Math.PI + i * 1.3;
      const hop = c[6] === 0 ? Math.abs(Math.sin(ph)) : 0, fl = c[6] === 2 ? Math.sin(ph * 0.5) : 0, rock = c[6] === 1 ? 5 * Math.sin(ph) : 0;
      els[i].setAttribute('transform', 'translate(' + (c[2] + 30 * fl).toFixed(1) + ' ' + (c[3] - 46 * hop * c[4] + 14 * Math.cos(ph * 0.5) * (c[6] === 2 ? 1 : 0)).toFixed(1) + ') rotate(' + rock.toFixed(1) + ') scale(' + (c[4] * k * (1 + 0.08 * (1 - hop) * (c[6] === 0 ? 1 : 0))).toFixed(3) + ' ' + (c[4] * k * (1 - 0.08 * (1 - hop) * (c[6] === 0 ? 1 : 0))).toFixed(3) + ')');
    });
  }
});
kit.scene('rua', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art rua-cam" viewBox="0 0 1080 1920">' + W.street(kit, 'rua') + W.crowdMarkup('rua') +
      '<g class="rua-nikowrap">' + W.niko('rua-niko') + '</g><g class="rua-lumiwrap">' + W.zupi('rua-zupi') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble rua-b1">Uau! Tem criatura em todo canto!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr rua-b2">Bem-vindo a Luminária, o mundo dos Lumis.</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble rua-b3">Tá… isso NÃO é a minha rua.</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.rua-cam'); this.cam.style.transformOrigin = '540px 1300px';
    this.pose = W.nikoBind(q('.rua-niko'), 'rua-niko');
    this.zupi = W.zupiBind(q('.rua-zupi'), 'rua-zupi');
    this.els = W.crowd.map((c, i) => q('.rua-lumi' + i));
    this.sky = q('.rua-sky');
    this.b1 = q('.rua-b1'); this.b2 = q('.rua-b2'); this.b3 = q('.rua-b3');
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(' + (1 + 0.05 * eio(seg(t, 0, 9))).toFixed(4) + ')';
    this.sky.setAttribute('transform', 'translate(' + (-3 * t).toFixed(1) + ' 0)');
    const inn = eo(seg(t, 0, 1.5)), running = 1 - seg(t, 1.3, 1.6), sw = 26 * Math.sin(t * 14) * running, wow = t > 1.6 && t < 4.6;
    const peek = Math.sin(Math.PI * seg(t, 4.8, 7.4));
    this.pose({ x: lerp(-220, 540, inn), y: 1660 - 24 * Math.abs(Math.sin(t * 14)) * running - 50 * Math.sin(Math.PI * seg(t, 1.6, 2.0)), s: 0.85, sq: 0.012 * Math.sin(Math.PI * t),
      armL: sw + (wow ? 120 : 0) * eob(seg(t, 1.6, 2.0)) + 4 * Math.sin(Math.PI * t), armR: -sw + (wow ? 120 : 0) * eob(seg(t, 1.6, 2.0)), head: 8 * running + 8 * Math.sin(2 * Math.PI * seg(t, 4.8, 7.4)),
      eyes: wow ? 1.14 : W.blink(t), gasp: wow, look: peek > 0 ? Math.sin(2 * Math.PI * seg(t, 4.8, 7.4)) : 0, lookY: wow ? -0.6 : 0, frizz: 1 });
    const zin = eo(seg(t, 0, 1.2)), zb = Math.abs(Math.sin(t * Math.PI * 1.5));
    this.zupi({ x: lerp(100, 800, zin), y: 1690 - 80 * zb, s: 0.9, sq: 0.1 * Math.pow(1 - zb, 3), ant: 16 * Math.sin(2 * Math.PI * t), glow: 0.35 });
    W.crowdRender(kit, this.els, t, 0);
    W.pop(kit, this.b1, t, 2.1, 4.6);
    W.pop(kit, this.b2, t, 4.9, 7.6);
    W.pop(kit, this.b3, t, 7.9);
  }
});