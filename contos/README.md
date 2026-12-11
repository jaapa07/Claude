# Contos de 90 Segundos

Quatro curtas animados originais, verticais (1080×1920, 60 fps, 90 s), com vozes geradas pelo
[VoiceStudio](https://github.com/debpalash/VoiceStudio) (motor OmniVoice) e um gancho forte nos 5 segundos iniciais.

| Vídeo | História | Gancho (0–5 s) |
|---|---|---|
| `videos/o-milesimo-dragao.mp4` | Hana dobra mil dragões de papel para que o avô acorde — e o milésimo ganha vida para levá-la ao Templo dos Desejos. | "Ela dobrou novecentos e noventa e nove dragões de papel. O milésimo… acordou." |
| `videos/o-farol-no-fim-do-mundo.mp4` | Takeshi mantém o farol aceso há 40 anos esperando o filho, Ren — até a maior tempestade do mundo trazer uma resposta. | "Há quarenta anos, ele acende o mesmo farol. Esta noite… alguma coisa respondeu." |
| `videos/o-reino-dentro-da-gota.mp4` | Um reino inteiro vive dentro de uma gota de chuva que está caindo. | "Dentro desta gota de chuva existe um reino inteiro. E ele está caindo." |
| `videos/o-garoto-da-raposa-de-fogo.mp4` | Kaito, o garoto que a vila despreza porque carrega selada uma raposa de fogo, reprova no exame, é enganado por um traidor e desperta o poder para salvar o mestre Hiro. História original no estilo de anime ninja. | "Toda a vila odeia esse garoto. Nenhum deles sabe o que ele carrega dentro." |

## Série: Máscara em Branco (1ª temporada, 10 episódios)

Anime original criado em conjunto: em Neo-Kagami todo mundo usa uma máscara que molda a sua força com o tempo; quem é tomado pelo ódio e comete um crime racha a máscara e vira um Devorado. Kaito carrega uma máscara em branco ligada ao espírito do guerreiro Kagetsu — e o irmão dele, Sora, é devorado pelo ódio.

| Ep. | Vídeo | Título |
|---|---|---|
| 1 | `videos/mascara-ep01.mp4` | Máscara em Branco (piloto) |
| 2 | `videos/mascara-ep02.mp4` | A Voz na Máscara |
| 3 | `videos/mascara-ep03.mp4` | A Garota da Máscara de Raposa |
| 4 | `videos/mascara-ep04.mp4` | A Primeira Rachadura |
| 5 | `videos/mascara-ep05.mp4` | O Capitão Sem Rachaduras |
| 6 | `videos/mascara-ep06.mp4` | Mil Rostos |
| 7 | `videos/mascara-ep07.mp4` | A Torre do Silêncio |
| 8 | `videos/mascara-ep08.mp4` | Dentro da Máscara do Tigre |
| 9 | `videos/mascara-ep09.mp4` | O Festival das Máscaras |
| 10 | `videos/mascara-ep10.mp4` | O Último Rosto |

Cada episódio tem 90 s, vertical, gancho nos primeiros 5 s e gancho final. Capas em `videos/capa-mascaraNN.jpg`; histórias em `src/stories/mascaraNN.js` e `public/stories/mascaraNN.json`.

**Uso comercial liberado:** a série foi redublada com o [Chatterbox Multilingual](https://github.com/resemble-ai/chatterbox) (licença MIT). Kaito e a narração usam a voz do criador; as personagens femininas, uma voz feminina com autorização da dona; os demais personagens partem de vozes-base do Kokoro-82M (Apache 2.0). Redublagem: `tools/voice_cb.py` + `tools/redub_apply.sh`.

Capas: `videos/capa-<historia>.jpg` (também embutidas nos MP4).

## Como funciona

- Vite + React + Three.js + GSAP; tudo é função pura do tempo `T`, então qualquer quadro é reproduzível.
- `src/stories/<id>.js` monta cenário, personagens e câmeras; `public/stories/<id>.json` tem falas, vozes e gancho.
- Legendas estilo viral (blocos de até 3 palavras, palavra ativa em amarelo) em `src/components/overlay.js`.
- Trilha sintetizada em Web Audio (`src/audio/score.js`) e mixada com as vozes num `OfflineAudioContext`.

## Comandos

```sh
npm install
npm run dev                                   # pré-visualização (?story=dragao|farol|gota|ninja|mascara01..10)
python3 tools/voice_vs.py gota                # gera vozes (VoiceStudio em 127.0.0.1:3900)
node tools/audio.mjs --story gota             # mixagem de pré-visualização
node tools/verify.mjs --story gota 30,2500    # determinismo
node tools/export.mjs --story gota --workers 3   # out/gota.mp4
node tools/cover.mjs --story gota             # videos/capa-gota.jpg
```

## Licença das vozes

- **Máscara em Branco (10 episódios + trailer):** Chatterbox Multilingual (**MIT**), com clonagem a partir de gravações
  autorizadas (criador e voz feminina) e de vozes-base do Kokoro-82M (**Apache 2.0**). **Uso comercial permitido.**
  O Chatterbox insere uma marca d'água inaudível (Perth) no áudio.
- **Contos (dragão, farol, gota, ninja) e minissérie samurai:** continuam com o OmniVoice (**CC-BY-NC**, não comercial)
  até serem redublados.
- As gravações de referência das vozes clonadas ficam fora do repositório.
