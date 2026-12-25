"""roteiros.py: scripts of episodes 19 to 24. Writes EP/lines.json and the voice jobs (argv 1).
Line: voice|text (a word between *..* gets a colour: *word:colour*)|optional pause"""
import json,os,re,sys,shutil
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R={
'natal':'''f|E se não existisse *Natal?:yellow*|.35
m|Primeira coisa: o tio do pavê ia perder o *emprego.:red* Um ano inteiro ensaiando a mesma piada.
f|É pavê, ou pra *comer?:yellow*
m|Viu? Já tá fazendo *falta.:blue*
f|E a *uva-passa?:pink*
m|Ia morar na *rua.:red* Ninguém convida a uva-passa. Ela aparece no arroz, e pronto.
f|E o amigo *secreto?:green*
m|Acabava. Cada um ia ter que comprar as próprias *meias.:yellow*
f|E o décimo *terceiro?:green*
m|Essa é de verdade: na lei, o nome dele é gratificação de *Natal.:yellow* Sem Natal, adeus, gratificação.
f|*Não!:red* Volta o Natal!
m|Calma. Ainda tem o Papai *Noel.:red* Ele ia virar entregador de aplicativo.
f|E ele ia ser *bom?:blue*
m|Nota quatro. Reclamação do cliente: entrou pela *chaminé.:yellow* Eu moro em apartamento.
f|Pelo menos a gente ia *economizar?:green*
m|Dinheiro, sim. Mas sabe aquela mesa cheia, com todo mundo falando *alto?:yellow* Ia ficar vazia.
f|E *aí?:pink*
m|Aí, numa noite qualquer, alguém ia acender umas *luzinhas,:yellow* fazer comida demais, e chamar todo mundo. E o tio ia perguntar: é *pavê?:red*
f|E você? Uva-passa no arroz, sim ou *não?:red* Comenta aí! E feliz *Natal!:yellow*''',
'wifi':'''f|E se não existisse *Wi-Fi?:yellow*|.35
m|Primeira coisa: a internet ia ser de cabo. Um fio pra cada celular. A sala ia virar um prato de *macarrão.:yellow*
f|E as *visitas?:pink*
m|Iam ter que chegar e dizer: oi, tudo bem? Hoje a primeira frase é: qual é a *senha?:red*
f|E o jantar em *família?:green*
m|Silêncio. Aí o pai olha pro filho e pergunta: desde quando você tem *barba?:yellow* Desde os dezesseis, pai. Eu tenho *dezenove.:red*
f|E o *vizinho?:blue*
m|Ia ficar arrasado. Três anos usando a sua internet. Ele já se sentia da *família.:pink*
f|E a geladeira *inteligente?:blue*
m|Voltava a ser só geladeira. Gelando. Sem dar *opinião.:yellow*
f|E no *banheiro?:blue*
m|As pessoas iam voltar a ler o rótulo do *xampu.:green* Em quatro idiomas.
f|E o que quer dizer *Wi-Fi?:yellow*
m|Essa é de verdade: não quer dizer *nada.:red* Uma agência criou o nome, só porque soava bem.
f|Então a gente ia *conversar:green* mais?
m|Por dois dias. No terceiro, todo mundo já sabia tudo de todo mundo. E era *horrível.:red*
f|E *aí?:yellow*
m|Aí alguém subia no telhado, com uma antena na mão, gritando: *pegou:green* aí?
f|E você? Já pediu a senha antes de dar *oi?:pink* Comenta aí!''',
'boleto':'''f|E se não existisse *boleto?:yellow*|.35
m|Primeira coisa: ia sobrar dinheiro no fim do mês. E o brasileiro não ia saber o que *fazer:yellow* com ele.
f|Como *assim?:blue*
m|Ia achar que era erro do banco. Ia ligar pra *devolver.:red*
f|E o dia *cinco?:yellow*
m|Virava feriado nacional. Com desfile, banda, e a família inteira *chorando:blue* de emoção.
f|E o *carteiro?:blue*
m|Ia ser amado. Hoje ele toca a campainha, e a casa inteira finge que não tem *ninguém.:red*
f|E a gaveta das *contas?:pink*
m|Ia voltar a guardar *talher.:green* Depois de vinte anos.
f|E o boleto, *coitado?:pink*
m|Desempregado. Ia bater na sua porta com uma malinha: eu só queria passar o mês com *você.:yellow*
f|E de onde veio o *boleto?:yellow*
m|Essa é de verdade: ele nasceu nos anos *noventa.:yellow* E até quem não tem conta em banco consegue pagar.
f|Então todo mundo ia ser *feliz?:green*
m|Por um mês. Aí alguém ia dizer: e se a gente *parcelasse:red* a felicidade?
f|*Não.:red*
m|Em doze vezes. Sem juros. E adivinha o que chegou pelo *correio.:yellow*
f|E você? Paga no dia ou no último *minuto?:red* Comenta aí!''',
'sogra':'''f|E se não existisse *sogra?:yellow*|.35
m|Primeira coisa: metade das piadas do Brasil ia acabar. O tio do churrasco ia ficar em *silêncio.:red*
f|E os *genros,:blue* hein?
m|Iam fazer festa. Com bolo, balão e *discurso.:yellow* Por três dias.
f|E *depois?:blue*
m|Depois chegava o domingo. Meio-dia. E ninguém tinha feito a *lasanha.:red*
f|E a comidinha pra *levar?:green*
m|Acabou. Nunca mais aquele pote de sorvete com *feijão:yellow* dentro.
f|E os *palpites?:pink*
m|O bebê espirrava, e ninguém dizia: eu avisei, faltou a *meia.:yellow*
f|E quem ia defender a *nora?:pink*
m|Ninguém. Sogra é a única pessoa que briga com o próprio filho pra defender *você.:green*
f|E os *netinhos?:blue*
m|Iam pedir doce antes do almoço, e ouvir uma palavra que a vovó nunca disse: *não.:red*
f|Então a sogra faz *falta?:pink*
m|Faz. O genro ia ser o primeiro a chorar. Abraçado no pote de sorvete. *Vazio.:blue*
f|E *aí?:yellow*
m|Aí a campainha toca. É ela, com a lasanha. E a primeira frase é: você emagreceu ou tá *doente?:red*
f|E você? A sua sogra é anjo ou *general?:yellow* Comenta aí!''',
'banho':'''f|E se não existisse *banho?:yellow*|.35
m|Primeira coisa: a lotação máxima do elevador ia ser de uma *pessoa.:red*
f|E o ônibus, às seis da *tarde?:blue*
m|Todo mundo ia querer a janela. Com a cabeça pra fora. Igual *cachorro.:yellow*
f|E o primeiro *encontro?:pink*
m|Ao ar livre. Contra o vento. Com três *metros:red* de distância.
f|E as ideias *geniais?:yellow*
m|Acabavam. A resposta perfeita pra aquela briga só aparece no *chuveiro.:blue* Três dias depois.
f|E os *cantores?:pink*
m|O Brasil ia perder milhões de artistas. Fora do box, ninguém alcança aquela *nota.:yellow*
f|E brasileiro toma *mesmo:blue* tanto banho?
m|Essa é de verdade: a gente está entre os que mais tomam banho no mundo. E esse costume veio muito dos povos *indígenas.:green*
f|E os *cachorros?:yellow*
m|Iam comemorar. Até sentir o cheiro do *dono.:red*
f|E quanto tempo isso ia *durar?:blue*
m|Até a primeira *chuva.:blue* O país inteiro na rua, de xampu na mão, cantando.
f|E o meu irmão, que demora uma *hora?:red*
m|Esse ainda tá lá *dentro.:yellow*
f|E você? Você canta no *chuveiro?:pink* Comenta aí!''',
'fofoca':'''f|E se não existisse *fofoca?:yellow*|.35
m|Primeira coisa: a dona Neide da janela ia perder o *emprego.:red* Trinta anos de carreira, sem uma falta.
f|E o salão de *beleza?:pink*
m|Corta, seca, tchau. Dez minutos. E ninguém ia saber quem separou de *quem.:yellow*
f|E a frase: não conta pra *ninguém?:red*
m|Ela ia sumir. É a frase que espalha notícia mais rápido no *mundo.:yellow*
f|E os grupos de *mensagem?:green*
m|Todo grupo tem outro grupo igual, só que sem uma pessoa. E se você não conhece esse outro grupo, a pessoa é *você.:red*
f|*Ai.:pink*
m|Pois é.
f|E o que diz a *ciência?:blue*
m|Essa é de verdade: um estudo mediu uns cinquenta *minutos:yellow* de fofoca por dia. E a maior parte nem é maldade.
f|E os *segredos?:blue*
m|Iam ficar todos guardados. Na sexta-feira, o escritório inteiro *explodia.:red*
f|Então fofoca faz *bem?:green*
m|Depende. Se é pela frente, é conversa. Se é por trás, é fofoca. Se é a dona Neide, é *jornalismo.:yellow*
f|E como ela ia *voltar?:pink*
m|Com uma janela abrindo, bem devagar. Menina… você não sabe da *maior.:yellow*
f|E você? Sabe de *alguma?:pink* Comenta aí!'''}
def escreve(R,sai):
    J=[]
    for e,t in R.items():
        os.makedirs(f'{A}/{e}/vo',exist_ok=True); L=[]
        for r in ('m','f'): shutil.copy(f'{A}/cafe/ref_{r}.wav',f'{A}/{e}/ref_{r}.wav')
        for i,x in enumerate(t.strip().split('\n')):
            p=x.split('|'); key={}
            def k(m): key[m[1]]=m[2]; return m[1]
            s=re.sub(r'\*(.+?):(\w+)\*',k,p[1]); d={'v':p[0],'text':s,'key':key}
            if len(p)>2: d['pause']=float(p[2])
            L.append(d); J.append({'text':s.replace('Wi-Fi','uai-fai').replace('…',',').replace('E feliz Natal','E, feliz Natal'),'ref':f'{A}/{e}/ref_{p[0]}.wav','out':f'{A}/{e}/vo/raw{i:02d}_a.wav','ex':.6 if p[0]=='m' else .55,'cfg':.45,'temp':.75})
        json.dump({'engine':'files','asr_lang':'pt','whisper':'small','lead':.4,'refs':{'m':'ref_m.wav','f':'ref_f.wav'},'lines':L},open(f'{A}/{e}/lines.json','w'),ensure_ascii=False,indent=1)
        print(e,len(L),sum(len(l['text'].split()) for l in L))
    json.dump(J,open(sai,'w'),ensure_ascii=False)
if __name__=='__main__': escreve(R,sys.argv[1])
