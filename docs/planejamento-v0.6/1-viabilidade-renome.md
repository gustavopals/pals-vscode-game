> Relatório de agente (Codex, gpt-6.3-astra), 2026-12-21, base `7c1d3e08`. **Insumo do planejamento, não decisão.** Onde divergir do [roadmap](../roadmap-v0.6.md), vale o roadmap.

# v0.6 — Viabilidade técnica da primeira fase

**Viável em uma fase, com estado 47 e protocolo 4.** Estimo cinco tarefas funcionais e duas transversais. Os maiores riscos são a igualdade competitiva da Temporada, a publicação de texto livre e o balanceamento das bênçãos.

**Base conferida:** `7c1d3e08`, estado 46 (`engine/src/migrations.ts:54`), protocolo 4 (`protocol/src/index.ts:21`). Considero a publicação da v0.5.0 conforme informado pelo autor. O `CHANGELOG.md:7-9` ainda a registra como candidata.

Referências abaixo relativas a `packages/`, salvo documentos e `tests/`. Inspeção somente leitura, sem implementação nem execução de testes.

## T1 — Pontuação do ano ao vivo · M

**FATO.** `engine/src/yearEnd.ts:10-62` concentra os seis Feitos, pontuação, resultado, emissão de `yearEnded` e limpeza anual. Os pesos são população máxima ×1, batalhas vencidas ×10, expedições ×5, cartas ×1, vitória ×100, gloriosa +50 e Feito ×25 (`content/src/balance.ts:1480-1488`).

`engine/src/yearStats.ts:12-57,74-108` já mantém contadores anuais e calcula A Finta. Sabotador conta **envios**, inclusive antes do retorno. Os Votos multiplicam exclusivamente o Legado, com piso inteiro (`engine/src/vows.ts:85-89`). O ranking usa `score` (`server/src/seasons/leaderboard.ts:50-66`).

**PROPOSTA.** Extrair `calculateYearScore(state, year)` puro, compartilhado por `endYear` e visão. Manter escrita, emissão e reset exclusivamente no fechamento. Considerar o máximo entre população registrada e atual.

- Visão `yearProgress { year, score, breakdown, goals[] }`, com metas mensuráveis e frases do conteúdo. Hoje e Reino exibem a mesma conta.
- Sem estado novo, comando, evento, SQL ou crédito antecipado. O crédito permanece em `server/src/games/repository.ts:173-185`.
- **Névoa:** somar somente fatos públicos confirmados. Um incremento de 25 denuncia um Feito mesmo sem mostrar seu nome. Não expor a comparação interna da Finta, composição inimiga, resultado previsto ou efeitos pendentes. O resultado efetivo já aparece em `engine/src/siegeView.ts:25-35` e é registrado no encerramento do Cerco (`engine/src/siegeOutcome.ts:91-100`).
- **Falha concreta:** consultar os Votos oferecidos no rescaldo pode aplicar ao ano corrente a escolha do seguinte (`engine/src/vows.ts:14-18,36-44`).

**Arquivos/testes.** `engine/src/{yearEnd,yearStats,view,types}.ts`, `content/src/feats.ts`, `protocol/src/view.ts`, `web/src/tabs/{Today,Kingdom}.tsx`. `yearEnd`, `vows`, `view`, `protocol`, `tabs`, novo e2e. Provar paridade com fechamento, ausência de mutação e visões iguais quando apenas dados ocultos diferem.

## T2 — Copiar resultado do ano · P/M

**FATO.** `yearEnded` contém pontos, resultado, Feitos em CSV e Votos/Legado opcionais (`content/src/feats.ts:28-40`). O app retém eventos anuais (`web/src/app/controller.ts:905-907,1051-1053`), seleciona anos (`web/src/components/YearChronicle.tsx:60-76`), formata o endereço da semente (`web/src/app/router.ts:95-98`) e dispõe de clipboard (`web/src/main.tsx:167`).

**PROPOSTA.** Comando `lords.copyYearResult` na Crônica anual. Texto curto com ano, pontos, Cerco, nomes dos Feitos e Votos, dificuldade, ritmo, cenário e URL absoluta. Obter rótulos da visão, nunca importar conteúdo no navegador. Alternativa de seleção manual quando clipboard falhar.

- Pessoal: sem estado, evento ou endpoint novo. T1 pode fornecer o catálogo público de rótulos. Tratar ano selecionado cujo evento ainda não foi carregado.
- **D-27:** o servidor remove a semente de toda visão sazonal, inclusive recibos (`server/src/games/repository.ts:310-325`). A semente só aparece no resumo fechado (`server/src/seasons/service.ts:61`). Antes disso, copiar sem link, com aviso.
- **Limite real:** o ranking fechado fornece quantidade de Feitos, sem seus nomes nem Votos (`protocol/src/api.ts:503-524`). Para cópia sazonal completa após arquivamento, acrescentar `me.yearResult` privado ao ranking, derivado do próprio `yearEnded`, inclusive para quem saiu da listagem.
- **Falha:** trocar para o feudo pessoal durante a leitura pode juntar resultado sazonal e semente pessoal. Vincular cópia à partida, ano e Temporada. O link atual preenche somente a semente (`web/src/components/Welcome.tsx:109`).

**Arquivos/testes.** `YearChronicle.tsx`, `SeasonCard.tsx`, `palette/commands.ts`, `app/controller.ts`, `ui/vows.ts`; se sazonal completo, `protocol/src/api.ts` e `server/src/seasons/leaderboard.ts`. `router`, `season`, `leaderboard`, `seasons`, e2e `19-semente` e `22-temporada`. Testar eventos antigos, Unicode, troca de partida e semente ausente.

## T3 — Cartógrafo e contador · M

**FATO.** O GDD exige explorar **todo o raio 3** (`GAME_DESIGN.md:1652`). O mapa começa com centro e destinos conhecidos explorados (`engine/src/hexmap.ts:79-87`). Explorado e Reivindicado equivalem para revelação (`engine/src/mapTurn.ts:19-26`). A Torre apenas avista (`engine/src/mapTurn.ts:47-56`).

**PROPOSTA.** Função única sobre `mapCoordinates` e `hexDistance`, incluindo centro e reivindicados, excluindo avistados. Expor `explored`, `total` e `remaining` no Mapa e T1. O total é 37, independentemente do raio externo.

Adicionar `cartographer` em `content/src/feats.ts:4-26`, regra em `yearEnd.ts:15-37`, descrição e teste de identidade. Reutilizar CSV, Crônica anual (`server/src/games/chronicle.ts:155-170`) e ranking. Atualizar landing, cuja lista é conferida contra o catálogo (`landing/index.html:803-811`, `landing/src/page.test.ts:393`).

**Armadilha:** a névoa permanente concederia automaticamente 25 pontos todo ano. Recomendo premiar uma vez por partida, no primeiro fechamento elegível, inclusive mapas migrados completos. Guardar `cartographerAwarded` em `stats`, mapa numérico já aberto (`engine/src/yearStats.ts:7-13`). Sem alteração estrutural. Não recalcular anos encerrados.

**Testes.** `hexmap`, `yearEnd`, `view`, `protocol`, `chronicleYear`, `leaderboard`, `page`, `20-mapa`. Cobrir 36/37, posto danificado, anel externo, virada e segundo ano.

## T4 — Batizar postos · M

**FATO.** A forma exata atual não admite nome (`engine/src/migrations/v46.ts:5-10`). Dano e reparo usam `outpostPlace`; conclusão usa diretamente o terreno (`engine/src/outposts.ts:16-19,75-82,104-111`, `engine/src/outpostOrders.ts:82-88`).

**PROPOSTA.** Estado 47, `Outpost.name: string | null`. Ordem `nameOutpost { outpostId, name }`, inclusive para postos existentes. Evento `outpostNamed`, nome nas ocorrências futuras, ficha e árvore. Preservar coordenada, ID e textos históricos.

**Segurança.** `isStorableText` barra controles ASCII e Unicode malformado (`protocol/src/text.ts:1-14`). A Crônica interpola texto diretamente em Markdown (`server/src/games/chronicle.ts:112-118`), compartilhado com participantes autorizados (`server/src/seasons/leaderboard.ts:142-168`). D-29 deixou moderação pendente (`GAME_DESIGN.md:1502`).

Recomendo NFC, 2–30 caracteres, letras, números, espaços, hífen e apóstrofo, rejeição de controles direcionais e escape Markdown. Avisar sobre visibilidade. Um nome ofensivo válido continua possível. Recomendo nomes predefinidos na Temporada até decisão de moderação.

**Arquivos/testes.** `outpostOrders`, `outposts`, `mapView`, `commands`, `content/chronicle`, protocolo, `Map.tsx`, `treeModel`, paleta. `outposts`, `protocol`, `chronicle`, `leaderboard`, `21-postos`. Testar injeção Markdown, nome inválido, replay, dano e reparo.

## T5 — Oferenda no Santuário · G

**FATO.** O Santuário já concede relíquia ou ouro uma vez por partida mediante `stats.sanctuaryClaimed` (`engine/src/mapTurn.ts:59-92,128-141`). A visão distingue altar explorado (`engine/src/mapView.ts:75-79`). Não encontrei bênçãos anuais.

**PROPOSTA.** Estado 47, `offering: { year, blessingId } | null`. Três opções fixas de produção, por exemplo comida, madeira ou pedra, com fatores racionais definidos em `content`. Aplicação imediata até a virada, reutilizando `engine/src/economy.ts:91-138`.

- Ordem `makeOffering { year, blessingId }`, custo e bloqueios na visão, confirmação, evento `offeringMade`. Recusar altar inexplorado, escolha repetida, ano vencido ou recursos insuficientes.
- Limpar após `endYear`, junto à transição dos Votos (`engine/src/advance.ts:65-66`). Preservar recompensa vitalícia e autonomia dos Votos.
- **Falha:** ordem preparada no último minuto chega no ano seguinte e consome a escolha nova. Validar o ano no motor. Duas abas não podem comprar duas bênçãos.
- Medir acessibilidade do altar em `0,4` (`GAME_DESIGN.md:527`). Patrulha escolhe fronteira próxima, sem destino livre (`engine/src/mapTurn.ts:103-121`).

**Arquivos/testes.** Novos `offerings.ts`, `offeringOrders.ts`, conteúdo, `economy`, `advance`, `mapView`, protocolo, Mapa e paleta. Testar três efeitos, divisão exata, virada, migração, concorrência, `games`, `seasons`, e2e.

## T6–T7 — Contratos e publicação · M + M

**PROPOSTA.**

- **Uma migração 46→47** para T4/T5. `types.ts`, `state.ts`, `migrations.ts`, novo `migrations/v47.ts`, guarda exata, nomes e oferenda nulos, retratos e `fixtures`/`migrations`. Sem sorteio ou evento. D-4 permite uma versão por publicação (`docs/roadmap-v0.5.md:222,253-265`).
- **Protocolo 4** por adições, sem novo `pendingDecisions.kind`. Conferir recibos antigos, schemas estritos, eventos e cache (`protocol/src/view.ts:1498-1508,1799-1809`, `web/src/game/gameSession.ts:27-33`).
- Atualizar golden da visão, hash de conteúdo e provas correspondentes (`engine/src/view.test.ts:632-718`, `protocol/src/contentHash.ts:93-126`, `sim-cli/src/simulate.test.ts:650-698`). Preservar sorteios. Medir Cartógrafo e Oferenda com bots originais e política optativa separada. Matriz pesada na CI, conforme `docs/roadmap-v0.5.md:67-96`. Impacto quantitativo ainda desconhecido.
- **Temporada:** a criação semanal persiste semente, dificuldade e ritmo, sem versão de regras (`server/src/seasons/service.ts:90-104`). Deploy na quarta pode comparar Ano 1 antigo já fechado com outro beneficiado pela Oferenda. Recomendo ativação competitiva por `startsAt` de uma segunda futura, mantendo regras antigas na semana corrente, inclusive entradas tardias e avanço no arquivamento. Testar ambas as semanas. Backup externo fora do escopo.

## Ordem proposta e decisões do autor

**T1 → T2 → T3 → T6 (forma 47) → T4 → T5 → T7.** T2 independe da pontuação provisória. T3 reutiliza T1. T4/T5 compartilham a migração. Publicação única.

1. Cartógrafo vale uma vez por partida ou anualmente? Mapas completos existentes recebem no próximo fechamento?
2. Quais três bênçãos, intensidades e custo? Exigir Capela?
3. Batismo único ou renomeação livre? Texto livre também na Temporada?
4. A cópia sazonal deve funcionar completa após arquivamento, inclusive fora do ranking?
5. Aprovar ativação das novas regras competitivas somente na próxima semana integral?
