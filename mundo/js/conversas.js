// Conversas com os moradores fora da campanha e a câmera de conversa.
import { VIAJANTES } from './viajantes.js';
import * as THREE from 'three';
import { clamp, dAng, fovRet } from './ruido.js';
import { U } from './mat.js';
import { LIVRA } from './livra.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), ANG = [.58, .78, .42, 1, .26, 1.25, 1.55, 0, 1.9, 2.3];
// o jeito de cada frase sai da pontuação: 1 empolgado, 2 pergunta, 3 pensativo, 4 aponta o caminho, 0 explica
const gesto = t => /\.\.\./.test(t) ? 3 : /\b(logo ali|lá (em|no|na|fora|dentro)|ao sul|ao norte|a leste|a oeste|subindo|descendo|sudeste|atrás d[ao])\b/i.test(t) ? 4 : /!/.test(t) ? 1 : /\?/.test(t) ? 2 : 0;

export const CONVERSAS = {
  // ---------- conversas
  async conversa(g) {
    const E = this.E, F = (l, o) => this.ui.fala(g.nome, l, o, g.voz), J = this.jog; this.preso = true; J.vel.set(0, 0, 0); g.falando = 1; J.dir = Math.atan2(g.pos.x - J.pos.x, g.pos.z - J.pos.z); const n = Object.keys(E.moinhos).length; let depois; this.filma(g); const fim = this.camp.on && this.camp.S.fim;
    const r = this.camp.on ? await this.camp.conversa(g, F) : null; if (r) depois = r.depois;
    else if (g.id === 'dora') { await F(this.falaDora(g)); depois = () => this.ativ.loja(); }
    else if (g.id === 'zefa') {
      if (E.fase === 0) { await F(['Téo! Ainda bem. E de armadura, neste calor?', 'Faz três dias que não venta nesta ilha.', 'As jangadas não saem, a roupa não seca, e as minhas pipas ficaram todas no chão.', 'Alguém travou os seis cata-ventos. O mais perto é o da Colina, logo ali a oeste.', 'A escada fica atrás da torre. Sobe lá e solta o freio. Leva o Caramelo e esta pipa: se o vento voltar, ela te traz de volta voando.', 'Mas sem pressa. A praça está cheia de gente precisando de ajuda, e tem uns ventinhos perdidos por aí que eu juro que vi correndo.']); E.fase = 1; this.ui.dica('Segure <kbd>Shift</kbd> para correr. O caminho de terra leva à Colina.', 9); }
      else if (E.fase === 1) await F(['A Colina é a oeste da vila, com aquela torre enorme no alto.', 'A escada fica do lado de trás. É alta, mas você é teimoso.']);
      else if (E.fase === 2) { await F(['Eu senti daqui! Olha as bandeirinhas mexendo!', 'Mas foi só este pedaço. Tem mais cinco parados: nas dunas, na chapada, na serra, na mata e no pico.', 'Marquei todos no seu mapa. Vai na ordem que quiser, a ilha é sua.', 'Onde o vento voltar, procure os urubus rodando: ali tem ar quente que sobe, e a pipa sobe junto.']); E.fase = 3; depois = () => this.ui.dica('Abra o mapa com <kbd>M</kbd>. Cata-ventos religados viram pontos de viagem.', 10); }
      else if (E.fase === 4) { depois = () => this.final(); await F(['Seis de seis, Téo. Escuta só esse barulho.', 'A vila inteira subiu pipa. Vem, a festa começa quando você chegar.']); }
      else if (E.cafe === 0 || E.cafe === -1) { const r = await F([E.cafe ? 'Esfriou, foi? Acontece. Passo outro num instante.' : 'Está indo longe? A Íris mora na Cabana da Neblina, lá na serra, e não desce há meses.', 'Leva este café para ela? Tem que chegar quente: uns seis minutos, voando bem.'], ['Eu levo', 'Agora não']); if (r === 0) { E.cafe = 1; this.tCafe = 360; this.ui.aviso('Café quente na mochila'); } }
      else await F(E.fase === 5 ? ['Agora é só aproveitar o vento, meu filho.'] : [['Já são ' + n + ' de seis. O varal da Dona Cida até voou.', 'Se cansar, senta perto de uma fogueira. Dá para esperar o sol ou a noite.'], ['O Caramelo fareja fitinha de longe. Pede para ele.', 'Cada cinco que você acha, seu fôlego cresce.'], ['Coruja enxerga um rato no escuro a cem metros, meu filho.', 'Só não enxerga onde deixou os óculos. Estão na minha cara, não estão?']][this.rod(g) % 3]);
    } else if (g.id === 'tiao' && !E.vara) { E.vara = 1; await F([E.moinhos.colina ? 'Vento bom, rapaz! Os peixes voltaram a morder.' : 'Sem vento, jangada é só um banco molhado. Mas peixe não liga para vento.', 'Leva esta vara. A Dora, da vendinha, compra tudo que você pescar.', 'E a jangada no pé do cais pode usar quando quiser. Sem vento ela vai no remo.']); this.ui.aviso('Você ganhou uma vara de pesca'); depois = () => this.ui.dica('Vire para a água e aperte <kbd>E</kbd> para lançar a linha.', 9); }
    else if (g.id === 'tiao') await F(E.moinhos.colina ? [['Vento bom, rapaz! Amanhã eu saio com a jangada.', 'Do alto-mar dá para ver uma ponta de areia ao sul, com um abrigo de palha. Ninguém vai lá faz tempo.'], ['Nadar cansa. Se o fôlego estiver no fim, procura areia.', 'O rio desce da chapada até aqui. Seguindo a margem, você chega na cachoeira.'], ['Lontra dorme boiando, de mão dada, para a correnteza não separar ninguém.', 'Eu durmo sozinho. Mas amarro o pé no cais, por garantia.']][this.rod(g) % 3] : ['Sem vento, jangada é só um banco molhado.', 'Fala com a Dona Zefa, lá no chafariz. Ela tem um plano.']);
    else if (g.id === 'nina') { if (!E.moinhos.colina) await F([['Você é cavaleiro de verdade? Eu tentei subir, mas a minha mãe não deixa.', 'Cadê o seu rabo? Sem rabo ninguém se equilibra lá em cima! Segura firme.'][this.rod(g) % 2], 'A escada é do outro lado da torre. Lá em cima tem uma alavanca com uma bola colorida!']); else { const r = await F([...(fim && !g.fim ? [(g.fim = 1, 'O capitão disse que eu posso ser piloto. Eu disse que já sou.')] : []), E.corrida ? `Seu tempo é ${E.corridaT.toFixed(1).replace('.', ',')} segundos. Quer tentar de novo?` : 'Aposto que você não passa por todas as argolas em 55 segundos!', 'Começa no alto da torre e termina perto da vila.'], ['Bora!', 'Depois']); if (r === 0) depois = () => this.corrida(); } }
    else if (g.id === 'bento') { if (E.farol) await F([['Com o farol aceso, os barcos voltaram a passar por aqui.', 'A luneta mostra as fitinhas no mapa, mas só onde tem vento para mexer nelas.'], ['As capivaras mudam de calçada quando me veem.', 'E olha que eu só como peixe. A fama da família é que é grande.']][this.rod(g) % 2]); else if (U.uNoite.value > .5) await F(['Chegou na hora certa. Subi essa escada mil vezes, mas o meu joelho pediu demissão.', 'Sobe pela escada de trás e acende a lâmpada para mim?']); else await F(['A lâmpada do farol só pega à noite, e o meu joelho não sobe mais essa escada.', 'Volta quando escurecer. Se quiser adiantar, descansa numa fogueira.']); }
    else if (g.id === 'iris') { if (E.cafe === 1) { E.cafe = 2; E.extra += 20; this.fol(); this.som.toca('ok'); await F(['Raposa ouve passo de longe. Os seus parecem uma cozinha caindo da escada.', 'Isso é... o café da Zefa? E ainda está quente!', 'Eu vim para cá por causa do silêncio. Só que silêncio demais também cansa.', 'Toma este chá de serra. Dá fôlego para subir qualquer parede.']); this.ui.aviso('Fôlego aumentou'); this.atualizaObj(); } else await F(E.moinhos.araucaria ? [['Os pinheiros voltaram a conversar. Você ouve?'], ['Dizem que raposa é esperta. Eu só fico quieta, e pensam que é plano.']][this.rod(g) % 2] : ['O cata-vento da clareira perdeu quatro pás numa tempestade. Elas caíram na mata em volta.', 'Cachorro bom acha. O seu tem cara de cachorro bom.']); }
    else if (g.id === 'moacir' && !E.camera) { E.camera = 1; await F(['Bom... dia.', 'Comecei a dizer isso quando você apareceu lá na duna. Preguiça é assim.', 'Estou contando capivaras. São seis famílias, sempre na beira da água.', 'Fica com a minha câmera e fotografa os bichos da ilha. São dezesseis. Quando eu acabo de mirar, eles já foram embora.', 'E se vir uma capivara do tamanho de um cavalo, não conta para ninguém. Ela deixa montar.']); this.ui.aviso('Você ganhou uma câmera'); depois = () => this.ui.dica('Abra a câmera com <kbd>F</kbd>. As fotos ficam no Álbum.', 9); }
    else if (g.id === 'moacir') { const c = Object.keys(E.capi).length; if (c >= 6 && !E.pipas.includes(2)) { E.pipas.push(2); E.extra += 20; this.fol(); this.som.toca('ok'); await F(['Seis famílias! O meu censo está completo!', 'Fica com esta pipa rosa. Foi uma capivara que escolheu a cor. Mais ou menos.']); this.ui.aviso('Pipa nova e mais fôlego'); } else if (fim && !g.fim) { g.fim = 1; await F(['O Anísio perguntou do barco dele. Eu disse que agora mora uma capivara lá.', 'Ele riu até chorar. Eu ri também. Terminei hoje de manhã.']); } else await F(c >= 6 ? [['Capivara é o único bicho que é amigo de todo mundo. Anota isso.'], ['Hoje eu acordei cedo. Quer dizer, comecei a acordar.']][this.rod(g) % 2] : ['Estou contando capivaras. São seis famílias, sempre na beira da água.', 'Se você chegar com calma, elas deixam fazer carinho. ' + (c ? `Você já achou ${c}.` : 'Tem uma família na lagoa perto da vila.')]); }
    g.falando = 0; this.fimFala(); J.cam.fala = null; this.preso = false; this.atualizaObj(); this.salva(); depois?.();
  },
  rod(g) { return g.r = (g.r ?? -1) + 1; },
  // a quati fareja freguês: comenta o momento da campanha, a sacola de peixe e o que achou no chão
  falaDora(g) {
    const E = this.E, a = this.camp.on ? this.ato() : -1, H = { 3: 'A Íris apareceu e pagou o fiado de um ano. Com juros! Eu não pedi. Mas aceitei.', 4: 'Nesse temporal? Eu fecho a banca só se ela sair voando comigo dentro.', 5: 'Hoje é festa e a banca está fechada. Mentira. Eu nunca fecho.', 6: 'Hoje a cocada é por minha conta. Uma. Para o capitão.' }[a]; if (H && g.ato !== a) { g.ato = a; return [H]; }
    const L = ['Peixe fresco vira búzio, búzio vira o que você quiser.', 'Olha só essa armadura! Já pensou numa capa de outra cor?', 'Achei três botões no chão da praça. Não são seus? Então são meus.', 'Pode olhar à vontade. Pode mexer também. Só não pode sair de mão vazia.']; if (E.bolsa?.length) L[3] = 'Quati tem faro para negócio. E você está cheirando a peixe fresco.'; return [L[this.rod(g) % 4]];
  },
  // em que ponto a história está, para quem comenta de fora
  ato() { const E = this.E; if (this.camp.on) { const S = this.camp.S; return S.fim ? 6 : S.c === 7 ? S.p >= 6 ? 5 : 4 : S.c >= 4 ? 3 : S.c >= 2 ? 2 : E.moinhos.colina ? 1 : 0; } return Object.keys(E.moinhos).length === 6 ? 7 : E.moinhos.colina ? 1 : 0; },
  // ---------- câmera de conversa
  quem(nome) { return nome === 'Téo' || nome === VIAJANTES[this.cia.eu].nome ? this.eu ||= { nome, teo: 1, pos: this.jog.pos, p: this.jog.p } : this.cia.quem(nome) || this.gente.find(g => g.nome === nome) || this.vida.povo.find(v => v.nome === nome); },
  // Dá a volta em quem fala e fica no melhor lugar: rosto livre de parede, de gente e do próprio Téo, perto de onde a câmera já estava e, se der, do lado do sol.
  filma(q) {
    const J = this.jog, c = J.cam, T = this.ter, C = this.obras.col, corpo = q.p.g.position, rosto = o => o.set(corpo.x, corpo.y + q.p.rosto, corpo.z), R = rosto(V()), asp = innerWidth / innerHeight, D0 = (asp < 1 ? 2.75 : 2.2) * (q.teo || q.p.rosto > 1.2 ? 1 : .84);
    let ux = J.pos.x - R.x, uz = J.pos.z - R.z; const du = Math.hypot(ux, uz) || 1, perto = Math.max(du, 1.4), tx = R.x + ux / du * perto, tz = R.z + uz / du * perto, base = q.teo ? J.dir : Math.atan2(ux, uz), atual = c.yaw + Math.PI, sol = U.uSol.value, dia = .55 * (1 - U.uNoite.value) * (1 - U.uChuva.value);
    const donos = new Set(this.gente.map(g => g.c)), arv = [], outros = [...this.gente, ...this.vida.povo].filter(o => o !== q && !o.levado && Math.hypot(o.pos.x - R.x, o.pos.z - R.z) < 9); this.arv.colisores(R.x, R.z, arv);
    // distância, no chão, de um ponto ao caminho entre a câmera e o rosto
    const vao = (px, pz, x, z) => { const a = R.x - x, b = R.z - z, k = clamp(((px - x) * a + (pz - z) * b) / (a * a + b * b)); return Math.hypot(px - x - a * k, pz - z - b * k); }; let mel = null, nota = 1e9;
    for (const D of [D0, D0 * .8, D0 * .62]) for (const h of [.05, .5]) for (const a of ANG) for (const s of a ? [1, -1] : [1]) {
      const w = base + a * s, x = R.x + Math.sin(w) * D, z = R.z + Math.cos(w) * D, y = Math.max(R.y + h, T.altura(x, z) + .45, J.agua(x, z) + .5); let n = Math.abs(a - .58) * 1.1 + (D0 - D) * .7 + (y - R.y) * .9 + Math.abs(dAng(w, atual)) * .2 - dia * (Math.sin(w) * sol.x + Math.cos(w) * sol.z); if (n >= nota) continue;
      if (!q.teo) { const d = vao(tx, tz, x, z); if (d < .62) n += (.62 - d) * 24; if (Math.hypot(tx - x, tz - z) < .8) n += 3; }
      for (const o of outros) { const d = vao(o.pos.x, o.pos.z, x, z); if (d < .7) n += (.7 - d) * (o.povo ? 4 : 22) + (o.povo ? .3 : 1); }
      for (let k = 0; k < 14 && n < nota; k++) { const f = k / 14, px = x + (R.x - x) * f, py = y + (R.y - y) * f, pz = z + (R.z - z) * f, g = k ? .1 : .28; if (py < T.altura(px, pz) + .15) n += 12; for (const o of C.perto(px, pz)) if (!donos.has(o) && py > o.y0 && py < o.y1 + .08 && J.dentro(o, px, pz, g)) { n += 30; break; } for (const o of arv) if (py > o[3] && py < o[4] && Math.hypot(px - o[0], pz - o[1]) < o[2] + g) n += 9; }
      if (n < nota) { nota = n; mel = { x, y, z, a: a * s }; }
    }
    const lx = -(R.z - mel.z), lz = R.x - mel.x, lado = (tx - R.x) * lx + (tz - R.z) * lz > 0 ? -1 : 1; c.fala = { quem: q, rosto, olho: V(mel.x, mel.y, mel.z), fov: 36, x: q.teo ? 0 : asp < 1 ? .1 * lado : .16 * lado, ny: this.miraFala(), nota, a: mel.a }; J.livreMao = 1; return c.fala;
  },
  // altura do rosto na tela (de -1 a 1): o meio do espaço que a caixa de fala deixa livre
  miraFala() { const a = this.ui.topoFala?.() ?? innerHeight * .7; return clamp(1 - 2 * Math.max(a * .46, 58) / innerHeight, .06, .5); },
  // chamado a cada frase nova: acha quem está falando, escolhe o gesto e, se ninguém montou a cena, monta a câmera
  aoLinha(f) {
    const q = this.quem(f.nome), J = this.jog, c = J.cam, a = this.falante; if (a) a.p.diz = 0; J.fala = false; const aqui = q && (q.teo || (q.p.g.visible && q.p.g.position.distanceTo(J.p.g.position) < 9)); this.falante = aqui ? q : null; if (aqui) q.p.gesto = gesto(f.txt);
    if (this.cena_ || (c.fala && !c.fala.olho)) return; if (!aqui) { if (c.fala) this.fimFala(); } else if (c.fala?.quem !== q) this.filma(q);
  },
  fimFala() { const J = this.jog; if (this.falante) this.falante.p.diz = 0; this.falante = null; J.fala = false; J.livreMao = 0; if (J.cam.fala?.olho) J.cam.fala = null; if (this.desf) { this.posf.u.foco.value = 0; this.desf = 0; } },
  // a cada passo do jogo: boca de quem fala, Téo a um braço de distância, mira fora da caixa de fala e fundo desfocado
  abreRoda(dt) {
    const J = this.jog, f = J.cam.fala?.olho ? J.cam.fala : null, fl = this.ui.fl, q = this.falante; LIVRA.uLiv.value.set(0, 0); if (q) { const d = !!fl && !fl.pronta; if (q.teo) J.fala = d; else q.p.diz = d ? 1 : 0; }
    if (!f && !q) return; if (fl) this.tFala = 0; else if ((this.tFala = (this.tFala || 0) + dt) > .3 && !(f && f.quem.falando)) return this.fimFala(); if (!f) return;
    if ((this.tMira = (this.tMira || 0) - dt) < 0) { this.tMira = .2; f.ny = this.miraFala(); }
    if (!f.quem.teo && J.modo === 'chao' && (f.t || 0) < .9) { const x = J.pos.x - f.quem.pos.x, z = J.pos.z - f.quem.pos.z, d = Math.hypot(x, z); if (d > .1 && d < 1.35) { J.vel.x = x / d * 2.6; J.vel.z = z / d * 2.6; } }
    if (this.posf?.ao && f.d && J.cam.mi > .55) { this.desf = 1; this.posf.u.foco.value = f.d; }
  },
};
// com a tela em pé, a lente das cenas de cinema também abre
export const emPe = P => { const cena = P.camCena; P.camCena = function (cam, dt) { const r = cena.call(this, cam, dt); if (r && cam.aspect < 1) { cam.fov = fovRet(cam.fov, cam.aspect); cam.updateProjectionMatrix(); } return r; }; };
