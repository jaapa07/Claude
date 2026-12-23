// As três fases. Cada chamada anda com um cursor: chao() e vao() avançam, o resto é relativo a ele.
(function (root) {
'use strict';
const { Fase } = root.Sim;

function mata() {
  const f = Fase({ id: 'mata', nome: 'Mata Dourada', curva: s => .55 * Math.sin(s / 42) + .28 * Math.sin(s / 23 + 1) });
  f.ir(-14, 0); f.chao(14); f.marco(1 - 1); f.dica(1, 'andar');
  f.linha(6, .8, 5); f.chao(20, 1, .5);
  f.dica(-6, 'pular'); f.vao(4); f.arco(-4.5, 1, 5, 1.6, 5);
  f.linha(3, .8, 4); f.bicho('salta', 10, 0, 2.2, 5); f.chao(16, 0, .4);
  f.sobe(2.2); f.dica(-6, 'rabo'); f.bicho('espinho', 7, 0, 1.6, 4); f.chao(13);
  // ponte de tábuas que caem
  for (let i = 0; i < 4; i++) { f.caixa(2 + i * 3, 0, 2.5, .4, 'cai'); f.luz(2 + i * 3, 1) } f.vao(13.2);
  f.marco(2); f.mola(9); f.linha(9, 3, 4, 0.001 + 0); f.arco(10, 5, 5, .8, 5); f.chao(12);
  f.sobe(5.2); f.chao(13, 0, .3); f.semente(-10.5, 6.6); f.caixa(-10.5, 5, 3, .5, 'tabua'); f.caixa(-6, 2.6, 3, .5, 'tabua');
  // planar
  f.dica(-5, 'planar'); f.arco(1, 2, 10, 1, 8); f.vao(11); f.sobe(-3);
  f.bicho('mumia', 8, 0, 2.4, 6); f.linha(4, .8, 6); f.chao(15, 0, .5);
  // flor-canhão: voa por fora do caminho e volta
  f.dica(-4, 'flor'); f.flor(1.5, 0, 40, 4, 7); f.chao(4); f.zona(-6, 38, 17, 1);
  for (let i = 1; i < 10; i++) { const u = i / 10; f.luz(-2.5 + 38.5 * u, 4 * u + 16.8 * u * (1 - u) + .7) }
  f.vao(30.5); f.sobe(4); f.chao(12); f.marco(-7);
  // muro duplo: pulo de parede
  f.dica(-4, 'parede'); f.chao(9); f.caixa(-3, 9.2, 1.6, 6.4, 'pedra'); f.linha(-.9, 2, 1); f.luz(-1, 4); f.luz(-1, 6);
  f.sobe(7); f.linha(3, .8, 4); f.chao(12); f.semente(-14.8, 4.6);
  f.trilho(.5, 2, 26, -5); f.caixa(-1, 1.2, 2, .4, 'tabua'); f.zona(-2, 28, 15); for (let i = 0; i < 8; i++) f.luz(3 + i * 3, 2.4 - i * .8);
  f.vao(27); f.sobe(-8); f.chao(16, -1); f.marco(-12); f.dica(-9, 'anubis'); f.bicho('anubis', -4, .1, 2, 4.6);
  // tábuas móveis e pêndulos
  f.caixa(4, .4, 3, .45, 'tabua', { mv: [0, 1.6, 4] }); f.caixa(9.5, 1.2, 3, .45, 'tabua', { mv: [1.4, 0, 4] }); f.arco(2, 2, 10, 1.4, 7); f.vao(14);
  f.pendulo(7, 7.5, 6.2, .9, 3.2); f.pendulo(14, 7.5, 6.2, .9, 3.2, .3); f.linha(5, .8, 9, 1.3); f.chao(20, 0, .2);
  f.espinho(-2, 0); f.vao(0); f.mola(-3.2, 0, 24); f.sobe(5.6); f.bicho('salta', 7, 0, 2, 4); f.bicho('escaravelho', 12, .3, 2, 4); f.chao(17, 0, .4);
  f.semente(-15, 5.4);
  f.vao(5); f.arco(-5.5, 1, 6, 1.6, 6); f.linha(3, .8, 7); f.bicho('mumia', 7, .1, 2, 5); f.bicho('escaravelho', 11, .6, 2, 3.6); f.chao(26, 1); f.fim(-10); f.chao(16);
  return f.L;
}
function usina() {
  const f = Fase({ id: 'usina', nome: 'Usina Muda', curva: s => .4 * Math.sin(s / 48 + 2) + .3 * Math.sin(s / 27) });
  f.ir(-14, 0); f.chao(14); f.marco(0); f.linha(7, .8, 4); f.bicho('draugr', 11, 0, 2.2, 5.6); f.chao(17);
  f.sobe(1.6); f.chao(7); f.sobe(1.6); f.linha(2, .8, 4); f.chao(9);
  f.vao(5); f.sobe(-2);
  // faróis: esconda-se atrás dos caixotes
  f.dica(-1, 'farol'); f.farol(14, 9, 7); f.abrigo(6, 9.4); f.abrigo(13.5, 17); f.abrigo(21, 24.4); f.linha(6.6, .8, 3, 1); f.linha(14.2, .8, 3, 1); f.linha(21.6, .8, 3, 1); f.chao(30);
  f.marco(-1.5); f.caixa(3, 1, 2.6, .45, 'metal', { mv: [0, 1.8, 4.4] }); f.caixa(8, 2.6, 2.6, .45, 'metal'); f.vao(11); f.luz(-3, 4); f.luz(-8, 3.4);
  f.sobe(3.2); f.prensa(7, 3, 4, 3.2); f.prensa(13, 3, 4, 3.2, .45); f.linha(5, .8, 10, 1.1); f.chao(20);
  f.semente(-1.2, -3.8); f.caixa(-.2 + 2, -4.8, 4, .5, 'metal');
  f.vao(7); f.marco(2); f.bicho('drone', 9, 0, 3, 4.4); f.linha(5, .8, 5); f.bicho('lobo', 9, 0, 3, 4.6, .5); f.chao(16);
  // poço: subir de parede em parede
  f.caixa(-1.2, 10.5, 1.6, 7.6, 'concreto'); f.luz(.6 - 0, 2.5); f.luz(.6, 5); f.luz(.6, 7.5); f.chao(3); f.sobe(9); f.chao(10); f.linha(-8, .8, 4); f.bicho('viking', -4, 0, 1.6, 4.4);
  f.semente(-15.2, 4.6); f.mola(-8.5, 0, 21);
  f.zona(-4, 40, 16); f.farol(9, 5, 5); f.farol(24, 6, 5.6, .4);
  f.caixa(3.5, 0, 3, .5, 'metal'); f.caixa(9, .8, 3.2, .5, 'metal'); f.abrigo(7.6, 10.4); f.caixa(14.5, 0, 3, .5, 'cai'); f.caixa(19.5, -.6, 3, .5, 'cai'); f.caixa(25, 0, 3.4, .5, 'metal'); f.arco(2, 1, 24, 1, 12); f.vao(29);
  f.marco(2); f.pendulo(8, 8, 6.7, 1, 3); f.pendulo(13.5, 8, 6.7, 1, 3, .5); f.pendulo(19, 8, 6.7, 1, 3); f.linha(6, .8, 12, 1.2); f.chao(25);
  f.trilho(0, 1.4, 30, -9); f.caixa(-1.2, .9, 1.8, .4, 'metal'); f.zona(-2, 30, 16); for (let i = 0; i < 8; i++) f.luz(3 + i * 3.4, 1.4 - i * 1.18); f.semente(16, .9);
  f.vao(31); f.sobe(-11.5); f.marco(3); f.farol(13, 8, 6); f.abrigo(8, 11); f.abrigo(16, 19); f.linha(8.5, .8, 3, 1); f.linha(16.5, .8, 3, 1); f.chao(24);
  f.prensa(4, 3, 4, 2.8); f.prensa(9, 3, 4, 2.8, .3); f.prensa(14, 3, 4, 2.8, .6); f.linha(3, .8, 11, 1.1); f.bicho('draugr', 18.6, 0, 1.2, 4); f.chao(32); f.fim(-10); f.chao(14);
  return f.L;
}
function cidade() {
  const f = Fase({ id: 'cidade', nome: 'Cidade Acesa', curva: s => .5 * Math.sin(s / 50) + .2 * Math.sin(s / 21 + 2) });
  f.ir(-14, 0); f.chao(14); f.marco(0); f.linha(6, .8, 8); f.bicho('lobo', 14, 0, 3, 4.4); f.chao(24);
  f.trilho(1, .3, 20, -2); f.linha(4, 1, 8, 1.9); f.zona(-2, 20, 15); f.vao(21); f.sobe(-3);
  f.bicho('drone', 8, 0, 3, 3.6); f.bicho('mumia', 14, 0, 2, 4.6, .5); f.linha(5, .8, 6, 1.4); f.chao(19);
  f.dica(-4, 'laser'); f.vao(4); f.laser(5, 0, 5, 2.4, .5); f.laser(9.5, 0, 5, 2.4, .5, .5); f.laser(14, 0, 5, 2.4, .5); f.linha(3, .8, 12, 1.1); f.chao(19);
  f.marco(-2); f.mola(1.5, -1.5, 25); f.caixa(1.5, -1.5, 2.4, .5, 'metal'); f.vao(3.4); f.sobe(5.4); f.chao(10); f.linha(-8, .8, 6);
  f.semente(-6, 7); f.caixa(-6, 5.6, 2.6, .5, 'neon'); f.caixa(-2, 2.8, 2.4, .5, 'neon');
  f.flor(1.2, 0, 46, 3, -9, 2); f.chao(4); f.zona(-4, 44, 17, 1); for (let i = 1; i < 12; i++) { const u = i / 12; f.luz(-2.8 + 44.8 * u, 3 * u + 16.8 * u * (1 - u) + .7) }
  f.vao(36); f.sobe(3); f.marco(6); f.bicho('anubis', 12, 0, 2.4, 3.8); f.chao(18);
  f.caixa(4, .8, 2.8, .45, 'neon', { mv: [0, 2, 3.4] }); f.caixa(10, 1.6, 2.8, .45, 'neon', { mv: [1.8, 0, 3.6] }); f.caixa(16, 1, 2.8, .45, 'neon', { mv: [0, 2, 3.4, .5] }); f.laser(13, 0, 9, 2.6, .4); f.arco(3, 2.4, 14, 1, 9); f.vao(20);
  f.sobe(1); f.marco(2); f.chao(8); f.caixa(-2.6, 9.6, 1.6, 7, 'concreto'); f.luz(-.9, 3); f.luz(-.9, 5); f.luz(-.9, 7); f.sobe(8); f.chao(9);
  f.semente(-11.6, 4.4);
  f.trilho(.5, .8, 22, -5); f.trilho(26, -4.4, 48, -10); f.zona(-2, 50, 16); f.linha(4, .6, 6, 0.001 + 2.6); for (let i = 0; i < 6; i++) f.luz(28 + i * 3.2, -3.6 - i * .8); f.semente(24, -.4);
  f.vao(50); f.sobe(-13); f.marco(2); f.linha(4, .8, 6); f.bicho('viking', 9, 0, 2, 4); f.bicho('escaravelho', 14, .4, 2.5, 3.2); f.chao(20);
  f.vao(5); f.marco(1.5); f.L.chefe = { s0: f.c + 2, s1: f.c + 26, y: f.h }; f.zona(1, 28, 16.5, 1.6); f.chao(28); f.chao(18); f.fim(-13);
  return f.L;
}
root.Fases = [mata, usina, cidade];
})(typeof window === 'undefined' ? globalThis : window);
