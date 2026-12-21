# Visual do RPG Arcano para Godot 4

Arquivos para levar o mesmo visual da versão web para um projeto Godot 4.3+ (renderizador Forward+).
Isto NÃO é uma conversão do jogo: controles, magias e HUD continuam na versão web (Three.js).

## Instalação
1. Copie `visual_rpg_arcano.gd` e a pasta `shaders/` para a raiz do projeto (`res://`).
2. Na cena principal, adicione um `Node3D` e anexe `visual_rpg_arcano.gd`.
3. No Inspetor, escolha a **Qualidade** e marque **Aplicar visual**. O script cria `SolEstilizado` e `AmbienteRPG`
   (ou atualiza os que já existem) e ajusta sombras e antisserrilhado no Projeto. Ao rodar o jogo, ele também se aplica sozinho.
4. Opcional: aponte **Raiz dos modelos** para o nó com os `.glb` do ZIP de assets e marque **Aplicar toon nos modelos**
   para trocar os materiais por toon com contorno.

## O que muda em relação ao script original
- Sombras: 4 cascatas com transição suave, distância e divisões ajustadas à câmera em 3ª pessoa, penumbra
  (`light_angular_distance`), bias contra manchas em telhados e atlas de sombra 8192/4096/2048 com filtro suave.
- Profundidade: SSAO mais forte nas quinas, SSIL (luz rebatida), neblina com perspectiva aérea e espalhamento do sol,
  neblina volumétrica leve e desfoque de distância (castelo e montanhas suavizam, a vila fica nítida).
- Glow só acima de HDR 1,35 em modo soft light, para não estourar o rosto do personagem.
- Reflexos em tela para a água. Presets de qualidade Baixa / Média / Alta.

## Testado
Validado no Godot 4.3 (Forward+, Vulkan por software):
- `testes/teste_headless.gd` cria os nós, confere os valores e reaplica com outra qualidade.
- `testes/cena_de_teste.gd` monta uma cena simples, aplica visual + toon e salva um quadro (`testes/quadro_forward_plus.png`):
  sombras suaves, faixas toon com contorno, neblina azulada e desfoque das torres ao fundo.

Para rodar os testes (na pasta do projeto Godot):

```bash
godot --headless --script res://testes/teste_headless.gd
```

O teste não substitui a conferência no editor com a cena real: SSIL, neblina volumétrica e reflexos dependem da GPU.
