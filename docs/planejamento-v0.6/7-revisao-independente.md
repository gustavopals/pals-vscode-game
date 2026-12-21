> Revisão independente (Codex, gpt-6.3-astra), 2026-12-21, sobre a versão 0.1 do plano. Os achados de bloqueio e de correção foram incorporados na versão 0.2 do [roadmap](../roadmap-v0.6.md).

# Revisão independente da v0.6

**Parecer: BLOQUEIA o plano na forma atual.** A janela de publicação não garante justiça na Temporada, e há contratos de persistência e pontuação incompletos.

Revisão estática, somente leitura, no commit `57235548`, cuja base é `7c1d3e08`. Não executei testes nem simulações. Abaixo, `R` significa `docs/roadmap-v0.6.md`; caminhos de código são relativos a `packages/<pacote>/src/`.

## 1. BLOQUEIA o plano

| Achado e cenário concreto | Conserto |
|---|---|
| **Janela insegura** (R:136–139). A última entrada realmente completa 56 h até sexta às 08h, mas o job horário tem orçamento de 20 s, pula registros travados e admite falhas (`server/jobs/advanceStaleGames.ts:9–10,59–101`; `server/config.ts:21–22`). Uma partida atrasada pode fechar após o deploy. | Exigir consulta que comprove `yearEnded` do Ano 1 para **todas** as partidas da Temporada antes de publicar, bloqueando a implantação se faltar alguma. |
| **Teto produz ranking misto.** Com 36 envios, um participante já fechado conserva 180 pontos de expedição e outro atrasado recebe 60. O ranking sob demanda ordena o `score` gravado, sem recalculá-lo (`server/seasons/leaderboard.ts:39–80,114–126`). O Legado também já foi creditado (`server/games/repository.ts:174–179`). | Versionar a regra por Temporada ou garantir a barreira anterior, preservando resultados históricos e testando dois participantes atravessando o deploy. |
| **Fecho não acontece necessariamente às 23h59.** Esse é o prazo lógico; a publicação depende do job, do arquivamento completo e de `status=closed`. À meia-noite já pode existir outra Temporada (`server/seasons/calendar.ts:25–30,38`; `service.ts:193–229,353–372`; `jobs/scheduler.ts:130–133`). | Separar prazo, publicação efetiva e abertura seguinte, incluindo atraso da CI e verificação de Temporadas anteriores pendentes. |
| **Oferenda sem estado suficiente** (R:110,166). `{year, blessingId}` não distingue bênção comprada de ativa após recarregar antes da próxima manhã; uma compra no último dia pode consumir recursos sem benefício. | Persistir instante de ativação e ano da última escolha, definir ordem da virada e recusar compras sem período útil. |
| **Ecos sem contrato persistente** (R:111,120–121,185). `council.flags` guarda apenas `true`, e `pending` tem vagas limitadas (`engine/types.ts:749–763`); faltam ocorrência sem prazo, resposta, consumo e prevenção de repetição. | Definir na versão 48 marcadores datados, fila limitada, identidade, ordem de resposta, migração e replay determinístico. |
| **Validação chega depois da publicação** (R:39,166,211,217–219). A deve provar equilíbrio sem bots que usem Oferenda até G; F introduz comida e combate sem revisão independente prevista. | Antecipar bots e experimentos para cada fase mecânica e tornar a revisão pré-publicação obrigatória também em F. |

## 2. CORRIGIR

| Achado e cenário concreto | Conserto |
|---|---|
| **Conta e paridade** (R:89,122–124,162). 36×5=180 está certo, mas Vitória também concede Primeiro Inverno (+25); Gloriosa garante 100+50+50=200 antes das demais parcelas (`engine/yearEnd.ts:15–37`; `content/balance.ts:1480–1488`). | Distinguir bônus isolado do total e testar 11/12/13 envios, preservando a quantidade real na Crônica. |
| **Último instante ambíguo.** Recrutamentos e chegada de Mestres precedem `endYear` na mesma fronteira (`engine/advance.ts:158–179,63–69`); a visão imediatamente anterior pode ter população menor. | Exigir paridade sobre o mesmo estado pré-fecho e testar explicitamente eventos simultâneos e Feitos ocultos. |
| **Recorde sem armazenamento.** `stats.yearScore` já contém o último resultado, sobrescrito a cada ano (`engine/yearEnd.ts:39–41`), sem histórico de máximos. | Definir recorde da partida ou da conta, persistência e tratamento dos anos anteriores à migração. |
| **Feitos incompletos** (R:110,164). `stats` comporta números, mas `chronicle:` é apagado anualmente (`engine/yearStats.ts:102–108`); Cartógrafo migrado e sequências iniciadas antes da atualização ficam indefinidos. | Classificar cada Feito como anual ou vitalício, especificar chaves, gatilhos e retroatividade, separando os seis pontuáveis do catálogo completo. |
| **Ranking e Crônica acoplados.** Acrescentar Feitos ao CSV aumenta a contagem pública; acrescentar campos quebra `YearEndedDataSchema` estrito (`content/feats.ts:28–40`; `server/seasons/leaderboard.ts:116–126`). | Atribuir a V6A-T3 o contrato compatível de evento, filtro do ranking e testes de documentos antigos. |
| **D-27 e cópia** (R:163,167). A visão sazonal perde a semente inclusive após o fecho (`server/games/repository.ts:319–324`); o resumo fechado a fornece (`server/seasons/service.ts:45–61`). | Gerar brasão no servidor e obter a semente para cópia pelo resumo fechado, vinculando partida, ano e Temporada. |
| **Nome privado em texto público.** A Crônica reutiliza `payload.text`, inclusive nas citações (`server/games/chronicle.ts:112–124`); esconder somente o campo do posto não protege Ecos futuros. | Persistir referências estruturadas e renderizar versões do dono e de terceiros, incluindo V6D-T2. |
| **Quadros anuais ausentes** (R:112,197). Não há retratos na versão 49 nem dados suficientes para reconstruir o inverno antigo. | Gravar snapshots sazonais públicos em eventos e usar alternativa textual para anos históricos. |
| **Arte sem contrato completo.** Obras máximas e em andamento ficam fora de `available` (`engine/view.ts:502–505`); heróis têm rótulos e cartas não têm tema (`protocol/view.ts:387–405,530–548`). | Atribuir os campos a B-T1/T4/T5, incluindo aparência determinística e tema público sem identificador narrativo oculto. |
| **Dependência invertida.** R:248 exige B-T1 antes de qualquer tela, mas A-T6 já entrega arte. | Mover a infraestrutura visual mínima para A. |
| **Academia contraditória.** E entrega três níveis, mas Nv3 só ganha função em F; o relatório 4:46–55 prevê 4 h no Nv2 e cancelamento, omitidos em R:203–205. | Publicar somente níveis funcionais e fechar duração, cancelamento, agendamento e conclusão atravessando estação. |
| **Replay de recibos.** Respostas antigas permanecem gravadas sem `yearProgress` (`server/games/commands.ts:44–47,80`; `CLAUDE.md:120–126`). | Tornar adições tolerantes à ausência e testar reenvio pré-migração sem reexecutar a ordem. |

## 3. OBSERVAÇÃO

- **Carga cognitiva** (R:129–130). Uma volta após ausência pode reunir Votos, Promessa, Oferenda, pesquisas e Ecos acumulados. Definir prioridade, adiamento e limite de solicitações por visita.
- **Escopo subestimado.** D é M apesar de conter G+M+M; A-T3 concentra oito Feitos em um dia, e B-T5 promete oito cenas por tema. Dividir essas entregas e estimar validação separadamente.
- **Meta de novidade** (R:228). Atingir 30% pode premiar variações cosméticas repetidas. Medir também escolhas inéditas, Ecos resolvidos e abandono da fila.

## 4. Antes de iniciar V6A-T1 amanhã

**CORRIGIR.** Registrar aprovação de E-1/E-6/E-7, resolver a publicação, fechar o contrato de `yearProgress`, recorde e névoa, e atribuir a medição inicial de R:229–231. Incluir `engine/types.ts`, `web/tabs/{Today,Kingdom}.tsx`, golden da visão, hash de conteúdo e testes `view`, `protocol`, `tabs` e e2e no escopo, conforme relatório 1:17–24,82 e `CLAUDE.md:201–217`. A atualização das instruções hoje desatualizadas deve preceder T1, em vez de esperar A-T7.