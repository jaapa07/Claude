const { seg, eo, eio, eob, lerp } = kit;
Object.assign(W, {
  // A crianca da vila: vestido dourado e duas marias-chiquinhas. Pes em (0,0); os olhos abrem e fecham no proprio grupo.
  kid(cls) {
    const eye = (x) => '<ellipse class="o" cx="' + x + '" cy="-250" rx="26" ry="32" style="fill:var(--ground);stroke-width:7px"/><ellipse cx="' + x + '" cy="-246" rx="14" ry="19" style="fill:var(--second)"/><circle cx="' + (x - 6) + '" cy="-258" r="6" style="fill:var(--ground)"/>';
    return '<g class="' + cls + '"><ellipse cx="0" cy="4" rx="110" ry="16" style="fill:var(--shade)"/><ellipse class="o" cx="-34" cy="-10" rx="34" ry="18" style="fill:var(--main)"/><ellipse class="o" cx="34" cy="-10" rx="34" ry="18" style="fill:var(--main)"/>' +
      '<path class="o" d="M-52 -170 L-92 -22 H92 L52 -170 Z" style="fill:var(--accent)"/><path d="M-84 -52 H84" style="stroke:var(--ground);stroke-width:14;fill:none"/>' +
      '<circle class="o" cx="-168" cy="-300" r="46" style="fill:var(--pants)"/><circle class="o" cx="168" cy="-300" r="46" style="fill:var(--pants)"/><ellipse class="o" cx="0" cy="-260" rx="142" ry="128" style="fill:var(--skin)"/>' +
      '<path d="M-144 -270 Q-146 -392 0 -392 Q146 -392 144 -270 Q70 -340 0 -330 Q-70 -340 -144 -270 Z" style="fill:var(--pants)"/>' +
      '<ellipse cx="-92" cy="-206" rx="24" ry="14" style="fill:var(--cheek)"/><ellipse cx="92" cy="-206" rx="24" ry="14" style="fill:var(--cheek)"/>' +
      '<g class="' + cls + '-eyes">' + eye(-52) + eye(52) + '</g><path d="M-16 -196 Q0 -180 16 -196" style="fill:none;stroke:var(--second);stroke-width:7;stroke-linecap:round"/></g>';
  },
  kidSet(g, cls, x, y, s, eyes, sq) {
    g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (s * (1 + sq * 0.6)).toFixed(3) + ' ' + (s * (1 - sq)).toFixed(3) + ')');
    g.querySelector('.' + cls + '-eyes').setAttribute('transform', 'translate(0 -250) scale(1 ' + eyes.toFixed(3) + ') translate(0 250)');
  }
});
kit.scene('carrinho', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art carrinho-cam" viewBox="0 0 1080 1920">' + W.village(kit, 'carrinho') +
      '<g class="carrinho-cartwrap">' + W.cart('carrinho-cart') + '</g><g class="carrinho-kidwrap">' + W.kid('carrinho-kid') + '</g>' +
      '<g class="carrinho-item">' + W.orbe('carrinho-ball') + '</g><g class="carrinho-lumiwrap">' + W.zupi('carrinho-zupi') + '</g><g class="carrinho-nikowrap">' + W.niko('carrinho-niko') + '</g></svg>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr carrinho-b1">Um carrinho sem freio… e uma criança no caminho!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble carrinho-b2">CUIDADO!!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble carrinho-b3">Zupi, faz alguma coisa!</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.carrinho-cam'); this.cam.style.transformOrigin = '800px 1500px';
    this.scroll = W.villageBind(kit.stage, 'carrinho');
    this.pose = W.nikoBind(q('.carrinho-niko'), 'carrinho-niko');
    this.zupi = W.zupiBind(q('.carrinho-zupi'), 'carrinho-zupi');
    Object.assign(this, { cart: q('.carrinho-cart'), kid: q('.carrinho-kid'), item: q('.carrinho-item'), b1: q('.carrinho-b1'), b2: q('.carrinho-b2'), b3: q('.carrinho-b3') });
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(' + (1 + 0.06 * eio(seg(t, 0, 10))).toFixed(4) + ')';
    this.scroll(5600);
    const cx = lerp(-220, 400, Math.pow(seg(t, 0.2, 10), 0.9));
    W.cartSet(this.cart, 'carrinho-cart', cx, 1600 - 5 * Math.abs(Math.sin(t * 9)), 2 * Math.sin(t * 9), cx * 1.15);
    const seen = t > 6.2, fear = seg(t, 6.2, 6.5);
    W.kidSet(this.kid, 'carrinho-kid', 950 + (seen ? 3 * Math.sin(t * 20) : 10 * Math.sin(Math.PI * t)), 1670 - (seen ? 40 * Math.sin(Math.PI * fear) : 16 * Math.abs(Math.sin(Math.PI * t))), 0.6, seen ? 1.25 : 0.14, 0.02 * Math.sin(Math.PI * t));
    const inn = eo(seg(t, 3.6, 5.2)), r = W.run(t), yell = t > 4.8;
    this.pose({ x: lerp(-260, 170, inn), y: 1800 - r.hop, s: 0.8, armL: yell ? 150 + 8 * Math.sin(t * 10) : r.sw, armR: yell ? 150 - 8 * Math.sin(t * 10) : -r.sw, head: 8, eyes: yell ? 1.16 : 1, gasp: yell, look: 1 });
    const zin = seg(t, 7.4, 10), zb = Math.abs(Math.sin(t * 8)), leap = seg(t, 9.3, 10);
    const zx = lerp(-160, 620, zin), zy = 1700 - 60 * zb * (1 - leap) - 200 * eo(leap);
    this.zupi({ x: zx, y: zy, s: 0.9, sq: 0.08 * (1 - zb) * (1 - leap), rot: 8, ant: -20 + 16 * Math.sin(2 * Math.PI * t), glow: 0.35 + 0.4 * leap });
    W.place(this.item, zx - 78, zy - 150, 0.8, 20 * Math.sin(t * 8));
    W.pop(kit, this.b1, t, 0.6, 4.4);
    W.pop(kit, this.b2, t, 4.8, 6.8);
    W.pop(kit, this.b3, t, 7.2);
  }
});