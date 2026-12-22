"""posts.py: writes epN/post.md for eps 2 to 7 (what to paste on each network)."""
import os
A = os.path.dirname(os.path.abspath(__file__)); TAG = '#anime #shonen #animacao #animebrasil #historiaanimada #fantasia #reels #storytelling #oultimovento'
P = {
2: ('O outro lado do vento', 'Ele pulou no portal e caiu PRA CIMA', """Ren pulou no portal. E caiu… pra cima. 🙃

Do outro lado, o mundo é de cabeça pra baixo: ilhas voando, cachoeiras subindo e nenhum som. 🏝️
Cada vento que o monstro comeu virou uma lanterna. 🏮 São milhares.
E uma delas sabia o nome dele.

⚔️ O ÚLTIMO VENTO · EP 2: O outro lado do vento

Agora faltam três sopros perdidos. Qual você queria ter?
🔥 FOGO
❄️ GELO
⚡ TEMPESTADE
Comenta aqui! 👇

Salva pra não perder o EP 3: O sopro do fogo 🦁""", 'Qual sopro é a sua cara? 🔥 ❄️ ou ⚡', 'O sopro do fogo'),
3: ('O sopro do fogo', 'O leão gigante não estava com raiva. Estava sujo', """Dentro de um vulcão existia uma cidade inteira de ferreiros. 🌋
Mas fogo sem vento não respira. E tudo virou cinza.

Só sobrou o guardião: um leão de pedra do tamanho de um castelo. Furioso. 🦁
A Yuna gritou "ataca!".
E o Ren fez a única coisa que sabia fazer: ele varreu. 🧹

⚔️ O ÚLTIMO VENTO · EP 3: O sopro do fogo

E você, o que teria feito?
⚔️ ATACADO o leão
🧹 VARRIDO o leão
Comenta aqui! 👇

Salva pra não perder o EP 4: O sopro do gelo ❄️""", 'Seja sincero: atacava ou varria? ⚔️ ou 🧹', 'O sopro do gelo'),
4: ('O sopro do gelo', 'O que estava dormindo embaixo do gelo?', """No reino do gelo, até o tempo parou. ❄️
As ondas congelaram no ar. As cachoeiras viraram vidro.

E a Yuna está sumindo. Ela é feita de vento, e o vento está acabando. 💨
O espelho de gelo disse pro Ren: "Você é só um menino que varre o chão."
Ele respondeu: "É. Eu sou isso mesmo." E varreu.
Embaixo da neve, uma coisa enorme abriu o olho… 🐋

⚔️ O ÚLTIMO VENTO · EP 4: O sopro do gelo

Será que dá tempo de salvar a Yuna?
💙 DÁ TEMPO
💔 NÃO DÁ
Comenta aqui! 👇

Salva pra não perder o EP 5: A arena da tempestade ⚡""", 'Dá tempo de salvar a Yuna? 💙 ou 💔', 'A arena da tempestade'),
5: ('A arena da tempestade', 'A máscara do monstro rachou, e tinha um olho de GENTE', """Uma arena de pedra em cima da tempestade. ⛈️
E o Devorador já estava lá, esperando.

Fogo na direita. Gelo na esquerda. A arena despencando nas nuvens. ⚡
Até que a máscara do monstro rachou… e por trás dela tinha um olho de gente. 👁️

O Ren parou só um segundo.
E um segundo foi o bastante. 💔

⚔️ O ÚLTIMO VENTO · EP 5: A arena da tempestade

Quem está atrás da máscara? Comenta o seu palpite! 👇

Salva pra não perder o EP 6: A verdade do Devorador 🎭""", 'Palpite: quem está atrás da máscara? 🎭', 'A verdade do Devorador'),
6: ('A verdade do Devorador', 'O vilão era o herói que todo mundo esqueceu', """O Ren acordou no lugar onde o vento guarda as memórias. 🍂
E a mais velha tinha mil anos: uma árvore pequena, um templo novo e dois irmãos.

A Yuna cantava pro vento. O Kaito varria o chão. 🧹
Um dia o castelo começou a cair, e ele disse: "Deixa comigo. Eu aguento."
Mil anos segurando o céu sozinho. Ninguém agradeceu. Ninguém lembrou. 💜

⚔️ O ÚLTIMO VENTO · EP 6: A verdade do Devorador

Dá pra perdoar o Devorador?
💚 SIM
💔 NÃO
Comenta aqui! 👇

Salva pra não perder o FINAL: EP 7 🏯🔥""", 'Você perdoaria o Kaito? 💚 ou 💔', 'O final'),
7: ('O final', 'Ninguém precisa segurar o céu sozinho (FINAL)', """O castelo caía. E dessa vez não tinha vento pra segurar. 🏯💥

Fogo, gelo e tempestade, os três sopros de uma vez… e não foi o bastante.
Aí o Ren ouviu um barulho.
Uma vassoura. Depois dez. Depois a vila inteira. 🧹🧹🧹

"Ninguém precisa segurar o céu sozinho."

⚔️ O ÚLTIMO VENTO · EP 7: O FINAL

Obrigado por assistir até aqui 🍃💚
Qual episódio foi o seu favorito? 1, 2, 3, 4, 5, 6 ou 7?
E me conta: qual história vem agora? 👇

Marca aquela pessoa que precisa ouvir que não está sozinha 💨""", 'Qual foi o seu episódio favorito? 1 a 7 👇', None)}
if __name__ == '__main__':
    for n, (t, g, ig, fix, px) in P.items():
        ig = ig.replace('⚔️ ATACADO o leão', '⚔️ ATACADO').replace('🧹 VARRIDO o leão', '🧹 VARRIDO').replace('E você, o que teria feito?', 'Você teria ATACADO ou VARRIDO o leão?')
        corpo = '\n'.join(l for l in ig.split('\n') if not l.startswith(('Salva', 'Marca'))).strip()
        open(f'{A}/ep{n}/post.md', 'w').write(f"""# O ÚLTIMO VENTO · EP {n}: {t}

Vídeo: `ep{n}_hd.mp4` (1080x1920, 30 fps, para postar; já abre com a capa animada) · Capa parada: `cover.jpg` · Capa animada em separado: `capa_animada.mp4`

## YouTube Shorts
**Título:** {g} | O ÚLTIMO VENTO EP {n}

**Descrição:**
{corpo}
{'Próximo: EP ' + str(n + 1) + ': ' + px + '.' if px else 'Fim da primeira temporada.'}
#anime #shonen #animacao #historia #shorts

## TikTok
{g} 🍃 O ÚLTIMO VENTO, EP {n}. {fix} #anime #shonen #animacao #historias #fyp

## Instagram (Reels)
{ig}

{TAG}

**Comentário fixado:** {fix}
""")
