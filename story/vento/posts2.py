"""posts2.py: writes post.md for the two comedy seasons (m1..m7, v1..v7): what to paste on each network."""
import os
A = os.path.dirname(os.path.abspath(__file__))
SER = {'m': ('MARMITA PRO REI DEMÔNIO', '🍱', '#anime #animebrasil #animacao #humor #comedia #entregador #reels #historiaanimada #marmitaproreidemonio'), 'v': ('VOVÓ SUPREMA', '🩴', '#anime #animebrasil #animacao #humor #comedia #vovo #reels #historiaanimada #vovosuprema')}
# title, hook for YouTube/TikTok, body, question with the two options, next, pinned comment
P = {
'm1': ('O pedido', 'O pior entregador do reino aceitou SEM LER o endereço', """O Zeca é o pior entregador do reino. ⭐ Nota 0,3.
Já entregou sopa de cabeça pra baixo. Já entregou bolo… sentado em cima. 🎂

Aí chegou um pedido: uma marmita, gorjeta de MIL moedas. 💰
Ele aceitou sem ler o endereço.
Era o castelo do Rei Demônio. 👹
E se a comida esfriar, o mundo acaba.""", 'Você aceitaria essa entrega por mil moedas?', ['💰 EU ACEITO', '🏃 TÔ FORA'], 'O dragão do pedágio 🐉', 'Por quanto você entregava essa marmita? 💰'),
'm2': ('O dragão do pedágio', 'O dragão cobrou pedágio, e não tinha troco', """No meio da ponte tinha um dragão. E uma cancela. 🐉🚧
Pedágio: dez moedas. O Zeca só tinha uma nota de cinquenta.
A dragona não tinha troco.

Cartão? A maquininha derreteu. "Toda semana derrete uma." 🔥
Foi aí que a mochila arrotou… 🎒""", 'A sua mãe também manda levar o casaco?', ['🧥 SEMPRE', '🥵 ATÉ NO CALOR'], 'A floresta sem sinal 📵', 'Marca quem só sai de casa com casaco 🧥'),
'm3': ('A floresta sem sinal', 'Eles pediram informação pra uma ÁRVORE', """Existe uma floresta de onde ninguém volta. 🌲
Não é por causa dos monstros. É porque não pega sinal. 📵

O GPS disse "boa sorte" e desligou.
Então eles pediram informação pra uma árvore:
"Segue reto, passa a pedra, vira onde ERA a padaria." 🥖
Fechou faz trezentos anos.""", 'Quem é esse ladrão de marmita?', ['🦸 UM HERÓI', '🦹 UM GOLPISTA'], 'O herói de verdade ⚔️', 'Quem aí também explica caminho com "onde era"? 😂'),
'm4': ('O herói de verdade', 'Ele estava gritando o nome do golpe. O monstro não esperou', """Astolfo, o herói escolhido. ✨ Espada, capa e um vento particular no cabelo.
Ele comeu o bife. "O bife era do mal." 🥩😈

Aí apareceu um monstro de pedra do tamanho de um prédio, e ele foi gritar o nome do golpe:
"Lâmina Sagrada Suprema da Luz Eterna do Amanhecer Dourado da…"
PÁ. 💥

O Zeca só fez uma pergunta: "O senhor já almoçou?" 🥗""", 'Qual seria o nome do seu golpe?', ['✍️ ESCREVE AÍ', '😱 EU SÓ CORRO'], 'A marmita esfriou 🥶', 'Escreve aqui o nome do SEU golpe ⚔️ (quanto maior, melhor)'),
'm5': ('A marmita esfriou', 'O bebê dragão só soltava fumacinha. Até chamarem ele de BEBÊ', """Menos quarenta graus. 🥶
Estava tão frio que a palavra do Zeca congelava no ar… e caía no pé dele. 🧊

A marmita esfriou. Fim do mundo em três minutos. ⏳
E o único dragão da equipe só solta fumacinha. 💨
Até alguém lembrar da mãe dele, na frente de todo mundo, chamando ele de bebê… 🔥""", 'O que te deixa bravo na hora?', ['👶 "MEU BEBÊ!"', '🥶 COMIDA FRIA'], 'O interfone do castelo 🔔', 'O que te faz soltar fogo pela boca? 🔥'),
'm6': ('O interfone do castelo', 'O castelo mais assustador do mundo tem INTERFONE', """A porta mais assustadora do mundo. 🏰
E do lado da porta… um interfone.

— Quem é?
— É a marmita.
— Que marmita?
— A que pediram.
— Quem pediu?
— O REI DEMÔNIO!
— Qual bloco? 🔔

Depois: mil degraus. E o elevador está em manutenção desde o ano 300. 🛗""", 'Por que os esqueletos têm balões?', ['🎂 É FESTA', '☠️ É ARMADILHA'], 'O Rei Demônio 👹 (o final!)', 'Marca o porteiro que pergunta "qual bloco?" 😂'),
'm7': ('O Rei Demônio', 'O motivo do Rei Demônio pedir aquela marmita', """Sete dias de atraso. 👹
Dentro da marmita: meio arroz, zero bife e um dragão dormindo. 🍱🐉

O castelo tremeu. O mundo inteiro prendeu a respiração.
Aí o Rei Demônio olhou bem… e uma lágrima caiu no trono. 💧
"Hoje é o meu aniversário. Todo ano eu convido. E ninguém vem." 🎂""", 'Você iria nessa festa?', ['🎂 COM PRESENTE', '🍗 SÓ PELA COMIDA'], None, 'Quem você levaria pra festa do Rei Demônio? 🎉'),
'v1': ('O chinelo', 'Trinta ninjas invadiram o quintal da pessoa ERRADA', """Durante cinquenta anos, uma guerreira venceu todas as batalhas do mundo. ⚔️
Hoje ela tem setenta e oito anos. E joelho ruim. 👵

Aí trinta ninjas invadiram o quintal dela. 🥷
Sem limpar o pé.

A vovó suspirou. Abaixou devagar.
E tirou o chinelo. 🩴""", 'A sua avó também tem o golpe do chinelo?', ['🩴 NUNCA ERRA', '🥄 É COLHER DE PAU'], 'A receita roubada 🎂', 'Quem já desviou de um chinelo teleguiado? 🩴'),
'v2': ('A receita roubada', 'Os ninjas subiram o penhasco. A vovó foi de ÔNIBUS', """Roubaram a receita do bolo de fubá da vovó. 🎂
"Vó, é só um bolo."
Foi a última vez que o Téo disse isso.

Os ninjas escalaram o penhasco mais alto do reino. 🧗
Ela foi de ônibus. Chegou antes. 🚌
"Idoso tem preferência."

E na bolsa dela tinha uma bala de dezessete anos atrás… 🍬""", 'O que a sua avó leva na bolsa?', ['🍬 BALA ANTIGA', '🧥 OUTRO CASACO'], 'O treinamento 🥋', 'Qual a coisa mais aleatória que já saiu da bolsa da sua avó? 👜'),
'v3': ('O treinamento', 'A prova final: dobrar um LENÇOL DE ELÁSTICO', """"Vó, me ensina a lutar!" 🥋
Primeiro golpe: buscar pão e voltar com o troco certo. 🥖

Lavou louça embaixo da cachoeira. 🌊
Carregou todas as sacolas em uma viagem só. 🛍️
E aí veio a prova que enlouqueceu os maiores mestres:
dobrar um lençol de elástico. 😱

"O canto está dentro de você." 🧘""", 'Você sabe dobrar lençol de elástico? Seja sincero', ['🧙 SEI, SOU MESTRE', '🌀 FAÇO UMA BOLA'], 'O gato espião 🐈‍⬛', 'Confessa: você dobra ou faz uma bola? 🌀'),
'v4': ('O gato espião', 'Ela venceu 47 guerreiros SENTADA, só fazendo perguntas', """O gato confessou: ele é um espião. 🐈‍⬛ E recebe em sardinha. 🐟

O Torneio das Mil Lâminas reúne os guerreiros mais fortes do planeta. ⚔️
E a vovó, com uma sacolinha.

— Eu treinei quarenta anos no vulcão!
— Quarenta anos? E nunca arrumou uma namorada?
Ele saiu chorando. 😭""", 'Qual pergunta da família te derruba?', ['💍 "E O NAMORO?"', '📞 "LIGOU PRA SUA MÃE?"'], 'Avó contra neto 🥊', 'Qual pergunta de família é golpe fatal? 💀'),
'v5': ('Avó contra neto', 'Alguém finalmente ACERTOU a guerreira mais forte do mundo', """A final do torneio: avó contra neto. 🥊
"Eu quero provar que eu cresci!"
"Cresceu mesmo. Essa calça tá curta." 👖

Golpe das Sacolas Infinitas! 🛍️ Ela desviou tricotando. 🧶
Técnica do Lençol Fantasma! 👻
E pela primeira vez em cinquenta anos, alguém acertou a Suprema…""", 'Quem ganha: a sua avó ou você?', ['👵 ELA, SENTADA', '🏃 EU, SE CORRER'], 'O Lorde Kuro 🌑', 'Ela perdeu ou DEIXOU ele ganhar? 👀'),
'v6': ('O Lorde Kuro', 'O Imperador das Trevas foi reconhecido… pela VOVÓ', """No topo do céu, o Lorde Kuro esperava no escuro. 🌑
"Finalmente. Eu esperei trinta anos por este momento."
"Que escuridão é essa? Vai estragar a vista, menino."
E ela acendeu a luz. 💡

A vovó olhou bem. Limpou os óculos. Olhou de novo. 👓
"…Quinho? Eu troquei a sua fralda, Quinho." 👶""", 'Você já fugiu de levar o lixo?', ['🏃 TÔ FUGINDO AGORA', '🗑️ LEVO CHORANDO'], 'O ingrediente secreto 🎂 (o final!)', 'Há quanto tempo você está devendo levar o lixo? 🗑️'),
'v7': ('O ingrediente secreto', 'O ingrediente secreto do bolo da vovó não estava na receita', """Um lorde do tamanho de uma montanha. ⛰️ Contra uma vovó de um metro e meio. 👵
"Téo. Segura a minha bolsa." 👜

O céu rachou no meio. 🩴⚡
Mas o que doía no Lorde Kuro era outra coisa:
"O meu bolo nunca ficou igual ao seu!" 😭

A vovó só fez uma pergunta: "Menino, você comeu sozinho?" 💛""", 'Quem faz o melhor bolo do mundo?', ['👵 MINHA AVÓ', '📣 MARCA AÍ'], None, 'Marca quem faz o melhor bolo do mundo 🎂💛'),
}
FIM = {'m': ('Fim da temporada! 🎉 Salva o perfil: VEM AÍ… VOVÓ SUPREMA 🩴', 'Vem aí: VOVÓ SUPREMA.'), 'v': ('Fim da temporada! 💛 Qual história você quer ver agora? Escreve aqui embaixo!', 'Qual história vem agora? Comenta!')}
if __name__ == '__main__':
    for e, (tit, gan, corpo, perg, ops, prox, fix) in P.items():
        s, em, tag = SER[e[0]]; n = int(e[1]); o = '\n'.join(ops); com = f"{corpo}\n\n{em} {s} · EP {n}: {tit}\n\n{perg}{'' if perg.endswith('?') else '!'}\n{o}\nComenta aqui! 👇"
        fi, fy = (f'Salva pra não perder o EP {n+1}: {prox}', f'Próximo: EP {n+1}: {prox}') if prox else FIM[e[0]]
        open(f'{A}/{e}/post.md', 'w').write(f"""# {s} · EP {n}: {tit}

Vídeo: `{e}_hd.mp4` (1080x1920, 30 fps, para postar; já abre com a capa animada) · Capa parada: `cover.jpg` · Capa animada em separado: `capa_animada.mp4`

## YouTube Shorts
**Título:** {gan} | {s} EP {n}

**Descrição:**
{com}
{fy}
{' '.join(tag.split()[:5])} #shorts

## TikTok
{gan} {em} {s}, EP {n}. {fix} {' '.join(tag.split()[:5])} #fyp

## Instagram (Reels)
{com}

{fi}

{tag}

**Comentário fixado:** {fix}
""")
        assert len(f'{gan} | {s} EP {n}') <= 100, (e, len(f'{gan} | {s} EP {n}'))
