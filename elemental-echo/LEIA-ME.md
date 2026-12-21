# Elemental Echo • Base jogável 1.3

> **Novidade:** a v2, feita no Godot 4, está em `v2/`. É uma demo jogável da fase de Alvorada com chefe. Veja [v2/LEIA-ME.md](v2/LEIA-ME.md) ou jogue em https://jaapa07.github.io/Elemental/v2/.

Abra **Elemental-Echo.html** em um navegador moderno. O arquivo contém gráficos e código. Não requer internet, conta, instalação nem servidor. Em celulares que mostram o código ou apenas uma prévia de arquivos HTML, use um navegador que execute HTML local ou abra no computador.

## A primeira missão (tutorial jogável)

Na primeira vez, um tutorial guia os setores 1 e 2. Os balões amarelos e o contorno no botão certo mostram o que fazer. Se já conhece o jogo, use **Pular tutorial** no menu.

1. O setor 1 começa em combate: ande e use o pulso perto da matilha.
2. Troque de herói e veja o retrato com ×1,5, que indica o herói eficaz contra o inimigo mais próximo.
3. Siga a seta amarela no chão até as ilhas amarelas e depois vá até a saída azul. Todas as provas do setor 1 servem para qualquer herói.
4. No setor 2, o tutorial ensina os ecos: pise no selo da cor do herói e troque de herói em cima dele.

Na oficina, compre vida, dano, recarga ou alcance. A cada quatro setores você completa uma missão. O último setor de cada reino termina com o guardião.

## Novidades da 1.3 · golpes diferentes

Cada herói agora tem três golpes:

| Herói | Pulso (toque) | Finalizador (3º pulso seguido) | Golpe carregado (segure e solte) |
|---|---|---|---|
| Aqua | desacelera | **Lança de gelo:** linha de gelo à frente que fere e desacelera | **Prisão de gelo:** congela os inimigos ao redor por 2 s (guardiões só desaceleram) |
| Faísca | queima | **Explosão:** área à frente com dano alto e queimadura | **Rastro de fogo:** três explosões em linha que deixam brasas no chão |
| Vento | empurra | **Tornado:** cone que empurra para longe e desfaz projéteis | **Vórtice:** puxa os inimigos próximos para perto e desfaz projéteis |

- Três pulsos com menos de 1 s entre eles soltam o finalizador.
- Para o golpe carregado, segure o Pulso (Espaço, clique ou botão A) até o anel ao redor do herói encher, cerca de 0,8 s, e solte. Segurar o Pulso não dispara mais pulsos automaticamente.
- O tutorial ganhou um passo que ensina os dois golpes novos.

## Novidades da 1.2 · som e música gravados

- **Trilha gravada.** Cada um dos 8 reinos tem a sua música, e há faixas próprias para o acampamento, o combate e o guardião. A troca entre elas é suave (crossfade).
- **Efeitos gravados.** Água no pulso de Aqua, fogo no de Faísca e vento no de Vento, além de acertos, esquiva, dano, selos, combo, Trindade, Despertar, rugido do guardião, moedas e subida de nível.
- **iPhone:** o jogo pede ao Safari que toque mesmo com a chave de silencioso ligada (Safari 16.4 ou mais novo).
- Todo o áudio tem licença CC0 (OpenGameArt). Os créditos estão em echo/audio/CREDITOS.md. Os arquivos vão dentro do HTML, então o jogo continua funcionando offline. Enquanto um arquivo carrega, toca o som sintetizado da 1.1.

## Novidades da 1.1

- **Som e música.** Trilha procedural com tema próprio para cada reino. No combate entram bateria e baixo; contra o guardião, uma linha mais tensa. Golpes, acertos, esquiva, selos, combos, Trindade, Despertar, moedas e nível têm sons próprios. Em Como jogar há opções separadas para Som e Música.
- **Missão 3 autoral nos 8 reinos** (setores 9 a 12 de cada reino), com três provas que exigem dois elementos:
  - **Vapor:** Aqua enche o gêiser e Faísca ferve. Fogo num gêiser seco não funciona.
  - **Fogo-fátuo:** Faísca acende a esfera e Vento a empurra até o alvo enquanto ela brilha.
  - **Blocos de gelo:** Aqua congela o bloco e Vento o empurra até a placa cinza antes que derreta.
- **Avisos de perigo.** O botão Esquiva pisca em vermelho quando um ataque vai acertar você. Nas três primeiras vezes aparece também um texto. Setas na borda da tela apontam ataques e guardiões fora da tela, e funcionam mesmo com o som desligado.
- **Contra-ataque.** Depois da investida, o guardião fica cansado por 1,4 s, parado, e recebe 30% a mais de dano. A faixa da investida mostra setas no sentido do avanço, e um "!" vermelho aparece sobre o guardião antes dele avançar.
- Saves antigos são migrados para o formato v5. Quem já tinha progresso não vê o tutorial. Os setores 9 a 12 já concluídos voltam a ficar abertos, porque agora são missões novas.

## Missão 2 de Alvorada · A Ponte de Gelo (autoral)

Os setores 5 a 8 da campanha (Missão 2) agora são feitos à mão. Iara, a vigia, fica na aldeia central e dá pistas quando você se aproxima.

1. **O lago derretido.** Na ilha norte, fique na margem com Aqua e use o pulso para congelar as placas sobre a água. A terceira placa só alcança quem pisa no gelo. O pulso de Faísca derrete o gelo e cada placa derrete sozinha depois de 6 s. Quem estiver em cima volta para a margem e perde 1 de vida. Atravesse e pise no selo do outro lado. Depois disso, a ponte fica no mapa para sempre.
2. **Vozes no gelo.** Na ilha sul, duas barreiras de gelo separam três selos. Cada barreira só abre enquanto alguém pisa no selo da cor dela. Pise no selo de Aqua, troque de herói em cima dele para deixar o eco parado e repita com Faísca. Voltar para oeste é sempre permitido.
3. **Aldeia sob a neve.** Resgate os espíritos da ilha noroeste. A ponte de gelo ao sul da aldeia é opcional e vira um atalho até a saída.
4. **O Lobo da Geada.** Guardião em duas fases. Na fase 1, saia da faixa vermelha antes da investida. Na metade da vida, ele uiva, chama dois filhotes e se cobre de gelo. A armadura só quebra com três pulsos de Faísca. Quebrada, o lobo fica atordoado por 3,6 s e recebe 50% a mais de dano. Depois a armadura volta com duas camadas. O guardião final de Alvorada usa as mesmas duas fases.

Cada setor tem uma ilha secreta que só aparece no mapa quando você chega perto. Um baú dourado marca a ilha e se abre quando a prova é concluída. A ilha central da missão é a aldeia de Iara, com taverna, loja de poções, forja, torre do relógio, poço, feira e quadro de avisos. As saídas usam portais diferentes por reino, os selos do Ritual viram altares dos três elementos e cada reino ganhou vegetação própria.

## Ajustes para celular (1.0.1)

- **Direcional flutuante:** toque em qualquer ponto da metade esquerda da tela e o direcional aparece embaixo do seu dedo.
- **Botões redondos e maiores para o polegar:** Esquiva fica à esquerda do Pulso e Despertar logo acima, com o medidor de carga dentro do botão.
- **Mensagens sem cobrir os controles:** em retrato aparecem abaixo da dica e, em paisagem, acima da barra dos heróis.
- **Personagens maiores** em telas estreitas.
- **Aviso de carregamento** no primeiro acesso.
- **Gráficos leves automáticos:** se o jogo ficar abaixo de cerca de 32 quadros por segundo, os gráficos leves ligam sozinhos uma vez. Você pode mudar de novo em Como jogar.
- **iPhone:** o Safari não deixa sites usarem tela cheia, então o jogo mostra como adicionar à tela de início, que abre em tela cheia e funciona sem internet.

## Novidades da 1.0 (arte dos pacotes 0.8 a 1.0)

- **Golpes animados.** Cada pulso toca um golpe do herói na direção em que ele está olhando. Pulsos seguidos alternam corte e retorno, e a esquiva tem animação própria. A Trindade, o Eclipse e o Despertar usam o golpe especial.
- **Efeitos de poder.** Arcos, explosões e rastros nas cores de cada herói: azul de Aqua, laranja de Faísca e verde de Vento. O pulso em área marca no chão até onde vai o alcance.
- **Despertar.** Liberado depois do primeiro Lobo da Geada. Abates, combos, Eclipse e Trindade enchem o medidor do botão Despertar. Cheio, aperte **R**, toque em **Despertar** ou use **Y** no controle. O trio assume a forma desperta (asas e diadema) por 12 s, com +60% de dano, +40 de alcance e pulsos 25% mais rápidos. Ao despertar, o herói solta uma onda que fere os inimigos próximos.
- **Fauna nova.** São 16 criaturas novas, duas por reino, e o Bestiário chega a 40 espécies. Cada reino tem agora seis espécies; Noite Boreal, Rochedo e Prisma, que repetiam criaturas, ganharam espécies próprias.

## Novidades da 0.7

- **Missões autorais em todos os reinos.** A Missão 2 de cada reino agora é feita à mão, com NPC, história e ponte própria: O Sino da Forja (Brasa), Raízes Antigas (Musgo), O Rio Sob a Areia (Duna), Os Moinhos Calados (Brisa), A Aurora Perdida (Lume), As Runas de Pedra (Escriba) e A Convergência (Íris). Elas trazem quatro provas novas que exigem os três elementos:
  - **Selo da Trindade:** acerte o cristal com Aqua, Faísca e Vento em sequência rápida (os ecos contam).
  - **Braseiros:** Faísca acende, Vento espalha o fogo e Aqua apaga. Mantenha os três acesos.
  - **Tempestade de areia:** Vento varre a areia e o herói da cor da runa pisa nela.
  - **Ponte de vento:** Vento ergue uma corrente na margem e o grupo voa até o outro lado.
- **Oito guardiões em duas fases.** Na metade da vida, cada guardião muda e só quebra a defesa com o elemento certo:
  - o Lobo cede a Faísca;
  - o Titã cede a Aqua e deixa lava;
  - a Coruja cede a Faísca e teleporta;
  - o Escorpião se enterra e cede a Vento;
  - o Grifo voa e cede a Aqua;
  - a Raposa cria cópias que só Faísca desfaz;
  - a Sentinela exige ecos parados nas placas;
  - o Dragão só cai com a Trindade.

  Com a defesa quebrada, o guardião fica atordoado e recebe mais dano.
- **Estrelas e revisitas.** Cada setor vale até três estrelas:
  - ★ concluir;
  - ★★ sem cair nenhuma vez;
  - ★★★ restaurar todas as ilhas, inclusive as opcionais e as secretas.

  Em Menu › Estrelas você escolhe reino, missão e setor para revisitar sem perder o ponto da campanha. A cada 24 estrelas, você ganha uma relíquia (ou 150 de ouro).
- **Nova Campanha+.** Depois do final, recomece mantendo níveis, relíquias, talentos, ouro, contratos e estrelas. A cada ciclo, os inimigos ganham +50% de vida e +10% de velocidade, e o ouro rende +25%.
- **Visual com profundidade.** O visual ganhou luz própria em cada reino: a Noite Boreal e o Coração de Prisma ficam escuros, iluminados pelos heróis, ecos, pulsos, braseiros e portais. Há também sombras projetadas pelo sol, sombras de nuvens, névoa ao fundo e tremor de câmera nos golpes fortes. Em Como jogar, o modo **Gráficos leve** desliga esses efeitos para ganhar desempenho em aparelhos mais simples.

## PC e celular

- **Arquivo único:** Elemental-Echo.html abre offline em qualquer navegador moderno, no PC ou no celular.
- **Versão instalável:** a pasta web/ é o jogo como app (PWA). Publique-a em um endereço HTTPS, por exemplo no GitHub Pages ou no Netlify. No celular, abra o endereço e escolha "Adicionar à tela inicial". No PC, use o botão de instalar do Chrome ou do Edge. Depois do primeiro acesso, o jogo funciona sem internet.
- **Tela cheia:** botão ⛶ no topo ou tecla F. No celular, o jogo tenta girar para paisagem, mas também funciona em retrato.
- **Vibração** nos golpes recebidos e nos tremores, que você pode desligar em Como jogar.

## O trio elemental

- **Fraquezas.** Cada criatura é fraca a um herói (×1,5) e resiste a outro (×0,6). O ponto colorido ao lado da barra de vida e o retrato aceso com ×1,5 mostram quem é eficaz contra o inimigo mais próximo.
- **Bestiário.** São 24 criaturas em seis famílias (gelo, fogo, mata, deserto, mar e sombra), cada uma com fraqueza, resistência e estilo de ataque. Cada reino tem a sua família. O Diário lista as criaturas já reveladas.
- **Trindade.** Acerte o mesmo alvo com Aqua, Faísca e Vento em até 2,7 s para causar dano extra em área e desacelerar. Os ecos contam, então um eco pulsando ajuda a fechar a Trindade.
- **Esquivas próprias.** A de Aqua desacelera os inimigos próximos. A de Faísca deixa brasas que queimam. A de Vento vai mais longe, dura mais e desfaz projéteis.
- **Chaves do mapa (a partir da Missão 3).** Cada setor tem espinhos sobre uma ponte, que só o pulso de Faísca queima, e um lago raso, que o pulso de Aqua congela e transforma em atalho. Também tem um moinho parado: o pulso de Vento faz girar, e a corrente verde leva o grupo voando até perto da saída. Essas mudanças valem até você sair do setor. Cada chave usada revela um baú da cor do herói (+5 ouro e +1 vida), que só paga uma vez por setor.

## Progressão

- **Níveis dos heróis (até 30).** Cada herói ganha XP com os próprios abates, e os ecos contam. Cada nível dá +1,5% de dano. Nos níveis 5, 10, 20 e 30 surge um poder novo. Veja em Menu › Heróis.
- **Relíquias (12, duas equipadas).** Os guardiões entregam relíquias na primeira vitória. As outras vêm dos contratos, das Fendas e das ilhas secretas. Cada uma muda o estilo de jogo, como ecos com dano total, Eclipse a cada 3 combos ou uma janela maior para a Trindade.
- **Contratos de Iara.** São sempre três metas ativas, com ouro e XP, e uma relíquia a cada 5 contratos.
- **Fendas de Eco.** Abrem depois do guardião de Alvorada. Os andares não têm fim e usam setores sorteados com um modificador (Fúria, Chuva de brasas, Robustos ou Eco forte). A cada andar os inimigos ficam mais fortes. Se a vida acabar, a fenda se fecha, mas ouro, XP e relíquias ficam com você. A campanha não é afetada.

## Controles

- **Teclado:** WASD ou setas para andar. Espaço dispara o pulso e pode ser mantido pressionado. Shift esquiva. Q e E trocam de herói. F ativa a tela cheia. M abre o menu.
- **Mouse:** o botão esquerdo dispara o pulso (segure para repetir), o direito esquiva e a roda troca de herói.
- **Despertar:** tecla R, botão Despertar na tela ou Y no controle.
- **Controle (Xbox, PlayStation ou genérico):** o analógico move, A ou RT dispara o pulso, B ou LT esquiva, Y desperta, LB e RB trocam de herói, o direcional escolhe o herói e Start abre o menu. Nos menus, o direcional escolhe a opção e A confirma.
- 1, 2 e 3 ou os retratos trocam de herói. No celular use o direcional e os botões de ação.
- Aqua desacelera, Faísca causa dano contínuo e Vento empurra. Misture elementos no mesmo alvo em até 2,7 segundos. Quatro combos próximos ativam Eclipse.
- Os ecos repetem até 15 segundos de movimento e pulsos da prova atual. Em Ecos, um herói trocado sobre o próprio selo fica fixo. Ao selecionar o herói de novo, seu eco desaparece. Sair da arena reinicia a prova.
- Para uma partida mais tranquila, escolha a dificuldade leve em Como jogar.

## Salvamento

Cada selo concluído registra o setor, as salas restauradas, o ouro e as melhorias. A posição e os inimigos da prova atual são temporários. A opção Progresso permite exportar e importar Echo-save.json. Exporte antes de renomear o HTML, trocar de navegador ou limpar os dados. O salvamento automático pode variar com o suporte do navegador a armazenamento em arquivos locais. O formato é independente do jogo Ilhas Elementais. Saves antigos são migrados ao abrir ou importar. Se o save estava em um setor que virou missão autoral, só as salas já feitas desse setor são refeitas.

## Escopo

A campanha combina 8 reinos, 12 missões por reino e 4 setores por missão. São 384 setores gerados por semente. Oito missões são autorais, uma por reino. As outras 88 reutilizam os tipos de prova e mapas em grade de 3 × 3 com pontes diferentes. Não são 96 histórias autorais. Os inimigos comuns vêm de um bestiário de 40 criaturas. Os oito guardiões têm arte própria e padrões de ataque adicionais. Os oito guardiões têm duas fases, cada uma com uma defesa elemental própria. A arte dos monstros é estática, com movimento pelo código. Os heróis usam sprites pré-renderizados em oito direções.

A meta é superar 20 horas de campanha. A duração, o equilíbrio e a variedade ainda precisam de partidas completas. O Diário mostra os minutos ativos. Com 384 setores, a meta exige média superior a 3 min 07,5 s por setor. Não há espera obrigatória para aumentar a duração. Estrelas, revisitas, Nova Campanha+ e Fendas somam tempo opcional. As 20 a 30 horas são uma estimativa, não uma medição. O jogo foi testado no Chromium com computador e celular emulados. O teste em aparelhos físicos ainda está pendente.

Abra CLAUDE.md para continuar o desenvolvimento.
