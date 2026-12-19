const { seg, eo, eio, eob, lerp } = kit;
kit.scene('parceiros', {
  init(kit) {
    let rays = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays += 'M' + (80 * Math.cos(a)).toFixed(0) + ' ' + (80 * Math.sin(a)).toFixed(0) + ' L' + (140 * Math.cos(a)).toFixed(0) + ' ' + (140 * Math.sin(a)).toFixed(0) + ' '; }
    kit.stage.append(kit.h('<div class="ground"><svg class="art parceiros-cam" viewBox="0 0 1080 1920">' + W.village(kit, 'parceiros') +
      '<g class="parceiros-cartwrap">' + W.cart('parceiros-cart') + '</g><g class="parceiros-kidwrap">' + W.kid('parceiros-kid') + '</g>' +
      '<g class="parceiros-nikowrap">' + W.niko('parceiros-niko') + '</g><path class="parceiros-burst" d="' + rays + '" style="fill:none;stroke:var(--accent);stroke-width:16;stroke-linecap:round"/>' +
      '<g class="parceiros-item">' + W.orbe('parceiros-ball') + '</g><g class="parceiros-lumiwrap">' + W.zupi('parceiros-zupi') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble parceiros-b1">Você quase destruiu a vila, mas salvou o dia!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble parceiros-b2">Parceiros?</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble parceiros-b3">Zu-pi!</p></div>' +
      '<div class="words card parceiros-end" style="left:60px;top:270px;width:850px"><p class="tag">Continua…</p><h2 class="line">Parceiros</h2></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.parceiros-cam'); this.cam.style.transformOrigin = '800px 1500px';
    this.scroll = W.villageBind(kit.stage, 'parceiros');
    this.pose = W.nikoBind(q('.parceiros-niko'), 'parceiros-niko');
    this.zupi = W.zupiBind(q('.parceiros-zupi'), 'parceiros-zupi');
    Object.assign(this, { cart: q('.parceiros-cart'), kid: q('.parceiros-kid'), item: q('.parceiros-item'), halo: q('.parceiros-ball-halo'), burst: q('.parceiros-burst'),
      b1: q('.parceiros-b1'), b2: q('.parceiros-b2'), b3: q('.parceiros-b3'), end: q('.parceiros-end') });
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(' + (1.06 - 0.06 * eio(seg(t, 6.6, 8.5))).toFixed(4) + ')';
    const d = t > 7 ? 330 * Math.pow(t - 7, 1.2) : 0;
    this.scroll(5600 + d);
    W.cartSet(this.cart, 'parceiros-cart', 470 - d, 1600, 0, 540);
    const kh = Math.abs(Math.sin(Math.PI * t * 2)) * seg(t, 0.2, 0.6);
    W.kidSet(this.kid, 'parceiros-kid', 950 - d, 1670 - 46 * kh, 0.6, 0.14, 0.03 * (1 - kh));
    const walk = eio(seg(t, 0.3, 2.0)), stepping = seg(t, 0.3, 0.5) * (1 - seg(t, 1.8, 2.0)) + seg(t, 7.0, 7.3), bob = 14 * Math.abs(Math.sin(t * 7)) * stepping;
    const nx = lerp(170, 480, walk) + 60 * eio(seg(t, 7.0, 9.0)), ny = lerp(1800, 1790, walk) - bob, reach = eio(seg(t, 4.3, 4.9));
    this.pose({ x: nx, y: ny, s: 0.8, sq: 0.012 * Math.sin(Math.PI * t), armR: 110 * reach, armL: 20 * Math.sin(t * 7) * stepping + 4 * Math.sin(Math.PI * t),
      head: 3 * Math.sin(Math.PI * t) + 4 * stepping, eyes: t > 5.6 && t < 6.4 ? 1.14 : W.blink(t), gasp: t > 0.6 && t < 3.8 && Math.sin(t * 9) > 0, look: t < 7 ? 1 : 0.4 });
    const shy = seg(t, 0.6, 1.0) * (1 - seg(t, 4.0, 4.4)), touch = Math.sin(Math.PI * seg(t, 5.3, 5.9)), ride = eio(seg(t, 6.5, 7.2));
    const zx = lerp(760 + 8 * Math.sin(Math.PI * t) * shy - 60 * touch, nx, ride), zy = lerp(1700 - 120 * touch, ny - 550, ride) - 240 * Math.sin(Math.PI * ride);
    this.zupi({ x: zx, y: zy, s: lerp(0.9, 0.7, ride), sq: 0.05 * shy * Math.sin(Math.PI * t) + 0.1 * Math.sin(Math.PI * seg(t, 7.2, 7.6)), rot: 6 * Math.sin(Math.PI * t) * shy,
      ant: 16 * Math.sin(2 * Math.PI * t), glow: 0.35 + 0.5 * seg(t, 5.6, 5.8) * (1 - seg(t, 6.2, 6.8)) });
    const give = eio(seg(t, 4.2, 5.0)), take = eio(seg(t, 6.5, 7.2));
    const ox = lerp(lerp(zx - 78, 630, give), nx + 188, take), oy = lerp(lerp(zy - 150, 1440 + 8 * Math.sin(Math.PI * t), give), ny - 316, take);
    const ping = eob(seg(t, 5.6, 6.0), 1.8) * (1 - seg(t, 6.0, 6.5));
    W.place(this.item, give < 1 || take > 0 ? ox : 630, give < 1 || take > 0 ? oy : 1440 + 8 * Math.sin(Math.PI * t), 0.8 + 0.25 * ping, 360 * seg(t, 5.6, 6.4));
    this.halo.style.opacity = 0.4 + 0.5 * ping;
    W.place(this.burst, 630, 1440, 0.6 + 0.7 * seg(t, 5.6, 6.3), 40 * (t - 5.6));
    this.burst.style.opacity = seg(t, 5.6, 5.7) * (1 - seg(t, 6.0, 6.5));
    W.pop(kit, this.b1, t, 0.4, 4.0);
    W.pop(kit, this.b2, t, 4.3, 5.6);
    W.pop(kit, this.b3, t, 5.8, 6.8);
    const e = eo(seg(t, 7.0, 7.6));
    this.end.style.opacity = e;
    this.end.style.transform = 'translateY(' + ((1 - e) * 30 - 2 * (t - 7)).toFixed(1) + 'px)';
  }
});