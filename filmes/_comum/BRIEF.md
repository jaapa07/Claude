# Série "Contos de Papel e Luz" — 5 curtas no estilo de A Lanterna de São João

Comum a todos:
- Estilo Paper-cut Lightbox (motor em `filmes/_comum/motor/`, mesmo de A Lanterna): camadas de papel recortado, luz por trás, céu noturno azul, luzes quentes.
- **90 s**, 1920×1080, 24 fps, narração pt-BR + legenda (SRT e queimada), trilha com samples (mesma biblioteca).
- **Capa no início**: o quadro 0 é a capa (título + a imagem mais intrigante do filme).
- **Gancho nos primeiros 5 s** (pedido do usuário: "cative a pessoa a assistir já nos primeiros 5 seg"):
  - a voz começa em ≤0,4 s com uma frase de paradoxo/mistério que termina até ~4 s;
  - movimento visível desde o quadro 1 (push de câmera, luz que pisca/apaga), um evento visual entre 2 e 5 s;
  - impacto sonoro no t=0 (nada de intro lenta, nada de tela preta);
  - a capa dura ~1,2 s e se transforma no primeiro plano (dissolve ou o próprio push), sem pausa.
- O mistério do gancho só se resolve na virada final (≥70 s); nenhuma fala morta no meio.
- Voz: OmniVoice do VoiceStudio via `/home/user/ov/bin/python filmes/_comum/voz.py <pasta>`; números por extenso no campo text; checagem automática Whisper (`voices/asr.json`, meta ≥ 0,85).
- Stills: `sh filmes/_comum/still.sh <pasta> t1 t2 …` → `out/stills/folha.jpg`. Render final: `sh filmes/_comum/render.sh <pasta>` (fila global; faz mix, mux, capa.jpg, out/contato.jpg).

| # | Pasta | Título | Voz (OmniVoice) | Gancho (0–4 s) |
|---|---|---|---|---|
| 1 | o-homem-que-roubou-a-lua | O Homem que Roubou a Lua | design: male, young adult, moderate pitch (o neto narra) | "Meu avô roubou a lua. E eu tenho provas." |
| 2 | dez-minutos-de-escuro | Dez Minutos de Escuro | design: female, middle-aged, low pitch | "Às nove da noite, a cidade inteira apagou as luzes. De propósito." |
| 3 | o-farol-que-apagava-as-seis | O Farol que Apagava às Seis | design: male, elderly, low pitch | "Todo dia, às seis da tarde, o farol da ilha apagava. Um minuto exato." |
| 4 | a-ultima-sessao | A Última Sessão | clone da narradora de A Lanterna (voices/L2.wav) | "O cinema da praça tinha uma espectadora só. Toda quinta. Por vinte anos." |
| 5 | o-sino-debaixo-dagua | O Sino Debaixo d'Água | design: male, middle-aged, low pitch | "Quando a represa encheu, a cidade afundou inteira. Mas o sino continua tocando." |
