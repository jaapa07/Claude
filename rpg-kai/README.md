# Kai e as Ruínas do Norte

RPG de ação top-down em pixel art que roda direto no navegador, no PC e no celular.

O Véu de Aurora, a luz que mantinha as feras do vale de Valdoria adormecidas, está se apagando, e os monstros despertaram. Escolha seu herói, reúna os três fragmentos da Chave Antiga, abra as Ruínas do Norte, recupere a Relíquia na Masmorra Esquecida e enfrente Ignar, o Dragão Vermelho, para reacender a Aurora e descobrir o que aconteceu com seu pai, o cartógrafo Tomás.

## Como jogar

Abra o `index.html` por um servidor local (o jogo carrega o atlas de sprites via `fetch`):

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

Para publicar no GitHub Pages: Settings → Pages → Branch `main` / raiz.

## Controles

| PC | Controle | Ação |
|---|---|---|
| WASD / setas | Analógico / direcional | Andar |
| Shift | LT | Correr |
| Espaço / J | A | Atacar |
| F | B | Esquiva |
| E | X | Interagir |
| R | Y | Habilidade da classe |
| K · L · U · O · H | LB · RB · RT | Magias |
| 1–4 | | Itens rápidos |
| I · C · M · Q | Select | Mochila · Personagem · Mapa · Missões |
| Esc | Start | Pausa |

No celular há analógico virtual e botões na tela, com modo canhoto e tamanho ajustável em **Opções**.

## Conteúdo

- Prólogo e epílogo animados, diálogos e Crônicas de Valdoria
- 8 heróis jogáveis, classes, habilidades e profissões (pesca, cozinha, forja, alquimia, coleta)
- Mundo aberto de Brisaverde, Masmorra Esquecida, Caverna de Cristal, Fenda Infinita e interiores
- Chefes, forja com conjuntos e aprimoramento até +5, natação e mergulho, clima, missões secundárias
- Menu de opções (som, música, interface, toque, vibração, tela cheia) e suporte a controle
- 3 slots de save com resumo (herói, nível, capítulo, tempo), autosave a cada minuto e ao trocar de mapa, exportar/importar save em arquivo

## Arquivos

- `index.html`: interface e estilos
- `game.js`: o jogo inteiro
- `atlas.webp` / `atlas.json`: atlas de sprites
- `hero_art.webp`, `hero_face.webp`: arte do herói
- `tools/`: scripts Python usados para recortar as folhas de sprites e montar o atlas
