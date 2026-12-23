# CHULÉ: 7 episódios, temporada fechada. Roda de dentro de story/heroi: gera chu1..chu7/lines.json
import json, os, re, sys
V={'narradora':(None,.92,.5),'juca':('ref/voz1.wav',1.22,.7),'bia':(None,1.2,.6),'vo':(None,.82,.75),'fungo':('ref/voz2.wav',1.34,.8),
'prefeito':('ref/voz1.wav',1.0,.85),'velho':('ref/voz1.wav',.76,.65),'ogro':('ref/voz2.wav',.68,.8),'conde':('ref/voz1.wav',.86,.5),
'zumbi':('ref/voz1.wav',.68,.35),'lobo':('ref/voz2.wav',.8,.85),'ventosa':(None,.74,.85),'lixa':(None,1.0,.45),'rei':('ref/voz2.wav',.64,.55)}
CV={k:{'ref':r,'pitch':p,'ex':e} for k,(r,p,e) in V.items()}
# voz|texto (*amarelo*, _vermelho_)|pausa depois|como falar
E={}
E[1]='''narradora|Esta é a Vila Cheirosa. A cidade mais *perfumada* do mundo.
narradora|Aqui, até o lixo usa *perfume*.
prefeito|Cidadãos! Faz dez anos que nenhum _monstro_ pisa aqui! E tudo isso graças a *mim*!
narradora|O verdadeiro motivo mora no fim da rua. E tem dois *pés*.
vo|Juca! Tira o sapato lá _fora_! A planta nova acabou de morrer!
juca|Mas ela era de *plástico*, vó!
vo|Eu sei! É por isso que eu estou _preocupada_!|.3
narradora|Juca é educado, é carinhoso… e tem o pior *chulé* da história.
fungo|Pior, não! O mais *premiado*!
narradora|E este aqui é o Fungo! Ele mora no pé do Juca. Entre o *dedão* e o vizinho.
fungo|Eu não pago aluguel. Mas a vista é _horrível_.
prefeito|Juca, a cidade ama você. De _longe_. Por isso, você vai usar isto aqui.
narradora|Era uma bota de *ferro*. Com três cadeados.|.3
juca|E quando é que eu posso tirar?
prefeito|Quando você mudar de _cidade_!
bia|Eu achei que combinou com você.
narradora|Bia é a única amiga dele. Ela nasceu sem sentir *cheiro*. Que sorte.
narradora|Naquela noite, pela primeira vez em dez anos, a cidade ficou sem *chulé*.|.5
narradora|E alguma coisa, na floresta… respirou _fundo_.
ogro|Que cheirinho bom… de *gente*!
prefeito|Um monstro! Salvem as crianças! E, antes delas, o _prefeito_!
ogro|Eu vou comer todo mundo! Em ordem *alfabética*!
narradora|O exército atacou com tudo o que tinha. *Perfume*.
ogro|Hum… Já vem *temperado*!
juca|Ei, feioso! Solta a minha _avó_!
ogro|Olha só! Um lanchinho… na *embalagem*!
narradora|E ele mordeu a bota. Um cadeado. Dois cadeados. _Três_.|.6
fungo|Bom dia, *freguês*.
juca|Chulé… *supremo*!|1.9
ogro|Mamãe? Eu estou vendo uma *luz*.|.9
narradora|O ogro caiu. As árvores também. E um passarinho que não tinha _nada_ com isso.
prefeito|O Juca é um herói! Não, não precisa chegar _perto_! Parabéns!
bia|Juca… e os *outros*?
juca|Que _outros_?|.5
narradora|Na floresta, mais olhos se abriram. E todos estavam com *fome*.|.8'''
E[2]='''narradora|Depois do ogro, Juca virou o herói oficial. O salário era uma *medalha*. De papelão.
prefeito|E um escritório só seu! A dois quilômetros _daqui_!
juca|Isto aqui é um *buraco*.
prefeito|E a vista? Dá para ver o *céu*!|.3
narradora|Naquela noite, chegou um visitante. Muito fino. Muito _pálido_.
conde|Boa noite. Eu sou o Conde *Refinado*. Vampiro. Mas de boa família.
narradora|Ele não morde qualquer um. Ele *experimenta*.
velho|Socorro! Ele me chamou de _vinagre_!
conde|Safra antiga. Gosto de remédio. E muita *fofoca*.
conde|O prefeito? Não, obrigado. É só _espuma_.
prefeito|Eu estou ofendido! Mas estou *vivo*!
bia|Juca, esse vampiro só morde no *pescoço*. E vem atrás de você.
juca|Então a gente precisa mudar o *cardápio*.
narradora|O plano era simples. O Juca ia dormir… ao *contrário*.
fungo|Espera. Eu vou ser o _pescoço_? Eu nem passei creme!|.4
conde|Ah, um jovem. Pele grossa. Aroma forte. Isto é… *queijo*?
fungo|Da casa. Feito à *mão*.
conde|Sinto notas de madeira. De meia molhada. E de… _arrependimento_.
narradora|E ele *mordeu*.|1.6
conde|Eu tenho oitocentos anos. Eu vi guerras. Eu vi a _peste_.
conde|A peste era *melhor*!
narradora|Ele tentou virar morcego. O morcego _desmaiou_.|.4
conde|Abram a janela! Eu prefiro o *sol*!
narradora|E foi assim que um vampiro pediu para ver o *amanhecer*.
conde|Que dia… *lindo*.|1.1
narradora|Ele virou pó. E o pó saiu _correndo_.
velho|Ele me mordeu! E agora eu tenho uma sede horrível… de *fofoca*!
bia|Isso o senhor já *tinha*.
prefeito|Para homenagear o nosso herói, uma estátua! *Minha*!
juca|Fungo, você ouviu esse barulho?
fungo|Ouvi. Vem lá de baixo. Vem do _cemitério_.|.9'''
E[3]='''narradora|O cemitério da Vila Cheirosa estava lotado. Naquela noite, ele *esvaziou*.
zumbi|Cérebro… *cérebro*…
narradora|Eram duzentos zumbis. E eles foram direto para a *prefeitura*.
zumbi|Aqui não tem _nada_. Vamos embora.
prefeito|Vocês viram? Eu *negociei*!|.3
narradora|Então, os zumbis foram para a *escola*.
bia|Juca! Eles estão comendo a _biblioteca_!
juca|Deixa comigo. Chulé… *supremo*!|1.6
narradora|Nada. Nem uma _tosse_.|.5
zumbi|Menino, a gente já *morreu*.
zumbi|Eu não tenho nem nariz. Ele caiu na _terça_.
fungo|Isso nunca aconteceu comigo antes! Eu *juro*!
juca|E agora, Bia?
bia|Ei, moço! Por que vocês não estão _descansando_?
zumbi|Porque o prefeito vendeu o cemitério! Vai virar _estacionamento_!
prefeito|Mas é um estacionamento *verde*!
narradora|Todo mundo olhou para o prefeito. Até um zumbi que só tinha um _olho_!|.4
zumbi|A gente só queria dormir. Mas ninguém dorme com esse *trator*.
juca|Fungo, a gente vai trabalhar na *obra*.
narradora|E Juca pisou descalço no cemitério.|1.6
narradora|O trator derreteu. O contrato pegou _fogo_. E o engenheiro virou padeiro.
prefeito|Não! Agora ninguém nunca mais vai construir _aqui_!
juca|Essa era a *ideia*.
zumbi|Eu não sinto cheiro. Mas eu sinto uma grande *paz*.
narradora|Um por um, eles voltaram para a cova. E puxaram a terra… como um *cobertor*.
zumbi|Boa noite, menino. Me acorda… *nunca*.|.7
vo|Esse aí era o seu *avô*.
juca|O vovô? E por que a senhora não falou com ele?
vo|Porque ele ainda me deve _dinheiro_.|.4
narradora|O menino do chulé estava ficando *famoso*.
fungo|Famoso até demais. Tem alguém cheirando a gente. Bem de _longe_.
lobo|*Achei*.|.9'''
E[4]='''narradora|O nariz do lobisomem é o melhor do mundo. Ele sente um *bife* a quarenta quilômetros.
lobo|Hum… Duzentas pessoas. Três com medo. E uma… mas o que é _isso_?
narradora|Isso estava se arrumando para uma *festa*.
juca|Vó, eu estou bonito?
vo|Está lindo! Só não levanta o _pé_.
narradora|Era o baile da escola. A primeira vez que alguém convidava o *Juca*.
bia|Eu convidei porque você dança mal. E eu também danço _mal_.
narradora|Enquanto isso, o lobisomem corria. Faltavam *trinta* quilômetros.
lobo|Os meus olhos estão ardendo. Deve ser o *vento*.
prefeito|Juca! Que surpresa! O seu lugar é ali. Do lado de _fora_.
narradora|*Vinte* quilômetros. O lobisomem fechou o nariz com um pregador.
lobo|Agora sim! Agora eu *pego* ele!
narradora|*Dez* quilômetros. O pregador derreteu.|.3
juca|Bia, por que você não tem medo do meu *pé*?
bia|Porque eu não sinto cheiro. De nada. Nem de *flor*. Nem de *bolo*.
juca|Isso é triste.
bia|Um pouco. Mas todo mundo foge de você… e aí sobrou um melhor amigo só para *mim*.|.5
narradora|*Um* quilômetro. Ele já não tinha mais pelo.
lobo|Eu sou o terror da noite! Eu sou… eu sou… quem sou _eu_?
narradora|E, às nove em ponto, a porta do baile *caiu*.|.8
lobo|Eu vim… devorar… o dono… desse _pé_.
juca|Esse pé é meu! Você quer *dançar*?|.4
narradora|A música parou. E, no silêncio, o sapato do Juca… *abriu*.|.6
lobo|Ah, _não_.
fungo|Boa noite, meu povo! Hoje tem *show*!|1.6
narradora|O lobisomem uivou. Depois latiu. Depois, pediu um _advogado_.
lobo|Diz para a minha família… que eu morri *lutando*.
bia|Mas você morreu na _entrada_.|.5
narradora|Ele caiu duro no meio da pista. E ganhou o concurso de *dança*.
velho|Que final! Que *entrega*!
narradora|Foi a melhor noite da vida do Juca. Até alguém gritar lá no *lago*.
prefeito|O lago! O lago criou _braço_!|.9'''
E[5]='''narradora|Quem manda no lago é a Dona *Ventosa*. Ela tem oito braços e nenhuma _paciência_.
ventosa|Quem foi que jogou _sabonete_ na minha sala?
narradora|Foi o prefeito. Toda sexta, a cidade jogava o lixo no lago. Mas era lixo *perfumado*.
prefeito|É um projeto *ambiental*! O lago está com cheiro de flor!
ventosa|Os meus peixes estão fazendo _espuma_!
narradora|Ela pegou o barco. Pegou a ponte. E pegou o *prefeito*.
prefeito|Juca! Salva a cidade! Começando por *mim*!
juca|Mas eu não sei _nadar_.
fungo|E eu não posso molhar! Eu fico todo *enrugado*!
bia|Juca, e se você só botar o pé na *água*?
narradora|Ele botou só o *dedinho*.|1.5
narradora|O lago ficou verde. Depois, ficou roxo. Depois, ficou de uma cor que ainda não tem _nome_.
ventosa|O que é isso? Os meus olhos! Os meus oito _sovacos_!
narradora|Ela saiu correndo da água. Esse bicho não sabe correr. Ela *inventou*.
ventosa|Menino, eu já morei em navio _afundado_! E eu nunca senti uma coisa dessas!
juca|Desculpa, moça. Mas a senhora comeu a *ponte*.
ventosa|E ainda estava sem _sal_!
narradora|Então, ela olhou para o pé. E o pé… olhou de *volta*.|.4
fungo|Oi, *vizinha*.
ventosa|Chega! Eu vou morar no _deserto_!
narradora|Ela deu três passos no sol. E virou *churrasco*.|.6
velho|Está meio _borrachuda_.
narradora|A cidade estava salva. E, agora que estava salva… começou a _reclamar_.
velho|Se não tem mais monstro, para que a gente precisa desse *cheiro*?
prefeito|Votação! Quem aqui quer lavar o *pé* do Juca?
narradora|Duzentas mãos subiram. Só uma menina ficou com a mão *abaixada*.|.5
juca|Mas eu salvei vocês.
prefeito|E nós somos muito gratos. De _longe_.|.6
narradora|Naquela noite, uma *médica* de pés bateu na porta. Com um sorriso limpo demais.
lixa|Boa noite, querido. Eu vim *curar* você.|.9'''
E[6]='''narradora|A Doutora *Lixa* tinha uma mala, um sorriso… e nenhuma _sombra_.
lixa|Em uma hora, querido, você vai ser *normal*.
juca|Normal? Igual a todo mundo?
lixa|Vai ter festa. Vai ter abraço. Vai ter até *sandália*.
fungo|Juca, não! Ela trouxe uma _escova_!
juca|Fungo… eu só queria que a minha avó me abraçasse sem *máscara*.|.4
fungo|Então vai. Eu já morei em lugar pior. É mentira. Eu nunca _morei_.
narradora|Foram sete baldes. Três escovas. E um *padre*.
narradora|E o Fungo… foi embora pelo _ralo_.|1.2
narradora|Juca cheirou o próprio pé. Era cheiro de *flor*.
vo|Vem cá, meu filho! Nossa… que cheiro de _ninguém_.
prefeito|Juca! Meu querido! Vem para a *primeira* fila!
narradora|Todo mundo abraçou o Juca. Até gente que tinha votado _contra_.
bia|E aí? Você está *feliz*?
juca|Estou. Eu acho. O meu pé está _frio_.|.5
narradora|E, no alto da torre, a doutora acendeu uma luz _vermelha_.
lixa|Majestade? O menino foi *lavado*. Pode vir jantar.
bia|Ela é uma _bruxa_!
lixa|Eu sou *médica*! A bruxaria é só um bico!
narradora|O chão tremeu. A floresta abriu. E vieram *todos*.
narradora|Ogros. Vampiros. Um bicho que era só _joelho_. E, na frente de todos, o rei.
rei|Eu sou o Rei dos Monstros. Por dez anos, esta cidade _fedeu_. Hoje, ela cheira a comida.
juca|Dez anos? Mas… é a minha *idade*.
bia|Juca, nunca foi o prefeito. Era *você*. Você protegia a cidade até dormindo.
prefeito|Eu posso _explicar_!
juca|Chulé… *supremo*!|1.2
narradora|Saiu um cheirinho de flor. E uma *borboleta* pousou.|.5
rei|Que *fofo*.
narradora|E, pela primeira vez, o Juca teve que _correr_.
rei|Podem servir o jantar. Eu começo pela _avó_.
juca|A minha avó, _não_!|.5
narradora|Mas, lá embaixo, no esgoto… se ouviu uma pequena *tosse*.
fungo|Alguém aí falou… em *jantar*?|.9'''
E[7]='''narradora|A cidade tinha uma hora de vida. O rei pediu *sobremesa* primeiro.
juca|A culpa é minha. Eu só queria ser _normal_.
bia|A gente precisa do seu chulé de volta! Quanto tempo demora?
juca|Uns dez _anos_.
fungo|Com um bom sócio… dá para fazer em dez *minutos*!
juca|Fungo! Você está *vivo*!
fungo|Fui parar lá no esgoto. Foram as melhores *férias* da minha vida.
fungo|Mas eu preciso de ajuda. Eu preciso de *pés*. De muitos pés.
bia|Mas aqui só tem gente _cheirosa_.
vo|Ah, é? Faz quarenta anos que eu escondo *isto* aqui.
juca|A senhora _também_, vó?
narradora|E, um por um, todo mundo olhou para o próprio *sapato*.|.4
velho|O meu é de _família_.
prefeito|Eu passo perfume na *meia*. Desde criança.
narradora|A Vila Cheirosa inteira tinha chulé. Foi por isso que inventaram o *perfume*.
juca|E vocês trancaram o _meu_ pé?
prefeito|É que o seu era… *sincero*.|.4
juca|No três, todo mundo tira o *sapato*. Um… dois…
juca|Chulé… *coletivo*!|2.0
narradora|Foi horrível. Foi *lindo*. O céu pediu licença.
narradora|Os ogros caíram. Os vampiros viraram pó. O bicho que era só joelho… *ajoelhou*.
lixa|A minha pele! Eu tinha acabado de _limpar_!
narradora|Acabaram todos os monstros. Menos *um*.|.4
rei|Muito bonito. Mas eu nasci sem _nariz_.
bia|Você nunca sentiu cheiro? De nada? Eu também *não*.
rei|Nem de flor. Nem de bolo. As pessoas fecham os olhos e sorriem… e eu nunca soube _por quê_.|.5
juca|Fungo… você consegue virar um *nariz*?
fungo|Eu sou um cogumelo, meu amigo. Eu consigo virar qualquer coisa. Uma _vez_.|.8
rei|Isto é… pão? Isto é chuva? Isto é… *flor*?
narradora|O Rei dos Monstros chorou. E, depois, olhou para o *Juca*.
rei|E o seu? Eu esperei a vida inteira. *Mostra*.
juca|O senhor tem certeza?|.4
narradora|E ele tirou a *meia*.|1.8
rei|É a pior coisa do mundo. *Obrigado*.|.7
narradora|E o último monstro caiu. *Sorrindo*.|.5
narradora|A cidade trocou de *nome*. Agora, ela se chama Vila do *Chulé*. O turismo acabou.
prefeito|Mas o aluguel está _ótimo_!
vo|Juca! Tira o sapato! Aqui *dentro*. Comigo.|.5
bia|E o _Fungo_?|.9
fungo|Ei! Quem foi que mexeu no meu *dedão*?|.8'''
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
    os.makedirs(f'chu{n}',exist_ok=True); used={l['voice'] for l in lines}
    json.dump({'engine':'chatterbox','voice':'juca','speed':1.1,'lang':'pt-br','align':'estimate','ov_seed':7,'cb_voices':{k:CV[k] for k in CV if k in used},'lines':lines},open(f'chu{n}/lines.json','w'),ensure_ascii=False,indent=1)
    print(n,len(lines),sum(len(l['text'].split()) for l in lines))
