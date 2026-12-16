# Elemental Echo • continuidade

Este ZIP é independente do site anterior. Preserve suporte offline, PT-BR, câmera 2,5D, visual dos três protagonistas e controles de toque. O pedido de produto é uma campanha divertida com duração real superior a 20 horas. A versão atual é uma base funcional com geração procedural. Trate a duração como hipótese até medir.

## Como trabalhar

Edite echo/, nunca o HTML empacotado. Não há npm, dependências de rede ou bundler. Para desenvolvimento local rode python3 -m http.server 8000 --directory echo e abra http://localhost:8000. Depois rode node tests/check.cjs e python3 build_echo.py na raiz. Este último incorpora scripts e WebP em Elemental-Echo.html. Use Python 3.10+ e Node 18+. Não há dependências de execução fora de um navegador que suporte Canvas 2D, WebP, dialog, roundRect e Pointer Events.

Os scripts clássicos compartilham escopo e carregam na ordem de echo/index.html. Não reordene sem revisar os listeners.

- index.html implementa HUD, menu e CSS responsivo.
- art.js contém helpers gráficos, estado visual, renderização das ilhas em cache, vegetação, mar e partículas.
- campaign.js define mundos e capítulos, geração das pontes, colisões, salvamento, abertura e conclusão de setor. stage começa em 0 e 384 é o epílogo. Cada lista cleared registra índices de salas. Alterar sementes pode invalidar saves antigos. Crie migração antes de alterar a chave ElementalEcho_v1. O save agora tem v:2 e migrate() em campaign.js limpa cleared de saves sem v nos stages 4 a 7. Uma nova mudança de layout exige v:3 e outro passo em migrate().
- assets.js carrega vila.webp, magia.webp e natureza.webp (atlas 4×3, células de 256 px, objeto centrado e apoiado na base; o mapa de índices está no topo do arquivo). dress(index) espalha três plantas temáticas por ilha (tabela flora por reino) usando rnd() depois das salas, então não muda o sorteio do save. settle() monta a aldeia de Alvorada (hamlet) na ilha 4 da missão autoral e remove os props antigos dessa ilha. Só peças com r maior que 0 colidem, via blocked() em free(). liveDecor() desenha o portal de saída por reino (opaco com a saída aberta), os baús das ilhas secretas (fechado/aberto), os altares do Ritual e as muralhas de gelo da Sequência de ecos. Para refazer os atlas: python3 art-src/clean_assets.py vila magia natureza dentro de art-src (requer Pillow e SciPy), depois copie os .webp para echo/.
- alvorada.js guarda a missão autoral A Ponte de Gelo (stage 4 a 7): mapa fixo por setor (story), NPC Iara, ilhas secretas, ponte de gelo (tipo 10), sequência de ecos com barreiras (tipo 11), geada, e o Lobo da Geada em duas fases (wolf, hurt). Carrega depois de campaign.js. generate() chama author(index) no fim. Ilhas sem prova têm idle e done sem entrar em cleared. Uma ponte concluída entra em roads com quinto campo true e é recriada a partir de cleared.
- realms.js define os oito padrões ambientais. battle.js implementa os dez objetivos, gravação, reprodução, efeitos, IA e combate. Chaves de prova de 0 a 11 seguem a ordem de tasks (10 Ponte de gelo, 11 Sequência de ecos).
- view.js desenha atores, minimapa, runas e instruções. input.js trata direcional e escala. game.js cuida de menus, teclado, loja, importação, exportação e loop.
- heroes.webp usa cinco colunas de poses e 24 linhas de 176 px. Cada grupo de oito linhas cobre um herói. A sequência começa olhando para baixo. beasts.webp e biomes.webp usam quatro colunas por duas linhas na ordem dos reinos. worlds.webp é a arte do diário. ilhas.webp usa os recortes de crops. art-src/ guarda as folhas originais enviadas (PNG com halo colorido) e o script de limpeza.
- models/ guarda GLBs e arquivos Blender de referência. A caminhada é uma animação por grupos articulados. Não há rig humanoide completo. O Canvas não carrega esses arquivos. A cena não é 3D em tempo real.

## Validação e próximas iterações

node tests/check.cjs cobre a conectividade dos 384 setores, contando as pontes de gelo ainda não erguidas, e checa se as pontes estão livres depois de abertas. Também cobre doze tipos de prova e nove guardiões (oito chefes de reino mais o primeiro encontro com o lobo no stage 7), além do fluxo original de eco, recompensa, save e combo. Na missão autoral, simula a ponte de gelo (congelar, derreter com Faísca, degelo em 6 s, queda, travessia andando com step() e persistência após regenerar). Simula a sequência de ecos com as barreiras, o lobo em duas fases (trava em 50%, uivo, filhotes, armadura, atordoamento, regeneração, vitória levando ao stage 8, lobo do stage 47) e a migração de save v1→v2.

No Chromium (Playwright), em 1100×700 e 390×844, foram verificados: carga sem erros, migração de save antigo, os quatro setores e o HTML empacotado aberto por file://. As ações de jogo foram parcialmente scriptadas, com teletransporte e dano direto ao chefe. Ninguém jogou a missão inteira com as mãos. Toque em aparelho físico, troca de orientação e cronometragem ainda estão pendentes.

1. Cronometre a missão A Ponte de Gelo jogada à mão e use como referência de duração por setor autoral (a meta pede média acima de 3 min 07,5 s). Repita o padrão nas outras 11 missões de Alvorada.
2. Dê fases próprias aos outros sete guardiões. Use wolf() como modelo: estado por fase, telegráfico, vulnerabilidade elemental e hurt() para armaduras.
3. Leve as pontes de gelo e as barreiras para outros reinos (por exemplo, elevadores de vento com Vento). gate() hoje só tem barreiras verticais.
4. Teste o backup em JSON antes de mudar o formato. Mantenha o modo leve e evite alongar as partidas com inimigos de vida excessiva.

Prompt de retomada para Claude

Leia CLAUDE.md e LEIA-ME.md. Execute os testes e jogue A Ponte de Gelo (stages 4 a 7). Preserve o jogo offline, os arquivos originais dos protagonistas e o save (v:2). Crie a próxima missão autoral de Alvorada (Missão 3, stages 8 a 11) com um NPC novo, um segredo e uma mecânica de Vento persistente. Dê ao Titã de Basalto duas fases. Atualize o guia, os testes e a compilação HTML. Entregue o ZIP com fontes e uma versão jogável. Registre claramente o que testou.
