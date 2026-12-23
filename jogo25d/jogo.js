// Laço do jogo: entrada, câmera, efeitos, placar e telas.
(function () {
'use strict';
const T = THREE, $ = i => document.getElementById(i), { C, U, Px } = Arte, dedo = matchMedia('(pointer:coarse)').matches;
if (dedo) document.body.classList.add('dedo');
let R; try { R = new T.WebGLRenderer({ canvas: $('tela'), antialias: false, powerPreference: 'high-performance' }) } catch (e) { $('carga').textContent = 'Este navegador não abriu o WebGL, que o jogo precisa para desenhar.'; return }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .5, 700), pos = Arte.pos(R), heroi = Heroi(), po = Arte.particulas(260); cena.add(heroi.grupo, po);
const hemi = new T.HemisphereLight('#fff', '#333', 1), sol = new T.DirectionalLight('#fff', 2); sol.castShadow = true; sol.shadow.mapSize.set(dedo ? 1024 : 2048, dedo ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 60 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .05; cena.add(hemi, sol, sol.target);
const CONF = { q: dedo ? 2 : 3 }; let W = 0, Hh = 0;
function tamanho() { W = innerWidth; Hh = innerHeight; const pr = Math.min(devicePixelRatio || 1, [1, 1.25, 1.5, 2][CONF.q]); R.setPixelRatio(pr); R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.fov = cam.aspect < .8 ? 48 : 36; cam.updateProjectionMatrix(); pos.tam(W * pr, Hh * pr, [0, 0, 2, 4][CONF.q]); pos.brilho = CONF.q > 0; Px.value = Hh * pr / (2 * Math.tan(cam.fov * Math.PI / 360)) }
addEventListener('resize', tamanho); tamanho();

/* ---- progresso ---- */
const FASES = [['mata', 'Mata Dourada'], ['areias', 'Areias de Rá'], ['usina', 'Usina Muda'], ['fiorde', 'Fiorde Gelado'], ['cidade', 'Cidade Acesa']], ULT = FASES.length - 1;
const ROUPAS = [{ id: '', nome: 'Lenço vermelho', custo: 0, faz: 'O Caju de sempre' }, { id: 'farao', nome: 'Faraó', custo: 3, faz: 'Atrai vaga-lumes de longe' }, { id: 'viking', nome: 'Viking', custo: 7, faz: 'Começa com 5 corações' }, { id: 'sol', nome: 'Filho do Sol', custo: 12, faz: 'Atrai luz e tem 5 corações' }];
let prog = { livre: 0, rec: {}, roupa: '', meio: null };
try { const n = localStorage.getItem('caju-2'), v = JSON.parse(localStorage.getItem('caju-1') || 'null'); if (n) prog = Object.assign(prog, JSON.parse(n));
  else if (v) { prog.livre = [0, 2, 4][v.livre] || 0; [[0, 'mata'], [1, 'usina'], [2, 'cidade']].forEach(([i, id]) => { const r = v.rec && v.rec[i]; if (r) prog.rec[id] = { sem: (1 << r.sem) - 1, luz: r.luz, t: r.t, sol: 1 | (r.luz >= 80 ? 2 : 0) } }) } } catch (e) {} // a versão 1 tinha três fases
const grava = () => { try { localStorage.setItem('caju-2', JSON.stringify(prog)) } catch (e) {} };
const bits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1), rec = id => prog.rec[id] || (prog.rec[id] = { sem: 0, luz: 0, t: 1e9, sol: 0 }), sementes = () => Object.values(prog.rec).reduce((a, r) => a + bits(r.sem), 0);
const veste = id => { prog.roupa = id; heroi.roupa(id) };

/* ---- partida ---- */
let L, M, S, tinta = null, corF = 0, corT = 0, clar = 9, clS = 0, clY = 0, esc = .5, festa = 0, fase = -1, estado = 'menu', t0 = 0, acum = 0, rt = 0, ant = { s: 0, y: 0, d: 0 }, tremor = 0, paraT = 0, cs = 0, cy = 0, cz = 14, olha = 0, danoV = 0, dicaT = 0, dicas = {}, fimT = 0, tempo = 0;
function monta(i, marco = 0) {
  if (i !== fase) { if (M) { cena.remove(M.grupo); M.solta() } L = Fases[i](); M = Mundo(L, dedo); cena.add(M.grupo); fase = i; U.uPin.value = L.escuro ? 1 : 0; U.uEsc.value = 1; $('hud').classList.toggle('escuro', !!L.escuro);
    const t = M.tema; hemi.color.set(t.amb[0]); hemi.groundColor.set(t.amb[1]); hemi.intensity = t.amb[2]; sol.color.set(t.sol[0]); sol.intensity = t.sol[1]; U.uFa.value.set(t.fa); U.uFb.value.set(t.fb); U.uBump.value = t.pb || L.id === 'cidade' ? .35 : 1; U.uFd.value = t.fd; U.uRim.value.set(t.rim); U.uRimK.value = t.rk; U.uTopo.value.set(t.topo[0]); U.uTopoK.value = t.topo[1];
    const f = pos.fim; f.ex.value = t.ex; f.sat.value = t.sat; f.k.value = t.k; f.som.value.set(t.som); f.luz.value.set(t.luz); f.pb.value = t.pb }
  if (tinta) tinta.solta(); tinta = L.escuro ? Tinta(L, M) : null; corF = corT = festa = 0; clar = 9; esc = .5; if (tinta && marco) for (let q = 0; q < L.marcos[marco].s; q += 1.5) tinta.passa(q, M.altMed(q) + 1.4, 4.4); // o que ficou para trás já tem cor
  S = Sim.novo(L, marco); if (prog.roupa === 'viking' || prog.roupa === 'sol') S.hp = S.hpM = 5; if (prog.roupa === 'farao' || prog.roupa === 'sol') S.ima = 1; $('vida').innerHTML = CORACAO.repeat(S.hpM); hudAnt = ''; ant = { s: S.s, y: S.y, d: 0 }; cs = S.s; cy = S.y; heroi.reinicia(); dicas = {}; fimT = 0; tempo = 0; acum = 0; S.ev = [];
}
const carrega = (i, f) => { const c = $('carga'); c.hidden = false; c.style.opacity = 1; setTimeout(() => { f(); requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = 0; setTimeout(() => c.hidden = true, 400) })) }, 60) };
function joga(i, m = 0) { Som.inicia(); Som.toca('menu'); const vai = () => { monta(i, m); tela('jogo'); $('nome').className = ''; Som.musica(L.id); $('nome').firstChild.textContent = L.nome; $('nome').lastChild.textContent = L.historia; $('nome').classList.remove('on'); void $('nome').offsetWidth; $('nome').classList.add('on') }; i === fase ? vai() : carrega(i, vai) }
function tela(e) {
  estado = e; $('menu').hidden = e !== 'menu'; $('hud').hidden = e === 'menu'; $('parado').hidden = e !== 'pausa'; $('final').hidden = e !== 'final'; solta();
  $('roupas').hidden = e !== 'roupas'; if (e === 'roupas') { $('menu').hidden = true; $('hud').hidden = true; guarda() }
  if (e === 'menu') {
    $('fases').replaceChildren(...FASES.map(([id, n], i) => { const b = document.createElement('button'), r = prog.rec[id], s = document.createElement('small'), d = i > prog.livre && id !== 'usina'; b.id = 'fase' + i; b.className = id; b.disabled = d; b.append(n); s.textContent = d ? 'Termine a anterior' : r && r.t < 1e9 ? `${bits(r.sem)}/3 sementes, ${id === 'usina' && r.cor ? r.cor + '% da cor' : r.luz + '% da luz'}` : 'Jogar'; if (id === 'usina' && !(r && r.cor)) s.textContent = 'Novo: devolva a cor'; if (r && r.sol) { const q = document.createElement('span'); q.className = 'sois'; q.innerHTML = [1, 2, 4].map(k => `<i class="${r.sol & k ? 's' : ''}"></i>`).join(''); q.setAttribute('aria-label', bits(r.sol) + ' de 3 sóis'); b.append(q) } b.append(s); b.onclick = () => joga(i); return b }));
    const m = prog.meio, k = m ? FASES.findIndex(f => f[0] === m.id) : -1; $('conta').hidden = k < 0; if (k >= 0) { $('conta').textContent = 'Continuar: ' + FASES[k][1]; $('conta').onclick = () => joga(k, m.m) } $('vest').textContent = `Roupas: ${sementes()} sementes`;
    const at = $('fase' + (k >= 0 ? k : prog.livre)); $('fases').scrollLeft = at.offsetLeft - $('fases').clientWidth / 2 + at.clientWidth / 2;
  }
}
$('pausa').onclick = () => { if (estado === 'jogo') tela('pausa') }; $('segue').onclick = () => { Som.inicia(); tela('jogo') }; $('refaz').onclick = () => { monta(fase); tela('jogo') };
const vaiMenu = () => { monta(fase); Som.musica(null); tela('menu') }; $('sai').onclick = $('fsai').onclick = vaiMenu;
$('somb').onclick = () => { Som.ligado = !Som.ligado; $('somb').textContent = 'Som: ' + (Som.ligado ? 'ligado' : 'desligado') };
$('prox').onclick = () => fase < ULT ? joga(fase + 1) : joga(fase);
function guarda() { const n = sementes(); $('rt').textContent = `Você achou ${n} de ${FASES.length * 3} sementes douradas.`; $('rl').replaceChildren(...ROUPAS.map(r => { const b = document.createElement('button'), s = document.createElement('small'), ok = n >= r.custo; b.disabled = !ok; b.className = prog.roupa === r.id ? 'p' : ''; b.append(r.nome); s.textContent = ok ? r.faz : `Precisa de ${r.custo} sementes`; b.append(s); b.onclick = () => { veste(r.id); grava(); Som.inicia(); Som.toca('semente'); guarda() }; return b })) }
$('vest').onclick = () => { if (fase !== 0) carrega(0, () => { monta(0); tela('roupas') }); else tela('roupas') }; $('rvolta').onclick = () => { monta(fase); tela('menu') };
if (document.fullscreenEnabled) { $('cheia').hidden = false; $('cheia').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}) } }
function acaba() {
  const sem = S.sem.reduce((a, b) => a + b, 0), luz = Math.round(S.n / L.luzes.length * 100), a = rec(L.id), cor = Math.round(corF * 100), sois = 1 | ((tinta ? cor : luz) >= 80 ? 2 : 0) | (S.tombos ? 0 : 4); if (tinta) a.cor = Math.max(a.cor || 0, cor);
  const nova = ROUPAS.find(r => r.custo && sementes() >= r.custo && !(prog.viu || []).includes(r.id)); Object.assign(a, { luz: Math.max(a.luz, luz), t: Math.min(a.t, tempo), sol: a.sol | sois }); prog.livre = Math.max(prog.livre, Math.min(ULT, fase + 1)); prog.meio = null; if (nova) prog.viu = (prog.viu || []).concat(nova.id); grava();
  $('fs').replaceChildren(...[[1, 'Chegou'], [2, tinta ? '80% da cor' : '80% da luz'], [4, 'Sem tombos']].map(([k, n]) => { const d = document.createElement('div'), i = document.createElement('i'); d.className = sois & k ? 's' : ''; d.append(i, n); return d })); $('fn').hidden = !nova; if (nova) $('fn').textContent = `Roupa nova: ${nova.nome}`;
  $('ft').textContent = fase < ULT ? 'Um caco do sol é seu!' : 'O sol voltou!'; const mm = Math.floor(tempo / 60), ss = Math.floor(tempo % 60);
  $('fl').replaceChildren(...[...(tinta ? [['Cor devolvida', cor + '%'], ['Clarões', S.usos]] : []), ['Vaga-lumes', `${S.n} de ${L.luzes.length}`], ['Sementes escondidas', `${sem} de 3`], ['Tempo', `${mm}:${String(ss).padStart(2, '0')}`], ...(tinta ? [] : [['Melhor sequência', S.cbm + (S.cbm === 1 ? ' inimigo' : ' inimigos')]]), ['Tombos', S.tombos]].map(([x, y]) => { const d = document.createElement('div'); d.className = 'lin'; const p = document.createElement('span'), q = document.createElement('span'); p.textContent = x; q.textContent = y; d.append(p, q); return d }));
  $('prox').textContent = fase < ULT ? 'Próxima fase' : 'Jogar de novo'; tela('final');
}

/* ---- entrada ---- */
const I = { x: 0, pulo: false, puloP: false, raboP: false, luzP: false }, tec = {}, K = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', Space: 'p', ArrowUp: 'p', KeyW: 'p', KeyZ: 'p', KeyX: 'r', KeyJ: 'r', ShiftLeft: 'r', ShiftRight: 'r', KeyK: 'p', KeyC: 'c', KeyL: 'c' };
let toqueX = 0, puloT = false; function solta() { for (const k in tec) tec[k] = false; toqueX = 0; puloT = false; I.puloP = I.raboP = I.luzP = false }
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (estado === 'jogo') tela('pausa'); else if (estado === 'pausa') tela('jogo'); return }
  const k = K[e.code]; if (!k || estado !== 'jogo') return; e.preventDefault(); if (!e.repeat) { if (k === 'p') I.puloP = true; if (k === 'r') I.raboP = true; if (k === 'c') I.luzP = true } tec[k] = true });
addEventListener('keyup', e => { const k = K[e.code]; if (k) tec[k] = false }); addEventListener('blur', () => { solta(); if (estado === 'jogo' && !window.__teste) tela('pausa') });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (estado === 'jogo') tela('pausa'); Som.pausa(true) } else Som.pausa(false) });
{ const d = $('dir'), b = d.firstElementChild, p = b.firstElementChild; let id = null; const mv = e => { const r = b.getBoundingClientRect(), x = Sim.clamp((e.clientX - r.left - r.width / 2) / 40, -1, 1); toqueX = Math.abs(x) < .22 ? 0 : Math.sign(x); p.style.transform = `translateX(${x * 40}px)` };
  d.onpointerdown = e => { id = e.pointerId; try { d.setPointerCapture(id) } catch (_) {} mv(e) }; d.onpointermove = e => { if (e.pointerId === id) mv(e) }; d.onpointerup = d.onpointercancel = e => { if (e.pointerId === id) { id = null; toqueX = 0; p.style.transform = '' } };
  const bt = (el, f, g) => { el.onpointerdown = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId) } catch (_) {} el.classList.add('on'); f() }; el.onpointerup = el.onpointercancel = () => { el.classList.remove('on'); g && g() } };
  bt($('bp'), () => { I.puloP = true; puloT = true }, () => puloT = false); bt($('br'), () => I.raboP = true); bt($('bl'), () => I.luzP = true) }
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerdown', () => { if (estado === 'jogo') Som.inicia() });

/* ---- placar ---- */
const NOVAS = { areia: 'Areia movediça puxa para baixo: pule sem parar', cobra: 'A naja incha o capuz antes de cuspir', caca: 'Corra! Não deixe isso encostar em você', gelo: 'No gelo o Caju demora a frear', viking: 'O machado do viking vai e volta. Pule ou rebata com o rabo',
  chama: 'A luz do Caju vai se apagando. Vaga-lumes reacendem', clarao: dedo ? 'Toque em Luz: o clarão acende a ponte' : 'Aperte C: o clarão acende a ponte', porta: 'Portas com lâmpada abrem com o clarão', gela: 'O clarão congela inimigos. Congelado, até o viking leva pisão', breu: 'Corra! O clarão empurra o Breu para trás', farol: 'Fuja do holofote: pare embaixo dos telhados ou cegue com o clarão', escuro: 'Sem luz o Breu ataca! Ache um vaga-lume' };
const DICA = dedo ? { vento: 'Segure Pular dentro do vento para subir na folha', andar: 'Arraste à esquerda para correr', pular: 'Toque em Pular. Segure para ir mais alto', rabo: 'Este espinhento só cai com o Rabo', planar: 'Segure Pular no ar para planar na folha', flor: 'A flor arremessa você. Encoste nela', parede: 'Pule contra a parede, de um lado para o outro', anubis: 'Guardas armados não levam pisão: use o rabo',  laser: 'O laser pisca antes de ligar. Espere a hora' }
  : { vento: 'Segure Espaço dentro do vento para subir na folha', andar: 'Setas ou A e D para correr', pular: 'Espaço pula. Segure para ir mais alto', rabo: 'Este espinhento só cai com o rabo: tecla X', planar: 'Segure Espaço no ar para planar na folha', flor: 'A flor arremessa você. Encoste nela', parede: 'Pule contra a parede, de um lado para o outro', anubis: 'Guardas armados não levam pisão: use o rabo', laser: 'O laser pisca antes de ligar. Espere a hora' };
Object.assign(DICA, NOVAS);
var CORACAO = '<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 3 7c1-4 6-5 9-1 3-4 8-3 9 1 1 4-1 8-9 14z" fill="#e8303a" stroke="#2a1208" stroke-width="2.4"/><path d="M6 8c.5-2 2-2.500 3-2" stroke="#ffc0b0" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'; $('ns').innerHTML = '<b></b><b></b><b></b>';
var hudAnt = ''; function hud() {
  const k = [S.hp, S.n, S.sem.join(''), S.boss && S.boss.st !== 'dorme' ? S.boss.hp : -1].join('|'); if (k !== hudAnt) { hudAnt = k; [...$('vida').children].forEach((e, i) => e.classList.toggle('v', i >= S.hp)); $('nl').textContent = S.n; [...$('ns').children].forEach((e, i) => e.classList.toggle('s', !!S.sem[i] || !!(rec(L.id).sem >> i & 1))); const b = S.boss, on = b && b.st !== 'dorme' && b.hp > 0; $('chefe').hidden = !on; if (on) $('chefe').firstChild.textContent = L.chefe.nome; if (on) $('chefe').querySelector('i').style.width = b.hp / L.chefe.hp * 100 + '%' }
  if (tinta) { const c = $('chama'), k = S.chama / Sim.LUZ.max; c.firstChild.style.transform = `scaleX(${k.toFixed(3)})`; c.classList.toggle('baixa', S.chama < Sim.LUZ.custo); $('bl').classList.toggle('off', S.chama < Sim.LUZ.custo) }
  for (const d of L.dicas) if (!dicas[d.id] && S.s > d.s - 1.5 && S.s < d.s + 12) avisa(d.id);
}

function avisa(id) { dicas[id] = 1; $('dica').textContent = DICA[id]; $('dica').classList.add('on'); dicaT = 4.5 }
const onda = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, ...Arte.ADD, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){float d=length(v),r=1.-pow(1.-k,3.);float a=smoothstep(r-.28,r,d)*smoothstep(r+.02,r,d)+smoothstep(r,0.,d)*.22;gl_FragColor=vec4(vec3(1.,.6,.16)*a*(1.-k)*1.6,smoothstep(r+.02,r-.05,d)*smoothstep(1.,.6,k));}' })); onda.visible = false; onda.renderOrder = 6; cena.add(onda);

/* ---- reações ---- */
const v = new T.Vector3(), cAm = C('#ffcf4a'), cPo = C('#8a7a5a'), cVe = C('#ff5a3c'), cBr = C('#fff4d0'), cFo = C('#7fbf3a'), cNe = C('#d8f0ff'), cAg = C('#8fe0e6');
function reage(ev) {
  for (const e of ev) { const n = e[0]; Som.toca(n); const em = (s, y) => M.P(s, y, S.d, v);
    if (n === 'luz') { em(e[1], e[2]); po.solta(v.x, v.y, v.z, 7, cAm, { vel: 3, sobe: 1.5, g: 3, tam: .45, vida: .45 }) }
    else if (n === 'semente') { em(e[1], e[2]); po.solta(v.x, v.y, v.z, 40, cAm, { vel: 7, sobe: 3, g: 6, tam: .8, vida: .9 }); tremor = .15; const i = L.sementes.findIndex(q => q.s === e[1] && q.y === e[2]); rec(L.id).sem |= 1 << i; grava() }
    else if (n === 'abate') { em(e[1], e[2] + .6); po.solta(v.x, v.y, v.z, 26, L.id === 'mata' ? cFo : cVe, { vel: 8, sobe: 2.5, g: 12, tam: .7 }); po.solta(v.x, v.y, v.z, 8, cBr, { vel: 4, tam: 1, vida: .25 }); tremor = .22; paraT = .05; if (e[4] > 1) { const c = $('combo'); c.textContent = e[4] + ' seguidos!'; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on') } }
    else if (n === 'caca') tremor = 1; else if (n === 'cacafim') { M.P(e[1], S.y + 1.5, 0, v); po.solta(v.x, v.y, v.z, 90, L.id === 'fiorde' ? cNe : cPo, { vel: 12, sobe: 5, g: 9, tam: 1.6, raio: 2, vida: 1.1 }); tremor = 1 }
    else if (n === 'clarao') { clar = 0; clS = e[1]; clY = e[2]; em(e[1], e[2]); po.solta(v.x, v.y, v.z, 60, cAm, { vel: 17, sobe: 2, g: 3, tam: .8, vida: .7, raio: .4 }); tremor = .3; paraT = .04 }
    else if (n === 'semluz') { const c = $('chama'); c.classList.remove('nega'); void c.offsetWidth; c.classList.add('nega') }
    else if (n === 'gela') { em(e[1], e[2] + .8); po.solta(v.x, v.y, v.z, 16, cBr, { vel: 3, sobe: 1.5, g: 2, tam: .6, vida: .8, raio: .6 }) }
    else if (n === 'porta') { em(e[1], e[2]); po.solta(v.x, v.y + .3, v.z, 30, cPo, { vel: 4, sobe: 3, g: 7, tam: .9, raio: .8, vida: .8 }); tremor = .35 }
    else if (n === 'breu') { if (!dicas.escuro) avisa('escuro') } else if (n === 'recua') { M.P(e[1] + 2, S.y + 2.4, 0, v); po.solta(v.x, v.y, v.z, 40, cAm, { vel: 9, sobe: 2, g: 2, tam: .9, raio: 1.6, vida: .7 }) }
    else if (n === 'pousa') { em(S.s, S.y); po.solta(v.x, v.y + .1, v.z, Math.min(14, e[1]), cPo, { vel: 3.4, sobe: .8, g: 2, tam: .5, vida: .45 }); if (e[1] > 17) tremor = .12 }
    else if (n === 'pulo' || n === 'parede') { em(S.s, S.y); po.solta(v.x, v.y + .1, v.z, 6, cPo, { vel: 2, sobe: .4, g: 1, tam: .45, vida: .35 }) }
    else if (n === 'mola' || n === 'flor') { em(S.s, S.y); po.solta(v.x, v.y, v.z, 26, n === 'flor' ? cVe : cAm, { vel: 6, sobe: 4, tam: .6 }); tremor = n === 'flor' ? .3 : .12 }
    else if (n === 'ai') { danoV = 1; tremor = .4; paraT = .08 } else if (n === 'morre') { em(S.s, S.y + .8); if (S.y > M.agua(S.s)) po.solta(v.x, v.y, v.z, 34, cAm, { vel: 7, sobe: 4, g: 9, tam: .7, vida: .8 }) }
    else if (n === 'volta') { ant = { s: S.s, y: S.y, d: 0 }; heroi.reinicia() } else if (n === 'marco') { const m = L.marcos[e[1]]; prog.meio = { id: L.id, m: e[1] }; grava(); M.P(m.s + .7, m.y + 2, -1.6, v); po.solta(v.x, v.y, v.z, 30, cBr, { vel: 4, sobe: 2, g: 2, vida: 1 }) }
    else if (n === 'soco') { em(e[1], L.chefe.y + .3); po.solta(v.x, v.y, v.z, 34, cPo, { vel: 11, sobe: 3, g: 9, tam: 1, raio: 1 }); tremor = .7 } else if (n === 'dano') { em(e[1], L.chefe.y + 1.2); po.solta(v.x, v.y, v.z, 50, cAm, { vel: 11, sobe: 4, tam: 1 }); tremor = .6; paraT = .12 }
    else if (n === 'chefe') { Som.tenso(true); $('nome').className = 'baixo'; $('nome').firstChild.textContent = L.chefe.nome; $('nome').lastChild.textContent = 'Fuja dos golpes e bata na mão quando ela ficar no chão'; $('nome').classList.remove('on'); void $('nome').offsetWidth; $('nome').classList.add('on'); tremor = .8 } else if (n === 'derrota') { Som.tenso(false); tremor = 1.4; paraT = .3 } else if (n === 'fim') { em(S.s, S.y + 1); po.solta(v.x, v.y, v.z, 60, cAm, { vel: 9, sobe: 5, g: 4, tam: .9, vida: 1.4 }) }
  }
}

/* ---- quadro ---- */
let ronco = 0, bate = 0, molhou = false; const gol = {}, dirS = new T.Vector3(), olhoC = new T.Vector3(), alvoC = new T.Vector3(), o = new T.Vector3(), vis = {};
function quadro(dt) {
  let ev = []; const correndo = estado === 'jogo' || estado === 'final';
  if (estado !== 'pausa') {
    if (paraT > 0) paraT -= dt; else acum += dt;
    while (acum >= Sim.DT) { acum -= Sim.DT; ant.s = S.s; ant.y = S.y; ant.d = S.d;
      if (estado === 'jogo') { I.x = (tec.d ? 1 : 0) - (tec.e ? 1 : 0) || toqueX; I.pulo = !!tec.p || puloT; Sim.passo(S, I); tempo += Sim.DT } else Sim.passo(S, { x: 0 });
      I.puloP = I.raboP = I.luzP = false; if (S.ev.length) { ev = ev.concat(S.ev); S.ev = [] } }
    if (estado === 'jogo') reage(ev); rt += dt;
  }
  const pdt = estado === 'pausa' ? 0 : dt, a = Sim.clamp(acum / Sim.DT, 0, 1), salto = Math.abs(S.s - ant.s) > 3, s = salto ? S.s : ant.s + (S.s - ant.s) * a, y = salto ? S.y : ant.y + (S.y - ant.y) * a, d = ant.d + (S.d - ant.d) * a, t = S.t + (acum - Sim.DT); U.uT.value = rt;
  if (S.venceu > 2.6 && estado === 'jogo') acaba();
  if (S.chao && Math.abs(S.vs) > 7 && Math.random() < pdt * 14) { M.P(s, y, d, v); po.solta(v.x, v.y + .1, v.z, 1, cPo, { vel: 1, sobe: 1, g: 1, tam: .5, vida: .4 }) } if (S.modo === 'trilho' && pdt) { M.P(s, y, 0, v); po.solta(v.x, v.y, v.z, 2, cAm, { vel: 3, sobe: 2, g: 12, tam: .3, vida: .35 }) } if (S.modo === 'voo' && pdt) { M.P(s, y + .6, d, v); po.solta(v.x, v.y, v.z, 2, cVe, { vel: .6, sobe: 0, g: 0, tam: .7, vida: .5 }) }
  if (pdt && S.cac >= 0) { M.P(S.cs, y, 0, v); po.solta(v.x, v.y + .3, v.z, 2, L.id === 'fiorde' ? cNe : cPo, { vel: 5, sobe: 4, g: 8, tam: 1.3, raio: 1.6, vida: .8 }); tremor = Math.max(tremor, .22 * Math.max(0, 1 - (s - S.cs) / 14)); if ((ronco -= dt) < 0) { ronco = .22; Som.toca('ronco') } }
  if (pdt && S.plana && S.vy > 1) { M.P(s, y, 0, v); po.solta(v.x, v.y, v.z, 1, cNe, { vel: 1, sobe: 5, g: 0, tam: .4, vida: .5, raio: .7 }) }
  if (pdt && S.y < M.agua(s) && !molhou) { M.P(s, M.agua(s) + .2, 0, v); po.solta(v.x, v.y, v.z, 46, cAg, { vel: 5, sobe: 9, g: 20, tam: .7, vida: .9, raio: .5 }); Som.toca('agua') } molhou = S.y < M.agua(s);
  if (S.chao && S.piso === 'gelo' && Math.abs(S.vs) > 3 && Math.random() < pdt * 24) { M.P(s, y, d, v); po.solta(v.x, v.y + .05, v.z, 1, cNe, { vel: 1.4, sobe: 1, g: 3, tam: .3, vida: .4 }) }
  if (estado === 'jogo') L.inimigos.forEach((q, i) => { if (!Sim.ARMA[q.tipo] || S.morto[i] || Math.abs(q.s - s) > 11) return; const u = Sim.golpeEm(q, Sim.tempoDe(S, i, t)).u; if (u < gol[i]) Som.toca('golpe'); gol[i] = u });
  // câmera
  const rou = estado === 'roupas', menu = estado === 'menu' || rou, pe = cam.aspect < .8; let zoom = 14.5, ergue = 0; for (const z of L.zonas) if (s > z.s0 && s < z.s1) { zoom = z.dist + 1; ergue = z.dy } if (S.modo === 'voo') zoom += Math.max(0, S.d) * .5;
  const semiL = Math.tan(cam.fov * Math.PI / 360) * cam.aspect; zoom = Math.max(zoom, 5.6 / semiL); if (menu) { zoom = rou ? (pe ? 9 : 5.6) : pe ? 11 : 7.6 }
  const e = k => 1 - Math.exp(-k * dt); olha += ((menu ? 0 : S.cac >= 0 ? -1.2 : S.dir * 2.1 + S.vs * .12) - olha) * e(2.2); const deslo = menu ? (pe ? 0 : rou ? 1.25 : -1.7) : olha * Math.min(1, cam.aspect); if (Math.abs(s - cs) > 25) { cs = s; cy = y }
  cs += (s + deslo - cs) * e(menu ? 4 : 8); const alvoY = Math.max(y + ergue, menu ? -1e9 : M.agua(s) + 1.6); cy += (alvoY - cy) * e(S.chao || S.modo !== 'n' ? 5 : alvoY < cy - 1.5 ? 9 : 2.2); cz += (zoom - cz) * e(2.4);
  tremor *= Math.exp(-dt * 7); const tr = tremor * .45, mx = Math.sin(rt * 71) * tr, my = Math.cos(rt * 83) * tr;
  const bx = rou && pe ? 1.9 : rou ? .3 : 0; M.P(cs, cy + (menu ? 1.5 - bx : 3.3) + my, cz, cam.position); if (menu) cam.position.y += Math.sin(rt * .5) * .15; M.P(cs + mx, cy + (menu ? 1.15 - bx : 1.75), 0, alvoC); cam.lookAt(alvoC); cam.rotateY((menu ? 0 : -S.vs * .0022)); U.uF0.value = cz + 3.5; U.uBase.value = cy; cam.updateMatrixWorld();
  if (tinta) { // a luz do Caju pinta por onde passa
    const ch = S.chama / Sim.LUZ.max, vivo = S.modo !== 'x'; clar += pdt; if (estado === 'final' || S.venceu) festa += dt;
    if (pdt) { if (vivo && ch > 0) tinta.passa(s, y + .9, 2 + 3.4 * ch); if (clar < .6) tinta.passa(clS, clY, 11 * (1 - Math.pow(1 - clar / .6, 3))); if (festa) tinta.passa(L.fim, L.fimY + 2, Math.min(70, festa * 26)); else if ((corT -= dt) < 0) { corT = .5; corF = tinta.fracao(); Som.cor(corF) } }
    tinta.manda(dt); M.acende(tinta.perto(s, dt), esc); const pulso = Math.max(0, 1 - clar / .7);
    esc += ((menu ? .7 : .16 + .36 * Sim.clamp(ch / .4, 0, 1)) - esc) * e(2); U.uEsc.value = esc; M.P(s, y + .9, d + .8, U.uHe.value); U.uLan.value.set((3.6 + 7 * ch) * (1 + .03 * Math.sin(rt * 9) + .02 * Math.sin(rt * 23)) + pulso * 9, .5 + 1.1 * ch + pulso * 2.4);
    olhoC.copy(U.uHe.value).project(cam); pos.fim.hc.value.set(olhoC.x * .5 + .5, olhoC.y * .5 + .5); pos.fim.asp.value = cam.aspect; const br = Sim.clamp(S.breu / Sim.LUZ.breu, 0, 1), bv = pos.fim.br; bv.value += ((br > 0 ? .35 + .65 * br : 0) - bv.value) * e(4); if (bv.value < .01) bv.value = 0;
    if (S.breu > 0 && pdt && estado === 'jogo' && (bate -= dt) < 0) { bate = .75 - .45 * br; Som.toca('batida') }
    onda.visible = clar < .6; if (onda.visible) { M.P(clS, clY, 0, onda.position); onda.quaternion.copy(cam.quaternion); onda.scale.setScalar(11.5); onda.material.uniforms.k.value = clar / .6 }
  } else { pos.fim.br.value = 0; onda.visible = false }
  U.uFd.value += (M.tema.fd * (S.boss && S.boss.st !== 'dorme' ? .38 : 1) - U.uFd.value) * e(1.5);
  // raios de sol saem de onde o sol está na tela
  dirS.set(...M.tema.ceu.dir).normalize().applyAxisAngle(alvoC.set(0, 1, 0), M.dome.rotation.y); const fr = cam.getWorldDirection(olhoC).dot(dirS); if (fr > .15) { olhoC.copy(cam.position).addScaledVector(dirS, 200).project(cam); pos.sol.set(olhoC.x * .5 + .5, olhoC.y * .5 + .5); pos.forca = M.tema.raios * Sim.clamp(1.9 - Math.max(Math.abs(olhoC.x), Math.abs(olhoC.y)), 0, 1) } else pos.forca = 0;
  // luz acompanha o herói
  M.P(cs, cy, 0, sol.target.position); const q = M.tema.sol[2], th = M.th(cs); sol.position.set(sol.target.position.x + q[0] * Math.cos(th) + q[2] * Math.sin(th), cy + q[1], sol.target.position.z - q[0] * Math.sin(th) + q[2] * Math.cos(th));
  M.P(s, y, d, o); heroi.grupo.visible = S.modo !== 'x'; const f = Math.min(1, S.venceu * 2); heroi.anima(S, o, M.th(s), rt, pdt || 1e-4, { frente: menu ? 1.7 : 1 + f * 1.6 });
  M.anima(t, S, ev, pdt || 1e-4, cam, cy); po.anda(pdt); danoV *= Math.exp(-dt * 4); pos.fim.dano.value = danoV + S.visto * 1.2;
  if (correndo) hud(); if (dicaT > 0 && (dicaT -= pdt) <= 0) $('dica').classList.remove('on');
  pos.desenha(cena, cam);
}
// controle físico
let pad = {}; function controle() {
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (!g) return; const b = i => !!(g.buttons[i] && g.buttons[i].pressed), n = { p: b(0), r: b(1) || b(2) || b(5), c: b(3) || b(4), m: b(9), e: b(14) || g.axes[0] < -.35, d: b(15) || g.axes[0] > .35 };
  if (n.m && !pad.m) { if (estado === 'jogo') tela('pausa'); else if (estado === 'pausa') tela('jogo') }
  if (estado === 'jogo') { if (n.p && !pad.p) I.puloP = true; if (n.r && !pad.r) I.raboP = true; if (n.c && !pad.c) I.luzP = true; for (const k of ['p', 'e', 'd']) if (n[k] !== !!pad[k]) tec[k] = n[k] }
  else if (n.p && !pad.p) { const a = document.activeElement, t = a && a.tagName === 'BUTTON' && a.offsetParent ? a : document.querySelector('.cam:not([hidden]) button:not([disabled]):not([hidden])'); if (t) t.click() }
  else if (n.d !== !!pad.d && n.d || n.e !== !!pad.e && n.e) { const l = [...document.querySelectorAll('.cam:not([hidden]) button:not([disabled]):not([hidden])')], i = l.indexOf(document.activeElement); if (l.length) l[(i + (n.d ? 1 : -1) + l.length) % l.length].focus() }
  pad = n;
}
let ult = 0, mede = 0, nq = 0;
function laco(ts) {
  requestAnimationFrame(laco); if (window.__teste) return; controle(); const dt = Math.min(.05, (ts - ult) / 1000 || .016); ult = ts; quadro(dt);
  // se o aparelho não acompanha, baixa a qualidade sozinho
  if (estado === 'jogo' && !document.hidden) { mede += dt; if (++nq === 90) { if (mede / 90 > .0225 && CONF.q > 0) { CONF.q--; tamanho() } mede = nq = 0 } }
}
setTimeout(() => { monta(0); if (!ROUPAS.some(r => r.id === prog.roupa)) prog.roupa = ''; veste(prog.roupa); tela('menu'); quadro(.016); requestAnimationFrame(laco); $('carga').style.opacity = 0; setTimeout(() => $('carga').hidden = true, 400) }, 60);
window.Jogo = { quadro, monta, tela, joga, get S() { return S }, get L() { return L }, get estado() { return estado }, CONF, tamanho, R, I, tec };
})();
