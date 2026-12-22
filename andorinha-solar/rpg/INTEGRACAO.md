# Base RPG — Recife

Abra rpg/index.html para testar a cena independente. É um protótipo visual, não uma campanha integrada. scene.js exporta window.AndorinhaRPG.create(), retornando group, anchors e materials. Geometria procedural determinística; não são modelos GLB nem arte fotorealista final. O personagem do demo é uma cápsula e o NPC é estático. Não há colisões, inventário ou salvamento no demo.

## Para o Claude
Leia jogo.js, graficos.js, modelos.js e dados.js antes de integrar. Preserve campanha, controles e saves. Crie um estado separado de pouso/exploração, com transição segura e retorno à missão; não execute simultaneamente o loop de voo e o RPG. Use os anchors para spawn e interação. Adicione colisões de cenário, navegação, câmera e controles touch, diálogo e persistência versionada. O demo não modifica os arquivos originais do jogo.

## Direção visual
Substitua gradualmente as formas por modelos originais GLB com materiais PBR (base color, normal, roughness, metallic, AO), UVs e LODs. Priorize nave pousada, personagem com idle/walk/run/interact, habitat, rochas, vegetação e pista. Iluminação de fim de tarde, neblina leve, sombras de contato e partículas discretas. Evite pós-processamento pesado no celular. Validar orçamento de memória, draw calls e FPS em desktop e mobile.

## Próximas etapas
1. Integrar o cenário e testar entrada e saída sem perder progresso.
2. Trocar cápsula por personagem animado e implementar colisões.
3. Adicionar NPC com diálogo, missão simples e recompensa não duplicável.
4. Produzir modelos finais e materiais, áudio ambiente e testes de regressão.
