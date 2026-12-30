# The Magical Artist

RPG de ação 2.5D em que tudo nasce de um traço. **Sakray** foi o escolhido da tinta: ele desenha armas, criaturas e defesas em um livro mágico e as controla com a mente, para devolver a cor a um mundo que a Sombra está apagando.

- **Motor:** [Godot 4.3](https://godotengine.org/download/archive/4.3-stable/) (renderizador Compatibility; roda no computador e no navegador do celular)
- **Pronto para jogar:** capítulo 1, *A Vila em Branco*, e capítulo 2, *A Primeira Noite*
- **Em construção:** capítulo 3, *Rastro de Lobo*
- **Plano:** 54 capítulos e 30 missões extras

## Como abrir
1. Baixe o Godot 4.3 e este repositório.
2. No Godot, **Importar** e escolha o arquivo `project.godot`. A primeira abertura demora alguns minutos.
3. Aperte **F5** para jogar.

## Onde fica cada coisa
| Pasta | O que tem |
|---|---|
| `docs/` | roteiro completo (**conta o final**), história, capítulos e missões |
| `data/` | missões, falas, monstros, páginas do livro e valores do jogo |
| `scripts/` | código do jogo |
| `assets/` | personagens, cenários, pinturas, shaders e interface |
| `audio/` | músicas e sons |
| `tools/` | ferramentas que geram a arte e os testes automáticos |

## Testes
Um jogador automático termina o capítulo sozinho:

```bash
godot --headless --path . --fixed-fps 60 -- --robo --capitulo=1
```
