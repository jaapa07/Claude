const { seg, eo, eio, eob, lerp } = kit;
Object.assign(W, {
  // Dona Aurora: vestido comprido, xale dourado, coque e oculos redondos. Pes em (0,0); o braco que entrega gira no proprio grupo.
  dona(cls) {
    return '<g class="' + cls + '"><ellipse cx="0" cy="4" rx="150" ry="20" style="fill:var(--shade)"/>' +
      '<path d="M128 -260 V0" style="fill:none;stroke:var(--second);stroke-width:24;stroke-linecap:round"/><path d="M128 -260 V0" style="fill:none;stroke:var(--wood);stroke-width:10;stroke-linecap:round"/><circle class="o" cx="128" cy="-270" r="22" style="fill:var(--accent);stroke-width:7px"/>' +
      '<path class="o" d="M-78 -300 Q-118 -110 -132 -8 H132 Q118 -110 78 -300 Z" style="fill:var(--pants)"/><path d="M-126 -40 H126" style="stroke:var(--lilac);stroke-width:18;fill:none"/>' +
      '<g class="' + cls + '-arm" transform="translate(-78 -276)"><rect class="o" x="-24" y="-14" width="48" height="140" rx="24" style="fill:var(--pants)"/><circle class="o" cx="0" cy="134" r="26" style="fill:var(--skin)"/></g>' +
      '<path class="o" d="M-100 -312 Q0 -256 100 -312 L116 -214 Q0 -160 -116 -214 Z" style="fill:var(--accent)"/>' +
      '<g class="' + cls + '-head" transform="translate(0 -300)"><circle class="o" cx="0" cy="-318" r="62" style="fill:var(--wall)"/><ellipse class="o" cx="0" cy="-150" rx="168" ry="152" style="fill:var(--skin)"/>' +
        '<path d="M-172 -150 Q-176 -306 0 -306 Q176 -306 172 -150 Q120 -250 0 -246 Q-120 -250 -172 -150 Z" style="fill:var(--wall)"/><path d="M-172 -150 Q-176 -306 0 -306 Q176 -306 172 -150" class="o" style="fill:none"/>' +
        '<ellipse cx="-112" cy="-86" rx="30" ry="17" style="fill:var(--cheek)"/><ellipse cx="112" cy="-86" rx="30" ry="17" style="fill:var(--cheek)"/>' +
        '<path d="M-92 -138 Q-66 -164 -40 -138 M40 -138 Q66 -164 92 -138" style="fill:none;stroke:var(--second);stroke-width:9;stroke-linecap:round"/>' +
        '<circle class="o" cx="-66" cy="-142" r="46" style="fill:none;stroke-width:7px"/><circle class="o" cx="66" cy="-142" r="46" style="fill:none;stroke-width:7px"/><path d="M-20 -146 H20" style="stroke:var(--second);stroke-width:7;fill:none"/>' +
        '<path class="o" d="M-34 -66 Q0 -34 34 -66 Z" style="fill:var(--pants);stroke-width:7px"/></g></g>';
  },
  // A Orbe: esfera lilas com estrela dentro e um anel dourado inclinado, como um planetinha.
  orbe(cls) {
    return '<g class="' + cls + '"><circle class="' + cls + '-halo" r="96" style="fill:var(--glow)"/><circle class="o" r="54" style="fill:var(--lilac)"/><path d="M0 -30 L9 -9 L30 0 L9 9 L0 30 L-9 9 L-30 0 L-9 -9 Z" style="fill:var(--ground)"/><circle cx="-20" cy="-24" r="9" style="fill:var(--ground)"/>' +
      '<ellipse rx="84" ry="22" transform="rotate(-24)" style="fill:none;stroke:var(--second);stroke-width:20"/><ellipse rx="84" ry="22" transform="rotate(-24)" style="fill:none;stroke:var(--accent);stroke-width:9"/><path class="o" d="M-46 -28 A54 54 0 0 1 46 -28" style="fill:none"/></g>';
  },
  // O mapa de Luminaria, centrado em (0,0): 300 por 220. A trilha e a marca da torre tem classes para a cena acender.
  mapa(cls) {
    return '<g class="' + cls + '"><path class="o" d="M-150 -104 Q-76 -122 0 -104 T150 -104 V104 Q76 122 0 104 T-150 104 Z" style="fill:var(--ground)"/>' +
      '<path d="M-120 40 q30 -50 60 0 q26 -40 52 0 Z" style="fill:var(--hill)"/><path d="M-124 -62 q20 -18 40 0 q20 18 40 0" style="fill:none;stroke:var(--main);stroke-width:6;stroke-linecap:round"/><circle cx="-96" cy="72" r="11" style="fill:var(--main)"/>' +
      '<path class="' + cls + '-trail" d="M-96 72 Q-30 90 -10 30 T60 -10 T104 -60" pathLength="100" style="fill:none;stroke:var(--second);stroke-width:7;stroke-dasharray:6 6;stroke-linecap:round"/>' +
      '<g class="' + cls + '-mark" transform="translate(104 -60)"><circle r="26" style="fill:var(--accent)"/><path d="M-9 14 V-12 L-13 -18 H13 L9 -12 V14 Z" style="fill:var(--second)"/></g></g>';
  }
});
kit.scene('orbe', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art orbe-cam" viewBox="0 0 1080 1920">' + W.street(kit, 'orbe') + W.crowdMarkup('orbe') +
      '<g class="orbe-donawrap">' + W.dona('orbe-dona') + '</g><g class="orbe-nikowrap">' + W.niko('orbe-niko') + '</g><g class="orbe-lumiwrap">' + W.zupi('orbe-zupi') + '</g>' +
      '<g class="orbe-item">' + W.orbe('orbe-ball') + '</g><g class="orbe-map">' + W.mapa('orbe-mapa') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble orbe-b1">Um novato de cabelo em pé!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble orbe-b2">Tome esta Orbe… e este mapa de Luminária.</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble orbe-b3">Valeu… eu acho?</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.orbe-cam'); this.cam.style.transformOrigin = '540px 1300px';
    this.pose = W.nikoBind(q('.orbe-niko'), 'orbe-niko');
    this.zupi = W.zupiBind(q('.orbe-zupi'), 'orbe-zupi');
    this.els = W.crowd.map((c, i) => q('.orbe-lumi' + i));
    Object.assign(this, { dona: q('.orbe-dona'), darm: q('.orbe-dona-arm'), dhead: q('.orbe-dona-head'), item: q('.orbe-item'), halo: q('.orbe-ball-halo'), map: q('.orbe-map'), sky: q('.orbe-sky'),
      b1: q('.orbe-b1'), b2: q('.orbe-b2'), b3: q('.orbe-b3') });
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(' + (1.05 + 0.04 * eio(seg(t, 2, 9))).toFixed(4) + ')';
    this.sky.setAttribute('transform', 'translate(' + (-30 - 3 * t).toFixed(1) + ' 0)');
    W.crowdRender(kit, this.els, t + 10, 0);
    const walk = eio(seg(t, 0.2, 1.8)), stepping = seg(t, 0.2, 0.4) * (1 - seg(t, 1.6, 1.8));
    this.dona.setAttribute('transform', 'translate(' + lerp(1320, 900, walk).toFixed(1) + ' ' + (1670 - 14 * Math.abs(Math.sin(t * 8)) * stepping).toFixed(1) + ') scale(0.85)');
    const give1 = Math.sin(Math.PI * seg(t, 4.5, 5.6)), give2 = Math.sin(Math.PI * seg(t, 6.0, 7.1));
    this.darm.setAttribute('transform', 'translate(-78 -276) rotate(' + (70 * Math.max(give1, give2) + 4 * Math.sin(Math.PI * t)).toFixed(1) + ')');
    this.dhead.setAttribute('transform', 'translate(0 -300) rotate(' + (-4 + 3 * Math.sin(Math.PI * t)).toFixed(2) + ')');
    const o = seg(t, 4.8, 5.8), m = seg(t, 6.2, 7.2), gotO = eob(seg(t, 5.4, 5.9), 1.5), gotM = eob(seg(t, 6.8, 7.3), 1.5);
    this.pose({ x: 540, y: 1660 - 30 * Math.sin(Math.PI * seg(t, 5.8, 6.1)), s: 0.85, sq: 0.012 * Math.sin(Math.PI * t), armR: 110 * gotO, armL: 110 * gotM + 4 * Math.sin(Math.PI * t) * (1 - gotM),
      head: 3 * Math.sin(Math.PI * t), eyes: t > 4.8 && t < 7.4 ? 1.14 : W.blink(t), gasp: t > 4.8 && t < 7.4, look: t < 4.8 ? 1 : (t < 6.2 ? 0.8 : (t < 8 ? -0.8 : 0)), lookY: t > 4.8 && t < 8 ? -0.7 : 0, frizz: 1 });
    const hopz = seg(t, 0.3, 1.3), zb = Math.abs(Math.sin(t * Math.PI * 1.5));
    this.zupi({ x: lerp(800, 250, eio(hopz)), y: 1690 - 80 * zb + 60 * hopz, s: 0.9, sq: 0.1 * Math.pow(1 - zb, 3), ant: 16 * Math.sin(2 * Math.PI * t), glow: 0.35 });
    const fl = 8 * Math.sin(Math.PI * t);
    this.item.setAttribute('transform', 'translate(' + lerp(830, 735, eio(o)).toFixed(1) + ' ' + (lerp(1420, 1318, o) - 230 * Math.sin(Math.PI * o) + fl * seg(t, 5.8, 6.2)).toFixed(1) + ') scale(' + (0.9 * eob(seg(t, 4.8, 5.1), 1.6)).toFixed(3) + ')');
    this.halo.style.opacity = 0.35 + 0.2 * Math.sin(2 * Math.PI * t);
    this.map.setAttribute('transform', 'translate(' + lerp(830, 345, eio(m)).toFixed(1) + ' ' + (lerp(1420, 1300, m) - 330 * Math.sin(Math.PI * m) - fl * seg(t, 7.2, 7.6)).toFixed(1) + ') rotate(' + lerp(40, -8, m).toFixed(1) + ') scale(' + (lerp(0.3, 0.72, m) * eob(seg(t, 6.2, 6.5), 1.6)).toFixed(3) + ')');
    W.pop(kit, this.b1, t, 1.7, 4.4);
    W.pop(kit, this.b2, t, 4.7, 8.0);
    W.pop(kit, this.b3, t, 8.2);
  }
});