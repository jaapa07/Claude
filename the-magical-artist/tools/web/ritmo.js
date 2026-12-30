// O ritmo da página: segura 30 quadros firmes quando o aparelho não dá 60, baixa a resolução aos poucos e, com #fps no endereço, mostra e anota as travadas.
// Chamar ANTES de criar o Engine:  const ritmo = window.ritmo({ tela, mede, niveis: { quantos, qual: () => nivel, muda: n => { nivel = n; mede(); } }, toque });
// e, quando a capa sair:  ritmo.comeca();
window.ritmo = ({ tela, mede, niveis, toque }) => {
  const quadro = window.requestAnimationFrame.bind(window), ver = /fps/.test(location.hash), agora = () => performance.now();
  let teto = !!toque, ultimo = 0, valendo = 0, n = 0, soma = 0, ruins = 0, trabalho = 0, antes = 0, efeitos = 0, pinturas = 0, placar = null; const piores = []; let linhas = 0;
  // Conta o que foi preparado em cada quadro: é o que mais trava um celular.
  if (ver) { const P = WebGL2RenderingContext.prototype, conta = (k, f) => { const o = P[k]; P[k] = function (...a) { f(); return o.apply(this, a); }; }; conta('linkProgram', () => efeitos++); conta('texImage2D', () => pinturas++); conta('compressedTexImage2D', () => pinturas++); }

  window.requestAnimationFrame = f => quadro(function vez(t) {
    if (t - ultimo < (teto ? 26 : 12)) return quadro(vez);                  // celular: 30 quadros firmes, para não esquentar nem gastar bateria; PC: telas de 120 e 144 não trabalham em dobro
    const vao = ultimo ? t - ultimo : 0; ultimo = t; if (valendo && !document.hidden) olha(t, vao);
    efeitos = pinturas = 0; const a = agora(); f(t); trabalho = agora() - a; antes = efeitos * 1000 + pinturas; window.jogoAntes = window.jogoAgora;
  });

  function olha(t, vao) {
    if (t < valendo || vao > 3000 || window.jogoAquecido === false) { n = soma = 0; return; }      // no menu, enquanto prepara os efeitos, não vale medir
    if (ver && vao > 90) anota(vao);
    n++; soma += Math.min(vao, 60);                                         // uma travada sozinha não conta como aparelho fraco
    if (soma < 2000) return;
    const fps = n * 1000 / soma, meta = teto ? 26.5 : 52; n = soma = 0; ruins = fps < meta && (teto || Math.abs(fps - 30) > .8) ? ruins + 1 : 0;      // 30 cravado sem o teto é o aparelho economizando bateria
    if (ruins > 1) {
      ruins = 0; const q = niveis.qual(), ultima = (niveis.fixo && niveis.fixo()) || q >= niveis.quantos - 1; valendo = t + 1500;
      if (!teto && (fps < 40 || ultima || q > 0)) teto = true; else if (!ultima) niveis.muda(q + 1);
    }
    if (placar) mostra(fps);
  }
  function anota(vao) {
    const e = Math.floor(antes / 1000), p = antes % 1000; linhas++;
    piores.push({ ms: Math.round(vao), cpu: Math.round(trabalho), e, p, que: window.jogoAntes || '', s: Math.round((agora() - inicio) / 1000) }); piores.sort((a, b) => b.ms - a.ms); piores.length = Math.min(piores.length, 7);
  }
  let inicio = 0; if (toque && niveis.qual() < 1) niveis.muda(1);          // no celular já começa um degrau abaixo, em vez de travar primeiro e baixar depois
  const mostra = fps => { placar.textContent = Math.round(fps) + ' quadros/s' + (teto ? ' (teto 30)' : '') + ' | ' + tela.width + 'x' + tela.height + ' | conta ' + trabalho.toFixed(0) + ' ms | travadas: ' + linhas + '\n' + piores.map(x => x.ms + ' ms aos ' + x.s + ' s' + (x.e ? ', ' + x.e + ' efeitos' : '') + (x.p ? ', ' + x.p + ' pinturas' : '') + (x.cpu > x.ms * .6 ? ', conta' : '') + ' | ' + x.que).join('\n'); };
  return {
    piores,
    comeca() {
      inicio = agora(); valendo = inicio + 4000;
      if (!ver) return; valendo = inicio + 300;
      placar = document.createElement('div'); placar.style.cssText = 'position:fixed;left:50%;top:2px;transform:translateX(-50%);z-index:9;font:10px/1.25 monospace;white-space:pre;color:#fff;background:#000a;padding:3px 8px;border-radius:6px;pointer-events:none'; document.body.append(placar);
    }
  };
};
