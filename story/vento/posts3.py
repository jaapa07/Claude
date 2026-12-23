"""posts3.py: writes post.md for the ten-o'clock horror season (h1..h7): what to paste on each network."""
import os
A = os.path.dirname(os.path.abspath(__file__))
SER = {'h': ('A POUSADA DAS 22H', '🕯️', '#terror #anime #animebrasil #animacao #historiadeterror #suspense #reels #medo #apousadadas22h')}
# title, hook for YouTube/TikTok, body, question with the two options, next, pinned comment
P = {
'h1': ('O quarto treze', 'A batida não vinha da porta. Vinha do ARMÁRIO', """Existe uma pousada que só aparece depois das dez da noite. 🌧️

A Lia entrou procurando o irmão, que sumiu faz um ano.
São só três regras:
🚪 Não abra a porta depois das dez.
🤫 Não responda se te chamarem.
☕ E o café da manhã é até as nove.

"E se eu perder o café?"
"Fique tranquila. Ninguém nunca chegou até o café."

Dez em ponto, a luz apagou. E alguém bateu três vezes…""", 'Você abriria esse armário?', ['🚪 EU ABRO', '🏃 EU JÁ FUI'], 'Dentro do armário 👻', 'Qual regra você ia quebrar primeiro? 🕯️'),
'h2': ('Dentro do armário', 'O fantasma do armário tem medo de FANTASMA', """Tem alguém batendo do lado de dentro do armário. 🚪

"Não me machuca! Eu tenho medo de fantasma!"
"Você É um fantasma."
"Onde? Onde ele ESTÁ?" 👻

O nome dele é Tobias. Está no quarto treze faz quarenta anos.
E ele sabe quem anda pelo corredor toda noite, empurrando um carrinho.
Se você respirar, ela escuta. 🤫""", 'Você dormia nesse quarto?', ['🛏️ DURMO SIM', '🚗 DURMO NO CARRO'], 'A parede de fotos 🖼️', 'Prende a respiração e conta: quantos segundos você aguentou? 🤫'),
'h3': ('A parede de fotos', 'Ela piscou. E a foto do irmão estava GRITANDO', """Na parede da pousada tem uma foto de cada hóspede. 🖼️
Embaixo, a data de entrada. E nenhuma data de saída.

A Lia achou a foto do irmão, com o casaco que ela deu.
Ela piscou. E a foto mudou.

Do lado, tinha uma moldura nova. Vazia.
Com o nome dela. 🕯️""", 'Você olharia pra trás?', ['👀 EU OLHO', '🏃 SÓ CORRO'], 'O corredor sem fim 🚪', 'Quem você levaria pra andar na sua frente nesse corredor? 😅'),
'h4': ('O corredor sem fim', 'Esse corredor só acaba pra quem anda de COSTAS', """Quarto dez. Onze. Doze. E depois do doze… dez de novo. 🚪

"Eu corro aqui faz quarenta anos. E não perdi um quilo." 👻

Só tem um jeito de sair: andar de costas.
Você não vê pra onde vai. Mas vê o que vem atrás.

Três metros de altura. E nenhum rosto. 🕯️""", 'Você entraria?', ['🚪 EU ENTRO', '🙅 NEM COM FOME'], 'O café da manhã 🥣', 'Que música você cantaria pra ela parar? 🎵'),
'h5': ('O café da manhã', 'O dono da pousada TIROU o sorriso. Com as mãos', """A Lia finalmente achou o irmão. 🥣

"Davi! Sou eu, a Lia!"
"Desculpa, moça. Eu te conheço?"

Cada colher daquela sopa apaga uma lembrança.
Ele já tinha tomado trezentas.

"Tem sem glúten?" 👻

E o dono da pousada continuava sorrindo. Até resolver tirar o sorriso. 🕯️""", 'O que tinha embaixo?', ['👄 OUTRA BOCA', '🕳️ NADA'], 'O dono da pousada 👄', 'Qual lembrança você nunca deixaria a sopa apagar? 💛'),
'h6': ('O dono da pousada', 'Quarenta anos se escondendo da pessoa ERRADA', """Toda pousada tem fome. Essa come lembranças. 👄

No porão, a Lia achou um berço vazio. E a foto de uma mulher com um bebê no colo.
A primeira hóspede entregou tudo o que lembrava pra salvar o filho. Até esquecer o próprio rosto.

O bebê cresceu. E voltou pra procurar a mãe. 💧

Aí o Tobias escutou o carrinho parar na porta.
E, dessa vez, ele não se escondeu. 🕯️""", 'Ela vai lembrar do filho?', ['💙 VAI SIM', '💔 NÃO VAI'], 'O check-out 🔑 (o final!)', 'Marca quem ia chorar com esse episódio 💧'),
'h7': ('O check-out', 'Se a sua luz piscar TRÊS vezes, não responda', """O Tobias parou na frente dela. Tremendo. E cantou. 🎵

"Oi, mãe. Desculpa a demora." 💧

A pousada começou a se engolir. As fotos caíram da parede.
E alguém precisou ficar pra trás.

Hoje, a Lia dorme com a luz acesa. Toda noite, às dez, ela pisca duas vezes.
Mas ontem, ela piscou três. 🕯️""", 'A sua luz piscou?', ['💡 DUAS VEZES', '😱 TRÊS VEZES'], None, 'Conta aqui: quantas vezes a sua luz piscou hoje? 💡'),
}
FIM = {'h': ('Fim da temporada! 🕯️ Você quer que a pousada abra de novo? Comenta ABRE.', 'Quer mais uma temporada? Comenta ABRE.')}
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
