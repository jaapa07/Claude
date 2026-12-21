# RPG Arcano — v2 (Unity, URP)

Versão do jogo em **Unity** com o **Universal Render Pipeline**. O mesmo mundo, o mesmo mago, o mesmo combate e as mesmas 4 magias
das versões web (v1) e Godot (v3). Toda a cena é montada em tempo de execução a partir de
`Assets/StreamingAssets/RPGArcano/`, com o mundo exportado da versão web. **Não precisa de nenhum pacote extra**: o `.glb` é lido
por um carregador próprio (`Glb.cs`).

> **Status:** o código C# compila contra as DLLs do UnityEngine 2021.3, e os 7 shaders compilam com o DXC contra a
> ShaderLibrary do URP 14, em todas as passadas e variantes. **Não foi possível abrir no Unity Editor neste ambiente**,
> então ajustes finos de luz e cor podem ser necessários ao rodar pela primeira vez (veja "Ajustes" abaixo).

## Como executar
1. Instale o **Unity 2022.3 LTS** pelo Unity Hub. O Unity 6 também deve funcionar: ele atualiza os pacotes ao abrir.
2. No Unity Hub, clique em **Add → Add project from disk** e escolha a pasta `v2_unity`. Abra o projeto e espere a primeira importação.
3. Na primeira abertura, o script `RPG Arcano/Editor/ConfigurarProjeto.cs` faz a configuração sozinho:
   cria o asset do URP se ainda não houver um, liga sombras suaves 4096 em 4 cascatas, HDR, MSAA 4× e **SSAO**,
   usa espaço de cor Linear e deixa ligado o Input Manager clássico. Para repetir: menu **RPG Arcano → Configurar projeto**.
   No Unity 6, se aparecer um aviso sobre o sistema de entrada, aceite reiniciar o editor.
4. Use **RPG Arcano → Abrir cena do jogo** e aperte **Play**. Funciona em qualquer cena: se não houver um objeto `Jogo`,
   ele é criado sozinho.

Para gerar um executável, use **File → Build Settings → Build**. A cena `RPG_Arcano` já fica na lista.
Os dados vão junto, porque estão em StreamingAssets. Para WebGL seria preciso trocar a leitura de arquivos por `UnityWebRequest`.

## Controles
WASD andar · Shift correr · Espaço pular · 1–4 ou clique nas magias · clique curto na tela = Orbe ·
arrastar o mouse gira a câmera · roda = zoom · Q/E giram · P = painel de desempenho · F2 = qualidade (alta/média/baixa).

## Estrutura (`Assets/RPGArcano/Scripts`)
| Arquivo | Conteúdo |
|---|---|
| `Jogo.cs` | orquestra tudo; entrada; estados; nível; dano; derrota e renascimento; início automático |
| `Glb.cs`, `MiniJson.cs` | leitor de glTF binário e de JSON; converte o sistema destro do glTF para o canhoto do Unity espelhando o X |
| `Mundo.cs` | cenário, grade de alturas, vegetação com GPU instancing em blocos com culling, colisão do chão (MeshCollider) e obstáculos |
| `Materiais.cs` | converte os materiais do glTF para toon, água, cascata ou transparente; texturas soltas |
| `Jogador.cs` | mago (CharacterController); animação procedural igual à web; piscar; dano e derrota; XP e nível |
| `CameraJogo.cs` | câmera em 3ª pessoa: órbita, zoom, tremor e vitrine na tela inicial |
| `Magias.cs`, `Efeitos.cs` | as 4 magias; sprites do kit; partículas (ParticleSystem); clarões; círculos mágicos; cristais de gelo |
| `Boneco.cs` | bonecos de treino com mola e brilho de acerto |
| `Hud.cs`, `Minimapa.cs` | interface em uGUI montada em código; minimapa desenhado a partir de `mundo.json` |
| `Visual.cs` | sol, céu, luz ambiente, névoa e pós-processamento (bloom, ACES, cor, vinheta) e SMAA |

Shaders em `Assets/Resources/RPGArcano/Shaders` (dentro de Resources para entrarem no build):

| Shader | O que faz |
|---|---|
| `Toon.shader` | luz em 4 faixas; sombras em cascata; SSAO; luzes das magias; rim; mapa normal; cor de vértice ou de instância; contorno |
| `Agua.shader` | água da fonte e do lago |
| `Cascata.shader` | filetes de água |
| `Efeito.shader` | partículas e marcas no chão |
| `Sprite.shader` | billboard dos sprites de magia |
| `Escudo.shader` | bolha do Escudo Arcano |
| `Ceu.shader` | céu em degradê |

## Ajustes (se algo parecer diferente das outras versões)
- **Claro ou escuro demais:** `Visual.cs`. Ajuste `Sol.intensity` (1,25), `postExposure` (0,35) e a luz ambiente (`SphericalHarmonicsL2`).
- **SSAO forte ou fraco:** selecione o Renderer do URP e ajuste o feature *SSAO* (intensidade 1,6, raio 0,6).
- **Contorno:** `_Contorno` em `Materiais.NovoToon` (0,022 m, o mesmo do Godot).
- **Desempenho:** F2 alterna a qualidade. Grama e flores somem a 70 m (`Mundo.cs`).
