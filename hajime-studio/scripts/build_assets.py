#!/usr/bin/env python3
"""Gera as imagens do catálogo a partir das imagens reais de cada jogo.

    python3 scripts/build_assets.py --src <pasta-de-origem> --fonts <pasta-com-Unbounded.ttf-e-Inter.ttf>

A pasta de origem tem as imagens tiradas dos repositórios (raw/<jogo>/...) e as capturas
feitas rodando os jogos no navegador (live/<jogo>/...). A lista SOURCES abaixo diz de onde
veio cada uma, que tipo de imagem é (captura de gameplay, tela do jogo ou arte do jogo) e
para que serve (banner, capa, miniatura, galeria). Nada aqui é gerado por IA: as capas e os
banners são recortes e composições dessas imagens.

Saída em assets/games/<id>/ e o índice data/media.json, que o site lê.
"""
import json, os, sys, argparse
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageEnhance

ap = argparse.ArgumentParser()
ap.add_argument('--src', required=True)
ap.add_argument('--fonts', required=True)
ap.add_argument('--only', nargs='*')
A = ap.parse_args()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'games')
GAMES = {g['id']: g for g in json.load(open(os.path.join(ROOT, 'data', 'games.json'), encoding='utf-8'))}

# kind: captura = gameplay real; tela = menu/título real do jogo; arte = arte original do repositório
# Cada item: (arquivo, kind, legenda, origem)
S = lambda f, k, cap, o: {'f': f, 'kind': k, 'cap': cap, 'from': o}
SOURCES = {
 'warrior': dict(
   banner=S('live/warrior/g3.png', 'captura', 'Capítulo 1: Auren no acampamento do Vale do Trigo', 'capturado rodando o jogo'),
   cover=S('live/warrior/t0.png', 'tela', 'Tela de abertura com o mapa do reino', 'capturado rodando o jogo'), focus=0.5,
   logo='raw/warrior/logo.png',
   gallery=[S('live/warrior/t0.png', 'tela', 'Tela de abertura com o mapa do reino', 'capturado rodando o jogo'),
            S('live/warrior/g0.png', 'captura', 'Conversa com Dona Cota no acampamento', 'capturado rodando o jogo'),
            S('live/warrior/g4.png', 'captura', 'Auren luta com javalis perto do trigal', 'capturado rodando o jogo'),
            S('live/warrior/g5.png', 'captura', 'Habilidade de Auren em ação', 'capturado rodando o jogo'),
            S('live/warrior/mob.png', 'captura', 'Jogo no celular, na horizontal, com os botões de toque', 'capturado rodando o jogo'),
            S('raw/warrior/compartilhar.jpg', 'arte', 'Logo do Warrior sobre o mapa do mundo', 'Warrior/arte/compartilhar.jpg')]),
 'god-fighters': dict(
   banner=S('live/god-fighters/c0.png', 'captura', 'Confusão com quatro lutadores numa arena de floresta', 'capturado rodando o jogo'),
   cover=S('live/god-fighters/t0.png', 'tela', 'Menu principal com o logo e os lutadores', 'capturado rodando o jogo'), focus=0.82,
   logo='raw/god-fighters/logo.png',
   gallery=[S('live/god-fighters/t0.png', 'tela', 'Menu principal', 'capturado rodando o jogo'),
            S('live/god-fighters/g0.png', 'captura', 'Duelo entre Brasa e Vó Zulmira', 'capturado rodando o jogo'),
            S('live/god-fighters/g4.png', 'captura', 'Golpe especial no duelo', 'capturado rodando o jogo'),
            S('live/god-fighters/c2.png', 'captura', 'Confusão com Brasa, Ísis, Loki e Mestre Trovoada', 'capturado rodando o jogo'),
            S('live/god-fighters/mob.png', 'captura', 'Luta no celular, na horizontal, com controles de toque', 'capturado rodando o jogo'),
            S('raw/god-fighters/capa.jpg', 'arte', 'Capa do jogo', 'god_fighters/capa.jpg')]),
 'trincheira-zero': dict(
   banner=S('live/trincheira-zero/g2.png', 'captura', 'Explosão no Mangue de Sal', 'capturado rodando o jogo'),
   cover=S('live/trincheira-zero/g1.png', 'captura', 'Começo da Missão 1, Mangue de Sal', 'capturado rodando o jogo'), focus=0.5,
   gallery=[S('live/trincheira-zero/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'),
            S('live/trincheira-zero/m1.png', 'tela', 'Escolha do modo de jogo', 'capturado rodando o jogo'),
            S('live/trincheira-zero/m2.png', 'tela', 'Escolha do soldado', 'capturado rodando o jogo'),
            S('live/trincheira-zero/g3.png', 'captura', 'Granada contra os inimigos no mangue', 'capturado rodando o jogo'),
            S('live/trincheira-zero/mob.png', 'captura', 'Modo Horda no celular, na horizontal, com controles de toque', 'capturado rodando o jogo')]),
 'rpg-arcano': dict(
   banner=S('live/rpg-arcano/t0.png', 'tela', 'Tela inicial: escolha da afinidade de origem', 'capturado rodando o jogo'),
   cover=S('live/rpg-arcano/g1.png', 'captura', 'O aprendiz na praça da vila', 'capturado rodando o jogo'), focus=0.42,
   gallery=[S('live/rpg-arcano/t0.png', 'tela', 'Escolha da afinidade de origem', 'capturado rodando o jogo'),
            S('live/rpg-arcano/g1.png', 'captura', 'Capítulo 1, O Primeiro Círculo, na praça da vila', 'capturado rodando o jogo'),
            S('live/rpg-arcano/g2.png', 'captura', 'Aprendiz de Fogo lança a Bola de Fogo', 'capturado rodando o jogo'),
            S('live/rpg-arcano/g3.png', 'captura', "Aprendiz de Água lança o Jato d'Água", 'capturado rodando o jogo'),
            S('live/rpg-arcano/m1.png', 'tela', 'O grimório, com magias, roda dos elementos e conquistas', 'capturado rodando o jogo'),
            S('live/rpg-arcano/mob.png', 'tela', 'Tela inicial no celular, na horizontal', 'capturado rodando o jogo')]),
 'explorer': dict(
   banner=S('live/explorer/g2.png', 'captura', 'Téo e Caramelo na Colina do Primeiro Vento', 'capturado rodando o jogo'),
   cover=S('live/explorer/g2.png', 'captura', 'Téo e Caramelo na Colina do Primeiro Vento', 'capturado rodando o jogo'), focus=0.47,
   gallery=[S('live/explorer/t0.png', 'tela', 'Tela de título: Campanha ou Ilha livre', 'capturado rodando o jogo'),
            S('live/explorer/g1.png', 'captura', 'O chafariz da Vila da Barra', 'capturado rodando o jogo'),
            S('live/explorer/g3.png', 'captura', 'Chegando ao Cata-vento do Sussurro, na serra', 'capturado rodando o jogo'),
            S('live/explorer/g4.png', 'captura', 'Nadando nos Lençóis Brancos', 'capturado rodando o jogo'),
            S('live/explorer/mapa.png', 'tela', 'O mapa ilustrado da ilha', 'capturado rodando o jogo'),
            S('live/explorer/mob.png', 'captura', 'Jogo no celular, na horizontal, com botões de toque', 'capturado rodando o jogo'),
            S('raw/explorer/teo.jpg', 'arte', 'Téo, o cavaleiro', 'MundoAberto/img/herois/teo.jpg')]),
 'mare-de-vidro': dict(
   banner=S('live/mare-de-vidro/g3.png', 'captura', 'Téo luta contra um Goblin Lanceiro e um lobo', 'capturado rodando o jogo'),
   cover=S('live/mare-de-vidro/g1.png', 'captura', 'A vila do farol, onde a história começa', 'capturado rodando o jogo'), focus=0.55,
   gallery=[S('live/mare-de-vidro/t0.png', 'tela', 'Tela de título com os quatro heróis', 'capturado rodando o jogo'),
            S('live/mare-de-vidro/g2.png', 'captura', 'A vila do farol vista de cima, na abertura', 'capturado rodando o jogo'),
            S('live/mare-de-vidro/g1.png', 'captura', 'Téo na vila, logo depois da abertura', 'capturado rodando o jogo'),
            S('live/mare-de-vidro/g4.png', 'captura', 'Luta lateral em tempo real', 'capturado rodando o jogo'),
            S('live/mare-de-vidro/mob.png', 'captura', 'Jogo no celular, na horizontal, com direcional e botões', 'capturado rodando o jogo')]),
 'cavaleiro-de-valdouro': dict(
   banner=S('live/cavaleiro-de-valdouro/g2.png', 'captura', 'Golpe de espada nos campos, com a vila e a costa ao fundo', 'capturado rodando o jogo'),
   cover=S('live/cavaleiro-de-valdouro/g1.png', 'captura', 'O cavaleiro diante de um farol apagado', 'capturado rodando o jogo'), focus=0.4,
   gallery=[S('live/cavaleiro-de-valdouro/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'),
            S('live/cavaleiro-de-valdouro/g1.png', 'captura', 'O cavaleiro acorda ao lado de um farol, com o castelo selado ao fundo', 'capturado rodando o jogo'),
            S('live/cavaleiro-de-valdouro/g3.png', 'captura', 'Correndo morro abaixo rumo à costa', 'capturado rodando o jogo'),
            S('live/cavaleiro-de-valdouro/mapa.png', 'tela', 'O mapa de Valdouro', 'capturado rodando o jogo'),
            S('live/cavaleiro-de-valdouro/mob.png', 'captura', 'Jogo no celular, na horizontal, com botões de toque', 'capturado rodando o jogo')]),
 'cavaleiro-sideral': dict(
   banner=S('live/cavaleiro-sideral/g4.png', 'captura', 'Surfando no escudo pelo espaço', 'capturado rodando o jogo'),
   cover=S('live/cavaleiro-sideral/g2.png', 'captura', 'O cavaleiro é lançado do castelo para o espaço', 'capturado rodando o jogo'), focus=0.62,
   gallery=[S('live/cavaleiro-sideral/t0.png', 'tela', 'Tela de título com a escolha do herói', 'capturado rodando o jogo'),
            S('live/cavaleiro-sideral/g1.png', 'captura', 'Golpe de espada diante do castelo guerreiro', 'capturado rodando o jogo'),
            S('live/cavaleiro-sideral/g3.png', 'captura', 'O cavaleiro ganha o Escudo estelar', 'capturado rodando o jogo'),
            S('live/cavaleiro-sideral/g2.png', 'captura', 'A partida para o espaço', 'capturado rodando o jogo'),
            S('live/cavaleiro-sideral/mob.png', 'captura', 'Jogo no celular, na horizontal, com botões de toque', 'capturado rodando o jogo'),
            S('raw/cavaleiro-sideral/icone.png', 'arte', 'Ícone do jogo', 'Cavaleiro/icones/icone-512.png')]),
 'andorinha-solar': dict(
   banner=S('live/andorinha-solar/g1.png', 'captura', 'Voo em trilho no Recife Aurora, com os alas e a Dona Breu no rádio', 'capturado rodando o jogo'),
   cover=S('live/andorinha-solar/t0.png', 'tela', 'A nave Andorinha sobre o mar do Recife Aurora', 'capturado rodando o jogo'), focus=0.68,
   gallery=[S('live/andorinha-solar/t0.png', 'tela', 'Tela inicial', 'capturado rodando o jogo'),
            S('live/andorinha-solar/g3.png', 'captura', 'Pouso na Vila do Recife, para a aventura a pé', 'capturado rodando o jogo'),
            S('live/andorinha-solar/mapa.png', 'tela', 'Mapa do arquipélago, com as missões em rotas', 'capturado rodando o jogo'),
            S('raw/andorinha-solar/postal-canion.png', 'arte', 'Postal do Cânion de Vidro, tirado do próprio jogo', 'andSolar/assets/cartoes.js'),
            S('raw/andorinha-solar/postal-abismo.png', 'arte', 'Postal do Abismo Lanterna, com o submarino Raia', 'andSolar/assets/cartoes.js'),
            S('live/andorinha-solar/mob.png', 'tela', 'Jogo no celular, na horizontal', 'capturado rodando o jogo')]),
 'chibi-arena': dict(
   banner=S('live/chibi-arena/t0.png', 'tela', 'Tela inicial, com Brasa e a parceira Aurora', 'capturado rodando o jogo'),
   cover=S('live/chibi-arena/t0.png', 'tela', 'Brasa e Aurora na arena', 'capturado rodando o jogo'), focus=0.68,
   gallery=[S('live/chibi-arena/g1.png', 'captura', 'Combate nas Ilhas do Céu, com golpe de fogo', 'capturado rodando o jogo'),
            S('live/chibi-arena/g3.png', 'captura', 'Modo Bagunça: seis chibis, todos contra todos', 'capturado rodando o jogo'),
            S('live/chibi-arena/mapa.png', 'tela', 'Mapa da Aventura, com os seis mundos', 'capturado rodando o jogo'),
            S('live/chibi-arena/herois.png', 'tela', 'Coleção de heróis', 'capturado rodando o jogo'),
            S('live/chibi-arena/forja.png', 'tela', 'Forja, para montar um herói novo', 'capturado rodando o jogo'),
            S('raw/chibi-arena/retratos-herois.png', 'arte', 'Retratos dos 48 heróis', 'Chibi2/herois/retratos.webp'),
            S('live/chibi-arena/mob.png', 'captura', 'Jogo no celular, na horizontal, com botões de toque', 'capturado rodando o jogo')]),
 'molengo': dict(
   banner=S('live/molengo/t0.png', 'tela', 'Tela inicial, com o time e a gata gigante', 'capturado rodando o jogo'),
   cover=S('live/molengo/t0.png', 'tela', 'O time diante da gata gigante', 'capturado rodando o jogo'), focus=0.66,
   gallery=[S('live/molengo/g1.png', 'captura', 'Desenhando um corpo alto para escalar o muro', 'capturado rodando o jogo'),
            S('live/molengo/g2.png', 'captura', 'O traço vira massinha: corpo alto, que escala', 'capturado rodando o jogo'),
            S('live/molengo/g3.png', 'captura', 'Desenhando um corpo redondo no meio da fase', 'capturado rodando o jogo'),
            S('live/molengo/g4.png', 'captura', 'Corpo redondo, que rola e quebra tijolos', 'capturado rodando o jogo'),
            S('live/molengo/guerra-de-rabisco.png', 'tela', 'Guerra de Rabisco, o modelo de batalha na mesma pasta', 'capturado rodando o jogo'),
            S('live/molengo/cafune.png', 'tela', 'Cafuné, o modelo relaxante em que o planeta é uma gata', 'capturado rodando o jogo'),
            S('live/molengo/mob.png', 'captura', 'Jogo no celular, na horizontal, com botões na tela', 'capturado rodando o jogo')]),
 'testes-3d': dict(
   banner=S('live/testes-3d/t0.png', 'tela', 'Página inicial, com os quatro protótipos', 'capturado rodando o jogo'),
   cover=S('live/testes-3d/praia.png', 'captura', 'Praia: caminhando na areia da enseada', 'capturado rodando o jogo'), focus=0.5,
   gallery=[S('live/testes-3d/galpao.png', 'captura', 'Galpão: tiro em primeira pessoa', 'capturado rodando o jogo'),
            S('live/testes-3d/parque.png', 'captura', 'Parque aquático: piscina, cascata e toboáguas', 'capturado rodando o jogo'),
            S('live/testes-3d/praia-vista.png', 'captura', 'Praia: vista da enseada no modo Só assistir', 'capturado rodando o jogo'),
            S('live/testes-3d/canhao.png', 'captura', 'Canhão: surfe em onda gigante', 'capturado rodando o jogo'),
            S('live/testes-3d/canhao-jetski.png', 'captura', 'Canhão: jet ski em mar aberto', 'capturado rodando o jogo'),
            S('live/testes-3d/mob.png', 'captura', 'Canhão no celular, na horizontal, com botões de toque', 'capturado rodando o jogo')]),
 'hospedeiro': dict(
   banner=S('live/hosped/f-end.png', 'captura', 'Combo no Porto dos Corsários', 'capturado rodando o jogo (repositório hosped)'),
   cover=S('live/hosped/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'), focus=.78,
   gallery=[S('live/hosped/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'),
            S('live/hosped/s0.png', 'tela', 'Mapa do Arquipélago das Dimensões', 'capturado rodando o jogo'),
            S('live/hosped/f-end.png', 'captura', 'Combate no Porto dos Corsários', 'capturado rodando o jogo'),
            S('live/hosped/s3.png', 'captura', 'Chegada ao Porto dos Corsários', 'capturado rodando o jogo'),
            S('live/hosped/mob-title.png', 'tela', 'Tela de título no celular, na horizontal', 'capturado rodando o jogo num iPhone 13 emulado'),
            S('raw/hospedeiro/cenario-castelo.webp', 'arte', 'Cenário do Castelo da Lua Sangrenta', 'hosped/assets/cenarios/7.webp')]),
 'atlas-das-dobras': dict(
   banner=S('live/atlas/move.png', 'captura', 'Vila do Compasso à beira-mar', 'capturado rodando dist/ do repositório atlas_v2'),
   cover=S('raw/atlas-das-dobras/dist__vila.webp', 'arte', 'Ilustração da vila', 'atlas_v2/dist/vila.webp'), focus=.55,
   logo='raw/atlas-das-dobras/docs__logo__logo_horizontal.png',
   gallery=[S('raw/atlas-das-dobras/dist__vila.webp', 'arte', 'Ilustração da vila', 'atlas_v2/dist/vila.webp'),
            S('live/atlas/t0.png', 'tela', 'Abertura: o castelo de papel', 'capturado rodando o jogo'),
            S('live/atlas/enter.png', 'tela', 'Livro do Atlas', 'capturado rodando o jogo'),
            S('live/atlas/space.png', 'captura', 'Diálogo na praia', 'capturado rodando o jogo'),
            S('raw/atlas-das-dobras/assets__plates__sky.webp', 'arte', 'Os oito mundos do Atlas', 'atlas_v2/assets/plates/sky.webp'),
            S('raw/atlas-das-dobras/assets__plates__leap.webp', 'arte', 'Parceiros e criaturas', 'atlas_v2/assets/plates/leap.webp')]),
 'festival-dos-mundos': dict(
   banner=S('live/festival/enter2.png', 'tela', 'Tela de título', 'capturado rodando o build web (branch gh-pages)'),
   cover=S('live/festival/enter.png', 'tela', 'Cena de abertura do festival', 'capturado rodando o build web'), focus=.5,
   gallery=[S('live/festival/enter2.png', 'tela', 'Tela de título', 'capturado rodando o build web'),
            S('live/festival/enter.png', 'tela', 'Cena de abertura', 'capturado rodando o build web'),
            S('live/festival/enter3.png', 'tela', 'Menu principal com os modos', 'capturado rodando o build web'),
            S('live/festival/space.png', 'tela', 'Escolha de jogadores e CPU', 'capturado rodando o build web'),
            S('raw/festival-dos-mundos/assets__characters__nina__portrait.png', 'arte', 'Nina', 'festival/assets/characters'),
            S('raw/festival-dos-mundos/assets__characters__pipa__portrait.png', 'arte', 'Pipa', 'festival/assets/characters')]),
 'elemental-echo': dict(
   banner=S('live/elemental/enter.png', 'captura', 'Setor de neve com o tutorial', 'capturado rodando Elemental-Echo.html'),
   cover=S('live/elemental/move.png', 'captura', 'Combate no setor de neve', 'capturado rodando o jogo'), focus=.45,
   gallery=[S('live/elemental/enter.png', 'captura', 'Setor de neve com o tutorial', 'capturado rodando o jogo'),
            S('live/elemental/t0.png', 'tela', 'Menu inicial', 'capturado rodando o jogo'),
            S('raw/elemental-echo/tests__screens-1.0.png', 'captura', 'Versão 1.0 (folha de testes)', 'Elemental/tests/screens-1.0.png'),
            S('raw/elemental-echo/echo__worlds.webp', 'arte', 'Os reinos', 'Elemental/echo/worlds.webp')],
   evolution=[S('raw/elemental-echo/tests__screens-0.2.png', 'captura', 'Versão 0.2', 'Elemental/tests/screens-0.2.png'),
              S('raw/elemental-echo/tests__screens-0.4.png', 'captura', 'Versão 0.4', 'Elemental/tests/screens-0.4.png'),
              S('raw/elemental-echo/tests__screens-0.7.png', 'captura', 'Versão 0.7', 'Elemental/tests/screens-0.7.png'),
              S('raw/elemental-echo/tests__screens-1.0.png', 'captura', 'Versão 1.0', 'Elemental/tests/screens-1.0.png')]),
 'ronin-do-veu': dict(
   banner=S('raw/ronin-do-veu/docs__img__v2_dragao.png', 'captura', 'Chefe dragão (versão 2)', 'Ronin2d/docs/img/v2_dragao.png'),
   cover=S('raw/ronin-do-veu/docs__img__v2_lago.png', 'captura', 'Lago das pétalas (versão 2)', 'Ronin2d/docs/img/v2_lago.png'), focus=.55,
   gallery=[S('raw/ronin-do-veu/docs__img__v2_lago.png', 'captura', 'Lago das pétalas', 'Ronin2d/docs/img/v2_lago.png'),
            S('raw/ronin-do-veu/docs__img__v2_title.png', 'tela', 'Tela de título', 'Ronin2d/docs/img/v2_title.png'),
            S('raw/ronin-do-veu/docs__img__v2_equipe.png', 'tela', 'Monte sua equipe', 'Ronin2d/docs/img/v2_equipe.png'),
            S('raw/ronin-do-veu/docs__img__v2_mapa.png', 'tela', 'Mapa do Véu', 'Ronin2d/docs/img/v2_mapa.png'),
            S('raw/ronin-do-veu/docs__img__v2_mobile.png', 'captura', 'No celular deitado', 'Ronin2d/docs/img/v2_mobile.png')]),
 'ecos-de-aurora': dict(
   banner=S('raw/ecos-de-aurora/docs__img__cenario-3d.jpg', 'captura', 'Floresta das Cerejeiras', 'Rpg/docs/img/cenario-3d.jpg'),
   cover=S('raw/ecos-de-aurora/docs__img__herois-3d.jpg', 'captura', 'Heróis na vila', 'Rpg/docs/img/herois-3d.jpg'), focus=.62,
   gallery=[S('raw/ecos-de-aurora/docs__img__titulo.jpg', 'tela', 'Tela de título', 'Rpg/docs/img/titulo.jpg'),
            S('raw/ecos-de-aurora/docs__img__monstros-3d.jpg', 'captura', 'Monstros', 'Rpg/docs/img/monstros-3d.jpg'),
            S('raw/ecos-de-aurora/docs__img__combate.jpg', 'captura', 'Combate no deserto', 'Rpg/docs/img/combate.jpg'),
            S('raw/ecos-de-aurora/docs__img__masmorra.jpg', 'captura', 'Masmorra', 'Rpg/docs/img/masmorra.jpg'),
            S('raw/ecos-de-aurora/docs__img__montaria.jpg', 'captura', 'Montaria', 'Rpg/docs/img/montaria.jpg'),
            S('raw/ecos-de-aurora/docs__img__celular.jpg', 'captura', 'No celular', 'Rpg/docs/img/celular.jpg')]),
 'grand-slam-arcade': dict(
   banner=S('live/grandslam/enter.png', 'tela', 'Menu principal sobre a quadra', 'capturado rodando o build do repositório grand_slam'),
   cover=S('raw/grand-slam-arcade/public__assets__ui__portraits__amara_bust.webp', 'arte', 'Retrato de atleta', 'grand_slam/public/assets/ui/portraits'), focus=.5, vertical=True,
   logo='raw/grand-slam-arcade/public__assets__ui__kit__logo.webp',
   gallery=[S('live/grandslam/enter.png', 'tela', 'Menu principal', 'capturado rodando o jogo'),
            S('live/grandslam/enter3.png', 'tela', 'Criação de tenista em 3D', 'capturado rodando o jogo'),
            S('live/grandslam/click.png', 'tela', 'Tela de título', 'capturado rodando o jogo'),
            S('raw/grand-slam-arcade/public__assets__ui__portraits__kenji_bust.webp', 'arte', 'Retrato de atleta', 'grand_slam/public/assets/ui/portraits')]),
 'kai-ruinas-do-norte': dict(
   banner=S('live/kai/g1.png', 'captura', 'Casa do Kai: começo da aventura', 'capturado rodando o jogo (repositório rpgmax)'),
   cover=S('live/kai/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'), focus=.5,
   hero='raw/kai-ruinas-do-norte/hero_art.webp',
   gallery=[S('live/kai/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'),
            S('live/kai/enter.png', 'tela', 'Escolha seu herói', 'capturado rodando o jogo'),
            S('live/kai/g1.png', 'captura', 'Primeiro diálogo', 'capturado rodando o jogo'),
            S('live/kai/g3.png', 'captura', 'Barra de itens e habilidades', 'capturado rodando o jogo'),
            S('raw/kai-ruinas-do-norte/hero_art.webp', 'arte', 'Kai', 'rpgmax/hero_art.webp')]),
 'rally-pixel': dict(
   banner=S('live/rally/enter.png', 'captura', 'Vila Raquete', 'capturado rodando o jogo (repositório Tennis)'),
   cover=S('live/rally/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'), focus=.5,
   logo='raw/rally-pixel/assets__hr__logo.png',
   gallery=[S('live/rally/t0.png', 'tela', 'Tela de título', 'capturado rodando o jogo'),
            S('live/rally/enter.png', 'captura', 'Vila Raquete', 'capturado rodando o jogo'),
            S('live/rally/move.png', 'captura', 'Conversa com moradores', 'capturado rodando o jogo')]),
 'kart-legends-3d': dict(
   banner=S('raw/kart-legends-3d/docs__screenshots__corrida-canion-solar-1.png', 'captura', 'Cânion Solar', 'kart-legends-3d/docs/screenshots'),
   cover=S('raw/kart-legends-3d/docs__screenshots__corrida-cidade-neon-1.png', 'captura', 'Cidade Neon', 'kart-legends-3d/docs/screenshots'), focus=.5,
   gallery=[S('raw/kart-legends-3d/docs__screenshots__corrida-cidade-neon-1.png', 'captura', 'Cidade Neon', 'kart-legends-3d/docs/screenshots'),
            S('raw/kart-legends-3d/docs__screenshots__corrida-pico-boreal-1.png', 'captura', 'Pico Boreal', 'kart-legends-3d/docs/screenshots'),
            S('raw/kart-legends-3d/docs__screenshots__corrida-porto-lanternas-1.png', 'captura', 'Porto das Lanternas', 'kart-legends-3d/docs/screenshots'),
            S('raw/kart-legends-3d/docs__screenshots__corrida-bosque-cristal-2.png', 'captura', 'Bosque de Cristal', 'kart-legends-3d/docs/screenshots'),
            S('raw/kart-legends-3d/docs__screenshots__corrida-vale-moinhos-1.png', 'captura', 'Vale dos Moinhos', 'kart-legends-3d/docs/screenshots'),
            S('raw/kart-legends-3d/docs__screenshots__podio.png', 'tela', 'Pódio', 'kart-legends-3d/docs/screenshots')]),
 'prancheta': dict(
   banner=S('raw/prancheta/prints__15_treino_campo.png', 'captura', 'Treino no campo', 'f_manager/prints'),
   cover=S('raw/prancheta/prints__01_tela_inicial.png', 'tela', 'Tela inicial', 'f_manager/prints'), focus=.5,
   gallery=[S('raw/prancheta/prints__01_tela_inicial.png', 'tela', 'Tela inicial', 'f_manager/prints'),
            S('raw/prancheta/prints__03_ct.png', 'captura', 'Centro de treinamento', 'f_manager/prints'),
            S('raw/prancheta/prints__04_partida_estadio.png', 'captura', 'Partida', 'f_manager/prints'),
            S('raw/prancheta/prints__14_escritorio_sala.png', 'captura', 'Escritório', 'f_manager/prints'),
            S('raw/prancheta/prints__16_base.png', 'captura', 'Categorias de base', 'f_manager/prints'),
            S('raw/prancheta/prints__12_celular_partida.png', 'captura', 'No celular', 'f_manager/prints')]),
 'mesa-de-ouro': dict(
   banner=S('raw/mesa-de-ouro/f_lesson_pc.png', 'captura', 'Tutorial no PC', 'Pingpong/f_lesson_pc.png'),
   cover=S('raw/mesa-de-ouro/f_lesson_pc.png', 'captura', 'Tutorial', 'Pingpong/f_lesson_pc.png'), focus=.5,
   gallery=[S('raw/mesa-de-ouro/f_lesson_pc.png', 'captura', 'Tutorial no PC', 'Pingpong/f_lesson_pc.png'),
            S('raw/mesa-de-ouro/f_lesson_cel.png', 'captura', 'Tutorial no celular', 'Pingpong/f_lesson_cel.png'),
            S('raw/mesa-de-ouro/f_menu_cel.png', 'tela', 'Menu no celular', 'Pingpong/f_menu_cel.png')]),
 'zona-quente': dict(
   banner=S('raw/zona-quente/docs__screenshots__01_menu.png', 'tela', 'Menu principal', 'Cs/docs/screenshots'),
   cover=S('raw/zona-quente/docs__screenshots__15_carga_plantada.png', 'captura', 'Carga plantada', 'Cs/docs/screenshots'), focus=.5,
   gallery=[S('raw/zona-quente/docs__screenshots__15_carga_plantada.png', 'captura', 'Carga plantada', 'Cs/docs/screenshots'),
            S('raw/zona-quente/docs__screenshots__03_campanha.png', 'tela', 'Campanha Operação Meridiano', 'Cs/docs/screenshots'),
            S('raw/zona-quente/docs__screenshots__20_ffa_favela.png', 'captura', 'Mata-mata', 'Cs/docs/screenshots'),
            S('raw/zona-quente/docs__screenshots__20_arena_sniper_terminal.png', 'captura', 'Arena de sniper', 'Cs/docs/screenshots'),
            S('raw/zona-quente/docs__screenshots__30_treino.png', 'captura', 'Treino de mira', 'Cs/docs/screenshots')]),
 'rei-da-praia': dict(
   banner=S('raw/rei-da-praia/docs__screenshots__19_match_sunset.png', 'captura', 'Partida ao pôr do sol', 'beach_soccer/docs/screenshots'),
   cover=S('raw/rei-da-praia/docs__screenshots__22_trophy.png', 'tela', 'Campeão', 'beach_soccer/docs/screenshots'), focus=.5,
   gallery=[S('raw/rei-da-praia/docs__screenshots__02_title.png', 'tela', 'Tela de título', 'beach_soccer/docs/screenshots'),
            S('raw/rei-da-praia/docs__screenshots__11_match_day.png', 'captura', 'Partida de dia', 'beach_soccer/docs/screenshots'),
            S('raw/rei-da-praia/docs__screenshots__12_fire_mode.png', 'captura', 'Modo Fogo', 'beach_soccer/docs/screenshots'),
            S('raw/rei-da-praia/docs__screenshots__18_match_night.png', 'captura', 'Partida à noite', 'beach_soccer/docs/screenshots'),
            S('raw/rei-da-praia/docs__screenshots__22_trophy.png', 'tela', 'Troféu', 'beach_soccer/docs/screenshots')]),
 'pingo': dict(
   banner=S('raw/pingo/docs__capturas__batalha-a.png', 'captura', 'Batalha na floresta', 'Pingo/docs/capturas'),
   cover=S('raw/pingo/docs__capturas__desktop__1-titulo.png', 'tela', 'Tela de título', 'Pingo/docs/capturas'), focus=.5,
   gallery=[S('raw/pingo/docs__capturas__desktop__1-titulo.png', 'tela', 'Tela de título', 'Pingo/docs/capturas'),
            S('raw/pingo/docs__capturas__batalha-a.png', 'captura', 'Batalha', 'Pingo/docs/capturas'),
            S('raw/pingo/docs__capturas__desktop__4-quarto.png', 'captura', 'Quarto do jogador', 'Pingo/docs/capturas'),
            S('raw/pingo/docs__capturas__lendarios.png', 'arte', 'Criaturas lendárias', 'Pingo/docs/capturas'),
            S('raw/pingo/docs__capturas__liga.png', 'arte', 'Líderes da liga', 'Pingo/docs/capturas'),
            S('raw/pingo/docs__capturas__criaturas-10.png', 'arte', 'Criaturas', 'Pingo/docs/capturas')]),
 'snowboard-legends': dict(
   banner=S('live/snowboard/t0.png', 'tela', 'Tela de título na montanha', 'capturado rodando o build web (branch gh-pages)'),
   cover=S('live/snowboard/t0.png', 'tela', 'Tela de título', 'capturado rodando o build web'), focus=.62,
   logo='raw/snowboard-legends/assets__sprites__ui__logo.png',
   gallery=[S('live/snowboard/t0.png', 'tela', 'Tela de título', 'capturado rodando o build web'),
            S('live/snowboard/enter.png', 'tela', 'Menu de modos', 'capturado rodando o build web'),
            S('live/snowboard/enter2.png', 'tela', 'Participantes', 'capturado rodando o build web')]),
 'ecos-da-ruina': dict(
   banner=S('raw/ecos-da-ruina/docs__screenshots__14_bosque.png', 'captura', 'Bosque das Lanternas', 'ecos_ruina/docs/screenshots'),
   cover=S('raw/ecos-da-ruina/docs__screenshots__24_vila_transformada.png', 'captura', 'Vila transformada', 'ecos_ruina/docs/screenshots'), focus=.5,
   gallery=[S('raw/ecos-da-ruina/docs__screenshots__01_titulo.png', 'tela', 'Tela de título', 'ecos_ruina/docs/screenshots'),
            S('raw/ecos-da-ruina/docs__screenshots__03_captura_mirando.png', 'captura', 'Captura de criatura', 'ecos_ruina/docs/screenshots'),
            S('raw/ecos-da-ruina/docs__screenshots__12_galeria_combate.png', 'captura', 'Galeria de combate', 'ecos_ruina/docs/screenshots'),
            S('raw/ecos-da-ruina/docs__screenshots__20_cervo_raizes.png', 'captura', 'Cervo de Ossos', 'ecos_ruina/docs/screenshots'),
            S('raw/ecos-da-ruina/docs__screenshots__26_ponte.png', 'captura', 'A ponte da Raiz Viva', 'ecos_ruina/docs/screenshots')]),
 'adventures-of-rok': dict(
   banner=S('raw/adventures-of-rok/public__assets__cine__abertura-1.webp', 'arte', 'Cena de abertura', 'adventures-of-rok/public/assets/cine'),
   cover=S('raw/adventures-of-rok/public__assets__cine__final-2.webp', 'arte', 'Cena final', 'adventures-of-rok/public/assets/cine'), focus=.5,
   gallery=[S('raw/adventures-of-rok/public__assets__cine__abertura-3.webp', 'arte', 'Abertura', 'adventures-of-rok/public/assets/cine'),
            S('raw/adventures-of-rok/public__assets__cine__abertura-5.webp', 'arte', 'Abertura', 'adventures-of-rok/public/assets/cine'),
            S('raw/adventures-of-rok/public__assets__cine__titulo-fundo.webp', 'arte', 'Fundo do título', 'adventures-of-rok/public/assets/cine'),
            S('raw/adventures-of-rok/public__assets__map__ilha-renascida.webp', 'arte', 'Mapa da Ilha Sumaúma', 'adventures-of-rok/public/assets/map'),
            S('raw/adventures-of-rok/public__assets__cine__final-6.webp', 'arte', 'Final', 'adventures-of-rok/public/assets/cine')]),
 'ping-pong-3d': dict(
   banner=S('live/pingpong/enter2.png', 'captura', 'Saque contra a CPU', 'capturado rodando o protótipo'),
   cover=S('live/pingpong/move.png', 'captura', 'Partida', 'capturado rodando o protótipo'), focus=.5,
   gallery=[S('live/pingpong/enter2.png', 'captura', 'Saque', 'capturado rodando o protótipo'),
            S('live/pingpong/click.png', 'captura', 'Rali', 'capturado rodando o protótipo')]),
 'night-shift': dict(
   banner=S('live/nightshift/move.png', 'captura', 'Drone sobre o pátio', 'capturado rodando o protótipo'),
   cover=S('live/nightshift/space.png', 'captura', 'Noite com chuva', 'capturado rodando o protótipo'), focus=.5,
   gallery=[S('live/nightshift/move.png', 'captura', 'Drone', 'capturado rodando o protótipo'),
            S('live/nightshift/click.png', 'captura', 'Visão da bodycam', 'capturado rodando o protótipo'),
            S('live/nightshift/t0.png', 'tela', 'Tela inicial', 'capturado rodando o protótipo')]),
 'the-abduction': dict(
   banner=S('live/abduction/move.png', 'captura', 'Posto na estrada à noite', 'capturado rodando o protótipo'),
   cover=S('live/abduction/space.png', 'captura', 'Posto sob a chuva', 'capturado rodando o protótipo'), focus=.5,
   gallery=[S('live/abduction/move.png', 'captura', 'Posto na estrada', 'capturado rodando o protótipo'),
            S('live/abduction/click.png', 'captura', 'Estrada molhada', 'capturado rodando o protótipo'),
            S('live/abduction/t0.png', 'tela', 'Tela inicial', 'capturado rodando o protótipo')]),
}

UNB = os.path.join(A.fonts, 'Unbounded.ttf')
def font(size, weight=b'Bold'):
    f = ImageFont.truetype(UNB, size)
    try: f.set_variation_by_name(weight)
    except Exception: pass
    return f

def load(rel):
    im = Image.open(os.path.join(A.src, rel))
    return im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')

def cover_crop(im, w, h, fx=.5, fy=.5):
    r = max(w / im.width, h / im.height)
    nw, nh = round(im.width * r), round(im.height * r)
    im = im.resize((nw, nh), Image.LANCZOS)
    x = int((nw - w) * fx); y = int((nh - h) * fy)
    return im.crop((x, y, x + w, y + h))

def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def fade(im, color, start=.45, top=0.0):
    w, h = im.size
    g = Image.new('L', (1, h))
    for y in range(h):
        t = y / h
        a = 0
        if t > start: a = int(255 * min(1, ((t - start) / (1 - start)) ** 1.4))
        if top and t < top: a = max(a, int(150 * (1 - t / top)))
        g.putpixel((0, y), a)
    mask = g.resize((w, h))
    layer = Image.new('RGB', (w, h), color)
    return Image.composite(layer, im.convert('RGB'), mask)

def save(im, path, sizes=None, avif=False, q=80):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    base = path.rsplit('.', 1)[0]
    im = im.convert('RGB')
    im.save(base + '.webp', 'WEBP', quality=q, method=6)
    if avif: im.save(base + '.avif', 'AVIF', quality=max(45, q - 30), speed=6)

def paste_logo(canvas, logo_rel, maxw, y, center=True):
    lg = load(logo_rel).convert('RGBA')
    r = min(maxw / lg.width, (canvas.height * .22) / lg.height)
    lg = lg.resize((int(lg.width * r), int(lg.height * r)), Image.LANCZOS)
    x = (canvas.width - lg.width) // 2 if center else 48
    sh = Image.new('RGBA', lg.size, (0, 0, 0, 0)); sh.putalpha(lg.getchannel('A').filter(ImageFilter.GaussianBlur(10)).point(lambda a: int(a * .6)))
    canvas.paste(sh, (x + 4, y + 8), sh); canvas.paste(lg, (x, y), lg)
    return lg.height

def build(gid, spec):
    g = GAMES[gid]; d = os.path.join(OUT, gid); os.makedirs(d, exist_ok=True)
    dark = hexrgb(g['theme']['b']); media = {'credit': {}}
    # banner 16:9 (até 1920 de largura; nunca amplia além de 1,5x a origem)
    b = load(spec['banner']['f'])
    bw = min(1920, int(b.width * 1.5)); bw -= bw % 2; bh = round(bw * 9 / 16)
    ban = cover_crop(b.convert('RGB'), bw, bh, .5, .5)
    save(ban, f'{d}/banner.webp', avif=True, q=78)
    save(cover_crop(b.convert('RGB'), 960, 540), f'{d}/banner-960.webp', avif=True, q=76)
    save(cover_crop(b.convert('RGB'), 640, 360), f'{d}/thumb.webp', q=76)
    media['banner'] = {'w': bw, 'h': bh, **{k: spec['banner'][k] for k in ('kind', 'cap', 'from')}}
    # capa vertical 800x1200
    c = load(spec['cover']['f'])
    if spec.get('vertical'):
        bg = cover_crop(b.convert('RGB'), 800, 1200, .5).filter(ImageFilter.GaussianBlur(18))
        bg = ImageEnhance.Brightness(bg).enhance(.55)
        fg = cover_crop(c.convert('RGB'), 800, 900, .5, .1)
        bg.paste(fg, (0, 60)); cv = bg
    else:
        cv = cover_crop(c.convert('RGB'), 800, 1200, spec.get('focus', .5), .5)
    if spec.get('hero'):
        h = load(spec['hero']).convert('RGBA'); r = 1000 / h.height
        h = h.resize((int(h.width * r), 1000), Image.LANCZOS)
        cv = ImageEnhance.Brightness(cv.filter(ImageFilter.GaussianBlur(6))).enhance(.6).convert('RGBA')
        cv.paste(h, ((800 - h.width) // 2, 230), h); cv = cv.convert('RGB')
    if spec.get('portraits'):
        cv = cv.convert('RGBA')
        for i, p in enumerate(spec['portraits']):
            pr = load(p).convert('RGBA').resize((340, 340), Image.LANCZOS)
            cv.paste(pr, (30 + (i % 2) * 400, 470 + (i // 2) * 300), pr)
        cv = cv.convert('RGB')
    cv = fade(cv, dark, .58, top=.16)
    if spec.get('logo'):
        cvr = cv.convert('RGBA'); paste_logo(cvr, spec['logo'], 680, 40); cv = cvr.convert('RGB')
    save(cv, f'{d}/cover.webp', avif=True, q=80)
    save(cv.resize((400, 600), Image.LANCZOS), f'{d}/cover-400.webp', q=78)
    media['cover'] = {'w': 800, 'h': 1200, **{k: spec['cover'][k] for k in ('kind', 'cap', 'from')}}
    # logo
    if spec.get('logo'):
        lg = load(spec['logo']).convert('RGBA'); bb = lg.getbbox(); lg = lg.crop(bb)
        if lg.width > 900: lg = lg.resize((900, round(lg.height * 900 / lg.width)), Image.LANCZOS)
        lg.save(f'{d}/logo.webp', 'WEBP', quality=90, method=6)
        media['logo'] = {'w': lg.width, 'h': lg.height}
    # galeria
    media['gallery'] = []
    for i, s in enumerate(spec.get('gallery', [])):
        im = load(s['f']).convert('RGB')
        if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        save(im, f'{d}/shot-{i + 1}.webp', q=80)
        sm = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS) if im.width > 640 else im
        save(sm, f'{d}/shot-{i + 1}-sm.webp', q=74)
        media['gallery'].append({'src': f'shot-{i + 1}', 'w': im.width, 'h': im.height, 'kind': s['kind'], 'cap': s['cap'], 'from': s['from']})
    media['evolution'] = []
    for i, s in enumerate(spec.get('evolution', [])):
        im = load(s['f']).convert('RGB')
        im = cover_crop(im, 1200, 680, .5, .5) if im.width >= 1200 else im
        save(im, f'{d}/evo-{i + 1}.webp', q=78)
        media['evolution'].append({'src': f'evo-{i + 1}', 'w': im.width, 'h': im.height, 'kind': s['kind'], 'cap': s['cap'], 'from': s['from']})
    # imagem de compartilhamento 1200x630
    og = cover_crop(b.convert('RGB'), 1200, 630)
    og = fade(og, dark, .38).convert('RGBA')
    if spec.get('logo'):
        paste_logo(og, spec['logo'], 520, 330)
    else:
        dr = ImageDraw.Draw(og); t = g['title']; f = font(64 if len(t) < 18 else 48, b'Black')
        tw = dr.textlength(t, font=f); dr.text(((1200 - tw) / 2 + 3, 430 + 4), t, font=f, fill=(0, 0, 0, 160)); dr.text(((1200 - tw) / 2, 430), t, font=f, fill=(255, 255, 255))
    dr = ImageDraw.Draw(og); fs = font(18, b'SemiBold'); st = 'HAJIME GAME STUDIO'
    tw = dr.textlength(st, font=fs)
    dr.rounded_rectangle((32, 572, 32 + tw + 28, 608), 18, fill=(0, 0, 0, 170))
    dr.text((46, 580), st, font=fs, fill=(255, 255, 255, 235))
    og.convert('RGB').save(f'{d}/og.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
    return media

idx_path = os.path.join(ROOT, 'data', 'media.json')
index = json.load(open(idx_path)) if os.path.exists(idx_path) else {}
for gid, spec in SOURCES.items():
    if A.only and gid not in A.only: continue
    index[gid] = build(gid, spec); print('ok', gid)
json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
missing = [g for g in GAMES if g not in index]
print('sem imagens:', missing or 'nenhum')
