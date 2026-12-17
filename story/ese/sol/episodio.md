# E SE O SOL SUMISSE? (EP 1)

Vídeo final: `sol.mp4` (81 s) · capa `cover.jpg` · posts em `post.md`.
Vozes: clonadas com Chatterbox Multilingual (Resemble AI) a partir das duas gravações enviadas: ELA pergunta, ELE responde.

## Roteiro final (diálogo)
- **ELA:** E se o Sol sumisse… agora?
- **ELE:** Você não ia perceber nada. Por oito minutos inteiros.
- **ELA:** Como assim, oito minutos?
- **ELE:** É o tempo que a luz do Sol leva pra chegar aqui. Você ia ver um Sol que já não existe.
- **ELE:** Aí, de repente… o céu apaga.
- **ELA:** E a Lua?
- **ELE:** Some também. A Lua não tem luz própria. Ela só refletia o Sol.
- **ELE:** E sem a gravidade do Sol, a Terra sai da órbita e voa em linha reta, no escuro, a cento e sete mil quilômetros por hora.
- **ELA:** Tá, mas e o frio?
- **ELE:** Em uma semana, dezoito graus negativos.
- **ELE:** Em um ano, setenta graus negativos. O mar congela por cima.
- **ELA:** Então acabou tudo?
- **ELE:** Não. Embaixo do gelo, o fundo do oceano continua líquido por milhares de anos.
- **ELE:** E lá no fundo, perto dos vulcões submarinos, existe vida que nunca precisou do Sol.
- **ELA:** E as pessoas?
- **ELE:** Quem morasse perto do calor da Terra, como na Islândia, poderia resistir. Cidades em cúpulas, plantação com luz artificial.
- **ELA:** Mas pelo menos ia ter aurora boreal, né?
- **ELE:** Nem isso. A aurora é feita pelo vento solar. Sem Sol, o céu fica preto pra sempre.
- **ELA:** Então do que a gente ia sentir mais falta?
- **ELE:** De uma coisa que você vê todo dia e nunca repara.
- **ELE:** O nascer do sol.
- **ELA:** E você? Sobreviveria? Comenta aí.

## Como foi feito
1. `lines.json`: o roteiro, com a voz de cada fala (`v`: `f` ou `m`) e as palavras de destaque da legenda.
2. As falas foram geradas com o Chatterbox Multilingual (pt), clonando `ref_f.wav` e `ref_m.wav`, e salvas em `vo/rawNN.wav`. Cada take foi conferido com Whisper e as falas erradas foram geradas de novo.
3. `python3 ../../engine/voice.py sol` (engine `files`): junta as falas e mede o tempo de cada palavra (Whisper small, pt).
4. `python3 ../../engine/sound.py sol 81`: trilha, efeitos e mixagem a -14 LUFS.
5. `film.html` + `mundo.js`: as cenas 3D (praia, espaço, cidade congelando, mar congelado, fundo do mar, cúpulas, aurora, nascer do sol).
6. `node ../../engine/render.js sol/film.html sol/frames --force` e `python3 ../../engine/encode.py sol`.

As gravações de referência e as falas geradas não vão para o repositório (estão no .gitignore).

## Próximos EPs
2. E se a Lua sumisse? 3. E se ninguém dormisse? 4. E se a Terra parasse de girar? 5. E se as abelhas sumissem?
