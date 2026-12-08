# Ping Pong 3D (Three.js)

Jogo de tênis de mesa em 3D que roda direto no navegador, feito com [Three.js](https://threejs.org/) (r128). Você controla a raquete vermelha e enfrenta uma CPU em partidas até 11 pontos.

## Como rodar

É um único arquivo, sem build:

```bash
# opção 1: abrir direto
xdg-open ping-pong/index.html      # ou dê duplo clique no arquivo

# opção 2: servidor local
cd ping-pong && python3 -m http.server 8000
# acesse http://localhost:8000
```

O Three.js é carregado do CDN `cdnjs.cloudflare.com`, então é preciso estar com internet.

## Controles

| Ação | Comando |
|---|---|
| Mover a raquete | Mouse, toque (arrastar o dedo) ou `←` `→` / `A` `D` |
| Sacar | Clique, toque ou `Espaço` |
| Pausar | `P` |
| Nova partida | Botão **Nova partida** |
| Dificuldade | Botões **Fácil / Normal / Difícil** (fica salva no navegador) |

**Dica:** o ponto da raquete onde a bola bate define a direção. Bater com a borda manda a bola mais aberta, mas pode jogá-la para fora da mesa.

## Regras implementadas

- Partida até **11 pontos**, com **2 de vantagem**.
- O saque alterna a cada **2 pontos**; no 10 a 10 (deuce), alterna a cada ponto.
- A bola precisa quicar **uma vez** do seu lado antes de você rebater (não vale voleio).
- Perde o ponto quem:
  - deixa a bola quicar **duas vezes** do próprio lado;
  - não alcança a bola;
  - manda a bola **para fora** da mesa;
  - acerta a **rede** ou faz a bola quicar do próprio lado.
- Simplificação: no saque, a bola vai direto para o lado do adversário (sem o quique obrigatório do lado do sacador).

## Como funciona

| Parte | Descrição |
|---|---|
| **Cena** | Mesa com medidas oficiais (2,74 × 1,525 m, altura 0,76 m), rede de 15,25 cm, holofote com sombras suaves e névoa no fundo. |
| **Física** | Gravidade, quique com perda de energia (coeficiente 0,86) e colisão com a rede. A simulação roda em 3 subpassos por quadro para não "atravessar" objetos. |
| **Rebatida** | Para cada rebatida o jogo calcula a velocidade que faz a bola cair num ponto-alvo do outro lado, aumentando o tempo de voo até que a trajetória passe por cima da rede. |
| **CPU** | Prevê onde a bola vai cruzar o plano da raquete e se move até lá com velocidade limitada. O erro de mira e a chance de mandar para fora dependem da dificuldade. |
| **Ritmo** | A bola acelera aos poucos conforme o rali fica mais longo. |
| **Extras** | Rastro da bola, sons sintetizados (Web Audio), contador de rali e recorde salvo no `localStorage`. |

### Níveis de dificuldade

| Nível | Velocidade da CPU | Erro de mira | Chance de bola fora | Ritmo base |
|---|---|---|---|---|
| Fácil | 1,1 m/s | alto | 14% | 3,0 m/s |
| Normal | 1,8 m/s | médio | 7% | 3,5 m/s |
| Difícil | 2,7 m/s | baixo | 3% | 4,1 m/s |

Os valores ficam no array `LEVELS` dentro do `index.html` e podem ser ajustados à vontade.

## Estrutura

```
ping-pong/
├── index.html   # jogo completo (HTML + CSS + JS)
└── README.md    # este documento
```

## Ideias de evolução

- Efeito na bola (topspin/backspin) com base no movimento do mouse.
- Modo para dois jogadores no mesmo teclado.
- Câmera que acompanha a jogada e replays do ponto.
