# ADR 0027 — Do Ano 3 em diante, cada ano tem nome, cartas próprias e memória curta

- **Data:** 2026-12-22
- **Estado:** desenho aceito pelo autor (roadmap da v0.7, G-6 e G-7); implementado na V7B-T1 e na V7B-T2.
  Os textos aguardam a leitura do autor.
- **Escopo:** GDD §7.1, §14.11 e §15.4; estado 51.

## Contexto

O catálogo do Conselho se gasta no Ano 1. No ritmo Rápido, do dia 11 em diante quase toda carta que
chega já foi vista. Mais cartas no mesmo sorteio só adiam o problema.

## Decisão

1. **O nome sai da semente, sem fluxo de sorteio.** Vale o que a casa viveu há mais tempo e, antes dele,
   o que nunca viveu. Oito anos não repetem; depois a ordem recomeça. Um nono nome não muda ano vivido.
2. **O nome do ano que vem é segredo até a virada.** No 19º dia do outono sai um sinal, que não diz o
   nome nem na visão nem nos dados do evento.
3. **Três cartas próprias** (primavera, verão e outono) tomam uma audiência no dia delas, sem sortear.
   Ficam fora de `councilCards`, com peso zero. A de outono não se repete quando o nome volta.
4. **Quatro cartas velhas trocam uma opção** pela do ano. Nunca há uma quarta, e a que o conselho aplica
   sozinho não sai. A carta guarda o ano em que chegou, porque pode ser respondida depois da virada.
5. **A carta do sorteio descansa um ano**, e nenhuma sai duas vezes no mesmo ano. A que ganhou opção do
   ano não descansa e pesa o triplo.
6. **Vale do Ano 3 em diante** e, na partida migrada, nunca antes do ano seguinte (`rules.years`). Até
   lá os sorteios são os de sempre: o Ano 1, que é o que pontua na Temporada, não muda.

## Consequências e verificação

- Quem lê a semente e o código pode prever a ordem dos nomes. Ela não vale ponto nem recurso, e por isso
  não usa o envelope do sino (ADR 0025).
- Nada do ano mexe na guerra, na pontuação ou nos presságios.
- `engine/src/years.test.ts` compara a mesma semente com e sem a regra até o fim do Ano 2, divide o
  avanço e confere a névoa; `migrations-v51.test.ts`, o passo; `content/src/years.test.ts`, os textos.
