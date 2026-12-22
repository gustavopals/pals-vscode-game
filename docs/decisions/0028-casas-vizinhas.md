# ADR 0028 — Do Ano 4 em diante, quatro casas vizinhas escrevem pela fila dos Ecos

- **Data:** 2026-12-22
- **Estado:** desenho aceito pelo autor no roadmap da v0.7 (Fase C); implementado na V7C-T1 e na V7C-T2.
  Os textos aguardam a leitura do autor.
- **Escopo:** GDD §7.1 e §14.11; estado 52.

## Contexto

Os anos com nome renovam o Conselho, mas não têm gente que dure de um ano para o outro. Faltava alguém que
lembrasse, envelhecesse e deixasse herdeiro, sem criar punição para quem se ausenta.

## Decisão

1. **Duas cartas por ano, na fila dos Ecos.** Mesmo intervalo de 21 dias, mesmo limite de duas à espera,
   mesmo comando e mesmos eventos. Com Eco e carta prontos, alternam.
2. **Nenhum sorteio.** A ordem das casas sai da semente; o resto, do que já chegou.
3. **Só o calendário envelhece.** Apresentação, aperto (um ano ou mais) e herança (três anos ou mais).
4. **A estima vai de −2 a 2, só muda por resposta e só escolhe a versão da carta seguinte.** Em zero, vale a
   versão amigável. Toda opção diz o que a casa acha dela.
5. **Vale do Ano 4 em diante** e, na partida migrada, nunca antes do ano seguinte (`rules.neighbors`).
6. **O estado difere do esboço do planejamento.** Em vez de etapa, ano e encontros por casa, guarda a lista
   das cartas chegadas e a estima. A etapa e a idade são contadas dela e não podem divergir.
7. **As histórias tardias dos anos com nome já existiam** (0.7.1). A V7C-T2 define a convivência com as casas e
   prova as 16 respostas; não cria histórias novas, para respeitar o teto de leituras da G-7.

## Consequências e verificação

- Quem lê a semente e o código prevê a ordem das casas. Ela não vale ponto nem recurso.
- Quem se ausenta por anos acha no máximo duas histórias, e a herança se atrasa com ele.
- `engine/src/neighbors.test.ts` compara a mesma semente com e sem a regra até o fim do Ano 3, inclusive a de
  Temporada, divide o avanço e confere a névoa; `migrations-v52.test.ts`, o passo;
  `content/src/neighbors.test.ts`, os textos.
