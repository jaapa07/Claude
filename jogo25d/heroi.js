// Caju, o quati: modelo e animação feitos em código.
(function () {
'use strict';
const T = THREE, { C, geo, Malha, mat4, mats } = Arte;
const COR = { pelo: C('#b5551f'), peloC: C('#dd8436'), barriga: C('#f6cf95'), escuro: C('#2a1712'), branco: C('#fff6e4'), nariz: C('#120a0a'), lenco: C('#d3202c'), lencoC: C('#f4463e'), folha: C('#3f9a2b'), folhaC: C('#a4dc4c') };
function peca(f, mat = mats.ator) { const m = new Malha(); f(m); const o = m.malha(mat, true); o.receiveShadow = false; return o }
const B = (m, x, y, z, a, b, c, c0, c1, rx = 0, ry = 0, rz = 0) => m.add(geo.bola(3), mat4(x, y, z, rx, ry, rz, a, b, c), c0, c1);

function Heroi() {
  // olha para +x; z é o lado da câmera
  const raiz = new T.Group(), corpo = new T.Group(), tronco = new T.Group(), cab = new T.Group(); raiz.add(corpo); corpo.add(tronco, cab);
  tronco.add(peca(m => { B(m, 0, 0, 0, .3, .37, .29, COR.pelo, COR.peloC); B(m, .1, -.03, 0, .235, .3, .235, COR.barriga, COR.barriga) }));
  tronco.position.y = .56;
  cab.add(peca(m => {
    B(m, 0, 0, 0, .35, .33, .34, COR.pelo, COR.peloC);
    B(m, .3, -.09, 0, .27, .15, .17, COR.barriga, COR.peloC, 0, 0, .1); B(m, .54, -.03, 0, .1, .085, .1, COR.nariz, COR.nariz);
    for (const z of [-1, 1]) {
      B(m, .13, .04, z * .19, .2, .21, .15, COR.escuro, COR.escuro, 0, z * -.3, -.2);
      B(m, .1, .23, z * .17, .13, .05, .07, COR.branco, COR.branco, 0, 0, .15);
      B(m, -.1, .32, z * .24, .12, .15, .07, COR.pelo, COR.pelo); B(m, -.07, .33, z * .265, .075, .1, .06, COR.barriga, COR.barriga);
    }
    m.add(geo.cone(5), mat4(-.02, .4, 0, 0, 0, .7, .09, .26, .07), COR.pelo, COR.peloC); m.add(geo.cone(5), mat4(.08, .39, .03, 0, 0, .25, .07, .2, .06), COR.pelo, COR.peloC);
  }));
  const olhos = [-1, 1].map(z => { const g = new T.Group(); g.add(peca(m => { B(m, 0, 0, 0, .13, .15, .115, COR.branco, COR.branco); B(m, .07, 0, z * .062, .072, .098, .068, COR.nariz, COR.nariz); B(m, .1, .045, z * .085, .024, .03, .024, C('#fff'), C('#fff')) })); g.position.set(.245, .07, z * .235); cab.add(g); return g });
  const boca = peca(m => B(m, 0, 0, 0, .1, .07, .09, C('#4a0f12'), C('#c8434a'))); boca.position.set(.27, -.22, 0); cab.add(boca);
  // membros
  const membro = (r, l, ponta, cor, pe) => { const g = new T.Group(); g.add(peca(m => { m.add(geo.cil(.8, 7), mat4(0, -l / 2, 0, 0, 0, 0, r, l, r), COR.escuro, COR.pelo); if (pe) B(m, .09, -l, 0, ponta * 1.55, ponta * .8, ponta, cor, cor); else B(m, 0, -l, 0, ponta, ponta, ponta, cor, cor) })); corpo.add(g); return g };
  const br = [-1, 1].map(z => { const g = membro(.07, .27, .125, COR.escuro); g.position.set(.04, .74, z * .27); return g });
  const pe = [-1, 1].map(z => { const g = membro(.08, .24, .135, COR.escuro, 1); g.position.set(0, .34, z * .15); return g });
  // lenço
  corpo.add(peca(m => { m.add(geo.toro(.42), mat4(.02, .87, 0, 1.45, 0, 0, .21, .21, .3), COR.lenco, COR.lencoC); B(m, -.2, .86, .12, .09, .09, .09, COR.lenco, COR.lencoC) }));
  const fita = (n, larg) => { const g = new T.BufferGeometry(), p = new Float32Array(n * 6), c = [], i = []; for (let k = 0; k < n; k++) { const u = k / n, q = COR.lencoC.clone().lerp(COR.lenco, u); c.push(q.r, q.g, q.b, q.r * .8, q.g * .8, q.b * .8); if (k) i.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2 - 1, k * 2 + 1, k * 2) }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 6).map((_, k) => k % 3 === 2 ? .8 : k % 3 === 1 ? .5 : 0), 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('sw', new T.BufferAttribute(new Float32Array(n * 2), 1)); g.setIndex(i);
    const o = new T.Mesh(g, FIT); o.frustumCulled = false; return { o, p, g, n, larg, pt: Array.from({ length: n }, () => new T.Vector3()) } };
  const FIT = mats.ator.clone(); FIT.side = T.DoubleSide; FIT.onBeforeCompile = mats.ator.onBeforeCompile; FIT.customProgramCacheKey = () => 'fita';
  const fitas = [fita(9, .16), fita(7, .13)];
  // cauda anelada: contas que seguem umas às outras
  const NC = 13, cauda = [], cpt = []; for (let i = 0; i < NC; i++) { const u = i / (NC - 1), r = .115 + .085 * Math.sin(Math.min(1, u * 1.15) * Math.PI * .8), k = (i >> 1) % 2 ? COR.escuro : COR.peloC; const o = peca(m => B(m, 0, 0, 0, r * 1.15, r, r, k, k)); cauda.push(o); cpt.push(new T.Vector3()) }
  // roupas: só uma visível por vez
  const O = [C('#b8741a'), C('#ffd65a')], A = [C('#123a86'), C('#3f8fe8')], F = [C('#3c464e'), C('#c3d0d8')], bl = (m, x, y, z, a, b, c, k, rx = 0, ry = 0, rz = 0) => m.add(geo.bloco(.12), mat4(x, y, z, rx, ry, rz, a, b, c), k[0], k[1]);
  const traje = { farao: new T.Group(), viking: new T.Group(), sol: new T.Group() }, veste = { farao: new T.Group(), viking: new T.Group(), sol: new T.Group() };
  traje.farao.add(peca(m => { B(m, -.05, .13, 0, .39, .3, .38, A[0], A[1]); for (let i = 0; i < 3; i++) m.add(geo.toro(.1), mat4(-.06 - i * .1, .15, 0, 0, Math.PI / 2, 0, .37 - i * .035, .33 - i * .03, .3), ...O); for (const z of [-1, 1]) for (let i = 0; i < 4; i++) bl(m, -.1, -.02 - i * .12, z * (.35 + i * .015), .3, .12, .1, i % 2 ? O : A, z * -.1); bl(m, .22, .3, 0, .12, .09, .5, O, 0, 0, -.3); m.add(geo.cone(6), mat4(.32, .45, 0, 0, 0, -.25, .06, .28, .05), ...O); m.add(geo.cil(.7, 6), mat4(.42, -.32, 0, 0, 0, .15, .05, .22, .05), ...O) }));
  veste.farao.add(peca(m => { for (let i = 0; i < 3; i++) m.add(geo.toro(.16), mat4(.02, .83 - i * .055, 0, Math.PI / 2, 0, 0, .24 + i * .045, .24 + i * .045, .3), ...(i % 2 ? A : O)) }));
  traje.viking.add(peca(m => { m.add(geo.cil(.3, 12), mat4(-.02, .3, 0, 0, 0, 0, .35, .3, .34), ...F); m.add(geo.toro(.13), mat4(-.01, .17, 0, Math.PI / 2, 0, 0, .35, .34, .34), ...O); bl(m, .33, .1, 0, .06, .24, .08, F); for (const z of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 5; B(m, -.02, .24 + u * u * .36, z * (.34 + Math.sin(u * 1.5) * .22), .085 * (1.1 - u * .85), .085 * (1.1 - u * .8), .085 * (1.1 - u * .85), C('#a08a62'), C('#fff0cc')) } }));
  veste.viking.add(peca(m => { for (let i = 0; i < 10; i++) { const a = i * .63; B(m, Math.cos(a) * .24 - .02, .84, Math.sin(a) * .26, .12, .1, .12, C('#8d8478'), C('#f0e8dc')) } m.add(geo.cil(1, 14), mat4(-.32, .56, 0, 0, 0, Math.PI / 2, .3, .06, .3), C('#8f1f24'), C('#e2483c')); B(m, -.37, .56, 0, .06, .08, .08, ...F) }));
  traje.sol.add(peca(m => { for (let i = 0; i < 9; i++) { const a = -1.5 + i * .375 + 1.57; m.add(geo.cone(5), mat4(-.12, .1 + Math.sin(a) * .5, Math.cos(a) * .5, -a + 1.57, 0, 0, .07, i % 2 ? .22 : .36, .05), C('#ffb020').multiplyScalar(1.5), C('#fff2a8').multiplyScalar(1.9)) } m.add(geo.toro(.09), mat4(-.12, .1, 0, 0, Math.PI / 2, 0, .42), C('#ffb020').multiplyScalar(1.5), C('#ffe27a').multiplyScalar(1.7)) }, mats.luz));
  for (const k in traje) { cab.add(traje[k]); corpo.add(veste[k]); traje[k].visible = veste[k].visible = false }
  // folha-planador
  const folha = peca(m => { const n = 10, L = 1.25; for (let i = 0; i < n; i++) for (const z of [-1, 1]) { const f = u => { const w = Math.sin(Math.pow(u, .8) * Math.PI) * .62 + .02; return [[(u - .5) * 2 * L, -Math.pow(u * 2 - 1, 2) * .3 + .1, 0], [(u - .5) * 2 * L, -Math.pow(u * 2 - 1, 2) * .3 - w * .28 + .1, z * w]] }, [a, b] = f(i / n), [c, d] = f((i + 1) / n), nn = [0, .9, z * .4]; m.tri(a, b, c, nn, COR.folhaC, COR.folha, COR.folhaC); m.tri(b, d, c, nn, COR.folha, COR.folha, COR.folhaC) } }, FIT);
  const cabo = peca(m => m.add(geo.cil(1, 5), mat4(0, -.3, 0, 0, 0, 0, .03, .7, .03), COR.folha, COR.folhaC)); folha.add(cabo); corpo.add(folha);
  const giro = new T.Mesh(new T.RingGeometry(.75, 1.75, 40, 1, 0, 4.6), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, ...Arte.ADD, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float a;void main(){float r=length(v),an=atan(v.y,v.x);if(an<0.)an+=6.2832;float k=an/4.6*smoothstep(.75,1.5,r)*smoothstep(1.75,1.6,r);gl_FragColor=vec4(vec3(1.,.72,.38)*k*a,1.);}' }));
  giro.rotation.x = -1.35; giro.position.y = .6; raiz.add(giro);
  const grupo = new T.Group(); grupo.add(raiz, ...cauda, ...fitas.map(f => f.o));
  let fase = 0, vira = 0, esq = 1, vEsq = 0, ab = 0, pisca = 2, novo = true, chaoAnt = true; const v = new T.Vector3(), w = new T.Vector3();
  function segue(pts, base, passo, dirx, peso, dt, onda, t) {
    if (novo) pts.forEach((p, i) => p.copy(base).addScaledVector(dirx, i * passo)); pts[0].copy(base);
    for (let i = 1; i < pts.length; i++) { const p = pts[i], a = pts[i - 1]; p.y += peso(i) * dt; p.addScaledVector(dirx, dt * 2.2); p.y += Math.sin(t * onda - i * .7) * dt * .5; v.copy(p).sub(a); const l = v.length() || 1; p.copy(a).addScaledVector(v, passo / l) }
  }
  // o: posição no mundo, th: direção do caminho, S: estado da simulação
  function anima(S, o, th, t, dt, extra = {}) {
    raiz.position.copy(o); raiz.position.y -= S.afu * .42; const alvo = S.dir > 0 ? 0 : Math.PI; vira += (alvo - vira) * Math.min(1, dt * 16);
    const vx = Math.abs(S.vs), corre = Math.min(1, vx / 8), ar = !S.chao; fase += dt * (5 + vx * 1.75) * (S.chao ? 1 : .4);
    if (S.chao && !chaoAnt) { esq = .68; vEsq = 0 } if (!S.chao && chaoAnt && S.vy > 5) { esq = 1.28; vEsq = 0 } chaoAnt = S.chao;
    vEsq += ((1 - esq) * 260 - vEsq * 17) * dt; esq += vEsq * dt; esq = Math.max(.6, Math.min(1.4, esq));
    const gir = S.rabo > 0 ? (1 - S.rabo / Sim.F.rabo) * Math.PI * 4 : 0, voo = S.modo === 'voo', trilho = S.modo === 'trilho', par = S.par || 0;
    raiz.rotation.y = th + vira * -1 + gir + (S.dir > 0 ? -.42 : .42) * (extra.frente === undefined ? 1 : extra.frente) + (extra.gira || 0); // meio de lado, para o rosto aparecer
    raiz.scale.setScalar(1.12); corpo.scale.set(1 / Math.sqrt(esq), esq, 1 / Math.sqrt(esq));
    corpo.rotation.z = voo ? -S.mt * 7 : ar ? Math.max(-.25, Math.min(.3, -S.vy * .012)) : -corre * .2; corpo.position.y = voo ? .3 : S.chao ? Math.abs(Math.sin(fase)) * .09 * corre : 0;
    if (voo) { corpo.rotation.x = Math.sin(S.mt * 5) * .4 } else corpo.rotation.x = 0;
    const resp = Math.sin(t * 2.6) * .015; tronco.scale.set(1 + resp, 1 - resp, 1 + resp);
    cab.position.set(.1 + corre * .07, 1.13 + resp + (S.chao ? Math.sin(fase * 2) * .025 * corre : 0), 0); cab.rotation.z = (ar ? S.vy * .012 : Math.sin(t * 1.3) * .04 * (1 - corre) + corre * .12); cab.rotation.y = -.15 + Math.sin(t * .7) * .12 * (1 - corre);
    pisca -= dt; if (pisca < -.13) pisca = 1.5 + Math.random() * 3; const ol = pisca < 0 || S.inv > 1.1 ? .12 : 1; olhos.forEach(e => e.scale.y = ol); boca.scale.setScalar(ar || S.rabo > 0 || S.inv > .8 || S.venceu ? 1.25 : .45);
    ab += ((S.plana ? 1 : 0) - ab) * Math.min(1, dt * 14); folha.visible = ab > .03; folha.scale.set(ab, ab, ab); folha.position.set(0, 1.95, 0); folha.rotation.z = Math.sin(t * 4) * .06;
    pe.forEach((p, i) => { const f = fase + i * Math.PI; p.rotation.z = trilho ? (i ? .5 : -.4) : ar ? (S.plana ? Math.sin(t * 5 + i * 2) * .25 : S.vy > 0 ? (i ? .7 : -.6) : (i ? .35 : -.2)) : Math.sin(f) * 1.05 * corre; p.position.y = .34 + (S.chao ? Math.max(0, Math.cos(f)) * .13 * corre : 0) });
    br.forEach((b, i) => { const f = fase + (1 - i) * Math.PI, z = i ? 1 : -1; b.rotation.x = 0; b.rotation.z = 0;
      if (S.venceu) { b.rotation.z = 2.7 + Math.sin(t * 9 + i) * .3 } else if (S.plana) { b.rotation.z = 3.0; b.rotation.x = z * .2 } else if (S.rabo > 0) b.rotation.x = -z * 1.5; else if (trilho) b.rotation.x = -z * (1.3 + Math.sin(t * 9) * .15); else if (par) b.rotation.z = 2.1; else if (ar) { b.rotation.z = S.vy > 0 ? 2.2 : 1.4; b.rotation.x = -z * .7 } else { b.rotation.z = Math.sin(f) * 1.15 * corre + .1; b.rotation.x = -z * (.18 + .1 * Math.sin(t * 2.6)) } });
    const pis = S.inv > 0 && S.modo !== 'x' && Math.sin(t * 38) > .35; raiz.visible = !pis; cauda.forEach(c => c.visible = !pis); fitas.forEach(f => f.o.visible = !pis);
    giro.material.uniforms.a.value = S.rabo > 0 ? S.rabo / Sim.F.rabo * 1.5 : 0; giro.visible = S.rabo > 0; giro.rotation.z = -gir * 1.2;
    raiz.updateMatrixWorld(true); w.set(-1, 0, 0).transformDirection(raiz.matrixWorld);
    v.set(-.24, .42, 0).applyMatrix4(corpo.matrixWorld); const base = v.clone(); const sob = S.rabo > 0 ? 0 : 1;
    segue(cpt, base, .135, w, i => (sob * (i < 8 ? 5.5 : 2) * (ar && S.vy > 0 ? -.4 : 1)), dt, 4, t); cauda.forEach((c, i) => c.position.copy(cpt[i]));
    fitas.forEach((f, j) => { v.set(-.26, .87, .1 - j * .12).applyMatrix4(corpo.matrixWorld); const b2 = v.clone(); segue(f.pt, b2, .13, w, i => -2.6 - j, dt, 11 + j * 3, t); f.pt.forEach((p, i) => { const l = f.larg * (.55 + .7 * i / f.n); f.p[i * 6] = p.x; f.p[i * 6 + 1] = p.y + l / 2; f.p[i * 6 + 2] = p.z; f.p[i * 6 + 3] = p.x; f.p[i * 6 + 4] = p.y - l / 2; f.p[i * 6 + 5] = p.z }); f.g.attributes.position.needsUpdate = true });
    novo = false;
  }
  return { roupa(n) { for (const k in traje) traje[k].visible = veste[k].visible = k === n }, grupo, anima, reinicia() { novo = true } };
}
window.Heroi = Heroi; window.Peca = peca; window.Bola = B;
})();
