// Joga trechos de verdade e confere as regras. Uso: node testes/partida.js [pasta para fotos]
const { chromium } = require('playwright'), path = require('path'), fotos = process.argv[2];
const URL = 'file://' + path.resolve(__dirname, '../index.html'); let falhas = 0;
const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok   ' : 'FALHA', n, x); };
const pronta = async (b, op = {}) => { const p = await (await b.newContext(op)).newPage(); p.on('pageerror', e => ok('erro na página: ' + e.message, false)); await p.goto(URL); await p.waitForTimeout(300); return p; };
// Congela o laço da tela e avança a simulação à mão.
const manual = p => p.evaluate(() => { quadro = () => {}; botaoSom(); window.anda = (seg, i = {}) => { for (let k = 0; k < seg * 120; k++) { solta_(); Object.assign(seguro, i); if (!k) for (const a in i) apertou[a] = true; if (modo === 'jogo') passo(PASSO); } solta_(); }; window.poe = (s, x, y) => { entra(s, Object.keys(SALAS[s].portas)[0]); j.x = x * T; j.y = y * T - j.h; j.sentado = false; }; });

const TESTES = {
  async teclado(b) {
    const p = await pronta(b, { viewport: { width: 1000, height: 625 } }); await p.click('#novo'); await p.waitForTimeout(200);
    const x0 = await p.evaluate(() => j.x); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(500); await p.keyboard.up('ArrowRight'); ok('andar', await p.evaluate(x => j.x - x > 60, x0));
    await p.waitForTimeout(150); await p.keyboard.down('KeyZ'); await p.waitForTimeout(120); ok('pular', await p.evaluate(() => j.vy < 0 && !j.noChao)); await p.keyboard.up('KeyZ'); await p.waitForTimeout(500);
    await p.evaluate(() => { j.x = 8.2 * T; j.y = 13 * T - j.h; j.face = 1; }); await p.waitForTimeout(60); await p.keyboard.press('KeyX'); await p.waitForTimeout(1300); ok('pote quebra e rende búzios', await p.evaluate(() => dados.buzios === 3), await p.evaluate(() => dados.buzios));
    await p.keyboard.press('KeyM'); ok('mapa abre', await p.evaluate(() => modo === 'mapa')); await p.keyboard.press('KeyM');
    await p.keyboard.press('Escape'); ok('pausa', await p.isVisible('#pausa')); await p.keyboard.press('Escape'); ok('volta', await p.evaluate(() => modo === 'jogo'));
    await p.evaluate(() => { entra('largo', null, true); dados.buzios = 31; j.x = 24 * T; j.sentado = false; }); await p.waitForTimeout(150); await p.keyboard.press('ArrowUp'); ok('Zefa fala', await p.isVisible('#fala')); if (fotos) await p.screenshot({ path: fotos + '/01.png' });
    for (let k = 0; k < 4; k++) await p.keyboard.press('KeyX'); await p.waitForTimeout(60); if (fotos) await p.screenshot({ path: fotos + '/02.png' }); await p.keyboard.press('Enter'); await p.waitForTimeout(60); ok('compra a fita', await p.evaluate(() => dados.fita && dados.buzios === 1 && modo === 'jogo'));
    await p.evaluate(() => { j.x = 18 * T; }); await p.waitForTimeout(100); await p.keyboard.press('ArrowUp'); ok('descansa e salva', await p.evaluate(() => j.sentado && ler().sala === 'largo' && ler().fita));
    await p.reload(); await p.waitForTimeout(300); ok('Continuar aparece', await p.isVisible('#continuar')); await p.click('#continuar'); await p.waitForTimeout(100); ok('continua no banco', await p.evaluate(() => sala.id === 'largo' && dados.fita));
  },
  async regras(b) {
    const p = await pronta(b); await p.click('#novo'); await manual(p);
    const r = await p.evaluate(() => {
      const o = {}; poe('oficina', 22.6, 21); anda(.1); anda(.02, { cima: 1 }); o.poder = dados.poder; while (modo === 'fala') avanca();
      poe('oficina', 9, 5); anda(.1); anda(.05, { esq: 1, repique: 1 }); anda(.5, { esq: 1 }); o.taipaQuebra = tile(SALAS.oficina, 7, 3) === '.' && tile(SALAS.oficina, 6, 2) === '.'; o.taipaSalva = dados.taipas.length === 6;
      anda(1.6, { esq: 1 }); o.atalho = sala.id;
      poe('barro', 32, 16); const v = j.vida; j.seguro = { x: 25 * T, y: 15 * T - 28 }; anda(1); o.cacos = j.vida === v - 1 && j.y < 15 * T;
      poe('barro', 32.5, 13); inimigos = []; let q = 0; for (let k = 0; k < 5; k++) { let g = 0; while (j.vy < 100 && g++ < 200) anda(1 / 120); while (j.vy >= 0 && g++ < 400 && j.vida === v - 1) anda(1 / 120, j.y > 15.3 * T ? { baixo: 1, golpe: 1 } : { baixo: 1 }); if (j.vy < -300) q++; } o.quica = q;
      dados.buzios = 12; j.vida = 1; j.tInv = 0; poe('largo', 40, 15); j.seguro = { x: j.x, y: j.y }; j.vida = 1; j.tInv = 0; feridoPor(0); o.eco = dados.eco?.v; o.zerou = dados.buzios; anda(2.4); o.renasce = sala.id + j.vida; 
      poe('largo', 40, 15); const e = inimigos.find(e => e.tipo === 'eco'); o.ecoLa = !!e; j.tInv = 99; for (let k = 0; k < 12 && dados.eco; k++) { j.x = e.x - 34; j.y = e.y; j.face = 1; j.vy = 0; anda(.4, { golpe: 1 }); } o.recupera = dados.buzios >= 12;
      j.eco = 9; j.vida = 2; inimigos = []; poe('largo', 21, 15); inimigos = []; j.vida = 2; j.eco = 9; anda(3, { eco: 1 }); o.cura = [j.vida, j.eco].join();
      poe('barro', 3.5, 15); anda(.1); const m = dados.vidaMax; j.x = 5 * T; anda(.02, { cima: 1 }); o.vidaExtra = dados.vidaMax === m + 1;
      j.eco = 3; poe('barro', 20, 15); j.eco = 3; const c = inimigos.find(e => e.tipo === 'carranca' && e.x < 30 * T); j.tInv = 99; const vv = c.vida; j.face = 1; anda(.05, { eco: 1 }); anda(.5); o.onda = vv - c.vida;
      const vistos = new Set(); for (let k = 0; k < 900; k++) { j.x = 27 * T - (k > 500 ? 300 : 0); j.y = 15 * T - 28; j.tInv = 9; anda(1 / 60); vistos.add(c.estado); } o.carranca = [...vistos].join(' ');
      return o;
    });
    for (const [n, v, t] of [['pega o repique', r.poder === true], ['repique quebra a taipa', r.taipaQuebra && r.taipaSalva], ['atalho volta ao largo', r.atalho === 'largo', r.atalho], ['cacos ferem e devolvem ao chão', r.cacos], ['golpe para baixo quica', r.quica >= 4, r.quica], ['queda deixa eco com 12', r.eco === 12 && r.zerou === 0], ['renasce com vida cheia', r.renasce === 'poco5', r.renasce], ['recupera os búzios', r.ecoLa && r.recupera], ['cura gasta eco', r.cura === '5,0', r.cura], ['vida extra', r.vidaExtra], ['onda tira 3', r.onda === 3, r.onda], ['carranca passa pelos estados', /aviso/.test(r.carranca) && /investida/.test(r.carranca), r.carranca]]) ok(n, v, t ?? '');
  },
  async chefe(b) {
    const p = await pronta(b); await p.click('#novo'); await manual(p);
    const r = await p.evaluate(() => {
      dados.poder = true; const res = [], est = {}; const t0 = performance.now();
      for (let n = 0; n < 14 && performance.now() - t0 < 30000; n++) {
        dados.chefe = false; mortos.clear(); dados.vidaMax = 5; j = novoJogador(); j.poder = true; entra('nave', 'G'); const e = inimigos[0]; let t = 0;
        // Robô mediano: reage com 0,2 s de atraso, ataca de perto, pula varrida e onda de choque.
        const mem = []; while (t < 200 && j.vida > 0 && !dados.chefe) {
          est[e.estado] = (est[e.estado] || 0) + 1; mem.push({ e: e.estado, x: cx(e), t: tiros.map(q => ({ ...q })) }); const v = mem.length > 12 ? mem.shift() : mem[0], i = {}, dx = v.x - cx(j), d = Math.abs(dx), lado = dx > 0 ? 'dir' : 'esq', foge = dx > 0 ? 'esq' : 'dir';
          const choque = v.t.find(q => q.tipo === 'choque' && Math.sign(q.vx) === Math.sign(cx(j) - q.x) && Math.abs(q.x - cx(j)) < 100), gota = tiros.find(q => q.tipo === 'sino' && Math.abs(cx(q) - cx(j)) < 30 && q.espera < .35);
          if (gota) i[cx(gota) > cx(j) ? 'esq' : 'dir'] = 1; else if (choque || v.e === 'varre' && d < 230 || v.e === 'preparaVarre' && d < 230) { i.pulo = 1; i[v.e === 'preparaVarre' ? foge : lado] = 1; }
          else if (v.e === 'salto') i[foge] = 1; else if (j.eco >= 3 && j.vida <= 3 && (v.e === 'tonto' || d > 260 && !v.t.length)) { i.eco = 1; if (j.curando || j.tEco > 0) { } else apertou.eco = true; }
          else if (d > 66) i[lado] = 1; else if (d < 46) i[foge] = 1; else if (j.tRecGolpe <= 0) { j.face = Math.sign(dx); apertou.golpe = true; }
          for (const k in seguro) delete seguro[k]; if (i.pulo && j.noChao) apertou.pulo = true; Object.assign(seguro, i); passo(PASSO); passo(PASSO); t += 2 * PASSO;
        }
        res.push({ venceu: !!dados.chefe, t: Math.round(t), vida: j.vida, resta: e.vida });
      }
      return { res, est: Object.keys(est) };
    });
    const v = r.res.filter(x => x.venceu); ok('chefe usa todos os estados', ['preparaSalto', 'salto', 'esmaga', 'varre', 'chuva', 'tonto', 'ruge', 'cai'].every(k => r.est.includes(k)), r.est.join(' '));
    ok('chefe pode ser vencido', v.length > 0, `robô venceu ${v.length} de ${r.res.length}; luta de ${Math.min(...v.map(x => x.t))} a ${Math.max(...v.map(x => x.t))} s`); console.log('     vida que sobrou no chefe nas derrotas:', r.res.filter(x => !x.venceu).map(x => x.resta).join(' '));
    const fim = await p.evaluate(() => { dados.chefe = true; dados.tempo = 754; mortos.clear(); j = novoJogador(); entra('nave', 'G'); j.x = 16 * T; anda(.1); anda(.02, { cima: 1 }); return modo; }); await p.waitForTimeout(2800); ok('final aparece', fim === 'fim' && await p.isVisible('#fim'), await p.textContent('#fim-tudo')); if (fotos) await p.screenshot({ path: fotos + '/09.png' });
  },
  async telas(b) {
    if (!fotos) return; const { devices } = require('playwright');
    const cena = async (p, s, x, y, f, extra) => { await p.evaluate(([s, x, y, extra]) => { dados.poder = false; entra(s, Object.keys(SALAS[s].portas)[0]); j.x = x * T; j.y = y * T - j.h; j.face = 1; j.tInv = 0; prendeFita(); miraCam(1); cartela = null; if (extra) eval(extra); }, [s, x, y, extra]); await p.waitForTimeout(f[1]); await p.screenshot({ path: `${fotos}/${f[0]}.png` }); };
    const p = await pronta(b, { viewport: { width: 1000, height: 625 } }); await p.click('#novo');
    await cena(p, 'oficina', 22.6, 21, ['03', 250]); await cena(p, 'barro', 21, 15, ['04', 700], 'estados=true; j.tInv=9');
    await cena(p, 'nave', 18, 10, ['05', 60], "estados=false; inimigos[0].fase=1; inimigos[0].abalo=0; j.tInv=.01; sala.trancada=true; muda(inimigos[0],'varre'); inimigos[0].tEst=.25; congela=9; seguro.pulo=apertou.pulo=true"); await cena(p, 'nave', 12, 12, ['06', 950], "congela=0; j.tInv=.01; inimigos[0].fase=2; inimigos[0].abalo=0; muda(inimigos[0],'chuva')");
    await cena(p, 'adro', 19.5, 13, ['07', 40], "inimigos=[]; dados.vistas=Object.keys(SALAS); dados.mapa=['poco','largo','ladeira','barro','oficina']; dados.eco={sala:'barro',x:900,y:400,v:5}"); await p.keyboard.press('KeyM'); await p.waitForTimeout(80); await p.screenshot({ path: fotos + '/08.png' });
    for (const [n, d] of [['cel1', 'iPhone 13'], ['cel2', 'iPhone 13 landscape']]) { const q = await pronta(b, devices[d]); await q.screenshot({ path: `${fotos}/${n}a.png` }); await q.tap('#novo'); await q.waitForTimeout(500); await q.screenshot({ path: `${fotos}/${n}.png` }); ok(n + ' sem rolagem lateral', await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
    const r = await pronta(b, { viewport: { width: 700, height: 800 } }); await r.screenshot({ path: fotos + '/estreita.png' });
  },
};
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(TESTES).map(([n, f]) => f(b).catch(e => ok(n + ': ' + e.message.split('\n')[0], false)))); await b.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0); })();
