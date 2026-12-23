// As cinco fases. Cada chamada anda com um cursor: chao() e vao() avançam, o resto é relativo a ele.
(function (root) {
'use strict';
const { Fase } = root.Sim;

function mata() {
  const f = Fase({ id: 'mata', nome: 'Mata Dourada', historia: 'A luz sumiu do céu. Siga os vaga-lumes.', curva: s => .55 * Math.sin(s / 42) + .28 * Math.sin(s / 23 + 1) });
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
  const f = Fase({ id: 'usina', nome: 'Usina Muda', escuro: 1, historia: 'Aqui moem a luz roubada. Devolva a cor.', curva: s => .4 * Math.sin(s / 48 + 2) + .3 * Math.sin(s / 27) });
  f.ir(-14, 0); f.chao(14); f.marco(0); f.dica(1, 'chama'); f.linha(5, .8, 5); f.bicho('draugr', 12, 0, 2, 5.6); f.chao(17);
  f.sobe(1.6); f.chao(7); f.sobe(1.6); f.linha(1, .8, 5); f.chao(9);
  // primeira ponte de luz: sem clarão não há onde pisar
  f.dica(-5, 'clarao'); f.ponte(4.2, .2, 3); f.ponte(11, 1, 3); f.ponte(17.8, .6, 3); f.linha(3.6, 1.2, 2); f.linha(10.4, 2, 2); f.linha(17.2, 1.6, 2); f.zona(-3, 26, 16.5); f.vao(24); f.sobe(1); f.marco(1.6); f.chao(6, 0, 0, { liso: 1 });
  f.sobe(-2.6);
  // faróis: esconda-se atrás dos caixotes
  f.dica(-1, 'farol'); f.farol(14, 9, 7); f.abrigo(6, 9.4); f.abrigo(13.5, 17); f.abrigo(21, 24.4); f.linha(6.6, .8, 3, 1); f.linha(14.2, .8, 3, 1); f.linha(21.6, .8, 3, 1); f.chao(30);
  f.marco(-1.5); f.caixa(3, 1, 2.6, .45, 'metal', { mv: [0, 1.8, 4.4] }); f.caixa(8, 2.6, 2.6, .45, 'metal'); f.vao(11); f.luz(-3, 4); f.luz(-8, 3.4);
  f.sobe(3.2); f.prensa(7, 3, 4, 3.2); f.prensa(13, 3, 4, 3.2, .45); f.linha(5, .8, 10, 1.1); f.chao(20); f.dica(0, 'porta'); f.linha(1, .8, 3); f.porta(6.5); f.chao(10);
  f.semente(-1.2, -3.8); f.caixa(-.2 + 2, -4.8, 4, .5, 'metal');
  f.vao(7); f.marco(2); f.bicho('drone', 9, 0, 3, 4.4); f.linha(5, .8, 5); f.bicho('lobo', 9, 0, 3, 4.6, .5); f.chao(16);
  // poço: subir de parede em parede
  f.caixa(-1.2, 10.5, 1.6, 7.6, 'concreto'); f.luz(.6 - 0, 2.5); f.luz(.6, 5); f.luz(.6, 7.5); f.chao(3); f.sobe(9); f.chao(10); f.dica(-9, 'gela'); f.linha(-8, .8, 4); f.bicho('viking', -4, 0, 1.6, 4.4);
  f.semente(-15.2, 4.6); f.mola(-8.5, 0, 21);
  f.zona(-4, 40, 16); f.farol(9, 5, 5); f.farol(24, 6, 5.6, .4);
  f.caixa(3.5, 0, 3, .5, 'metal'); f.caixa(9, .8, 3.2, .5, 'metal'); f.abrigo(7.6, 10.4); f.ponte(14.5, .2, 3); f.ponte(19.8, -.4, 3); f.caixa(25, 0, 3.4, .5, 'metal'); f.arco(2, 1, 24, 1, 12); f.vao(29);
  f.marco(2); f.pendulo(8, 8, 6.7, 1, 3); f.pendulo(13.5, 8, 6.7, 1, 3, .5); f.pendulo(19, 8, 6.7, 1, 3); f.linha(6, .8, 12, 1.2); f.chao(25);
  f.trilho(0, 1.4, 30, -9); f.caixa(-1.2, .9, 1.8, .4, 'metal'); f.zona(-2, 30, 16); for (let i = 0; i < 8; i++) f.luz(3 + i * 3.4, 1.4 - i * 1.18); f.semente(16, .9);
  f.vao(31); f.sobe(-11.5); f.marco(3); f.farol(13, 8, 6); f.abrigo(8, 11); f.abrigo(16, 19); f.linha(8.5, .8, 3, 1); f.linha(16.5, .8, 3, 1); f.chao(24);
  // o Breu vem atrás: o clarão abre caminho e empurra a escuridão
  f.marco(2); f.dica(3, 'breu'); f.caca(7, 100, 7, 15); f.zona(5, 100, 17, .5); f.linha(8, .8, 8, 1.3); f.chao(24);
  f.ponte(4.2, .2, 3); f.ponte(11, 1, 3); f.ponte(17.8, .4, 3); f.linha(3.6, 1.2, 2); f.linha(10.4, 2, 2); f.linha(17.2, 1.4, 2); f.vao(24);
  f.linha(2, .8, 7, 1.3); f.bicho('draugr', 7, 0, 2, 4.4); f.porta(16); f.chao(20, 0, 0, { liso: 1 });
  f.arco(-.5, 1, 6, 1.7, 5); f.vao(5); f.linha(2, .8, 6, 1.3); f.prensa(12, 3, 4, 2.6); f.chao(17);
  f.ponte(4, 1, 3); f.ponte(10.6, 2.2, 3); f.ponte(17.2, 3.2, 3); f.linha(3.4, 2, 2); f.linha(10, 3.2, 2); f.linha(16.6, 4.2, 2); f.vao(22); f.sobe(3.4); f.chao(16, 0, 0, { liso: 1 }); f.fim(-6); f.chao(16);
  return f.L;
}
function cidade() {
  const f = Fase({ id: 'cidade', nome: 'Cidade Acesa', historia: 'Ela brilha a noite toda porque comeu o sol.', curva: s => .5 * Math.sin(s / 50) + .2 * Math.sin(s / 21 + 2) });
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
  f.vao(5); f.marco(1.5); f.L.chefe = { tipo: 'engole', nome: 'Engole-Luz', s0: f.c + 2, s1: f.c + 26, y: f.h, hp: 6, golpes: ['soco', 'raio', 'chuva', 'soco', 'duplo', 'chuva'] }; f.zona(1, 28, 16.5, 1.6); f.chao(28); f.chao(18); f.fim(-13);
  return f.L;
}
function areias() {
  const f = Fase({ id: 'areias', nome: 'Areias de Rá', historia: 'Os guardas do templo acham que o caco é deles.', curva: s => .45 * Math.sin(s / 46 + .6) + .26 * Math.sin(s / 25) });
  f.ir(-14, 0); f.chao(14); f.marco(0); f.linha(5, 1, 5); f.bicho('mumia', 14, .2, 2.4, 6); f.chao(22, .6, 1.1);
  // areia movediça: atravesse pulando
  f.dica(-3, 'areia'); f.arco(.5, .8, 7, 1.3, 5); f.chao(8, 0, 0, { areia: 1 }); f.chao(5); f.arco(.5, .8, 9, 1.6, 6); f.chao(10, 0, 0, { areia: 1 });
  f.sobe(1.8); f.dica(-2, 'cobra'); f.bicho('cobra', 10, 0); f.linha(3, .8, 5); f.chao(14);
  for (let i = 0; i < 4; i++) { f.caixa(2.2 + i * 3.6, .3 + i * .8, 2.4, .5, 'cai'); f.luz(2.2 + i * 3.6, 1.4 + i * .8) } f.bicho('escaravelho', 8, 3.6, 3, 4); f.vao(16.4); f.sobe(3.2);
  f.semente(-6.6, 3.1);
  // corredor de fogo do templo
  f.marco(2); f.laser(6, 0, 3.6, 2.6, .48); f.laser(10.5, 0, 3.6, 2.6, .48, .35); f.laser(15, 0, 3.6, 2.6, .48, .7); f.linha(4, .8, 11, 1.15); f.bicho('anubis', 22, 0, 1.8, 4.6); f.chao(28);
  // perseguição: a bola do escaravelho gigante
  f.marco(3); f.caca(9, 92, 7.7); f.dica(8, 'caca'); f.zona(6, 92, 17.5, .6); f.linha(12, .8, 8, 1.3); f.chao(26, -1.5);
  f.arco(-.5, 1, 6, 1.7, 5); f.vao(5); f.linha(2, .8, 6, 1.3); f.chao(12, -.8);
  f.sobe(2); f.linha(2, .8, 4, 1.3); f.chao(9); f.mola(-1.4, 0, 20); f.arco(-1, 3, 8, 2, 6); f.vao(5.4); f.sobe(2.6); f.linha(3, .8, 5, 1.3); f.chao(13, -1);
  f.caixa(3.2, .2, 2.8, .5, 'cai'); f.caixa(7.4, .2, 2.8, .5, 'cai'); f.arco(1, 1.4, 9, .8, 6); f.vao(10.6); f.linha(2, .8, 5, 1.3); f.chao(18, .4);
  // pirâmide por dentro: subida
  f.marco(-3); f.caixa(3, .4, 3, .5, 'pedra2', { mv: [0, 1.9, 4.2] }); f.caixa(8.4, 2.6, 3, .5, 'pedra2', { mv: [1.6, 0, 4.4] }); f.vao(12); f.sobe(4.4); f.bicho('cobra', 8.6, 0); f.chao(11);
  f.caixa(-1.4, 9.4, 1.6, 6.6, 'pedra'); f.luz(.5, 2.4); f.luz(.5, 4.6); f.luz(.5, 6.8); f.chao(3); f.sobe(7.4); f.bicho('escaravelho', 6, .4, 2.6, 3.8); f.bicho('mumia', 9, 0, 2, 5); f.linha(3, .8, 7); f.chao(13);
  f.semente(-15, 4.8);
  f.trilho(.6, 1.6, 34, -11); f.caixa(-1.1, 1, 2, .4, 'tabua'); f.zona(-2, 34, 17); for (let i = 0; i < 9; i++) f.luz(3.4 + i * 3.4, 1.5 - i * 1.28); f.semente(18, 1);
  f.vao(35); f.sobe(-13); f.marco(3); f.bicho('anubis', 11, 0, 2, 4.2); f.linha(5, .8, 7); f.chao(18);
  f.vao(4.6); f.marco(1.5); f.L.chefe = { tipo: 'chacal', nome: 'Colosso Chacal', s0: f.c + 2, s1: f.c + 25, y: f.h, hp: 3, golpes: ['soco', 'raio', 'chuva', 'soco', 'duplo'] }; f.zona(1, 27, 16.5, 1.6); f.chao(27); f.chao(16); f.fim(-11); f.chao(14);
  return f.L;
}
function fiorde() {
  const f = Fase({ id: 'fiorde', nome: 'Fiorde Gelado', historia: 'No norte o sol já demorava. Agora nem aparece.', curva: s => .42 * Math.sin(s / 52 + 3) + .28 * Math.sin(s / 26 + 1) });
  f.ir(-14, 0); f.chao(14); f.marco(0); f.linha(5, .9, 5); f.bicho('draugr', 13, 0, 2.2, 5.4); f.chao(20, .6, .7);
  f.dica(1, 'gelo'); f.linha(3, .8, 8, 1.4); f.bicho('lobo', 11, 0, 3, 4.6); f.chao(19, 0, 0, { gelo: 1 });
  f.vao(4.6); f.arco(-5, 1, 5.4, 1.7, 5); f.queda(5, 6.4, 3); f.queda(9, 6.4, 3, .33); f.queda(13, 6.4, 3, .66); f.linha(4, .8, 9, 1.2); f.chao(18, 0, 0, { gelo: 1 });
  // vento: a folha sobe o paredão
  f.dica(-4, 'vento'); f.chao(4); f.vento(-1, 6.4, -4, 13, 9); for (let i = 0; i < 6; i++) f.luz(2.6 + (i % 2) * 1.4, 1.6 + i * 2); f.vao(7); f.sobe(11); f.marco(2); f.semente(-4.4, 3.4);
  f.bicho('corvo', 10, 0, 3.4, 5); f.linha(4, .8, 6); f.chao(16, 0, .4);
  f.zona(-2, 40, 17, .8); f.vento(4, 10, -9, 4, 8); f.vento(17, 23, -9, 5, 8); f.arco(1, 1.6, 26, -.8, 12); f.bicho('corvo', 14, 2.2, 2.4, 4.4); f.vao(29); f.sobe(1); f.semente(-9.4, 4.4);
  f.marco(2); f.bicho('viking', 11, 0, 2.2, 5); f.dica(1, 'viking'); f.linha(4, .8, 5); f.chao(18);
  // barcos no fiorde
  f.sobe(-2.6); for (let i = 0; i < 4; i++) { f.caixa(4 + i * 6.6, 0, 4.4, .6, 'barco', { mv: [0, .55, 3.4, i * .27] }); f.linha(2.8 + i * 6.6, 1.1, 3, 1.1) } f.bicho('corvo', 14, .8, 5, 6); f.vao(27.6); f.sobe(1.4); f.queda(6, 6.4, 2.8); f.queda(10, 6.4, 2.8, .5); f.bicho('draugr', 14, 0, 1.6, 4.4); f.linha(4, .8, 8, 1.2); f.chao(19);
  f.caixa(-1.4, 9.2, 1.6, 6.4, 'pedra'); f.luz(.5, 2.4); f.luz(.5, 4.6); f.luz(.5, 6.6); f.chao(3); f.sobe(7.2); f.marco(2.5); f.semente(-7, 4.6);
  // avalanche morro abaixo
  f.caca(8, 104, 8); f.dica(7, 'caca'); f.zona(6, 104, 17.5, .4); f.linha(11, .8, 8, 1.4); f.chao(30, -5, 0, { gelo: 1 });
  f.arco(-.5, 1, 7, 1.6, 6); f.vao(5.6); f.sobe(-1.6); f.linha(3, .8, 7, 1.4); f.chao(20, -4, 0, { gelo: 1 });
  f.trilho(.6, 1, 21, -5); for (let i = 0; i < 6; i++) f.luz(3 + i * 3, 1.2 - i * .9); f.vao(22); f.sobe(-6.6); f.linha(3, .8, 5, 1.4); f.chao(12, -1.6, 0, { gelo: 1 });
  f.arco(-.5, 1, 6.4, 1.6, 6); f.vao(5); f.chao(20, -1, 0, { gelo: 1 });
  f.marco(-6); f.bicho('viking', 8, 0, 2, 4.4); f.bicho('lobo', 13, 0, 2.6, 4); f.linha(4, .8, 7); f.chao(20);
  f.vao(4.6); f.marco(1.5); f.L.chefe = { tipo: 'jotun', nome: 'Jotun, o Gigante', s0: f.c + 2, s1: f.c + 25, y: f.h, hp: 4, onda: 1, golpes: ['soco', 'chuva', 'soco', 'raio'] }; f.zona(1, 27, 16.5, 1.6); f.chao(27); f.chao(16); f.fim(-11); f.chao(14);
  return f.L;
}
root.Fases = [mata, areias, usina, fiorde, cidade];
})(typeof window === 'undefined' ? globalThis : window);
