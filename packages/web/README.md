# @lotg/web

O cliente do jogo: um app web com aparência de editor de código (barra de atividades, árvore lateral, abas, barra de status, paleta de comandos e avisos no canto). Decisão e motivos no [ADR 0008](../../docs/decisions/0008-cliente-web-com-aparencia-de-editor.md).

O app **só exibe**. Toda regra e toda conta vêm do servidor, dentro do `ViewState`; importar `@lotg/engine` aqui é barrado pelo lint. Não usa o nome, o logotipo nem nada do Visual Studio Code: só os Codicons (CC BY 4.0), empacotados junto.

## Rodar

```bash
pnpm dev:up && pnpm dev:api    # banco e API em http://localhost:3000
pnpm dev:web                   # http://localhost:5173, com /v1 repassado para a API
```

`LOTG_API_URL` troca o destino do repasse (padrão `http://localhost:3000`). Em produção não há repasse dentro do app: ele e a API ficam na mesma origem, e quem separa `/v1` é o proxy da plataforma ([ADR 0009](../../docs/decisions/0009-implantacao-no-coolify.md)).

```bash
pnpm --filter @lotg/web build   # packages/web/dist, com hash no nome dos arquivos
pnpm docker:build:web           # imagem com o Caddy servindo o dist na porta 80
```

## Testar

```bash
pnpm --filter @lotg/web test                # testes de unidade (sem navegador)
pnpm --filter @lotg/web test -- controller  # só os arquivos com "controller" no nome
pnpm dev:up && pnpm test:e2e                # Chromium de verdade, API de verdade, db_test
pnpm test:e2e 04-conta -g "duas abas"       # um arquivo, um teste
GAME_TIME_SCALE=3 pnpm test:e2e 03-retorno-e-conexao -g "ritmo"   # o ritmo Rápido com o servidor de teste como o da produção
```

Os testes de unidade rodam em Node, sem DOM: funções puras e HTML gerado com `preact-render-to-string`. Tudo o que depende de um navegador (foco, teclado, `localStorage` entre abas, CSP, contraste) é provado em `tests/e2e/`, com o app compilado. `src/test-helpers.ts` tem uma API `/v1` de mentira em memória (`fakeApi`), um controlador pronto (`makeController`) e diálogos respondidos por roteiro (`scriptedDialogs`).

Os testes em navegador rodam com o servidor de teste no ritmo Normal, o dos tempos do GDD. Os cenários "no ritmo da produção" de `tests/e2e/03-retorno-e-conexao.spec.ts` fundam o feudo no ritmo Rápido pelas boas-vindas e rodam com a suíte: conferem que os prazos e as taxas na tela são os que a API entregou e que a obra termina na hora anunciada. `GAME_TIME_SCALE=3` sobe o servidor de teste com o padrão da produção (o Rápido já vem marcado); assim só esses cenários valem, e um servidor de teste que tenha ficado de pé na porta 3100 precisa ser encerrado antes, porque o Playwright reaproveita o que encontra.

**O tempo nos testes em navegador.** `world.passTime(ms, ...páginas)` (`tests/e2e/helpers.ts`) adianta o relógio do servidor e o de cada página e só volta com a página em repouso. Antes de saltar, espera as chamadas à API que a página ainda tem em voo: o resultado de uma ordem aparece na tela antes de terminar a leitura dos eventos que a segue. Depois do salto, espera o ciclo que ele dispara, e só conta o que a página pediu depois dele: a leitura da visão (que renova a sessão quando o access token venceu, e ele vale 15 minutos) e, em seguida, a dos eventos. A resposta de uma leitura anterior ao salto não é o ciclo; quem lesse o servidor logo depois dela (`session`, `pendingCards`, `gameEvents`) usaria o access token vencido. O cenário "com a rede lenta" de `07-conselho.spec.ts` segura essa garantia. `world.jump` não espera nada: é para páginas sem sessão ou sem rede.

**Os lobos nos testes em navegador.** Toda partida nova tem os uivos na hora 18 de jogo e a incursão do roteiro na hora 30 (no ritmo Normal), e depois dela as incursões por Ameaça; elas mexem nos estoques, nos braços, na moral, nos avisos e na barra de status. Como o Conselho, a Horda fica **calada** por padrão: quando a página funda um feudo, `tests/e2e/helpers.ts` manda o servidor de teste trocar as incursões marcadas por uma só, para daqui a mil anos de jogo (`/__test/horde-quiet`, o mesmo que `quietHorde` faz nos testes de integração do servidor), antes de a resposta chegar à página. Os cenários da incursão, em `08-ameaca.spec.ts`, chamam `world.wolvesRoam()` antes de fundar o feudo. Para ter a Torre de Vigia ou a Paliçada de pé antes da hora dos lobos sem jogar as dezenas de horas que o Salão leva para liberá-las, `world.raise('palisade', 1)` põe o edifício no nível pedido direto no estado (`/__test/raise`); daí em diante o aviso, a defesa e o desfecho são os do motor. Do mesmo jeito, `world.threat(39)` põe a Ameaça logo abaixo da primeira marca da Crônica (`/__test/threat`), para o cenário do alarme em `08-ameaca.spec.ts` ter o relato da marca antes dos uivos; o cenário da Torre não usa o atalho: avança um dia de cada vez até a Ameaça cruzar a marca, sem repetir quantos dias isso leva. O cenário dos dez objetivos pelo teclado, em `05-teclado-e-temas.spec.ts`, joga a partida de verdade e usa o mesmo atalho uma vez, para o Salão no nível 3 (o que libera a Paliçada); o do aviso único dos objetivos, em `06-avisos-e-preferencias.spec.ts`, para o Salão no nível 2. `serverView`, de `helpers.ts`, lê do servidor a visão inteira que a tela deve mostrar. **A Taverna nos testes em navegador** (V3C-T2; a interface dela é a V3C-T4): `world.raise('tavern', nível)` a põe de pé sem obra, e ela ganha os candidatos na leitura seguinte, sorteados pelo motor; `world.stock('gold', quantia)` põe o estoque de um recurso em um valor (`/__test/stock`). `tests/e2e/09-guilda.spec.ts` tem o cenário do servidor e os da aba Guilda (V3C-T4): os candidatos saem do sorteio, e por isso os testes não citam nome nem preço; leem de `serverView` quem está à mesa e conferem que a tela mostra o que o servidor mandou. A carta da estrangeira vai à mesa por `/__test/council-deal` (`woundedStranger`), com o conselho em recesso.

**O Conselho nos testes em navegador.** As cartas chegam por sorteio, de 8 em 8 horas no ritmo Normal, e mexem na moral, nos avisos e na barra de status. Para os cenários que não são sobre o Conselho não dependerem de qual carta a semente tirou, o conselho fica **em recesso** por padrão: quando a página funda um feudo, `tests/e2e/helpers.ts` manda o servidor de teste adiar o próximo sorteio para um futuro que teste nenhum alcança (`/__test/council-recess`), antes de a resposta chegar à página. Os testes de `07-conselho.spec.ts` chamam `world.conveneCouncil()` antes de fundar o feudo: o sorteio volta a valer e o feudo nasce de uma semente fixa (o servidor de teste aceita `seed` em `POST /games`), para as cartas serem as mesmas a cada execução. Esses testes não citam carta nenhuma: leem do servidor a que está na mesa e conferem que a tela mostra o que ele mandou, porque o catálogo cresce. Quando um cenário precisa de uma carta certa (a que tem continuação, no teste dos três blocos de `03-retorno-e-conexao.spec.ts`), ele deixa o conselho em recesso e a põe na mesa pelo identificador, com o prazo que quiser (`/__test/council-deal`): a carta entra como chegaria do sorteio, e daí em diante a resposta, a expiração e a continuação são as do motor. `session`, `pendingCards` e `gameEvents`, de `helpers.ts`, leem do servidor o que a tela deve mostrar.

O `ViewState` de exemplo dos testes é o golden do motor, importado por caminho relativo (`../../engine/src/__golden__/view-seed-pedra-alta.json`).

`src/bundle.test.ts` compila o app de verdade (em memória, sem gravar `dist`) e confere que o JavaScript servido não leva número nem frase de `@lotg/content`: do conteúdo só entram as listas de identificadores que os schemas do protocolo usam. O que mantém o resto de fora é o descarte de código sem uso do build, e basta um módulo de `@lotg/protocol` que o app carrega ler `balance` em tempo de execução para a tabela inteira ir junto. Conteúdo novo que não pode chegar ao jogador antes da hora (efeitos de cartas, composição de incursões) fica coberto pelo mesmo teste, desde que seja exportado por `@lotg/content`. O teste também procura, pelo nome, o que o Conselho e a Ameaça escondem: as flags, as frases dos efeitos escondidos e as chaves do catálogo de cartas e das incursões. E o lint avisa antes do build: fora dos testes, o app não importa `@lotg/content` nem o `contentHash` de `@lotg/protocol`, que lê o conteúdo inteiro e é só do servidor e do simulador.

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/app/` | `controller.ts`: o estado do app em um lugar só (conta, partida, abas, avisos), sem nada do navegador. `dialogs.ts` e `DialogHost.tsx`: diálogos acessíveis (confirmação, campo com validação, lista de escolha, informação). `router.ts`: abas e `#/feudo` |
| `src/account/` | Conta neste navegador, Código do Reino, vínculo GitHub (*device flow*), lembrete "Proteja seu reino" depois de 48 horas reais (`linkReminder.ts`) |
| `src/game/` | `gameSession.ts`: ciclo de 30 s (2 min em segundo plano), cache para o modo sem conexão (com marca de versão), envio de ordens, Relatório de Retorno (o da reabertura e o da aba que ficou aberta e fora de vista). `returnReport.ts`: o relatório como dado, com a conta dos estoques e os três blocos. `newGame.ts`: as opções de nova partida (dificuldade e ritmo) como dados, a escolha que vale e as linhas que a tela mostra. `beforeLeaving.ts`: o que preparar antes de sair, em até cinco itens, cada um com o comando que resolve |
| `src/notifications/` | `policy.ts` decide o que avisar (no máximo 3 por hora) e monta o aviso de estação; `Toasts.tsx` desenha; `browserNotifications.ts` é a opção do navegador |
| `src/news/` | Crônicas editoriais por versão, com data e situação de publicação (`entries.ts`); leitura local por conta (`readState.ts`) |
| `src/palette/` | `commands.ts`: todos os comandos, o único lugar que conversa com o jogador por diálogos. `CommandPalette.tsx`: a paleta (`F1` ou `Ctrl+K`) e as listas de escolha, que podem abrir com um item já marcado (`selected`) |
| `src/services/` | `browserStore.ts` (`localStorage` com prefixo `lords.`, tolerante a falha), `sessionLock.ts` (Web Locks na renovação da sessão), `tabSync.ts` (evento `storage`), `visibility.ts`, `preferences.ts` |
| `src/workbench/` | A bancada: `ActivityBar`, `SideBar`, `Tree` (padrão ARIA, `treeNav.ts`), `EditorTabs`, `StatusBar`, navegação por setas no mapa (`hexNav.ts`) |
| `src/tabs/` | Conteúdo das abas: Feudo, Hoje, Conselho, Guilda, Mercado, Exército, Mapa, Crônica, Reino, Preferências (com a dificuldade, o ritmo e a semente da partida pessoal, só para leitura), Novidades, Sobre |
| `src/components/` | Os painéis do feudo (recursos com os avisos de depósito, trabalhadores com a troca de ofício, a experiência e os feridos, moral termo a termo, construções com as filas e as planejadas, a Ameaça com a incursão à vista, a Paliçada e a Torre de Vigia ao lado, recrutamento, objetivos com o que falta e o botão que leva até lá), a carta do Conselho (`CouncilCard.tsx`), os heróis com o soldo e o equipamento e a Taverna com os candidatos e o festival (`HeroesPanel.tsx`, `TavernPanel.tsx`), as expedições (`ExpeditionsPanel.tsx`: equipes fora do feudo, destinos com o envio, relatórios; `CrossroadsCard.tsx`: a folha da encruzilhada; `ExpeditionReport.tsx`: o relatório nó a nó; `ArsenalPanel.tsx`: os itens sem dono; `RelicsPanel.tsx`: as relíquias na Capela), a escolha dos Votos do ano (`VowsPanel.tsx`) e a Crônica do Ano (`YearChronicle.tsx`), a grade hexagonal em SVG (`HexMap.tsx`), os avisos do painel (`Banners.tsx`: sem ligação, fome com o que ela faz ao povo, frio e a conta da lenha) e as boas-vindas, com os grupos de opções de nova partida (dificuldade, ritmo, cenário e semente opcional) |
| `src/ui/` | Árvore e barra de status como dados (`treeModel.ts`, `format.ts`); a troca de ofício e a experiência como texto (`workers.ts`); a moral como texto e ícone (`morale.ts`); o Conselho como texto (`council.ts`); a Guilda, a Taverna e as relíquias como texto (`guild.ts`, `relics.ts`); as expedições, a encruzilhada, o relatório e o arsenal como texto e ícone (`expeditions.ts`); os Votos como texto (`vows.ts`); a Ameaça como texto e ícone (`threat.ts`); os objetivos como texto e o comando de cada um (`objectives.ts`); o mapa hexagonal e os postos avançados como geometria, texto e ícone (`hexmap.ts`) |
| `src/art/` | A arte das abas em SVG (V6A-T6): o molde do arco (`Arch.tsx`), o brasão (`Crest.tsx`, figuras em `crestFigures.ts`), os selos dos Feitos (`Seal.tsx`, relevos em `featShapes.ts`), as peças comuns (`shapes.tsx`), o modo sem arte (`mode.ts`) e as classes de cor (`art.css`); o panorama do feudo (`Panorama.tsx`, desenho em `panorama/`, V6B-T2). Os retratos (V6B-T4): `Portrait.tsx` reserva a caixa e baixa o desenho (`PortraitArt.tsx`, `portraitFace.ts`, `portraitWear.ts`, `portraitArt.css`) só quando há um na tela; `portrait.css` é o encaixe na ficha. O mapa (V6B-T3): a carta ilustrada (`MapArt.tsx`, desenho em `map/`) e o carregamento sob demanda (`drawing.ts`) |
| `src/theme/` | `themes.css`: o **único** arquivo com cores. Os três temas são valores para as variáveis `--vscode-*` que o resto do CSS usa |

## Novidades

A aba fechável `#/novidades` reúne as crônicas das versões, da mais nova para a mais antiga.
Abre por **Lords: Novidades** na paleta (`F1` ou `Ctrl+K`, comando `lords.openNews`), pelo
menu Conta junto de Sobre e Privacidade, e pelo botão em Sobre. Funciona sem feudo e sem
ligação. O comando leva o foco ao título; as setas das abas e Enter na árvore continuam disponíveis.

O selo **novo** considera apenas a última entrada publicada compatível com a versão de
`GET /v1/version`. A versão compilada do app não substitui a resposta do servidor. A leitura
só é marcada depois que a página foi desenhada e está à vista (`useLayoutEffect`), inclusive
se a versão chegar depois da abertura. `lords.newsSeen:<accountId>` sobrevive ao recarregar
e avisa as outras abas; sair, excluir ou perder a sessão limpa a marca da conta. Leitura e
escrita toleram falhas do armazenamento e usam memória enquanto a aba estiver aberta.

O conteúdo fica em `src/news/entries.ts`, sem importação do motor ou do conteúdo de jogo e
sem custos, taxas, prazos ou porcentagens de regra. A entrada da `0.4.0` está marcada como
`published` (`2026-11-17`); **a `0.5.0` ("Mundo e Legado") entra como rascunho (`draft`), com data de redação,
aviso de preparação e sem selo de publicação** até o autor revisar o texto e a data da release
([pendencias-v0.5.md](../../docs/pendencias-v0.5.md)). Sem confirmação da versão,
a página explica isso e mantém o histórico legível.

Testes: `src/news/*.test.ts`, `src/app/news.test.ts`, HTML em `src/tabs/news.test.tsx` e
`tests/e2e/15-novidades.spec.ts` (paleta, foco, Enter no menu, selo entre abas e ao recarregar,
contraste nos três temas e ausência de rolagem horizontal em 720 px).

## Ordens e "Tentar de novo"

Toda ordem nasce em `controller.prepare(tipo, payload)`, que fixa o `commandId`, e roda por `controller.attempt`, que mostra o que deu errado: a recusa do motor é um aviso com a frase do servidor; a falta de rede é um erro com **"Tentar de novo"**, que reenvia a mesma ordem, com o mesmo `commandId`. Três regras valem para toda ordem (obras, trabalhadores, cartas, Guilda, expedições), e estão provadas em `app/retry.test.ts`:

- **A ordem é do feudo em que foi dada.** `prepare` guarda a conta e a partida abertas (`session.targetKey`); se uma ou outra trocar antes do envio, o envio recusa com `StaleOrderError`, sem tocar a rede. E a troca de feudo ou de conta tira de cena todo aviso com "Tentar de novo" (`Toast.retry`).
- **Uma intenção, uma ordem viva.** `game/intent.ts` (`intentOf`) diz o que a ordem quis mexer, sem o valor escolhido: os trabalhadores de um edifício, a obra de um edifício (iniciar, cancelar, planejar, desplanejar e o início automático são uma intenção só), a resposta a uma carta, um candidato, um herói, o festival, o caminho de uma expedição (`expeditionId`), o envio a um destino (`modelId`) e o equipamento de um herói (equipar e desequipar são uma intenção só, `equipment:<herói>`). **Uma ordem pode disputar mais de uma coisa** (`intentsOf`): o envio de uma expedição disputa o destino **e cada herói da equipe** (`sendExpedition:hero:<id>`), porque um herói só parte em uma jornada; `[Rolf → Floresta]` aposenta o "Tentar de novo" de `[Rolf → Patrulha]`, e o envio de outra equipe a outro destino não mexe nele. Uma tentativa nova com alguma intenção em comum (o jogador refez o pedido pelo painel) aposenta a retentativa antiga: o aviso sai de cena e o botão dele, se ainda for acionado, não envia (`intentTurns`: a retentativa só envia enquanto for a tentativa mais nova de **todas** as intenções dela). Sem isso seriam duas ordens, com dois `commandId`, para um pedido só.
- **A retentativa respeita a trava.** As ordens que têm trava (`controller.answering`, `controller.guildOrders`) a passam a `attempt` em `busy`: com a ordem a caminho, nem um acionamento novo nem o "Tentar de novo" enviam outra.

## Dificuldade e ritmo (GDD §13.9)

- **As opções vêm do servidor.** `controller.loadCatalog()` lê `GET /v1/catalog` (sem sessão) e guarda `newGame` em `controller.catalog`: rótulos, frases, a marca de recomendado e `defaults`, que é o que vem marcado. O app não escreve rótulo, frase nem número de regra, e marca por `defaults`, não por `recommended` (o servidor de teste roda no ritmo Normal). A resposta é sempre conferida com `CatalogResponseSchema`, também em produção.
- **Só é lido quando a tela usa:** boas-vindas, Preferências e o comando "Nova partida". Quem tem feudo e não passa por aí nunca o pede.
- **Sem catálogo, nada quebra.** Sem ligação, ou com um servidor de uma versão anterior (404), as boas-vindas ficam como na v0.1, "Nova partida" não pergunta nada, e o corpo de `POST /games` vai sem `difficulty` nem `timeScale`: valem os padrões do servidor. Com catálogo, o corpo leva o que a tela mostrava marcado.
- **"Nova partida" espera o catálogo antes do primeiro diálogo, e roda um fluxo por vez.** Nessa espera não há diálogo na tela para barrar um segundo acionamento; o comando tem uma trava (`startingNewGame`, em `palette/commands.ts`) e relê a conta depois da espera. Sem a trava, dois fluxos se intercalavam na fila de diálogos e o segundo feudo fundado arquivava o primeiro.
- **"Começar" fica a um clique, à vista sem rolar** (1280 × 800 e 390 × 844, `01-entrada.spec.ts`). `Welcome.tsx` traz as opções já marcadas, resumidas em um `<details>`; o botão não espera o catálogo, e o lugar delas fica guardado enquanto ele não chega (`optionsPending`). Abertas, cada grupo é um `radiogroup` de botões de rádio nativos: uma parada do `Tab`, setas para trocar. O nome de cada opção é a linha curta; a frase é a descrição (`aria-describedby`). Quem chega por um link já as encontra abertas.
- **O que falta é dito ao lado do campo.** O botão não apaga por nome inválido: `nameProblem` explica, e o foco volta ao campo. A recusa do servidor volta por `actions.playNow` com o campo que `details.issues` aponta (`refusedField`); só falta de rede e versão velha continuam no aviso do canto.
- **O rosto** (`GateScene.tsx`, `welcome.css`): o panorama do Feudo com um porte fixo (`gateScene`), na luz da hora, também no alto da entrada com nome e senha. Segue a chave de movimento e `prefers-reduced-motion`; no modo discreto não há cena nem pergaminho, e nada é baixado.
- **"Nova partida"** pergunta os dois em listas de escolha com o padrão já marcado (`Enter`, `Enter`), antes da confirmação, que repete a escolha ao lado do aviso de que o feudo atual é arquivado.
- **Nas Preferências**, "Dificuldade: … · Ritmo: … (não mudam durante o ano)" vem de `settlement.difficultyLabel` e `settlement.paceLabel` do `ViewState`; a frase do que a dificuldade muda vem do catálogo, pelo `settlement.difficulty`. Nas partidas pessoais (`view.seed` presente), as Preferências também exibem a **semente** do feudo, o link `#/nova?seed=…` e o botão **"Nova partida com esta semente"** (`19-semente.spec.ts`); na criação (`Welcome.tsx` e `lords.newGame`), o jogador pode informar uma semente opcional e escolher o cenário de mapa de `catalog.newGame.scenarios` (`Terras do Feudo` ou `Serra do Ferro`, trancado com `lockedReason` enquanto `stats.me.legacy` não alcança o custo).

## Copiar o resultado do ano e o link da prova (V6A-T2)

- **O botão e o comando.** Na Crônica do Ano, "Copiar o resultado do ano" (também `lords.copyYearResult`, na paleta quando há ano encerrado) copia o texto do ano escolhido, ou do último. O texto é montado por `ui/shareResult.ts`: nome do feudo, ano, Renome, Cerco, Feitos que pontuaram, Votos, dificuldade, ritmo, cenário e o link, sem nome de conta nem identificador. Os nomes vêm da visão (`feats.catalog`, `settlement`, `map`), dos eventos `yearEnded`/`vowsTaken` e da Crônica do Ano (o resultado do Cerco é a primeira frase da seção do Cerco, até o travessão); o app não escreve nome de Feito, de Voto nem de resultado. A Queda tem texto próprio ("caiu no inverno e ainda está de pé"). A paleta e o botão não mexem na aba Hoje.
- **Presa à partida.** `copyYearResult` guarda a partida, a abertura do feudo (`gameOpening`) e a Temporada; depois das leituras (registros do ano, Crônica, `GET /games` para o ritmo exato, ranking da Temporada) confere de novo e, se o feudo mudou, não copia nada. Dados de dois feudos nunca se misturam. Um ano cujo evento não chegou à janela recente é lido de `GET /games/:id/chronicle?year=`.
- **O link.** `formatNewGameHash(seed, { pace, difficulty, scenario })` escreve `#/nova?seed=…&pace=3&difficulty=lord&scenario=standard`; o link só com a semente continua valendo. `parseHashTarget` valida cada parâmetro com os schemas do protocolo e devolve `warnings` para o inválido ou desconhecido (primeira ocorrência vale; valores sem controle e com até 24 caracteres). Quem abre sem feudo vê `Welcome.tsx` preenchido, com o aviso e as notas de `applyLink` (`game/newGame.ts`); quem já tem feudo recebe uma confirmação única (`startFromLink`, em `palette/commands.ts`) que diz primeiro que aceitar arquiva o atual e depois mostra a prova inteira. Serra do Ferro sem Legado suficiente explica o motivo e cai no cenário padrão.
- **Temporada (D-27).** A visão nunca traz a semente da Temporada. Antes do fecho o texto sai sem link e diz que a semente sai com o ranking; depois, a semente, o ritmo e a dificuldade vêm do `SeasonSummary` de `GET /leaderboard`. Com o ranking publicado, "Copiar o resultado do ano" no próprio ranking (`lords.copySeasonResult`) usa `me.yearResult` (privado, adição ao protocolo 4), que vale mesmo para quem saiu da lista ou já não tem o feudo arquivado à mão.
- **Área de transferência negada.** `CommandEnv.copy` rejeita (sem contexto seguro, permissão negada) e o app abre um diálogo com um campo de leitura selecionado e com o foco (`InfoOptions.selectableText`).
- **Testes.** `ui/shareResult.test.ts`, `palette/shareResult.test.ts`, `app/router.test.ts`, `game/newGame.test.ts`, e2e `24-resultado-do-ano.spec.ts` (o link copiado reproduz a prova, o aviso do arquivamento e a área de transferência negada) e `22-temporada.spec.ts` (antes e depois do fecho).

## Estações, lenha e frio (GDD §4.1)

Tudo vem pronto no `ViewState`; o app não escreve fator, taxa nem prazo.

- **O que a estação muda** fica à vista no cabeçalho (`calendar.seasonEffects`) e na explicação do item do feudo na árvore. O fator de cada taxa já vem dentro do `breakdown` ("× 1,3 (outono)", "× 0,8 (frio)", "−9/h (lenha de 18 habitantes)"), que a tabela de recursos, o painel de trabalhadores e a árvore mostram como sempre mostraram.
- **A conta da lenha** (`components/Banners.tsx`, `FirewoodNote`) aparece sem ninguém pedir: no outono é `calendar.nextSeason.firewood` (o inverno inteiro, visto de antes: quanto guardar); antes do outono, só quando o inverno chega em menos de um dia de relógio e a madeira não basta (`firewoodSeasonSoon`, sobre `calendar.nextFirewoodSeason`: no ritmo Rápido, o fim do verão); no inverno é `winter.firewood` (o que falta até a estação virar). Com `missing` maior que zero ganha o destaque de aviso. É `role="note"`, não região viva: os números mudam a cada leitura.
- **No inverno** o cabeçalho e a árvore ganham a linha da Lareira: `winter.firewoodPerHour` e, se a lenha não chega até a primavera, em quanto tempo a madeira acaba.
- **"Acaba em"** passa por `runsOutIn` (`ui/format.ts`). É o `depletesInSeconds` da visão, menos em um caso: a madeira do inverno com `winter.firewood.missing` igual a zero. Aquele prazo é o estoque pela taxa de agora e não olha o calendário; a lareira apaga na virada da estação, e anunciar "acaba em 4 dias" a um dia da primavera seria alarme falso. Se o motor passar a devolver `null` nesse caso, a função vira só um repasse. Na **comida**, a virada de estação muda o que a Fazenda rende: quando a linha não tem prazo, ou tem um prazo que cai depois da virada, vale a previsão do servidor para a estação que vem (`calendar.nextSeason.food.depletesInSeconds`, que já conta a partir de agora). A comida que cresce no outono e acaba no começo do inverno aparece então como "acaba em 8 h" na tabela, na árvore e em "Antes de partir", e `runsOutWhy` devolve a frase da previsão, que vira a explicação do prazo. O app não faz a conta: só escolhe qual dos dois prazos do servidor mostrar.
- **O frio** (`winter.cold`) tem ícone (`flame`) e texto próprios em todo lugar, para não se confundir com a fome: aviso no painel (`ColdBanner`, nas abas Feudo e Hoje), "· frio" e a Lareira na árvore, e a barra de status (`$(flame) Frio em …`; com fome ao mesmo tempo, `Fome e frio em …`, e a explicação traz os dois textos). O destaque de cor é o mesmo da fome; quem distingue é o ícone e o texto.
- **Avisos** (`notifications/policy.ts`): `coldStarted` e `famineStarted` são alarmes (tom de aviso, passam na frente); `coldEnded` e `famineEnded` são o alívio deles e chegam no mesmo nível "Essenciais", com tom de informação. Com pouco espaço: alarmes, alívios, o resto. O texto é a frase da Crônica que veio no evento.
- **Prazos da estação**: `durationNote` das obras aparece uma vez acima das listas "Melhorar" e "Construir", uma vez na lista da paleta e na explicação de cada obra na árvore; o do recrutamento, ao lado do prazo, no painel e na paleta.
- **A explicação de um número** (`.explained`) fica por cima dos avisos do canto. O aviso de frio ou de fome não some sozinho, e antes cobria a ponta da explicação em telas estreitas.
- Os prazos aproximados ("acaba em 14 h", "Inverno em 4 h", "frio há 50 min") não descem com o relógio local: o cabeçalho, a tabela e a árvore mostram o mesmo número, que muda a cada leitura do servidor.

## Armazenamento: limite, "cheio em" e desperdício (GDD §5.5)

O limite, a previsão, o que se perde e a frase do que fazer vêm prontos em `resources[]` do `ViewState`. O app não conhece capacidade, fator de dificuldade nem regra de corte.

- **Tabela de recursos** (`components/ResourcesTable.tsx`): as colunas Estoque e Cap do GDD §13.3; o limite é um número com explicação (`capExplanation`: "Despensa: 500 iniciais", "Celeiro Nv2: 1.500"). A tendência diz, nesta ordem: "acaba em", "cheio: a produção está se perdendo", "cheio", "cheio em 6 h", "crescendo", "caindo", "em falta", "estável". "Crescendo" sem previsão de encher e "cheio" acima do limite levam a frase do servidor como explicação (`fullNote`).
- **O destaque de "cheio em"** é ícone e texto, abaixo de 8 horas (`FULL_SOON_SECONDS`, em `ui/format.ts`). É escolha de apresentação, não regra: o tamanho de uma ausência comum (GDD §2.3). O prazo já vem em horas de relógio.
- **A saída ao lado** (`StorageNotes`, abaixo da tabela): cada depósito cheio, ou a menos de 8 h de encher, ganha um aviso com a frase, o custo, o prazo e o efeito da obra (`constructions.available[].effect`) e o botão "Construir Celeiro" ou "Ampliar Armazém", que chama `lords.build` com o `storageBuilding` do recurso. A madeira e a pedra dividem o Armazém: um aviso, um botão. Bloqueada, a obra deixa o botão desabilitado, com o motivo; com a obra do depósito em andamento, o botão some. Não é região viva nem `role="note"`.
- **Árvore** (`ui/treeModel.ts`): "655/1.000 (+55/h)" em cada recurso. Com o depósito cheio e perdendo, ou a menos de 8 h de encher, o alerta toma o lugar da taxa ("655/1.000 ⚠ cheio em 6 h", "1.000/1.000 ⚠ cheio, perde 55/h") e se repete na linha "Recursos". A previsão distante fica só na tabela: a barra lateral é estreita.
- **Construir e melhorar** (`ConstructionsPanel.tsx`): uma obra com `fromLevel` 0 é um edifício que ainda não existe. Ela fica na lista "Construir", o botão diz "Construir" e o nome nunca fala em "Nv0" (`upgradeName`: "Construir: Celeiro" na árvore, na paleta e nas planejadas). As outras ficam em "Melhorar". O que a obra muda aparece abaixo do custo.
- **Cancelar uma obra** diz o que volta e o que se perderia (`refundSentence`, com `refund[].amount` e `lost`), no painel, na árvore e na confirmação.
- **Relatório de Retorno** (`game/returnReport.ts`, `components/Today.tsx`): a tabela abre a conta de cada recurso, `antes + produção − gasto + recebido − perdido = agora`. Gasto, recebido e perdido são somas dos totais que os eventos trazem em `data` (`spent_*`, `gained_*`, `wasted_*`). O perdido soma os fechos diários (`storageWasted`) e a diferença do contador `wastedToday` entre a visão guardada e a de agora, e por isso aparece mesmo sem virada de dia na ausência. A coluna Produção mostra o que o feudo rendeu, descontado o consumo: `produced` (o que entrou no estoque, como o protocolo define) mais a produção que não coube, que é o perdido menos `cut`. `cut` é o que uma recompensa ou uma devolução perdeu no limite do depósito (`lost_*`, no evento do próprio ganho): nunca foi produção. A coluna Recebido mostra o ganho inteiro (`received + cut`), e o corte fica no Perdido, que nunca é menor que ele. Onde a perda aconteceu e o que fazer estão no bloco "O que exigiu um preço", montado dos mesmos números (ver "Relatório de Retorno em três blocos"). Os fechos diários não viram linha em lugar nenhum.
- **Crônica recente**: `isChronicleEvent` usa `CHRONICLE_HIDDEN_EVENT_TYPES` do protocolo (viradas de dia e fechos do desperdício ficam fora).
- **Avisos**: `storageFilled` e `buildingFounded` avisam no nível "Todas"; nenhum dos dois é alarme.
- **Sem a visão guardada** (cache de outra versão do app), o relatório não tem linhas de estoque e, por isso, não tem a linha de desperdício daquela ausência.

## Filas de obras e planejadas automáticas (GDD §6.3)

As filas, a marca de cada planejada, o que ela espera e o prazo vêm prontos em `constructions` do `ViewState`. O app não conhece o nível que abre a segunda fila, a ordem em que o motor tenta as planejadas nem a conta do prazo.

- **Uma linha por fila aberta** (`components/ConstructionsPanel.tsx`, `QueueRow`), a partir de `constructions.queues`: a obra em curso, com contagem regressiva, progresso, "Cancelar" e o que o cancelamento devolve, ou "Os pedreiros estão livres.". Com duas filas abertas cada linha leva o número da sua ("Fila 1", "Fila 2"), e cada "Cancelar" tem o nome da obra (`aria-label`). `constructions.active` continua na visão, mas nada no app depende dele: quem quer "a obra" usa `busyQueues` ou `soonestConstruction` (`ui/format.ts`).
- **A fila que ainda não abriu** aparece com o motivo, que é `constructions.queuesNote`, e um cadeado ao lado do texto; nunca como botão desabilitado. A mesma frase é a explicação da linha "Construções" na árvore. Com as filas ocupadas (`QUEUE_LOCKED`, `QUEUE_BUSY`), a recusa do servidor, que também diz o que abre a segunda, toma o lugar dessa linha e sai **uma vez**, e não em cada edifício; o botão parado a guarda na dica.
- **Planejadas**, em uma lista ordenada (a ordem é a em que as automáticas são tentadas), com uma frase que diz isso. Cada uma tem o orçamento, o prazo da obra, a marca **"Iniciar quando houver recursos"**, a linha de espera e "Tirar da lista". A manual que já pode começar (`waiting` nula) diz "Pode começar agora." e ganha o botão "Iniciar agora".
- **A marca é uma caixa de seleção que só muda quando o servidor confirma.** O clique manda `setAutoStart` e cancela a troca local (`preventDefault`): a caixa mostra `planned[].autoStart`, nunca um palpite. Uma recusa (`NOT_PLANNED`, a obra começou nesse meio) deixa a caixa como estava e vira aviso.
- **Planejar e marcar dizem o nível que a tela mostra.** `planConstruction` e `setAutoStart` levam `targetLevel` (o de `available[]` ou de `planned[]`), no painel e na paleta. Com a tela atrasada (outra aba já planejou ou iniciou a obra), o servidor recusa com a frase pronta (`ALREADY_UPGRADING`, `MAX_LEVEL` ou `STALE_LEVEL`) em vez de planejar, e pagar, o nível seguinte; a recusa traz a visão nova, e a lista se corrige sozinha.
- **A linha de espera** é `planWaiting` (`ui/format.ts`): `waiting.text` e, quando `etaSeconds` não é nulo, ": em " mais a duração. O prazo desce com o relógio da página, como a contagem das filas; o painel põe maiúscula e ponto, a árvore usa a frase como veio.
- **A leitura seguinte acontece quando a espera acaba.** `nextPollMs` (`game/gameSession.ts`) olha o prazo de cada fila e o `etaSeconds` de cada planejada: a obra que começa sozinha aparece na hora, sem esperar os 30 s do ciclo.
- **Árvore** (`ui/treeModel.ts`): uma linha por obra em curso (`active:<edifício>`), o grupo "Planejadas" ("2 automáticas, 1 manual") com uma linha por planejada ("Serraria → Nv3", "automática · espera 30 de madeira: em 1 h 15 min"), e as obras disponíveis. A linha "Construções" resume: as obras em curso, a fila que sobra e quantas planejadas há. O botão da linha da planejada troca a marca ("Iniciar sozinha" ou "Esperar ordem"); o da obra em curso cancela aquela obra.
- **Barra de status**: a obra que termina primeiro, esteja em que fila estiver, e "+1 obra" quando há outra.
- **Paleta** (`palette/commands.ts`): "Planejar obras" pergunta, depois da obra, se ela começa sozinha. Para a obra que ainda não pode começar, "Iniciar quando houver recursos" já vem marcada (`Enter`, `Enter`). Se a obra já pode começar, a opção avisa que ela começa agora mesmo, e o que vem marcado é "Só deixar na lista": o padrão nunca gasta. "Planejadas: ligar ou desligar o início automático" lista as planejadas com o que o clique faz e o que cada uma espera. "Cancelar a obra em andamento", com duas em curso, pergunta qual.
- **Crônica, avisos e relatório**: `constructionAutoStarted` é linha da Crônica; avisa no nível "Todas", como o fim de uma obra (a obra que o próprio jogador ordena não avisa); e no Relatório de Retorno entra na lista do que ler, com o custo somado ao gasto de cada recurso pelos `spent_*` do evento.

## Troca de ofício e experiência (GDD §5.3 e §5.4)

As regras em frase, o prazo da adaptação, o que rende um trabalhador adaptado e um recém-chegado, as levas em adaptação, a experiência de cada ofício e o porquê da tendência vêm prontos em `workersRules` e `workers[]` do `ViewState`. O app não conhece a fração da adaptação, o ganho diário de experiência nem o bônus da mestria. As frases e as contas de apresentação ficam em `ui/workers.ts`.

- **O custo da troca fica à vista antes de qualquer clique**, sem diálogo no "+" e no "−". No painel (`components/WorkersPanel.tsx`): as duas frases do servidor (`adaptationText` e `removalText`) abaixo do título, e em cada edifício "+1 aqui: +4/h agora, +8/h depois de 2 h" (`nextWorkerGain`: `perNewWorkerPerHour`, `perWorkerPerHour` e `workersRules.adaptationSeconds`). O botão "+" aponta para essa frase (`aria-describedby`). Na árvore, a mesma frase vai na dica do "+" (`TreeNode.actionHints`, `actionTitle` em `workbench/Tree.tsx`) e na explicação da linha.
- **Quem se adapta**: "2 em adaptação por mais 38:00, rendendo 10,2/h cada", uma parte por leva quando há mais de uma (`adaptationLine`, a partir de `adaptingCohorts`). A contagem desce com o relógio da página. A árvore e a lista da paleta dizem só "2 em adaptação". A conta da taxa (`breakdown`) já traz a adaptação e a mestria, e é mostrada como sempre foi.
- **A leitura seguinte acontece quando a primeira leva termina** (`nextPollMs`, em `game/gameSession.ts`): o fim da adaptação não gera evento, e sem isso a taxa só subiria na tela no ciclo seguinte.
- **Experiência**: "Experiência 40/100, subindo · +12% de produção" e uma barra (`<progress>`, com rótulo), ou "Ofício dominado · +30% de produção" no fim da barra (`workersRules.experienceMax`). A tendência é dita por palavra; a seta só acompanha. A explicação do número é `experienceNote` (o porquê deste edifício) seguida de `workersRules.experienceText` (a regra).
- **Quando a experiência pede uma ação** (`experienceNeedsAttention`: está caindo, ou parou com gente trabalhando e a barra por encher), a frase do servidor sai da explicação e fica à vista na linha, com ícone de aviso. O edifício vazio que nunca teve ofício não tem o que perder e não ganha aviso. Na árvore, o edifício que perde o ofício diz "⚠ o ofício se perde".
- **Lista "Alocar trabalhadores"** (`palette/commands.ts`): o campo de busca mostra os livres e `adaptationText`; cada edifício, quantos trabalham, quanto rendem, quem se adapta e o "+1". No campo do número, a frase muda a cada tecla (`allocationMessage`): "+2: 81,5/h agora, 122,3/h depois da adaptação (2 h)", seguida da regra da chegada ou, ao tirar de onde há gente em adaptação, da regra da saída.
- **A prévia é do app** (`previewAllocation`): soma as duas taxas da visão e, ao tirar, desconta primeiro das levas mais novas, como `removalText` diz. Quem decide é o servidor; se a ordem de saída mudar no motor, a prévia precisa mudar junto (o teste em navegador da troca de ofício tira um trabalhador de um edifício com gente adaptada e em adaptação e confere a prévia com a taxa que o servidor devolve).
- **Avisos e Crônica**: `craftMastered` é linha da Crônica e avisa no nível "Todas", com uma estrela (`star-full`). O fim da adaptação não avisa.
- **Cache**: `workersRules` e os campos novos de `workers[]` são obrigatórios no schema; a visão guardada pela versão anterior é descartada sem mexer em `VIEW_FORMAT`.

## Moral (GDD §5.6 e §5.7)

O número, a faixa, o fator na produção, a conta termo a termo, o que a próxima virada do dia vai fazer, o conselho e o que as viradas fazem com o povo vêm prontos em `morale` do `ViewState`. O app não conhece os limites das faixas, o peso de termo nenhum, as chances de alguém chegar ou partir nem o piso de população. As frases de ligação e as escolhas de apresentação ficam em `ui/morale.ts`.

- **A moral só muda na virada do dia, e a tela separa as duas coisas.** `value`, `bandLabel` e `text` dizem o que ela vale e faz agora; `terms` e `breakdown` são a conta que a **próxima** virada vai fazer e somam `next.value`. Por isso a lista de termos tem o total com a faixa de `next` ("= 40 Inquieto, na próxima virada do dia"), e nunca é apresentada como a explicação do número de agora.
- **Cabeçalho** (`components/Header.tsx`, nas abas Feudo e Hoje): "Moral 60 (Contente): produção × 1,05", com o ícone da faixa e, quando a virada vai mudá-la, "· na virada do dia, cai para 40 (Inquieto)". A queda leva seta para baixo, verbo e o tom de aviso; a subida, seta para cima, sem alarme. O que a moral faz com a produção é o resto da frase `text` (`moraleEffect`); se a frase mudar de forma, o cabeçalho fica só com o número e a faixa. A explicação do número (`moraleExplanation`) junta `text`, `nextText`, a conta com o prazo ("daqui a 30 min") e `advice`.
- **Um ícone por faixa** (`moraleIcon`): `thumbsdown`, `comment-discussion`, `smiley` e `star-full`, do pior para o melhor. O nome da faixa está sempre ao lado: nada é dito só pelo ícone nem só pela cor. Nenhum deles é o da fome nem o do frio. O ícone ganha o tom de aviso quando a moral está tirando produção (`multiplierPercent` menor que 100).
- **Painel "Moral"** (`components/Panels.tsx`, entre Trabalhadores e Recrutar): a frase de agora; `nextText` com a contagem regressiva de `nextUpdateInSeconds`; a lista de termos (o primeiro, a base, sem sinal; os outros com "+" ou "−" no texto) e o total, que se explica pelo `breakdown` (é onde aparece "a moral não desce de 0"); os efeitos passageiros com o que falta para acabarem; o conselho; a frase da comida guardada (`foodReserve.text`, omitida quando o conselho já é ela); e `notes`.
- **O conselho** (`advice`) leva o sinal de aviso quando algo pesa na conta (há termo negativo) e a lâmpada quando é só o caminho para um bônus. É decisão de apresentação: o texto é sempre o do servidor.
- **Na fome, um segundo aviso** logo abaixo do de fome (`FamineBanner`, em `components/Banners.tsx`) traz `morale.notes`: em quanto tempo alguém deserta, a chance de alguém partir, o piso que segura os últimos. A perda é anunciada antes de acontecer. É `role="note"`, não região viva: o prazo muda a cada leitura.
- **Recrutar** mostra `recruitment.moraleNote` abaixo do custo e antes dos botões, e a lista da paleta o repete no texto do campo.
- **Árvore** (`ui/treeModel.ts`): a linha "Moral", a última do feudo antes da Lareira, com "60 (Contente) · ⚠ cai para 40 (Inquieto)". A explicação é a do cabeçalho, uma frase por linha, mais as `notes`. O clique só navega.
- **Avisos** (`notifications/policy.ts`): `villagerLeft`, `villagerDeserted` e a mudança de faixa **para pior** são alarmes (nível "Essenciais", tom de aviso); a mudança para melhor é o alívio deles (mesmo nível, tom de informação); `villagerArrived` é boa notícia e avisa em "Todos", como a chegada de um recrutado. O sentido da mudança sai de `data.morale` e `data.previousMorale` do evento (`moraleBandDirection`): o app não compara faixas. O ícone da mudança de faixa é o da faixa nova; quem parte ou deserta sai com `sign-out`, e o colono, com `person-add`.
- **Relatório de Retorno** (`game/returnReport.ts`, `components/Today.tsx`): `counts.settlersArrived`, `villagersLeft` e `villagersDeserted` contam os eventos da ausência, e `morale` guarda a de agora e a da visão guardada. A tela diz "Moral 16 (Desesperado): caiu de 28 (Inquieto)." e, quando houve perda, a moral caiu ou algo ainda pesa nela, o conselho da visão de agora com o botão "Ver a moral". Quem chegou e quem se foi está nos blocos, somado, cada frase com o porquê (`peopleMoved`): os colonos e os recrutas em "O feudo prosperou", quem partiu e quem desertou em "O que exigiu um preço".
- **A explicação de um número do cabeçalho passa por cima dos avisos do canto.** O cabeçalho é fixo e tem a própria pilha; enquanto uma explicação dele está à vista (`:has(.explained:hover)` ou `:focus`), ele sobe acima dos avisos e continua abaixo dos diálogos.
- **Cache**: `morale` e `recruitment.moraleNote` são obrigatórios no schema; a visão guardada pela versão anterior é descartada sem mexer em `VIEW_FORMAT`, e o relatório dessa primeira volta sai sem a moral de antes.

## "Antes de partir", o aviso de estação e a prioridade da barra (GDD §2.3 e §13.5)

Nenhuma regra nova: tudo sai de prazos, taxas e estoques que o `ViewState` já traz. Os limiares abaixo (um dia, oito horas, uma hora) são escolhas de apresentação, em horas de relógio, como o destaque de "cheio em"; o app não converte tempo de jogo.

- **`beforeLeaving(view, skip, elapsedSeconds)`** (`game/beforeLeaving.ts`) devolve até cinco itens `{ id, severity, text, command }`. A ordem escrita e testada da V4H-T4/F-6 é: decisão entre ondas → incursão → Plano ainda padrão → muralha danificada → Ameaça → comida → lenha → soldo → Defesa ativa → campanha → encruzilhadas → depósitos → obras → aldeões livres → ferro excedente → forja → equipamento gasto → Mestres livres → Mestres à porta → caravanas → heróis sem jornada → Taverna. A incursão absorve a falta de Defesa ativa. O corte escolhe os cinco mais graves, desempata pela posição e conserva a ordem de apresentação; um alerta não cede lugar a uma informação. Os prazos e os motivos vêm da visão. `skip` retira os assuntos já mostrados no bloco de decisões do Retorno antes de fazer o corte.
- **Todo item tem um comando**, com o rótulo do botão: `lords.allocateWorkers` com o edifício que produz o recurso ("Alocar na Fazenda", "Alocar na Serraria"), `lords.build` com o depósito ("Construir Celeiro", "Ampliar Armazém"), `lords.planConstruction`, `lords.toggleAutoStart`. Quando a obra do depósito está travada ou já em curso, o botão é "Ver os depósitos" e leva ao feudo, onde o aviso do depósito tem o custo e o motivo.
- **A fome e o frio que acabam sozinhos.** Quando a visão traz `famine.endsInSeconds` ou `winter.cold.endsInSeconds` (quem chegou ao ofício ainda se adapta), o item deixa de ser urgente e de oferecer "Alocar na Fazenda": diz o prazo ("A fome já dura 40 h, mas acaba sozinha em 2 h. Não é preciso mexer na Fazenda.") e o botão leva ao feudo. Os avisos de fome e de frio (`components/Banners.tsx`) também deixam de acrescentar "Ponha aldeões na Fazenda": a frase do servidor já diz o porquê e o prazo.
- **Quanto falta de lenha é a conta do servidor** (`firewood.missing`), que já desconta o que a Serraria repõe e o que as obras planejadas automáticas vão levar do estoque (`firewood.reserved`). Quando há obra levando madeira, o item diz quanto ("As obras que começam sozinhas levam 80 do estoque."). O app não divide o estoque pela taxa.
- **A lista é honesta nos dois sentidos.** Com a obra do depósito em curso e pronta antes de ele encher, o item some: não há mais o que fazer. Uma planejada automática que espera algo que chega (recurso, fila, outra obra) é o feudo preparado; uma que espera o que esperar não resolve (`waiting.etaSeconds` nulo: não cabe no depósito, falta o Salão) vira item, com a frase do servidor. Com as filas ocupadas, a obra que termina em menos de 8 h sem nada depois também é dita.
- **Na aba Hoje** (`components/Today.tsx`, `BeforeLeaving`): abaixo do Relatório de Retorno, ou no topo quando não há relatório. Com o relatório à vista, não repete o que o bloco "Você ainda pode decidir" já traz com a mesma frase e o mesmo botão (`beforeLeaving(view, skip)`, com `coveredTopics`); se tudo já está lá, diz isso em vez de "preparado". O que custou não tira nada daqui: o relatório conta a perda da ausência, e esta seção, o que está acontecendo agora. Uma linha por item, com o botão ao lado (abaixo, em tela estreita). A urgência tem ícone e uma palavra para leitores de tela ("Urgente", "Atenção", "Sugestão"); a cor só reforça. Sem itens: "O feudo está preparado para a sua ausência." Sem ligação, os botões que dão ordens ficam desabilitados; o que só navega continua. **Sem ligação a seção não garante nada**: a visão é a guardada, que pode ter horas. A lista vazia diz "Sem ligação com o reino: este é o último estado conhecido do feudo. Nele não havia nada a preparar; confira de novo quando a ligação voltar.", com o ícone de alerta no lugar do visto, e a lista com itens avisa que eles e os prazos são os do último estado conhecido. Vazio e sem ligação são estados diferentes, com frases diferentes.
- **Na árvore**, a linha "Hoje em …" diz quantos itens esperam ("2 a preparar"; "⚠ 3 a preparar" quando algum é mais que sugestão; "pronto para a ausência" sem nenhum), e a explicação os lista: quem está no feudo sabe que há o que ver na aba Hoje. As novidades e a falta de ligação passam na frente; sem ligação, a explicação também diz que fala do último estado conhecido, e não que o feudo está preparado.
- **Aviso de estação, uma hora antes** (`seasonAhead`, em `notifications/policy.ts`): quando `calendar.nextSeason.secondsUntil` chega a uma hora, "Inverno à vista: chega em 59 min, às 21:40." e, em lista, as frases de `nextSeason.changes`. Se a estação que vem queima lenha e a conta não fecha, entra a frase da conta (`firewood.text`) e o aviso ganha o tom de alerta; o mesmo quando a comida acaba na estação que vem (`food.depletesInSeconds` com prazo): entra `food.text`. Não prevê sorteio nem promete nada: só repete a visão. "Ver" leva à aba Hoje, onde "Antes de partir" diz o que preparar.
- **A hora do relógio** é o prazo somado ao relógio do navegador, no fuso dele: o aviso fica na tela até ser dispensado, e "em 59 min" envelhece; a hora, não.
- **É um aviso por virada.** A marca (`"1:winter"`) fica em `seasonWarned`, junto do cache da partida (`GameSession.markSeasonWarned`): recarregar a página não o repete, e sair da conta a apaga com o resto. Só uma visão lida do servidor nesta abertura conta (`GameSession.live`): a guardada pode ter horas. Segue a política dos outros avisos (`decideNotice`): nada no nível silencioso e no modo discreto, contador durante o "Silenciar 2h" e quando as três da hora já saíram.
- **Na virada**, o evento `seasonChanged` avisa no nível "Essenciais", sem tom de alarme, com o ícone do calendário e as mesmas frases. Depois da virada a visão já fala da estação seguinte; por isso o controlador guarda as frases de cada estação enquanto ela é a próxima (`seasonChanges`). Sem elas (página aberta depois da virada), o aviso diz `calendar.seasonEffects`. A virada para uma estação que já passou (um salto longo com a aba ao fundo traz duas) não vira aviso. O aviso de uma hora antes, se ainda estiver à vista, sai de cena.
- **As frases que detalham um aviso** são `Toast.details`, desenhadas como lista abaixo do texto; a notificação do navegador as leva na mesma linha.
- **Barra de status** (`statusBar`, em `ui/format.ts`): sem ligação > incursão que os vigias avistaram (`$(megaphone) Lobos em 16 min`; ver "Incursões, Paliçada e feridos") > fome e frio > soldo em atraso (`$(warning) Soldo em atraso · um herói parte em 7 h`, com o destaque de aviso; o clique leva à aba Guilda; ver "A Guilda e a Taverna") > decisões pendentes (as cartas do Conselho, com o prazo da que vence primeiro; o clique leva à aba do Conselho) > soldados sem Defesa ativa (aviso sem prazo, com acesso à aba Exército) > depósito cheio e perdendo, ou a menos de 8 h de encher (`$(archive) Madeira: cheio em 3 h`; o clique leva ao feudo) > obra > comida por hora. Só a fome e o frio têm o destaque de aviso, e passam na frente das cartas (ADR 0016, item 8): quem não responde na hora tem quase sempre uma carta à espera, e o alarme da fome sumiria atrás dela. Com mais de um depósito em alerta, a linha fala do que mais perde (ou do que enche primeiro) e a explicação, de todos.
- **Título da aba do navegador** (`documentTitle`): o contador (novidades e decisões pendentes, somadas), o mesmo assunto da barra e o nome do feudo ("(1) Habitações Nv2 · 00:04 · Pedra Alta · Lords of the Guild"). Com carta do Conselho à espera, o assunto é o próprio contador ("(1) Pedra Alta · Lords of the Guild"), a menos que haja incursão à vista, fome ou frio, que continuam no título: "(1) Fome em Pedra Alta · Lords of the Guild". Sem ligação fica só o nome: o estado guardado pode estar velho. Com a aba ao fundo o relógio da página não anda, e o prazo do título é o da última leitura (a cada 2 min).
- **O modo discreto** continua só com o contador, na barra e no título.

## O Conselho do Feudo (GDD §7 e §13.2 a §13.6)

As cartas, o custo e a consequência conhecida de cada opção, a pista, o que a tranca, o prazo em tempo real, o que o conselho faz sozinho, quando vem a próxima audiência e a regra em uma frase vêm prontos em `council` e `pendingDecisions` do `ViewState`. O app não conhece a cadência das audiências, o limite de cartas à espera nem o prazo de resposta, e nunca vê o efeito escondido de uma opção. As frases de ligação e as escolhas de apresentação ficam em `ui/council.ts`.

- **A aba Conselho** (`tabs/Council.tsx`, `#/conselho`) é fixa, como a do Feudo, e leva o número de cartas à espera, com rótulo por extenso. Mostra o cabeçalho do feudo (a moral é o que as cartas mexem), o estoque em uma linha ao lado dos custos, uma folha por carta, a próxima audiência e a regra (`rulesText`), e "O que o conselho registrou": as linhas da Crônica que falam das cartas (`councilRecord`), da mais nova para a mais antiga, onde a resposta dada há um instante aparece contada.
- **O registro tem a sua própria conta** (`controller.councilLog`, `CouncilLog` em `ui/council.ts`). Não sai das 20 linhas da Crônica recente: uma carta espera 24 h na mesa, e nesse tempo a Crônica escreve bem mais que 20 linhas (obras, recrutas, feridos, marcas da Ameaça). A abertura lê as últimas 200 linhas da Crônica (`CHRONICLE_LOOKBACK`), tira delas a Crônica recente e as linhas do conselho, e os eventos que chegam depois entram nas duas listas. Sem linha a mostrar, a seção diz por quê (`councilRecordEmpty`): "Nada ainda" só quando a leitura chegou ao começo da Crônica; com as linhas do conselho antes do trecho lido, ou com a leitura falhando, ela aponta a Crônica inteira; sem ligação na abertura, diz que o registro vem da Crônica. A leitura se repete quando a ligação volta e quando a aba do Conselho é aberta.
- **A carta** (`components/CouncilCard.tsx`) é para ler antes de decidir: título e texto em letra de leitura, com serifa e linhas curtas; de onde a história vem, quando é continuação (`followsFrom.text`); as opções lado a lado (uma embaixo da outra em tela estreita). Cada opção é o botão com o verbo e, logo abaixo, `effectsText` (o custo e a consequência conhecida, na frase do servidor), a pista em itálico e, se houver, o que a impede: o requisito (`lockedReason`, com cadeado) ou o que falta para pagar (`optionMissing`, com os `missing` do custo). O botão aponta para tudo isso (`aria-describedby`). A opção que o conselho aplica sozinho é dita por extenso ("Sem resposta, é isto que o conselho faz."), e o pé da carta traz `expiryNote`.
- **Um caminho só de comando.** O painel, a árvore e a paleta chamam `controller.runCommand('lords.answerCard', …)`: o painel manda `{ instanceId, optionId }` do botão clicado; a árvore, a linha da carta (`card:<instanceId>`), e a lista pergunta a opção; a paleta ("Lords: Decidir carta do Conselho") pergunta a carta, quando há mais de uma, e depois a opção. Todos terminam em `controller.answerCard`, que fixa o `commandId` com `prepare`: "Tentar de novo", depois de uma falha de rede, reenvia a mesma ordem. Enquanto a resposta não volta, a carta fica em `controller.answering`, os botões dela ficam desabilitados e um segundo clique não vira ordem.
- **A lista das opções** (paleta e árvore) traz o texto da carta no alto (`PickOptions.detail`, que também descreve o diálogo), com o prazo e `expiryNote`. O que já vem marcado é a opção que o conselho aplicaria sem resposta, que nunca custa nada: `Enter` sem ler não gasta. Uma opção trancada ou sem recursos aparece com o ícone e o motivo; se for escolhida, a ordem segue, e quem recusa é o servidor, com o motivo de agora.
- **Recusas.** `CARD_NOT_PENDING`, `CARD_EXPIRED`, `INVALID_OPTION`, `OPTION_LOCKED` e `INSUFFICIENT_RESOURCES` chegam como qualquer recusa do motor: aviso com a frase do servidor, e a visão que veio na recusa toma a tela. A carta respondida em outra aba ou já expirada some.
- **Estados, cada um com a sua frase:** sem cartas ("O conselho não tem nada a tratar agora." e a próxima audiência); sem assunto para o feudo como ele está e mesa cheia (as frases são `council.note`, do servidor: com duas cartas, o conselho espera uma resposta antes de trazer outra); sem ligação (modo leitura, pelo último estado conhecido, com os botões desabilitados); resposta a caminho ("Levando a sua decisão ao conselho…"); prazo vencido no relógio da página antes de o servidor contar o que foi feito (botões desabilitados, "O prazo acabou: o conselho está decidindo sozinho"); sessão encerrada com a resposta a caminho ("A sessão terminou antes de a resposta chegar ao conselho. A carta continua à espera").
- **A carta sai da mesa com a lista aberta.** A lista fecha sozinha (`PickOptions.signal`), nada é enviado e um aviso diz por quê: o prazo acabou, outra aba respondeu, ou a sessão terminou. Quem distingue o prazo da outra aba é o relógio da página: o instante em que o prazo da carta vencia, com uma folga de dez segundos.
- **O prazo** é sempre de relógio e vem em `expiresInSeconds`. `expiresIn` (`ui/format.ts`) é o mesmo texto em todo lugar, "expira em 14 h", arredondado para baixo e descontado o tempo desde a leitura. A menos de 8 horas (o limiar de "cheio em": uma ausência comum) ganha o sinal de aviso, com ícone e texto: na carta, na aba Hoje ("Atenção:") e na árvore ("⚠ expira em 3 h"). A leitura seguinte do servidor acontece quando o prazo de uma carta vence e quando chega a próxima audiência (`nextPollMs`).
- **Árvore** (`ui/treeModel.ts`): "Conselho · 1 carta pendente (expira em 14 h)", com uma linha por carta; a explicação da linha é a regra e a próxima audiência. O clique leva à aba do Conselho; o botão "Decidir" da linha abre a lista das opções. A linha "Hoje em …" diz "● 1 decisão pendente", na frente das novidades. **Nada da árvore é cortado** (`.tree-text`, em `workbench/workbench.css`): a barra lateral tem largura fixa, e a descrição que não cabe ao lado do nome desce para a linha de baixo, em vez de sumir nas reticências; o texto longo quebra. O prazo de uma carta, "⚠ expira em 2 h" e "incursão a caminho" se leem sem passar o mouse. O teste em navegador confere que nenhum nome nem descrição da árvore passa da caixa (`cutTreeRows`, em `tests/e2e/helpers.ts`).
- **Aba Hoje** (`components/Today.tsx`, `PendingDecisions`): uma linha por carta, da que vence primeiro à última, com o prazo e o botão "Decidir", que leva à aba do Conselho. Depois de uma ausência a ordem é a do GDD §2.3: o Relatório de Retorno, com as cartas à espera no terceiro bloco dele ("Você ainda pode decidir"), e "Antes de partir". Sem relatório, as decisões abrem a aba quando há alguma, e fecham quando não há.
- **Barra de status**: `$(law) 1 decisão pendente · expira em 14 h`, com o prazo da carta que vence primeiro; a explicação diz o título e o prazo de cada uma; o clique leva à aba do Conselho. Não tem o destaque de alarme.
- **Título da aba do navegador e ícone do Feudo**: as decisões pendentes entram no contador, somadas às novidades: "(1) Pedra Alta · Lords of the Guild" e "Feudo: 1 decisão pendente". Com carta à espera o título fica com o contador e o nome, sem a obra nem o depósito; a incursão à vista, a fome e o frio continuam nele ("(1) Fome em Pedra Alta"), como continuam na barra de status. Sem ligação a carta é a do estado guardado, que pode já ter saído da mesa: não entra no contador, no badge nem na linha "Hoje" da árvore.
- **Aviso de carta nova** (`notifications/policy.ts`, `controller.notifyCard`): `cardDrawn` avisa no nível "Essenciais", sem tom de alarme, com o texto "Nova carta do Conselho: <título>", o prazo com a hora do relógio em que ele acaba ("por 23 h, até amanhã às 08:20": o aviso fica na tela, e "por 23 h" envelhece; `clockDeadline`, em `ui/format.ts`), `expiryNote` e os botões "Decidir" (leva à aba do Conselho) e "Silenciar 2h". A carta é a da visão, pelo `instanceId` do evento: se ela já saiu da mesa, o aviso não sai. O aviso some quando a carta é respondida ou expira, e quando o jogador chega à aba do Conselho; com essa aba à vista, a carta nova nem ganha aviso. Não entra no contador de novidades (nem durante o silêncio de 2 horas, nem com as três da hora já exibidas): quem a conta é o contador de decisões.
- **Os outros acontecimentos do Conselho**: `cardExpired` (o conselho decidiu sozinho) e `cardEffectApplied` (o que a opção escondia aconteceu) avisam no nível "Todas", com a frase da Crônica. `cardAnswered` não é notificação; a resposta dada **nesta aba** mostra, por alguns segundos, a frase que a escolha escreveu na Crônica (`tellOwnAnswers`): é o desfecho da carta.
- **Modo discreto**: nenhum aviso, a barra e o título só com o contador de tempo, e o ícone do Feudo sem badge. Dentro da bancada (árvore, aba, aba Hoje) a carta continua lá.
- **Versão nova no servidor**: `426 UPGRADE_REQUIRED` vira o aviso "Há uma versão nova do jogo. Recarregue a página.", com o botão "Recarregar", uma vez só. O cache gravado por outro protocolo é descartado pela marca de versão (ver abaixo).


## A Guilda e a Taverna (GDD §9.1 e §13.1 a §13.6; roadmap da v0.3, V3C-T4)

Os heróis, o poder de cada um com a conta, o soldo em ouro por hora real, por quanto tempo o ouro ainda paga a equipe, o atraso com os prazos das consequências, os heróis prometidos por carta, os candidatos da Taverna com o preço de agora, quando a lista troca e o festival vêm prontos em `guild` e `tavern` do `ViewState`. O app não conhece o soldo, os prazos do atraso, o limite de contratação, o desconto do Carismático, a rotação nem o custo do festival. As frases de ligação e as escolhas de apresentação ficam em `ui/guild.ts`.

- **A aba Guilda** (`tabs/Guild.tsx`, `#/guilda`) é fixa, depois do Conselho. Duas colunas, que em tela estreita ficam uma embaixo da outra: a das expedições ("Expedições" e "Relatórios") e a da equipe ("Heróis", "Arsenal" e "Taverna"). Com a Guilda dos Aventureiros de pé as expedições vêm primeiro; antes dela, a equipe. Ver "As expedições", abaixo.
- **A frase do alto** é `guild.text`, do servidor: sem herói, como o primeiro chega (sem data); com um prometido, que há quem esteja a caminho; com equipe, que ela ainda não tem para onde ir (as expedições são da Fase D). As três frases estão em `guildTexts`, no conteúdo, e o motor só escolhe uma. Foi o que faltava na visão para os estados da V3C-T4.5; `guild.dismissText` (dispensar não devolve nada) entrou junto, para a confirmação.
- **A ficha de um herói:** nome, classe, nível e traços em uma linha (cada traço com a frase do servidor, por `Explained`); embaixo, "Poder 42" com `powerBreakdown`, `XP 0/100` (`xpToNext`; no nível máximo, só o que foi juntado), o soldo, `statusText` e, quando vale, "Descontente", com ícone e palavra. O botão "Dispensar" aparece em quem a visão diz que pode ser dispensado (`hero.canDismiss`: também quem está em cativeiro, de quem se desiste; quem viaja, não) e manda `lords.dismissHero` com `{ heroId }`.
- **O soldo em horas** (IDEIA-10): "Soldo da equipe: 18/h de ouro. O ouro paga a equipe por mais 23 h." vem de `wage.perHour` e `wage.coveredForSeconds` (`wageCoverage`); sem prazo na visão, "sem prazo: no passo de agora, ele não acaba". A linha do ouro da tabela de recursos já explica o saldo com o soldo ("−6/h (soldo de 1 herói)"): é o `breakdown` do servidor.
- **O soldo de quem está a caminho** (`wage.afterArrivals`; revisão da Fase C): "Com quem está a caminho, o soldo passa a 2/h de ouro: o ouro paga a equipe por mais 6 dias." (`arrivalsCoverage`), mesmo sem herói no feudo. Quando esse prazo cai dentro do horizonte de "Antes de partir" (`wageRisk` com `LEAVING_HORIZON_SECONDS`), a frase vira um aviso com o botão "Alocar na Mina de Ouro". **E a partida que o atraso fechado ainda cobra** (`wage.lingering`): um aviso com a frase do servidor e "A virada vem em 40 min." (`lingeringLine`).
- **O soldo em atraso:** um aviso no painel com "Soldo em atraso há 26 h.", os prazos que a visão trouxer ("Descontentes em 3 h · Um herói parte em 7 h."; o que vem `null` não ganha frase), `arrears.text` inteiro e o botão "Alocar na Mina de Ouro". Os prazos descem com o relógio da página.
- **Os prometidos** (`guild.arriving`): a ficha, "A caminho: chega em 1 h 27 min." e, à porta, `blockedReason`.
- **A Taverna:** `tavern.text` no alto. Sem o edifício, a obra dela (custo, prazo, o que a impede e o botão "Construir Taverna", que é `lords.build`). Com ele, um item por candidato (a ficha, `priceText`, que traz o desconto por extenso, e "soldo de 6/h"), o botão "Contratar" (desabilitado com `blockedReason`, que vem escrito, com cadeado), "A lista de candidatos troca em 5 h 20 min." e o festival: custo, `effectText` (que diz "um festival por estação"), o motivo quando bloqueado e, em curso, por quanto tempo a moral ainda o conta.
- **Um caminho só de comando.** `lords.hireHero`, `lords.dismissHero` e `lords.holdFestival` (`palette/commands.ts`) terminam em `controller.hireHero`, `dismissHero` e `holdFestival`, que fixam o `commandId` com `prepare`. O painel manda o identificador (`{ offerId }`, `{ heroId }`, `{ confirmed: true }` no festival, cujo custo está ao lado do botão); a árvore, a linha (`offer:<id>`, `hero:<id>`, `tavern`); a paleta pergunta ("Lords: Contratar herói…", "Lords: Dispensar herói…", "Lords: Dar um festival na Taverna"). Dispensar **sempre** confirma, com a ficha e o que a dispensa custa **àquele herói** (`hero.dismissText`: a de um cativo diz que nenhum Resgate parte mais por ele e que os itens ficam lá), e o foco começa em "Manter"; quem a visão diz que não pode ser dispensado agora recebe só o motivo dela, sem confirmação (na lista da paleta ele vem com cadeado); o festival confirma pela paleta e pela árvore, com o custo e o efeito.
- **Um fluxo por vez, e a visão lida depois da espera** (roadmap da v0.3, §11.1, lição 9). Cada um dos três comandos passa por `oneAtATime`: enquanto um diálogo espera ou a ordem está a caminho, o segundo acionamento **para o mesmo alvo** não abre outro fluxo. A trava é por alvo (o candidato ou o herói que o acionamento traz; sem alvo, a do fluxo da paleta): com uma contratação a caminho, o clique em outro candidato vira ordem, e não some em silêncio. Depois de qualquer diálogo o fluxo confere a conta e a partida (`sameGame`) e a visão de agora (`offerNow`, `heroNow`, `festival.available`): o candidato que saiu da mesa, o herói que partiu e a sessão que acabou não viram ordem, e cada caso tem a sua frase. A lista dos candidatos fecha sozinha se eles mudarem com ela aberta. Enquanto a ordem não volta ela fica em `controller.guildOrders` (`hire:<id>`, `dismiss:<id>`, `festival`): o botão fica ocupado e o duplo clique não vira segunda ordem. A segunda aba que clica no candidato já contratado é recusada pelo servidor, com a frase dele.
- **Árvore** (`ui/treeModel.ts`, `guildNode`): "Guilda · 3 heróis", com "· 1 a caminho" e o alerta do soldo quando valem (`wageAlert`: "· ⚠ soldo em atraso", "· ⚠ um herói parte em 40 min" com o atraso fechado que ainda cobra, ou "· ⚠ ouro para 1 h de soldo" quando o ouro acaba dentro do horizonte de "Antes de partir", contando quem está a caminho; com alerta o ícone é o de aviso); uma linha por herói ("Guerreira Nv1 · 6/h", botão "Dispensar"), uma por prometido (`arriving:<nome>`: o id é do herói, não da posição, e não muda quando outro chega), e, com a Taverna de pé, a linha "Taverna · 2 candidatos · troca em 7 h 47 min", com um candidato por linha (classe e o preço de agora, sem a conta do desconto; botão "Contratar", com o preço e o soldo na dica) e o botão "Festival" quando ele pode ser dado. Bloqueados, o candidato e o festival não ganham botão: o motivo está na explicação e na aba. Sem herói e sem Taverna o grupo é uma linha só. A linha do feudo diz "· soldo em atraso".
- **Cabeçalho** (`components/Header.tsx`): "Heróis 3" ao lado da população, quando há equipe, com o soldo e a cobertura na explicação; no atraso, "soldo em atraso" com o ícone.
- **Barra de status e título:** o atraso fica com a fome e o frio, na frente das decisões pendentes, com o destaque de aviso e o prazo mais próximo; a fome e o frio continuam na frente dele. O clique leva à aba Guilda (`lords.openPanel` aceita `guild` e a seção `tavern`).
- **Avisos** (`notifications/policy.ts`): `wageArrearsStarted`, `heroDiscontent` e `heroLeft` são alarmes; `wageArrearsEnded`, alívio; `heroJoined` (o herói que uma carta prometeu) avisa no nível "Essenciais", sem tom de alarme; `festivalEnded`, só em "Todas". `heroHired`, `heroDismissed` e `festivalHeld` não avisam: são ordens do jogador, e a resposta está na tela. O aviso do atraso leva os prazos da visão (`arrearsAhead`); a explicação inteira do servidor fica na aba Guilda, aonde "Ver" leva. Os heróis que ficam descontentes na mesma virada saem em **um aviso só** ("3 heróis ficaram descontentes.", com uma linha para cada um: `discontentNotice`), como os objetivos; e, com pouco espaço, o que se perdeu (quem partiu, a fome, o atraso que abre) passa na frente do descontente, que passa na frente do que só informa. O atraso que fecha devendo uma partida avisa com tom de alerta e diz quem parte, e o herói que chega com o ouro curto leva o prazo (`wageAhead`).
- **"Antes de partir"** (`game/beforeLeaving.ts`, item `wage`): com o ouro acabando antes de um dia e soldo a pagar, "O ouro paga a equipe por mais 5 h: depois disso o soldo atrasa."; o prazo conta quem está a caminho ("Com quem está a caminho, o ouro paga…"), e por isso o item existe também **sem herói no feudo**, quando o prometido vai chegar com o cofre vazio; com o atraso aberto, há quanto tempo e o que ele cobra a seguir; com o atraso fechado e uma partida por cobrar, quem parte e quando, com o botão "Ver a Guilda". Nos outros casos o botão é "Alocar na Mina de Ouro". É o mínimo para a lista não dizer "pronto para a ausência" com a equipe prestes a ficar sem soldo; o tratamento completo é a V3F-T3.
- **Relatório de Retorno** (`game/returnReport.ts`): `heroJoined`, `heroHired` e `festivalHeld` caem em "O feudo prosperou", com `wageArrearsEnded`; `wageArrearsStarted`, `heroDiscontent` e `heroLeft`, em "O que exigiu um preço" (assunto `wage`, com o botão de "Antes de partir" ou "Ver a Guilda"); o atraso que já vinha de antes e não fechou ganha uma linha. `heroDismissed` e `festivalEnded` ficam só na Crônica. O soldo pago não é coluna da tabela de estoques: ele já está na "Produção" do ouro, e a nota da tabela diz isso quando há equipe. O trato de uma contratação e o custo de um festival estão em "Gasto": os eventos trazem `spent_<recurso>`, e a nota também o diz. A coluna própria é da V3F-T3.
- **Estados:** sem herói e sem Taverna; com prometido; com equipe e o soldo em dia; em atraso; Taverna sem candidatos; candidatos e festival bloqueados; ordem a caminho (`aria-busy`); sem ligação (modo leitura, dito por extenso, com todos os botões de ordem desabilitados).
- **Leitura antecipada** (`guildDeadlines`, em `game/gameSession.ts`): a leitura seguinte vem logo depois de o herói prometido chegar, de a lista da Taverna trocar, de o festival acabar, de o ouro deixar de pagar o soldo e da virada que cobra a partida. Só os prazos à frente: zero é um estado que dura (quem espera à porta, o atraso aberto) e não acelera o ciclo.
- **Protocolo 3 e a encruzilhada (V3D-T1).** O protocolo subiu para 3: `pendingDecisions` traz também a expedição parada em uma encruzilhada (`kind: 'crossroads'`). `CACHE_VERSION` leva o protocolo (`3.2`), e o cache gravado pelo app anterior (`2.2`) é descartado pela marca, com o cursor dos eventos mantido (teste em `game/gameSession.test.ts`). `cardDecisions` e `crossroadsDecisions` (`ui/format.ts`) separam os dois tipos: o que fala de carta, de audiência e da aba Conselho lê só as cartas; a barra de status, o título, a árvore e o selo da barra de atividades contam os dois (ver "As expedições").
- **Cache:** o `ViewState` cresceu sem o protocolo subir, e `VIEW_FORMAT` não mudou: a visão guardada sem `guild` ou `tavern` (ou sem `guild.text`) não passa no schema e é descartada, com o cursor dos eventos mantido (teste em `game/gameSession.test.ts`).

## As expedições (GDD §9.2 a §9.4 e §13.2 a §13.6; roadmap da v0.3, V3D-T4)

Os destinos com a duração real, o risco em palavra, o que a equipe precisa, o primeiro trecho e a régua dele; as Posturas com o que cada uma faz; as equipes fora do feudo, com onde estão e quanto falta; a encruzilhada com as opções, a pista de cada uma, o que a tranca, o prazo real e o que a Postura fará sem resposta; os relatórios nó a nó; o equipamento de cada herói e o arsenal vêm prontos em `guild` e em `pendingDecisions` do `ViewState`. O app não conhece a espera da encruzilhada, os limiares dos desfechos, o que cada Postura escolhe nem o que um item soma, e nunca vê o que há depois de uma encruzilhada. As frases de ligação e as escolhas de apresentação ficam em `ui/expeditions.ts`.

- **O painel "Expedições"** (`components/ExpeditionsPanel.tsx`): `guild.text` no alto, quando ela fala das expedições (há equipe e a Guilda dos Aventureiros está de pé: `expeditionsOwnText`; antes disso a frase é da equipe, e fica no painel dos heróis: a aba não a diz duas vezes). Sem o edifício, a obra dele (`guild.building` em `constructions.available`: custo, prazo, o que a impede e o botão, que é `lords.build`). Com ele, "Fora do feudo" (uma linha por expedição: o destino, a equipe, a Postura, `statusText` e "O trecho de agora termina em 9 min."; o que já aconteceu fica recolhido, passo a passo) e "Destinos".
- **Um destino** traz `riskText`, a duração (`durationSeconds`, já em tempo real), `requirementsText`, `firstStretchText`, `fit.text` e `durationNote`. **Quem sabe se alguma equipe pode partir é o servidor** (`available[].canSend`): quando não pode, a linha mostra `sendBlockedReason`, com cadeado, no lugar do envio, seja qual for o motivo (o lugar na Guilda, o destino fora de alcance, a gente que falta, **a classe que a jornada pede**). O app não conta heróis, não compara níveis e não conhece classe nenhuma: `canSend`, `sendable`, `eligibleHeroes`, `defaultTeam` e `blockedReason` (`ui/expeditions.ts`) só leem `canSend`, `eligibleHeroIds`, `suggestedTeam` e `sendBlockedReason`. O destino que não foi descoberto não está na visão, e não aparece.
- **O envio** fica recolhido em "Montar a equipe": uma caixa por herói que a visão lista para o destino (`eligibleHeroIds`), com o que ele vale contra o primeiro trecho (`heroFit`), as Posturas da visão, cada uma com `text`, e a **régua da equipe marcada** (`teamFit`: a soma dos `heroFit` ao lado de `fit.comfortPower` e `fit.riskPower`: "Com folga", "No limite" ou "Arriscado", com ícone e palavra). A equipe que a visão sugere (`suggestedTeam`) e a Postura do meio da lista da visão já vêm marcadas (`defaultTeam`, `defaultPosture`): enviar é abrir e confirmar. Na régua a palavra é dita uma vez ("**No limite.** A equipe marcada vale 51 contra o primeiro trecho."). O que está marcado é estado da tela (`useState`), e **a montagem atravessa as leituras** (a chave do destino é só o `modelId`): enquanto o jogador não mexe nas caixas vale a sugestão de agora; depois que mexe, vale o que marcou, sem quem deixou de poder partir. O botão só confere o tamanho (`teamMin` a `teamMax`, da visão); o resto quem recusa é o servidor, com a frase dele. A ordem só nasce no botão, por `lords.sendExpedition` com `{ modelId, heroIds, posture }` (`sendArg`). Os identificadores das Posturas e dos espaços de equipamento não estão escritos no app: valem os de `guild.postures` e `guild.equipmentSlots`.
- **A encruzilhada** (`components/CrossroadsCard.tsx`) é a folha de uma carta do Conselho, dentro da linha da expedição: "Encruzilhada · Floresta Antiga", o prazo ("A espera acaba em 5 h", real em qualquer ritmo; `crossroadsDeadline`: a encruzilhada não "expira", é a espera da equipe que acaba), com o sinal de aviso só quando ele está **perto** (`CROSSROADS_NEAR_SECONDS`, 1 h: limiar de apresentação, como `FULL_SOON_SECONDS`), o título, a equipe e a Postura, o texto, um botão por opção com a pista, o requisito da que está bloqueada (com cadeado), "Sem resposta, é este o caminho da Postura Equilibrada." na opção que a Postura toma, e ao pé `postureText` ("Sem resposta, a Postura Equilibrada escolhe: Seguir o riacho."). O botão manda `lords.chooseExpeditionPath` com `{ expeditionId, optionId }`. Com a escolha a caminho, sem ligação e **com o prazo vencido no relógio da página** os botões ficam desabilitados e a folha diz por quê: nada é enviado depois do prazo.
- **O relatório** (`components/ExpeditionReport.tsx`, no painel "Relatórios"): uma linha recolhida por jornada (o destino, a equipe, a Postura e `lootText`); aberto, um passo por nó com o título, **o desfecho em palavra e ícone** (`outcomeLabel` e `outcomeIcon(outcome)`: nada é dito só pela cor; o Revés e o Desastre levam também o tom de aviso), a frase (`text`), "Destaque: Edda" (`standoutName`), "Lição: …" (`lessonText`) e `notes`; no fim, `lootText`, `itemsText`, `deedsText` e `lossesText`. O mais novo vem aberto; o que o jogador pediu para ver (`controller.reportInFocus`, por `lords.openReport`) abre no lugar dele, **até chegar um relatório novo ou o jogador sair da aba Guilda**: depois disso o mais novo volta a vir aberto.
- **A linha da Crônica liga ao relatório enquanto ele está guardado.** Os eventos das expedições trazem `data.expeditionId`; a Crônica recente do feudo põe "Ver o relatório" na linha cujo relatório está em `guild.reports` (`reportOf`), e a aba Crônica liga **pelo identificador, nunca pela frase**: o app lê o documento com `getChronicleMarkdown(gameId, { links: true })`, que traz ` <!-- expedition-<n> -->` no fim de cada linha de expedição; `parseChronicle` separa a marca (`splitChronicleLink`, de `@lotg/protocol`) em `ChronicleLine.expeditionId`, e a linha ganha o botão quando esse relatório está guardado (`keptReports`). Duas jornadas com a mesma frase levam cada uma ao seu relatório, e a linha de uma jornada sem relatório fica sem botão. **O arquivo que o jogador baixa sai sem as marcas** (`stripChronicleLinks`). Quando o relatório sai da lista dos guardados o botão some, e a linha continua legível sozinha.
- **O equipamento** fica na ficha do herói, recolhido ("Equipamento: 1 de 3"): os três espaços, cada um com o item e `bonusText` ("Arma: Lança de caça (+5% de poder)") ou "vazio". Com o herói no feudo, "Desequipar" no espaço ocupado e "Equipar" no vazio quando o arsenal tem item para ele. **O arsenal** (`components/ArsenalPanel.tsx`) lista os itens sem dono com `inventoryText`, e "Equipar" pergunta quem leva (com um herói só no feudo, é ele); sem ninguém no feudo o botão fica desabilitado e o painel diz por quê. **"Enviar o Resgate"** fica só na ficha de quem o próximo Resgate solta (`hero.nextRescued`; o nome é `guild.rescueTargetName`), quando a visão traz um destino com `rescue` que pode partir; se nenhuma equipe pode ir, o motivo do servidor fica no lugar do botão. `captiveText` fica ao pé da lista.
- **Um caminho só de comando.** `lords.sendExpedition`, `lords.chooseExpeditionPath`, `lords.equipItem` e `lords.unequipItem` terminam em `controller.sendExpedition`, `chooseExpeditionPath`, `equipItem` e `unequipItem`, todos por `guildOrder` (o `commandId` nasce em `prepare`; a trava fica em `controller.guildOrders`: `send:<destino>`, `path:<expedição>`, `equipment:<herói>`). O painel manda tudo o que já foi escolhido; a árvore, a linha (`expedition:<id>`); a aba Hoje e o Relatório de Retorno, o identificador; a paleta pergunta, **uma lista por vez, relendo a conta e a visão depois de cada uma**: "Lords: Enviar expedição…" (o destino, com cadeado e `sendBlockedReason` nos que não podem partir; a equipe herói por herói, entre os que a visão lista, abrindo com "Partir com … · a equipe sugerida" quando há o que escolher e com "Partir com Edda" quando já há gente bastante; e a Postura, com a do meio marcada; **depois da lista da Postura a equipe é lida de novo**, e quem deixou de poder partir não segue em ordem nenhuma), "Lords: Escolher caminho da expedição…" (a equipe, se mais de uma espera, e o caminho, com a opção da Postura marcada), "Lords: Equipar herói…" e "Lords: Desequipar herói…". Cada um passa por `oneAtATime`, com a trava por alvo.
- **O prazo vencendo com a lista aberta:** a lista dos caminhos fecha sozinha (o `signal` dispara quando a equipe deixa de esperar na visão), a tela avisa ("O prazo da encruzilhada de … acabou antes da sua palavra, e a Postura Cautelosa decidiu. Nada foi enviado…", ou que outra aba escolheu; **se foi a sessão que terminou, o aviso é o da sessão**, e não o de que outra aba decidiu) e nenhuma ordem sai. A recusa `CROSSROADS_DECIDED` do servidor vira aviso com a frase dele, e a visão que vem na recusa toma a tela: a encruzilhada some.
- **Árvore** (`guildNode`): "Guilda · 3 heróis · 1 expedição na encruzilhada" (`expeditionsTreeParts`: primeiro as que esperam, depois as que viajam), com o botão "Enviar" na linha da Guilda quando algum destino pode partir, e uma linha por expedição ("● na encruzilhada · a espera acaba em 5 h", com o botão "Escolher", cuja dica é `postureText`; ou o nó de agora e quanto falta).
- **Barra de status, título, selo e linha "Hoje":** a encruzilhada **conta como decisão pendente**, junto das cartas, na mesma prioridade (depois da incursão, da fome, do frio e do soldo em atraso): "N decisões pendentes · expira em …", com o prazo e o ícone da que vence primeiro, e o clique leva à aba dela (Conselho ou Guilda). A explicação diz onde cada uma espera. **Com o prazo perto** (`CROSSROADS_NEAR_SECONDS`), a encruzilhada não some atrás do estado que segura a linha: divide-a com ele ("⚠ Soldo em atraso · um herói parte em 3 h · ⑂ encruzilhada: 5 min"; `withNearCrossroads`, em `ui/format.ts`), e o clique leva à aba Guilda (na incursão, continua levando à defesa).
- **Avisos** (`notifications/policy.ts`): `expeditionAtCrossroads` é aviso **essencial**, como a carta nova, com o prazo, a hora em que ele acaba, `postureText` e o botão **"Escolher caminho"**, que abre a lista dos caminhos (`crossroadsNotice`); não entra no contador de novidades, não sai para quem já está na aba Guilda e some quando a equipe deixa de esperar. **O aviso que não vai aparecer não ocupa um dos três da hora** (`decideNotifications`, `unshown`; vale também para a carta do Conselho). `heroCaptured` e `heroDied` são alarmes, **um por expedição**: os heróis que a mesma jornada perdeu saem em um aviso só, com uma linha para cada um (`lossNotice`). `expeditionReturned` (com "Ver o relatório"), `expeditionLost`, `expeditionPostureDecided`, `heroLeveledUp` e `itemFound` só avisam em "Todas". A partida, o nó resolvido, a escolha do jogador e as trocas de equipamento não avisam.
- **Aba Hoje** (`PendingDecisions`): a encruzilhada tem o prazo, `postureText` e o botão "Escolher caminho". **Relatório de Retorno:** a encruzilhada vem **no topo** de "Você ainda pode decidir", antes das cartas, com o prazo e `postureText`; os eventos das expedições caem nos blocos (`placeOf`): a volta, o resgatado, o que sarou, o nível novo, o item achado, **o item vendido por falta de lugar** (`itemSold`, com a frase dele; o ouro entra em "Recebido"), o destino revelado e o Covil limpo em "O feudo prosperou"; quem se feriu, foi capturado ou morreu, a equipe que não voltou e **o lugar limpo que voltou a ser ocupado** (`threatTileRestored`, com a defesa como próxima ação) em "O que exigiu um preço", cada um com a próxima ação ("Enviar o Resgate de …", com o nome que a visão diz, quando a Guilda o oferece e alguma equipe pode ir, "Ver a Taverna" para quem morreu, "Ver a Guilda" no resto). **O saque não é produção:** `expeditionReturned` traz `gained_<recurso>` e `lost_<recurso>`, e a tabela de estoques o põe em "Recebido". A partida, a chegada à encruzilhada, quem decidiu e o nó que deu errado ficam na Crônica da ausência e no relatório da expedição: nos blocos seriam a mesma história duas vezes. O tratamento completo é a V3F-T3.
- **"Antes de partir":** **uma linha para todas as encruzilhadas** ("A equipe de “Floresta Antiga” espera na encruzilhada: a espera acaba em 5 h. …" com `postureText`; com várias, "3 equipes esperam na encruzilhada: a primeira espera acaba em 40 min (“…”). Sem resposta, a Postura de cada uma decide."), **depois** da incursão, da comida, da lenha e do soldo e antes dos depósitos (ela tem reserva, a Postura); é perigo só com o prazo perto (`CROSSROADS_NEAR_SECONDS`) e alerta no resto; o botão é "Escolher caminho" (com várias, a lista pergunta qual). Em "Decisões pendentes" e em "Você ainda pode decidir" a encruzilhada continua no topo, uma por equipe (pendência D-51). E, como sugestão, "Rolf está no feudo, sem jornada, e há expedição que pode partir.", só quando a visão diz que algum destino pode partir e com os heróis que esses destinos aceitam (`sendable`, `eligibleHeroIds`), com o botão "Enviar expedição". Cada item tem o teste do estado de risco e o do estado sem risco (`game/beforeLeaving.test.ts`).
- **Leitura antecipada** (`expeditionDeadlines`, dentro de `guildDeadlines`): o fim do nó de agora de cada equipe, o prazo de cada encruzilhada e a recuperação de cada herói ferido.
- **Estados:** sem a Guilda dos Aventureiros (a obra); com ela e ninguém que possa partir; todos os lugares ocupados (`lockedReason` em cada destino); destino não descoberto (não aparece); herói ferido (`statusText` com o prazo) e em cativeiro (com o Resgate); equipe em viagem, na encruzilhada e de volta; ordem a caminho (`aria-busy`); prazo vencido na página; sem ligação (modo leitura, com todas as ordens desabilitadas).
- **O que a visão ganhou para esta tela, sem mudar regra:** `log[].outcome` (a chave do desfecho, para o ícone) e `available[].rescue` (o destino é o Resgate); e, com a revisão independente da Fase D, `available[].eligibleHeroIds`, `canSend`, `suggestedTeam` e `sendBlockedReason`, `heroes[].canDismiss`, `dismissText` e `nextRescued`, `guild.rescueTargetName` e `guild.equipmentSlots`.
- **Capela e relíquias (V5B-T4, `components/RelicsPanel.tsx`, `ui/relics.ts`):** na coluna da equipe da aba Guilda (ao lado do Arsenal), mostra os espaços da Capela (`relics.slots`), as relíquias encontradas com efeito e estado (`active`, `pending` com contagem regressiva de `effectiveInSeconds` até a virada, ou guardadas) e os botões "Colocar na Capela" / "Retirar da Capela". `lords.placeRelic` e `lords.removeRelic` passam por `guildOrder` (trava `relic:<id>`), com ações na árvore e linhas no Relatório de Retorno (`relicFound` e relíquia que passou a valer). `effectiveInSeconds` entra em `guildDeadlines` (`17-capela.spec.ts`).
- **Para os testes em navegador acharem a tela sem frase do conteúdo:** `data-destination` (a linha de um destino), `data-expedition` (a equipe fora do feudo), `data-crossroads` e `data-path` (a folha e cada caminho), `data-report`, `data-hero` (a ficha e a caixa de marcação), `data-posture` e `data-rescue`. Os cenários de "a jornada inteira pela tela", em `tests/e2e/09-guilda.spec.ts`, enviam pela tela e deixam o motor levar a equipe à encruzilhada e de volta; só os heróis (`world.hero`, com classe e nível), o destino revelado (`world.reveal`, `/__test/reveal`), a relíquia (`world.relic`, `/__test/relic`) e o cativo (`world.captive`, `/__test/captive`) são postos de fora.

## O Mercado, as caravanas e os Mestres (GDD §5.4, §5.9 e §13.1 a §13.6; roadmap da v0.3, V3E-T4)

Os preços de hoje (compra, venda, base, tendência, a conta de cada um), o que ainda cabe no volume do dia, quando o preço muda, as caravanas na estrada, a oferta de uma caravana nova (o preço fixado de cada recurso, a viagem, o risco com a conta, a perda e a lista das escoltas) e os Mestres com o que cada edifício passaria a render vêm prontos em `market`, `masters` e `mastersWaiting` do `ViewState`. O app não conhece o volume, o preço-base, as chances, os lugares na estrada, o bônus nem a adaptação. As frases de ligação e as escolhas de apresentação ficam em `ui/market.ts`.

- **A aba Mercado** (`tabs/Market.tsx`, `#/mercado`) é fixa, depois da Guilda. Duas colunas, que em tela estreita ficam uma embaixo da outra: o Mercado (`components/MarketPanel.tsx`) e as Caravanas (`components/CaravanPanel.tsx`). Sem o Mercado, a frase do servidor e a obra dele (custo, prazo, o que a impede e o botão), sem tabela e sem estrada.
- **A tabela** tem uma linha por recurso: compra e venda (`buyText`, `sellText`, com a conta do servidor em `breakdown`), a base, a tendência **em palavra e ícone** (subindo, descendo, estável: a cor nunca diz sozinha), "Cabem mais N hoje." ou "Hoje não cabe mais nada." (`remainingToday`) e os botões "Comprar" e "Vender" da linha, que escolhem o recurso e o sentido e levam o foco à quantidade. A linha do alto diz quando o preço e o volume mudam, com o relógio da página.
- **Negociar tem duas etapas.** A quantidade vem do teclado ou dos botões 10, 50 e "O máximo de hoje (N)" (`maxBuyable` ou `maxSellable`, da visão); o total em ouro aparece **antes de qualquer clique** ("Total: 153 de ouro · Vender 150 de madeira por 153 de ouro"). "Revisar a ordem" abre a conferência, e só "Confirmar" manda `lords.trade` com `{ resource, direction, amount, quoteDay, confirmed: true }`, onde `quoteDay` é o da visão **que o jogador conferiu**. **O total é `quantidade × preço de hoje`, em milésimos de ouro, exato**: é o que o protocolo diz que a ordem cobra e paga (`market.prices[].buy` e `sell`), e a única conta de regra do app; `goldText` só formata (`ui/market.ts`). `ui/market.test.ts` a amarra ao motor (o texto do ouro de cada caravana dos goldens é o mesmo, e cada `buyText` e `sellText` é o preço de uma unidade), e o cenário em navegador a amarra ao servidor (o ouro que o cofre ganha é o que a tela disse). Acima do que cabe a ordem **não é travada**: um aviso diz que o servidor deve recusar, e a recusa (`DAILY_VOLUME_EXCEEDED`, `STORAGE_FULL`, `INSUFFICIENT_RESOURCES`) chega como aviso com a frase dele. O lado fechado traz o motivo da visão (`buyBlockedReason`, `sellBlockedReason`), com cadeado.
- **O dia virou.** Com a conferência aberta e a página lendo o dia novo, a conferência deixa de valer: "O preço mudou enquanto você conferia: era X, agora é Y (total Z). Confira de novo.", com o botão "Conferir o preço novo" no lugar de "Confirmar". Com a página ainda na tela de ontem, o servidor recusa com `PRICE_CHANGED`; **a visão que vem na recusa toma a tela, a conferência recomeça do começo, e nada é reenviado sozinho**. O "Tentar de novo" de uma falha de rede reenvia a MESMA ordem (o mesmo `commandId`); `intentOf` põe a negociação e a caravana na intenção do recurso (`trade:wood`, `sendCaravan:wood`), o envio com escolta disputa também o herói e a alocação de um Mestre é do Mestre.
- **A caravana** (CaravanPanel): a estrada vem em linhas ("Caravana a Porto do Rio · 240 de madeira · chega em 52 min", com a contagem da página e o texto da visão, a escolta e o que ela rende). Com lugar nela, o formulário traz a carga (cada recurso com o preço fixado e a conta), a quantidade ("O máximo" é `maxSendable`), a escolta (só quem a visão lista em `eligibleEscortIds`, mais "Sem escolta") e, **antes de confirmar**, o preço fixado, o que ela rende se chegar inteira, a viagem (`tripSeconds`) e o risco com a conta (`riskText`, com `riskBreakdown` na explicação, e `lossText`). "Revisar o envio" e "Confirmar" mandam `lords.sendCaravan` com `{ resource, amount, escortHeroId, quoteDay, confirmed: true }`. Sem lugar na estrada ou com o Mercado abaixo do nível, a frase do servidor (`blockedReason`), com cadeado. **O desfecho não está em lugar nenhum antes da chegada**: o servidor não o diz.
- **Os Mestres** (`WorkersPanel`): a linha de cada edifício diz o Mestre e o que ele soma ("Mestre Odo: +15% na produção", ou "em adaptação por 1 h 10 min: ainda sem o bônus", da visão) e o botão "Mover Mestre…"; abaixo da lista, as regras do Mestre (`workersRules.masterText`), os Mestres sem edifício com "Alocar Mestre…" e a frase de quem espera uma vaga nas casas (`mastersWaiting.note`). O botão abre a lista dos edifícios, cada um com o que renderia **durante a adaptação e depois dela** (`options[].gainWhileAdaptingPerHour`, `gainPerHour`) ou o motivo do servidor (já tem Mestre, ainda não foi erguido), e a confirmação repete as regras, a adaptação entre elas: **toda chegada a um edifício paga a adaptação**.
- **Um caminho só de comando.** `lords.trade`, `lords.sendCaravan`, `lords.assignMaster` e `lords.openMarket` (`palette/commands.ts`) terminam em `controller.trade`, `sendCaravan` e `assignMaster`, por `guildOrder` (o `commandId` nasce em `prepare`; a trava fica em `controller.guildOrders`: `trade:<recurso>`, `caravan:<recurso>`, `master:<id>`). O painel manda tudo o que já foi conferido (`confirmed: true`); o atalho "Vender" do depósito, o recurso, o sentido e a quantidade, e a confirmação mostra o total; a árvore, a linha (`price:<recurso>`, `master:<id>`); a paleta pergunta, **uma lista por vez, relendo a conta e a visão depois de cada diálogo**: o dia da cotação mudou, o lugar na estrada acabou, a escolta deixou de poder ir, o edifício foi tomado por outro Mestre. Nenhum desses casos vira ordem: o aviso diz o que mudou e "Negociar de novo" ou "Mandar de novo" recomeça pela escolha que o jogador já fez. Cada fluxo roda um por vez por alvo (`oneAtATime`).
- **O atalho "Vender" (IDEIA-11)**: no aviso do depósito que enche ("cheio em 3 h"), ao lado do botão que o amplia, "Vender até N" (`maxSellable` do recurso na visão), só com o Mercado de pé e algo que o volume de hoje aceite. Abre a confirmação com o total.
- **Árvore** (`marketNode`, `mastersNode`): "Mercado · comida 1,515 ▲ · madeira 1,184 ▼" (o `buyText` do servidor e a marca da tendência), uma linha por recurso com os dois preços e a palavra, uma linha por caravana ("Caravana a Porto do Rio · 200 de comida · chega em 57 min"), e "Mestres", com uma linha por Mestre (onde trabalha e o que soma) e por quem espera. Botões: "Negociar" e, com lugar na estrada, "Caravana" (com o risco na dica); "Mover" em cada Mestre. O clique só navega.
- **Avisos** (`notifications/policy.ts`): `caravanAmbushed` é **alarme essencial**; `caravanArrived`, `marketTraded`, `marketPriceSwing` e `masterAssigned` só avisam em "Todas"; `masterArrived` e `masterWaiting` avisam no nível "Essenciais", sem tom de alarme. `caravanSent` é ordem do jogador e nunca avisa. Os do Mercado levam à aba Mercado.
- **Relatório de Retorno** (`game/returnReport.ts`): a caravana que chegou, em "O feudo prosperou"; a emboscada, em "O que exigiu um preço", com o botão "Ver as caravanas"; o Mestre que chegou, em "prosperou". **O ouro de uma venda e o da caravana são "Recebido", nunca "Produção"**, e a carga e o que se compra, "Gasto" e "Recebido", pelos totais `spent_` e `gained_` dos eventos. **`caravanAmbushed` traz `lost_<recurso>`, a carga que a estrada levou, que não é corte de depósito**: `cutBy` a tira do "Perdido" e do "foi ao chão" (sem isso a emboscada apareceria como madeira jogada fora). A negociação e o envio ficam na Crônica. O tratamento completo é a V3F-T3.
- **"Antes de partir"**: o Mestre sem edifício ("Mestre Odo está sem edifício e não soma o bônus."), o que espera uma vaga (a frase do servidor) e a caravana sem escolta que chega dentro do horizonte (com o risco da visão); os três são sugestão, com o botão que resolve.
- **Leitura antecipada** (`marketDeadlines`, em `game/gameSession.ts`): a leitura seguinte vem logo depois de o preço mudar, de uma caravana chegar e de um Mestre terminar a adaptação.
- **Estados:** sem o Mercado; Mercado Nv1 (sem caravana, com a frase do servidor); volume do dia esgotado (a tabela diz, o lado fica fechado com o motivo); sem ouro e sem lugar no depósito (a recusa do servidor); sem herói para escoltar (a lista não oferece escolta e o texto diz); estrada cheia; ordem a caminho (`aria-busy`); sem ligação (modo leitura, com tudo desabilitado e a razão dita por extenso).
- **Para os testes em navegador acharem a tela sem frase do conteúdo:** `data-resource` (linha da tabela, carga e recurso), `data-direction`, `data-testid` (`trade-amount`, `trade-max`, `trade-total`, `trade-review`, `trade-confirm`, `trade-confirm-button`, `trade-reconfirm`, `caravan-amount`, `caravan-review`, `caravan-confirm-button`, `caravan-blocked`), `data-escort`, `data-caravan`, `data-master`, `data-sell`. As rotas de teste novas são `/__test/master` (um Mestre sem edifício) e a semente da fundação (`world.seed`, a emboscada de `qa-10-32`).

## O Ferreiro (GDD §6.1 e §13.1 a §13.6; roadmap da v0.4, V4B-T4)

O ferro é um recurso como os outros na tabela do estoque e no Mercado (a linha, o formulário, o atalho "Vender até N" do depósito); o total da negociação continua sendo `quantidade × preço de hoje` (`ui/market.ts`). O painel do Ferreiro (`components/SmithyPanel.tsx`, `ui/smithy.ts`) fica na coluna das obras da aba Feudo:

- **Sem o edifício**, a frase do servidor e a obra (custo, prazo e o que a impede, a da lista de construções).
- **De pé e livre**, a forja em duas etapas como a negociação: a quantidade (ou "O máximo que o estoque paga", que vem da visão), "Revisar a forja" (custo e prazo do lote, de `smithy.offer.options[]`) e "Confirmar", que manda `lords.forgeWeapons { amount, confirmed: true }`. A tela não faz conta: o custo, o prazo e o que o cancelamento devolve vêm escritos.
- **Com lote na forja**, "termina em…" (descontando o relógio da página) e o botão "Cancelar (devolve N%)", com o que volta ao estoque ao lado (`forge.cancelLabel`, `forge.refundText`); `lords.cancelForge { confirmed: true }`.
- **Um caminho só.** `lords.forgeWeapons` e `lords.cancelForge` (`palette/commands.ts`) terminam em `controller.forgeWeapons` e `cancelForge`, por `guildOrder` com a trava `forge` (um lote por vez; o duplo clique vale uma ordem). Pela paleta e pela árvore o fluxo pergunta o tamanho do lote, confirma com o custo e o prazo, e **lê a visão de novo depois do diálogo**.
- A árvore tem a linha "Ferreiro" sob o Feudo, depois do Mercado ("Nv1 · 3 armas", ou "forjando 4 · termina em 21 min"), com "Forjar" ou "Cancelar". `weaponsForged` é aviso só em "Todas" e leva ao painel (`SMITHY_SECTION`); o Retorno o põe em "O feudo prosperou"; "Antes de partir" lembra a forja parada com ferro ("Forjar…") e o ferro parado sem Ferreiro ("Vender…"). `nextPollMs` espera o fim do lote (`forgeDeadline`, dentro de `guildDeadlines`). A forja **não** entra na barra de status: não é decisão.

Em navegador: `tests/e2e/11-ferreiro.spec.ts` (forjar e cancelar pelo teclado, a paleta, os três temas) e o ferro em `10-mercado.spec.ts`.

## O Exército (GDD §10.2 e §13.4; roadmap da v0.4, V4C-T2 e V4C-T3)

A aba Exército (fixa depois do Mercado) tem o Quartel (`components/BarracksPanel.tsx`, `ui/army.ts`), o editor de formação (`components/FormationEditor.tsx`, `ui/formation.ts`) e a lista das salvas (`components/FormationList.tsx`). A tela não faz conta de regra: custo, prazo, lote máximo, o que falta a uma formação e quem pode comandar vêm da visão (`army`, `guild.heroes[].commanding`).

- **Lotes pelo ritmo (R2).** Treino lê `army.offer[].options`/`batchMax` e recrutamento lê `recruitment.maxQuantity`; o app não fixa máximo nem calcula o fator. Ritmo persistido, vagas e recursos já estão refletidos na oferta. `components/army.test.tsx`, `palette/army.test.ts` e `game/army.test.ts` cobrem ofertas acima de dez.
- **Treinar e dispensar** seguem a conferência de duas etapas; `lords.trainSoldiers`, `cancelTraining` e `disbandSoldiers` terminam no `controller`, por `guildOrder`.
- **Editor.** A grade é de botões (`gridcell`; setas andam, Enter abre o seletor com foco por `useLayoutEffect`, Esc volta ao posto). O que está montado é estado da tela; a ordem `saveFormation` nasce em "Salvar". "Ativar como Defesa" e "Tirar a Defesa ativa" mandam `setActiveFormation` (`id: null` tira), com a trava `formation:active`.
- **Defesa ativa.** A árvore diz "Nv · N soldados · Defesa: nome" (ou "sem Defesa ativa", havendo soldados). Soldados sem Defesa ativa são **aviso, não decisão**: a barra de status mostra "Sem Defesa ativa" (abaixo das decisões e acima dos depósitos, sem alarme, e leva à aba), "Antes de partir" e o Retorno trazem "Ativar uma formação", e nada disso entra em `pendingDecisions` nem no contador. `lacksDefense` e `activeFormation` (`ui/format.ts`) só leem a visão.
- **Conferência do ataque (V4F-T3).** `lords.attackCamp` mostra a duração, os postos e os comandantes da formação salva. Depois do diálogo, relê a disponibilidade e compara a formação e os prazos conferidos: se mudaram, pede nova conferência e não envia. Atualizações sem alteração desses dados preservam a confirmação.
- **Campanha e ausência (V4F-T3).** "Antes de partir" mostra `army.campaign.text` e o prazo de retorno. Uma incursão que chega antes ou no mesmo instante da volta é perigo e leva ao Exército, mesmo havendo Defesa ativa. O texto só afirma a ausência dos esquadrões enviados; a visão pode trazer soldados restantes. Sem incursão conhecida, o lembrete de campanha não inventa ataque. O ciclo antecipa a leitura para `battleInSeconds` durante a marcha e para `returnsInSeconds` na volta; o zero da batalha já resolvida não provoca leituras repetidas.
- **Comandante.** Na ficha do herói (aba Guilda), `commanding` diz a ala e a formação; sendo a Defesa ativa, "Não parte em expedição" (a recusa é do motor: `canDepart`, `eligibleHeroIds`).

- **Conselho de Guerra** (V4D-T4; `components/WarCouncilPanel.tsx`). Abaixo do editor, para a formação **salva** que ele edita: "Simular defesa do feudo" manda `simulateBattle` (`lords.simulateBattle`, por `controller.simulateBattle` e `guildOrder`, trava `preview:<formação>`, intenção `preview:<formação>`; pela paleta pergunta qual formação). O painel identifica a prévia como defesa e avisa que o ataque ao Acampamento ainda não tem prévia ofensiva (pendência F-5). O bloco mostra Vitória, Gloriosa e Derrota em percentual, `riskText` e as perdas esperadas, **tudo de `army.preview`, sem conta no app**; só aparece a prévia da formação em edição (a de outra seria engano), e `formations[].previewStale` põe "Prévia desatualizada". No editor, as linhas "Inimigo (prev.)" (frente e retaguarda) repetem `preview.knownEnemy[].text`, com `?` onde a visão não sabe.
- **Sabotagem e campanha no Retorno (V4F-T3).** `hordeSabotaged` é ganho, `hordeAlerted` é preço, ambos com botão para a Guilda; `armyReturned` registra a volta com botão para o Exército. `campAssaulted` conta o ataque quando o lote não tem `battleFought` do mesmo `battleId`. Os quatro eventos chegam em "Todas", com ações para a aba correspondente, e o mesmo filtro evita duplicar o aviso da batalha.
- **Retorno e ficha.** `battleFought` entra em "O que exigiu um preço" (`game/returnReport.ts`, tópico `battle`, ação "Ajustar formação", que abre o Exército). A ficha do herói mostra `commanderText`.
- **Relatórios de batalha** (V4D-T4.3; `components/BattleReport.tsx`): `army.reports` (do mais novo ao mais antigo, tudo em frase: fatores, rodadas, baixas, muralha, comandantes e experiência) em uma seção abaixo do Conselho de Guerra. "Ver relatório de batalha" na campanha envia `campaign.reportId` a `lords.openBattleReport`: abre a aba e leva página e foco ao título desse relatório; se ele já saiu da lista, leva ao título dos guardados. As rodadas são `<details>` (teclado nativo) e "Ajustar formação" carrega no editor a formação de `adjustFormationId` (a Defesa ativa, pendência D-10). O Conselho de Guerra fica logo abaixo do editor (`.formation-main`), junto do "Salvar".
- **Navegador:** `13-formacoes.spec.ts` cobre o relatório de incursão (rota `/__test/battle`); `16-sabotagem-acampamento.spec.ts` acrescenta a campanha, os prazos e o foco no relatório identificado. Os nove cenários da Fase F foram escritos, mas não executados nesta revisão.

Em navegador: `tests/e2e/12-exercito.spec.ts` (treino), `13-formacoes.spec.ts` (editor, Defesa, comandante, três temas e 720 px, a prévia do Conselho de Guerra pelo teclado) e `16-sabotagem-acampamento.spec.ts` (sabotagem e Acampamento; nove cenários escritos sem execução nesta sessão).

## O Reino: estatísticas e ranking (ADR 0021)

A aba Reino (`tabs/Kingdom.tsx`, `#/reino`) é da conta, não do feudo: fecha como Crônica, Preferências e Sobre, e abre também sem feudo. Chega-se a ela pela paleta (`lords.openKingdom`) e pela linha "Reino: estatísticas e ranking" da conta, na árvore. Mostra os totais em cartões, o ranking de ouro (posição, nome do feudo, ouro; a linha do jogador com o destaque da seleção, `aria-current` e "(seu feudo)", nunca só pela cor), "Minhas estatísticas" com a posição e os pontos de **Legado** acumulados na conta (`me.legacy`, incluindo partidas arquivadas, V5D-T2), além do cartão da **Temporada** (abaixo). O texto e os números formatados ficam em `ui/kingdom.ts`; o app só mostra o que `GET /v1/stats` trouxe.

- `controller.stats` (`Loadable`) é lido ao abrir a aba e, com ela à vista, a cada ciclo bem-sucedido das leituras do feudo (`session.onCycle`), no máximo uma vez por minuto (`STATS_EVERY_MS`). Fora da aba, nada é lido. "Atualizar" (`lords.refreshKingdom`) lê na hora.
- A opção "Mostrar meu feudo no ranking" fica nas Preferências (`controller.rankingListed`, lido de `GET /me/ranking` ao abrir a aba); `controller.setRankingListed` manda o `PUT`, desfaz a marca se falhar e relê o Reino.
- Testes: `tabs/kingdom.test.tsx` e, em navegador, `tests/e2e/15-reino.spec.ts` (teclado, paleta, saída do ranking, três temas e 720 px; com `KINGDOM_SHOTS_DIR` ele grava as capturas da aba).

## A Temporada

O cartão fica em **Reino**, junto aos rankings da conta. A aba continua acessível
sem feudo ativo e depois do arquivamento. **Lords: Temporada** abre e foca o cartão.
A semana, a dificuldade, o ritmo e os horários vêm de `GET /v1/seasons/current`.
Os rótulos de dificuldade e ritmo vêm do catálogo. As contagens usam `joinEndsAt`
e `endsAt`, com os horários em Brasília. Esses prazos antecipam `nextPollMs`. Até
o servidor confirmar o fecho, o cartão explica quando sai o ranking.

**Entrar na Temporada** confirma o nome do feudo antes de enviar o pedido.
A barra de status e **Lords: Trocar de feudo** abrem a mesma lista acessível pelo
teclado. A opção **Temporada** depende da partida ativa. O navegador restaura a
escolha de cada conta por `lords.activeFief:<conta>`. A troca abre o cache e o
cursor do feudo escolhido, interrompe as leituras do anterior e descarta seus
avisos, documentos em leitura e retentativas. O UUID permanece com a ordem no
feudo onde nasceu. Sair limpa a preferência e os caches da conta.

Após o fecho, o cartão mostra os resultados do ranking e a situação do próprio
feudo. O servidor fornece a pontuação, os Feitos e o rótulo do Cerco. As Crônicas
liberadas abrem no mesmo documento com o renderizador da Crônica anual. O botão
para fechar devolve o foco à posição que abriu a leitura. A escolha de aparecer
nos rankings vale para todos os feudos nas Preferências.

A API identifica semanas passadas por UUID. Enquanto a semana atual aguarda
publicação, o cartão tenta o ranking publicado mais recente dentre as semanas
conhecidas. O navegador guarda os identificadores consultados por conta e também
usa os das partidas retornadas por `GET /v1/games`. Um navegador que ainda não
conhece a semana anterior só consegue descobri-la se a conta tiver jogado nela.
Os resultados e as Crônicas são lidos do servidor e não ficam no armazenamento
local.

`22-temporada.spec.ts` percorre a inscrição, o seletor, o fecho e a leitura da
Crônica em navegador headless. Com `LOTG_SEASON_CAPTURE_DIR`, grava seis capturas
em claro e escuro. O cenário verifica o contraste nos três temas e a leitura em
720 px.

## Ameaça e Torre de Vigia (GDD §8.2)

A Torre de Vigia compra informação. Sem ela, o servidor **não manda** o número da Ameaça, a tendência, as origens, os tiles nem a incursão marcada: `ViewState.threat` é uma união de duas formas fechadas, e o app confere `threat.known` antes de procurar qualquer número. O app não conhece quanto a Ameaça sobe por dia, as marcas da Crônica, a chance de uma incursão nem a antecedência do aviso. As frases de ligação e as escolhas de apresentação ficam em `ui/threat.ts`.

- **O painel "Ameaça"** (`components/ThreatPanel.tsx`) fica na aba Feudo, na coluna das Construções, onde a obra da Torre está listada, depois dos Objetivos e antes da Crônica (ADR 0016, item 10: no feudo recém-fundado o painel é longo e só repete obras trancadas, e quem chega procura o que fazer).
  - **Sem a Torre:** a frase da névoa (`threat.text`), com o olho fechado; o que a Torre daria (`watchtower.next`), o custo e o prazo da obra e o botão "Construir Torre de Vigia" na mesma caixa; e a defesa (`defense.text`), com a obra da Paliçada ao lado. Nenhum número, nenhuma barra, nenhuma origem, nenhuma chance: nada disso chegou. `watchtower.text` no nível 0 repete a névoa e só entra na explicação da linha da árvore.
  - **Com a Torre:** `threat.text` ("Ameaça 46 de 100.") com a barra (`<progress>`, de zero a `max`, com rótulo); a tendência (`trend`), com seta, verbo e a contagem regressiva de `nextRiseInSeconds`; as origens, uma por linha (`sources`); "O que ronda o feudo:" com os tiles e se estão ativos, por extenso: é a pergunta da névoa, agora com resposta; o que os vigias avistam; a defesa, com a obra da Paliçada; e por fim o que a Torre faz (`watchtower.text`), o que o nível seguinte acrescenta e a obra dele.
  - **A incursão à vista** (`incoming`): um aviso com ícone próprio (`megaphone`), a frase do servidor (que no nível 2 da Torre diz o tamanho) e a contagem de `inSeconds`. Só a frase é região viva; a contagem muda a cada segundo e fica fora dela. Sem incursão: "Os vigias não avistam nenhuma incursão agora." O que o aviso traz além disso está em "Incursões, Paliçada e feridos".
- **A obra da Torre** (`watchtowerWork`, a partir de `constructions`): na lista do que pode ser construído (o botão, com o custo de `available[]`; bloqueada, desabilitado, com o motivo do servidor em uma linha própria, com cadeado; planejada, com a espera do servidor); em uma fila ("Torre de Vigia → Nv1 em obras: termina em 11:42. Até lá, ninguém vê.", sem botão); ou sem obra a ordenar (o teto desta versão: a frase do servidor diz por quê). O botão chama `lords.build` com `watchtower.building`: construir e melhorar são a mesma ordem, `startConstruction`.
- **O nome da Torre nunca é escrito no app**: vem de `constructions.available[].label` ou da fila. É um texto de `@lotg/content`, e `bundle.test.ts` barra frases do conteúdo no pacote.
- **Árvore** (`ui/treeModel.ts`): a linha "Ameaça", depois da Moral e antes da Lareira. Com a Torre, "46 · Covil de Lobos" (o número e os tiles ativos) e o olho aberto; com incursão à vista, "46 · ⚠ Lobos em 16 min". Sem ela, "desconhecida · sem Torre de Vigia" (ou "… em obras") e o olho fechado. A explicação é a do painel, uma frase por linha (`threatLines`). O clique só navega. Sem a Torre, e com a obra liberada, a linha ganha o botão "Construir" (`lords.threatBuild`), com o nome da obra no rótulo (`TreeNode.actionLabels`) e o custo na dica; `lords.build` reconhece a linha `threat` e ordena a obra que a linha oferece, sem abrir a lista. Com a obra travada não há botão: a explicação diz o motivo. Com a Torre de pé, o botão passa a ser o da Paliçada (ver "Incursões, Paliçada e feridos").
- **A Torre na lista de obras** (`ConstructionsPanel.tsx`) não tem nada de próprio: entra em "Construir" (nível 0) com `effect` ao lado do custo, travada com o motivo até o Salão chegar ao nível 2; erguida, passa a "Melhorar"; no nível 5 sai da lista.
- **O relato dos vigias** (`threatRose`, em `notifications/policy.ts`): a Ameaça cruzou uma marca. Só chega a quem tem a Torre. Avisa no nível "Essenciais", sem o tom de alarme (nada se perdeu: é hora de se preparar), com o olho da Ameaça e a frase da Crônica; com pouco espaço fica junto das cartas novas e das viradas de estação, atrás dos alarmes. "Ver" leva ao Feudo. Um relato novo (outra marca, ou os uivos) toma o lugar do que está na tela: "A Ameaça chegou a 40" não fica ao lado de "chegou a 70" (`controller.watchToast`). É linha da Crônica recente. No Relatório de Retorno não entra em bloco nenhum: fica em "A Crônica da ausência" (as incursões e o lugar delas no relatório são de V2E-T3).
- **Cache**: `threat` é obrigatório no schema; a visão guardada pela versão anterior é descartada sem mexer em `VIEW_FORMAT`. Uma visão sem Torre que trouxesse o número também não passa: a forma da névoa é fechada.

## Incursões, Paliçada e feridos (GDD §8.2 e §12.3)

**R1:** a Paliçada que segura resolve a incursão sem batalha. O app exibe o recuo
pela frase de `raidRepelled`, sem inventar relatório, baixas ou aprendizado da
Horda. O Cerco continua sendo batalha sempre; seus relatos e decisões seguem o
painel próprio. A regra e os testes por nível/tamanho estão no motor.

É a primeira vez que o mundo faz algo contra o feudo, e a regra é a do GDD §12.3: a derrota custa pouco e ensina a Paliçada. Tudo vem pronto do servidor: a chance de uma incursão, o que cada tamanho de ataque custa, o aviso dos vigias com o que o ataque que vem custa e o que a Paliçada faz a ele, os feridos com o prazo para sararem, e as frases da Crônica, que contam como o bando chegou, o que levou e o que o teria detido. O app não conhece o estrago de um ataque, a antecedência do aviso, o que cada nível da Paliçada segura nem quanto dura um ferimento.

- **A defesa, com a obra ao lado** (`Defense`, em `components/ThreatPanel.tsx`): o que protege o feudo hoje (`defense.text`), o que a próxima obra da Paliçada passa a segurar (`defense.next`), o custo e o prazo dela e o botão "Construir Paliçada" ou "Melhorar Paliçada" (`lords.build` com `defense.building`). Travada, o botão fica desabilitado, com o motivo do servidor (antes do Salão Nv3, o do Salão); em obras, a contagem toma o lugar do botão; no teto (Baluarte Nv6) não há nova melhoria. Muralha de Pedra e Baluarte já existem na v0.4; vida por ala e reparo vêm da visão. A Paliçada é conhecida com ou sem Torre: a caixa aparece nos dois casos.
- **A ordem do painel segue o que o jogador pode fazer.** Sem a Torre: a névoa, a Torre (a saída dela) e a defesa. Com a Torre: o número, a tendência, as origens, o que os vigias avistam, a defesa (é o que muda o desfecho de um ataque) e por fim a Torre.
- **A chance e o custo de um ataque** (só com a Torre): a regra das incursões em uma frase (`raidRisk`: a chance da próxima virada, o prazo até a chegada, o tamanho que a Ameaça traz e a queda), logo abaixo do que os vigias avistam; e, na caixa da defesa, o que cada tamanho custa a um feudo sem defesa (`raidCosts`, uma linha cada): o preço de não ter a Paliçada fica ao lado do preço dela.
- **A incursão à vista** (`incoming`): o aviso com o ícone da incursão (`megaphone`), a frase dos vigias e a contagem de `inSeconds`; o que este ataque custa (`costText`, com os números do estoque de hoje quando a Torre diz o tamanho) e, com o escudo, o que a Paliçada faz a ele (`defenseText`). A caixa da defesa vem logo abaixo: com a obra liberada, o prazo dela fica ao lado do prazo do ataque ("A obra leva 10 min; o ataque chega em 15:40.", `palisadeRace`). O app só põe os dois números lado a lado; **se dá tempo, quem diz é o servidor**, em `defenseText`, assim que a obra começa ("que fica pronta a tempo", "só termina depois dele"). Com o aviso à vista, a lista do que cada tamanho custa sai: o custo deste ataque já está dito.
- **A Paliçada na lista de obras** (`ConstructionsPanel.tsx`) não tem nada de próprio: entra em "Construir" com o que ela segura ao lado do custo (`effect`), travada com o motivo até o Salão chegar ao nível 3; erguida, passa a "Melhorar"; no nível 6 sai da lista.
- **Árvore**: o botão da linha "Ameaça" ordena a obra que responde a ela (`threatRowWork`, em `ui/threat.ts`): sem a Torre, a Torre; com ela (ou enquanto a obra dela não pode começar), a Paliçada. O botão diz "Construir" ou "Melhorar", com o nome da obra no rótulo e o custo na dica. A linha do feudo ganha "· incursão a caminho". A explicação da linha "Ameaça" traz a chance, o custo e a defesa, frase a frase (`threatLines`).
- **Feridos** (`population.injured`, `secondsToNextRecovery`, `injuredNote`, `workers[].injured`): moram e comem, mas não trabalham nem estão livres, e por isso ficam fora das duas contas ("Trabalhadores (10/12)", `employed`, em `ui/workers.ts`). No cabeçalho, "Feridos 2 (o próximo sara em 19:42)", com ícone próprio (`pulse`) e a frase do servidor como explicação; no painel dos trabalhadores, a mesma frase à vista e a marca em cada ofício de onde alguém saiu ("1 ferido: volta a este ofício quando sarar."); na árvore, "10/12 alocados · 0 livres · 2 feridos" e "· 1 ferido" no edifício; na lista "Alocar trabalhadores", as mesmas contagens. A moral leva o termo "Incursão sofrida" pelo mecanismo que já existia (termos e efeitos passageiros).
- **A leitura seguinte acontece quando a incursão chega e quando o próximo ferido sara** (`nextPollMs`, em `game/gameSession.ts`): o desfecho e a volta ao ofício aparecem na hora.
- **Avisos** (`notifications/policy.ts`): o alarme dos vigias (`raidAnnounced`) e o ataque sofrido (`raidSuffered`) são alarmes, no nível "Essenciais", com tom de aviso e o ícone da incursão. O alarme diz também quando o ataque chega, com a hora do relógio, o que ele custa e o que a Paliçada faz a ele (`raidAhead`, da visão); sai de cena quando o ataque chega (`raidToast`, no controlador), e nem aparece se a visão já não traz a incursão. O ataque sofrido diz quem ficou ferido e quando sara (`raidAftermath`). O ataque que a paliçada deteve (`raidRepelled`) é o alívio: mesmo nível, sem alarme, com o escudo. Os uivos (`wolvesHowl`) são um prenúncio: nível "Essenciais", sem alarme, só com a frase da Crônica (nenhum prazo, número ou tamanho), com o olho aberto ou fechado conforme o feudo tenha vigias. Quem se fere e quem sara não vira aviso: o ataque já contou, e o painel mostra. O alarme de uma incursão que o mesmo lote de eventos já traz resolvida não sai.
- **Barra de status e título da aba**: `$(megaphone) Lobos em 16 min` passa na frente de tudo, menos da falta de ligação. É o único assunto com prazo curto que se resolve sozinho (no máximo a antecedência da Torre), e foi para vê-lo antes que o jogador a ergueu; uma carta espera um dia, e a fome e o frio duram horas e têm o aviso deles no alto das abas. Não leva o destaque de alarme: a mesma linha anuncia o ataque que a Paliçada vai segurar, e o app não sabe qual é qual; a explicação traz o custo e a defesa. O clique leva ao feudo.
- **"Antes de partir"**: a incursão à vista abre a lista, com o aviso, o prazo e `defenseText`, e o botão da defesa (`defenseCommand`, em `game/beforeLeaving.ts`): a obra da Paliçada quando ela pode começar; senão (em obras, travada pelo Salão ou por recurso, no teto), "Ver a defesa", que leva ao painel onde estão o custo e o motivo. O botão nunca ordena a Torre de Vigia (ADR 0016, item 9): ela não segura ataque nenhum, e a obra dela gastaria a madeira que falta à Paliçada. Sem incursão à vista, a Ameaça que pode marcar uma na ausência também entra, logo no começo (`threatItem`): com a Torre, a chance acima de zero e a Paliçada abaixo do teto (`defense.next` não nulo), "Ameaça 85 de 100. A próxima virada do dia, em 40 min, tem 50% de chance de marcar uma incursão." e `defense.text`, com o mesmo botão da defesa; alerta sem Paliçada, informação com uma que segura parte dos ataques. Sem a Torre não há item: a lista não conta o que a névoa esconde. Antes disso, a aba Hoje dizia "O feudo está preparado para a sua ausência" com a Ameaça em 85 e nenhuma Paliçada.
- **"Ver a defesa" chega ao painel.** O painel da Ameaça fica abaixo da dobra da aba Feudo. `lords.openPanel` com o argumento `threat` (`THREAT_SECTION`, em `ui/threat.ts`) abre a aba e leva a página e o foco ao título do painel (`CommandEnv.reveal`, que `main.tsx` implementa com `scrollIntoView` e `focus` no quadro seguinte ao do desenho). O título vai ao alto da área da aba, logo abaixo do cabeçalho preso (`revealBelowHeader`), e não ao meio: o aviso da incursão e a obra da Paliçada, que vêm depois dele, ficam à vista, longe do canto de baixo onde ficam os avisos. E **seguir um aviso do jogo ("Ver", "Decidir") recolhe todos os avisos do jogo**, como "Silenciar 2h", sem silenciar os seguintes: um aviso com botões não some sozinho, e os que sobrassem ficariam por cima da coluna do painel. O que eles diziam continua no jogo (a Crônica recente, o contador de decisões, "Antes de partir", a barra de status). Usam esse caminho o botão "Ver a defesa" (em "Antes de partir" e no Relatório de Retorno), o clique na barra de status com uma incursão à vista e o "Ver" dos avisos que vêm da mata (uivos, relato dos vigias, alarme e desfecho). A linha "Ameaça" da árvore continua só navegando, com o foco na árvore: quem anda por ela com as setas não é levado embora.
- **Relatório de Retorno** (critério 4 do GDD §16.2): a incursão sofrida entra em "O que exigiu um preço", com a frase da Crônica (o que foi levado, quem se feriu, o que a teria detido) e o botão da defesa, refeito com a visão de agora; a que a paliçada deteve entra em "O feudo prosperou", sem botão; os feridos que sararam entram somados em "O feudo prosperou". A conta dos estoques ganha a coluna **Levado** (`resources[].raided`, a soma de `raided_<recurso>` dos eventos), só quando alguma incursão levou algo, e continua fechando: antes + produção − gasto + recebido − perdido − levado = agora. `produced` soma de volta o que foi levado: os lobos não comem a produção sem a tabela mostrar as duas coisas. `counts.raidsSuffered`, `raidsRepelled`, `villagersInjured` e `villagersRecovered` contam os eventos.
- **Sem a Torre nada disso existe antes do ataque**: a visão não traz incursão, chance nem custo, e o app não inventa nenhum. O jogador sem Torre fica sabendo pelos uivos (sem informação) e pelo ataque, cuja frase diz "sem que ninguém os visse vir" e aponta a paliçada.
- **Cache**: os campos novos de `population`, `workers[]` e `threat` são obrigatórios no schema; a visão guardada pela versão anterior é descartada sem mexer em `VIEW_FORMAT`.
- **O que não foi feito aqui:** a Ameaça não entra no cabeçalho como número (a incursão à vista tem a barra de status, a árvore, o aviso e "Antes de partir"); não há aviso no alto das abas para a incursão, como há para a fome e o frio.

## Objetivos do Senhor (GDD §12.2)

Os objetivos são o tutorial vivo: cada um aponta uma ferramenta no momento em que ela resolve um problema. Tudo vem pronto em `objectives[]` do `ViewState`: a ação (`title`), o porquê (`hint`), a recompensa (`reward`, a de moral já com o prazo em dias de jogo e no relógio de quem joga), o progresso, **o que falta agora** (`missing`) e onde o objetivo se cumpre (`target`). O app não conhece objetivo nenhum pelo id, a ordem da sequência, quantos ficam em aberto nem quantos ainda vêm. As frases de ligação e a escolha do comando ficam em `ui/objectives.ts`.

- **Três lugares, o mesmo desenho.** O painel "Objetivos" da aba Feudo (`components/ObjectivesPanel.tsx`), a seção "Objetivos" da aba Hoje, logo depois de "Antes de partir" (o mesmo componente, com `brief`), e o grupo "Objetivos" da árvore, o último do feudo. Em todos, só os objetivos em aberto ganham linha (o servidor nunca manda mais de três).
- **Cada objetivo em aberto** diz a ação, o progresso quando ele se cumpre aos poucos ("(1/3)"; "0/1" não aparece), o porquê, a recompensa e, na linha de baixo, o que falta: a frase do servidor, com o relógio de quem espera. Quando `missing` é nulo, só falta uma ordem: a linha diz "Só falta a sua ordem." ou, se a ordem é uma obra, "Pode começar agora: 80 madeira, 20 pedra · 4 min.", com a seta. O custo fica ao lado do prêmio antes do clique.
- **O botão leva até lá** (`objectiveAction`, pelo `target`): trabalhadores → "Alocar na Fazenda" (`lords.allocateWorkers`, com a prévia do que rende); edifício → "Construir Torre de Vigia" ou "Melhorar Habitações" (`lords.build`) quando a obra pode começar, "Alocar na Serraria" quando ela para por um recurso que ninguém produz e há gente livre (a linha ganha "Ninguém trabalha na Serraria."), "Ver as obras" quando está travada por outro motivo (leva a página e o foco ao painel das construções, onde estão o custo e "Planejar"), e nenhum botão com a obra em curso; recrutamento → "Recrutar aldeões" (`lords.recruit`), a menos que os que já estão a caminho bastem; conselho → "Decidir no Conselho" com carta à espera, "Ver o Conselho" sem nenhuma; planejadas → "Ligar o início automático" quando há uma planejada à espera de ordem, senão "Planejar obras"; estação → sem botão, porque atravessar o inverno é esperar. O nome dos edifícios vem da visão (`constructions.available[].label`, `workers[].label`).
- **O diálogo abre com o número que o objetivo pede** (`suggestedWorkers`, `suggestedRecruits`): dois na Fazenda, três recrutas; no ofício vazio, um.
- **O objetivo que se cumpre à vista** vira um bilhete lacrado com o prêmio (`ObjectiveCheer.tsx`), até o próximo se cumprir. Na aba Feudo em duas colunas, com objetivo em aberto, o painel abre a coluna das Construções.
- **O botão é descrito pelo objetivo inteiro** (`aria-describedby`): pode haver dois "Ver as obras" na mesma lista. Sem ligação, os botões que dão ordens ficam desabilitados; os que só navegam (`lords.openPanel`) continuam.
- **Os cumpridos** ficam recolhidos no painel do feudo ("Cumpridos (4)", um `<details>` que abre com `Enter`), com o porquê e a recompensa de cada um. Na aba Hoje viram uma contagem ("4 já cumpridos.") e o botão "Ver todos", que leva à lista do feudo.
- **Sem objetivo em aberto** a frase é "Nenhum objetivo em aberto agora: o que havia a cumprir está cumprido." Vale para o fim da sequência e para a leitura em que os objetivos seguintes ainda não foram revelados (uma partida que acaba de chegar de outra versão): a visão não diz quantos vêm, e a tela não promete nem lamenta.
- **Árvore** (`ui/treeModel.ts`): "Objetivos · 3 em aberto · 4 cumpridos", aberto, com uma linha por objetivo em aberto ("Recrute 3 aldeões · 1/3 · +40 comida"). A explicação da linha é o porquê, a recompensa e o que falta; a do grupo, os títulos dos cumpridos. O clique só navega. O botão da linha é o mesmo do painel, com a palavra curta ("Alocar", "Construir", "Ver") e, na dica, o custo da obra. É a linha que traz o botão (`TreeNode.action`, com o comando e o argumento), e não o tipo dela: `rowActions` (`workbench/Tree.tsx`) o devolve como veio, e o comando recebe o argumento declarado em vez da linha. Sem ligação, os botões da árvore ficam todos desabilitados, como os das outras linhas; o clique na linha continua navegando.
- **`lords.openPanel` com `objectives` ou `constructions`** (`OBJECTIVES_SECTION` e `CONSTRUCTIONS_SECTION`) abre a aba Feudo e leva a página e o foco ao título do painel, como já fazia com a Ameaça. Os dois títulos recebem foco (`tabindex="-1"`).
- **A recompensa de moral** não muda a moral na hora: entra como efeito passageiro na conta da próxima virada do dia, com o nome que o servidor deu ("O Senhor ouviu o Conselho", "Inverno sem frio"), e aparece no painel "Moral" pelo mecanismo que já existia (termos e "Passageiro: …").
- **Avisos** (`notifications/policy.ts`): `objectiveCompleted` continua no nível "Todos", agora com o visto (`pass`), e "Ver" leva à lista dos objetivos, onde os seguintes acabaram de aparecer. **Vários objetivos cumpridos no mesmo lote são um aviso só** (`objectivesCompleted`, em `ui/objectives.ts`): "3 objetivos cumpridos.", com uma linha para cada um e a recompensa como a visão a diz. Acontece quando o que o feudo já tinha feito conta de uma vez (o objetivo aparece já cumprido, e concluir um revela o seguinte). O lote gasta um dos três avisos da hora e conta como uma novidade.
- **Relatório de Retorno**: um objetivo cumprido na ausência fica com a frase da Crônica, em "O feudo prosperou"; dois ou mais saem em **uma linha**, onde o primeiro aconteceu: "2 objetivos cumpridos. Construa o Celeiro ou o Armazém: +60 madeira. Construa a Torre de Vigia: +40 pedra." A conta dos estoques, a contagem (`counts.objectivesCompleted`) e "A Crônica da ausência" continuam com cada um. O objetivo que a visão não traz (pelo `data.objective` do evento) fica com a frase da Crônica.
- **Cache**: `missing` e `target` são obrigatórios no schema; a visão guardada pela versão anterior é descartada sem mexer em `VIEW_FORMAT`.

## Relatório de Retorno em três blocos e "Sua escolha voltou" (GDD §2.3; roadmap da v0.2, V2D-T4)

É o momento em que o jogo fala com quem voltou: em uma leitura, o saldo da ausência e uma ação. Nenhuma regra de jogo: `buildReturnReport` (`game/returnReport.ts`, função pura) só agrupa os eventos que o servidor mandou e a visão de agora.

- **Os blocos** (`ReturnReport.blocks`, `packages/protocol/src/report.ts`): cada item é `{ text, topic?, severity?, action? }`, com a ação `{ command, arg?, label }` (um comando de `palette/commands.ts`).
  - **O feudo prosperou:** obras concluídas e edifícios erguidos, planejadas que começaram sozinhas, recrutas e colonos (somados, uma linha cada), ofícios dominados, objetivos cumpridos (vários, em uma linha só: ver "Objetivos do Senhor"), a fome e o frio que acabaram, a moral que subiu de faixa, e o efeito escondido de uma carta que não tirou nada (mesmo que o depósito tenha cortado parte do ganho). Sem botão: boa notícia não pede ação.
  - **O que exigiu um preço:** a fome e o frio que começaram (os que já vinham de antes e não pararam ganham uma linha sem número: "A fome continuou durante toda a sua ausência."), quem desertou e quem partiu (somados), a moral que desceu de faixa, as cartas que o conselho decidiu sozinho (a frase diz o que ele fez), o efeito escondido que cobrou algo (`spent_*` ou moral negativa no evento; a parte de um ganho que o depósito cortou, `lost_*`, não faz da boa notícia um preço: ela sai na linha do depósito), e o que foi ao chão, uma linha por depósito ("Despensa sem espaço: 120 de comida foram ao chão.", com o número da coluna Perdido). **Cada item tem a próxima ação** (`costAction`): a de "Antes de partir" para o mesmo assunto, se ele ainda pede preparo; senão, o caminho que evita a próxima (a Fazenda, a Serraria, a obra do depósito, a conta da moral, a mesa do conselho).
  - **Você ainda pode decidir:** as cartas à espera, com o prazo e, na continuação, a frase do servidor que lembra a escolha (`followsFrom.text`); depois as obras que não começam sozinhas e os aldeões livres, nas frases e com os botões de "Antes de partir" (`pendingItems`).
- **O que se repete vira soma** (`repeatedItems`, V7E): do terceiro acontecimento igual em diante (ataque sofrido ou contido, carta decidida pelo conselho, ofício dominado, faixa da moral, golpe na muralha) sai uma linha com o total dos eventos, e a batalha de um ataque sem baixa nossa não ganha linha própria. Três dias fora davam 35 caixas. Cada caso continua, com a data, na Crônica da ausência.
- **O urgente abre a aba** ("Não pode esperar", V7E): com o relatório à vista, os itens `danger` de "Antes de partir" vêm antes dele. A legenda da tabela de estoques fica recolhida em "Como ler esta conta".
- **A ordem** dentro de cada bloco é a dos acontecimentos; o que é soma fica onde aconteceu o primeiro, e a Queda vem na frente de tudo. O que não é desfecho (viradas de estação, abertura de ano, ordens dadas em outro navegador, cartas que chegaram) fica fora dos blocos e continua em "A Crônica da ausência", recolhida abaixo da tabela (`<details>`), com todas as linhas.
- **O que é da ausência fica; o que é de agora acompanha o feudo.** O relatório guarda os blocos do instante em que foi montado, e a aba os desenha com `currentBlocks(report, view, elapsed)`: os dois primeiros não mudam, mas os botões das perdas e o terceiro bloco são refeitos com a visão de agora. A carta respondida sai da lista, o prazo desce com o relógio da página, e "Construir Celeiro" vira "Ver os depósitos" quando a obra começa.
- **Na aba Hoje** (`components/Today.tsx`): o tempo fora, a moral, os três blocos (cada um com título, ícone e contagem; vazio, diz o que não houve), a conta dos estoques, a Crônica da ausência e "Marcar como lido". O item que pede ação tem o desenho dos de "Antes de partir" (ícone e palavra da urgência, frase, botão ao lado; abaixo, em tela estreita), e o botão é descrito pela frase (`aria-describedby`): há mais de um "Decidir" na mesma lista. Sem ligação, os botões que dão ordens ficam desabilitados.
- **A aba que ficou aberta** (`gameSession.ts`, V2D-T4.4): sair de vista começa a contar uma ausência (`Away`: o instante, a visão que correspondia ao cursor e os eventos que chegarem em segundo plano). Na volta, com 4 horas ou mais fora de vista, ela vira Relatório de Retorno (`onReturnWhileOpen`); o app **não troca de aba debaixo do cursor**: um aviso diz "Você esteve fora por 5 horas. O Relatório de Retorno espera na aba Hoje.", com "Ver" (no modo discreto, só a marca na aba). A ausência vai para o cache (`away`), porque o navegador pode descartar a aba em segundo plano e recarregá-la na volta: aí o relatório sai como o de qualquer reabertura, contado desde que a aba saiu de vista. Se outra aba do mesmo navegador esteve à vista nesse meio-tempo (`attendedAt`, gravado por quem está à vista), o jogador não esteve fora, e não há relatório. **Limite:** a aba que ficou **à vista** o tempo todo (em um segundo monitor, a noite inteira) não tem como saber que o jogador saiu, e não recebe relatório.
- **Sem duplicar:** os eventos chegam pelo cursor (`GET /events?after=`), paginados até o fim, e cada um é entregue uma vez; a reconexão retoma do cursor, e o relatório só sai depois de uma leitura inteira.
- **"Sua escolha voltou" na Crônica** (`tabs/Chronicle.tsx`, `tabs/markdown.ts`): o servidor põe, no Markdown, um item recuado sob a linha de uma carta que continua outra, citando a linha do desfecho anterior: `  - Sua escolha voltou: “No 4º dia da Primavera, o senhor…”` (ou "A decisão do conselho voltou", quando quem escolheu foi o conselho). A ligação fica **em texto**: vale no arquivo baixado. `parseChronicle` lê a nota (`ChronicleLine.echo`) e acha a linha citada pela frase, a mais recente antes dela; a aba mostra a citação logo abaixo da continuação, e o botão leva o foco e a página à linha da escolha (cada linha tem a âncora `cronica-<n>`). Não é um link de endereço: o `#` da página é das abas.

## Cache e versões

O cache de cada partida (`lords.cache:<servidor>:<conta>:<partida>`) guarda `version`, que é `CACHE_VERSION` de `game/gameSession.ts`: o protocolo e o formato da visão (`VIEW_FORMAT`). Ao abrir, a visão só é exibida se a marca for a desta versão **e** a visão passar no `ViewStateSchema`; senão ela é descartada, e o cursor dos eventos e o instante da última visita são mantidos. Sem o cursor, a partida inteira voltaria como novidade. Com o instante, quem volta 4 h ou mais depois de uma atualização do jogo é tratado como em qualquer ausência longa: abre na aba Hoje, os eventos da ausência não viram avisos avulsos, e o Relatório de Retorno sai sem a tabela de estoques (não há visão antiga a comparar), dizendo por quê. A primeira leitura do servidor grava por cima. Suba `VIEW_FORMAT` quando um campo do `ViewState` mudar de sentido sem mudar de forma; mudança de forma o schema já pega, e mudança de protocolo muda a marca sozinha. Foi o caso das filas de obras e das planejadas automáticas (V2C-T5): os campos novos são obrigatórios no schema, e a visão guardada pela versão anterior é descartada sem mexer em `VIEW_FORMAT`.

**A visão e o cursor andam juntos.** O Relatório de Retorno compara a visão guardada com a de agora e soma os totais dos eventos desde o cursor (`lastSeq`): se a visão guardada já trouxesse o efeito de um evento que o cursor ainda não passou, o custo de uma obra sairia do estoque e entraria de novo como gasto. A visão chega antes dos eventos em dois lugares, e os dois cuidam disso (`game/gameSession.ts`):

- **Na resposta de uma ordem** (`adopt`), os eventos que levaram o mundo até aquela visão vêm no corpo. Quando começam logo depois do cursor, são entregues dali mesmo e o cursor anda com a visão, na mesma gravação: dar a ordem e fechar a aba deixa um cache coerente.
- **Na leitura do ciclo** (`pull`), e na resposta de uma ordem com um salto no cursor (outra aba ou o servidor agiram antes), a visão nova é gravada para o modo sem ligação com a que corresponde ao cursor ao lado, em `behind` (`null` se não há nenhuma). Lidos os eventos, `behind` some. Ao abrir, o relatório parte de `behind` quando ele existe; com `behind` nulo, sai sem a tabela de estoques.

Uma página de eventos que falha não leva as anteriores: o cursor já andou por elas, e os eventos delas são entregues antes de o erro subir.

O cache também guarda, enquanto a aba está fora de vista, a ausência em curso (`away`) e, sempre que uma aba à vista grava, o instante disso (`attendedAt`): é o que decide o Relatório de Retorno de uma aba que ficou aberta (ver a seção dele). Os dois são opcionais e não mexem na marca de versão; um `away` que não tenha a forma certa é ignorado.

## O que é próprio do navegador

- **Credenciais e cache** ficam no `localStorage` (chaves `lords.*`). O que as protege é a política de conteúdo de `index.html`: só arquivos da própria origem, nenhum script ou estilo embutido. Por isso não há `style="…"` em componente nenhum. No servidor de desenvolvimento a política é afrouxada para o Vite injetar estilos (`vite.config.ts`).
- **Várias abas** dividem o mesmo refresh token, que só vale uma vez. A renovação acontece dentro de `navigator.locks.request('lords.refresh')`; a aba que recebe o lock espera a gravação da outra chegar (`storageSettle`) e relê os tokens antes de decidir renovar. Sair, excluir ou perder a sessão em uma aba leva todas às boas-vindas.
- **Atalhos**: `Ctrl+Shift+P` e `Ctrl+P` são do navegador. A paleta abre com `F1` e `Ctrl+K`.
- **Nada chega com a aba fechada.** Com ela em segundo plano, o título conta as novidades e repete o assunto da barra de status; notificações do navegador só se o jogador ligar nas preferências, e a permissão só é pedida nessa hora.
- **Estado restaurado antes do primeiro desenho** (`main.tsx`): quem recarrega a página vê o feudo direto do cache, sem passar pelas boas-vindas.
- **A bancada ouve desde o primeiro desenho.** `useController` e o `DialogHost` assinam as mudanças com `useLayoutEffect`. Com `useEffect` a assinatura só existiria depois do próximo quadro, e o que mudasse nesse intervalo (a resposta de `/version`, um `F1` logo ao abrir a página) não redesenharia nada: a paleta ficava aberta sem aparecer e o texto digitado caía no campo das boas-vindas.

## No celular (0.6.2)

- **Rolagem por aba** (`workbench/scrollMemory.ts`): todas dividem a mesma área. A aba nova abre no alto e a visitada volta onde ficou; outra partida ou outro relatório começam do alto. Quem leva a uma seção (`reveal`) rola depois e prevalece.
- **Avisos** (`notifications/Toasts.tsx`): dois abertos (`openToasts`) e, até 720 px, um, com a conta dos que esperam. A ordem é a de `frontToast`: a resposta ao jogador, o alarme do feudo, as outras notícias e, por fim, o recado sem pressa. O acontecimento do feudo sai sozinho depois de 45 s **com a página à vista**, em qualquer largura; o "Tentar de novo" espera o jogador e é o último a ceder a vez entre os quatro guardados.
- **Recado sem pressa** (`Toast.calm`, `notifications/PageNotice.tsx`): só o "Proteja seu reino", hoje. Até 720 px de largura ou 500 px de altura (o celular deitado), ele sai do canto e ocupa lugar no alto da aba, rolando com ela. Ao sair, o foco passa à aba aberta.
- **Toque** (`@media (pointer: coarse)`, no fim de `workbench.css`, e `useTouch`): alvos de 44 px. O link em linha cresce por fora da letra. Botão novo de uma letra ou de um ícone precisa de `min-width` ali: a medida não vale para todos porque cortaria palavras em fila apertada.
- **Tabela larga** (`.table-box`): quem manda é a largura do painel (`@container`). A linha vira ficha, com `data-label` e os papéis (`role`) escritos.
- **Feudo em uma coluna:** os Objetivos em aberto vêm depois dos Recursos, no próprio documento.
- **Primeiro dia** (`isLearning`, em `ui/objectives.ts`): os objetivos vêm antes de "Antes de partir", que não repete o que eles pedem; o relatório vazio e o Renome esperam.
- `tests/e2e/32-celular.spec.ts` cobra tudo isso com toque, a 390 × 844.

## Limites conhecidos

- O vínculo GitHub só foi exercitado com um GitHub simulado. O fluxo real depende de um OAuth App com *device flow* e do `GITHUB_CLIENT_ID` no servidor; sem ele o app esconde os botões. Na v0.1 o vínculo fica desligado em produção, por decisão do autor ([ADR 0010](../../docs/decisions/0010-version-informa-o-que-esta-ligado.md)).
- Testado só em Chromium. Firefox e Safari não foram abertos, e nenhum leitor de tela foi usado: o que há é o padrão ARIA conferido por papel e nome nos testes.
- A conferência da negociação e do envio de uma caravana (o recurso, a quantidade, a escolta marcada) é estado da tela e só tem teste de unidade do que o painel desenha parado e do que o comando manda; o clique e o dia que vira com a conferência aberta são dos testes em navegador. Firefox, Safari e leitor de tela não foram usados.
- A montagem de um envio (quem está marcado e a Postura) é estado da tela e não tem teste de unidade do clique, só do que o botão manda (`sendArg`) e do que já vem marcado; o clique é dos testes em navegador.
- Um `<details>` aberto pelo jogador pode fechar quando a lista de heróis que pode partir muda (a montagem é refeita do zero): não foi medido se isso incomoda.
- A espera de `storageSettle` é uma proteção contra a leitura atrasada do `localStorage` entre processos do navegador; a corrida em si não foi reproduzida nos testes.
- Nome e ícone são provisórios. O texto de privacidade foi aprovado pelo autor em 2026-10-01.

## A muralha, os presságios e a incursão (V4E-T4)

O painel da Ameaça (aba Feudo) tem, logo abaixo da defesa, a caixa da muralha (`components/WallPanel.tsx`, só com Paliçada de pé): o nível, a vida de cada ala (`threat.defense.wall.hpText`, em frase), o que a Torre dispara (`tower.damageText`) e o reparo **em duas etapas**: "Reparar a muralha…" mostra o custo e o prazo da visão (`repairOffer.text`) e "Confirmar o reparo" manda `lords.repairWall { confirmed: true }`. A conferência vale para o custo e o prazo que o jogador viu: se qualquer um muda, ela fecha e pede nova conferência; com o reparo em curso, a contagem toma o lugar do botão. Pela paleta, `lords.repairWall` confirma com a mesma frase e lê a oferta de novo depois do diálogo (`controller.repairWall`, trava `wall`). O aviso da incursão traz `compositionText` quando os vigias leem o exército. A aba Exército lista os presságios (`components/OmensPanel.tsx`, `army.omens`; a onda pode ser `null` quando o presságio é vago). O Retorno tem `wallDamaged` (preço, com "Reparar…" quando a visão ainda tem vida a refazer), `wallRepaired` e `omenSeen`; "Antes de partir" tem o item "Reparar…" e, com uma incursão à vista e soldados sem Defesa ativa, o aviso de perigo com "Ativar uma formação". Presságio, batalha e muralha avisam só em "Todas".

A Hora da Vigília e o fuso IANA das Preferências também são enviados ao feudo
aberto pela ordem `setVigilHour`; sem feudo, ficam como padrão de criação. A
tela exibe a hora confirmada e a explicação/aviso de fuso do `ViewState`. Uma
mudança só vale para acontecimentos ainda não marcados, sem ajuste automático
de horário de verão.

## O Cerco na bancada (V4G-T4, protocolo 4)

O painel **Cerco do Inverno** abre a aba Exército, mesmo sem Quartel: só lê `siege`,
`pendingDecisions`, a oferta pública da muralha e os efeitos atuais da moral. O Plano tem uma
formação por onda, com **Defesa ativa** como padrão; mudar o seletor não envia ordem, e
**Salvar onda N** confirma a escolha. Presságios são somente as frases públicas de cada onda.
O progresso distingue próxima onda, ondas enfrentadas e as que não ocorreram após a Queda;
não deduz composição nem resultado individual.

Entre ondas, o prazo real da visão desce com o relógio da página: **“A onda seguinte chega
em…”**. **Trocar formação…** abre a lista com a opção atual marcada. **Reparar agora…** mostra
pedra e ouro antes de confirmar; usa o orçamento público da muralha (o motor usa a mesma
cotação para os dois reparos), sem anunciar o prazo do reparo comum. A visão é relida depois
dos diálogos; custo, plano ou decisão alterados invalidam a conferência. Sem ligação, com
ordem a caminho ou prazo encerrado, os botões de ordem ficam desabilitados.

`lords.setBattlePlan`, `lords.swapWaveFormation` e `lords.emergencyRepair` passam por
`controller.prepare`/`guildOrder`. As travas são por onda do Plano, troca e muralha. Uma
retentativa usa o mesmo `commandId` e payload; também confere se ainda é a mesma decisão e,
no reparo, o mesmo orçamento. Troca e reparo enviam `wave` da decisão conferida; o motor
recusa a ordem se essa onda já passou, inclusive no instante exato dela. Os reparos comum e de
emergência disputam a mesma intenção. O foco de navegação vai ao título; os diálogos usam o
foco e o teclado já existentes na bancada (`useLayoutEffect`).

A barra e o título anunciam o Cerco marcado; uma decisão mostra a onda e o prazo e leva
direto ao painel. Incursão iminente, fome/frio e soldo mantêm sua prioridade; a onda próxima
divide a barra com esses alarmes. A árvore tem o Cerco e suas ondas. A decisão vem no topo de
“Antes de partir” e do terceiro bloco do Retorno; ondas sem escolha explícita lembram o Plano.
Avisos de Cerco/onda/resultado são essenciais, respeitam silêncio e modo discreto; a onda já
contada como decisão não soma outra novidade, e seu aviso sai ao avançar ou abrir o Exército.
O ciclo de leitura inclui marcação, próxima onda e decisão, ignorando zeros persistentes.

Vitória Gloriosa, Vitória e Queda usam `resultText`. O rescaldo oferece a muralha, os efeitos
atuais da moral e acesso às obras/Crônica. O Retorno põe vitória e Reconstrução em
“O feudo prosperou”, Queda em “O que exigiu um preço”; recursos tomados pela Queda entram em
**Levado**, sem virar produção negativa ou desperdício de depósito.

**Milícia.** O painel e `lords.callMilitia` na paleta usam `siege.militiaOffer`:
quantidade máxima, disponibilidade, motivo, embate, prazo, termos e quantidade ativa.
O jogador informa a quantidade e depois confere a convocação. Cada etapa relê a oferta;
alteração de alvo, disponibilidade, máximo, termos, conta ou prazo cancela o fluxo.
`prepare`/`guildOrder` preservam `commandId` na retentativa, limitada ao mesmo embate.
O texto do custo em braços vem do motor, sem calcular população ou trabalhadores no app.
A oferta concorda no singular com um aldeão; com zero, o painel mostra o motivo de bloqueio
da visão. A recusa compartilhada explica quando nenhum aldeão está disponível para convocação.

**Prévia por onda.** Cada seleção do Plano oferece **Simular onda N**, usando a formação
escolhida ou a Defesa ativa pública. A ordem `simulateBattle` leva `siegeWave`; o resultado
mais recente aparece somente junto à onda/formação correspondentes, com probabilidades,
risco, baixas esperadas, aviso de névoa e desatualização da visão. A prévia comum do Conselho
continua separada da prévia do Cerco.

**Rescaldo.** `siege.aftermath` acrescenta resumo de ondas/mortos, prazo real do rescaldo,
texto/prazo do desconto no reparo e texto/prazo da Reconstrução; quando o Cerco tem resultado,
o bloco da Milícia fica oculto. Esses prazos participam do
ciclo de atualização. Os campos adicionais são opcionais no protocolo 4 para aceitar visões
anteriores; sem termos/alvo públicos a convocação fica desabilitada.

**Votos do Ano e Trolls (V5C-T4, `components/VowsPanel.tsx`, `ui/vows.ts`).** `VowsPanel` exibe a oferta de `view.vows` (nome, descrição, bônus de Legado e prazo `"fecha em …"` de `closesInSeconds`, que antecipa `nextPollMs`) na aba Hoje enquanto a janela está aberta, no rescaldo do Cerco (`SiegePanel.tsx`) e em `"Você ainda pode decidir"`; no ano corrente, os Votos ativos aparecem na aba Exército. `lords.takeVows` exige conferência em duas etapas com aviso de irreversibilidade no ano (trava `vows`, molde `guildOrder`). `YearChronicle.tsx` exibe os Votos e os pontos de Legado de `yearEnded`, e `WarCouncilPanel.tsx` / `FormationEditor.tsx` mostram `knownEnemy` (incluindo `"Troll"` no Ano 2+; `18-ano-2.spec.ts`).

**Limites de G-23:** o estado 46 não guarda ano/onda nos relatórios de batalha nem a lista
das perdas da Queda. Não é seguro atribuir relatórios por posição/horário: incursões e ondas
podem ocorrer no mesmo instante e relatórios antigos saem da lista. Continuam abaixo do editor,
sem atribuição inventada; os detalhes da Queda permanecem na Crônica/Retorno.

## Crônica do Ano (V4G-T4)

A aba Crônica tem o seletor **Ano**, com a Crônica completa e somente os anos encerrados
oferecidos em `calendar.completedYears`. O motor monta a lista; o cliente apenas a exibe no
seletor e na paleta. Sem anos encerrados, explica a espera e desabilita o download anual;
o download geral permanece disponível. A lista é opcional no protocolo 4 para aceitar visões
anteriores, que não oferecem leitura anual até a atualização da visão.
O SDK lê `GET /v1/games/:id/years/:year/chronicle.md` por `getYearChronicleMarkdown`.
`lords.selectChronicleYear` abre o documento; `lords.downloadYearChronicle` baixa
**Baixar a Crônica do Ano**, com nome `cronica-<feudo>-ano-<ano>.md`. Na paleta, sem ano
selecionado, uma lista pergunta qual baixar. O download geral continua disponível na leitura
completa. A apresentação anual inclui tabela de estatísticas, pontuação e Feitos do Markdown,
sem recalculá-los e sem interpretar HTML. Um 404 explica que ainda não existe registro anual;
uma falha de rede permite tentar de novo. Respostas de outro ano ou feudo são descartadas.

Os testes Node cobrem oferta/conferência/retentativa, prévia por onda, rescaldo, leitura anual,
download, falhas, troca de conta/ano, tabela e escape de HTML. `tests/e2e/13-cerco.spec.ts`
prova ondas, troca, reparo, Queda, ritmo Rápido, milícia e Markdown anual. A preparação da
milícia inclui Torre Nv3 e liberação de um posto da frente pela tela. Milícia e anual incluem
teclado, três temas e 720 px. **Revisão de 2026-11-09: 14/14 cenários passaram.**
`CAPTURE_DIR=<diretório> nice -n 19 pnpm test:e2e 13-cerco` grava opcionalmente 12 PNGs:
planejamento com milícia e prévia simulada, rescaldo após a Queda e seletor anual, nos temas
escuro/claro e larguras de 720/1280 px. A altura se ajusta para mostrar o painel inteiro.
Sem `CAPTURE_DIR`, a suíte não grava essas capturas. Integração, matriz, build global e
capturas da landing não foram executados nesta revisão; o playtest continua com o autor.



## A arte das abas (roadmap da v0.6, §5.4; V6A-T6)

- **Só enfeite.** Todo SVG tem `aria-hidden`, e a mesma informação está em texto ao lado: a descrição
  do brasão (`settlement.crest.description`), o nome, a regra e a situação de cada Feito.
- **Sem `style` e sem cor no desenho.** Cada forma diz só o tom (`Shape`: claro, médio, escuro) e
  `art.css` o liga às variáveis `--vscode-art-*` dos três temas. O mesmo relevo serve em metal, em
  sombra e a seco.
- **Modo discreto:** a bancada desliga `ArtMode`, e nenhum desenho entra na página (não é escondido
  por CSS). Quem desenha chama `useArt()` e escolhe entre a arte e o texto.
- **O que vem do servidor:** o brasão em peças, nunca calculado aqui; a lista dos
  Feitos (`view.feats`) e quem foi ganho (`yearEnded.data.feats`). Uma peça ou um Feito que o app
  ainda não conhece usa o desenho de reserva. Feito novo: um relevo em `FEAT_ART`, com o mesmo id
  do conteúdo; o teste acusa o que faltar.
- **Temporada:** o brasão sai do instante da fundação, não da semente: cada feudo tem o seu e nada do
  segredo da prova passa por ele.

`tests/e2e/23-arte.spec.ts` confere os dois modos nos três temas, a 1280 e 390 px.
`LOTG_ART_CAPTURE_DIR=<diretório>` grava as capturas.

## A cena do Cerco (v0.7, D2 a D4)

- **Três partes.** `ui/siegeScene.ts` traduz a visão em momento, legenda e estado das alas;
  `art/SiegeArt.tsx` e `art/siege/` desenham, sem conhecer a visão, com a pena, os edifícios e as
  tintas do panorama; `components/SiegePanel.tsx` junta tudo no alto da aba Exército.
- **Sete momentos:** campo vazio, primeira onda à vista (última hora), feras, última noite, vitória,
  vitória com o rival caído e Queda. O momento sai só do que já aconteceu.
- **Névoa:** as figuras são fixas por momento. A cena, a legenda e as estampas das ondas são as
  mesmas com qualquer composição, presságio ou nível de Torre.
- **Alas:** `defense.wall.wings` traz a vida em número (nas visões antigas, a frase). "Brecha" é a ala
  com vida zero; `siege.breached` é outra coisa: a Horda já rompeu a defesa neste Cerco.
- **Duas cenas, pela largura do painel:** a larga e a de celular, mais alta. Tetos: 1.500 e 900
  elementos. Nada é refeito no tique: `siegeKey` reúne o que muda o desenho.
- **Movimento:** o de `panoramaMotion`, nas Preferências, e `prefers-reduced-motion`. No modo
  discreto a cena nem é baixada; alas, relógio, ordens e ondas continuam em texto.
- `art/siege.css` é o painel; `art/siege/siegeArt.css` vem com o desenho.
  `tests/e2e/31-cena-do-cerco.spec.ts` confere a cena; `CAPTURE_DIR` grava as capturas.

## O caderno do sino (v0.7, V7A-T2 e V7A-T3)

- **Três partes.** `ui/bell.ts` traduz `view.bell` em cena, sinais e legenda; `art/BellArt.tsx` e
  `art/bell/` desenham, sem conhecer a visão, com a pena, os edifícios e as tintas do panorama;
  `components/BellPanel.tsx` junta tudo na aba Reino. Sem `view.bell`, nada existe na tela.
- **Névoa.** Todo texto do mistério vem da visão, e `bundle.test.ts` recusa qualquer um no pacote. A
  página nunca diz quantas folhas faltam, não risca opinião e não julga a ordem. Até o final, o DOM
  do Reino, do panorama e do mapa é o mesmo nas três verdades e nas duas leituras
  (`components/bell.test.tsx` e `33-sino.spec.ts`). O desenho recebe o número da folha, a ordem dada
  ou, no final, `ending.marks`: nunca a leitura. Desenho novo segue a mesma regra e não pode favorecer
  uma das leituras.
- **Ordens:** `lords.noteBellSheet` e `lords.orderBell`, por botão ou pela paleta. A ordem do senhor
  sempre pede confirmação. "Esperar mais uma noite" não vai ao servidor: recolhe a decisão neste
  navegador (`lords.bellWait:<conta>:<partida>`).
- **Hoje** ganha uma linha só com folha por anotar ou decisão aberta, dentro do limite de pedidos de
  `todayRequests` e por último. Nenhum evento `bell*` vira aviso.
- **Panorama e mapa:** `lakeSigns` acende argolas, ilhota, barco e, no fim, o que ficou no lago; o
  lago do panorama abre o caderno. No mapa, o livro na sede vira a peça do final, com o nome do lugar.
- **Modo discreto:** as folhas em lista, sem moldura nem cena; o desenho nem é baixado.
- `art/bell.css` é o painel; `art/bell/bellArt.css` vem com o desenho. `LOTG_ART_CAPTURE_DIR` grava as
  capturas do `33-sino.spec.ts`.

## Os anos com nome (v0.7, V7B-T3)

- **A visão manda** `years`: o ano de agora (`id`, título e frase), os que passaram e, no fim do outono,
  um sinal só em texto. `ui/years.ts` traduz; `components/Years.tsx` desenha.
- **Onde aparece:** ao lado do número do ano no cabeçalho, com a frase como explicação; em Hoje, em
  janela larga, a placa à direita (só para os olhos: repete o nome); no Reino, com os anos que passaram;
  na Crônica do Ano, no seletor, sobre os quadros e dentro deles.
- **A chegada** (`YearArrival`) aparece uma vez por ano e por navegador, no alto de Hoje, no fluxo da
  página e sem tomar o foco. Sai pelo botão ou com Esc. A marca é `lords.yearSeen:<conta>:<partida>`. O
  movimento é um só, sob `.lively` e `prefers-reduced-motion`.
- **A arte** (`art/years/`): cada ano tem `<id>.ts` (glifo de 24, medalhão de 120 e os sinais do
  panorama) e `<id>Cards.ts` (três pinturas, uma por estação). `art/YearArt.tsx` os baixa só quando a
  visão traz o `id`. Os sinais do panorama nunca usam `kit.random`: mudariam o resto da cena. O
  panorama espera o arquivo do ano antes de desenhar.
- **O segredo do outono:** o sinal usa sempre `blank.ts`, o mesmo de um ano desconhecido. Nome,
  identificador, classe e arquivo do ano que vem não chegam à página; `years.test.tsx`,
  `bundle.test.ts` e `34-anos-com-nome.spec.ts` provam.
- **As cartas:** `council.pending[].scene` ("wolf-spring") escolhe a pintura; ausente ou desconhecida,
  vale a cena do tema. A opção que só existe naquele ano mostra a frase do servidor (`option.year`).
- `LOTG_ART_CAPTURE_DIR` grava as capturas, inclusive as dos oito anos.

## As casas vizinhas (v0.7, V7C-T3)

- **A visão manda** `neighbors.houses`: só quem já escreveu, com nome, brasão, quem escreve, a estima em
  frase, a última carta, o rosto (`face`: "ford", "ford-aged" ou "ford-heir") e, depois da herança, quem
  escrevia antes (`before`). Quem não escreveu não chega à página nem como classe ou arquivo.
- **No Reino:** `NeighborsPanel` (`components/Neighbors.tsx`), logo depois dos anos.
- **No Conselho:** a carta vem em `council.stories[]` com `houses` (`isLetter`, em `ui/memory.ts`) e é
  desenhada por `CouncilCard` com `LetterSender` no alto. Responde por `lords.answerStory`, como as
  lembranças, mas nenhum dizer de lembrança aparece nela. Hoje, a árvore e a paleta também a chamam de
  carta.
- **O que cada casa acha:** `option.regard[]` vira uma linha com ícone, brasão e a frase do servidor. A
  mesma frase fecha `effectsText`, e `CouncilCard` a tira de lá para não repetir.
- **A arte** (`art/houses/`, baixada por `art/HouseArt.tsx`): `<id>.ts` (rosto, rosto envelhecido e sinal
  do panorama), `<id>Heir.ts`, `<id>Cards.ts`, `<id>HeirCards.ts` e um `meet*.ts` por briga. A pintura é
  escolhida por `scene`; id desconhecido cai na cena do tema, e rosto desconhecido deixa só o brasão.
- **No panorama**, cada casa conhecida ganha uma casinha nas colinas (`PanoramaProps.neighbors`). Os
  sinais nunca usam `kit.random` e entram em `panoramaKey`; a cena espera os arquivos deles.
- **Provas:** `neighbors.test.tsx`, `bundle.test.ts` e `35-vizinhos.spec.ts`, que usa `/__test/neighbors`.

## A Academia (v0.7, V7D-T3)

- **A visão manda** `academy`, ausente antes do ano dela: sem o campo não há aba, nó na árvore nem
  comando, e `#/academia` leva à aba padrão. Um recibo antigo abre assim.
- **A aba** é `tabs/Academy.tsx` com `components/AcademyPanel.tsx`; `ui/academy.ts` só traduz a visão. Sem
  a casa, a frase e o caminho das obras. Com ela: a sala, quatro legendas na ordem das janelas, a lição em
  curso ou quem quer ensinar, e a galeria por ano. A frase da janela sem lição vem do servidor.
- **As ordens** passam por `lords.startLesson` e `lords.cancelLesson` (`palette/commands.ts`), sempre
  confirmadas; se o que sai da janela mudou com a pergunta aberta, nada é enviado. As duas disputam a
  mesma intenção (`lesson`), porque o banco é um só. O fim da lição antecipa a leitura.
- **O contrato da Companhia** (`academy.company`) é uma folha entre as janelas e as lições: a oferta, o custo e o
  botão, ou, assinado, o lacre. `lords.hireCompany` confirma com a frase da visão, o lugar na Frente e o preço; a
  retentativa vale só no ano em que nasceu. `CompanyCamp` a mostra no Exército uma vez só: dentro do painel do
  Cerco em curso, ou acima do Quartel. `companyText` sai no relatório da batalha e no resumo da onda.
- **Hoje** mostra `academy.reminder` antes do caderno do sino, no limite de dois pedidos.
- **A arte** (`art/academy/`, baixada por `art/AcademyArt.tsx`): `room.ts` e `glass.ts` desenham a sala e as
  janelas; cada lição tem `<id>.ts` (emblema, rosto e corpo) e `<id>Card.ts` (a despedida, escolhida por
  `scene`). O vidro novo sobe em 12 degraus: a sala não é refeita a cada segundo. Lição desconhecida
  ganha a rosácea e o rosto de capa (`blank.ts`). A lição que a visão não traz não é baixada.
- **Quem quer ensinar** vem junto pela janela (`lessonsByWindow`), um `<details>` por estação: no painel
  largo todos abertos; no estreito, só o da estação corrente, e os outros dizem o que guardam.
- **O sinal no panorama** (`sign` da lição, `useCustomSigns`): os seis costumes de primavera e verão deixam
  um, só na estação em que agem e só com as tintas de `panorama.css`. Costume com aviso está parado e não
  aparece, menos a Salga (`customsAtWork`). As barracas da Companhia seguem `company`, um booleano de
  `FiefPanorama` que as abas Feudo e Hoje tiram de `academy.company.hired`, em qualquer estação e no Cerco.
- **Feitos longos:** o selo ganho mostra `phrase`; o que falta, `progress`.
- **Provas:** `academy.test.tsx`, `bundle.test.ts` e `36-academia.spec.ts`, que usa `/__test/academy`.

## A primeira noite e os portões fechados (v0.8, V8B)

- **Cena em Hoje:** `components/FirstNight.tsx` mostra a cena de `view.firstNight` no cartão da fundação, sem janela,
  foco nem pendência. "Agora não" a reduz a uma linha; em telas estreitas a linha é o estado inicial da fundação.
  O desfecho sai do evento, e a cena seguinte espera a vez.
- **Resposta:** `lords.answerFirstNight`, também na paleta, passa pela fila de ordens com o mesmo UUID no reenvio.
- **Arte:** `art/night/` vem sob demanda. `art/NightArt.tsx` liga cada chave à pintura, e `art/night/signs.ts` põe no
  panorama a estaca, o visitante, a luz e o portão. A visão não manda a cena dos quatro Ecos: `nightEchoArt` os acha
  pelo par de opções, e um teste acusa par repetido.
- **Noite no panorama:** `nightHeld` a segura só com a cena da luz aberta; reduzida, vale o relógio, em Hoje e no Feudo.
- **Portões:** o aviso de Hoje traz `gates` e destaca `siegeWarning`. Com ele preenchido, `GatesNote` repete o
  aviso, sem a regra, no Feudo e no Exército. No Relatório, `splitGates` separa o bloco
  "Portões fechados" do que exigiu preço.
- **Provas:** `firstNight.test.tsx`, `returnReport.test.ts`, `bundle.test.ts` e `37-primeira-noite.spec.ts`, que usa
  `/__test/first-night` e `/__test/gates`.

## Ícones, enfeites e acenos (v0.7)

- **Ícones do jogo:** `art/GameIcon.tsx`, pelo identificador da visão; os desenhos ficam em
  `art/gameIcons.ts`, na grade de 24, com um traço na cor do texto e uma tinta
  (`--vscode-gameIcon-*`). Id desconhecido ganha o escudo de reserva; id novo no conteúdo, o teste
  acusa. Ação do editor (fechar, copiar, buscar, travar, avisar) continua com `Icon`, o codicon.
- **Modo discreto:** `GameIcon` mostra o `codicon` que recebeu ou nada. Na árvore, `art` toma o lugar
  do codicon do nó, e `mark` ocupa o vão da seta de uma linha que antes não tinha ícone.
- **Enfeites** (`art/ornaments.css`): `TabBanner`, a flâmula da aba; `WorkSeal`, o lacre da obra
  pronta; `EmptyScene`, a pintura da tela vazia, baixada só quando aparece. Nenhum conta nada: a frase
  ao lado é que diz.
- **Acenos** (`art/feedback.css`): o estoque que mudou, o lacre que bate, o botão da ordem aceita e a
  barra. Até 400 ms, sempre sob `.lively` (`frameClass`: com arte e com `panoramaMotion` ligada) e
  `prefers-reduced-motion`. `FinishedWork` só sela quando a visão mostra o edifício no nível da obra.

## O panorama do feudo (roadmap da v0.6, §5.4; V6B-T2)

- **Três partes.** `ui/panorama.ts` traduz a visão em props; `art/Panorama.tsx` e `art/panorama/`
  desenham, sem conhecer a visão; `components/FiefPanorama.tsx` põe a cena na aba, com o mesmo
  conteúdo em texto (`sr-only`), e baixa o desenho só quando ele vai aparecer.
- **De onde vem o nível de cada edifício:** só de `standingBuildings(view)`. Hoje ela junta as obras
  disponíveis e as filas; edifício fora das duas está no teto. Quando a visão trouxer o nível de
  todos (V6B-T1), troque apenas essa função.
- **Não é refeita no tique do relógio:** `panoramaKey` reúne estação, hora, situação, níveis, obras,
  muralha, postos, guarnição, bandeira e tamanho. Prop nova entra na chave e no teste.
- **Cor:** o desenho diz o pigmento (`p-*`) e o tom; `panorama.css` mistura as variáveis
  `--vscode-pan-*` com a luz da hora, a bruma e a estação. Só ela, a da carta (`map.css`) e a do lago
  (`bellArt.css`) usam `color-mix`.
- **Hora do dia:** a do relógio do navegador. É só luz, sem regra de jogo.
- **Encantos** (`art/panorama/charms.ts`): o boneco de neve (inverno em paz), a cegonha (primavera em
  paz), a raposa na ponte (noite sem Cerco), o lobo (lua cheia) e as velas (Rescaldo com mortos, lidos
  da frase da visão). A lua segue a fase real, pela data do aparelho (`moonPhase`), e só entra na chave
  de noite.
- **Escolhas do jogador** (`lords.preferences`): `panorama` (aberto) e `panoramaMotion` (movimento
  leve, na cena e nos acenos). `prefers-reduced-motion` para tudo; o modo discreto tira a cena e não a
  baixa.
- **Edifício novo no conteúdo:** desenhe-o em `buildings.ts` e acrescente-o a `DRAWN_BUILDINGS`; o
  teste acusa a falta.

`tests/e2e/26-panorama.spec.ts` confere a cena nas duas abas; `LOTG_ART_CAPTURE_DIR` grava as capturas.

## As cartas com cena (roadmap da v0.6, §5.4; V6B-T5)

- **Uma cena por tema, não por carta.** `art/scenes/<tema>.ts` desenha com o material do panorama
  (`SceneKit`: tintas, casas, árvores, fogo), e `CardScene` baixa só o tema da carta à vista. A cena
  vale para todas as cartas do tema: leia os textos delas antes de mudar o desenho, para ele não
  contradizer nem antecipar nenhuma.
- **Estação:** a cena acompanha a do feudo (neve só no inverno); a hora é fixa, porque dá o clima.
- **Moldura:** pergaminho, cantos e lacre em `art/cards.css`, ligados pela presença do lacre. Tema
  ausente ou desconhecido fica só com a moldura; no modo discreto a folha é a de `styles.css`.
- **As opções ficam fora da cena,** na largura toda da folha. Em folha estreita o texto contorna a
  cena pequena, que é também a da encruzilhada.
- **Miniaturas das obras:** `scenes/miniature.ts` recorta um edifício do panorama. O desenho é fixo
  por edifício (o nível está escrito) e some em coluna com menos de 420 px, onde apertaria os custos.
- **Sem movimento,** e cada desenho é feito uma vez por visita (`lazyScene.ts`).

`tests/e2e/28-cartas.spec.ts` confere as cartas, a encruzilhada e as obras nos dois modos.

## A memória do feudo (roadmap da v0.6, §5.2 e §5.5; V6C-T3 a T5)

- **Lembranças** (`council.stories`): a mesma folha de `CouncilCard`, com papel frio, cera azul e fita
  (`.council-story`, `CardRibbon`). Não têm prazo nem entram em `pendingDecisions`: a árvore as lista
  depois das cartas, e nenhum contador as soma. `lords.answerStory` segue o caminho de
  `lords.answerCard` no controlador: mesma trava, mesmo UUID em "Tentar de novo". Respondida a folha,
  o foco que ficaria sem dono vai ao título da aba.
- **`remembered`** traz a frase pronta da visão; o app só a mostra na opção.
- **Pedidos de Hoje** (`todayRequests`, em `ui/memory.ts`): no máximo dois, na ordem do §5.2. O que não
  cabe espera na sua aba. O lembrete da Oferenda só é gasto quando cabe.
- **O rival** (`WarlordPanel`, `art/WarBanner.tsx`) é história: sem número, prazo ou botão.
- **A promessa** (`PromisePanel` no Reino, `lords.makePromise`): escolha e confirmação relendo a visão. O
  lacre só aparece quando ela se cumpre.
- **Volta curta:** a sessão junta os eventos de uma ausência menor que a do relatório
  (`onShortReturn`); `topEvent` escolhe um e `nextAhead` diz o prazo mais próximo da visão.
- **A fundação** (`Founding`, no Feudo e em Hoje): no primeiro dia, uma vez por partida e navegador
  (`lords.founding:<conta>:<partida>`). Está no fluxo da página, não toma o foco e sai com Esc.

`tests/e2e/29-memoria.spec.ts` usa `/__test/memory`, que dá ao servidor de teste duas histórias só dele.

## Os laços e o ano em quadros (roadmap da v0.6, §5.6; V6D-T1 e T3)

- **A história entre dois heróis** (`guild.bondMoment`) é a folha da lembrança no alto da aba Guilda:
  `bondStoryOf` a põe na forma que `CouncilCard` desenha, com `BondPair` (`art/Bond.tsx`) no lugar da
  cena. `lords.answerBond` usa a mesma trava e o mesmo UUID; o foco vai ao título dos heróis
  (`useFocusAfterAnswer`). A visão não diz se é amizade ou rixa: o desenho decide pelo tema.
- **Em Hoje** ela conta como história no limite de dois pedidos e nunca é decisão pendente.
- **O laço** (`heroes[].bond`) é um selo na ficha. Na montagem da equipe, `teamFit` soma `pairFit` e
  `pairLines` diz de onde vem; rivais só têm a frase.
- **O ano em quatro quadros** (`YearPortraits`): `portraits`, opcional em `GET /chronicle?year=` e na
  Crônica da Temporada, só com os quatro. O controlador lê uma vez por ano encerrado. São panoramas
  `low`, parados e todos **à luz do dia**: os gradientes têm o mesmo id nos quatro e só podem se
  repetir porque a hora é a mesma. A legenda vem do servidor; no modo discreto a seção some.

`tests/e2e/30-lacos.spec.ts` usa `/__test/bond`, que dá a história ou o laço a uma dupla.

## Retorno com a guerra (V4H-T4)

O Retorno continua montado apenas com a visão e os eventos, sem importar motor ou
conteúdo. Forja e reparo concluídos, soldados treinados, sabotagem bem-sucedida,
retorno da campanha, vitória no Cerco e reconstrução são ganhos. Batalha, treino
reduzido, alerta da Horda, dano à muralha, presságio e Queda são preço e oferecem a
próxima ação. O fechamento anual (`yearEnded`) registra a frase e a pontuação emitidas,
com botão para a Crônica existente; não recalcula pontos nem concede recursos.

Os fatores detalhados da batalha são os textos de `army.reports` com o mesmo
`battleId`, incluindo a ala quando conhecida. Sem relatório guardado, conserva a
frase do evento. A onda do Cerco e sua batalha ocupam uma linha; um relato do
Acampamento também não duplica `battleFought`. O vínculo nunca depende da posição
dos relatórios, de uma formação atual ou de uma composição oculta.

“Você ainda pode decidir” começa pela decisão entre ondas, depois encruzilhadas,
cartas e, na ordem de “Antes de partir”, vendas oferecidas, obras manuais, aldeões
livres e heróis prontos.
Os prazos e as ações acompanham a visão atual; os fatos e fatores da ausência ficam
guardados. O assunto da onda já contado não reaparece em “Antes de partir”.
Com forja livre e sem material, o aviso repete `smithy.offer.blockedReason` e abre o
Ferreiro; com material, conserva “Forjar…”. Não há receita nem custo copiado no app.

`yearEnded` informa apenas em “Todas”, com ícone de livro, cota normal e acesso à
Crônica. Forja, treino, batalha, presságio e sabotagem conservam seus níveis; Cerco
continua essencial. Os eventos de uma ausência longa ficam no Retorno, sem avisos
avulsos. Propostas de apresentação: H-7/H-8 em `docs/pendencias-v0.4.md`.

`tests/e2e/03-retorno-e-conexao.spec.ts` acrescenta a reabertura após quatro horas,
com forja e duas ondas resolvidas, fatores vindos da visão, terceira onda pendente,
sem progresso duplicado, nos três temas e em 720 px. **Cenários escritos, sem
execução nesta trilha**; inspeção visual real e navegador ficam para o coordenador.

## A carta ilustrada (roadmap da v0.6, §5.4; V6B-T3)

- **Três partes.** `ui/mapArt.ts` traduz a visão em props; `art/MapArt.tsx` e `art/map/` desenham,
  sem conhecer a visão; `components/HexMap.tsx` põe a carta por baixo dos hexágonos, que continuam
  donos do nome, do foco, do teclado e do toque. Sem o desenho (modo discreto, sem rede, ainda
  baixando), vale a grade com ícones.
- **Névoa:** o desconhecido chega ao desenho só com `q` e `r`; o avistado, só com o terreno. Cada
  hexágono é função do que ele mesmo mostra e da posição, nunca dos vizinhos nem da ordem.
  `art/map.test.tsx` prova que o DOM é o mesmo para qualquer terreno encoberto. O acaso sai de
  `luckOf(q, r)`: não use um gerador comum à carta inteira.
- **Três situações sem depender da cor:** pintado (explorado), traço a tinta com borda tracejada
  (avistado) e nuvem com borda em gomos (desconhecido).
- **Não é refeita no tique do relógio:** `mapArtKey` é o conteúdo das props; nenhum prazo entra nelas.
- **Equipe na estrada:** a campanha traz o destino; a expedição, só o nome, que `mapJourneys` casa com
  um lugar explorado. Sem par, nada é desenhado. A visão não diz se a expedição já está voltando. O
  mesmo aparece em texto ("Na estrada: …"), também no modo discreto.
- **Cor:** `--vscode-carta-*` (papel, tinta, névoa, terras), mais os pigmentos do panorama.

`tests/e2e/20-mapa.spec.ts` confere a carta; `LOTG_ART_CAPTURE_DIR` grava as capturas.

## O Mapa e os postos avançados (GDD §8.1 e §8.3; roadmap da v0.5, V5E-T3 e V5F-T3)

A aba Mapa (`tabs/Map.tsx`, `#/mapa`, comando `lords.openMap`) desenha a grade hexagonal de raio 5 (`components/HexMap.tsx`, `ui/hexmap.ts`) em SVG puro sem nenhum atributo `style` (CSP), com foco itinerante por setas, `Home` e `Enter` (`workbench/hexNav.ts`), ficha do hexágono ao lado (abaixo em celular) e legenda dos estados de névoa, postos e terrenos visíveis.

- **Respeito à névoa:** `unknown` mostra apenas a coordenada e a casa vazia; `sighted` acrescenta o terreno e seu ícone Codicon; `explored` e `claimed` mostram nome, terreno, descrição, estado de eventual posto avançado e botões para as ações entregues em `hex.actions` (`sendExpedition`, `attackCamp`, `claimOutpost`, `repairOutpost`). O app não tem números nem regras de jogo: só exibe o que a visão trouxe.
- **Postos avançados no SVG e na ficha (V5F-T3):** cada hexágono com `hex.outpost` recebe uma crista hexagonal interna (`<polygon class="hex-outpost-crest hex-outpost-crest-<status>">`, `data-outpost-mark`) e o Codicon do estado (`building` → `tools`, `active` → `flag`, `damaged` → `warning`), com cores apenas por variáveis `--vscode-map-outpost-building`, `--vscode-map-outpost-active` e `--vscode-map-outpost-damaged` em `theme/themes.css` (contraste ≥ 4,5:1 contra `--vscode-map-hex-foreground` nos três temas, coberto em `theme/theme.test.ts`). Na ficha, `data-testid="hex-outpost-status"` mostra o selo e a frase (`"Posto avançado: em obra · conclui em …"` com contagem regressiva, `"Posto avançado: ativo"` ou `"Posto avançado: danificado"`), e no posto danificado exibe `outpost.detail`, `outpost.repairCost` em chips (`<Cost>`) e o botão **"Reparar posto"** (desabilitado com o motivo `outpost.repairBlockedReason` quando houver falta de recursos); o botão **"Reivindicar posto"** (`claimOutpost`) aparece quando presente em `hex.actions`.
- **Incursão à vista e relatório de batalha:** quando a visão traz `threat.incoming.outpostRiskText`, o aviso aparece no painel Ameaça (`ThreatPanel.tsx`), em `"Antes de partir"` na aba Hoje (`game/beforeLeaving.ts`), nos detalhes do aviso de incursão (`notifications/policy.ts`), na explicação da árvore (`ui/threat.ts`) e na barra de status (`ui/format.ts`). Quando um relatório de batalha traz `damagedOutpost`, `BattleReport.tsx` exibe `damagedOutpost.text`.
- **Paleta e controlador:** `lords.claimOutpost` ("Reivindicar posto avançado…") e `lords.repairOutpost` ("Reparar posto avançado…") em `palette/commands.ts` passam por `controller.claimOutpost` / `controller.repairOutpost` (`guildOrder`, travas e intenções `claimOutpost:<hex>` e `repairOutpost:<id>` em `game/intent.ts`). Acionados sem argumento, abrem lista dos hexágonos/postos elegíveis (com custo de reparo e detalhe) e releem a visão antes de enviar; quando há posto danificado bloqueado por falta de recursos, informam `repairBlockedReason`.
- **Árvore, avisos e Relatório de Retorno:** `mapNode` (`ui/treeModel.ts`) resume os hexágonos e postos e lista cada posto como filho (`outpost:<id>`) com seu estado, explicação (incluindo `repairBlockedReason`) e ação embutida **"Reparar"** quando `repairOutpost` está disponível na visão. Em `notifications/policy.ts`, `outpostDamaged` é alarme essencial (`warning`) e `outpostClaimed` (`flag`) / `outpostRepaired` (`tools`) são informativos em `"Todas"`, levando `"Ver"` à aba Mapa (`isMapEvent`). Em `game/returnReport.ts`, `outpostClaimed` e `outpostRepaired` entram em `"O feudo prosperou"` (`topic: 'outpost'`) e `outpostDamaged` entra em `"O que exigiu um preço"` (`topic: 'outpost'`, com `costAction` oferecendo `lords.repairOutpost` quando reparável ou `"Ver o mapa"`).
- **Postos com nome e Oferenda no Santuário (V6A-T4 e V6A-T5):** na ficha de qualquer posto (`tabs/Map.tsx`), `PostName` (`data-testid="outpost-name-form"`) oferece campo de texto livre, os três botões de `outpost.suggestions` vindos da visão e **"Usar nome do terreno"** (`nameOutpost` com `null`). Na ficha do Santuário (`0,4`, quando `view.offering` existe), a seção **Oferenda** (`data-testid="sanctuary-offering"`) exibe custo (`<Cost>`), as opções disponíveis com efeito e motivo de bloqueio, e aciona `lords.makeOffering` (confirmação em duas etapas na ficha e escolha + confirmação na paleta, trava `makeOffering` em `game/intent.ts`). Em Hoje (`components/Today.tsx`, `workbench/Workbench.tsx`), o lembrete calmo (`data-testid="offering-reminder"`) entra dentro de `"Antes de partir"`, sem badge nem alarme, no máximo uma vez por ano por conta e partida (`lords.offering:<accountId>:<gameId>`, limpo ao sair/excluir/trocar conta em `app/controller.ts`), e nunca junto da janela de Votos aberta.
- **Testes:** `ui/hexmap.test.ts`, `ui/threat.test.ts`, `tabs/map.test.tsx`, `components/threat.test.tsx`, `components/army.test.tsx`, `theme/theme.test.ts`, `game/intent.test.ts`, `game/beforeLeaving.test.ts`, `game/returnReport.test.ts`, `notifications/policy.test.ts`, `palette/palette.test.ts`, `workbench/workbench.test.tsx`, `bundle.test.ts` e, em navegador, `tests/e2e/20-mapa.spec.ts`, `tests/e2e/21-postos.spec.ts` e `tests/e2e/25-postos-oferenda.spec.ts` (reivindicar, batizar e reparar posto; Oferenda no Santuário na ficha, na paleta, lembrete único em Hoje, três temas, 390 px, teclado e modo discreto).

## Feitos à vista (V6A-T3)

- **Reino (`tabs/Kingdom.tsx`):** `<details class="feats-panel">` exibe o catálogo de `view.feats` dividido em **Conquistados** e **Por conquistar** (âmbito, progresso e descrição vindos da visão, sem arte e com CSS mínimo via `--vscode-*`); ausente em recibos antigos.
- **Mapa (`tabs/Map.tsx`):** exibe `Terras conhecidas: X de Y` a partir do progresso de `cartographer` em `view.feats` (omitido se ausente).
- **Hoje (`components/Today.tsx`):** mantém uma única linha para o Renome; `yearProgress.nextFeat` passa a vir de `feats.highlights[0]`.
- **Crônica do Ano (`components/YearChronicle.tsx`):** lista os eventos `featEarned` do ano encerrado em seção própria (sem alterar Crônicas antigas sem esses eventos) e exibe a seção correspondente do Markdown anual.
- **Avisos (`notifications/policy.ts`, `app/controller.ts`):** `featEarned` é informativo em `"Todas"` (ícone `star-full`, respeita a cota de 3/h, o silêncio e o modo discreto), e o botão `"Ver"` abre a aba Reino.

