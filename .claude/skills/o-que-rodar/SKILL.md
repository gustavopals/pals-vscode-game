---
name: o-que-rodar
description: Qual verificação rodar localmente conforme o que a tarefa tocou no Lords of the Guild (conteúdo, motor, estado, protocolo, servidor, app, landing, balanceamento). Use antes de concluir ou de fazer push.
---

# O que rodar por mudança

Vale o regime rápido do [roadmap §2](../../../docs/roadmap-v0.5.md#2-regime-rápido). Em todo caso, `pnpm typecheck` e
Prettier nos arquivos tocados (e ESLint se for código).

Todo Vitest roda com `nice -n 19` e `--maxWorkers=2`, uma suíte pesada por vez.

| Toquei | Rodo além de tipos e formato |
| --- | --- |
| Conteúdo | Teste focado, `test:guards` e o teste do motor da mecânica. |
| Motor ou regra | Teste focado e `test:guards`. |
| Forma do estado | O de cima, mais `fixtures`, `migrations`, `migration-replays` (em fatias, fora das sentinelas) e o teste do passo de migração. |
| Protocolo | `test:guards`. |
| Servidor | Integração focada, com banco e filtro sem `--`. |
| App | Teste da aba ou do módulo, `bundle` e o e2e alterado. |
| Landing | `page` e estilos, mais o cenário de tela alterado; refaça as capturas se forem afetadas. |
| Balanceamento | O de cima, e `test:matrix` na CI. |

Regras que acompanham a tabela:

- Antes de push, `pnpm test:changed`.
- Não rode `verify`, a matriz nem integração/e2e inteiros localmente, salvo medição exigida; a CI é o portão pesado.
  `test:matrix` leva cerca de 25 min e fica para a CI, que a divide em quatro fatias de retratos e uma do simulador.
- Uma fatia local de retratos: `MIGRATION_SLICE=1/4 nice -n 19 pnpm test:matrix:replays`.
- Balanceamento: `pnpm balance:sample` dá o sinal; `pnpm balance:measure` confere as 50 sementes. Só `--apply` grava
  `packages/sim-cli/src/__measured__/baseline.json`, depois de explicar cada diferença. Novidade: `pnpm novelty`.
- `UPDATE_GOLDEN=1` só no arquivo da tarefa, com o diff lido e explicado no commit. Golden alheio alterado é defeito.
- Não dispute o `db_test` entre integração, e2e e capturas; só rode em paralelo com bancos separados.
- Confira a saída sem `| tail`. Concluir exige o resultado do comando.
