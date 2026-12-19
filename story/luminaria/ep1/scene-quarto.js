const { seg, eo, eio, eob, lerp } = kit;
Object.assign(W, {
  CAM1: 'translateY(140px) scale(1.12)',
  // Niko: pes em (0,0). Cabeca, bracos, olhos e cabelo arrepiado sao grupos proprios, para a cena mexer um de cada vez.
  niko(cls) {
    let fr = '';
    for (let i = 0; i <= 10; i++) {
      const a = (-180 + i * 18) * Math.PI / 180, r2 = i % 2 ? 300 : 360, d = 0.16;
      fr += 'M' + (176 * Math.cos(a - d)).toFixed(0) + ' ' + (-190 + 176 * Math.sin(a - d)).toFixed(0) + ' L' + (r2 * Math.cos(a)).toFixed(0) + ' ' + (-190 + r2 * Math.sin(a)).toFixed(0) + ' L' + (176 * Math.cos(a + d)).toFixed(0) + ' ' + (-190 + 176 * Math.sin(a + d)).toFixed(0) + ' Z ';
    }
    const eye = (x) => '<ellipse class="o" cx="' + x + '" cy="-170" rx="48" ry="56" style="fill:var(--ground);stroke-width:8px"/>';
    const pup = (x) => '<ellipse cx="' + x + '" cy="-166" rx="33" ry="41" style="fill:var(--eye)"/><ellipse cx="' + x + '" cy="-164" rx="18" ry="24" style="fill:var(--second)"/><circle cx="' + (x - 13) + '" cy="-184" r="12" style="fill:var(--ground)"/>';
    const arm = (side, x) => '<g class="' + cls + '-arm' + side + '" transform="translate(' + x + ' -296)"><rect class="o" x="-26" y="-16" width="52" height="150" rx="26" style="fill:var(--main)"/><circle class="o" cx="0" cy="142" r="28" style="fill:var(--skin)"/></g>';
    return '<g class="' + cls + '"><ellipse cx="0" cy="4" rx="150" ry="22" style="fill:var(--shade)"/>' +
      '<rect class="o" x="-66" y="-160" width="56" height="140" rx="12" style="fill:var(--pants)"/><rect class="o" x="10" y="-160" width="56" height="140" rx="12" style="fill:var(--pants)"/>' +
      '<ellipse class="o" cx="-46" cy="-18" rx="52" ry="26" style="fill:var(--ground)"/><ellipse class="o" cx="46" cy="-18" rx="52" ry="26" style="fill:var(--ground)"/>' +
      arm('L', -92) + arm('R', 92) +
      '<rect class="o" x="-96" y="-336" width="192" height="200" rx="44" style="fill:var(--main)"/><path d="M-90 -262 H90 M-90 -212 H90" style="stroke:var(--lilac);stroke-width:22;fill:none"/>' +
      '<g class="' + cls + '-head" transform="translate(0 -320)"><path class="' + cls + '-frizz" d="' + fr + '" style="fill:var(--second)"/>' +
        '<circle class="o" cx="-200" cy="-160" r="34" style="fill:var(--skin)"/><circle class="o" cx="200" cy="-160" r="34" style="fill:var(--skin)"/>' +
        '<ellipse class="o" cx="0" cy="-185" rx="206" ry="190" style="fill:var(--skin)"/>' +
        '<path class="o" d="M-70 -368 L-96 -462 L-30 -400 L0 -486 L32 -400 L100 -456 L70 -368 Z" style="fill:var(--second)"/>' +
        '<path d="M-208 -180 Q-216 -378 0 -378 Q216 -378 208 -180 L150 -262 L98 -200 L40 -272 L-20 -206 L-82 -272 L-142 -204 Z" style="fill:var(--second)"/>' +
        '<path d="M-110 -330 Q0 -372 110 -330" style="fill:none;stroke:var(--pants);stroke-width:9;stroke-linecap:round"/>' +
        '<ellipse cx="-146" cy="-104" rx="34" ry="19" style="fill:var(--cheek)"/><ellipse cx="146" cy="-104" rx="34" ry="19" style="fill:var(--cheek)"/>' +
        '<g class="' + cls + '-eyes">' + eye(-82) + eye(82) + '<g class="' + cls + '-pup">' + pup(-82) + pup(82) + '</g></g>' +
        '<path d="M-128 -244 Q-90 -262 -52 -246 M52 -246 Q90 -262 128 -244" style="fill:none;stroke:var(--second);stroke-width:9;stroke-linecap:round"/>' +
        '<path d="M-4 -118 q12 8 0 18" style="fill:none;stroke:var(--second);stroke-width:7;stroke-linecap:round"/>' +
        '<path class="o ' + cls + '-smile" d="M-50 -84 Q0 -28 50 -84 Z" style="fill:var(--pants);stroke-width:8px"/>' +
        '<ellipse class="o ' + cls + '-gasp" cx="0" cy="-66" rx="34" ry="44" style="fill:var(--pants);stroke-width:8px"/></g></g>';
  },
  // Devolve uma funcao que poe o Niko numa pose: lugar, tamanho, bracos (graus para fora), cabeca, olhos, boca, cabelo.
  nikoBind(g, cls) {
    const q = (s) => g.querySelector('.' + cls + '-' + s);
    const p = { head: q('head'), aL: q('armL'), aR: q('armR'), eyes: q('eyes'), pup: q('pup'), smile: q('smile'), gasp: q('gasp'), frizz: q('frizz') };
    return (o) => {
      const s = o.s || 1, sq = o.sq || 0, f = o.flip || 1, ey = o.eyes == null ? 1 : o.eyes, fz = o.frizz || 0;
      g.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ') scale(' + (s * f * (1 + sq * 0.6)).toFixed(3) + ' ' + (s * (1 - sq)).toFixed(3) + ')');
      p.aL.setAttribute('transform', 'translate(-92 -296) rotate(' + (o.armL || 0).toFixed(1) + ')');
      p.aR.setAttribute('transform', 'translate(92 -296) rotate(' + (-(o.armR || 0)).toFixed(1) + ')');
      p.head.setAttribute('transform', 'translate(0 -320) rotate(' + (o.head || 0).toFixed(2) + ')');
      p.eyes.setAttribute('transform', 'translate(0 -170) scale(1 ' + ey.toFixed(3) + ') translate(0 170)');
      p.pup.setAttribute('transform', 'translate(' + ((o.look || 0) * 12).toFixed(1) + ' ' + ((o.lookY || 0) * 12).toFixed(1) + ')');
      p.frizz.setAttribute('transform', 'translate(0 -190) scale(' + fz.toFixed(3) + ') translate(0 190)');
      p.gasp.style.opacity = o.gasp ? 1 : 0; p.smile.style.opacity = o.gasp ? 0 : 1;
    };
  },
  blink(t) { const b = (t % 3.1); return b > 2.9 ? 0.1 : 1; }
});
kit.scene('quarto', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground"><svg class="art quarto-cam" viewBox="0 0 1080 1920">' + W.room(kit, 'quarto') + '<g class="quarto-nikowrap">' + W.niko('quarto-niko') + '</g></svg>' +
      '<div class="words quarto-title" style="left:60px;top:270px;width:850px;background:var(--ground);border:9px solid var(--second);border-radius:46px;padding:26px 40px;box-shadow:0 12px 0 var(--shade)"><p class="tag">Episódio 1</p><h1 class="line">Você acorda em outro mundo</h1></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble quarto-b1">Aaah… que sono bom!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble quarto-b2">Ué… DUAS luas?!</p></div>' +
      '<div class="words" style="left:60px;top:280px"><p class="bubble quarto-b3">Eu dormi no meu quarto e acordei num desenho animado?!</p></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cam = q('.quarto-cam'); this.cam.style.transformOrigin = '540px 620px';
    this.pose = W.nikoBind(q('.quarto-niko'), 'quarto-niko');
    this.moons = q('.quarto-moons'); this.title = q('.quarto-title');
    this.b1 = q('.quarto-b1'); this.b2 = q('.quarto-b2'); this.b3 = q('.quarto-b3');
  },
  render(t, kit) {
    const push = eio(seg(t, 5.0, 6.4)), drift = seg(t, 0, 5) * 0.012;
    this.cam.style.transform = 'translateY(' + (140 * push).toFixed(1) + 'px) scale(' + (1 + drift * (1 - push) + 0.12 * push).toFixed(4) + ')';
    const stretch = 1 - eio(seg(t, 2.3, 3.1)), shock = eob(seg(t, 7.0, 7.5), 1.7), hop = Math.sin(Math.PI * seg(t, 7.0, 7.5));
    const take = Math.sin(Math.PI * seg(t, 5.0, 5.5));
    const arm = lerp(4 * Math.sin(t * 2), 168 + 5 * Math.sin(t * 6), stretch) + 148 * shock + 6 * shock * Math.sin(t * 9);
    this.pose({ x: 560, y: 1640 - 70 * hop, s: 0.9, sq: 0.012 * Math.sin(t * 2.2) + 0.03 * stretch * Math.sin(t * 3),
      armL: arm, armR: arm, head: 4 * Math.sin(t * 1.3) - 12 * take,
      eyes: stretch > 0.5 ? 0.08 : (t > 7 ? 1.14 : W.blink(t)), gasp: t < 2.5 || t > 6.2,
      lookY: t > 5.0 && t < 7.0 ? -1 : 0, look: t > 5.0 && t < 7.0 ? -0.5 : 0 });
    this.moons.setAttribute('transform', 'translate(0 ' + (6 * Math.sin(t * 1.5)).toFixed(1) + ')');
    this.title.style.opacity = 1 - seg(t, 2.5, 2.9);
    this.title.style.transform = 'translateY(' + (-40 * kit.ei(seg(t, 2.5, 2.9)) + 2 * Math.sin(t)).toFixed(1) + 'px)';
    W.pop(kit, this.b1, t, 3.1, 4.9);
    W.pop(kit, this.b2, t, 5.7, 7.0);
    W.pop(kit, this.b3, t, 7.4);
  }
});