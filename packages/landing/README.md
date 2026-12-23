# @lotg/landing

A página de apresentação do jogo: uma página estática, em domínio próprio, que diz o que é Lords of the Guild e leva ao jogo pelo botão **Jogar agora**. Decisão e motivos no [ADR 0012](../../docs/decisions/0012-pagina-de-apresentacao.md).

É HTML e CSS escritos à mão, com scripts pequenos, um por brincadeira. Não usa Preact, não importa nenhum pacote do jogo (o lint barra) e não fala com servidor nenhum. O único vínculo com o jogo é um teste que confere as frases citadas contra `@lotg/content`.

O **almanaque** de quatro estações é de 2026-11-17. Em 2026-12-22, a pedido do autor, a página foi redesenhada sobre ele para dar vontade de jogar: abertura nova, quatro coisas que se mexem e as novidades até a 0.6.2. No mesmo dia ganhou o trecho “depois do primeiro inverno”, com o Sino Submerso, os anos com nome e os vizinhos (0.7.0 a 0.7.2). As pinturas conceituais saíram; hoje toda imagem é captura ou desenho do jogo.

## Rodar

```bash
pnpm dev:landing                    # http://localhost:5174, com recarga automática
pnpm --filter @lotg/landing build   # packages/landing/dist, com hash no nome dos arquivos
pnpm docker:build:landing           # imagem com o Caddy servindo o dist na porta 80
```

Dois endereços entram no build ([`src/site.ts`](src/site.ts)): o do jogo, destino do botão, e o da própria página, usado na prévia que mensageiros e redes sociais mostram do link. Os de produção são o padrão; para outra instalação:

```bash
LOTG_GAME_URL=https://jogo.exemplo.com LOTG_LANDING_URL=https://exemplo.com pnpm --filter @lotg/landing build
docker build -f deploy/Dockerfile --target landing --build-arg LOTG_GAME_URL=… --build-arg LOTG_LANDING_URL=… .
```

No HTML eles aparecem como `%GAME_URL%` e `%SITE_URL%`; um marcador com outro nome derruba o build.

## Testar

```bash
pnpm --filter @lotg/landing test    # testes de unidade (sem navegador)
pnpm test:e2e:landing               # Chromium, a página compilada, em tela de computador e de celular
scripts/landing-smoke.sh <endereço> # a página servida pelo Caddy: cabeçalhos, cache e o 404
```

Os testes de unidade leem as páginas e as folhas de estilo como texto: política de conteúdo, destino do botão, texto alternativo das imagens, cor só em `tokens.css`, contraste de cada par de texto e fundo, e as conferências da seção "O que a página pode dizer". Os testes em navegador (`tests/landing/landing.spec.ts`) não precisam da API nem do banco: provam a política de conteúdo valendo, as letras carregadas, a faixa do alto que veste a estação sob ela (e o contraste dela em cada uma), as brincadeiras, as capturas no tamanho certo, o teclado, o contraste do que foi desenhado, nenhuma rolagem lateral de 320 a 1920 px e a página sem JavaScript.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | A página inteira, na ordem em que se lê: a faixa do alto, a abertura com o panorama, o modo de usar, as quatro estações (Primavera, Verão, Outono, Inverno), o que vem depois do primeiro inverno, o fecho com as perguntas e o cólofon |
| `404.html` | A página de caminho errado, servida pelo Caddy com o código 404 |
| `src/styles/tokens.css` | Cores e letras. É o **único** arquivo com valores de cor |
| `src/styles/page.css` | Uma seção por bloco de comentário, na ordem da página |
| `src/main.ts` | Liga os scripts abaixo; cada um só acrescenta o que se pode mexer |
| `src/bar.ts`, `src/season.ts` | A faixa do alto veste a cor da estação, ou do trecho de depois do inverno, que está sob ela |
| `src/year.ts`, `src/card.ts`, `src/siege.ts`, `src/hunt.ts`, `src/names.ts` | As brincadeiras, na seção seguinte |
| `src/dom.ts` | O que elas dividem: achar por `data-*`, trocar um item por botão, buscar imagem antes da hora |
| `src/site.ts` | Os endereços do jogo e da página, com os padrões de produção |
| `src/fonts/` | Fraunces (em pé e em itálico) e Instrument Sans (subconjunto latino), com o texto da licença de cada uma |
| `src/assets/` | As capturas do jogo, listadas em "Capturas do jogo" (AVIF e WebP; a barra discreta, só em WebP) |
| `public/` | Ícone, `robots.txt`, `licencas.txt` e `og.png`, a imagem da prévia do link |

## O almanaque

A página conta o ano do jogo em quatro estações, e o chão escurece com ele: papel na abertura, verde pálido na Primavera, trigo no Verão, vinho no Outono e noite no Inverno; depois clareia em três passos (o lago, a antemanhã, a aurora) até o papel voltar. A abertura diz "O inverno vem aí. E traz catapulta.", com o botão e o "sem cadastro" ao lado, e o panorama do feudo de borda a borda.

- **Modo de usar**, "Governe num café. Suma sem culpa.": mande, suma, volte; a aba Feudo e os ícones do jogo.
- **Primavera**: a carta que se responde, o Conselho e as lembranças, a Promessa do Ano.
- **Verão**: os quatro rostos, os laços e as rixas, a encruzilhada, o Mercado, o mapa.
- **Outono**: o rival e as falas dele, os presságios, as tropas.
- **Inverno**: o Cerco em sete momentos, os três fins, os quatro quadros, o Renome e os Feitos.
- **Depois do primeiro inverno** (`#depois`, fora do índice da faixa), "Você sobreviveu. Agora fica estranho.": o lago do sino e a primeira folha do caderno; os anos com nome; os vizinhos e uma briga para julgar.
- **Fecho**: cinco perguntas (cadastro, celular, derrota, Temporada, modo discreto) e o botão.

### O que se mexe

| Brincadeira | Como funciona | Sem JavaScript |
|---|---|---|
| Panorama (`year.ts`) | A tira de quatro cores troca a estação do mesmo feudo | As quatro cenas em sequência (`@media (scripting: none)`) |
| Carta (`card.ts`) | "Estrangeira ferida": escolhe-se uma resposta e lê-se o que a Crônica escreve, na hora e tempos depois | As duas respostas à vista |
| Folha do sino (`card.ts`) | Escolhe-se o que anotar, e a nota aparece na margem | As duas notas à vista |
| Anos (`names.ts`) | Lê-se o sinal do outono, vira-se o emblema e o ano ganha nome; são quatro, em roda | Os quatro já virados, um embaixo do outro |
| Briga (`card.ts`) | Dá-se razão a um vizinho, ao outro, ou serve-se sopa: os retratos reagem e a Crônica escreve | As três sentenças à vista |
| Cerco (`siege.ts`) | Um momento por vez, com a legenda do jogo e três fins à escolha; o foco segue para o botão da cena nova | Os sete momentos em sequência |
| Escondidos (`hunt.ts`) | Um gato (carta da lareira), uma raposa (noite de outono) e um guarda de neve (quadro do inverno) | O aviso do vigia some |

Os escondidos são botões invisíveis postos em porcentagem sobre a captura (`.spot-*` em `page.css`). **Refez `jogo-carta`, `jogo-noite` ou `jogo-quadros`? Confira se o anel ainda cai sobre o bicho**, na versão larga e na estreita: nenhum teste vê isso.

Três regras de desenho sustentam a página:

- **Cada trecho troca sete papéis** (`--ground`, `--text`, `--soft`, `--accent`, `--strip`, `--rule`, `--shadow`, em `tokens.css`), e `page.css` só fala neles. Uma estação nova, ou uma cor trocada, é uma mudança em `tokens.css` e no bloco das estações de `page.css`; o teste de contraste em `styles.test.ts` lista cada par usado e precisa acompanhar.
- **O que está na letra de largura fixa é do jogo, palavra por palavra**: as linhas da Crônica, o texto da carta, a frase de cada traço, tropa e presságio, as falas do rival, as legendas e os fins do Cerco. O texto da página é Instrument Sans; os títulos, Fraunces (o itálico de Fraunces marca a segunda metade dos títulos grandes e os algarismos romanos). Quem acrescentar uma citação usa a tira `.said` e confere a frase em `page.test.ts`.
- **Cada bloco tem a sua forma.** Nada de três cartões iguais lado a lado: `.entry-*` dá a cada assunto uma disposição própria.

A faixa do alto fica presa e traz a marca, as quatro estações (a partir de 48rem) e o botão. O script põe `data-season` em `<html>` conforme a estação que está logo abaixo dela, e a faixa veste o chão dessa estação; sem script ela fica sempre em papel. Nada se move sozinho: só os botões que afundam sob o ponteiro e a cor da faixa, por transição, e `base.css` desliga as duas para quem pediu menos movimento. Não há animação declarada (o teste de `styles.test.ts` continua a provar isso).

## O que a página pode dizer

A página só diz do jogo o que o jogo diz de si. `src/page.test.ts` pega as formas mais comuns de erro, e falha se:

- uma linha da Crônica citada, em qualquer estação (`<blockquote class="chronicle-lines">`), não for uma frase de `chronicleTemplates`, de uma carta, de uma lembrança ou de uma história entre heróis, ou for uma virada de dia ([ADR 0007](../../docs/decisions/0007-cronica-sem-viradas-de-dia.md)); cada resposta da carta tem de mostrar as duas linhas que o jogo escreve por ela;
- a carta do Conselho mostrada não for a "Estrangeira ferida" palavra por palavra (título, texto, rótulo e pista de cada opção), ou o número de cartas dito não for o de `councilCards`;
- as fichas dos heróis não disserem a classe, o traço e a frase do traço de `namedHeroes` e `heroTraits`; os desfechos não forem os de `expeditionOutcomes`; as Promessas e os títulos não forem os de `promises`; o número de ícones não for o de `GAME_ICONS`;
- as tropas não forem as cinco de `units`, com a frase de quem vence quem; a legenda de um dos sete momentos do Cerco não for a que `siegeCaption` escreve no app; um presságio não for um dos vagos de `omenTexts`; as ondas, os três fins do Cerco e os Feitos não forem os de `siegeTexts`, `yearChronicleTexts` e `feats`;
- a folha do sino não for a primeira de `bellSheets`, com as notas dela, ou o trecho citar outra folha, contar quantas são ou falar de quem explica o sino; o nome, o sinal e a frase de cada ano não forem os de `namedYears`; os vizinhos e a briga não forem os de `houses` e `meetings`, com o que cada casa acha de cada resposta; a Academia, que ainda não existe, aparecer;
- a lembrança mostrada não for a de quem acolheu a estrangeira, alguma história do Conselho deixar de ter uma resposta sem custo, a história dos dois heróis, o nome do rival ou as falas dele não forem os de `stories`, `bondMoments` e `warlords`;
- um edifício citado não existir no conteúdo com o mesmo nome;
- o texto disser "cada semana é um ano" ou der horas para um dia, estação ou ano de jogo (o ritmo é do servidor, [ADR 0011](../../docs/decisions/0011-ritmo-3x-no-mvp.md)), falar em "grátis", em multijogador, em ranking ou no GitHub;
- a primeira imagem da página não for a captura real do jogo, uma captura não se disser captura, ou uma imagem que não é do jogo aparecer;
- aparecer o nome "Visual Studio Code", um estilo ou script embutido, ou um endereço escrito à mão.

O que os testes não alcançam e quem edita precisa manter:

- **As outras formas de dizer a mesma coisa.** Uma expressão regular não pega "um ano de jogo dura 56 horas", "não custa nada" ou o nome de outro editor. Promessa de duração, preço, multijogador e marca de editor continuam proibidos, com ou sem teste. O título fala em "um ano inteiro": é o ano do jogo, e a página não diz quanto ele dura.
- **Nenhum número de regra no texto** (custos, taxas, prazos). As capturas mostram números porque são a tela do jogo; a página não os repete. As contagens que o texto traz ("cinco tropas", "três ondas", o tamanho do baralho) são de coisas que a página lista pelo nome ou que um teste confere.
- **O texto corrido é da página, e não é conferido palavra por palavra.** Ele parafraseia o que o jogo faz (o Plano que luta com o jogador fora, a Queda que não encerra a partida, o reparo mais barato depois dela, a Promessa que não cobra nada, os laços e as rixas, a Oferenda, a Temporada de segunda a domingo, o feudo guardado com nome e senha, o modo discreto). Quando uma regra dessas mudar, o parágrafo muda junto.
- **Som e movimento.** O jogo não tem som. O panorama se mexe de leve: não escreva que o jogo "não tem animação". No modo discreto os desenhos somem.
- **As cenas das cartas são por tema**, e não uma por carta: não prometa uma cena para cada uma.
- **As lembranças não vêm de toda escolha.** O Conselho guarda algumas, e o jogo avisa quais. Não prometa que tudo volta, nem conte outras histórias além de “O homem da cicatriz”, a da captura, e da chegada de Edda com as mulas, que a carta cita: elas são surpresa. O prazo também varia: umas voltam no ano seguinte, outras anos depois.
- **O sino é um mistério.** A página mostra só a primeira folha. Não conte o final, as explicações que se dão no Salão, as pistas, nem quantas folhas há.
- **Os anos mostrados são quatro, e há outros.** O número do ano em cada frase é só um exemplo: a ordem muda de uma partida para outra.
- **Os vizinhos são só história.** Não atacam, não cobram e não são outros jogadores: nada na página pode sugerir que sejam.
- **O rival é só história.** Ele não muda a força da Horda, e a página não pode sugerir que mude.
- **Uma pintura conceitual que volte** precisa da legenda "Arte conceitual, gerada por IA." e da menção no cólofon. As capturas mostram os ícones do app (Codicons, CC BY 4.0): o crédito fica no cólofon e em `public/licencas.txt`.
- **O que ainda não existe** só pode aparecer num parágrafo "No horizonte", sem data. Hoje ele está vazio e foi retirado: a guerra e o Cerco saíram com a v0.4; relíquias, Legado, o mapa desenhado, os postos avançados e as Temporadas, com a v0.5. O que a v0.6 entregou entrou direto nas estações. Para prometer algo novo, volte com "No horizonte, sem data: …" e ajuste `page.test.ts`.
- **Nada de terceiros**: nenhuma letra, script, imagem ou medição de audiência de outra origem. A política de conteúdo barra, e o GDD §18.1 proíbe telemetria.

## Capturas do jogo

As imagens do jogo são capturas de verdade, feitas por um roteiro que joga no app compilado, contra a API no ritmo de produção:

```bash
pnpm dev:up              # o roteiro usa o db_test; não rode junto com test:e2e nem test:integration
pnpm capture:landing     # tests/landing/capture/: PNG em packages/landing/test-results/capture/
```

Para rodar ao lado de outra suíte, dê a ele banco e portas próprios: `TEST_DATABASE_URL`, `E2E_API_PORT` (padrão 3190) e `E2E_WEB_PORT` (padrão 4190). A página compilada sobe sempre na 4174.

Todas saem em 2×; o `width` e o `height` em `index.html` são os do arquivo, e mudam juntos:

| Arquivo | O que é | Arquivo em pixels |
|---|---|---|
| `jogo-panorama-primavera`, `-verao`, `-outono`, `-inverno` | O panorama de cada estação; o `-verao` é o da abertura | 2400 × 658 e 1000 × 658 |
| `jogo-feudo`, `jogo-feudo-estreito` | A aba Feudo inteira; a estreita aparece no fecho, como celular | 2080 × 1530 e 960 × 1560 |
| `jogo-icones`, `jogo-icones-estreito` | Todos os ícones de `GAME_ICONS`, em folha | 2342 × 494 e 986 × 1232 |
| `jogo-estrada` | A cena da carta "Estrangeira ferida" | 720 × 900 |
| `jogo-carta`, `jogo-carta-estreito` | A carta "A notícia da primavera", no tema claro | 1520 × 1064 e 824 × 1324 |
| `jogo-lembranca`, `jogo-lembranca-estreito` | A lembrança “O homem da cicatriz”, no tema claro | 1520 × 1060 e 824 × 1438 |
| `jogo-rosto-edda`, `-rolf`, `-leonor`, `-egas` | Os retratos | 560 × 700 |
| `jogo-laco`, `jogo-laco-estreito` | A história “De quem foi a culpa”, no tema claro | 1640 × 944 e 824 × 1756 |
| `jogo-encruzilhada` | A folha da encruzilhada na aba Guilda | 628 × 1582 |
| `jogo-mapa`, `jogo-mapa-estreito` | O mapa com a ficha do Vigia do Corvo; no celular, só o mapa | 2040 × 1212 e 1342 × 1204 |
| `jogo-estandarte` | O estandarte do rival, com fundo transparente | 400 × 862 |
| `jogo-noite` | Um pedaço do panorama em noite de paz, com a raposa | 1360 × 658 |
| `jogo-cerco-<momento>`, `-estreito` | Os sete momentos do Cerco | 2000 × 783 e 864 × 936 |
| `jogo-quadros`, `jogo-quadros-estreito` | O ano em quatro quadros, na Crônica do Ano | 1428 × 724 e 812 × 1460 |
| `jogo-sino`, `jogo-sino-estreito` | O lago do sino na noite da primeira folha | 2400 × 1000 e 800 × 934 |
| `jogo-ano-wolf`, `-weddings`, `-river`, `-comet` | Os emblemas dos anos, com fundo transparente | 640 × 640 |
| `jogo-vizinho-perpetua`, `-fradique`, `-escolastica`, `-hermogenes` | Os retratos dos vizinhos | 560 × 700 |
| `jogo-briga` | A cena da carta “A dívida que anda em círculo”; só em telas largas | 720 × 900 |
| `jogo-discreto-barra` | A barra de status no modo discreto | 2560 × 50 |

**Para sair sempre igual**, o roteiro fixa três coisas. A semente da partida é `pedra-alta`. O relógio do servidor fica parado em `FOUNDED_AT` (`tests/landing/capture/server.ts`) e só anda quando o roteiro manda: o brasão e os rostos saem do instante da fundação, e mudar essa data troca os dois. A hora do navegador é fixada em cada captura, porque é ela que dá a luz do panorama: 6 h, 10 h, 18 h e noite.

**O feudo das capturas é montado de fora.** As rotas `/__test/*` do servidor das capturas passam o tempo no motor de verdade (dois anos, com os Cercos deles) e então ajustam o estado: `estate` dá os edifícios, a gente, o estoque e as tropas; `hero`, a equipe; `card`, a carta na mesa; `remember`, uma resposta antiga, que o motor traz de volta sozinho; `bond`, a história entre dois heróis; `map`, a névoa e os postos; `crossroads`, a encruzilhada; `bell`, a primeira folha do sino; `years`, os nomes dos anos que passaram; `neighbors`, as cartas dos vizinhos; `siege`, as ondas marcadas, sem os presságios de outra Horda; `quiet` cala o Conselho e as incursões. Todo estado ajustado passa pela validação do motor. A tela é a do jogo; a partida é que foi arrumada para a foto. Os quatro quadros vêm de um segundo feudo, que cresce uma estação de cada vez; ali `jobs` grava os eventos, que as outras rotas descartam.

O roteiro confere se o que o texto alternativo e a legenda da abertura descrevem (panorama, nome do feudo, tabela, trabalhadores, obra e barra) está à vista. Se a tela mudar de disposição, ele falha, e os textos precisam ser relidos. Os sete momentos do Cerco esperam o nome do momento na própria cena e imprimem a legenda dela. As outras capturas são conferidas no olho.

Depois de rodar:

1. Converter os PNG para `src/assets/`: `python3 tests/landing/capture/convert.py` (ou só as que mudaram, pelo nome: `convert.py jogo-feudo jogo-carta`; precisa do Pillow 11.3 ou mais novo, que não é dependência do repositório; leva alguns minutos com a máquina cheia). Espere terminar antes de qualquer outro passo: uma nova execução do roteiro ou `pnpm test:e2e:landing` apaga a pasta com os PNG.
2. Rodar `pnpm capture:landing -g prévia`, para a imagem da prévia do link (`public/og.png`) usar a captura nova. A prévia é composta com a própria página: o título, a marca e o panorama do Cerco.
3. Olhar o resultado: `pnpm test:e2e:landing` grava a página inteira, em computador e em celular, em `packages/landing/test-results/`.

As imagens abaixo da abertura têm `loading="lazy"`, e as cenas guardadas (outras estações, outros momentos) só vêm quando alguém chega perto ou pede. Não há teste de peso; ao trocar imagens, meça e atualize (Chromium, AVIF):

| | Ao abrir | Rolando tudo |
|---|---|---|
| Computador, 1280 × 720 | 584 KB (antes 579) | 1412 KB (antes 1266) |
| Celular, 412 × 839 | 461 KB (antes 455) | 1255 KB (antes 1146) |

"Antes" é a mesma página sem o trecho “depois do primeiro inverno”, medida no mesmo dia e do mesmo jeito (o servidor do Vite, com gzip). Quem mexe em tudo busca as outras cenas além disso.

## Limites conhecidos

- Testada só em Chromium. Firefox e Safari não foram abertos. A página usa `text-wrap: balance`, `aspect-ratio` e `@media (scripting: none)`; sem o primeiro, os títulos quebram onde couberem; sem o último e sem JavaScript, a abertura mostra só o verão.
- A letra de largura fixa é a do sistema de quem visita: a largura das tiras de citação varia um pouco de um sistema para outro.
- A captura da página inteira no celular passa de 16 mil pixels de altura em 2,6×: o ImageMagick não a abre com os limites padrão. Abra-a em um visualizador de imagens, ou corte-a antes.
- Os `id` das estações (`#primavera`, `#verao`, `#outono`, `#inverno`) e `#conteudo` estão em português, porque aparecem no endereço; os outros estão em inglês, como o resto do código.
- O servidor de pré-visualização do Vite responde 404 sem corpo para endereços desconhecidos; a página de caminho errado com o código 404 é do Caddy, e quem a prova é `scripts/landing-smoke.sh`.
- **O título da aba mudou** ("Lords of the Guild: um ano inteiro para preparar um inverno"), e o monitor de saúde (`.github/workflows/health.yml`) e `scripts/landing-smoke.sh` procuram por ele. Entre o `push` e o fim do deploy da página, o monitor agendado pode acusar a página antiga uma vez.
- Título, textos, tema e endereço da página são propostas a confirmar pelo autor (ADR 0012). O redesenho de 2026-12-22 ainda não foi visto por ele, nem testado em aparelho físico ou com leitor de tela.
