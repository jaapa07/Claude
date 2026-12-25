"""posts.py: writes EP/post.md for episodes 19 to 24"""
import os
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D={
'natal':dict(ep=24,n='Natal',yt='E se não existisse NATAL? O tio do pavê perdia o emprego 🎄😂 #shorts',d='O tio do pavê ficaria um ano ensaiando à toa. 🎅\nA uva-passa ia morar na rua.\nE o décimo terceiro… bom, senta que tem susto. 💸',q='Uva-passa no arroz: sim ou não?',tags='e se, natal, tio do pavê, uva-passa, ceia, décimo terceiro, papai noel, humor, comédia, shorts',fix='Uva-passa no arroz: SIM ou NÃO? Sem briga na ceia 🍇👇',tt='Sem Natal, o tio do pavê fica desempregado e a uva-passa vai morar na rua 🎄😂 Uva-passa no arroz, sim ou não? 👇',h='#esese #natal #ceia #tiodopave #humor',
 b=['🎅 O tio do pavê perdia o emprego. Um ano inteiro de ensaio, à toa.','🍇 A uva-passa ia morar na rua. (Ninguém convida. Ela aparece.)','🧦 Amigo secreto? Cada um que compre as próprias meias.','💸 E o 13º? Na lei, ele se chama “gratificação de Natal”. Pois é.','🛵 Papai Noel virava entregador. Nota 4: entrou pela chaminé.'],x='Mas uma mesa cheia, com todo mundo falando alto, a gente ia inventar de novo. ❤️',p='Uva-passa no arroz?',a='🟢 SIM, EU AMO 🍇',c='🔴 NÃO, SOCORRO 😱',m='Marca o tio do pavê da sua família 👇 E feliz Natal! 🎄',f=['O 13º salário foi criado pela Lei 4.090, de 1962, com o nome de "Gratificação de Natal para os Trabalhadores". Se o Natal não existisse, o direito poderia ter outro nome: essa parte é brincadeira.']),
'wifi':dict(ep=19,n='Wi-Fi',yt='E se não existisse WI-FI? O pai descobre que o filho já tem 19 😂 #shorts',d='A sala virava um prato de macarrão de tanto fio. 🍝\nA família ia ter que conversar no jantar.\nE o pai descobre que o filho já tem barba. 😳',q='Já pediu a senha antes de dar oi?',tags='e se, wifi, internet, senha do wifi, família, jantar, vizinho, humor, comédia, shorts',fix='Confessa: já pediu a senha antes de dar oi? 📶👇',tt='Sem Wi-Fi, a família conversa no jantar e o pai descobre que o filho já tem 19 😂 Já pediu a senha antes de dar oi? 👇',h='#esese #wifi #internet #familia #humor',
 b=['🍝 Um fio pra cada celular: a sala virava macarrão.','👋 A visita ia ter que dizer “oi” antes de “qual é a senha?”','🧔 O pai, no jantar: “desde quando você tem barba?”','🏠 O vizinho, arrasado: três anos na sua internet, já era da família.','🧴 No banheiro, a volta do grande clássico: o rótulo do xampu.','🤯 E Wi-Fi não quer dizer nada. É sério!'],x='Todo mundo ia conversar mais. Por dois dias. 😅',p='Você já pediu a senha antes de dar oi?',a='🟢 JÁ, CONFESSO 😅',c='🔴 NUNCA! 😇',m='Marca quem chega na sua casa já pedindo a senha 👇',f=['O nome Wi-Fi foi criado pela agência de marcas Interbrand. Segundo Phil Belanger, um dos fundadores da Wi-Fi Alliance, não é sigla de nada ("Wireless Fidelity" veio depois, num slogan).']),
'boleto':dict(ep=20,n='boleto',yt='E se não existisse BOLETO? Sobrava dinheiro e ninguém sabia o que fazer 😂 #shorts',d='Ia sobrar dinheiro no fim do mês, e o brasileiro ia ligar pro banco pra devolver. 💰\nO dia cinco virava feriado nacional. 🎺\nE o boleto, coitado, desempregado.',q='Paga no dia ou no último minuto?',tags='e se, boleto, contas, dinheiro, fim do mês, parcelado, humor brasileiro, comédia, shorts',fix='Você paga no dia ou às 23h59? ⏰👇',tt='Sem boleto, sobra dinheiro no fim do mês e o brasileiro acha que é erro do banco 😂 Paga no dia ou no último minuto? 👇',h='#esese #boleto #contas #dinheiro #humor',
 b=['💰 Ia sobrar dinheiro. E o brasileiro ia ligar pro banco: “deve ter um erro”.','🎺 Dia 5 virava feriado nacional, com desfile e banda.','📬 O carteiro ia ser recebido com abraço.','🍴 A gaveta das contas voltava a guardar talher.','🧳 E o boleto, na sua porta, de malinha: “só queria passar o mês com você”.'],x='Aí alguém parcelou a felicidade em 12 vezes. Adivinha o que chegou. 😭',p='Você paga boleto…',a='🟢 NO DIA CERTO 😇',c='🔴 ÀS 23H59 😅',m='Marca quem tem uma gaveta só de contas 👇',f=['O boleto bancário surgiu no Brasil em 1993. Pode ser pago em dinheiro em bancos e casas lotéricas, por quem não tem conta.']),
'sogra':dict(ep=21,n='sogra',yt='E se não existisse SOGRA? A festa durou até domingo 😂 #shorts',d='Os genros iam fazer festa. Com bolo, balão e discurso. 🎈\nAí chegou o domingo, e ninguém tinha feito a lasanha. 😱',q='A sua sogra é anjo ou general?',tags='e se, sogra, genro, nora, almoço de domingo, lasanha, família, humor, comédia, shorts',fix='Sua sogra é anjo ou general? (Ela pode estar lendo.) 👀👇',tt='Sem sogra, a festa durou até domingo: ninguém fez a lasanha 😂 A sua é anjo ou general? 👇',h='#esese #sogra #familia #domingo #humor',
 b=['🤐 Metade das piadas do Brasil acabava. O tio do churrasco, em silêncio.','🎈 Os genros em festa: bolo, balão e discurso.','🍝 Aí chega domingo, meio-dia. E ninguém fez a lasanha.','🍦 Adeus, pote de sorvete com feijão dentro.','🧦 Ninguém pra dizer: “eu avisei, faltou a meia”.','🛡️ E quem ia defender a nora do próprio filho?'],x='O genro foi o primeiro a chorar. 😭',p='A sua sogra é…',a='🟢 UM ANJO 😇',c='🔴 UM GENERAL 🫡',m='Marca a sua sogra (se tiver coragem) 👇',f=['Episódio de humor, sem dado factual. É uma homenagem às sogras.']),
'banho':dict(ep=22,n='banho',yt='E se não existisse BANHO? O elevador virava filme de terror 😱 #shorts',d='Lotação máxima do elevador: uma pessoa. 😷\nNo ônibus, todo mundo com a cabeça pra fora, igual cachorro. 🐶\nE os maiores cantores do Brasil sem palco.',q='Você canta no chuveiro?',tags='e se, banho, chuveiro, elevador, cantar no chuveiro, brasileiro, humor, comédia, shorts',fix='Qual música você canta no chuveiro? 🎤🚿👇',tt='Sem banho, o elevador vira filme de terror e o Brasil perde milhões de cantores 😂🚿 Você canta no chuveiro? 👇',h='#esese #banho #chuveiro #brasil #humor',
 b=['🛗 Lotação máxima do elevador: UMA pessoa.','🚌 Ônibus às 18h: todo mundo com a cabeça pra fora, igual cachorro.','💘 Primeiro encontro: ao ar livre, contra o vento, a três metros.','💡 A resposta perfeita pra briga só aparece no chuveiro. Três dias depois.','🎤 E o Brasil perdia milhões de cantores.','🌿 O nosso costume de tanto banho vem muito dos povos indígenas. É sério!'],x='Ia durar até a primeira chuva. 🌧️',p='Você canta no chuveiro?',a='🟢 DOU SHOW 🎤',c='🔴 SÓ PENSO NA VIDA 🤔',m='Marca quem demora uma hora no banho 👇',f=['Pesquisas de consumo põem o brasileiro entre os povos que mais tomam banho no mundo (cerca de 12 a 14 por semana, conforme a pesquisa).','Cronistas do século XVI registraram, com espanto, os banhos diários dos povos indígenas; historiadores apontam essa influência no costume brasileiro, junto com o clima.']),
'fofoca':dict(ep=23,n='fofoca',yt='E se não existisse FOFOCA? A vizinha da janela ficava desempregada 😂 #shorts',d='Dona Neide da janela: trinta anos de carreira, sem uma falta. 🪟\nE se você não conhece o outro grupo… a pessoa é você. 😬',q='Sabe de alguma?',tags='e se, fofoca, vizinha, dona neide, grupo de whatsapp, salão de beleza, humor, comédia, shorts',fix='Conta uma fofoca SEM dizer o nome 🤫👇',tt='Todo grupo tem outro grupo igual, só que sem uma pessoa. Se você não conhece esse outro… 😬😂 Sabe de alguma? 👇',h='#esese #fofoca #vizinha #grupo #humor',
 b=['🪟 A dona Neide da janela perdia o emprego. Trinta anos, sem uma falta.','💇 Salão: corta, seca, tchau. Dez minutos.','🤫 “Não conta pra ninguém”: a frase que mais espalha notícia no mundo.','📱 Todo grupo tem outro igual, só que sem uma pessoa. Se você não conhece esse outro… é você.','🔬 Um estudo mediu uns 50 minutos de fofoca por dia. E a maior parte nem é maldade.'],x='Pela frente é conversa. Por trás é fofoca. Se é a dona Neide, é jornalismo. 🎙️',p='Você…',a='🟢 CONTO TUDO 📢',c='🔴 SOU UM TÚMULO 🤐',m='Marca a dona Neide do seu grupo 👇',f=['Estudo da Universidade da Califórnia em Riverside (Robbins e Karan, 2019): em média 52 minutos por dia falando de quem não está presente; cerca de três quartos disso era neutro.','A dona Neide é inventada.'])}
def faz(D):
    for e,d in D.items():
        g='A' if 0 else ''
        open(f'{A}/{e}/post.md','w').write(f"""# Post: E SE… EP {d['ep']} · E se não existisse {d['n']}?
Vídeo: `{e}.mp4` (vertical 9:16) · Capa: `cover.jpg`

## YouTube Shorts
**Título:**
{d['yt']}

**Descrição:**
{d['d']}

💬 {d['q']}
🔔 Segue pra mais "E se…"

{d['h']} #shorts

**Tags:**
{d['tags']}

**Comentário fixado:**
{d['fix']}

## TikTok (curta)
{d['tt']}
{d['h']} #fyp

## Instagram Reels (completa)
E SE NÃO EXISTISSE {d['n'].upper()}?

{chr(10).join(d['b'])}

{d['x']}

{d['p']}
{d['a']}
{d['c']}

{d['m']}
{d['h']} #reels

## Nota de fato (para responder comentários)
{chr(10).join('- '+x for x in d['f'])}
""")
if __name__=='__main__': faz(D)
