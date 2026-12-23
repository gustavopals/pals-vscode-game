# Decisões de arquitetura

O GDD define o contrato vigente; o roadmap divide sua implementação em tarefas. Os ADRs registram a motivação e as consequências das decisões. Uma decisão consolidada não significa que seu código já foi implementado.

| ADR | Decisão | Estado |
|---|---|---|
| [0001](0001-api-no-host-em-dev.md) | API no host em desenvolvimento | Consolidado em 2026-10-01 (F0-T3) |
| [0002](0002-objetivo-4-v01.md) | Recompensa do objetivo 4 na v0.1 | Consolidado em 2026-10-01 (F1-T1) |
| [0003](0003-codigo-do-reino-hmac.md) | Código do Reino com HMAC e chave independente | Consolidado em 2026-10-01; implementado em F2-T5 |
| [0004](0004-comandos-e-cache-http.md) | Recibos de comandos, avanço em recusas e cache HTTP | Consolidado em 2026-10-01; servidor implementado em F2-T6 (cliente em F3) |
| [0005](0005-sessoes-e-exclusao.md) | Histórico de refresh, revogação e exclusão em duas etapas | Consolidado em 2026-10-01; servidor implementado em F2-T4 e F2-T7 (cliente em F3) |
| [0006](0006-types-node.md) | `@types/node` e `@types/pg` como dependências de desenvolvimento | Aprovado pelo autor em 2026-10-01 (adotado antes, na Fase 2) |
| [0007](0007-cronica-sem-viradas-de-dia.md) | Crônica sem as viradas de dia | Aprovado pelo autor em 2026-10-01 e implementado (filtro em `chronicleRows`) |
| [0008](0008-cliente-web-com-aparencia-de-editor.md) | Cliente web com aparência de editor, em vez de extensão do VS Code | Decidido pelo autor em 2026-10-01; implementado em F3W-T1 a F3W-T10; os seis pontos confirmados em 2026-10-01 (ponto 2: o vínculo GitHub fica desligado na v0.1) |
| [0009](0009-implantacao-no-coolify.md) | Implantação no Coolify, em três recursos | Decidido pelo autor em 2026-10-01; implantado no mesmo dia (banco, API e app no ar); GDD e roadmap atualizados |
| [0010](0010-version-informa-o-que-esta-ligado.md) | `GET /version` informa o que o servidor tem ligado (`features.githubDevice`) | Aprovado pelo autor em 2026-10-01; implementado em F3W-T8 |
| [0011](0011-ritmo-3x-no-mvp.md) | Ritmo 3× no MVP, configurável no servidor (`GAME_TIME_SCALE`) | Decidido pelo autor em 2026-10-01; implementado no mesmo dia |
| [0012](0012-pagina-de-apresentacao.md) | Página de apresentação em domínio próprio (`@lotg/landing`, um quarto recurso no Coolify) | Decidido pelo autor em 2026-10-01; implementado no mesmo dia; oito pontos a confirmar |
| [0013](0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md) | Regras da v0.2: tempo, ritmo, migração e economia (lote 1 de decisões do roadmap da v0.2) | Aplicado por delegação em 2026-10-01; confirmado pelo autor em 2026-10-05, com as mudanças do [ADR 0016](0016-respostas-do-autor-as-pendencias-da-v0.2.md) |
| [0014](0014-conselho-e-ameaca-na-v0.2.md) | Conselho e ameaça na v0.2 (lote 2 de decisões) | Aplicado por delegação em 2026-10-01; confirmado pelo autor em 2026-10-05, com as mudanças do [ADR 0016](0016-respostas-do-autor-as-pendencias-da-v0.2.md) |
| [0015](0015-cronica-sem-o-fecho-diario-do-desperdicio.md) | Crônica sem o fecho diário do desperdício (`storageWasted` fica em `GET /events` e no Relatório) | Aplicado por delegação em 2026-10-02, na tarefa V2C-T2; confirmado pelo autor em 2026-10-05 ([ADR 0016](0016-respostas-do-autor-as-pendencias-da-v0.2.md)) |
| [0016](0016-respostas-do-autor-as-pendencias-da-v0.2.md) | Respostas do autor às pendências da v0.2 (deserção e aviso da Torre em tempo real, furo da fome, depósitos, cartas, ordem das telas) | Aprovado pelo autor em 2026-10-05; implementação pendente (lote de correções da v0.2) |
| [0017](0017-regras-da-v0.3-herois-taverna-e-soldo.md) | Regras da v0.3: heróis, Taverna e soldo (lote 1 de decisões do roadmap da v0.3: relógios, publicação, soldo em atraso, Taverna, limite de heróis, a carta "Estrangeira ferida", poder em inteiros, ferimento e captura, sorteio por entidade, festival; com a tabela de atributos-base, traços e modelos de candidato) | Aprovado pelo autor em 2026-10-05, em sessão de perguntas: as decisões 2, 3 e 6 respondidas uma a uma (a 2, trocada por ele: tudo no `main`, `push` com versão estável), as outras em bloco, sem leitura item a item; a tabela de números foi proposta pelo agente e não foi lida. **Respostas de 2026-10-06**, com a Fase C implementada: o que venceu é cobrado (soldo e fome), a janela do atraso fica em 2 h reais, e a primeira publicação da v0.3 é a do fim da Fase D, com o `push` dado pelo autor. Implementadas as decisões das Fases B e C (9; 3, 4, 5, 6 e 10) |
| [0018](0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md) | Expedições, Mercado, Mestres e cartas na v0.3 (lote 2 de decisões: encruzilhada e Postura, catálogo de expedições, Covil limpo, equipamento, Mercado, caravanas, Mestres, lote 2 do Conselho, objetivos 11 a 16) | Aprovado pelo autor em 2026-10-05, em bloco, sem leitura item a item; o conteúdo narrativo (18 grafos e 24 cartas) é escrito pelo agente e entra como rascunho, não lido pelo autor; implementação pendente |
| [0019](0019-ferro-exercito-formacoes-e-combate-na-v0.4.md) | Ferro, exército, formações e combate na v0.4 (lote 1 de decisões: o lote 2 do Conselho na Fase H, o ouro medido, ferro, forja, desgaste e reparo, soldados, formações, prévia, batalha em inteiros, relógios, a Vigília, incursão sem exército, os bots, três publicações; e a herança F-1, F-4, E-51, E-54 e B-2) | Aprovado pelo autor em 2026-10-16, uma a uma, todas com a premissa recomendada; implementação pendente |
| [0020](0020-horda-cerco-e-cronica-do-ano.md) | Horda, presságios, sabotagem, Cerco, Crônica do Ano e cartas na v0.4 (lote 2 de decisões: 15 a 24) | Aprovado pelo autor em 2026-10-23, uma a uma, todas com a premissa recomendada; implementação pendente |
| [0021](0021-estatisticas-e-ranking.md) | Estatísticas do reino e ranking de ouro (aba Reino, `GET /v1/stats`, saída do ranking por conta) | Aprovado pelo autor em 2026-10-30 (três respostas: todos os feudos com opção de sair, pelo nome do feudo, totais + ranking + estatísticas do jogador); decisões técnicas do agente |
| [0022](0022-regras-da-v0.5.md) | Regras da v0.5 ("Mundo e Legado": regime rápido, Capela e relíquias, Ano 2, Trolls, Votos, Sementes e Legado, Mapa hexagonal, Postos Avançados e Temporadas; decisões D-1 a D-31) | Aceito pelo autor em 2026-11-17 (D-1 aprovada; D-2 a D-31 com a recomendação da tabela; D-31 sem itens da §8 até escolha explícita) |
| [0023](0023-regras-da-v0.6.md) | Escopo e regras da v0.6 ("Histórias que voltam": Renome, Rosto do feudo, Memória e Laços; Academia na v0.7; arte da maquete e movimento leve; teto de 12 expedições pontuadas por ano) | Aceito pelo autor em 2026-12-21 (E-1 a E-6 respondidas; E-7 a E-19 com a recomendação da tabela) |
| [0024](0024-entrada-com-senha-e-sessao-que-se-renova.md) | Nome e senha opcionais, sessão de um ano que se renova e renovação perdida que não derruba a conta (substitui em parte a 0005) | Pedida pelo autor em 2026-12-22 |
| [0025](0025-envelope-do-sino.md) | O segredo do Sino Submerso fica num envelope do servidor, fora da semente | Aceito pelo autor em 2026-12-22; implementado na V7A-T1 |
| [0026](0026-peso-das-feras-e-crescimento-por-vitoria.md) | Do Ano 2 em diante, Ogro ocupa 2 lugares na onda e Troll, 3; em Rei de Ferro a Horda cresce por Cerco vencido | Aprovado pelo autor em 2026-12-22; implementado na V7A-T5 |
| [0027](0027-anos-com-nome.md) | Do Ano 3 em diante, cada ano tem nome, cartas próprias, e a carta velha descansa um ano | Desenho aceito em 2026-12-22; implementado na V7B-T1 e V7B-T2; textos à espera do autor |
| [0028](0028-casas-vizinhas.md) | Do Ano 4 em diante, quatro casas vizinhas escrevem pela fila dos Ecos | Desenho aceito em 2026-12-22; implementado na V7C-T1 e V7C-T2; textos à espera do autor |
| [0029](0029-academia-e-feitos-longos.md) | A Academia ensina lições que viram costume, oito Feitos contam anos e a Torre não repete presságio | Desenho aceito em 2026-12-22; implementado na V7D-T1 e V7D-T2; textos à espera do autor |
| [0030](0030-licoes-da-primavera-e-do-verao.md) | As lições da primavera e do verão, e a Companhia que se paga (estado 54) | Textos aprovados pelo autor em 2026-12-23; tela pendente |
| [0031](0031-primeira-noite-e-portoes-fechados.md) | A primeira noite em quatro cenas, e os portões que fecham para quem some no Ano 1 (estado 55) | Regra e textos aprovados pelo autor em 2026-12-23; tela pendente |

Os ADRs 0003–0005 atendem aos pontos 1, 2 e 3 da revisão documental solicitados pelo usuário. Estão refletidos no GDD desde a versão 0.4 e no roadmap desde a 1.1 ([GAME_DESIGN.md](../../GAME_DESIGN.md), [MVP-ROADMAP.md](../../MVP-ROADMAP.md)). Não renumerar decisões existentes ao preencher os números reservados.

## Modelo para novas decisões

```markdown
# NNNN — Título

Data: AAAA-MM-DD
Estado: proposta | aprovada | consolidada | substituída por NNNN
Escopo: seções do GDD e tarefas do roadmap afetadas

## Contexto

Problema concreto e alternativas consideradas.

## Decisão

Contrato escolhido, limites e comportamento observável.

## Consequências e verificação

Custos, restrições e cenários que provam o contrato.
```
