// Laço do jogo: entrada, câmera, efeitos, placar e telas.
(function () {
'use strict';
const T = THREE, $ = i => document.getElementById(i), { C, U, Px } = Arte, dedo = matchMedia('(pointer:coarse)').matches;
if (dedo) document.body.classList.add('dedo');
let R; try { R = new T.WebGLRenderer({ canvas: $('tela'), antialias: false, powerPreference: 'high-performance' }) } catch (e) { $('carga').textContent = 'Este navegador não abriu o WebGL, que o jogo precisa para desenhar.'; return }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .5, 700), pos = Arte.pos(R), heroi = Heroi(), po = Arte.particulas(260); cena.add(heroi.grupo, po);
const hemi = new T.HemisphereLight('#fff', '#333', 1), sol = new T.DirectionalLight('#fff', 2); sol.castShadow = true; sol.shadow.mapSize.set(dedo ? 1024 : 2048, dedo ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 60 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .05; cena.add(hemi, sol, sol.target);
const CONF = { q: dedo ? 1 : 2 }; let W = 0, Hh = 0;
function tamanho() { W = innerWidth; Hh = innerHeight; const pr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][CONF.q]); R.setPixelRatio(pr); R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = cam.aspect < .8 ? 48 : 36; cam.updateProjectionMatrix(); pos.tam(W * pr, Hh * pr, [0, 2, 4][CONF.q]); pos.brilho = CONF.q > 0; Px.value = Hh * pr / (2 * Math.tan(cam.fov * Math.PI / 360)) }
addEventListener('resize', tamanho); tamanho();

/* ---- progresso ---- */
let prog = { livre: 0, rec: {} }; try { prog = Object.assign(prog, JSON.parse(localStorage.getItem('caju-1') || '{}')) } catch (e) {}
const grava = () => { try { localStorage.setItem('caju-1', JSON.stringify(prog)) } catch (e) {} };

/* ---- partida ---- */
let L, M, S, fase = -1, estado = 'menu', t0 = 0, acum = 0, rt = 0, ant = { s: 0, y: 0, d: 0 }, tremor = 0, paraT = 0, cs = 0, cy = 0, cz = 14, olha = 0, danoV = 0, dicaT = 0, dicas = {}, fimT = 0, tempo = 0;
function monta(i, marco = 0) {
  if (i !== fase) { if (M) { cena.remove(M.grupo); M.solta() } L = Fases[i](); M = Mundo(L, dedo); cena.add(M.grupo); fase = i;
    const t = M.tema; hemi.color.set(t.amb[0]); hemi.groundColor.set(t.amb[1]); hemi.intensity = t.amb[2]; sol.color.set(t.sol[0]); sol.intensity = t.sol[1]; U.uFa.value.set(t.fa); U.uFb.value.set(t.fb); U.uFd.value = t.fd; U.uRim.value.set(t.rim); U.uRimK.value = t.rk;
    const f = pos.fim; f.ex.value = t.ex; f.sat.value = t.sat; f.k.value = t.k; f.som.value.set(t.som); f.luz.value.set(t.luz); f.pb.value = t.pb }
  S = Sim.novo(L, marco); ant = { s: S.s, y: S.y, d: 0 }; cs = S.s; cy = S.y; heroi.reinicia(); dicas = {}; fimT = 0; tempo = 0; acum = 0; S.ev = [];
}
const carrega = (i, f) => { const c = $('carga'); c.hidden = false; c.style.opacity = 1; setTimeout(() => { f(); requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = 0; setTimeout(() => c.hidden = true, 400) })) }, 60) };
function joga(i) { Som.inicia(); Som.toca('menu'); const vai = () => { monta(i); tela('jogo'); Som.musica(L.id); $('nome').textContent = L.nome; $('nome').classList.remove('on'); void $('nome').offsetWidth; $('nome').classList.add('on') }; i === fase ? vai() : carrega(i, vai) }
function tela(e) {
  estado = e; $('menu').hidden = e !== 'menu'; $('hud').hidden = e === 'menu'; $('parado').hidden = e !== 'pausa'; $('final').hidden = e !== 'final'; solta();
  if (e === 'menu') { $('fases').replaceChildren(...['Mata Dourada', 'Usina Muda', 'Cidade Acesa'].map((n, i) => { const b = document.createElement('button'), r = prog.rec[i], s = document.createElement('small'), d = i > prog.livre; b.id = 'fase' + i; b.disabled = d; b.textContent = n; s.textContent = d ? 'Termine a anterior' : r ? `${r.sem}/3 sementes, ${r.luz}% da luz` : 'Jogar'; b.append(s); b.onclick = () => joga(i); return b })) }
}
$('pausa').onclick = () => { if (estado === 'jogo') tela('pausa') }; $('segue').onclick = () => { Som.inicia(); tela('jogo') }; $('refaz').onclick = () => { monta(fase); tela('jogo') };
const vaiMenu = () => { monta(fase); Som.musica(null); tela('menu') }; $('sai').onclick = $('fsai').onclick = vaiMenu;
$('somb').onclick = () => { Som.ligado = !Som.ligado; $('somb').textContent = 'Som: ' + (Som.ligado ? 'ligado' : 'desligado') };
$('prox').onclick = () => fase < 2 ? joga(fase + 1) : joga(fase);
function acaba() {
  const sem = S.sem.reduce((a, b) => a + b, 0), luz = Math.round(S.n / L.luzes.length * 100), a = prog.rec[fase] || { sem: 0, luz: 0, t: 1e9 };
  prog.rec[fase] = { sem: Math.max(a.sem, sem), luz: Math.max(a.luz, luz), t: Math.min(a.t, tempo) }; prog.livre = Math.max(prog.livre, Math.min(2, fase + 1)); grava();
  $('ft').textContent = fase < 2 ? 'Um caco do sol é seu!' : 'O sol voltou!'; const mm = Math.floor(tempo / 60), ss = Math.floor(tempo % 60);
  $('fl').replaceChildren(...[['Vaga-lumes', `${S.n} de ${L.luzes.length}`], ['Sementes escondidas', `${sem} de 3`], ['Tempo', `${mm}:${String(ss).padStart(2, '0')}`], ['Tombos', S.quedas]].map(([x, y]) => { const d = document.createElement('div'); d.className = 'lin'; const p = document.createElement('span'), q = document.createElement('span'); p.textContent = x; q.textContent = y; d.append(p, q); return d }));
  $('prox').textContent = fase < 2 ? 'Próxima fase' : 'Jogar de novo'; tela('final');
}

/* ---- entrada ---- */
const I = { x: 0, pulo: false, puloP: false, raboP: false }, tec = {}, K = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', Space: 'p', ArrowUp: 'p', KeyW: 'p', KeyZ: 'p', KeyX: 'r', KeyJ: 'r', ShiftLeft: 'r', ShiftRight: 'r', KeyK: 'p' };
let toqueX = 0, puloT = false; function solta() { for (const k in tec) tec[k] = false; toqueX = 0; puloT = false; I.puloP = I.raboP = false }
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (estado === 'jogo') tela('pausa'); else if (estado === 'pausa') tela('jogo'); return }
  const k = K[e.code]; if (!k || estado !== 'jogo') return; e.preventDefault(); if (!e.repeat) { if (k === 'p') I.puloP = true; if (k === 'r') I.raboP = true } tec[k] = true });
addEventListener('keyup', e => { const k = K[e.code]; if (k) tec[k] = false }); addEventListener('blur', () => { solta(); if (estado === 'jogo' && !window.__teste) tela('pausa') });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (estado === 'jogo') tela('pausa'); Som.pausa(true) } else Som.pausa(false) });
{ const d = $('dir'), b = d.firstElementChild, p = b.firstElementChild; let id = null; const mv = e => { const r = b.getBoundingClientRect(), x = Sim.clamp((e.clientX - r.left - r.width / 2) / 40, -1, 1); toqueX = Math.abs(x) < .22 ? 0 : Math.sign(x); p.style.transform = `translateX(${x * 40}px)` };
  d.onpointerdown = e => { id = e.pointerId; try { d.setPointerCapture(id) } catch (_) {} mv(e) }; d.onpointermove = e => { if (e.pointerId === id) mv(e) }; d.onpointerup = d.onpointercancel = e => { if (e.pointerId === id) { id = null; toqueX = 0; p.style.transform = '' } };
  const bt = (el, f, g) => { el.onpointerdown = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId) } catch (_) {} el.classList.add('on'); f() }; el.onpointerup = el.onpointercancel = () => { el.classList.remove('on'); g && g() } };
  bt($('bp'), () => { I.puloP = true; puloT = true }, () => puloT = false); bt($('br'), () => I.raboP = true) }
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerdown', () => { if (estado === 'jogo') Som.inicia() });

/* ---- placar ---- */
const DICA = dedo ? { andar: 'Arraste à esquerda para correr', pular: 'Toque em Pular. Segure para ir mais alto', rabo: 'Este espinhento só cai com o Rabo', planar: 'Segure Pular no ar para planar na folha', flor: 'A flor arremessa você. Encoste nela', parede: 'Pule contra a parede, de um lado para o outro', anubis: 'Guardas armados não levam pisão: use o rabo', farol: 'Fuja do holofote: pare embaixo dos telhados', laser: 'O laser pisca antes de ligar. Espere a hora' }
  : { andar: 'Setas ou A e D para correr', pular: 'Espaço pula. Segure para ir mais alto', rabo: 'Este espinhento só cai com o rabo: tecla X', planar: 'Segure Espaço no ar para planar na folha', flor: 'A flor arremessa você. Encoste nela', parede: 'Pule contra a parede, de um lado para o outro', anubis: 'Guardas armados não levam pisão: use o rabo', farol: 'Fuja do holofote: pare embaixo dos telhados', laser: 'O laser pisca antes de ligar. Espere a hora' };
$('vida').innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 3 7c1-4 6-5 9-1 3-4 8-3 9 1 1 4-1 8-9 14z" fill="#e8303a" stroke="#2a1208" stroke-width="2.4"/><path d="M6 8c.5-2 2-2.500 3-2" stroke="#ffc0b0" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'.repeat(4); $('ns').innerHTML = '<b></b><b></b><b></b>';
let hudAnt = ''; function hud() {
  const k = [S.hp, S.n, S.sem.join(''), S.boss && S.boss.st !== 'dorme' ? S.boss.hp : -1].join('|'); if (k !== hudAnt) { hudAnt = k; [...$('vida').children].forEach((e, i) => e.classList.toggle('v', i >= S.hp)); $('nl').textContent = S.n; [...$('ns').children].forEach((e, i) => e.classList.toggle('s', !!S.sem[i])); const b = S.boss, on = b && b.st !== 'dorme' && b.hp > 0; $('chefe').hidden = !on; if (on) $('chefe').querySelector('i').style.width = b.hp / 5 * 100 + '%' }
  for (const d of L.dicas) if (!dicas[d.id] && S.s > d.s - 1.5 && S.s < d.s + 12) { dicas[d.id] = 1; $('dica').textContent = DICA[d.id]; $('dica').classList.add('on'); dicaT = 4.5 }
}

/* ---- reações ---- */
const v = new T.Vector3(), cAm = C('#ffcf4a'), cPo = C('#8a7a5a'), cVe = C('#ff5a3c'), cBr = C('#fff4d0'), cFo = C('#7fbf3a');
function reage(ev) {
  for (const e of ev) { const n = e[0]; Som.toca(n); const em = (s, y) => M.P(s, y, S.d, v);
    if (n === 'luz') { em(e[1], e[2]); po.solta(v.x, v.y, v.z, 7, cAm, { vel: 3, sobe: 1.5, g: 3, tam: .45, vida: .45 }) }
    else if (n === 'semente') { em(e[1], e[2]); po.solta(v.x, v.y, v.z, 40, cAm, { vel: 7, sobe: 3, g: 6, tam: .8, vida: .9 }); tremor = .15 }
    else if (n === 'abate') { em(e[1], e[2] + .6); po.solta(v.x, v.y, v.z, 26, L.id === 'mata' ? cFo : cVe, { vel: 8, sobe: 2.5, g: 12, tam: .7 }); po.solta(v.x, v.y, v.z, 8, cBr, { vel: 4, tam: 1, vida: .25 }); tremor = .22; paraT = .05 }
    else if (n === 'pousa') { em(S.s, S.y); po.solta(v.x, v.y + .1, v.z, Math.min(14, e[1]), cPo, { vel: 3.4, sobe: .8, g: 2, tam: .5, vida: .45 }); if (e[1] > 17) tremor = .12 }
    else if (n === 'pulo' || n === 'parede') { em(S.s, S.y); po.solta(v.x, v.y + .1, v.z, 6, cPo, { vel: 2, sobe: .4, g: 1, tam: .45, vida: .35 }) }
    else if (n === 'mola' || n === 'flor') { em(S.s, S.y); po.solta(v.x, v.y, v.z, 26, n === 'flor' ? cVe : cAm, { vel: 6, sobe: 4, tam: .6 }); tremor = n === 'flor' ? .3 : .12 }
    else if (n === 'ai') { danoV = 1; tremor = .4; paraT = .08 } else if (n === 'morre') { em(S.s, S.y + .8); po.solta(v.x, v.y, v.z, 34, cAm, { vel: 7, sobe: 4, g: 9, tam: .7, vida: .8 }) }
    else if (n === 'volta') { ant = { s: S.s, y: S.y, d: 0 }; heroi.reinicia() } else if (n === 'marco') { const m = L.marcos[e[1]]; M.P(m.s + .7, m.y + 2, -1.6, v); po.solta(v.x, v.y, v.z, 30, cBr, { vel: 4, sobe: 2, g: 2, vida: 1 }) }
    else if (n === 'soco') { em(e[1], L.chefe.y + .3); po.solta(v.x, v.y, v.z, 34, cPo, { vel: 11, sobe: 3, g: 9, tam: 1, raio: 1 }); tremor = .7 } else if (n === 'dano') { em(e[1], L.chefe.y + 1.2); po.solta(v.x, v.y, v.z, 50, cAm, { vel: 11, sobe: 4, tam: 1 }); tremor = .6; paraT = .12 }
    else if (n === 'chefe') { Som.tenso(true); tremor = .8 } else if (n === 'derrota') { Som.tenso(false); tremor = 1.4; paraT = .3 } else if (n === 'fim') { em(S.s, S.y + 1); po.solta(v.x, v.y, v.z, 60, cAm, { vel: 9, sobe: 5, g: 4, tam: .9, vida: 1.4 }) }
  }
}

/* ---- quadro ---- */
const alvoC = new T.Vector3(), o = new T.Vector3(), vis = {};
function quadro(dt) {
  let ev = []; const correndo = estado === 'jogo' || estado === 'final';
  if (estado !== 'pausa') {
    if (paraT > 0) paraT -= dt; else acum += dt;
    while (acum >= Sim.DT) { acum -= Sim.DT; ant.s = S.s; ant.y = S.y; ant.d = S.d;
      if (estado === 'jogo') { I.x = (tec.d ? 1 : 0) - (tec.e ? 1 : 0) || toqueX; I.pulo = !!tec.p || puloT; Sim.passo(S, I); tempo += Sim.DT } else Sim.passo(S, { x: 0 });
      I.puloP = I.raboP = false; if (S.ev.length) { ev = ev.concat(S.ev); S.ev = [] } }
    if (estado === 'jogo') reage(ev); rt += dt;
  }
  const pdt = estado === 'pausa' ? 0 : dt, a = Sim.clamp(acum / Sim.DT, 0, 1), salto = Math.abs(S.s - ant.s) > 3, s = salto ? S.s : ant.s + (S.s - ant.s) * a, y = salto ? S.y : ant.y + (S.y - ant.y) * a, d = ant.d + (S.d - ant.d) * a, t = S.t + (acum - Sim.DT); U.uT.value = rt;
  if (S.venceu > 2.6 && estado === 'jogo') acaba();
  if (S.chao && Math.abs(S.vs) > 7 && Math.random() < pdt * 14) { M.P(s, y, d, v); po.solta(v.x, v.y + .1, v.z, 1, cPo, { vel: 1, sobe: 1, g: 1, tam: .5, vida: .4 }) } if (S.modo === 'trilho' && pdt) { M.P(s, y, 0, v); po.solta(v.x, v.y, v.z, 2, cAm, { vel: 3, sobe: 2, g: 12, tam: .3, vida: .35 }) } if (S.modo === 'voo' && pdt) { M.P(s, y + .6, d, v); po.solta(v.x, v.y, v.z, 2, cVe, { vel: .6, sobe: 0, g: 0, tam: .7, vida: .5 }) }
  // câmera
  const menu = estado === 'menu'; let zoom = 14.5, ergue = 0; for (const z of L.zonas) if (s > z.s0 && s < z.s1) { zoom = z.dist + 1; ergue = z.dy } if (S.modo === 'voo') zoom += Math.max(0, S.d) * .5;
  const semiL = Math.tan(cam.fov * Math.PI / 360) * cam.aspect; zoom = Math.max(zoom, 5.6 / semiL); if (menu) { zoom = cam.aspect < .8 ? 11 : 7.6 }
  const e = k => 1 - Math.exp(-k * dt); olha += ((menu ? 0 : S.dir * 2.1 + S.vs * .12) - olha) * e(2.2); const deslo = menu ? (cam.aspect < .8 ? 0 : -1.7) : olha * Math.min(1, cam.aspect); if (Math.abs(s - cs) > 25) { cs = s; cy = y }
  cs += (s + deslo - cs) * e(menu ? 4 : 8); const alvoY = y + ergue; cy += (alvoY - cy) * e(S.chao || S.modo !== 'n' ? 5 : alvoY < cy - 1.5 ? 9 : 2.2); cz += (zoom - cz) * e(2.4);
  tremor *= Math.exp(-dt * 7); const tr = tremor * .45, mx = Math.sin(rt * 71) * tr, my = Math.cos(rt * 83) * tr;
  M.P(cs, cy + (menu ? 1.5 : 3.3) + my, cz, cam.position); if (menu) cam.position.y += Math.sin(rt * .5) * .15; M.P(cs + mx, cy + (menu ? 1.15 : 1.75), 0, alvoC); cam.lookAt(alvoC); cam.rotateY((menu ? 0 : -S.vs * .0022)); U.uF0.value = cz + 3.5; U.uBase.value = cy; cam.updateMatrixWorld();
  // luz acompanha o herói
  M.P(cs, cy, 0, sol.target.position); const q = M.tema.sol[2], th = M.th(cs); sol.position.set(sol.target.position.x + q[0] * Math.cos(th) + q[2] * Math.sin(th), cy + q[1], sol.target.position.z - q[0] * Math.sin(th) + q[2] * Math.cos(th));
  M.P(s, y, d, o); heroi.grupo.visible = S.modo !== 'x'; const f = Math.min(1, S.venceu * 2); heroi.anima(S, o, M.th(s), rt, pdt || 1e-4, { frente: menu ? 1.7 : 1 + f * 1.6 });
  M.anima(t, S, ev, pdt || 1e-4, cam, cy); po.anda(pdt); danoV *= Math.exp(-dt * 4); pos.fim.dano.value = danoV + S.visto * 1.2;
  if (correndo) hud(); if (dicaT > 0 && (dicaT -= pdt) <= 0) $('dica').classList.remove('on');
  pos.desenha(cena, cam);
}
let ult = 0, mede = 0, nq = 0;
function laco(ts) {
  requestAnimationFrame(laco); if (window.__teste) return; const dt = Math.min(.05, (ts - ult) / 1000 || .016); ult = ts; quadro(dt);
  // se o aparelho não acompanha, baixa a qualidade sozinho
  if (estado === 'jogo' && !document.hidden) { mede += dt; if (++nq === 90) { if (mede / 90 > .0225 && CONF.q > 0) { CONF.q--; tamanho() } mede = nq = 0 } }
}
setTimeout(() => { monta(0); tela('menu'); quadro(.016); requestAnimationFrame(laco); $('carga').style.opacity = 0; setTimeout(() => $('carga').hidden = true, 400) }, 60);
window.Jogo = { quadro, monta, tela, joga, get S() { return S }, get L() { return L }, get estado() { return estado }, CONF, tamanho, R, I, tec };
})();
