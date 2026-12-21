# RPG Arcano — Mago 3D

Protótipo jogável de RPG de fantasia estilizado em **Three.js r170** (sem build, ES modules puros).
Tudo é 3D gerado em código: modelos, texturas procedurais (canvas), partículas e shaders.

## Como executar

Os módulos ES exigem um servidor HTTP (abrir o `index.html` direto pelo `file://` não funciona).

```bash
cd mago-3d
python3 -m http.server 8080
```

Depois abra `http://localhost:8080`. Alternativa com Node: `npx serve .`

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

## Estrutura

```
mago-3d/
├── index.html                 HUD (HTML), tela inicial, importmap
├── css/hud.css                visual da interface (molduras azul/ouro, barras, slots, minimapa)
├── docs/README.md             este documento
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

### Adicionar uma magia

1. Acrescente a definição em `SPELLS` (`fx/spells.js`): `id, name, key, mana, cd, dmg, color, pose`.
2. Implemente os três estágios em `SpellFX`: `castStart`, `launch`, `impact`.
3. Adicione o slot no `index.html` (`.sk`) e o ícone/cor em `css/hud.css`.
4. Se tiver pose própria, trate `kind` em `wizard.update`.

## Renderização e desempenho

- Toon shading com mapa de gradiente de 4 tons + rim light; contorno por casca invertida.
- Iluminação: sol direcional com sombra 2048 que acompanha o jogador, hemisfério e mapa de ambiente (PMREM do céu).
- Pós: bloom leve (força .32, limiar .9 — só brilhos fortes), correção de cor (saturação, calor, vinheta), ACES.
- Estáticos fundidos por material/bloco (~140 malhas, ~110 mil triângulos); vegetação instanciada (árvores, pinheiros, arbustos, 6.500 tufos de grama, 1.600 flores) sem sombra na grama/flores.
- Medido em 1280×720: ~600 draw calls e ~1,4 mi triângulos por quadro, contando sombra, contornos e bloom.
- Qualidade adaptativa: abaixo de 32 fps por 3 s reduz a resolução; persistindo, sombra 1024 e bloom desligado. Tecla **P** mostra fps, chamadas e triângulos.

## O que foi implementado × o que precisa de produção artística

**Implementado (procedural, no código):**
- Mago redesenhado: rosto afinado com queixo, olhos anime pintados com piscada, franja e mechas, chapéu largo ondulado, casaco com runas, gola com gema, ombreiras, cinto com bolsas, capa animada, cajado com gema/anéis/luz; poses por magia, andar, correr, pulo e aterrissagem com squash.
- Praça: piso de pedras irregulares, anel decorativo, fonte octogonal com escudos, dois níveis, cascatas, cristal flutuante, respingos e névoa; canteiros, bancos, postes.
- Vila: 10 casas enxaimel (telhados azul/vermelho/roxo, janelas com floreiras, portas em arco, chaminés), mercado com barracas listradas, moinho, avenida com estandartes até a escadaria, castelo com torres e ameias.
- Ambiente: céu com nuvens, montanhas com neve, lago com píer, cachoeira com névoa, árvores variadas, flores e grama.
- 4 magias com conjuração, trajeto e impacto próprios; escudo com bolha hexagonal e quebra ao final.
- HUD redesenhado mantendo vida, mana, recargas, minimapa, dicas e controles de toque.

**Precisa de produção artística (fora do alcance procedural):**
- Modelo do mago esculpido e rigado em `.glb` com animações reais (o atual é montado com primitivas e animado proceduralmente).
- Texturas pintadas à mão (atlas) para telhados, paredes, pedras e tecidos; ícones finais das magias e retrato do personagem.
- Modelos dedicados de fonte, castelo e casas com silhuetas mais orgânicas (hoje são primitivas compostas).
- Áudio (música ambiente, passos, magias, impactos) — ainda não há som.
- Inimigos, NPCs e animações de ataque/dano; VFX com flipbooks/texturas pintadas.
- Teste de desempenho em celulares reais e ajuste de LOD.
