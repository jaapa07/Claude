# Relatório de testes

Data: 16/12/2026. Todos os números abaixo saíram de execuções reais neste ambiente; nada foi estimado.

## Ambiente

- Chromium 158 (headless) com Playwright, numa máquina Linux de nuvem.
- Site servido localmente. Testes de ponta a ponta: servidor estático simples, sem compressão. Lighthouse: servidor estático com gzip e cache de 10 minutos, parecido com o GitHub Pages.
- **Limitação de rede:** este ambiente bloqueia `jaapa07.github.io`. Por isso os links "Jogar" foram conferidos contra os READMEs, mas não abertos.

## Testes de ponta a ponta (`node tests/e2e.mjs`)

**35 de 35 passaram** na rodada final (resultado bruto em `tests/resultado.json`).

| Área | O que foi verificado | Resultado |
|---|---|---|
| E-book | Página com título e os 6 jogos; faixa na home; aviso só nas páginas dos 6 jogos; botão de compra ausente sem link, presente com link da Hotmart e recusado para outros sites e `javascript:` | Passou |
| Menu | Grupos Jogos e Desenvolvimento abrem e fecham (um por vez, Esc, ao navegar), marcam a página atual e não passam por baixo da busca a 1408 px; e-book visível no menu do PC e no topo do celular | Passou |
| Editor | `#editar` cria status com cor (status já usado puxa a cor), esconde botão Jogar e links do GitHub mantendo o link no arquivo, muda "O que falta" e gera um `games.json` válido com só a linha mudada; link de outro site é bloqueado; marcar Celular marca a coleção e mostra a falta da imagem do celular; rascunho volta ao recarregar e é descartado; "O que falta", cor verde e links escondidos publicados aparecem certos na página do jogo | Passou |
| Idioma | Botão EN/PT troca o site para inglês e de volta; `html lang` muda; a escolha fica salva após recarregar; `?lang=en` abre em inglês; 13 páginas sem rótulos da interface em português; frase do Hospedeiro e seção "Premise" vindas de `data/en.json` | Passou |
| Celular | `#como-jogar-no-celular` lista os jogos com "Celular", 5 passos e um botão Jogar por jogo com versão online; link a partir da lista de celular | Passou |
| Protótipos | The Abduction e Night Shift mostram a cena só na própria página, sem botão Jogar, em iframe isolado carregado ao clicar | Passou |
| Rotas | 19 rotas com exatamente um `h1`; as 20 páginas `#id` com título certo; páginas `jogo/<id>/` com Open Graph, canonical e JSON-LD redirecionando para o app | Passou |
| Dados | Links de jogar e de GitHub dos 21 jogos iguais a `data/games.json` (respeitando links escondidos) (31 links), com `rel="noopener"`; nenhum texto de nota, estrelas, downloads ou usuários | Passou |
| Imagens | 326 imagens em 22 páginas carregam e têm `width` e `height`; galeria abre, navega com setas e fecha com Esc | Passou |
| Busca | Ctrl+K e `/` abrem; "ruinas" acha *Kai e as Ruínas do Norte* e *Ecos da Ruína* (sem acento e sem plural); termo sem resultado mostra ajuda; histórico salvo | Passou |
| Filtros | Contagens reais (RPG = 5; RPG + Celular = 4); filtros vão para a URL e reabrem pelo link; saem da URL ao navegar; "Jogar agora" lista 10 jogos e limpar mantém o recorte; grade ou lista persiste | Passou |
| Biblioteca | Favoritos antigos (`jogos-fav`) migrados; favorito, lista para testar e recentes persistem após recarregar; `localStorage` corrompido não quebra nada | Passou |
| Recursos | Jogo aleatório, modo vitrine, comparar dois jogos, diálogo de compartilhar com link do X | Passou |
| Movimento | Carrossel troca e pausa; com "reduzir movimento" não gira sozinho em 8 s | Passou |
| Tema | Escuro por padrão; claro troca e persiste | Passou |
| Acessibilidade | IDs únicos, imagens com `alt`, botões e links com nome em 8 páginas; primeiro Tab vai para "Pular para o conteúdo"; busca alcançável por Tab com foco visível; Enter abre, Esc fecha | Passou |
| Responsivo | Sem rolagem lateral em 7 páginas × 6 larguras (360, 390, 768, 1024, 1440, 1920): 42 combinações; menu e barra inferior do celular | Passou |
| Falhas | Sem `data/github.json` o catálogo, as páginas e o desenvolvimento funcionam; a API do GitHub não é chamada fora do GitHub Pages | Passou |
| Offline | Service worker guarda o catálogo; sem rede a página do jogo abre e endereço não guardado mostra "Você está sem conexão" | Passou |
| Console | Nenhum erro de JavaScript nem arquivo 404 em todos os testes | Passou |

Também foi rodado `node tests/md-fuzz.mjs`: 4.065 textos (65 trechos reais de README e 4.000 combinações aleatórias com tabelas, listas, `<script>`, `onerror` e `javascript:`). Todos terminaram e **nenhum** produziu HTML perigoso.

### Defeitos encontrados pelos testes e corrigidos

1. Uma linha de README começando com `|` que não era tabela travava a página num laço infinito (Ronin do Véu e Ecos de Aurora).
2. Uma tabela só com linha separadora quebrava a página do Rei da Praia.
3. "Limpar filtros" em "Jogar agora", "Protótipos" e outros recortes apagava o próprio recorte.
4. Filtros na URL continuavam valendo ao ir para outra página.
5. O botão "Comparar" na página do jogo substituía a comparação em vez de acrescentar.
6. A busca não achava "Ecos da Ruína" ao digitar "ruinas".
7. Página fora do cache, sem rede, mostrava a home em vez do aviso de conexão.
8. No tema claro, etiquetas e botões do destaque ficavam brancos sobre fundo branco.
9. Rolagem lateral de 5 a 47 px na home e na página Sobre (mosaico girado).

## Lighthouse 12 (3 rodadas de cada)

Celular usa a simulação padrão do Lighthouse (rede 4G lenta e CPU 4x mais lenta).

| Página | Modo | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| Início | celular | 91, 91, 84 | 100 | 100 | 100 | 3,5 a 4,5 s | 0 | 20 a 60 ms |
| Jogo (Pingo, via `jogo/pingo/`) | celular | 90, 90, 90 | 100 | 100 | 100 | 3,6 s | 0 | 0 ms |
| Início | desktop | 100, 98, 100 | 100 | 100 | 100 | 0,8 a 1,1 s | 0 | 0 ms |
| Jogo (Pingo) | desktop | 99, 100, 99 | 100 | 100 | 100 | 0,8 s | 0 | 0 ms |

Antes dos ajustes a primeira medição deu desempenho 84 no celular com LCP de 4,3 s (o logo do destaque só era descoberto depois do JavaScript) e boas práticas 96 no desktop (proporção do logo do Grand Slam e nome acessível do logotipo). Os três pontos foram corrigidos.

O que ainda pesa no celular, segundo o próprio Lighthouse: o LCP depende do JavaScript montar o destaque; as capas usam a versão de 800 px onde 400 px bastaria em AVIF (economia estimada de 248 KiB); o tempo de cache depende do servidor (o GitHub Pages usa 10 minutos).

## O que não foi testado

- **Links "Jogar"**: não abertos, porque o ambiente bloqueia `jaapa07.github.io`. Os 10 endereços foram copiados dos READMEs dos jogos.
- Snowboard Legends tem build web na branch `gh-pages`, e Elemental Echo e Pingo têm workflow de Pages, mas os READMEs não confirmam um endereço, então ficaram sem botão "Jogar".
- Outros navegadores (Firefox, Safari) e aparelhos reais: só Chromium com emulação de iPhone 13 e larguras fixas.
- GitHub Actions: os workflows não rodaram, porque o site ainda não tem repositório próprio.
- API do GitHub ao vivo: só o caminho de falha foi testado; a chamada real acontece apenas no GitHub Pages.
- Instalação do PWA pelo navegador e compartilhamento nativo do celular (`navigator.share`): foi testado o diálogo alternativo.
- Lighthouse no endereço publicado: as medições acima são locais.

## Observações sobre imagens

- 91 imagens de galeria: 45 capturas de gameplay, 30 telas do jogo (menus, títulos) e 16 artes do repositório, cada uma etiquetada na interface.
- Banners vêm de capturas e artes dos repositórios. Quando a origem tinha menos de 1920 px, a ampliação foi limitada a 1,5x (o banner de Ecos da Ruína ficou com 1440 px por isso). Não há imagem de 2560 px.
- Só 4 jogos têm logotipo próprio no repositório (Atlas das Dobras, Grand Slam Arcade, Rally Pixel e Snowboard Legends); os outros mostram o título em texto.
