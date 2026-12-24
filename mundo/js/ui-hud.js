// Interface durante o jogo: bússola, objetivo, marcas no mundo, fôlego, contas, relógio, pesca, visor, botões de toque
// e a fila de mensagens (cartão de capítulo, ganho, nome de lugar e dica: uma por vez, cada uma no seu canto).
import { LUGARES } from './lugares.js';
import { clamp, lerp, ss, dAng } from './ruido.js';
import { $, noToque, tecla, catavento, DEDO } from './ui-base.js';
import { svg, svgGanho, doGanho } from './icones.js';

const PESO = { feito: 5, cartao: 5, cartaz: 3, lugar: 2, dica: 1 }, HIST = '#ffcf33', MINHA = '#ff5a3c', ESC = '#04252e';
const NOTA = 'Búzio é o dinheiro da ilha. A Dora, na banca rosa da praça, troca por capas, pipas e velas.';
// o que ficou resolvido em cada capítulo (o cartão "Capítulo n completo")
const FEITOS = ['O vento voltou à Colina.', 'O Anísio está vivo.', 'O diário de bordo é seu.', 'A Íris contou a verdade.', 'A luneta é sua.', 'Tem fumaça na Ilha do Coqueiro Torto.', 'Os seis cata-ventos giram.'];
// avisos que na verdade são ganhos viram cartão, com nome e para que serve
const GANHOS = [[/uma vara de pesca$/, 'Vara de pesca', 'Peixe vira búzio na banca da Dora'], [/ganhou uma câmera$/, 'Câmera', 'Foto nova de bicho ou de lugar paga búzios'], [/^Café quente na mochila$/, 'Café quente', 'Só vale quente: olho no relógio'], [/^Fôlego aumentou$/, 'Chá de serra', 'Mais fôlego para escalar, nadar e correr'], [/^Fôlego aumentou muito$/, 'Chá da Íris', 'Muito mais fôlego para o Pico'], [/^Nina deu uma pipa nova/, 'Pipa nova', 'Troque de pipa no Diário'], [/^Pipa nova e mais fôlego$/, 'Pipa rosa', 'Troque no Diário. E seu fôlego aumentou']];
// que botão de toque cada tecla vira
const BOTAO = { E: 'age', C: 'solta', Shift: 'corre', 'Espaço': 'pulo', Q: 'fareja', F: 'camera', V: 'vara', G: 'chama', T: 'golpe', M: 'mapa', Esc: 'menu' };
// botões por situação: [rótulo, desenho]; o que não está na lista some
const ARMA = { aurora: ['Lança', 'lanca'], lis: ['Arco', 'arco'], celeste: ['Cajado', 'cajado'] };
const CHAO = { golpe: ['Espada', 'espada'], solta: ['Rolar', 'rola'], fareja: ['Farejar', 'pata'], corre: ['Correr', 'corre'], pulo: ['Pular', 'pulo'], camera: ['Câmera', 'camera'], chama: ['Assobiar', 'assobio'], age: ['Agir', 'mao'] };
const MODOS = {
  chao: CHAO, ar: { ...CHAO, solta: null, pulo: ['Abrir pipa', 'pipa'] }, escala: { solta: ['Soltar', 'solta'], pulo: ['Impulso', 'pulo'] }, escada: { corre: ['Correr', 'corre'], pulo: ['Soltar', 'solta'] }, nada: { corre: ['Acelerar', 'corre'], pulo: ['Subir', 'pulo'], chama: CHAO.chama, age: CHAO.age }, plana: { corre: ['Mergulhar', 'mergulha'], pulo: ['Fechar pipa', 'fecha'] },
  barco: { corre: ['Esticar', 'vela'], age: ['Descer', 'desce'], vara: ['Pescar', 'vara'], camera: CHAO.camera }, rapa: { corre: ['Disparar', 'corre'], pulo: CHAO.pulo, age: ['Descer', 'desce'], camera: CHAO.camera },
  espera: { age: ['Fisgar', 'vara'], solta: ['Guardar', 'fecha'] }, briga: { age: ['Puxar', 'vara'], solta: ['Guardar', 'fecha'] }, foto: { age: ['Foto', 'camera'], fareja: ['Selfie', 'selfie'], solta: ['Fechar', 'fecha'] },
};
const metros = d => d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`, calmo = () => document.body.classList.contains('calmo'), bole = (e, q, ms) => calmo() || matchMedia('(prefers-reduced-motion:reduce)').matches || e.animate?.(q, { duration: ms, easing: 'ease-out' });

export const UI_HUD = {
  // ---------- fila de mensagens: quem pesa mais passa na frente; o relógio dela para com o jogo parado
  poeFila(i) { i.visto = 0; i.nasceu = this.jogo?.t; const F = this.fila ??= [], k = F.findIndex(q => PESO[q.tipo] < PESO[i.tipo]); if (k < 0) F.push(i); else F.splice(k, 0, i); return i; },
  zeraFila() { if (this.atual) this.tira(); this.fila = []; this.avs = []; this.el.avisos.replaceChildren(); this.nf = this.fmax = null; },
  tira() { const i = this.atual, T = { feito: '#cartao', cartao: '#cartao', lugar: '#lugar' }[i.tipo]; if (T) $(T).classList.remove('on'); else $('#' + i.tipo).hidden = true; this.atual = null; this.folga = T ? .4 : .15; },
  entra(i) {
    this.atual = i; const j = this.jogo; if (i.tipo === 'dica') { this.pintaDica(); this.el.dica.hidden = false; return; }
    if (i.tipo === 'lugar') { const e = this.el.lugar; e.children[0].textContent = i.b; e.children[1].textContent = i.a; e.children[2].textContent = i.frase || ''; e.classList.add('on'); return; }
    if (i.tipo === 'cartaz') { const e = $('#cartaz'); e.children[0].innerHTML = svgGanho(i.ico || doGanho(i.a)); e.children[1].textContent = i.a; e.children[2].textContent = i.b; e.hidden = false; return; }
    const e = $('#cartao'), g = e.lastElementChild; e.classList.toggle('feito', i.tipo === 'feito'); e.children[0].textContent = i.a; e.children[1].textContent = i.b; e.children[2].textContent = i.frase || ''; g.hidden = !i.buz; if (i.buz) { g.lastElementChild.textContent = `+${i.buz} búzios`; j.som.toca('moeda'); this.buzios(j.E.buz, i.buz); } e.classList.add('on');
  },
  passaFila(dt, jogo) {
    const F = this.fila ??= [], c = document.body.classList, A = jogo.ativ, i = this.atual, parado = c.contains('cine') || c.contains('foto') || !this.el.painel.hidden || A.naLoja || A.lendo, grande = i && (i.tipo === 'cartao' || i.tipo === 'feito');
    if (i && this.fl && i.tipo !== 'dica') { this.tira(); if (grande && i.visto < 1.5) { i.visto = 0; F.unshift(i); } } else if (i && !parado && !this.fl) { i.visto += dt; const q = F[0], passa = q && PESO[q.tipo] > PESO[i.tipo] && i.visto > (i.tipo === 'dica' ? 0 : 1.2); if (i.visto >= i.dur || passa) { this.tira(); if (i.tipo === 'dica' && passa && i.dur - i.visto > 1.5) F.push(i); } }
    if ((this.folga = (this.folga || 0) - dt) < 0 && !this.atual && !parado && !this.fl && F.length) this.entra(F.shift());
    // avisos de canto: no máximo três (dois no toque); esperam o cartão de capítulo passar
    const e = this.el.avisos, V = this.avs ??= []; if (parado) return; for (const p of [...e.children]) if ((p.vida -= dt) < 0) p.remove(); else if (p.vida < .3) p.classList.add('sai'); if (V.length && e.children.length < (noToque() ? 2 : 3) && !(this.atual && (this.atual.tipo === 'cartao' || this.atual.tipo === 'feito'))) { const p = document.createElement('p'); p.textContent = V.shift(); p.vida = clamp(2.6 + p.textContent.length * .05, 3.6, 6.5); e.append(p); }
  },
  aviso(t) { const g = GANHOS.find(([r]) => r.test(t)); if (g) return this.cartaz(g[1], g[2]); const u = this.el.avisos.lastElementChild; if (u && u.textContent === t && !(this.avs || []).length) { u.vida = Math.max(u.vida, 3.6); bole(u, [{ transform: 'scale(1.06)' }, { transform: 'none' }], 250); return; } if (this.avs?.at(-1) !== t) (this.avs ??= []).push(t); },
  lugar(nome, sub, frase) { this.fila = (this.fila || []).filter(q => q.tipo !== 'lugar'); this.poeFila({ tipo: 'lugar', a: nome, b: sub, frase, dur: frase ? 5.2 : 3.4 }); },
  cartaz(a, b, ico) { this.poeFila({ tipo: 'cartaz', a, b, ico, dur: clamp(2.4 + (a.length + b.length) * .04, 3.6, 6) }); },
  cartao(a, b) { this.fila = (this.fila || []).filter(q => q.tipo !== 'cartao'); this.poeFila({ tipo: 'cartao', a, b, dur: 4 }); },
  // búzios pagos junto com um cartão recém-criado entram nele: "Capítulo 1 completo, +20 búzios" e só depois o capítulo seguinte
  premia(n) { const F = this.fila || [], k = F.findIndex(q => q.tipo === 'cartao' && q.nasceu === this.jogo.t && !q.buz), c = F[k]; if (!c) return false; const N = +/^Capítulo (\d+)$/.exec(c.a)?.[1]; if (N > 1) F.splice(k, 0, { tipo: 'feito', a: `Capítulo ${N - 1} completo`, b: this.jogo.camp.caps[N - 2]?.nome || '', frase: FEITOS[N - 2], buz: n, dur: 3.6, visto: 0 }); else c.buz = n; return true; },
  // dica: html com <kbd>tecla</kbd>, segundos na tela. dica(null) apaga
  dica(html, s = 8, nota) { const some = q => q.tipo === 'dica' && !!q.nota === !!nota; this.fila = (this.fila || []).filter(q => !some(q)); if (this.atual && some(this.atual)) this.tira(); if (html) this.poeFila({ tipo: 'dica', html, nota, dur: Math.min(s, 3600) }); },
  // escreve a dica com o nome que o botão tem agora: no toque, o rótulo e o desenho do próprio botão
  pintaDica() {
    const i = this.atual, e = this.el.dica; if (i?.tipo !== 'dica') return; const tq = noToque() && document.body.dataset.entrada !== 'controle'; let h = i.html; if (tq) h = h.replace(/<kbd>E<\/kbd> fotografa/, '<kbd data-k="foto">Foto</kbd> tira a foto').replace(/A roda( do mouse)? aproxima/, 'Dois dedos na tela aproximam').replace(/<kbd>Shift<\/kbd> mergulha e ganha/, '<kbd>Shift</kbd> ganha').replace(/ <kbd>Espaço<\/kbd> fecha\./, '');
    h = h.replace(/<kbd>([^<]+)<\/kbd>/g, (_, k) => { const b = tq && BOTAO[k] && $(`#toque [data-b=${BOTAO[k]}]`), q = b && !b.hidden && b.dataset.nome; return q ? `<kbd>${b.firstElementChild?.tagName === 'svg' ? b.firstElementChild.outerHTML : ''}${q}</kbd>` : `<kbd>${tecla(k) || k}</kbd>`; }); if (h !== this.hDica) { this.hDica = h; e.innerHTML = h; }
  },
  acao(t) { const m = document.body.dataset.entrada; if (t === this.ac && m === this.acE) return; this.ac = t; this.acE = m; const e = this.el.acao; e.hidden = !t; if (t) { e.firstElementChild.textContent = tecla('E') || 'E'; e.lastElementChild.textContent = t; } },
  objetivo(t, b) { const e = this.el.obj, novo = e.firstElementChild.textContent !== t; if (!novo && e.lastElementChild.textContent === b) return; e.firstElementChild.textContent = t; e.lastElementChild.textContent = b; this.tMede = 0; if (novo) for (const q of [e, $('#marca')]) { q.classList.remove('novo'); void q.offsetWidth; q.classList.add('novo'); } },
  relogio(s, rotulo) {
    const e = this.el.rel, j = this.jogo; if (s == null) { if (!e.hidden) this.tMede = 0; e.hidden = true; return; } if (e.hidden) { e.hidden = false; this.tMede = 0; }
    const r = rotulo || (j.argolas.i >= 0 ? `Argola ${j.argolas.i + 1} de ${j.argolas.pts.length}` : j.tSino > 0 ? 'O som some em' : 'O café esfria em'), n = `${Math.ceil(s) / 60 | 0}:${String(Math.ceil(s) % 60).padStart(2, '0')}`, [a, b] = e.children; if (a.textContent !== r) a.textContent = r; if (b.textContent === n) return; b.textContent = n; const pressa = s <= 30; e.classList.toggle('pressa', pressa); if (pressa) bole(b, [{ transform: 'scale(1.18)' }, { transform: 'none' }], 350);
  },

  // ---------- medidas: escala da tela, bússola nítida e o retângulo livre para as marcas. Uma vez por segundo, ou quando algo muda
  mede() {
    const W = innerWidth, H = innerHeight, tq = noToque(), D = document.documentElement, ui = clamp(Math.min(H, W * .62) / 760, 1, 1.9).toFixed(3); if (ui !== this.ui_) { this.ui_ = ui; D.style.setProperty('--ui', ui); }
    const h = ui * (parseFloat(getComputedStyle(document.body).getPropertyValue('--k')) || 1), cv = this.bus.canvas, r = cv.getBoundingClientRect(), esc = h * Math.min(devicePixelRatio || 1, 2), L = Math.round(r.width / h * esc), A = Math.round(r.height / h * esc); if (cv.width !== L || cv.height !== A) { cv.width = L; cv.height = A; }
    const rel = this.el.rel.hidden ? r : this.el.rel.getBoundingClientRect(); let cx = W, cy = H; if (tq) for (const b of document.querySelectorAll('#toque button:not(.alto):not([hidden])')) { const q = b.getBoundingClientRect(); if (q.width) { cx = Math.min(cx, q.left); cy = Math.min(cy, q.top); } }
    this.md = { W, H, tq, h, esc, bw: r.width / h, ba: r.height / h, topo: Math.max(r.bottom, rel.bottom) + 10 * h, po: this.el.obj.getBoundingClientRect(), ga: $('#ganhos').getBoundingClientRect(), cx, cy }; this.tMede = 1;
  },

  // ---------- a cada quadro
  hud(dt, jogo, cam) {
    if (noToque()) this.botoes(jogo); this.passaFila(dt, jogo); if (this.ent !== document.body.dataset.entrada) { this.ent = document.body.dataset.entrada; this.pintaDica(); } if (!this.md || (this.tMede -= dt) < 0 || innerWidth !== this.md.W || innerHeight !== this.md.H) this.mede();
    this.pintaBussola(jogo); this.contasHud(dt, jogo); this.marcasMundo(dt, jogo, cam);
    // fôlego ao lado da personagem; cresce quando o máximo aumenta
    const J = jogo.jog, h = this.md.h, cheio = J.folego >= J.folegoMax - .1, F = this.el.fol; if (this.fmax != null && J.folegoMax > this.fmax + .5) { this.tFol = 2.2; bole(F, [{ scale: .3 }, { scale: 1.5, offset: .5 }, { scale: 1 }], 900); } this.fmax = J.folegoMax; this.tFol = cheio ? this.tFol - dt : Math.max(this.tFol, .7); F.classList.toggle('on', this.tFol > 0);
    if (this.tFol > -1) { this.v3.copy(J.pos).y += 1.25; this.v3.project(cam); const tam = (40 + J.folegoMax * .08) * h; F.style.width = F.style.height = tam + 'px'; F.style.transform = `translate(${(this.v3.x * .5 + .5) * innerWidth + 38 * h}px,${(-this.v3.y * .5 + .5) * innerHeight - 34 * h}px)`; this.el.arco.style.strokeDashoffset = 106.8 * (1 - J.folego / J.folegoMax); F.classList.toggle('ruim', J.cansado || J.folego < J.folegoMax * .2); }
  },
  pintaBussola(jogo) {
    const J = jogo.jog, g = this.bus, { bw: W, esc } = this.md, yaw = J.cam.yaw, R = clamp(W / 2.9, 90, 160), px = a => W / 2 - dAng(yaw, a) * R; g.setTransform(esc, 0, 0, esc, 0, 0); g.clearRect(0, 0, W, 60); g.textAlign = 'center'; g.fillStyle = '#fff6e6'; g.font = '800 18px Figtree,system-ui,sans-serif';
    for (let i = 0; i < 24; i++) { const x = px(i / 24 * Math.PI * 2), k = 1 - Math.abs(x - W / 2) / (W / 2); if (k <= 0) continue; g.globalAlpha = Math.min(1, k * 3); if (i % 6 === 0) g.fillText(['S', 'L', 'N', 'O'][i / 6], x, 19.5); else { const a = i % 3 ? 5 : 10; g.fillRect(x - 1, 13 - a / 2, 2, a); } }
    g.globalAlpha = 1; g.beginPath(); g.moveTo(W / 2 - 4.5, 0); g.lineTo(W / 2 + 4.5, 0); g.lineTo(W / 2, 5.5); g.fill(); g.lineJoin = 'round'; g.strokeStyle = ESC; const y = 32.5;
    for (const m of jogo.marcas()) {
      const a = Math.atan2(m.x - J.pos.x, m.z - J.pos.z), x = px(a), k = 1 - Math.abs(x - W / 2) / (W / 2); if (m.tipo === 'moinho') { if (k <= 0) continue; g.globalAlpha = Math.min(1, k * 3); catavento(g, x, y, 8.5, m.cor[0], m.cor[1]); g.globalAlpha = 1; continue; }
      // o alvo nunca some: fora do arco, vira seta na ponta mais perto
      g.fillStyle = m.cor; g.lineWidth = 3; g.beginPath(); if (x < 14 || x > W - 14) { const s = x < 14 ? -1 : 1, b = s < 0 ? 4 : W - 4; g.moveTo(b, y); g.lineTo(b - s * 11, y - 7.5); g.lineTo(b - s * 11, y + 7.5); } else { g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); } g.closePath(); g.stroke(); g.fill();
    }
  },
  // fitinhas: cinco pontinhos até o próximo fôlego
  contasHud(dt, jogo) {
    const n = +this.el.conta.textContent, C = $('#conta'), t = C.lastElementChild; if (n !== this.nf) { const p = C.querySelector('.cinco').children, k = n && n % 5 === 0 ? 5 : n % 5; for (let i = 0; i < 5; i++) p[i].classList.toggle('on', i < k); if (this.nf != null && n > this.nf) { const f = 5 - k; t.textContent = f ? `${f > 1 ? 'faltam' : 'falta'} ${f} para mais fôlego` : 'mais fôlego!'; t.hidden = false; this.tConta = 4.5; bole(C, [{ transform: 'scale(1.25)' }, { transform: 'none' }], 450); } this.nf = n; } if (this.tConta > 0 && (this.tConta -= dt) <= 0) t.hidden = true; if (this.tBuz > 0 && (this.tBuz -= dt) <= 0) $('#buz small').hidden = true;
  },
  // o nome do que se procura, quando quem fez o objetivo não disse
  nomeDe(jogo, A) { if (A.nome) return A.nome; if (jogo.argolas.i >= 0) return 'Argola'; const g = jogo.gente.find(g => g.pos === A); if (g) return g.nome; if (A === jogo.rapa.pos) return jogo.E.rapa ? 'Rapadura' : 'Capivara gigante'; if (A === jogo.barco.pos) return 'Jangada'; if (jogo.sinosM.some(s => s.pos === A)) return 'Sino'; const q = (L, r) => L.reduce((b, l) => { const d = Math.hypot(l.x - A.x, l.z - A.z); return d < b[0] ? [d, l.nome] : b; }, [r, ''])[1]; return q(jogo.obras.moinhos, 8) || q(LUGARES, 45); },
  // ---------- marcas no mundo: a da história (amarela), a do mapa (vermelha) e os sinos que faltam
  marcasMundo(dt, jogo, cam) {
    const E = jogo.E, p = jogo.jog.pos, L = [], P = this.pmarca ??= [{ e: this.el.marca }]; if (!jogo.preso) {
      let A = jogo.alvo(); const M = E.marca; if (M && jogo.argolas.i < 0) { if (Math.hypot(M.x - p.x, M.z - p.z) < 14) E.marca = null; else { E.marca = null; A = jogo.alvo(); E.marca = M; L.push({ p: { x: M.x, y: Math.max(0, jogo.ter.altura(M.x, M.z)), z: M.z }, nome: 'Sua marca', minha: 1 }); } } if (A) L.unshift({ p: A, nome: this.nomeDe(jogo, A) }); if (jogo.tSino > 0) for (const s of jogo.sinosM) if (!s.on && s.pos !== A) L.push({ p: s.pos, nome: 'Sino' });
    } while (P.length < L.length) { const e = this.el.marca.cloneNode(true); e.removeAttribute('id'); this.el.marca.after(e); P.push({ e }); } const usa = []; P.forEach((m, i) => { if (L[i]) this.poeMarca(m, L[i], dt, jogo, cam, usa); else if (!m.e.hidden) { m.e.hidden = true; m.lado = null; } });
  },
  poeMarca(m, a, dt, jogo, cam, usa) {
    const { W, H, tq, h, topo, po, ga, cx, cy } = this.md, J = jogo.jog, p = a.p, v = this.v3.set(p.x, p.y + 2.4, p.z), d = Math.hypot(p.x - J.pos.x, p.z - J.pos.z, p.y - J.pos.y); if (d < 7) { m.e.hidden = true; m.lado = null; return; }
    const rel = -dAng(J.cam.yaw, Math.atan2(p.x - cam.position.x, p.z - cam.position.z)), meio = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect); v.project(cam); const frente = v.z < 1 && Math.abs(rel) < 1.4, x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H, w = m.w || 90, al = m.h || 50, mg = (tq ? 12 : 22) * h, e = m.lado === 'mundo' ? 0 : 10 * h, baixo = tq ? Math.min(cy - 12, H * .8) : H * .77, teto = X => X - w / 2 < po.right + 8 ? Math.max(topo, po.bottom + 8 * h) : X + w / 2 > ga.left - 8 ? Math.max(topo, ga.bottom + 8 * h) : topo;
    let lado, X, Y; if (frente && x >= mg + w / 2 + e && x <= W - mg - w / 2 - e) { const T = teto(x); X = x - w / 2; if (y - al < T + e) { lado = 'cima'; Y = T; } else if (y > (tq && x + w / 2 > cx ? baixo : H * .86) - e) { lado = 'baixo'; Y = baixo - al; if (tq && cx > W * .5) X = Math.min(X, cx - w - 8); } else { lado = 'mundo'; Y = y - al; } }
    else { lado = Math.abs(rel) > 2.8 && (m.lado === 'esq' || m.lado === 'dir') ? m.lado : rel > 0 ? 'dir' : 'esq'; X = lado === 'dir' ? W - mg - w : mg; const t = lado === 'dir' ? Math.max(topo, ga.bottom + 8 * h) : Math.max(topo, po.bottom + 8 * h), b = tq && lado === 'dir' ? cy - 10 : baixo, k = ss(meio, meio + .4, Math.abs(rel)); Y = clamp(lerp(frente ? clamp(y, 0, H) : H * .46, H * (tq ? H > W ? .5 : .34 : .46), k) - al / 2, t, Math.max(t, b - al)); }
    if (lado !== 'mundo') for (let n = 0; n < 4; n++) { const q = usa.find(q => Math.abs(q[0] - X) < Math.max(w, q[2]) && Math.abs(q[1] - Y) < al + 4); if (!q) break; Y = q[1] + al + 6; } usa.push([X, Y, w]);
    // troca de lado sem pular: guarda a diferença e some com ela em alguns quadros
    if (m.lado && m.lado !== lado) { m.dx = m.x - X; m.dy = m.y - Y; } else if (!m.lado) m.dx = m.dy = 0; const s = Math.exp(-11 * dt); m.dx *= s; m.dy *= s; m.x = X + m.dx; m.y = Y + m.dy;
    const t = metros(d), c = `marca ${lado}${a.minha ? ' minha' : ''}`; if (m.nome !== a.nome) { m.nome = a.nome; m.e.firstElementChild.firstElementChild.textContent = a.nome; m.t = null; } if (m.t !== t) { if (m.t?.length !== t.length) m.w = 0; m.t = t; m.e.firstElementChild.lastElementChild.textContent = t; } if (m.lado !== lado || m.min !== a.minha) { m.lado = lado; m.min = a.minha; m.e.classList.remove('mundo', 'cima', 'baixo', 'esq', 'dir', 'minha'); m.e.classList.add(...c.split(' ')); m.w = 0; } m.e.hidden = false; if (!m.w || m.hh !== h) { m.w = m.e.offsetWidth; m.h = m.e.offsetHeight; m.hh = h; } m.e.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px)`;
  },

  // ---------- cena, búzios, pesca e câmera
  legenda(t, pula) { const e = $('#legenda'); e.children[0].textContent = t || ''; e.classList.toggle('on', !!t); e.children[1].hidden = !pula; e.children[1].textContent = noToque() && document.body.dataset.entrada !== 'controle' ? 'Toque para adiantar' : `${tecla('E') || 'E'} para adiantar`; },
  buzios(n, d) { const e = $('#buz'), [t, , b] = e.children, E = this.jogo?.E; b.textContent = n; e.hidden = !(n || d); if (!d) return; this.tMede = 0; t.textContent = d > 0 ? `+${d}` : `−${-d}`; t.hidden = false; this.tBuz = 1.8; bole(b, [{ transform: 'scale(1.5)', color: HIST }, { transform: 'none' }], 450); if (d > 0 && E && !E.dicas.buz) { E.dicas.buz = E.dicas.buzio = 1; this.dica(NOTA, 9, 1); } },
  exclama(on) { $('#exclama').hidden = !on; },
  pesca(x, z, tam, p, dentro) { const e = this.ps ??= [$('#pesca .z'), $('#pesca .x'), $('#pesca .p i'), $('#pesca')]; e[0].style.height = tam * 100 + '%'; e[0].style.bottom = (z - tam / 2) * 100 + '%'; e[1].style.bottom = x * 100 + '%'; e[2].style.height = p * 100 + '%'; e[3].classList.toggle('bom', dentro); },
  // a moldura mostra exatamente o que sai na foto: { x, y, w, h } em px da janela
  moldura(q) { const s = $('#visor').style; s.setProperty('--fx', q.x + 'px'); s.setProperty('--fy', q.y + 'px'); s.setProperty('--fw', q.w + 'px'); s.setProperty('--fh', q.h + 'px'); const p = $('#visor p'), tq = noToque() && document.body.dataset.entrada !== 'controle', K = k => `<kbd>${tecla(k) || k}</kbd>`, t = tq ? '' : `${K('E')} foto ${K('Q')} selfie ${K('C')} guardar<span>${document.body.dataset.entrada === 'controle' ? 'alavanca esquerda aproxima' : 'roda do mouse aproxima'}</span>`; if (p.innerHTML !== t) p.innerHTML = t; },
  zoomFoto(z, max) { const k = Math.log(z) / Math.log(max), t = `${z.toFixed(1).replace('.', ',')}×`; if (t === this.zt) return; this.zt = t; $('#visor>span').textContent = t; $('#zoom').style.setProperty('--z', k.toFixed(3)); },
  visor(nome, novo) { const b = $('#visor>b'); if (b.textContent !== (nome || '')) b.textContent = nome || ''; b.classList.toggle('novo', !!novo); },
  revelada(url, nome, sub) { const e = $('#polaroid'); e.children[0].src = url || 'data:,'; e.children[1].textContent = nome; e.children[2].textContent = sub; e.hidden = false; e.classList.remove('sai'); void e.offsetWidth; e.classList.add('sai'); clearTimeout(this.tp); this.tp = setTimeout(() => e.hidden = true, 3200); const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); },

  // ---------- toque: só os botões que servem agora, e o de ação diz o que faz
  botoes(j) {
    const E = j.E, J = j.jog, A = j.ativ, t = this.ac || ''; let m = A.m === 'pesca' ? A.f?.est === 'briga' ? 'briga' : 'espera' : A.m || (j.barco.dentro ? 'barco' : j.rapa.dentro ? 'rapa' : J.modo === 'ar' && J.temPipa ? 'ar' : MODOS[J.modo] && J.modo !== 'ar' ? J.modo : 'chao'); const longe = Math.hypot(j.rapa.pos.x - J.pos.x, j.rapa.pos.z - J.pos.z) > (this.kLonge ? 10 : 16); this.kLonge = longe; const k = [m, j.cia.eu, E.camera, E.rapa && longe, E.vara, t].join(); if (k === this.kb) return; this.kb = k; this.tMede = 0;
    const tem = { camera: E.camera, chama: E.rapa && longe, vara: E.vara }, T = document.getElementById('toque'), pe = m === 'chao' || m === 'nada' || m === 'ar'; T.dataset.modo = m; for (const b of T.querySelectorAll('[data-b]')) {
      const n = b.dataset.b, alto = n === 'menu' || n === 'mapa', q = alto ? A.m ? null : [n === 'menu' ? 'Menu' : 'Mapa', n] : n in tem && !tem[n] ? null : MODOS[m][n]; b.hidden = !q; if (!q) { this.entrada?.seg.delete(n); continue; } let [nome, ico] = n === 'golpe' && ARMA[j.cia.eu] || q, resto = ''; if (n === 'age' && pe && t) { const [, v, r] = /^(\S+r)\s+(.+)$/.exec(t) || [0, t, '']; nome = v; resto = r; ico = /^(Falar|Conversar)/.test(t) ? 'fala' : /^Pescar/.test(t) ? 'vara' : 'mao'; }
      if (n === 'age') b.classList.toggle('cheio', !!(pe && t) || m === 'barco' || m === 'rapa'); b.dataset.nome = nome; if (n === 'golpe') DEDO.T = nome; const s = nome + '|' + ico + '|' + resto; if (b.dataset.s === s) continue; b.dataset.s = s; b.innerHTML = `${svg(ico)}<span>${nome}${resto ? '<small></small>' : ''}</span>`; if (resto) b.querySelector('small').textContent = resto; b.setAttribute('aria-label', n === 'age' && t ? t : nome);
    } this.pintaDica();
  },
};
