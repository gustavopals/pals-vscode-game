# Relatório da v0.5 — candidata Mundo e Legado

**2026-11-30, trilha V5H-T3**, a partir de `d412a37b` (Fases A a G publicadas até
`96d8f7b2` e correções da revisão independente V5H-T2b em `f815bdd0`..`d412a37b`).
Estado **46**, protocolo **4**, catálogo de **59 cartas**, **11 destinos de expedição**,
**8 relíquias**, **4 Votos**, versão candidata **0.5.0**. Este relatório consolida o
fechamento documental e o alinhamento de versão para `0.5.0`, sem `push`, tag nem
release: o aceite humano, o playtest e a publicação final permanecem com o autor.

## 1. O que foi entregue (Fases A a G)

As 31 decisões de processo, escopo e regra da v0.5 foram respondidas pelo autor em
2026-11-17 e registradas no [ADR 0022](decisions/0022-regras-da-v0.5.md), com uma
versão do estado por fase publicada (D-4: B = 43, C = 44, E = 45, F = 46; D e G sem
versão de estado) e protocolo mantido em **4** por adição:

| Fase | Estado / SQL | Entrega |
|---|---|---|
| **A — Terreno** (`V5A-T1` a `T3`) | estado 42 | `CLAUDE.md` enxuto e histórico em [historico.md](historico.md); portão rápido (`test:guards`, `test:fast`, `test:changed`, `verify:fast`, `test:matrix` na CI); [ADR 0022](decisions/0022-regras-da-v0.5.md) e [pendencias-v0.5.md](pendencias-v0.5.md). |
| **B — Capela e relíquias** (`V5B-T1` a `T4`) | estado **43** | Edifício Capela (Salão Nv5, 200 madeira, 300 pedra, 200 ouro, 30 min de jogo, até Nv3: +5 de moral, 1 espaço de relíquia por nível e cura de ferimentos novos ×3/4 ao marcar). Oito relíquias (`content/src/relics.ts`), ordens `placeRelic` e `removeRelic` (ativação na próxima virada de dia, retirada imediata). Duas expedições lendárias novas no Ano 1 (`ancestralVault` e `hermitsRefuge`, Capela e Guilda Nv4, relíquia fixa sem sorteio no Sucesso ou 100 de ouro de consolo) e Osso de Lobo em `whiteWolfHunt`. Painel `RelicsPanel` na aba Guilda, árvore, paleta e Relatório de Retorno (`17-capela.spec.ts`). |
| **C — O Ano 2 de outro jeito** (`V5C-T1` a `T4`) | estado **44** | Fator anual `1 + 0,10 × (ano − 1)` sobre o fator do ano nas ondas do Cerco (Senhor: 13/20/26 no Ano 1, 28/44/58 no Ano 2 e 48/72/96 no Ano 3, mais o Senhor da Guerra) e memória da formação do ano anterior (`previousYearFormation`, peso de 50% só no primeiro plano de ondas do ano). Unidade **Troll** (12/4/120, iniciativa 1, ×3/2 de Lanceiros) na segunda onda do Ano 2+ (pesos 40/15/25/20) e presságio próprio. Quatro **Votos** (`noWalls` +40%, `cunningHorde` +25%, `scarceFood` +20%, `mortalHeroes` +35%, filtrados por dificuldade), janela de 24 h reais (`realToGameMs`) na criação e após a virada (`takeVows`), cálculo de `legacy` em `yearEnded`, `VowsPanel` em duas etapas e `YearChronicle` (`18-ano-2.spec.ts`). |
| **D — Sementes e Legado** (`V5D-T1` e `T2`) | SQL `0002_legacy_ledger` | `ViewState.seed` nas partidas pessoais, `seed` escolhida em `POST /v1/games` em produção, link `#/nova?seed=…` e botão nas Preferências (`19-semente.spec.ts`). Tabela `legacy_ledger` (`UNIQUE (game_id, year)`), crédito transacional em `persistState` ao gravar `yearEnded` e total da conta em `GET /v1/stats` (`me.legacy`) e na aba Reino. |
| **E — O mapa** (`V5E-T1` a `T4`) | estado **45** | Grade axial de raio 5 (91 hexágonos) gerada por hash FNV-1a sobre `state.seed` (sem tocar `state.rng`, congelada em `migrations/v45.ts`), quatro estados de névoa (`unknown`, `sighted`, `explored`, `claimed`), revelação monotônica por Torre (+1 anel por nível), Patrulha (vizinho mais próximo em ordem fixa), expedição (destino) e Rastreador (+1 da fronteira). Santuário (`0,4`) entregando uma vez por partida a próxima relíquia ausente ou 100 de ouro. Cenário **Serra do Ferro** (`ironRidge`, exige 200 de Legado em `POST /v1/games`, anunciado em `GET /v1/catalog`). Aba **Mapa** (`#/mapa`) em SVG sem atributo `style`, com navegação por setas, três temas e layout responsivo (`20-mapa.spec.ts`). |
| **F — Postos avançados** (`V5F-T1` a `T3`) | estado **46** | Até 3 postos em hexágonos explorados produtivos fora de `0,0` (Salão Nv5, 250 madeira, 150 pedra, 100 ouro, 45 min de jogo fora das filas do feudo; `claimOutpost`). Veio de Ferro ativo produz 3 ferro/h contínuos em milésimos (respeitando o Armazém); Floresta, Campos e Colinas multiplicam por 23/20 a produção correspondente. Incursão sofrida e Queda do Cerco danificam sem sorteio o posto ativo mais distante (`outpostDamaged`), parando a produção até `repairOutpost` (125 madeira e 75 pedra, imediato). Crista e ícones no SVG, ficha, árvore, paleta, avisos e Relatório de Retorno (`21-postos.spec.ts`). |
| **G — Temporadas** (`V5G-T1` a `T3`) | SQL `0003_seasons` | Tabela `seasons`, coluna `games.season_id` e dois índices únicos parciais (`games_one_active_personal_per_account` e `games_one_per_account_season`). Abertura sob demanda em `GET /v1/seasons/current` (`pg_advisory_xact_lock(7272)`), calendário em Brasília UTC−3 fixo (segunda 00:00, entrada até terça 23:59:59 em `POST /v1/seasons/current/join`, fecho domingo 23:59, Senhor, 3×, `standard`), semente oculta até o fecho, ranking do Ano 1 em `GET /v1/leaderboard?season=`, leitura da Crônica do Ano 1 em `GET /v1/seasons/:id/chronicles/:position` e seletor "Meu feudo / Temporada" no app (`22-temporada.spec.ts`). |

## 2. Os cinco achados publicados e corrigidos depois (V5H-T2 e V5H-T2b)

Como as Fases B a G foram publicadas no `main` ao fim de cada fase (conforme o regime
rápido aprovado na D-1/D-2), a revisão independente de risco ([v0.5-risco.md](reviews/v0.5-risco.md),
executada em 2026-11-25 sobre `96d8f7b2`) auditou o código já publicado das Fases E,
F, G e D. Ela comprovou que a migração `v42–v45 → v46` nos 267 retratos congelados
estava íntegra e encontrou **cinco defeitos** (um bloqueante e quatro obrigatórios),
todos corrigidos com testes de regressão na trilha `V5H-T2b` (2026-11-30):

| Achado | Fase em que foi publicado | O que acontecia | Correção e prova (`V5H-T2b`) |
|---|---|---|---|
| **R3-1** (`bloqueia`) | Fase G (`V5G-T1`) | Para partidas ativas de Temporada expirada (`now > ends_at + 1 h`), `advanceStaleGames` gravava `last_processed_at = ends_at`, mantendo `last_processed_at < staleBefore` verdadeiro após o commit. Com 1 a 99 partidas, regravava a linha a cada rodada; com ≥ 100 partidas (`BATCH_SIZE = 100`), girava durante todo o orçamento de 20 s (4.000 escritas JSONB em 20,2 s) e causava inanição total das partidas pessoais atrás delas. | `f815bdd0`: `advanceStaleGames` exclui partidas de Temporada com `seasons.ends_at <= now` na seleção de candidatas e reconfere o prazo após travar a linha, deixando o arquivamento exclusivamente para `closeExpiredSeasons`. Provado em `packages/server/test/seasons.test.ts` (incluindo 100 partidas de Temporada expiradas + 1 pessoal). |
| **R3-2** (`deve corrigir`) | Fase G (`V5G-T2`) | `seasons/leaderboard.ts` não filtrava `accounts.display_name not like 'Bot %'`, incluindo contas de teste do `sim-cli` no ranking público da Temporada e deslocando as posições reais, em desacordo com o ADR 0021. | `6d153728`: contas `Bot ` são excluídas antes do `row_number()` no ranking da Temporada. Provado em `packages/server/test/leaderboard.test.ts`. |
| **R4-1** (`deve corrigir`) | Fase G sobre Fase D (`V5G-T1` / `V5D-T2`) | Toda partida de Temporada (ritmo 3×, 1 ano = 56 h reais, 2 anos = 112 h) atravessava ≥ 119 h 59 min até `ends_at` (mesmo entrando na terça às 23:59 BRT e abandonando) e creditava Legado **duas vezes** (`year = 1` e `year = 2`) em `legacy_ledger` para uma prova de Ano 1. | `f8d946c8`: confirmado pelo autor em 2026-11-30, `persistState` só credita `yearEnded` em `legacy_ledger` quando `game.seasonId === null || year === 1` (preservando os eventos e a Crônica do Ano 2 e os créditos anteriores). Provado em `packages/server/test/seasons.test.ts`. **Não verificado** no banco de produção se algum feudo real recebeu crédito do Ano 2 antes da correção. |
| **R2-1** (`deve corrigir`) | Fase E (`V5E-T1` / `T2`) | Em hexágonos explorados por Patrulha/Rastreador (`(3,-4)` e `(2,-5)`), `mapView.ts` expunha `site: 'raiderCamp'` e `site: 'hordeFortress'` mesmo sem Torre de Vigia (`watchtower === 0`, `threat.known === false`), revelando o surgimento do Acampamento e da Fortaleza sem Torre. | `2fd4282c`: `mapView.ts` só identifica `raiderCamp` e `hordeFortress` quando o tile existe e `watchtowerLevel(state) > 0`. Provado em `packages/engine/src/hexmap.test.ts`. |
| **R2-2** (`deve corrigir`) | Fase E (`V5E-T1` / `T2`) | Em hexágonos explorados por Patrulha/Rastreador, `mapView.ts` expunha `site` e `label` de destinos de expedição ainda secretos (`rescue` sem cativo, `whiteWolfHunt` antes da carta, `ruins`/`abandonedMine`/`swamp` fora de `map.discovered`). | `a5288fc5`: `mapView.ts` filtra destinos de expedição por `isKnownDestination(state, model)`; enquanto oculto, o hexágono mostra o terreno e as ações de posto cabíveis. Provado em `packages/engine/src/hexmap.test.ts` e `tests/e2e/21-postos.spec.ts`. |

As nove observações não bloqueantes da revisão (`R1-1` a `R1-3`, `R2-3`, `R3-3` a
`R3-6` e `R4-2`) estão registradas em [pendencias-v0.5.md](pendencias-v0.5.md), §5.

## 3. Documentação, Novidades e versão 0.5.0

- **Documentação alinhada ao código:** [GAME_DESIGN.md](../GAME_DESIGN.md) (versão 0.11),
  [architecture.md](architecture.md), [README.md](../README.md), READMEs de
  [engine](../packages/engine/README.md) (incluindo a ordem completa de
  `processEventsAt` e `processCalendar` conferida em `advance.ts` e a seção "O que
  ainda não existe"), [server](../packages/server/README.md),
  [web](../packages/web/README.md) e [deploy](../deploy/README.md), comentários de
  `packages/protocol`, [CHANGELOG.md](../CHANGELOG.md),
  [acceptance-v0.5.md](acceptance-v0.5.md) e o roteiro de 15 minutos em produção
  [manual-test-v0.5.md](manual-test-v0.5.md). Na página de apresentação
  (`packages/landing/index.html`), a frase sobre a origem do ferro no Outono passou a
  citar também os postos no Veio de Ferro.
- **Novidades (`packages/web/src/news/entries.ts`):** a entrada da `0.5.0` ("Mundo e
  Legado") foi adicionada no topo de `NEWS_ENTRIES`. Como `NewsEntrySchema` exige o
  campo `date` no formato `YYYY-MM-DD`, seguiu-se o mesmo padrão do fechamento da
  v0.4 (`3d694fee`): `date: '2026-11-30'` (data de redação do rascunho) e
  `status: 'draft'`. Enquanto `status` é `'draft'`, a entrada exibe o aviso de
  preparação e não gera selo de novidade nem marca de leitura nas contas; antes ou
  no momento do release, o autor confere o texto, ajusta a data real de publicação e
  troca `status` para `'published'`.
- **Versão `0.5.0` em commit separado e final:** `package.json` da raiz e dos oito
  pacotes (`engine`, `content`, `protocol`, `server`, `client-sdk`, `sim-cli`, `web`
  e `landing`), constantes públicas (`ENGINE_VERSION`, `CONTENT_VERSION`,
  `PROTOCOL_PACKAGE_VERSION`, `SERVER_VERSION`, `CLIENT_SDK_VERSION`,
  `SIM_CLI_VERSION` e `WEB_VERSION`) e expectativas de versão em
  `packages/server/src/app.test.ts` e `packages/server/test/smoke.test.ts`.
  `CURRENT_SCHEMA_VERSION` (**46**), `PROTOCOL_VERSION` (**4**) e `contentHash`
  **não mudaram**, e nenhum golden ou retrato congelado foi alterado pela versão.

## 4. Verificações desta trilha (V5H-T3)

Executadas em Node `v24.15.0`, com `nice -n 19` e Vitest `--maxWorkers=2`, uma suíte
por vez, sem banco de dados:

| Comando | Resultado |
|---|---|
| `pnpm typecheck` | **8/8 pacotes**, saída **0** |
| `nice -n 19 pnpm --filter @lotg/server test -- src/app.test.ts --maxWorkers=2` | **10/10**, 1 arquivo, saída **0** (`GET /v1/version` com `server: "0.5.0"`, `protocol: 4`, `builtAt`) |
| `nice -n 19 pnpm --filter @lotg/web test -- src/news/ src/app/news.test.ts src/tabs/news.test.tsx src/bundle.test.ts --maxWorkers=2` | **41/41**, 5 arquivos, saída **0** (Novidades com rascunho `0.5.0`, histórico e `bundle.test.ts` 14/14) |
| `nice -n 19 pnpm --filter @lotg/landing test -- --maxWorkers=2` | **122/122**, 4 arquivos, saída **0** |
| `nice -n 19 pnpm test:guards` | **959/959**, 11 arquivos, saída **0** |
| `nice -n 19 pnpm verify:fast` | `pnpm lint` + `pnpm typecheck` + `test:fast`: **267 arquivos**, **7.775 aprovados** e **1 falha esperada já existente** (`seasonView.test.ts`, `it.fails` da pendência C-8 da v0.2), saída **0** |

**Não verificados nesta trilha (`V5H-T3`):** testes com PostgreSQL (`test:integration`,
incluindo `packages/server/test/smoke.test.ts`, cuja expectativa de versão foi
atualizada para `'0.5.0'` sem execução contra banco), suíte Playwright (`test:e2e` e
`test:e2e:landing`), os quatro pesados de `test:matrix` (`balance`, `migrations`,
`matrix`, `coverage`, a cargo da trilha `V5H-T1` e da CI), build de imagens Docker,
capturas da landing, consulta ao banco/API de produção e execução manual do roteiro
de 15 minutos.

## 5. Limites, regressões conhecidas e o que falta para publicar

- **Balanceamento e matriz (`V5H-T1`):** ver [balance-v0.5.md](balance-v0.5.md),
  seção de 2026-11-30 (em medição). Os desvios anteriores do Regular em Senhor da
  v0.4 (D2, D3 e D4) permanecem documentados em [balance-v0.4.md](balance-v0.4.md).
- **Falha conhecida marcada como `it.fails`:** `packages/engine/src/seasonView.test.ts`
  mantém 1 `it.fails` documentado desde a v0.2 (pendência C-8: previsão da conta da
  lenha quando a fome abre no mesmo inverno e corta a Serraria; `depletesInSeconds`
  já vê a fome). Não há regressão nova nos goldens do Ano 1.
- **Lacunas herdadas da v0.4 ([pendencias-v0.5.md](pendencias-v0.5.md), §2):**
  prévia ofensiva do ataque ao Acampamento (`F-5`), vínculo persistido de relatório
  por onda e discriminação das perdas da Queda no estado (`G-23`), e confirmação da
  hipótese de calendário das três ondas antes do fecho anual (`G-25`).
- **Ações exclusivas do autor ([pendencias-v0.5.md](pendencias-v0.5.md), §§1 e 3):**
  1. Jogar o roteiro de 15 minutos em produção ([manual-test-v0.5.md](manual-test-v0.5.md))
     no computador e no celular e preencher a evidência manual em
     [acceptance-v0.5.md](acceptance-v0.5.md).
  2. Revisar por amostra o conteúdo narrativo da v0.5 (D-30) e revisar os textos de
     Novidades (`0.4.0` e rascunho da `0.5.0` em `packages/web/src/news/entries.ts`).
  3. Decidir se alguma ideia da §8 do roadmap entra (D-31) e atualizar a política de
     privacidade quanto ao ranking público e às Temporadas (D-29).
  4. Concluir o ato 23 (cópia de `RECOVERY_CODE_SECRET` fora do Coolify, backup fora
     do disco do servidor e ensaio de restauração/reversão com imagens).
  5. Integrar as trilhas da Fase H, aguardar a CI completa verde, autorizar o `push`
     para o `main`, conferir `/v1/version` em produção e criar a tag `v0.5.0` e a
     release.
