# Contos de 90 Segundos

Quatro curtas animados originais, verticais (1080×1920, 60 fps, 90 s), com vozes geradas pelo
[VoiceStudio](https://github.com/debpalash/VoiceStudio) (motor OmniVoice) e um gancho forte nos 5 segundos iniciais.

| Vídeo | História | Gancho (0–5 s) |
|---|---|---|
| `videos/o-milesimo-dragao.mp4` | Hana dobra mil dragões de papel para que o avô acorde — e o milésimo ganha vida para levá-la ao Templo dos Desejos. | "Ela dobrou novecentos e noventa e nove dragões de papel. O milésimo… acordou." |
| `videos/o-farol-no-fim-do-mundo.mp4` | Takeshi mantém o farol aceso há 40 anos esperando o filho, Ren — até a maior tempestade do mundo trazer uma resposta. | "Há quarenta anos, ele acende o mesmo farol. Esta noite… alguma coisa respondeu." |
| `videos/o-reino-dentro-da-gota.mp4` | Um reino inteiro vive dentro de uma gota de chuva que está caindo. | "Dentro desta gota de chuva existe um reino inteiro. E ele está caindo." |
| `videos/o-garoto-da-raposa-de-fogo.mp4` | Kaito, o garoto que a vila despreza porque carrega selada uma raposa de fogo, reprova no exame, é enganado por um traidor e desperta o poder para salvar o mestre Hiro. História original no estilo de anime ninja. | "Toda a vila odeia esse garoto. Nenhum deles sabe o que ele carrega dentro." |

Capas: `videos/capa-<historia>.jpg` (também embutidas nos MP4).

## Como funciona

- Vite + React + Three.js + GSAP; tudo é função pura do tempo `T`, então qualquer quadro é reproduzível.
- `src/stories/<id>.js` monta cenário, personagens e câmeras; `public/stories/<id>.json` tem falas, vozes e gancho.
- Legendas estilo viral (blocos de até 3 palavras, palavra ativa em amarelo) em `src/components/overlay.js`.
- Trilha sintetizada em Web Audio (`src/audio/score.js`) e mixada com as vozes num `OfflineAudioContext`.

## Comandos

```sh
npm install
npm run dev                                   # pré-visualização (?story=dragao|farol|gota|ninja)
python3 tools/voice_vs.py gota                # gera vozes (VoiceStudio em 127.0.0.1:3900)
node tools/audio.mjs --story gota             # mixagem de pré-visualização
node tools/verify.mjs --story gota 30,2500    # determinismo
node tools/export.mjs --story gota --workers 3   # out/gota.mp4
node tools/cover.mjs --story gota             # videos/capa-gota.jpg
```

## Licença das vozes

As vozes foram geradas com o OmniVoice, distribuído sob licença **CC-BY-NC** (não comercial).
Estes vídeos **não podem ser usados comercialmente** (monetização, anúncios, clientes) sem trocar as vozes
por um motor com licença comercial.
