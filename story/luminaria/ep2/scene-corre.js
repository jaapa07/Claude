const { seg, eo, eio, eob, lerp } = kit;
Object.assign(W, {
  tones: ['var(--accent)', 'var(--cheek)', 'var(--main)', 'var(--glow)', 'var(--hill)'],
  // Barraca de feira: base no chao em (0,0), toldo listrado e frutas no balcao.
  stall(cls, tone) {
    let f = '';
    for (let i = 0; i < 5; i++) f += '<circle class="o" cx="' + (-100 + i * 50) + '" cy="-132" r="26" style="fill:' + W.tones[i] + ';stroke-width:6px"/>';
    return '<g class="' + cls + '"><rect class="o" x="-132" y="-250" width="18" height="250" style="fill:var(--wood);stroke-width:7px"/><rect class="o" x="114" y="-250" width="18" height="250" style="fill:var(--wood);stroke-width:7px"/>' + f +
      '<rect class="o" x="-144" y="-112" width="288" height="112" rx="10" style="fill:var(--wood)"/><path d="M-136 -58 H136" style="stroke:var(--second);stroke-width:6;fill:none"/>' +
      '<path class="o" d="M-160 -262 H160 L182 -186 Q136 -152 91 -186 Q45 -152 0 -186 Q-45 -152 -91 -186 Q-136 -152 -182 -186 Z" style="fill:' + tone + '"/><path d="M-80 -256 L-91 -190 M0 -256 V-190 M80 -256 L91 -190" style="stroke:var(--ground);stroke-width:16;fill:none"/></g>';
  },
  // Carrinho de frutas: chao em (0,0); cada roda gira no seu grupo.
  cart(cls) {
    const wheel = (n, x) => '<g class="' + cls + '-w' + n + '" transform="translate(' + x + ' -50)"><circle class="o" r="50" style="fill:var(--wood)"/><path d="M-50 0 H50 M0 -50 V50" style="stroke:var(--second);stroke-width:8;fill:none"/><circle r="12" style="fill:var(--accent)"/></g>';
    let f = '';
    [[-96, -232], [-40, -246], [18, -240], [78, -232], [-66, -282], [-8, -292], [48, -280]].forEach((p, i) => { f += '<circle class="o" cx="' + p[0] + '" cy="' + p[1] + '" r="32" style="fill:' + W.tones[i % 4] + ';stroke-width:6px"/>'; });
    return '<g class="' + cls + '"><ellipse cx="0" cy="4" rx="180" ry="18" style="fill:var(--shade)"/><path d="M-156 -200 L-250 -262" style="fill:none;stroke:var(--second);stroke-width:22;stroke-linecap:round"/><g class="' + cls + '-pile">' + f + '</g>' +
      '<path class="o" d="M-164 -214 H164 L138 -84 H-138 Z" style="fill:var(--lilac)"/><path d="M-150 -150 H150" style="stroke:var(--second);stroke-width:6;fill:none"/>' + wheel(1, -90) + wheel(2, 90) + '</g>';
  },
  cartSet(g, cls, x, y, rot, spin) {
    W.place(g, x, y, 1, rot);
    g.querySelector('.' + cls + '-w1').setAttribute('transform', 'translate(-90 -50) rotate(' + spin.toFixed(1) + ')');
    g.querySelector('.' + cls + '-w2').setAttribute('transform', 'translate(90 -50) rotate(' + spin.toFixed(1) + ')');
  }
});
kit.scene('corre', {
  init(kit) {
    const r = kit.rng(21);
    this.fruits = Array.from({ length: 18 }, (_, i) => ({ at: [1.67, 4.33, 6.67][i % 3], vx: -200 + r() * 700, vy: -500 - r() * 500, s: 22 + r() * 14 }));
    kit.stage.append(kit.h('<div class="ground"><svg class="art corre-cam" viewBox="0 0 1080 1920">' + W.village(kit, 'corre') +
      '<g class="corre-s1">' + W.stall('corre-stall1', 'var(--main)') + '</g><g class="corre-s2">' + W.stall('corre-stall2', 'var(--accent)') + '</g><g class="corre-cartwrap">' + W.cart('corre-cart') + '</g>' +
      '<g class="corre-fruits">' + this.fruits.map((f, i) => '<circle class="o" r="' + f.s.toFixed(0) + '" style="fill:' + W.tones[i % 4] + ';stroke-width:6px"/>').join('') + '</g>' +
      '<g class="corre-nikowrap">' + W.niko('corre-niko') + '</g><g class="corre-item">' + W.orbe('corre-ball') + '</g><g class="corre-lumiwrap">' + W.zupi('corre-zupi') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble corre-b1">Desculpa!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble corre-b2">Foi mal! Eu pago depois!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble corre-b3">Ops… o carrinho!</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.scroll = W.villageBind(kit.stage, 'corre');
    this.pose = W.nikoBind(q('.corre-niko'), 'corre-niko');
    this.zupi = W.zupiBind(q('.corre-zupi'), 'corre-zupi');
    Object.assign(this, { s1: q('.corre-s1'), s2: q('.corre-s2'), cart: q('.corre-cart'), item: q('.corre-item'), b1: q('.corre-b1'), b2: q('.corre-b2'), b3: q('.corre-b3') });
    const fg = q('.corre-fruits'); this.fruits.forEach((f, i) => { f.el = fg.children[i]; });
  },
  render(t, kit) {
    const sc = 2000 + 300 * t;
    this.scroll(sc);
    W.place(this.s1, 2900 - sc, 1450, 1, 16 * eob(seg(t, 1.67, 2.1), 1.8));
    W.place(this.s2, 3700 - sc, 1450, 1, 16 * eob(seg(t, 4.33, 4.8), 1.8));
    const rolling = t > 6.67, cx = rolling ? 500 + 420 * (t - 6.67) : 4500 - sc;
    W.cartSet(this.cart, 'corre-cart', cx, 1600, rolling ? -5 * Math.sin((t - 6.67) * 9) * Math.exp(-(t - 6.67)) : 0, rolling ? (t - 6.67) * 480 : 0);
    for (const f of this.fruits) {
      const dt = t - f.at, y = 1350 + f.vy * dt + 1100 * dt * dt;
      f.el.setAttribute('cx', (420 + (f.vx - 300) * dt).toFixed(1)); f.el.setAttribute('cy', Math.min(1730, y).toFixed(1));
      f.el.style.opacity = dt > 0 && dt < 2.6 ? 1 : 0;
    }
    const r = W.run(t), trip1 = Math.sin(Math.PI * seg(t, 1.67, 2.6)), spin = eio(seg(t, 4.33, 5.3)), bump = Math.sin(Math.PI * seg(t, 6.67, 7.5));
    const ouch = trip1 > 0.05 || (spin > 0 && spin < 1) || bump > 0.05;
    this.pose({ x: 300 - 40 * bump, y: 1660 - r.hop * (ouch ? 0 : 1) - 90 * trip1 - 150 * Math.sin(Math.PI * spin) - 60 * bump, s: 0.8, rot: 42 * trip1 + 360 * spin - 24 * bump,
      armL: ouch ? 130 : r.sw, armR: ouch ? 130 : -r.sw, head: 8, eyes: ouch ? 1.16 : (t > 7.5 ? 1.1 : W.blink(t)), gasp: ouch || t > 7.5, look: 1 });
    const zb = Math.abs(Math.sin(t * 8)), jump = Math.max(Math.sin(Math.PI * seg(t, 0.1, 0.85)), Math.sin(Math.PI * seg(t, 2.75, 3.5)), Math.sin(Math.PI * seg(t, 6.9, 7.7)));
    const zx = 760, zy = 1700 - 60 * zb * (1 - jump) - 330 * jump;
    this.zupi({ x: zx, y: zy, s: 0.9, sq: 0.08 * (1 - zb) * (1 - jump), rot: 8 + 352 * (jump > 0 ? seg(t, 6.9, 7.7) : 0), ant: -20 + 16 * Math.sin(2 * Math.PI * t), glow: 0.35 });
    W.place(this.item, zx - 78, zy - 150, 0.8, 20 * Math.sin(t * 8));
    W.pop(kit, this.b1, t, 2.0, 3.8);
    W.pop(kit, this.b2, t, 4.7, 6.5);
    W.pop(kit, this.b3, t, 7.0);
  }
});