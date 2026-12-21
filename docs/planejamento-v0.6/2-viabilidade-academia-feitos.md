> Relatório de agente (Codex, gpt-6.3-astra), 2026-12-21, base `7c1d3e08`. **Insumo do planejamento, não decisão.** Onde divergir do [roadmap](../roadmap-v0.6.md), vale o roadmap.

# v0.6 — Viabilidade da Academia e dos Feitos

**Parecer:** Academia é viável, tamanho **G**, com risco concentrado nos modificadores e nas previsões. Feitos é **M** para completar os dez documentados. O custo dos outros vinte permanece indeterminado.

Análise somente leitura da base `7c1d3e08`. Nenhuma implementação ou execução de testes.

Referências abreviadas a partir de `packages/`: `E` = `engine/src`, `C` = `content/src`, `P` = `protocol/src`, `W` = `web/src`, `S` = `server/src`, `B` = `sim-cli/src`.

## 1. Academia — precedente da Capela

### FATO

O GDD estabelece Salão 6, cinco níveis, doze pesquisas, três por estação e escolhas excludentes. Exemplifica apenas Arados de Ferro e Celeiros Profundos. O Salão já permite Nv8. (`GAME_DESIGN.md:393,1507`, `C/buildings.ts:54-61`)

A Capela entrou pelo commit `6b4e300e`, seguido pelas relíquias e interface (`docs/roadmap-v0.5.md:406-409`).

| Camada | Precedente verificável |
|---|---|
| Conteúdo | Identificador, definição, custo, duração, requisito, efeito e validação. `C/ids.ts:24`, `C/buildings.ts:251-259`, `C/balance.ts:1238`, `C/schemas.ts:767,1063` |
| Motor | Inicialização pelo catálogo, orçamento e conclusão genéricos. Efeitos específicos separados. `E/state.ts:37`, `E/construction.ts:342-382,477-481`, `E/chapel.ts:5-7`, `E/morale.ts:154-155` |
| Migração | Guarda valida nível, adapta referências em obras/planejadas para validar a forma anterior, acrescenta nível zero e relíquias vazias. `E/migrations/v43.ts:38-49,60-76,81-97` |
| Visão/protocolo | Lista automática de edifícios, descrição específica e enumeração compartilhada. `E/view.ts:217-220,502-504`, `P/commands.ts:15`, `P/view.ts:24` |
| App | Painel, árvore, paleta, controlador e retorno. `W/components/RelicsPanel.tsx:41-50`, `W/ui/treeModel.ts:588-590`, `W/palette/commands.ts:3748`, `W/app/controller.ts:2091-2100`, `W/game/returnReport.ts:770` |
| Bots | Priorização explícita, relatório e matriz. `B/bots/policies.ts:149-172,187-214`, `B/report.ts:753`, `B/matrix.ts:1416` |
| Testes | Requisito, custo, teto, migração e percurso completo. `E/chapel.test.ts:29,56,92`, `tests/e2e/17-capela.spec.ts:8-48` |

### PROPOSTA

Repetir esse percurso para `academy`, reaproveitando obras e planejamento. Separar o edifício da pesquisa. **M** para a construção e migração, **G** para árvore, efeitos e interface. Definir benefício verificável para cada nível antes de precificar.

## 2. Modificadores e divisão exata

### FATO E PROPOSTA

A coluna central descreve o código atual. A última recomenda o ponto de extensão.

| Efeito | FATO | PROPOSTA |
|---|---|---|
| Produção | `productionFactors`, taxa inteira, caminho `BigInt` com postos. `E/economy.ts:91-149,179-207,295-308` | **Seguro** acrescentar fração antes do piso da taxa. Estender proteção de overflow também sem postos. |
| Custo de obra | Crescimento, Reconstrução, orçamento, planejamento e custo pago. `E/construction.ts:99-128,345-351,423-430,534`, `E/planned.ts:53-81` | **Seguro** centralizar desconto em `upgradeCost` com estado. Preservar reembolso pelo valor pago e custo-base da muralha (`E/wall.ts:35`). |
| Tempo de obra | Fator sazonal, teto e prazo fixado ao iniciar. `E/construction.ts:137-160,429`, `E/view.ts:207,267` | **Seguro** compor frações antes do piso/teto e compartilhar cálculo com a visão. |
| Combate | Frações de ataque e modificadores compartilhados com prévia. `E/battle.ts:554-580`, `E/relics.ts:33-43`, `E/warCouncil.ts:207-215` | **Condicional** aplicar no mesmo ponto da resolução e simulação. Preservar ordem dos sorteios. |
| Expedição | Estação congelada na partida, Lamparina por nó e reescala do restante. `E/expeditionOrders.ts:83`, `E/expeditions.ts:630-637`, `E/relics.ts:46-60`, `E/expeditionsView.ts:197-202` | **Condicional** congelar pesquisa no envio. Evitar reescalar viagens existentes e esperas reais. |
| Moral | Termos aditivos, soma limitada, recálculo diário. `E/morale.ts:154-170`, `E/moraleTurn.ts:39-55` | **Seguro** bônus inteiro. Fração somente sobre termo definido, com arredondamento explícito. |
| Armazenamento | Capacidade racional, previsão de enchimento com resto. `E/storage.ts:59-74,142-148` | **Seguro** aumento permanente. **Perigosa** expiração com estoque acima do novo teto. |
| Cura | Capela aplica teto matemático ao marcar ferimento. `E/chapel.ts:4-7`, `E/outcomes.ts:110`, `E/battleOutcome.ts:157`, `E/council.ts:532`, `E/councilView.ts:127` | **Seguro** compor frações antes do teto, apenas para novos ferimentos. |

**Risco transversal.** O avanço integra taxas até o próximo evento, preservando restos. A projeção de ofícios possui laço próprio (`E/advance.ts:358-366`, `E/economy.ts:295-308`, `E/craftProjection.ts:182-229`).

**PROPOSTA:** nunca aplicar percentual sobre o ganho já arredondado de cada trecho. Uma pesquisa concluída entre duas consultas, sem fronteira temporal, produziria resultados diferentes conforme o polling. Testar avanço inteiro versus fragmentado, incluindo eventos, estado e gerador, com pesquisa + Oferenda + relíquias + postos.

## 3. Pesquisa em andamento

**FATO.** Obras têm múltiplas posições. Forja e treino mantêm lote único anulável. A linha do tempo considera seus vencimentos. A conclusão antecede calendário, combates e planejadas (`E/types.ts:627-631,736,910-915,965`, `E/timeline.ts:63-82`, `E/advance.ts:159-179,192-194,232-233`).

**PROPOSTA.**

- Uma vaga independente, `research: { completed, active }`, com `active = null` ou `{ researchId, startedAtMs, endsAtMs }`. Cobrança imediata, sem cancelamento inicialmente.
- `startResearch` valida Academia, nível, estação, exclusão, recursos e vaga. Exclusão registrada pela identidade da pesquisa escolhida.
- Inserir vencimento em `timeline.ts` e conclusão depois dos postos, antes da forja. Repetir na previsão da moral (`E/advance.ts:303-310`).
- Duração em milissegundos de jogo, exibida em segundos reais com `realSecondsCeil`. Antecipar `nextPollMs` (`E/units.ts:48-62`, `W/game/gameSession.ts:246-248,606`).
- Permitir conclusão após mudança de estação. Efeito permanente a partir da conclusão. Definir explicitamente sua precedência no fechamento anual, que hoje ocorre antes da nova manhã (`E/advance.ts:63-102`).

## 4. Feitos completos

**FATO decisivo:** o Apêndice E anuncia uma amostra de 30, mas fornece **somente dez nomes e critérios** (`GAME_DESIGN.md:1652`). O catálogo implementa seis (`C/feats.ts:4-26`).

| # | Feito | Classificação e evidência |
|---|---|---|
| 1 | Primeiro Inverno | Existe. Vitória ou Gloriosa. `E/yearEnd.ts:13-16` |
| 2 | Muralha Intacta | Existe. Gloriosa. `E/yearEnd.ts:17` |
| 3 | Regicida da Horda | Existe. `E/yearStats.ts:50-51` |
| 4 | A Finta | Existe. Comparação proporcional com ensaio. `E/yearStats.ts:74-99` |
| 5 | Sabotador | Existe. Conta envios, inclusive sem sucesso. `E/yearStats.ts:42-44`, `C/feats.ts:25` |
| 6 | Celeiro Cheio | Mensurável. Fome aberta ou última encerrada durante o ano. `E/famine.ts:63-87`, `E/advance.ts:67-68` |
| 7 | Senhor Amado | Exige contador diário novo. Mudança de faixa pode não emitir evento. `E/moraleTurn.ts:46-63` |
| 8 | Resgate | Existe. `E/yearStats.ts:53-54` |
| 9 | Cartógrafo | Mensurável. Distância ≤3, incluindo centro, explorados e reivindicados. `E/hexmap.ts:76-90`, `E/mapTurn.ts:19-24`, `C/map.ts:10` |
| 10 | Rei de Ferro | Mensurável. Dificuldade e vitória. `E/types.ts:77`, `E/yearEnd.ts:13-14` |
| 11–20 | 11, 12, 13, 14, 15, 16, 17, 18, 19, 20 | Sem definição individual no GDD. `GAME_DESIGN.md:1652-1654` |
| 21–30 | 21, 22, 23, 24, 25, 26, 27, 28, 29, 30 | Sem definição individual no GDD. `GAME_DESIGN.md:1652-1654` |

Nenhum dos dez exige mecânica inexistente. Para os vinte ausentes, essa classificação seria especulativa.

**PROPOSTA:** Cartógrafo na primeira fase, derivando `N/37` sem persistir contador redundante. Senhor Amado registra sequência e máximo em `stats` com prefixo anual, já reiniciado no fechamento (`E/yearStats.ts:7-18,102-108`). Testar fome atravessando a virada, encerramento exatamente na fronteira e moral 79/80.

## 5. Pontuação, Legado e justiça

**FATO.** Cada Feito vale 25, vitória 100 e Gloriosa mais 50 (`C/balance.ts:1480-1487`). `yearEnded` grava pontuação e IDs. Legado aplica Votos sobre o total, com piso. Crédito único por partida/ano, apenas Ano 1 na Temporada (`E/yearEnd.ts:29-62`, `E/vows.ts:86-88`, `S/games/repository.ts:173-184`).

| Catálogo | Contribuição máxima teórica dos Feitos |
|---|---:|
| 6 | 150 |
| 7 | 175 |
| 10 | 250 |
| 30 | 750 |

Com 30, o acréscimo teórico é 600 pontos, até 1.320 de Legado adicional com os quatro Votos (`GAME_DESIGN.md:838`). Não pressupõe obtenção simultânea.

O ranking lê o primeiro fechamento do Ano 1, ordena por pontuação, fundação e ID. A Crônica resolve os nomes pelo catálogo atual (`S/seasons/leaderboard.ts:39-66,120-126`, `S/games/chronicle.ts:155-159`).

**PROPOSTA:** extrair cálculo puro compartilhado pela pontuação ao vivo e fechamento já na primeira fase. Preservar eventos, créditos e IDs históricos. Ativar regras novas por ano elegível e por Temporada inteira, inclusive para entradas tardias. Sem isso, dois jogadores da mesma semana podem disputar com tetos diferentes. Adiar Feitos sem histórico até o primeiro ano totalmente observado. Simular pesos antes de ampliar para 30.

## 6. Fases e tarefas propostas

Base confirmada em `E/migrations.ts:54,109`, `P/index.ts:21`. Reservar **47** para diversão rápida completa, **48** para Academia e **49 somente se necessário** para Feitos. Manter protocolo 4 se aditivo (`docs/roadmap-v0.5.md:253-275`).

| Tarefa | Tam. | Arquivos principais e aceite | Depende |
|---|---|---|---|
| A1 | M | `yearEnd.ts`, `yearStats.ts`, `view.ts`, `feats.ts`, `Map.tsx`. Pontuação pura, Cartógrafo, igualdade com fechamento. | — |
| A2 | G | `outpostOrders.ts`, `mapTurn.ts`, `v47.ts`, app e protocolo. Nomes, Oferenda anual, cópia com semente respeitando sigilo (`S/seasons/service.ts:61`). | A1 |
| B1 | M | `buildings.ts`, `ids.ts`, `schemas.ts`, `state.ts`, `v48.ts`. Academia zero, guarda, retratos, planejamento. | A2 |
| B2 | G | Novos `research.ts`, `researchOrders.ts`, `researchView.ts`, `timeline.ts`, `advance.ts`. Exclusão, prazo, viradas e replay. | B1 |
| B3 | G | Ganchos da §2, `craftProjection.ts`. Propriedades de divisão, prévias e limites numéricos. | B2 |
| B4 | M | `P/commands.ts`, `P/view.ts`, painel, paleta, `gameSession.ts`. Validação, bundle e e2e. | B2–3 |
| C1 | M | `feats.ts`, `yearStats.ts`, `moraleTurn.ts`, `yearEnd.test.ts`. Completar dez, testar elegibilidade. | A1, B4 |
| C2 | G* | Catálogo restante, integração `repository.ts`/`leaderboard.ts`, Crônicas históricas. | Definição dos 20 |
| D | G | `bots/policies.ts`, `report.ts`, `matrix.ts`, `bands.ts`. Remedir distribuição e regressões. | B4, C |

\*Estimativa provisória.

**Custo de validação:** a Capela consumiu 1.076 s só em migrações; o precedente de balanceamento consumiu 1.377 s (`docs/roadmap-v0.5.md:406,111-116`). Agrupar retratos por fase, executar foco, tipos, sentinelas e migração quando mudar forma, matriz pesada na CI (`docs/roadmap-v0.5.md:32-77`).

## 7. Perguntas exclusivas do autor

1. Os vinte Feitos ausentes serão definidos pelo autor ou posso propor o catálogo completo?
2. As três pesquisas de cada estação permitem escolher apenas uma permanentemente? Há nova oportunidade no Ano 2?
3. O que cada um dos cinco níveis da Academia desbloqueia?
4. Pesquisas são permanentes? Podem ser canceladas ou substituídas?
5. Cartógrafo pontua todo ano após completar o mapa ou somente na conquista? Senhor Amado exige dias consecutivos?
6. Manter 25 pontos por Feito, reduzir o peso ou limitar a contribuição anual?
7. Aprova preservar as regras da Temporada em curso e iniciar os novos critérios no próximo ano integralmente acompanhado?
