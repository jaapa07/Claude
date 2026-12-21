# RPG Arcano — Mago 3D

Protótipo jogável de RPG de fantasia estilizado em **Three.js r170** (sem build, ES modules puros).
Tudo é 3D gerado em código: modelos, texturas procedurais (canvas), partículas e shaders.

## Versões do jogo

| Versão | Pasta | Como rodar | Status |
|---|---|---|---|
| **v1 — Web (Three.js)** | `src/`, `index.html` | `npm run html` gera `build/RPG_Arcano.html`; é só abrir o arquivo no navegador | testada |
| **v2 — Unity (URP)** | `v2_unity/` | Unity 2022.3 LTS → Add project → Play (veja `v2_unity/LEIAME.md`) | compila (C# e shaders); **não foi executada no Unity** neste ambiente |
| **v3 — Godot 4.3** | `v3_godot/` | Godot 4.3 → Import → F5, ou a exportação web com `python rodar_web.py` (veja `v3_godot/LEIAME.md`) | testada: jogo automático e capturas em Forward+ e WebGL |

As versões v2 e v3 carregam o mesmo mundo exportado da v1 (`node tools/export_assets.cjs http://localhost:8765/ --mundo`).
Os arquivos grandes do mundo (~28 MB) não vão para o git; eles estão nos ZIPs de `build/`.

## Como executar

Os módulos ES exigem um servidor HTTP (abrir o `index.html` direto pelo `file://` não funciona).

```bash
cd mago-3d
python3 -m http.server 8080
```

Depois abra `http://localhost:8080`. Alternativa com Node: `npx serve .`

**Arquivo único (.html):** `npm install` e depois `npm run html` geram `build/RPG_Arcano.html` (~1 MB), com Three.js,
código, CSS e texturas embutidos. Abre com dois cliques, sem servidor e sem internet.

O Three.js vem do CDN `cdn.jsdelivr.net` via `importmap` no `index.html`. Para rodar offline,
copie `node_modules/three` para `vendor/three` e troque os dois caminhos do importmap.

### Controles

| Ação | Teclado / mouse | Toque |
|---|---|---|
| Andar / correr | WASD ou setas / Shift | joystick |
| Pular | Espaço | botão de pulo |
| Magias | 1–4 ou clique (orbe) | barra de magias |
| Câmera | arrastar, roda = zoom, Q/E | arrastar |
| Painel de desempenho | P | — |

Acertar os bonecos de treino dá experiência (barra dourada sob a mana); ao subir de nível, vida e mana enchem.
A vida regenera depois de 4 s sem dano. Uma bola de fogo que explode a menos de 2,4 m do mago também o fere; o escudo absorve o dano.
Com a vida em zero, o mago cai e volta à praça depois de alguns segundos.

## Estrutura

```
mago-3d/
├── index.html                 HUD (HTML), tela inicial, importmap
├── css/hud.css                visual da interface (molduras azul/ouro, barras, slots, minimapa)
├── docs/README.md             este documento
├── assets/textures/vfx/       sprites do kit RPG Arcano (arcano, fogo, gelo, escudo), originais 512 px
├── godot/                     visual equivalente para Godot 4 (script de ambiente, shaders toon e contorno, testes)
├── tools/                     ferramentas: embed_vfx.py, exporter.js + export_assets.cjs, visualizar_assets.html
├── build/                     (gerado, fora do git) RPG_Arcano_assets/ e o ZIP com .glb e .png
└── src/
    ├── main.js                renderizador, pós-processamento, loop, entrada, câmera, combate
    ├── core/                  utilitários reaproveitáveis (sem conteúdo de jogo)
    │   ├── util.js            RNG determinístico, matemática
    │   ├── geometry.js        box com UV em metros, ribbon (caminhos), heightShade, basisQuat
    │   ├── materials.js       toon + rim light, outline (casca invertida), std()
    │   ├── textures.js        texturas procedurais (pedras, tijolos, telhas, madeira, rosto…)
    │   ├── particles.js       sistema de partículas em GPU + pool de luzes
    │   └── batching.js        bakeStatic: funde malhas estáticas por material e bloco de 48 m
    ├── assets/
    │   ├── palette.js         TODAS as texturas e materiais compartilhados (um lugar só)
    │   ├── characters/wizard.js   personagem principal + poses/animações procedurais
    │   ├── architecture/      plaza, houses, market, castle (+escadaria), windmill, village (composição)
    │   ├── environment/       layout (mapa/alturas), terrain, sky, mountains (+lago/cachoeira), vegetation
    │   ├── props/props.js     postes, cercas, barris, caixotes, bancos, floreiras, estandartes, cristais, bonecos
    │   └── fx/spells.js       definição das 4 magias + efeitos (conjuração, trajeto, impacto)
    │       fx/vfxSprites.js   GERADO: sprites do kit embutidos (data URI, 256 px)
    └── ui/hud.js              barras, recargas, minimapa, números de dano
```

Convenção de nomes: arquivos em minúsculas por categoria; cada módulo de asset exporta uma função
`build*`/`create*` que recebe o `ctx` e devolve/insere objetos na cena.

## Integração (como adicionar ou trocar assets)

### O objeto `ctx`

Todo construtor recebe `ctx` (criado em `main.js`):

| Campo | Uso |
|---|---|
| `scene` | cena Three.js para objetos dinâmicos |
| `static` | grupo de objetos **estáticos**: é fundido por `bakeStatic` (poucas draw calls) |
| `palette.mat` / `palette.tex` | materiais e texturas compartilhados — reutilize, não crie novos por objeto |
| `layout`, `height(x,z)`, `groundAt(x,z)` | posições do mapa e altura do chão |
| `colliders.push({x,z,r})` | colisão circular (o jogador desliza ao redor) |
| `mapMarks.push({type,x,z,…})` | desenho no minimapa |
| `update.push((dt,t)=>{})` | animação por quadro (moinho, água, estandartes) |
| `dummies`, `crystals`, `banners` | alvos de treino e objetos interativos |
| `glow`, `smoke`, `lights` | partículas aditivas, fumaça e pool de luzes para efeitos |

Objetos que se movem devem ir para `ctx.scene` ou receber `userData.dynamic = true` para não serem fundidos.

### Adicionar uma construção ou prop

```js
import {barrel} from '../props/props.js';
const b = barrel(ctx.palette.mat);
b.position.set(x, ctx.height(x, z), z);
ctx.static.add(b);              // estático → será fundido
ctx.colliders.push({x, z, r: .5});
```

### Trocar o mago por um modelo `.glb` (produção artística)

`createWizard(ctx)` devolve um objeto com esta API, usada por `main.js`:
`root`, `update(dt,t,{speed,run,grounded})`, `startCast(kind,dur)`, `origin(kind,outVec3)`, `land(v)`.
Para um modelo rigado, crie `characters/wizardGltf.js` que carregue o GLB com `GLTFLoader`
(`three/addons/loaders/GLTFLoader.js`), use um `AnimationMixer` com clipes `Idle`, `Walk`, `Run`,
`Jump`, `Cast_Orb`, `Cast_Fire`, `Cast_Ice`, `Cast_Shield`, e implemente a mesma API
(`origin` deve devolver a posição do osso da mão/ponta do cajado). Nada mais no jogo precisa mudar.
Para manter a direção de arte, aplique `toon()` de `core/materials.js` aos materiais importados e
`addOutlines(root)`.

### Sprites de efeito do kit

Os PNGs de `assets/textures/vfx/` viram `src/assets/fx/vfxSprites.js` (data URI de 256 px, assim funcionam dentro do artefato e sem servidor de arquivos).
Para trocar um efeito, substitua o PNG (mesmo nome) e rode `python3 tools/embed_vfx.py`.
No código, `SpellFX.sprite(tipo, posição, tamanho, duração, {spin, grow, peak, op, follow})` cria um billboard aditivo temporário.

### Dano, nível e derrota (pontos de integração para inimigos)

- `damagePlayer(n, origem)` em `main.js`: aplica dano (o escudo absorve), empurra o mago, toca a animação de dano e, com a vida em zero, a de derrota e o renascimento.
- `gainXp(n)`: experiência; a curva está em `xpNeed(nível)`.
- No mago: `W.hurt()` (recuo e brilho vermelho) e `W.defeat(true|false)` (cai de costas / levanta).
Um inimigo só precisa chamar `damagePlayer` ao acertar e entrar em `ctx.dummies` (ou numa lista própria) para receber as magias.

### Exportar os assets (.glb e .png)

```bash
cd mago-3d
python3 -m http.server 8765
```

Em outro terminal (requer Node e Playwright):

```bash
node tools/export_assets.cjs http://localhost:8765/
```

Isso gera `build/RPG_Arcano_assets/` (modelos, texturas e vfx). Para conferir os modelos, abra `http://localhost:8765/tools/visualizar_assets.html`.

### Adicionar uma magia

1. Acrescente a definição em `SPELLS` (`fx/spells.js`): `id, name, key, mana, cd, dmg, color, pose`.
2. Implemente os três estágios em `SpellFX`: `castStart`, `launch`, `impact`.
3. Adicione o slot no `index.html` (`.sk`) e o ícone/cor em `css/hud.css`.
4. Se tiver pose própria, trate `kind` em `wizard.update`.

## Renderização e desempenho

Direção de luz alinhada com o script Godot da equipe (`godot/visual_rpg_arcano.gd`): sol #FFF1D6 a 42°, ACES com exposição 1,05,
neblina exponencial #C2DAF0, contraste 1,08 e saturação 1,12, oclusão de ambiente (GTAO) para sombra de contato.
Piso da praça e caminhos com textura pintada à mão (`assets/textures/pisos/pedras_pintadas.jpg`, relevo gerado do brilho);
para trocá-la, substitua o JPG e rode `python3 tools/embed_textures.py`.


- Toon shading com mapa de gradiente de 4 tons + rim light; contorno por casca invertida.
- Iluminação: sol direcional com sombra 2048 que acompanha o jogador, hemisfério e mapa de ambiente (PMREM do céu).
- Sombra 4096 (alta) presa à grade de texels para não tremular ao andar; AO em meia resolução com remoção de ruído.
- Pós: bloom leve (força .32, limiar .9 — só brilhos fortes), correção de cor (saturação, calor, vinheta), ACES.
- Estáticos fundidos por material/bloco (~140 malhas, ~110 mil triângulos); vegetação instanciada (árvores, pinheiros, arbustos, 6.500 tufos de grama, 1.600 flores) sem sombra na grama/flores.
- Medido em 1280×720: ~1.140 draw calls e ~2,9 mi triângulos por quadro na qualidade alta (a AO desenha a cena uma segunda vez); ~600 e ~1,4 mi sem AO.
- Qualidade adaptativa: abaixo de 32 fps por 3 s reduz a resolução e desliga a AO; persistindo, sombra 1024 e bloom desligado. Tecla **P** mostra fps, chamadas e triângulos.

## O que foi implementado × o que precisa de produção artística

**Implementado (procedural, no código):**
- Mago redesenhado: rosto afinado com queixo, olhos anime pintados com piscada, franja e mechas, chapéu largo ondulado, casaco com runas, gola com gema, ombreiras, cinto com bolsas, capa animada, cajado com gema/anéis/luz; poses por magia, andar, correr, pulo e aterrissagem com squash.
- Praça: piso de pedras irregulares, anel decorativo, fonte octogonal com escudos, dois níveis, cascatas, cristal flutuante, respingos e névoa; canteiros, bancos, postes.
- Vila: 10 casas enxaimel (telhados azul/vermelho/roxo, janelas com floreiras, portas em arco, chaminés), mercado com barracas listradas, moinho, avenida com estandartes até a escadaria, castelo com torres e ameias.
- Ambiente: céu com nuvens, montanhas com neve, lago com píer, cachoeira com névoa, árvores variadas, flores e grama.
- 4 magias com conjuração, trajeto e impacto próprios, usando os sprites do kit (brilho na mão, núcleo do projétil, clarão de impacto) junto com partículas, luzes e decalques; escudo com bolha hexagonal, absorção de dano e quebra ao final.
- Animações procedurais de parado, andar, correr, pular, conjurar (4 poses), dano e derrota; nível e experiência no HUD.
- Exportação: 19 modelos .glb, texturas .png e os sprites de efeito em `build/RPG_Arcano_assets.zip`.
- HUD redesenhado mantendo vida, mana, recargas, minimapa, dicas e controles de toque.

**Precisa de produção artística (fora do alcance procedural):**
- Modelo do mago esculpido e rigado em `.glb` com animações reais. O `.glb` exportado é estático (sem esqueleto); as animações atuais existem só em código.
- Folhas de animação (flipbook) para os efeitos: os sprites do kit são estáticos; o movimento vem de escala, rotação e partículas.
- Texturas pintadas à mão (atlas) para telhados, paredes, pedras e tecidos; ícones finais das magias e retrato do personagem.
- Modelos dedicados de fonte, castelo e casas com silhuetas mais orgânicas (hoje são primitivas compostas).
- Áudio (música ambiente, passos, magias, impactos) — ainda não há som.
- Inimigos, NPCs e animações de ataque/dano; VFX com flipbooks/texturas pintadas.
- Teste de desempenho em celulares reais e ajuste de LOD.
