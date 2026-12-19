// A vila de Luminaria vista de lado, e o elenco que volta do episodio 1.
window.W = {
  pop(kit, el, t, a, b) {
    const p = kit.eob(kit.seg(t, a, a + 0.45), 1.6), q = b == null ? 0 : kit.ei(kit.seg(t, b, b + 0.3));
    el.style.opacity = kit.seg(t, a, a + 0.15) * (1 - q);
    el.style.transform = 'translateY(' + ((1 - p) * 40 - q * 30).toFixed(1) + 'px) scale(' + (0.7 + 0.3 * p).toFixed(3) + ')';
  },
  blink(t) { return (t % 3.1) > 2.9 ? 0.1 : 1; },
  // Ceu, colinas com a torre ao longe, uma faixa de casas que se repete a cada 2160 e a estrada.
  village(kit, id) {
    const r = kit.rng(4);
    const house = (x, s, roof) => '<g transform="translate(' + x + ' 1340) scale(' + s + ')"><rect class="o" x="-110" y="-170" width="220" height="170" rx="26" style="fill:var(--ground)"/><path class="o" d="M-150 -160 Q0 -380 150 -160 Z" style="fill:var(--' + roof + ')"/><rect class="o" x="-30" y="-96" width="60" height="96" rx="28" style="fill:var(--wood)"/><circle class="o" cx="64" cy="-110" r="24" style="fill:var(--glow);stroke-width:7px"/></g>';
    const tree = (x) => '<rect class="o" x="' + (x - 14) + '" y="1230" width="28" height="110" style="fill:var(--wood);stroke-width:7px"/><circle class="o" cx="' + x + '" cy="1180" r="74" style="fill:var(--hill)"/><circle cx="' + (x - 22) + '" cy="1160" r="20" style="fill:var(--lilac)"/>';
    const hs = [[200, 1, 'main'], [560, 0.8, 'accent'], [930, 0.95, 'cheek'], [1300, 0.85, 'main'], [1680, 1, 'accent'], [2020, 0.8, 'lilac']], ps = Array.from({ length: 9 }, () => [r() * 2160, 1470 + r() * 290, 10 + r() * 14]);
    let strip = '', peb = '';
    for (let k = 0; k < 2; k++) {
      strip += tree(380 + 2160 * k) + tree(1120 + 2160 * k) + tree(1860 + 2160 * k);
      hs.forEach((h) => { strip += house(h[0] + 2160 * k, h[1], h[2]); });
      ps.forEach((p) => { peb += '<ellipse cx="' + (p[0] + 2160 * k).toFixed(0) + '" cy="' + p[1].toFixed(0) + '" rx="' + p[2].toFixed(0) + '" ry="' + (p[2] * 0.45).toFixed(0) + '" style="fill:var(--wall)"/>'; });
    }
    return '<rect width="1080" height="1400" style="fill:var(--day)"/><g class="' + id + '-sky"><circle cx="830" cy="700" r="84" style="fill:var(--glow)"/><circle cx="960" cy="820" r="42" style="fill:var(--ground)"/>' +
      '<path d="M90 720 q40 -50 90 -20 q50 -40 90 10 q40 0 40 34 H80 q-20 -14 10 -24 Z" style="fill:var(--ground)"/><path d="M520 860 q30 -36 70 -14 q40 -28 70 8 q30 0 30 26 H512 q-14 -10 8 -20 Z" style="fill:var(--ground)"/></g>' +
      '<path d="M0 1100 Q200 980 420 1050 T820 1000 T1080 1050 V1400 H0 Z" style="fill:var(--hill)"/><path d="M914 1020 L921 930 L912 918 L924 919 L922 900 L930 880 L938 900 L936 919 L948 918 L939 930 L946 1020 Z" style="fill:var(--pants)"/>' +
      '<g class="' + id + '-strip">' + strip + '</g><rect y="1335" width="1080" height="585" style="fill:var(--grass)"/><path d="M0 1335 H1080" class="o" style="fill:none;stroke-width:8px"/>' +
      '<rect x="-20" y="1440" width="1120" height="350" class="o" style="fill:var(--ground);stroke-width:8px"/><g class="' + id + '-peb">' + peb + '</g>';
  },
  villageBind(root, id) {
    const a = root.querySelector('.' + id + '-strip'), b = root.querySelector('.' + id + '-peb');
    return (x) => { const m = 'translate(' + (-(((x % 2160) + 2160) % 2160)).toFixed(1) + ' 0)'; a.setAttribute('transform', m); b.setAttribute('transform', m); };
  },
  // Niko: pes em (0,0). Cabeca, bracos, olhos e cabelo arrepiado sao grupos proprios.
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
      '<ellipse class="o" cx="-46" cy="-18" rx="52" ry="26" style="fill:var(--ground)"/><ellipse class="o" cx="46" cy="-18" rx="52" ry="26" style="fill:var(--ground)"/>' + arm('L', -92) + arm('R', 92) +
      '<rect class="o" x="-96" y="-336" width="192" height="200" rx="44" style="fill:var(--main)"/><path d="M-90 -262 H90 M-90 -212 H90" style="stroke:var(--lilac);stroke-width:22;fill:none"/>' +
      '<g class="' + cls + '-head" transform="translate(0 -320)"><path class="' + cls + '-frizz" d="' + fr + '" style="fill:var(--second)"/>' +
        '<circle class="o" cx="-200" cy="-160" r="34" style="fill:var(--skin)"/><circle class="o" cx="200" cy="-160" r="34" style="fill:var(--skin)"/><ellipse class="o" cx="0" cy="-185" rx="206" ry="190" style="fill:var(--skin)"/>' +
        '<path class="o" d="M-70 -368 L-96 -462 L-30 -400 L0 -486 L32 -400 L100 -456 L70 -368 Z" style="fill:var(--second)"/>' +
        '<path d="M-208 -180 Q-216 -378 0 -378 Q216 -378 208 -180 L150 -262 L98 -200 L40 -272 L-20 -206 L-82 -272 L-142 -204 Z" style="fill:var(--second)"/>' +
        '<ellipse cx="-146" cy="-104" rx="34" ry="19" style="fill:var(--cheek)"/><ellipse cx="146" cy="-104" rx="34" ry="19" style="fill:var(--cheek)"/>' +
        '<g class="' + cls + '-eyes">' + eye(-82) + eye(82) + '<g class="' + cls + '-pup">' + pup(-82) + pup(82) + '</g></g>' +
        '<path d="M-128 -244 Q-90 -262 -52 -246 M52 -246 Q90 -262 128 -244" style="fill:none;stroke:var(--second);stroke-width:9;stroke-linecap:round"/><path d="M-4 -118 q12 8 0 18" style="fill:none;stroke:var(--second);stroke-width:7;stroke-linecap:round"/>' +
        '<path class="o ' + cls + '-smile" d="M-50 -84 Q0 -28 50 -84 Z" style="fill:var(--pants);stroke-width:8px"/><ellipse class="o ' + cls + '-gasp" cx="0" cy="-66" rx="34" ry="44" style="fill:var(--pants);stroke-width:8px"/></g></g>';
  },
  nikoBind(g, cls) {
    const q = (s) => g.querySelector('.' + cls + '-' + s);
    const p = { head: q('head'), aL: q('armL'), aR: q('armR'), eyes: q('eyes'), pup: q('pup'), smile: q('smile'), gasp: q('gasp'), frizz: q('frizz') };
    return (o) => {
      const s = o.s || 1, sq = o.sq || 0, ey = o.eyes == null ? 1 : o.eyes;
      g.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ') rotate(' + (o.rot || 0).toFixed(1) + ') scale(' + (s * (1 + sq * 0.6)).toFixed(3) + ' ' + (s * (1 - sq)).toFixed(3) + ')');
      p.aL.setAttribute('transform', 'translate(-92 -296) rotate(' + (o.armL || 0).toFixed(1) + ')');
      p.aR.setAttribute('transform', 'translate(92 -296) rotate(' + (-(o.armR || 0)).toFixed(1) + ')');
      p.head.setAttribute('transform', 'translate(0 -320) rotate(' + (o.head || 0).toFixed(2) + ')');
      p.eyes.setAttribute('transform', 'translate(0 -170) scale(1 ' + ey.toFixed(3) + ') translate(0 170)');
      p.pup.setAttribute('transform', 'translate(' + ((o.look || 0) * 12).toFixed(1) + ' ' + ((o.lookY || 0) * 12).toFixed(1) + ')');
      p.frizz.setAttribute('transform', 'translate(0 -190) scale(' + (o.frizz || 0).toFixed(3) + ') translate(0 190)');
      p.gasp.style.opacity = o.gasp ? 1 : 0; p.smile.style.opacity = o.gasp ? 0 : 1;
    };
  },
  // Zupi: bolinha amarela com antena de lampada, barbatanas roxas e pezinhos.
  zupi(cls) {
    const eye = (x) => '<ellipse class="o" cx="' + x + '" cy="-112" rx="24" ry="30" style="fill:var(--ground);stroke-width:6px"/><ellipse cx="' + (x + 2) + '" cy="-108" rx="13" ry="18" style="fill:var(--second)"/><circle cx="' + (x - 4) + '" cy="-120" r="6" style="fill:var(--ground)"/>';
    let rays = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays += 'M' + (40 * Math.cos(a)).toFixed(0) + ' ' + (40 * Math.sin(a)).toFixed(0) + ' L' + (74 * Math.cos(a)).toFixed(0) + ' ' + (74 * Math.sin(a)).toFixed(0) + ' '; }
    return '<g class="' + cls + '"><ellipse cx="0" cy="4" rx="96" ry="16" style="fill:var(--shade)"/>' +
      '<ellipse class="o" cx="-44" cy="-8" rx="34" ry="18" style="fill:var(--main);stroke-width:8px"/><ellipse class="o" cx="44" cy="-8" rx="34" ry="18" style="fill:var(--main);stroke-width:8px"/>' +
      '<path class="o" d="M-92 -110 q-66 -30 -60 34 q30 10 62 -4 Z" style="fill:var(--main);stroke-width:8px"/><path class="o" d="M92 -110 q66 -30 60 34 q-30 10 -62 -4 Z" style="fill:var(--main);stroke-width:8px"/>' +
      '<g class="' + cls + '-ant" transform="translate(0 -186)"><path d="M0 0 Q-6 -50 26 -74" style="fill:none;stroke:var(--second);stroke-width:10;stroke-linecap:round"/>' +
        '<g transform="translate(34 -90)"><path class="' + cls + '-rays" d="' + rays + '" style="fill:none;stroke:var(--accent);stroke-width:10;stroke-linecap:round"/><circle class="o" r="28" style="fill:var(--glow);stroke-width:8px"/><circle cx="-8" cy="-8" r="8" style="fill:var(--ground)"/></g></g>' +
      '<ellipse class="o" cx="0" cy="-98" rx="104" ry="94" style="fill:var(--accent)"/><ellipse cx="0" cy="-58" rx="62" ry="44" style="fill:var(--glow)"/>' +
      '<circle cx="-26" cy="-166" r="8" style="fill:var(--main)"/><circle cx="0" cy="-174" r="8" style="fill:var(--main)"/><circle cx="26" cy="-166" r="8" style="fill:var(--main)"/>' +
      eye(-40) + eye(40) + '<path d="M-16 -76 Q0 -58 16 -76" style="fill:none;stroke:var(--second);stroke-width:7;stroke-linecap:round"/></g>';
  },
  zupiBind(g, cls) {
    const ant = g.querySelector('.' + cls + '-ant'), rays = g.querySelector('.' + cls + '-rays');
    return (o) => {
      const s = o.s || 1, sq = o.sq || 0, gl = o.glow || 0;
      g.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ') rotate(' + (o.rot || 0).toFixed(1) + ') scale(' + (s * (1 + sq * 0.7)).toFixed(3) + ' ' + (s * (1 - sq)).toFixed(3) + ')');
      ant.setAttribute('transform', 'translate(0 -186) rotate(' + (o.ant || 0).toFixed(1) + ')');
      rays.style.opacity = gl; rays.setAttribute('transform', 'scale(' + (0.6 + 0.6 * gl).toFixed(3) + ')');
    };
  },
  // A Orbe: esfera lilas com estrela dentro e um anel dourado inclinado.
  orbe(cls) {
    return '<g class="' + cls + '"><circle class="' + cls + '-halo" r="96" style="fill:var(--glow);opacity:.4"/><circle class="o" r="54" style="fill:var(--lilac)"/><path d="M0 -30 L9 -9 L30 0 L9 9 L0 30 L-9 9 L-30 0 L-9 -9 Z" style="fill:var(--ground)"/><circle cx="-20" cy="-24" r="9" style="fill:var(--ground)"/>' +
      '<ellipse rx="84" ry="22" transform="rotate(-24)" style="fill:none;stroke:var(--second);stroke-width:20"/><ellipse rx="84" ry="22" transform="rotate(-24)" style="fill:none;stroke:var(--accent);stroke-width:9"/><path class="o" d="M-46 -28 A54 54 0 0 1 46 -28" style="fill:none"/></g>';
  },
  // Corrida: balanco dos bracos e pulinho, a partir de t.
  run(t) { return { sw: 30 * Math.sin(t * 14), hop: 24 * Math.abs(Math.sin(t * 14)) }; },
  // Onde Zupi leva a Orbe: nas costas.
  place(el, x, y, s, rot) { el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (rot || 0).toFixed(1) + ') scale(' + s.toFixed(3) + ')'); }
};