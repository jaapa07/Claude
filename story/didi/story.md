# Didi Analista: contexto fixo da série

Shorts de 60 s, cômicos e irônicos, sobre a vida de escritório. Formato em 4 blocos:
**1. frase absurda → 2. alguém ri → 3. a virada (fato real) → 4. final irônico que emenda no começo (loop).**

## Tempo de cada bloco

| Tempo | Bloco | O que acontece |
|---|---|---|
| 0–3 s | Frase absurda | Didi fala algo estranho, mas verdadeiro |
| 3–10 s | Alguém ri | Valdecir ou Nando debocha (a prova do conflito) |
| 10–25 s | Contexto | A situação no escritório |
| ~25–35 s | Virada | Fato real, cena em sépia, voz do narrador |
| 35–50 s | Escalada | "Mas…" / "Portanto…" (nunca "e depois") |
| 50–60 s | Final irônico | Quem riu se dá mal; a última fala puxa a primeira |

Troque o que está na tela a cada 8 a 12 s (a fala `cena` de cada linha marca o corte).

## A empresa
**Sinergia Soluções Integradas Ltda.** Ninguém sabe o que ela vende. Na parede: "Aqui somos uma família".

## Elenco (e a voz de cada um no Chatterbox)

| Personagem | Quem é | Voz | `exaggeration` |
|---|---|---|---|
| **Didi** (canal: *Didi Analista*) | Analista júnior há 6 anos. Caneca "SEGUNDA DE NOVO", crachá torto. Sabe fatos inúteis que acabam sendo verdade. Nunca vence, só tem razão. | calma, seca | 0.40 |
| **Valdecir** | Coordenador. "Vamos alinhar", "somos uma família". Não é vilão: é o sistema, e também é cobrado por um chefe que nunca aparece. | animada, corporativa | 0.70 |
| **Nando** | Colega do lado. Ri de tudo e concorda com quem estiver ganhando. É a voz da plateia. | risonha | 0.75 |
| **Narrador** | Só aparece no fato real e nas transições. | documentário | 0.50 |
| A impressora | Nunca funciona quando importa. | efeito sonoro | n/a |

## Regras do universo
1. O Didi nunca grita nem xinga. A arma dele é o fato.
2. O Valdecir é o sistema, não uma pessoa má.
3. Um fato real por episódio, em cena sépia. **Confira a fonte antes de publicar.**
4. Bordões: Didi termina olhando pra câmera (1 s de silêncio); Valdecir diz "Didi, vamos alinhar".
5. Risadas são efeito sonoro (`sfx`), não texto lido pela voz: "kkkk" em TTS soa robótico.

## Termômetro (leve ↔ ácido)

| Nível | Tom | Alvo |
|---|---|---|
| 🟢 1–3 | Identificação | A situação |
| 🟡 4–6 | Cutucada | O coordenador |
| 🔴 7–10 | Crítica | O sistema |

Alterne os níveis e mantenha a média da semana perto de 5. Mostre o termômetro no canto do vídeo.

## Episódios

| Pasta | Título | Nível | Fato real (conferir fonte) |
|---|---|---|---|
| `dia04/` | A reunião e a bexiga | 🟡 5 | A Justiça do Trabalho já condenou empresas por restringir a ida ao banheiro |
| `dia05/` | O e-mail que derrubou gigante | 🟢 2 | 1997: o "responder a todos" que travou o e-mail interno da Microsoft (lista Bedlam DL3) |
| `dia06/` | O inventor da baia | 🔴 8 | Robert Propst criou o Action Office (anos 60), que virou o cubículo, e depois criticou o resultado |
| `dia07/` | O relógio do joalheiro | 🔴 7 | 1888: Willard Bundy, joalheiro de Auburn (NY), patenteia o relógio de ponto |

Média da semana: 5,5.

## Banco de próximos episódios
- Post-it nasceu de uma cola que "deu errado" (3M) → Valdecir leva o crédito do erro que virou acerto. 🟡 5
- PowerPoint lançado em 1987 → reunião de 74 slides pra dizer "não temos verba". 🟢 3
- Ctrl+C / Ctrl+V popularizado por Larry Tesler (Xerox PARC) → Valdecir apresenta o relatório do Didi como dele. 🔴 7
- Ford adota a semana de 5 dias em 1926 → "rapidinho" no sábado. 🔴 8
- 2016: "responder a todos" no sistema de saúde britânico (NHS) → continuação do dia 5. 🟢 2
- CLT é de 1943 → "somos uma família", mas o banco de horas nunca fecha. 🔴 7

## Formato do `lines.json`
Igual ao do motor (`engine/voice.py`), com campos a mais:
- `voice`: personagem (`didi`, `valdecir`, `nando`, `narrador`), mapeado em `vozes` para o áudio de referência do clone.
- `emo` (opcional): sobrescreve o `exaggeration` do personagem naquela fala.
- `cena`: o que aparece na tela; `sfx`: efeito (risadas, bip da impressora).
- `engine: "chatterbox"` e `language_id: "pt"`: o motor ainda precisa ganhar o suporte ao Chatterbox (próximo passo).
