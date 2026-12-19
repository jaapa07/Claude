const { seg, eo, eio, eob, lerp } = kit;
kit.scene('freio', {
  init(kit) {
    let rays = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; rays += 'M' + (62 * Math.cos(a)).toFixed(0) + ' ' + (62 * Math.sin(a)).toFixed(0) + ' L' + (104 * Math.cos(a)).toFixed(0) + ' ' + (104 * Math.sin(a)).toFixed(0) + ' '; }
    const burst = (x) => '<path class="freio-burst" d="' + rays + '" transform="translate(' + x + ' 1550)" style="fill:none;stroke:var(--accent);stroke-width:14;stroke-linecap:round"/>';
    const zig = 'M790 1452 L716 1478 L744 1508 L658 1520 L684 1546 L572 1550';
    kit.stage.append(kit.h('<div class="ground"><svg class="art freio-cam" viewBox="0 0 1080 1920">' + W.village(kit, 'freio') +
      '<g class="freio-cartwrap">' + W.cart('freio-cart') + '</g>' + burst(380) + burst(560) + '<g class="freio-kidwrap">' + W.kid('freio-kid') + '</g>' +
      '<circle class="o freio-fruit" r="30" style="fill:var(--accent);stroke-width:6px"/>' +
      '<g class="freio-item">' + W.orbe('freio-ball') + '</g><g class="freio-lumiwrap">' + W.zupi('freio-zupi') + '</g>' +
      '<g class="freio-bolt"><path d="' + zig + '" style="fill:none;stroke:var(--second);stroke-width:34;stroke-linejoin:round;stroke-linecap:round"/><path d="' + zig + '" style="fill:none;stroke:var(--accent);stroke-width:16;stroke-linejoin:round;stroke-linecap:round"/></g>' +
      '<g class="freio-nikowrap">' + W.niko('freio-niko') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="tag freio-b1" style="font-size:96px;padding:6px 44px">BZZZT!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble freio-b2">De novo! De novo!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr freio-b3">Zupi: 1. Carrinho: 0. Vila: quase inteira.</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.freio-cam'); this.cam.style.transformOrigin = '800px 1500px';
    this.scroll = W.villageBind(kit.stage, 'freio');
    this.pose = W.nikoBind(q('.freio-niko'), 'freio-niko');
    this.zupi = W.zupiBind(q('.freio-zupi'), 'freio-zupi');
    this.bursts = Array.from(kit.stage.querySelectorAll('.freio-burst'));
    Object.assign(this, { cart: q('.freio-cart'), kid: q('.freio-kid'), item: q('.freio-item'), bolt: q('.freio-bolt'), fruit: q('.freio-fruit'), b1: q('.freio-b1'), b2: q('.freio-b2'), b3: q('.freio-b3') });
  },
  render(t, kit) {
    const z = t - 1.6, shake = z > 0 ? 12 * Math.sin(z * 30) * Math.exp(-z * 5) : 0;
    this.cam.style.transform = 'translate(' + shake.toFixed(1) + 'px,0px) scale(1.06)';
    this.scroll(5600);
    const cx = z < 0 ? 400 + 44 * t : 470 + 16 * Math.sin(z * 12) * Math.exp(-z * 4);
    W.cartSet(this.cart, 'freio-cart', cx, z < 0 ? 1600 - 5 * Math.abs(Math.sin(t * 9)) : 1600, z < 0 ? 2 * Math.sin(t * 9) : 10 * Math.sin(Math.PI * seg(t, 1.6, 2.4)), Math.min(cx, 470) * 1.15);
    const bo = seg(t, 1.6, 1.7) * (1 - seg(t, 2.1, 2.6));
    this.bursts.forEach((b, i) => { b.style.opacity = bo; b.setAttribute('transform', 'translate(' + (cx - 90 + 180 * i).toFixed(1) + ' 1550) rotate(' + (z * 120).toFixed(1) + ') scale(' + (0.7 + 0.5 * seg(t, 1.6, 2.4)).toFixed(3) + ')'); });
    this.bolt.style.opacity = seg(t, 1.58, 1.64) * (1 - seg(t, 1.95, 2.2));
    const land = seg(t, 0, 0.4), charge = seg(t, 0.5, 1.6) * (1 - seg(t, 2.0, 2.6)), proud = seg(t, 2.8, 3.1), zb = Math.abs(Math.sin(Math.PI * t * 1.5)) * proud;
    const zx = lerp(620, 760, eo(land)) + 3 * Math.sin(t * 18) * charge, zy = lerp(1500, 1700, land * land) - 50 * zb;
    this.zupi({ x: zx, y: zy, s: 0.9, sq: 0.14 * Math.sin(Math.PI * seg(t, 0.35, 0.7)) - 0.06 * charge + 0.08 * proud * (1 - zb), ant: (16 * Math.sin(2 * Math.PI * t)) * (1 - charge) - 30 * charge, glow: Math.max(0.35, charge) });
    W.place(this.item, zx - 78, zy - 150, 0.8, 0);
    const fp = seg(t, 1.7, 2.6), roll = eo(seg(t, 2.6, 3.4));
    W.place(this.fruit, lerp(520, 800, fp) + 70 * roll, lerp(1340, 1750, fp * fp) - 120 * Math.sin(Math.PI * fp), 1, 0);
    this.fruit.style.opacity = t > 1.7 ? 1 : 0;
    const happy = t > 3.4, kh = Math.abs(Math.sin(Math.PI * t * 2)) * (happy ? 1 : 0) * (1 - seg(t, 9.2, 9.8));
    W.kidSet(this.kid, 'freio-kid', 950 + (t < 1.6 ? 3 * Math.sin(t * 20) : 0), 1670 - 46 * kh, 0.6, t < 2.4 ? 1.25 : (happy ? 0.14 : W.blink(t)), 0.03 * (1 - kh) * (happy ? 1 : 0));
    const relief = eio(seg(t, 2.2, 3.0));
    this.pose({ x: 170, y: 1800, s: 0.8, sq: 0.012 * Math.sin(Math.PI * t) + 0.06 * Math.sin(Math.PI * seg(t, 2.2, 3.4)), armL: 150 * (1 - relief) + 4 * Math.sin(Math.PI * t), armR: 150 * (1 - relief),
      head: 8 * (1 - relief) + 3 * Math.sin(Math.PI * t), eyes: t < 2.2 ? 1.16 : (t < 4 ? 0.5 : W.blink(t)), gasp: t < 3.2, look: 1 });
    W.pop(kit, this.b1, t, 1.6, 3.2);
    W.pop(kit, this.b2, t, 3.6, 5.8);
    W.pop(kit, this.b3, t, 6.2);
  }
});