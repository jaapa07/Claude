const { seg, eo, eio, eob, lerp } = kit;
kit.scene('roubo', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art roubo-cam" viewBox="0 0 1080 1920">' + W.village(kit, 'roubo') +
      '<g class="roubo-dust"><circle r="26" style="fill:var(--wall)"/><circle r="20" style="fill:var(--wall)"/><circle r="16" style="fill:var(--wall)"/></g>' +
      '<g class="roubo-nikowrap">' + W.niko('roubo-niko') + '</g><g class="roubo-item">' + W.orbe('roubo-ball') + '</g><g class="roubo-lumiwrap">' + W.zupi('roubo-zupi') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble roubo-b1">Zu-pi!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble roubo-b2">Ei! Devolve a minha Orbe!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr roubo-b3">Primeira lição: Lumis adoram coisas brilhantes.</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble roubo-b4">Volta aqui, bolinha!</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.roubo-cam'); this.cam.style.transformOrigin = '540px 1400px';
    this.scroll = W.villageBind(kit.stage, 'roubo');
    this.pose = W.nikoBind(q('.roubo-niko'), 'roubo-niko');
    this.zupi = W.zupiBind(q('.roubo-zupi'), 'roubo-zupi');
    Object.assign(this, { item: q('.roubo-item'), dust: q('.roubo-dust'), b1: q('.roubo-b1'), b2: q('.roubo-b2'), b3: q('.roubo-b3'), b4: q('.roubo-b4') });
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(' + (1.04 - 0.04 * eio(seg(t, 0, 1.5))).toFixed(4) + ')';
    this.scroll(2000 * Math.pow(seg(t, 1.2, 10), 1.3));
    const land = seg(t, 0, 0.5), go = eio(seg(t, 0.8, 1.4)), zb = Math.abs(Math.sin(t * 8)) * go;
    const zx = lerp(726, 800, land) - 40 * go, zy = lerp(1430, 1700, land * land) - 60 * zb;
    this.zupi({ x: zx, y: zy, s: 0.9, sq: 0.14 * Math.sin(Math.PI * seg(t, 0.45, 0.8)) + 0.08 * go * (1 - zb), rot: 8 * go, ant: 16 * Math.sin(2 * Math.PI * t) - 20 * go, glow: 0.35 });
    const grab = eo(seg(t, 0, 0.4));
    W.place(this.item, lerp(728, zx - 78, grab), lerp(1344, zy - 150, grab), 0.8, 20 * Math.sin(t * 8) * go);
    const shock = eob(seg(t, 0.2, 0.6), 1.7) * (1 - seg(t, 1.3, 1.6)), running = seg(t, 1.4, 1.7), r = W.run(t);
    this.pose({ x: lerp(540, 300, eio(seg(t, 1.4, 3.2))), y: 1660 - 50 * Math.sin(Math.PI * seg(t, 0.2, 0.6)) - r.hop * running, s: 0.8, sq: 0.012 * Math.sin(Math.PI * t),
      armR: lerp(110, 0, seg(t, 0.1, 0.4)) + 150 * shock - r.sw * running, armL: 150 * shock + r.sw * running, head: 8 * running,
      eyes: t > 0.2 && t < 4.4 ? 1.14 : W.blink(t), gasp: t > 0.2 && t < 4.4, look: 1 });
    const dv = running * 0.7;
    for (let i = 0; i < 3; i++) {
      const p = ((t * 2.2 + i / 3) % 1), c = this.dust.children[i];
      c.setAttribute('cx', (lerp(540, 300, eio(seg(t, 1.4, 3.2))) - 90 - 160 * p).toFixed(1)); c.setAttribute('cy', (1650 - 40 * p).toFixed(1)); c.style.opacity = (1 - p) * dv;
    }
    W.pop(kit, this.b1, t, 0.5, 1.6);
    W.pop(kit, this.b2, t, 1.8, 4.4);
    W.pop(kit, this.b3, t, 4.8, 7.8);
    W.pop(kit, this.b4, t, 8.1);
  }
});