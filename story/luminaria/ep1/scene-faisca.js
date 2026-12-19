const { seg, eo, eio, eob, ei, lerp } = kit;
kit.scene('faisca', {
  init(kit) {
    const r = kit.rng(11);
    this.puffs = Array.from({ length: 5 }, () => ({ at: r() * 1.6, dx: (r() - 0.5) * 220, s: 22 + r() * 22 }));
    kit.stage.append(kit.h('<div class="ground"><svg class="art faisca-cam" viewBox="0 0 1080 1920">' + W.room(kit, 'faisca') + '<g class="faisca-nikowrap">' + W.niko('faisca-niko') + '</g>' +
      '<g class="faisca-smoke">' + this.puffs.map(() => '<circle class="o" style="fill:var(--wall);stroke-width:6px"/>').join('') + '</g>' +
      '<g class="faisca-lumiwrap">' + W.zupi('faisca-lumi') + '</g>' +
      '<g class="faisca-bolt"><path d="M324 1062 L392 1086 L362 1128 L440 1150 L414 1196 L478 1214" style="fill:none;stroke:var(--second);stroke-width:34;stroke-linejoin:round;stroke-linecap:round"/><path d="M324 1062 L392 1086 L362 1128 L440 1150 L414 1196 L478 1214" style="fill:none;stroke:var(--accent);stroke-width:16;stroke-linejoin:round;stroke-linecap:round"/></g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble faisca-b1">Oi, pequenino… você morde?</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="tag faisca-b2" style="font-size:96px;padding:6px 44px">BZZZT!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble faisca-b3">Zu-pi-pi-pi!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble faisca-b4">Tá bom… já entendi quem manda aqui.</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.faisca-cam'); this.cam.style.transformOrigin = '400px 1400px';
    this.pose = W.nikoBind(q('.faisca-niko'), 'faisca-niko');
    this.lumi = W.zupiBind(q('.faisca-lumi'), 'faisca-lumi');
    this.bolt = q('.faisca-bolt'); this.smoke = q('.faisca-smoke');
    this.puffs.forEach((p, i) => { p.el = this.smoke.children[i]; });
    this.b1 = q('.faisca-b1'); this.b2 = q('.faisca-b2'); this.b3 = q('.faisca-b3'); this.b4 = q('.faisca-b4');
  },
  render(t, kit) {
    const shake = t > 3.6 ? 10 * Math.sin((t - 3.6) * 30) * Math.exp(-(t - 3.6) * 5) : 0;
    this.cam.style.transform = 'translate(' + shake.toFixed(1) + 'px,0px) scale(' + (1 + 0.06 * eio(seg(t, 0, 8))).toFixed(4) + ')';
    const near = eio(seg(t, 0.2, 1.6)), reach = eio(seg(t, 0.8, 2.0)), zap = eob(seg(t, 3.6, 4.0), 1.8), stiff = zap * (1 - eio(seg(t, 4.6, 5.6)));
    const run = ei(seg(t, 9.0, 10)), stun = t > 3.6 && t < 7.2;
    const sw = 26 * Math.sin(t * 14) * seg(t, 9.0, 9.2);
    this.pose({ x: lerp(600, 470, near) + 6 * Math.sin(t * 34) * stiff * Math.exp(-(t - 3.6) * 2) + 900 * run, y: 1640 - 70 * Math.sin(Math.PI * seg(t, 3.6, 4.0)) - 24 * Math.abs(Math.sin(t * 14)) * seg(t, 9.0, 9.2), s: 0.9,
      sq: 0.012 * Math.sin(Math.PI * t), armL: 70 * reach * (1 - zap) + 92 * stiff + sw, armR: 92 * stiff - sw,
      head: -7 * (1 - zap) + 10 * seg(t, 9.0, 9.3), eyes: stun ? (t < 5 ? 1.16 : 0.55) : (t > 7.2 && t < 8.6 ? 0.55 : W.blink(t)), gasp: t > 3.6 && t < 5.0,
      look: t > 8.4 ? 1 : -1, frizz: zap * (1 + 0.04 * Math.sin(t * 5)) });
    const charge = seg(t, 2.6, 3.6) * (1 - seg(t, 4.0, 4.6)), laugh = seg(t, 5.0, 5.3) * (1 - seg(t, 7.0, 7.4));
    const j1 = seg(t, 8.3, 8.9), j2 = seg(t, 8.9, 9.7), bob = Math.abs(Math.sin(t * 7)) * laugh;
    this.lumi({ x: 290 + 3 * Math.sin(t * 18) * charge + 330 * j1 + 700 * j2, y: 1335 - 46 * bob + 365 * j1 - 240 * Math.sin(Math.PI * j1) - 150 * Math.abs(Math.sin(Math.PI * 2 * j2)), s: 1,
      sq: 0.1 * laugh * (1 - bob) - 0.06 * charge, ant: 16 * Math.sin(2 * Math.PI * t) * (1 - charge) + 24 * charge, glow: Math.max(0.35 * (1 - charge), charge) });
    this.bolt.style.opacity = seg(t, 3.58, 3.64) * (1 - seg(t, 3.95, 4.2));
    for (const p of this.puffs) {
      const q = (((t - 4.2 - p.at) / 1.6) % 1 + 1) % 1, vis = seg(t, 4.2, 4.5) * (1 - seg(t, 7.4, 8.4));
      p.el.setAttribute('cx', (470 + p.dx * (0.4 + q)).toFixed(1)); p.el.setAttribute('cy', (1130 - 230 * q).toFixed(1)); p.el.setAttribute('r', (p.s * (0.6 + q)).toFixed(1));
      p.el.style.opacity = (1 - q) * 0.8 * vis;
    }
    W.pop(kit, this.b1, t, 0.6, 2.7);
    W.pop(kit, this.b2, t, 3.6, 4.9);
    W.pop(kit, this.b3, t, 5.2, 6.9);
    W.pop(kit, this.b4, t, 7.3);
  }
});