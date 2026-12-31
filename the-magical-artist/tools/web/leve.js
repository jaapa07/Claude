// Memória: o Safari (e PCs fracos) derruba a página que passa do limite. Três economias, ligadas ANTES de criar o Engine.
// 1) O motor prepara cada efeito em cinco versões, e quatro (as "de fábrica", com reflexo do céu) este jogo nunca desenha: viram um efeito vazio.
{
  const P = WebGL2RenderingContext.prototype, fonte = P.shaderSource, tipo = new WeakMap(), cria = P.createShader;
  P.createShader = function (t) { const s = cria.call(this, t); if (s) tipo.set(s, t); return s; };
  window.efeitosVazios = 0;
  P.shaderSource = function (s, t) {
    if (t.includes('#define USE_RADIANCE_MAP\n') && t.includes('#define BASE_PASS')) { window.efeitosVazios++; t = tipo.get(s) === this.VERTEX_SHADER ? '#version 300 es\nvoid main(){gl_Position=vec4(2.);}' : '#version 300 es\nprecision lowp float;\nout vec4 c;\nvoid main(){c=vec4(0.);}'; }
    return fonte.call(this, s, t);
  };
}
// 2) As músicas: quem toca é o navegador, aos poucos, em vez de abrir cada uma inteira na memória (20 MB por minuto).
window.tmaMusica = (() => {
  let ctx = null, i = 0, geral = 1, atual = ''; const som = [], arq = () => window.tmaMusicas || {};
  const nada = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=', poe = (s, v, seg) => { const g = s.g.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + Math.max(seg, .02)); };
  const anda = a => { const p = a.play(); if (p) p.catch(() => {}); }, acorda = () => { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); };
  document.addEventListener('visibilitychange', () => { for (const s of som) if (document.hidden) s.a.pause(); else if (s.nome) anda(s.a); acorda(); });
  addEventListener('pointerdown', () => { acorda(); for (const s of som) if (s.nome && s.a.paused) anda(s.a); }, true);
  return {
    abre() {                                                                // no toque em "Jogar": o celular só libera som nessa hora
      if (ctx) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); const saida = ctx.createGain(); saida.connect(ctx.destination); this.saida = saida;
      for (let k = 0; k < 2; k++) { const a = new Audio(nada); a.loop = true; a.preload = 'auto'; const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(a).connect(g); g.connect(saida); som.push({ a, g, nome: '' }); anda(a); } acorda();
    },
    toca(nome, seg, vol) {
      if (!ctx) return; const v = som[i]; if (v.nome) { v.nome = ''; poe(v, 0, seg); const a = v.a; clearTimeout(v.fim); v.fim = setTimeout(() => { if (!v.nome) a.pause(); }, seg * 1000 + 60); }
      atual = nome; if (!nome || !arq()[nome]) return; i = 1 - i; const n = som[i]; clearTimeout(n.fim); n.nome = nome; n.a.src = arq()[nome]; n.a.loop = true; n.g.gain.cancelScheduledValues(0); n.g.gain.value = 0; poe(n, vol, seg * .8); if (!document.hidden) anda(n.a);
    },
    volume(v, seg) { if (ctx && som[i].nome) poe(som[i], v, seg); },
    geral(v) { geral = v; if (this.saida) this.saida.gain.value = v; },
    seg() { return som.length && som[i].nome ? som[i].a.currentTime : 0; }
  };
})();
// 3) Os efeitos sonoros: o motor guarda para sempre um decodificador (120 KB) a cada som que toca, uns 60 MB por minuto de luta, e copia o som inteiro duas vezes.
// Aqui quem toca é a página, com o som que o motor já decodificou (window.tmaMotor, exposto por monta.py) e no mesmo canal de volume. São 14 vozes: a mais velha dá lugar à nova.
window.tmaSom = (() => {
  const vozes = Array(14).fill(null); let i = 0;
  return {
    pode: () => !!(window.tmaMotor && tmaMotor.Sample && tmaMotor.Bus && tmaMotor.samples),
    toca(id, vol, tom, canal) {
      const s = tmaMotor.Sample.getSampleOrNull(id), b = tmaMotor.Bus.getBusOrNull(canal), ctx = tmaMotor.ctx; if (!s || !b) return;
      const k = i; i = (i + 1) % vozes.length; if (vozes[k]) vozes[k].stop();
      const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = s._audioBuffer; f.playbackRate.value = tom; g.gain.value = vol; f.connect(g); g.connect(b.getInputNode()); vozes[k] = f;
      f.onended = () => { f.disconnect(); g.disconnect(); if (vozes[k] === f) vozes[k] = null; }; f.start();
    }
  };
})();
