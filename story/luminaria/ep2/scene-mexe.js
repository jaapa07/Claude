const { seg, eo, eio, eob, ei, lerp } = kit;
kit.scene('mexe', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art mexe-cam" viewBox="0 0 1080 1920">' + W.village(kit, 'mexe') +
      '<g class="mexe-nikowrap">' + W.niko('mexe-niko') + '</g><g class="mexe-lumiwrap">' + W.zupi('mexe-zupi') + '</g><g class="mexe-item">' + W.orbe('mexe-ball') + '</g></svg>' +
      '<div class="words card mexe-title" style="left:60px;top:270px;width:850px"><p class="tag">Episódio 2</p><h1 class="line">Meu primeiro Lume</h1></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble mexe-b1">Tá… como é que isso funciona?</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble mexe-b2">Abre! Liga! Alô?!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="narr mexe-b3">Manual de instruções: não incluso.</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.mexe-cam'); this.cam.style.transformOrigin = '540px 1400px';
    this.scroll = W.villageBind(kit.stage, 'mexe');
    this.pose = W.nikoBind(q('.mexe-niko'), 'mexe-niko');
    this.zupi = W.zupiBind(q('.mexe-zupi'), 'mexe-zupi');
    Object.assign(this, { item: q('.mexe-item'), title: q('.mexe-title'), b1: q('.mexe-b1'), b2: q('.mexe-b2'), b3: q('.mexe-b3') });
  },
  render(t, kit) {
    this.cam.style.transform = 'scale(' + (1 + 0.04 * eio(seg(t, 0, 10))).toFixed(4) + ')';
    this.scroll(0);
    const raise = eio(seg(t, 2.6, 3.4)) * (1 - eio(seg(t, 7.2, 7.9))), shake = seg(t, 4.0, 4.3) * (1 - seg(t, 6.6, 6.9));
    const pat = Math.sin(Math.PI * seg(t, 0.4, 1.2)), bonk = seg(t, 7.2, 7.9), hit = Math.sin(Math.PI * seg(t, 7.45, 7.85));
    const armR = lerp(110, 150, raise) + 14 * shake * Math.sin(t * 22), a = armR * Math.PI / 180;
    const hx = 540 + 0.8 * (92 + 142 * Math.sin(a)) + 8, hy = 1660 + 0.8 * (-296 + 142 * Math.cos(a)) - 40;
    this.pose({ x: 540, y: 1660, s: 0.8, sq: 0.012 * Math.sin(Math.PI * t) + 0.07 * hit, armR: armR, armL: 150 * pat + 60 * shake + 4 * Math.sin(Math.PI * t),
      head: 3 * Math.sin(Math.PI * t) + 5 * raise, eyes: hit > 0.1 ? 0.15 : (shake > 0.5 ? 0.6 : W.blink(t)), gasp: hit > 0.1 || (t > 5.5 && t < 7.2),
      look: raise, lookY: -0.6 * raise, frizz: 1 - eob(seg(t, 0.7, 1.1), 1.4) });
    W.place(this.item, hx - 150 * Math.sin(Math.PI * bonk), hy - 340 * Math.sin(Math.PI * bonk), 0.8, 360 * bonk + 10 * shake * Math.sin(t * 22));
    const laugh = seg(t, 4.2, 4.5) * (1 - seg(t, 8.8, 9.1)), zb = Math.abs(Math.sin(t * 7)) * laugh, leap = seg(t, 9.2, 10);
    this.zupi({ x: lerp(250, 726, eio(leap)), y: lerp(1720, 1430, leap) - 46 * zb - 220 * Math.sin(Math.PI * leap), s: 0.9, sq: 0.1 * laugh * (1 - zb) + 0.12 * Math.sin(Math.PI * seg(t, 8.9, 9.25)),
      ant: 16 * Math.sin(2 * Math.PI * t), glow: 0.35 });
    this.title.style.opacity = 1 - seg(t, 2.4, 2.8);
    this.title.style.transform = 'translateY(' + (-40 * ei(seg(t, 2.4, 2.8)) + 2 * Math.sin(t)).toFixed(1) + 'px)';
    W.pop(kit, this.b1, t, 2.9, 5.3);
    W.pop(kit, this.b2, t, 5.5, 7.2);
    W.pop(kit, this.b3, t, 7.9);
  }
});