# Cavaleiro sideral

Jogo 3D de mundo aberto no navegador. Um cavaleiro é enviado do castelo guerreiro para o espaço, acorda com poderes, surfa no próprio escudo entre planetas redondos e reacende estrelas caídas numa galáxia com 48 sistemas e 190 mundos.

## Rodar

Os módulos precisam de um servidor local (abrir o arquivo direto não funciona):

```
cd cavaleiro-sideral
python3 -m http.server 8000
```

Abra http://localhost:8000. O three.js 0.170 vem da CDN jsDelivr, então é preciso ter internet.

## Controles

| Tecla | Ação |
|---|---|
| W A S D, mouse | andar ou guiar o escudo, olhar |
| Shift | correr, acelerar |
| Espaço | saltar; segurar para planar; subir em voo |
| C | descer em voo |
| Clique ou J | golpear |
| Botão direito ou K | defender |
| F | subir ou descer do escudo |
| E | agir |
| Q, R | passo de luz, forma solar (depois de ganhar) |
| M, Esc | mapa, pausa |

Celular e controle também funcionam.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `js/main.js` | laço principal, história, missões, travessia entre sistemas |
| `js/player.js` | movimento, voo, golpes, poderes, câmera |
| `js/hero.js` | carrega personagens e anima o esqueleto por código |
| `js/foes.js`, `js/swarm.js` | cavaleiros ocos e o enxame |
| `js/world.js`, `js/galaxy.js` | sistema feito à mão e sistemas gerados |
| `js/planet.js`, `js/flora.js`, `js/kit.js`, `js/sky.js` | planetas, vegetação, construções, céu |
| `js/fx.js`, `js/post.js`, `js/audio.js`, `js/ui.js`, `js/input.js` | efeitos, brilho, som, interface, entrada |
| `personagens/` | personagens já convertidos |
| `tools/` | conversão de modelos GLB em personagens animáveis |

## Trazer um personagem novo

O modelo pode vir sem esqueleto e sem animação, como o cavaleiro veio.

1. Crie `tools/<nome>_labels.py` a partir de `tools/knight_labels.py`. Ele diz onde ficam as juntas e a que osso pertence cada parte do modelo.
2. Converta (precisa de `numpy` e `Pillow`):
   ```
   python3 tools/rig.py modelo.glb <nome>_labels personagens/<nome>
   ```
   Saem `<nome>.json`, `<nome>-cor.webp` e `<nome>-det.webp`.
3. Registre em `CAST`, no começo de `js/main.js`.

Quem usa os mesmos nomes de ossos herda todas as animações. Ainda não existe tela de escolha de personagem: o jogo abre sempre com `CAST.cavaleiro`.
