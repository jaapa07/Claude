# Estado do projeto e pendências

## Pronto e jogável — Etapas A, B e C (Região 1: Floresta dos Esquecidos)
- Vila Lúmen com tutorial durante a exploração, loja, santuário e NPCs.
- Duas rotas: Bosque das Lanternas e Clareira das Raízes.
- Santuário da Seiva com 10 salas: átrio, Salão das Flores, Galeria dos Lobos (portas fecham), Canais de Seiva (alavancas com dica), Tesouro com atalho para a vila, Câmara dos Pesos (caixas e placas), preparação, arena do Lenhador Oco, preparação e arena do Cervo de Ossos.
- 3 espécies capturáveis (Brotisco, Lumipim, Cascalito) e as 3 evoluções (Galhardo, Auripim, Rocantor), com habilidade comandada, passiva e ação ambiental.
- Lenhador Oco (minichefe) e Cervo de Ossos (3 fases: investida anunciada com pilares, faixas de raízes e escuridão).
- Raiz Viva: pontes contextuais e raízes em combate. Vila transformada após o chefão e passagem às Minas aberta.
- Rito da Seiva (antes do Cervo; técnica Golpe Enraizado) e Rito da Seiva avançado (Raiz Viva; Amuleto de Seiva Viva), segredo da parede musgosa (Diário da Expedição I), anel de flores do Bosque (Lumipim Nv. 5) e a Grota das Raízes Antigas pós-Cervo (Diário da Expedição II). Teste: `-- --e2e --floresta`.
- Sistemas: combo de 3 golpes, ataque carregado, defesa, esquiva com janela de invulnerabilidade, captura, equipe de 3, santuário com 90 vagas, evolução por nível e vínculo, inventário, equipamentos, talentos, bestiário, diário, mapa, 3 slots de save com autosave, backup e escrita atômica, opções (volume, remapeamento, acessibilidade e dificuldade).

## Pronto e jogável — Região 2 (Capítulo 2: Minas da Brasa)
- Forja de Cobre (núcleo seguro): santuário, Mestra Ilda (forja +1..+3 com tela antes/depois), Bento (loja), Doran, Tessa, Nino; moradores mudam de lugar com o progresso; depois do Ferreiro: forjas acesas, família Ruivo, mercador Joca, elevador para a Pedreira e piso da vila renovado.
- Rotas: Pedreira Oca (válvula da galeria quente, veios de minério, ninho de Faisquitos que aparece com a fornalha acesa, Fuligin revela o Veio Esquecido) e Trilhos Fundidos (carrinho + alavanca de desvio, alas quentes alternadas por duas válvulas, Ferrunho move trilho marcado, depósito secreto achado pelo vapor que vaza).
- Fundição do Último Fogo (11 salas em 3 mapas + Rito): átrio, Grande Caldeira (sala central: lava baixa quando as fornalhas acendem), Galeria das Bigornas (portas de metal; a válvula dela resfria a passagem da Ala de Escória), Ala de Escória, Câmara das Fornalhas, Pátio dos Carrinhos (desvio numa ilha quente), Tesouro (Lança de Cobre), Passagem de Carga (atalho que abre o portão norte da Forja), arena do Vigia de Escória, preparação e arena do Ferreiro Devorador.
- Rito da Forja (obrigatório antes do Ferreiro): 4 salas (apresentação, aplicação, combinação com válvula temporizada, altar), pedra do recomeço, saída sempre aberta, dica após 3 erros; recompensa Luvas Térmicas + vínculo uma vez. Ala avançada opcional (rocha fissurada + mecanismos que só a Ruptura Ígnea acende) com Amuleto da Brasa.
- Criaturas: Faisquito, Ferrunho, Fuligin e evoluções Brasejante, Ferragor, Cinzavéu (nível 10/11/10 + 3 vínculos). Habilidades: Cone de Brasa, Ímã de Ferro (absorve ferramentas), Nuvem de Fuligem (inimigos erram metade).
- Inimigos: Mineiro Corrompido (arremessa picaretas que batem nas paredes e podem ser defendidas), Lesma de Escória (deixa poças quentes), Autômato de Martelo (onda de choque anunciada; a defesa segura só 30%).
- Chefes: Vigia de Escória (couraça; válvulas de vapor alternadas) e Ferreiro Devorador (ondas; armadura incandescente resfriada pelas válvulas de água; piso central desaba e martelada grande anunciada por 1,2 s). Eco Ruptura Ígnea (rochas fissuradas, mecanismos térmicos, dano em área).
- Missões: principal "Brasas da Forja", secundárias "Ferramentas Perdidas" e "Calor de Vínculo", segredo "O Veio Esquecido"; 5 diários de história.

## Pronto e jogável — Região 4 (Fortaleza do Eclipse)
- Ponte Espiritual (transição; a ponte só existe com o Olhar Velado), Refúgio da Muralha (núcleo: Capitã Ilse, Tália, Lume, Odo, quadro de contratos, rotinas que mudam após o guardião), Jardins Suspensos e Muralha Partida (rotas), Torre das Duas Sombras (10 salas em 4 mapas + Rito do Eclipse com ala avançada) e Estrada Final (gancho da Região 5).
- Criaturas Umbrel/Umbrafel, Ventisco/Vendraco, Brasardo/Solarco; inimigos lanceiro, arqueiro e armadura; Gêmeos de Ferro e Cavaleiro Sem Rosto (3 fases); Eco Passo Umbral. Detalhes: `docs/REGIAO4_CONTRATO.md`.

## Pronto e jogável — Região 5 (Catedral do Vazio, final)
- Acampamento da Aurora (núcleo), Escadaria dos Fragmentos e Jardim Invertido (rotas), Catedral do Vazio (11 salas + Rito da Convergência), Arauto Partido, resgate de Ione, Rei dos Ecos (3 fases + o nome), epílogo nas cinco comunidades, créditos e Harmonia dos Ecos (Salão da Harmonia). Detalhes: `docs/REGIAO5_CONTRATO.md`.
- Limitações: o epílogo injeta moradores e decorações em tempo de execução (não estão nos JSON dos mapas das outras regiões); a revanche dos guardiões é feita com provas de inimigos comuns de cada região, não com os chefes originais.

## Não implementado
- Camada espiritual (Entre-Ecos).
- Lâminas rápidas, revisão de cenas e diálogos acelerados por opção.

## Provisório / limitações conhecidas
- Áudio: composições escritas nota a nota e sintetizadas no próprio projeto (as trilhas dinâmicas usam síntese aditiva com reverb; as cinco originais ainda são chiptune); não é uma trilha gravada com instrumentos reais.
- Ataques em arco dos inimigos usam um aviso retangular à frente, não um cone exato.
- Arte autoral feita pixel a pixel em texto: coerente, mas um artista dedicado pode refinar animações (mais quadros de passo e ataque).
- O bot vence o Cervo com facilidade usando a isca dos pilares; o equilíbrio para jogadores humanos não foi testado.
- O idioma da interface é só português do Brasil.
- Controle (gamepad): jogável do título ao fim (`docs/CONTROLS.md`), mas testado só com eventos simulados, não com um aparelho físico; os botões não são remapeáveis e, no iPhone, depende do suporte do Safari.
- Listas no toque: Opções, Jornada, Inventário, Equipe e Mapa cabem inteiros; no Diário, a etapa da missão (frase longa) ainda termina em "…" e desliza quando selecionada (o texto inteiro fica no painel).
- Ecos no toque: não há botão próprio para usar o Eco em combate (só a travessia pelo botão E); o controle e o teclado têm.
- Região 2: a Lança de Cobre usa o sprite da espada esticado (falta um sprite `fx_lanca.png`); o ícone da lança e dos diários reusa ícones existentes.
- Região 2: os sprites da Região 2 foram desenhados pelo artista em paralelo; durante o desenvolvimento usei cópias provisórias com o mesmo tamanho de quadro, já substituídas pelos PNGs do contrato.
- Região 2: no teste automatizado o companheiro evoluído causa mais dano ao Ferreiro do que o herói; o equilíbrio do chefe para jogadores humanos não foi medido.
- Os testes ponta a ponta usam semente fixa (`--seed=N` muda); com outras sementes o fluxo do Capítulo 1 já era sensível ao acaso (capturas e flanqueio).
- Região 4: o teste `--regiao4` concede o Olhar Velado direto (atalho de teste); no jogo ele vem da Bruxa Afogada.
- Região 4: o clima "Ventania" não tem partículas próprias (só tom de cor e ícone); as regras de dano/percepção funcionam.
- Região 4: o equilíbrio do Cavaleiro Sem Rosto foi medido só com o bot (herói nv. 19–21 e equipe evoluída).
- O quadro de contratos da vila usa `quadro_contratos.png`, que não está no repositório (aparece como erro de recurso); o Refúgio usa `quadro_refugio.png` próprio.
- Pântano: a trilha `music_pantano` ainda não existe; os mapas já pedem "pantano" e, sem o arquivo, a música anterior continua.
- Pântano: Goturim, Brejugo e Nimbelo evoluem nos níveis 17/18, no fim da faixa da região; o teste ponta a ponta não chega a evoluí-los (a evolução é testada nos dados e na interface pelas espécies anteriores).
