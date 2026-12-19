const { seg, eo, eio, eob, ei, lerp } = kit;
kit.scene('torre', {
  init(kit) {
    const dusk = 'color-mix(in srgb, var(--main) 62%, var(--second))', deep = 'color-mix(in srgb, var(--main) 34%, var(--second))';
    kit.stage.append(kit.h('<div class="ground"><svg class="art torre-cam" viewBox="0 0 1080 1920">' + W.street(kit, 'torre') + W.crowdMarkup('torre') +
      '<g class="torre-donawrap" transform="translate(900 1670) scale(0.85)">' + W.dona('torre-dona') + '</g><g class="torre-nikowrap">' + W.niko('torre-niko') + '</g><g class="torre-lumiwrap">' + W.zupi('torre-zupi') + '</g>' +
      '<g class="torre-item" transform="translate(735 1318) scale(0.9)">' + W.orbe('torre-ball') + '</g><rect class="torre-dim" x="-200" y="-200" width="1480" height="2320" style="fill:var(--second)"/></svg>' +
      '<svg class="art torre-far" viewBox="0 0 1080 1920"><defs><linearGradient id="torre-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--night)"/><stop offset=".62" style="stop-color:var(--main)"/><stop offset="1" style="stop-color:var(--lilac)"/></linearGradient></defs>' +
        '<rect width="1080" height="1300" fill="url(#torre-skyg)"/>' + W.stars(kit, 9, 26, 0, 240, 1080, 560) +
        '<g class="torre-moons"><circle class="o" cx="230" cy="780" r="110" style="fill:var(--accent)"/><circle cx="196" cy="750" r="24" style="fill:var(--glow)"/><circle cx="270" cy="826" r="15" style="fill:var(--glow)"/><circle class="o" cx="420" cy="960" r="56" style="fill:var(--lilac)"/></g>' +
        '<g class="torre-clouds"><ellipse cx="620" cy="700" rx="170" ry="26" style="fill:var(--lilac);opacity:.5"/><ellipse cx="900" cy="840" rx="210" ry="30" style="fill:var(--lilac);opacity:.4"/><ellipse cx="140" cy="1010" rx="190" ry="24" style="fill:var(--lilac);opacity:.45"/></g>' +
        '<path d="M0 1130 Q240 1040 480 1110 T860 1090 T1080 1120 V1400 H0 Z" style="fill:' + dusk + '"/>' +
        '<g class="torre-tower" transform="translate(770 1120) scale(0.85)"><circle class="torre-eye" cx="0" cy="-660" r="46" style="fill:var(--lilac)"/>' +
          '<path d="M-64 0 L-36 -420 L-74 -474 L-22 -470 L-30 -560 L-52 -610 L-6 -596 L0 -660 L8 -596 L52 -610 L30 -560 L22 -470 L74 -474 L36 -420 L64 0 Z" style="fill:var(--second)"/>' +
          '<rect x="-9" y="-390" width="18" height="34" rx="9" style="fill:var(--accent)"/><rect x="-9" y="-250" width="18" height="34" rx="9" style="fill:var(--accent)"/><rect x="-9" y="-520" width="18" height="26" rx="9" style="fill:var(--accent)"/></g>' +
        '<path d="M0 1260 Q300 1150 620 1210 T1080 1180 V1920 H0 Z" style="fill:' + deep + '"/>' +
        '<path d="M740 1215 Q820 1420 520 1560 Q300 1680 380 1920 H760 Q640 1700 800 1580 Q980 1420 800 1215 Z" style="fill:' + dusk + '"/>' +
        '<path d="M0 1700 Q200 1600 420 1690 T800 1700 T1080 1640 V1920 H0 Z" style="fill:var(--second)"/></svg>' +
      '<svg class="art torre-over" viewBox="0 0 1080 1920"><g class="torre-bigmap"><circle class="torre-mapglow" r="210" style="fill:var(--glow)"/>' + W.mapa('torre-mapa') +
        '<path class="torre-glowtrail" d="M-96 72 Q-30 90 -10 30 T60 -10 T104 -60" pathLength="100" style="fill:none;stroke:var(--main);stroke-width:9;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100"/></g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble torre-b1">Ei… o mapa tá brilhando!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr torre-b2">A trilha leva até… uma torre?</p></div>' +
      '<div class="words torre-end" style="left:60px;top:280px;width:860px;color:var(--ground)"><p class="tag" style="color:var(--second)">Continua…</p><h2 class="line">A torre negra</h2></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.torre-cam'); this.cam.style.transformOrigin = '540px 1300px';
    this.pose = W.nikoBind(q('.torre-niko'), 'torre-niko');
    this.zupi = W.zupiBind(q('.torre-zupi'), 'torre-zupi');
    this.els = W.crowd.map((c, i) => q('.torre-lumi' + i));
    Object.assign(this, { dim: q('.torre-dim'), far: q('.torre-far'), over: q('.torre-over'), big: q('.torre-bigmap'), mglow: q('.torre-mapglow'), trail: q('.torre-glowtrail'), mark: q('.torre-mapa-mark'),
      eye: q('.torre-eye'), clouds: q('.torre-clouds'), halo: q('.torre-ball-halo'), sky: q('.torre-sky'), b1: q('.torre-b1'), b2: q('.torre-b2'), end: q('.torre-end') });
    this.far.style.transformOrigin = '770px 1000px';
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(1.09)';
    this.sky.setAttribute('transform', 'translate(' + (-60 - 3 * t).toFixed(1) + ' 0)');
    W.crowdRender(kit, this.els, t + 20, 0);
    const lit = t < 3.2;
    this.pose({ x: 540, y: 1660, s: 0.85, sq: 0.012 * Math.sin(Math.PI * t), armR: 110, armL: 110, head: 3 * Math.sin(Math.PI * t), eyes: t > 0.4 ? 1.14 : W.blink(t), gasp: t > 0.4, look: lit ? -0.8 : 0, lookY: -0.7, frizz: 1 });
    const zb = Math.abs(Math.sin(t * Math.PI * 1.5));
    this.zupi({ x: 250, y: 1750 - 80 * zb, s: 0.9, sq: 0.1 * Math.pow(1 - zb, 3), ant: 16 * Math.sin(2 * Math.PI * t), glow: 0.35 });
    this.halo.style.opacity = 0.35 + 0.2 * Math.sin(2 * Math.PI * t);
    const fly = eio(seg(t, 1.8, 3.2)), zoom = ei(seg(t, 5.8, 6.9)), s = lerp(0.72, 3, fly) * (1 + 5 * zoom);
    const glow = seg(t, 0.2, 1.2), wob = (1 - fly) * glow;
    const mx = lerp(852, 540, zoom), my = lerp(820, 900, zoom);
    const tx = fly < 1 ? lerp(345, 540, fly) : mx - s * 104, ty = fly < 1 ? lerp(1300, 1000, fly) : my + s * 60;
    this.big.setAttribute('transform', 'translate(' + (tx + 5 * Math.sin(t * 16) * wob).toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(' + (lerp(-8, 0, fly) + 4 * Math.sin(t * 9) * wob).toFixed(2) + ') scale(' + s.toFixed(3) + ')');
    this.mglow.style.opacity = glow * (0.45 + 0.2 * Math.sin(2 * Math.PI * t)) * (1 - 0.5 * fly);
    this.trail.style.strokeDashoffset = (100 * (1 - eio(seg(t, 3.3, 5.2)))).toFixed(2);
    this.mark.setAttribute('transform', 'translate(104 -60) scale(' + (1 + 0.5 * eob(seg(t, 5.1, 5.6), 1.8) + 0.06 * Math.sin(2 * Math.PI * t)).toFixed(3) + ')');
    this.dim.style.opacity = 0.6 * fly;
    const rev = seg(t, 6.2, 6.9);
    this.over.style.opacity = 1 - rev;
    this.far.style.opacity = rev;
    this.far.style.transform = 'scale(' + (1 + 0.07 * eo(seg(t, 6.0, 10))).toFixed(4) + ')';
    this.clouds.setAttribute('transform', 'translate(' + (-14 * (t - 6)).toFixed(1) + ' 0)');
    this.eye.style.opacity = 0.45 + 0.35 * Math.sin(2 * Math.PI * t * 0.5);
    this.eye.setAttribute('r', (46 + 10 * Math.sin(2 * Math.PI * t * 0.5)).toFixed(1));
    W.pop(kit, this.b1, t, 0.4, 2.9);
    W.pop(kit, this.b2, t, 3.3, 5.9);
    const e = eo(seg(t, 7.0, 7.6));
    this.end.style.opacity = e;
    this.end.style.transform = 'translateY(' + ((1 - e) * 30 - 2 * (t - 7)).toFixed(1) + 'px)';
  }
});