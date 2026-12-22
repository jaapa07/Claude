# Andorinha Solar — base visual cinematográfica

## Estado da entrega
Projeto original preservado. Inclui seis texturas procedurais 1024x1024 (base color e roughness) como ponto de partida, não integradas. Não inclui modelos GLB novos nem sprites prontos. Não é uma versão final renderizada. As texturas não foram validadas em execução e podem apresentar emendas.

## Diagnóstico do projeto
Jogo espacial 3D para navegador, Three.js local. README descreve campanha ramificada de 10 missões, trilho, voo livre, submarino e veículo terrestre. modelos.js contém geometria procedural; graficos.js contém shaders de céu, água e terreno; jogo.js contém regras e efeitos; dados.js contém missões. A pasta assets ainda não é carregada pelo jogo original. O visual deve continuar sendo de ficção científica estilizada com materiais realistas.

## Prompt para Claude
Use este projeto como base e preserve jogabilidade, controles, campanha, saves e funcionamento offline. Leia todos os arquivos antes de alterar. Implemente um upgrade visual cinematográfico em etapas verificáveis, sem substituir o jogo por uma demo. Comece pela nave do jogador e Recife Aurora; depois estenda a todos os veículos, inimigos, chefes e biomas. Crie silhuetas originais com detalhes de casco, painéis, vidro, luzes e materiais PBR. Priorize leitura em movimento. Integre as texturas locais como opcionais com fallback procedural, respeitando o carregamento via file:// ou documentando claramente a necessidade de servidor local. Não dependa de CDN. Não prometa modelos que não foram produzidos. Inclua um inventário de arquivos e testes.

## Direção de arte
- Nave Andorinha: silhueta alada reconhecível, casco cerâmico claro, metal escurecido, cockpit com reflexos e emissivos discretos.
- Recife Aurora: arcos de coral em camadas, água com profundidade aparente, névoa atmosférica e luz dourada.
- Cânion de Vidro: cristais com variação de rugosidade, parallax e contraste entre primeiro plano e fundo.
- Chefes: detalhes de escala, articulações e indicadores legíveis; conservar pontos de colisão existentes.
- Efeitos de jogo: impactos de energia, faíscas, poeira, explosões estilizadas e trilhas luminosas com duração curta. Não alterar regras ou hitboxes por motivos visuais.
- Sprites opcionais: atlas RGBA para partículas e interface; definir metadados de quadros, pivô, duração e transparência antes de integrar. Não substituir modelos 3D por imagens planas.

## Plano técnico
1. Registrar capturas de referência e medir FPS antes de alterar.
2. Criar modelos de alta qualidade com LOD, testar orientação e escala no jogo.
3. Integrar carregador de assets com fallback e carregamento assíncrono; verificar compatibilidade offline.
4. Melhorar iluminação e materiais sem estourar emissivos; testar qualidade baixa e alta.
5. Implementar partículas com pooling e limites; medir desempenho em desktop e celular.
6. Validar todas as missões, modos, menus, controles, saves e ausência de erros no console.
7. Entregar ZIP atualizado, créditos, licenças, instruções e capturas comparativas.

## Texturas fornecidas
metal, rocha e coral: mapas basecolor e roughness PNG de 1024 px. Geradas proceduralmente para este pacote; são estudos iniciais, não fotografias. Ajustar UV, repetição e espaço de cor na integração. Não há normal maps nem modelos novos neste pacote.
