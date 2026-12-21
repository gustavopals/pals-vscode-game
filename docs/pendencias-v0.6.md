# Pendências e dúvidas da v0.6

| Item | O que é | Vale enquanto não houver resposta |
| --- | --- | --- |
| **S-1** (V6A-T6, 2026-12-21) | **O terreno do mapa permite recuperar o gerador da Temporada.** Os sorteios partem de um hash de 32 bits da semente. Num ensaio simplificado, 18 hexágonos visíveis reduziram 4,3 bilhões de candidatos a 1,7 milhão em 40 s. Como o código é público, alguém dedicado poderia prever cartas e resultados antes do fecho, contra a intenção da D-27. Existe desde a Fase E da v0.5; não foi visto em uso. | **Resolvida em 2026-12-21** (`engine/secretSeed.ts`): Temporada nova nasce com semente `t2-…`, e mapa, variantes e cada fluxo saem de SHA-256 separados. As abertas antes terminam como começaram. |
| **M-1** (revisão da Fase A, 2026-12-21) | **Mestre à porta entra em instante diferente** quando uma perda no Cerco abre a vaga: olhar ou não o feudo muda a hora da entrada (5 de 110 partidas simuladas). Já existia na 0.5.0; não trava nem perde nada. | **Resolvida em 2026-12-21**: ele entra no instante em que a vaga abre, também por carta, incursão ou ordem. |
| **V-1** (V6A-T6) | Em janela de 900 ou 600 px de largura por 650 de altura, no pior caso do inverno, o cabeçalho preso ocupa 32% da aba (antes, 28%; limite 25%). | Rever com o panorama, na Fase B. |
