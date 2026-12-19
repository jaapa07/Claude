// O mundo de Luminaria: cenarios que as cenas reaproveitam.
window.W = {
  // Entrada elastica de um balao ou placa: aparece em a, some em b (opcional).
  pop(kit, el, t, a, b) {
    const p = kit.eob(kit.seg(t, a, a + 0.45), 1.6), q = b == null ? 0 : kit.ei(kit.seg(t, b, b + 0.3));
    el.style.opacity = Math.min(1, kit.seg(t, a, a + 0.15) * 1) * (1 - q);
    el.style.transform = 'translateY(' + ((1 - p) * 40 - q * 30).toFixed(1) + 'px) scale(' + (0.7 + 0.3 * p).toFixed(3) + ')';
  },
  stars(kit, seed, n, x, y, w, h) {
    const r = kit.rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += '<circle cx="' + (x + r() * w).toFixed(0) + '" cy="' + (y + r() * h).toFixed(0) + '" r="' + (3 + r() * 5).toFixed(1) + '" style="fill:var(--ground)"/>';
    return s;
  },
  // O quarto do Niko: parede, janela com as duas luas, cortinas, cama, prateleira e tapete.
  room(kit, id) {
    const book = (x, h, tone) => '<rect class="o" x="' + x + '" y="' + (1010 - h) + '" width="34" height="' + h + '" rx="5" style="fill:' + tone + ';stroke-width:6px"/>';
    return '<rect width="1080" height="1300" style="fill:var(--wall)"/>' +
      '<path d="M0 1290 H1080 V1920 H0 Z" style="fill:var(--floor)"/><path d="M0 1290 H1080" class="o" style="fill:none;stroke-width:8px"/>' +
      '<path d="M0 1470 H1080 M0 1680 H1080" style="stroke:var(--shade);stroke-width:6;fill:none"/>' +
      '<g class="' + id + '-window"><rect class="o" x="290" y="330" width="500" height="580" rx="18" style="fill:var(--night)"/>' + W.stars(kit, 5, 16, 310, 350, 460, 380) +
        '<g class="' + id + '-moons"><circle class="o" cx="450" cy="540" r="92" style="fill:var(--accent)"/><circle cx="420" cy="515" r="20" style="fill:var(--glow)"/><circle cx="485" cy="580" r="13" style="fill:var(--glow)"/>' +
        '<circle class="o" cx="660" cy="690" r="54" style="fill:var(--lilac)"/><circle cx="646" cy="676" r="12" style="fill:var(--ground)"/></g>' +
        '<path d="M290 860 Q420 800 540 850 T790 830 V905 H290 Z" style="fill:var(--main)"/>' +
        '<path class="o" d="M540 330 V910 M290 620 H790" style="fill:none;stroke-width:14px"/><rect class="o" x="262" y="900" width="556" height="34" rx="10" style="fill:var(--ground)"/></g>' +
      '<g class="' + id + '-curtains"><path class="o" d="M250 300 H360 Q330 620 300 960 H220 Q262 620 250 300 Z" style="fill:var(--cheek)"/><path class="o" d="M830 300 H720 Q750 620 780 960 H860 Q818 620 830 300 Z" style="fill:var(--cheek)"/><rect class="o" x="210" y="276" width="660" height="30" rx="15" style="fill:var(--wood)"/></g>' +
      '<g class="' + id + '-shelf"><rect class="o" x="880" y="1010" width="230" height="28" rx="8" style="fill:var(--wood)"/>' + book(900, 120, 'var(--main)') + book(940, 96, 'var(--accent)') + book(980, 132, 'var(--lilac)') + book(1020, 104, 'var(--pants)') + '</g>' +
      '<ellipse cx="560" cy="1690" rx="330" ry="70" style="fill:var(--lilac)"/><ellipse cx="560" cy="1690" rx="250" ry="46" style="fill:var(--wall)"/>' +
      '<g class="' + id + '-bed"><rect class="o" x="-60" y="1040" width="110" height="560" rx="30" style="fill:var(--wood)"/><rect class="o" x="-40" y="1250" width="470" height="330" rx="36" style="fill:var(--ground)"/>' +
        '<rect class="o" x="30" y="1200" width="170" height="100" rx="40" style="fill:var(--ground)"/><path class="o" d="M150 1330 H430 Q450 1330 450 1360 V1600 H150 Z" style="fill:var(--main)"/><path d="M156 1420 H444 M156 1500 H444" style="stroke:var(--lilac);stroke-width:22;fill:none"/></g>';
  },
  // A rua de Luminaria: ceu de dia com as duas luas palidas, colinas, casinhas redondas e o caminho.
  street(kit, id) {
    const house = (x, y, s, roof) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect class="o" x="-110" y="-170" width="220" height="170" rx="26" style="fill:var(--ground)"/>' +
      '<path class="o" d="M-150 -160 Q0 -380 150 -160 Z" style="fill:' + roof + '"/><rect class="o" x="-30" y="-96" width="60" height="96" rx="28" style="fill:var(--wood)"/><circle class="o" cx="64" cy="-110" r="24" style="fill:var(--glow);stroke-width:7px"/><circle cx="0" cy="-250" r="16" style="fill:var(--ground)"/></g>';
    return '<rect width="1080" height="1920" style="fill:var(--day)"/>' +
      '<g class="' + id + '-sky"><circle cx="800" cy="420" r="92" style="fill:var(--glow)"/><circle cx="930" cy="560" r="46" style="fill:var(--ground)"/>' +
        '<path d="M90 520 q40 -50 90 -20 q50 -40 90 10 q40 0 40 34 H80 q-20 -14 10 -24 Z" style="fill:var(--ground)"/><path d="M560 700 q30 -36 70 -14 q40 -28 70 8 q30 0 30 26 H552 q-14 -10 8 -20 Z" style="fill:var(--ground)"/></g>' +
      '<path class="' + id + '-far" d="M0 1010 Q200 880 420 960 T820 900 T1080 960 V1300 H0 Z" style="fill:var(--hill)"/>' +
      '<g class="' + id + '-town">' + house(190, 1190, 1, 'var(--main)') + house(900, 1170, 0.9, 'var(--accent)') + house(560, 1120, 0.62, 'var(--cheek)') + '</g>' +
      '<path d="M0 1150 Q300 1100 540 1140 T1080 1120 V1920 H0 Z" style="fill:var(--grass)"/><path d="M0 1150 Q300 1100 540 1140 T1080 1120" class="o" style="fill:none;stroke-width:8px"/>' +
      '<path class="' + id + '-path" d="M500 1140 Q560 1400 300 1920 H900 Q700 1400 600 1140 Z" style="fill:var(--ground)"/>' +
      [[90, 1380], [230, 1560], [960, 1420], [840, 1640], [120, 1760]].map((p) => '<path d="M' + p[0] + ' ' + p[1] + ' q8 -44 20 0 q10 -56 22 0 q12 -40 20 0 Z" style="fill:var(--hill)"/>').join('');
  }
};