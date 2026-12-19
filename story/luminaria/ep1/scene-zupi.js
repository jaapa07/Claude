const { seg, eo, eio, eob, lerp } = kit;
Object.assign(W, {
  // Zupi: bolinha amarela com antena de lampada, barbatanas roxas e pezinhos. Pes em (0,0); a antena gira no seu proprio grupo.
  zupi(cls) {
    const eye = (x) => '<ellipse class="o" cx="' + x + '" cy="-112" rx="24" ry="30" style="fill:var(--ground);stroke-width:6px"/><ellipse cx="' + (x + 2) + '" cy="-108" rx="13" ry="18" style="fill:var(--second)"/><circle cx="' + (x - 4) + '" cy="-120" r="6" style="fill:var(--ground)"/>';
    let rays = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays += 'M' + (40 * Math.cos(a)).toFixed(0) + ' ' + (40 * Math.sin(a)).toFixed(0) + ' L' + (74 * Math.cos(a)).toFixed(0) + ' ' + (74 * Math.sin(a)).toFixed(0) + ' '; }
    return '<g class="' + cls + '"><ellipse cx="0" cy="4" rx="96" ry="16" style="fill:var(--shade)"/>' +
      '<ellipse class="o" cx="-44" cy="-8" rx="34" ry="18" style="fill:var(--main);stroke-width:8px"/><ellipse class="o" cx="44" cy="-8" rx="34" ry="18" style="fill:var(--main);stroke-width:8px"/>' +
      '<path class="o" d="M-92 -110 q-66 -30 -60 34 q30 10 62 -4 Z" style="fill:var(--main);stroke-width:8px"/><path class="o" d="M92 -110 q66 -30 60 34 q-30 10 -62 -4 Z" style="fill:var(--main);stroke-width:8px"/>' +
      '<g class="' + cls + '-ant" transform="translate(0 -186)"><path d="M0 0 Q-6 -50 26 -74" style="fill:none;stroke:var(--second);stroke-width:10;stroke-linecap:round"/>' +
        '<g transform="translate(34 -90)"><path class="' + cls + '-rays" d="' + rays + '" style="fill:none;stroke:var(--accent);stroke-width:10;stroke-linecap:round"/><circle class="o" r="28" style="fill:var(--glow);stroke-width:8px"/><circle cx="-8" cy="-8" r="8" style="fill:var(--ground)"/></g></g>' +
      '<ellipse class="o" cx="0" cy="-98" rx="104" ry="94" style="fill:var(--accent)"/><ellipse cx="0" cy="-58" rx="62" ry="44" style="fill:var(--glow)"/>' +
      '<circle cx="-26" cy="-166" r="8" style="fill:var(--main)"/><circle cx="0" cy="-174" r="8" style="fill:var(--main)"/><circle cx="26" cy="-166" r="8" style="fill:var(--main)"/>' +
      eye(-40) + eye(40) + '<path d="M-16 -76 Q0 -58 16 -76" style="fill:none;stroke:var(--second);stroke-width:7;stroke-linecap:round"/></g>';
  },
  zupiBind(g, cls) {
    const ant = g.querySelector('.' + cls + '-ant'), rays = g.querySelector('.' + cls + '-rays');
    return (o) => {
      const s = o.s || 1, sq = o.sq || 0, gl = o.glow || 0;
      g.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ') rotate(' + (o.rot || 0).toFixed(1) + ') scale(' + (s * (o.flip || 1) * (1 + sq * 0.7)).toFixed(3) + ' ' + (s * (1 - sq)).toFixed(3) + ')');
      ant.setAttribute('transform', 'translate(0 -186) rotate(' + (o.ant || 0).toFixed(1) + ')');
      rays.style.opacity = gl; rays.setAttribute('transform', 'scale(' + (0.6 + 0.6 * gl).toFixed(3) + ')');
    };
  }
});
kit.scene('zupi', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art zupi-cam" viewBox="0 0 1080 1920">' + W.room(kit, 'zupi') + '<g class="zupi-nikowrap">' + W.niko('zupi-niko') + '</g><g class="zupi-lumiwrap">' + W.zupi('zupi-lumi') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble zupi-b1">AAAH! Tem um bicho na minha cama!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble zupi-b2">Zu-piii!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr zupi-b3">É um Zupi: um Lumi elétrico… e muito curioso.</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.zupi-cam'); this.cam.style.transformOrigin = '540px 620px';
    this.pose = W.nikoBind(q('.zupi-niko'), 'zupi-niko');
    this.lumi = W.zupiBind(q('.zupi-lumi'), 'zupi-lumi');
    this.b1 = q('.zupi-b1'); this.b2 = q('.zupi-b2'); this.b3 = q('.zupi-b3');
  },
  render(t, kit) {
    const back = 1 - eio(seg(t, 0.3, 1.6));
    this.cam.style.transform = 'translateY(' + (140 * back).toFixed(1) + 'px) scale(' + (1 + 0.12 * back).toFixed(4) + ')';
    const drop = 1 - eio(seg(t, 0.4, 1.4)), startle = eob(seg(t, 2.3, 2.7), 1.6), calm = eio(seg(t, 4.9, 5.8));
    const scared = t > 2.3 && t < 4.9, arm = 150 * drop + 80 * startle * (1 - calm) + 4 * Math.sin(Math.PI * t);
    this.pose({ x: 560 + 90 * startle - 50 * eio(seg(t, 7, 8.5)), y: 1640 - 60 * Math.sin(Math.PI * seg(t, 2.3, 2.7)), s: 0.9, sq: 0.012 * Math.sin(Math.PI * t),
      armL: arm, armR: arm, head: 2 * drop - 7 * calm + 2 * Math.sin(Math.PI * t) * calm,
      eyes: t < 1 || scared ? 1.14 : W.blink(t), gasp: t < 1 || scared, look: t > 1.6 ? -1 : 0 });
    const p = seg(t, 1.5, 2.3), amp = 90 * (1 - seg(t, 8.6, 9.6)), b = Math.abs(Math.sin((t - 2.3) * 3.0));
    const landed = t >= 2.3;
    this.lumi({ x: landed ? 290 : lerp(-170, 290, p), y: landed ? 1335 - amp * b : lerp(1150, 1335, p) - 280 * Math.sin(Math.PI * p), s: 1,
      sq: landed ? 0.14 * Math.pow(1 - b, 3) * amp / 90 : 0, rot: landed ? 0 : lerp(-200, 0, p), ant: 16 * Math.sin(2 * Math.PI * t), glow: landed ? 0.35 + 0.3 * Math.sin(2 * Math.PI * t * 1.5) * (1 - seg(t, 9, 10)) : 0.2 });
    W.pop(kit, this.b1, t, 2.8, 4.8);
    W.pop(kit, this.b2, t, 5.1, 6.6);
    W.pop(kit, this.b3, t, 6.9);
  }
});