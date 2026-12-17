from beats import EP
T={1:"A Marca",2:"O Dragão que te Conhece",3:"O Rei Sem Rosto",4:"Quem é Ela",5:"O Último Portal",6:"Ninguém Mais Vê Ela",7:"O Dia Zero",
11:"O Número Dela",12:"O Arquiteto Acordou",13:"A Cidade Afundada",14:"A Biblioteca das Vidas",15:"O Arquiteto",16:"A Escolha",17:"O Último Guardião"}
FILE={**{e:f"ep0{e}.mp4" for e in range(2,8)},1:"ep01-a-marca.mp4",**{e:f"t2-ep0{e-10}.mp4" for e in range(11,18)}}
P={1:"Você teria coragem de passar pela porta? 🐉 Dia 1 de 7.",2:"99 tentativas. Nenhuma lembrança. Dia 2 de 7 🔥",3:"O rei tinha o seu moletom… e o seu rosto. Dia 3 🌙",
4:"Você salvaria ela ou sairia? Responde 👇 Dia 4",5:"Quem é a menina do hospital? Dia 5 🏥🔥",6:"Ninguém mais vê ela… Dia 6 👻",7:"O dia zero. Final da temporada 1 🔥",
11:"Temporada 2 começou ❄️ Agora o número é dela.",12:"Um olho no céu 👁️ T2 Dia 2",13:"Lia aos 80 anos?! T2 Dia 3 🌊",14:"A biblioteca onde sua vida acaba hoje 📖 T2 Dia 4",
15:"Alguém vai ter que ficar. Quem? T2 Dia 5",16:"O dragão fez a escolha dele 🐉 T2 Dia 6",17:"Final da temporada 2 🌕"}
H={1:"#oultimoportal #historia #misterio #dragao #animacao #serie"}
o=["# Série \"O ÚLTIMO PORTAL\" (temporadas 1 e 2, ~75-95 s por episódio, vertical 9:16)","",
"Animação original (mundo, personagens e criaturas criados do zero, sem relação com nenhuma franquia). Narração em 2ª pessoa (\"você\") com a voz feminina do Chatterbox, legenda palavra a palavra, trilha e efeitos sintetizados (originais, sem direito autoral).","",
"## Estrutura que prende o espectador","- **0-3 s:** gancho direto, já com imagem forte (a mão com o número brilhando, o olho do dragão...).",
"- **Contador fixo no canto:** na T1 são os seus dias (7 → 0); na T2, os dias da Lia (7 → 0). Todo episódio termina com o número caindo.",
"- **Um enigma por episódio**, com \"PAUSA E PENSA\" e contagem de 3 s (pausar e rever conta como retenção).",
"- **Uma revelação + um novo mistério** por episódio; final sempre em cliffhanger com uma palavra para comentar.","",
"## Bíblia do mistério",
"- **T1:** você está em coma há 99 dias, depois de salvar uma menina (a Lia) de um incêndio. Sua mente está presa num mundo com 7 dias para sair. A criaturinha de fogo é a Lia, também em coma (quarto 99), com medo de ficar sozinha; por isso apagava sua memória. No dia zero, você volta e sai com ela. A Lia acorda, e aparece um 7 na mão dela.",
"- **T2:** o mundo congelou e você volta como criaturinha de gelo (papéis invertidos). Surge o Arquiteto, que criou o mundo; a regra é que alguém sempre precisa ficar como guardião. A Lia já viveu 80 anos lá (a Lia velha, o Bibliotecário). O dragão foi o primeiro guardião e escolhe ficar para sempre. O Arquiteto é um menino que nunca acordou e tem medo de ficar sozinho. A Lia diz o nome dele, e todos saem.",
"- **Gancho para a T3:** a lua de verdade tem uma rachadura nova, e no quarto ao lado um menino acorda com um 7 na mão.","",]
for e in [1,2,3,4,5,6,7,11,12,13,14,15,16,17]:
    lab=f"T1 · Episódio {e}" if e<10 else f"T2 · Episódio {e-10}"
    o+=[f"## {lab}: {T[e]}  (`{FILE[e]}`)",f"**Post:** {P[e]}  ","**Hashtags:** #oultimoportal #misterio #enigma #animacao #serie #historia","","Narração:"]
    o+=[f"{i+1}. {t}" for i,(s,t) in enumerate(EP[e])]+[""]
o+=["## Como postar","- Um episódio por dia, no mesmo horário. Na legenda: \"Dia X de 7\" (T2: \"T2 · Dia X\").","- Fixe um comentário com \"Parte seguinte já no perfil 👆\" quando o próximo sair.","- Use as palavras de comentário do final de cada episódio para medir engajamento.","",
"## Cuidados","- A voz é um clone da pessoa do áudio de referência: confirme a autorização dela antes de publicar. O Chatterbox (licença MIT) coloca uma marca d'água inaudível de áudio gerado por IA.","- Eu não ouço áudio: cada trecho de narração foi conferido automaticamente por transcrição (Whisper) e regerado quando não batia, mas vale ouvir antes de postar.","- O tema de coma/hospital é tratado de forma leve, mas se o público for infantil, vale avaliar."]
open('/home/user/Claude/serie-ultimo-portal/SERIE-ROTEIROS.md','w').write("\n".join(o)+"\n")
