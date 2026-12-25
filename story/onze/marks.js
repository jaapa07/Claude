// marks.js: narration timing -> the moments of the film (used by film.html and by audio.py)
(function (g) {
  const L = g.TIMING.lines, nz = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const w = (s, i, d = 0) => { const q = L[i].words.find(x => nz(x.w) === nz(s)); if (!q) throw new Error(s + '@' + i); return +(q.s + d).toFixed(3); };
  const a = i => L[i].start, b = i => L[i].end;
  const M = { a, b, w, TOTAL: 60 };
  M.mon = w('Um', 0, -0.12); M.nin = w('E', 0, -0.15);
  M.brasa = a(1) - 0.2; M.grito = a(2) - 0.12; M.salto = b(2) + 0.05; M.tapa = M.salto + 0.55; M.cova = a(3) - 0.22;
  M.raio = a(4) - 0.15; M.raioH = w('raio', 4, 0.05); M.gelo = w('gelo', 4, -0.42); M.geloH = w('gelo', 4, 0.05); M.noite = w('noite', 4, -0.42); M.noiteH = w('noite', 4, 0.05);
  M.six = a(5) - 0.12; M.caidos = w('E', 5, -0.12); M.maior = w('maior', 5);
  M.espera = a(6) - 0.25; M.cabelo = w('Esse', 6, -0.12); M.meu = w('meu', 6, -0.05);
  M.longe = a(7) - 0.2; M.sombras = w('Ele', 7, -0.1);
  M.brilho = a(8) - 0.15; M.levanta = a(9) - 0.2; M.junto = w('Todo', 9, -0.15);
  M.luzes = a(10) - 0.2; M.apagou = w('E', 10, -0.12);
  M.golpe = b(10) + 0.25; M.fim = a(11) - 0.25; M.boom = M.fim - 2.0; M.posso = a(12) - 0.2; M.card = b(12) + 0.45;
  const st = (M.caidos - M.six) / 6; M.hits6 = [0, 1, 2, 3, 4, 5].map(i => +(M.six + i * st).toFixed(3));
  const gp = M.boom - M.golpe, f = gp * 0.42 / 11; M.faces = [...Array(11)].map((_, i) => +(M.golpe + i * f).toFixed(3)); M.raios = +(M.golpe + gp * 0.42).toFixed(3);
  g.MARKS = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
