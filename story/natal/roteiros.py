# ESPECIAIS DE NATAL: dois filmes de 180 s, histórias e elencos separados. Roda de dentro de story/heroi: gera nat1 e nat2/lines.json
import json, os, re, sys
V={'narradora':(None,.92,.5),'lila':(None,1.24,.75),'noel':('ref/voz2.wav',.74,.85),'cleide':(None,.86,.55),'pisca':('ref/voz1.wav',1.3,.85),'tio':('ref/voz1.wav',.94,.8),
'tia':(None,1.06,.8),'peru':('ref/voz1.wav',.78,.5),'passa':('ref/voz2.wav',.64,.7),'vo':(None,.8,.6),
'floco':('ref/voz1.wav',1.12,.65),'caramelo':('ref/voz2.wav',1.26,.8),'churras':('ref/voz2.wav',.64,.8),'fila':(None,.76,.45),'verao':('ref/voz1.wav',.72,.8),'davi':(None,1.28,.75)}
CV={k:{'ref':r,'pitch':p,'ex':e} for k,(r,p,e) in V.items()}
# voz|texto (*amarelo*, _vermelho_)|pausa depois|como falar
E={}
E[1]='''narradora|Na véspera de Natal, às onze da noite, o Papai Noel *travou*.
noel|Ai! As minhas _costas_!
cleide|De novo? Eu já falei. É para levantar com o *joelho*!
narradora|E ele travou bem na sala da Lila. Uma menina que, todo ano, ganhava *meia*.
lila|Papai Noel! Eu pedi uma *espada*! Faz dez anos que eu peço uma espada!
noel|Mas meia é muito _útil_!
narradora|Foi aí que a mesa da ceia se *mexeu*.|.5
noel|Que horas são? Quase meia-noite? Ah, não. Eles vão _acordar_.
lila|Mas eles quem, Papai Noel?
cleide|Tudo aquilo que vocês *odeiam* no Natal.|.5
narradora|O primeiro foi o *pisca-pisca*. Um ano inteiro embolado dentro de uma caixa.
pisca|Ninguém… me… *desenrola*!|.7
narradora|Ele amarrou a tia. Amarrou o tio. E piscou em três *velocidades*.
tio|Pelo menos, a gente está *bonito*!
noel|Menina, pega o meu gorro! Hoje, você é o Papai *Noel*!
lila|E eu vou ganhar uma *espada*?
cleide|Ganha uma _meia_.
narradora|Mas eram dez anos de meia. Uma amarrada na *outra*.
lila|Golpe… da meia *dupla*!|1.5
narradora|Ela acertou uma lâmpada. E, quando queima uma… queimam _todas_.|.6
pisca|Eu odeio… essa *regra*.|.8
narradora|Então, a porta do *forno* se abriu.|.5
peru|Boa noite. Eu gostaria de falar sobre a *farofa*.
tia|Que farofa?
peru|A que a senhora colocou dentro de _mim_. Sem perguntar.
narradora|Era o *peru*. Dois metros de altura. E dourado por fora.
lila|Cleide! Me *joga*!
cleide|Isso não está no meu _contrato_.
narradora|Mas ela jogou. E a Lila subiu… até a *lua*.
lila|Voadora… *natalina*!|1.5
narradora|O peru caiu na travessa. Já *fatiado*.
tio|Quem quer a *coxa*?
narradora|Só que faltava o pior de todos. Uma bolinha escura rolou de dentro do *arroz*. Depois, mais mil.
noel|Não pode ser. É a _uva-passa_!
passa|Eu sou o Rei Passa! Eu estou no *arroz*! Eu estou na *farofa*! E ninguém nunca me _convidou_!
lila|Golpe da meia *dupla*!|1.0
narradora|A meia grudou na passa. E não saiu _mais_.|.5
passa|Todo ano é igual. Vocês me separam. E me deixam no *canto* do prato. Sozinho.
narradora|A Lila olhou para as meias. Ela também nunca tinha dito *obrigada*.|.5
lila|Você só queria que alguém *gostasse* de você.
passa|Mas quem é que gosta de _uva-passa_?|.6
vo|Eu *gosto*.|.9
narradora|A sala inteira parou. E a vovó pegou um *garfo*.
passa|Que lindo! Espera. Para que o _garfo_?|1.4
vo|Está *docinho*.|.8
narradora|E foi assim que o maior monstro do Natal… acabou com *arroz*.
noel|Menina, você salvou o Natal! Toma o seu *presente*.
lila|É uma _meia_.|.5
cleide|Olha *dentro*.|.7
narradora|Dentro da meia, tinha uma *espada*.|1.1
lila|Feliz Natal!
noel|Feliz Natal! Agora, alguém me ajuda a *levantar*?
narradora|E, lá na cozinha, alguma coisa abriu os olhos dentro do _panetone_.|.6'''
E[2]='''narradora|Natal no Brasil. Quarenta graus na *sombra*. E não tinha sombra.
floco|Eu sou o Floco. O último samurai de *neve*. E eu estou suando.
caramelo|O senhor não está suando. O senhor está _derretendo_.
narradora|O Caramelo era o cachorro da rua. E o único *guia* disponível.
narradora|A missão era simples. Entregar um presente para o Davi. Um menino que nunca tinha visto *neve*.
floco|São dez quarteirões. Até onde eu *chego*?
caramelo|Com esse sol todo? Só até o _terceiro_ quarteirão.
narradora|Logo no primeiro, uma fumaça tapou a rua. Cheirava a *linguiça*.|.4
churras|Quem ousa passar… sem trazer _carvão_?
caramelo|É o Dragão do *Churrasco*! Ele está aceso desde sexta!
churras|O senhor prefere ao ponto… ou bem _passado_?
floco|Técnica do gelo… corte da *cenoura*!|.9
narradora|Sim, a espada era o nariz dele. Ninguém *comentou*.
narradora|O dragão apagou. E os vizinhos choraram. Ainda faltava a *picanha*.
caramelo|Eu cuido da *picanha*.
narradora|Mas o Floco já tinha perdido a barriga.
floco|Eu estou mais *magro*?
caramelo|O senhor está mais _baixo_.
narradora|Depois, veio o shopping. Na véspera de Natal. E, lá dentro, morava a *Fila*.|.4
fila|O senhor já pegou a *senha*?
narradora|A Fila tinha duzentas cabeças. E nenhuma delas _andava_.
fila|O seu número é nove mil. Nós estamos no *quatro*.
floco|Eu não tenho esse tempo! Eu sou feito de *água*!
caramelo|Deixa comigo. Gente! Abriu outro *caixa*!|.6
narradora|As duzentas cabeças correram ao mesmo tempo. E a Fila deu um *nó*.
floco|Técnica do gelo… nevasca *preferencial*!|.9
narradora|Quando eles saíram, o Floco era só uma _cabeça_.
caramelo|Sobe aqui. Eu *levo* o senhor.
narradora|E, no último quarteirão, o céu inteiro ficou *laranja*.|.4
verao|E aí, meu querido? Já passou *protetor*?
caramelo|Ah, não. É o _Verão_!
verao|Natal com neve é coisa de *filme*. Aqui, quem manda sou eu.
floco|Eu só preciso de um *minuto*.
verao|Você não tem nem _nariz_.
narradora|Era verdade. O Caramelo tinha comido a *cenoura*.
caramelo|Eu como quando fico _nervoso_!
narradora|Então, o Floco usou a última técnica. Aquela que só dá para usar uma *vez*.
floco|Técnica final… chuva de *verão*!|1.0
narradora|Ele virou nuvem. A nuvem virou chuva. E o Verão… _apagou_.
verao|Justo hoje! Eu ia para a *praia*!
narradora|O Caramelo chegou na porta do Davi. Sozinho. Com uma caixa *molhada*.|.5
davi|Quem foi que *mandou*?
caramelo|Um amigo. Ele estava com *pressa*.
narradora|Dentro da caixa, tinha só um bilhete. Abra o *congelador*.|.6
narradora|E lá, atrás do pote de sorvete que era *feijão*…|.4
floco|Feliz Natal! Pode fechar a porta? Está *calor*.
davi|É neve! É neve de *verdade*! Como você entrou aí?
floco|Um samurai… nunca *explica*.|.5
narradora|Desde então, todo Natal, o Davi abre o congelador. E os três passam a noite *juntos*.|.5
churras|Com licença. Alguém aí tem… _carvão_?|.6'''
def anc(t):  # palavras obrigatórias: as duas mais longas
    ws=[w for w in re.findall(r'\w+',re.sub(r'[*_]','',t)) if len(w)>3]; k=sorted(ws,key=len)[-2:]; return [w.lower() for w in ws if w in k]
if __name__=='__main__':
  so=[int(a) for a in sys.argv[1:]]
  for n,src in E.items():
    if so and n not in so: continue
    lines=[]
    for r in src.split('\n'):
        p=r.split('|')+['']*3; v,t=p[0],p[1]; key={}; assert v in CV,v
        for m in re.finditer(r'(?<!\w)([*_])([^*_]+?)\1',t):
            for w in m.group(2).split(): key[re.sub(r'^\W+|\W+$','',w)]='yellow' if m.group(1)=='*' else 'red'
        clean=re.sub(r'[*_]','',t); L={'voice':v,'text':clean,'key':key,'must':anc(t),'say':(p[3] or clean).replace('…','...').replace('?!','?')}
        if p[2]: L['pause']=float(p[2])
        lines.append(L)
    os.makedirs(f'nat{n}',exist_ok=True); used={l['voice'] for l in lines}
    json.dump({'engine':'chatterbox','voice':'narradora','speed':1.1,'lang':'pt-br','align':'estimate','ov_seed':7,'cb_voices':{k:CV[k] for k in CV if k in used},'lines':lines},open(f'nat{n}/lines.json','w'),ensure_ascii=False,indent=1)
    print(n,len(lines),sum(len(l['text'].split()) for l in lines))
