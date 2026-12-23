# ADR 0030 — As lições da primavera e do verão, e a Companhia que se paga

- **Data:** 2026-12-23
- **Estado:** textos e nomes aprovados pelo autor em 2026-12-23, com as três frases da Companhia mudadas depois do
  ensaio; motor na V7E-T1 e V7E-T5, ensaio na V7E-T2. Tela e pinturas prontas na V7E-T6.
- **Escopo:** GDD §7.1, §14.11 e Apêndice E; estado 54. Continua a [ADR 0029](0029-academia-e-feitos-longos.md).

## Contexto

A Academia nasceu com lições só no outono e no inverno. O vitral tinha duas janelas vazias, o Feito "As Quatro Janelas"
ficava escondido, e o ouro do fim de jogo seguia parado.

## Decisão

1. **Seis lições.** Primavera: Centeio de inverno, Famílias inteiras e Taipa. Verão: Batedores, Companhia de passagem e
   Salga. A Escola de ofícios e o Mutirão do plano deram lugar à Taipa e à Salga.
2. **O ganho e o preço são do mesmo costume.** O Centeio só rende no inverno se já estava em vigor na virada do ano, isto
   é, se a primavera foi paga. Quem o aprende no meio do ano não paga nem colhe.
3. **O preço da Taipa vale sempre.** O atraso entra depois do teto de 8 horas da obra. Na Reconstrução vale só o desconto
   dela.
4. **Salga e Pedra de Sal não se somam.** Vale a que guarda mais: ter as duas nunca dá menos espaço do que ter uma só.
5. **Os Batedores desenham, não descobrem segredo.** O hexágono a mais segue a mesma ordem fixa do mapa, sem sorteio. Sem
   hexágono a desenhar, o saque não encolhe.
6. **A Companhia é um contrato, não um exército.** São 20 Espadachins em `academy.company`, à parte de `army.units`:
   - custam ouro e comida uma vez, sem devolução, no máximo um contrato por ano, do verão à primeira onda;
   - não ocupam Quartel nem casa, não comem, não recebem soldo, não desertam e não viram aldeões nem armas;
   - não entram em incursão, campanha, Renome, baixas do Cerco nem na conta da Finta;
   - só completam posto da Frente que já tem Espadachins do feudo, até o limite dele. Nunca abrem posto vazio: no ensaio,
     tapar os buracos das ondas 2 e 3 subia a Vitória em Rei de Ferro 16 pontos, e nem 5 soldados cabiam no corte;
   - são os primeiros a cair no posto deles e não se recuperam depois da onda;
   - saem na virada do ano, com Queda ou sem ela, antes do fechamento;
   - a Horda se lembra dela: quem luta na Frente entra na formação vista (`observeFormation`), contratado ou não. É
     intencional, faz parte do preço e já estava no que o ensaio mediu.

   Assim não há como transformar ouro em tropa que fica, nem tropa em ouro.
7. **O aviso diz a verdade antes de cobrar.** A visão conta quantos da Companhia têm lugar na formação de agora, pelo plano do
   Cerco deste ano ou, antes de ele ser marcado, pela Defesa ativa. As previsões de comida, lenha e depósito e a frase da
   virada da estação contam com a lição em curso que termina no caminho.
8. **Estado 54.** `academy.families` conta os recrutados da primavera até a próxima família de graça, e
   `academy.company` guarda o contrato. Só contadores: nada que o jogador não veja.

## Partida em andamento

Não há regra nova por ano. Os costumes já dependem de `rules.academy` (nunca antes do ano seguinte à 0.7.3), e cada um só
entra por ordem do jogador, com 12 dias de lição. O passo 53 → 54 escreve zero e nulo, sem evento e sem sorteio. No replay,
uma ordem dessas lições dada antes da versão foi recusada, e recusa não muda o estado; as aceitas vêm depois da fronteira.

## Consequências e verificação

- Os robôs da matriz não usam a Academia: as faixas antigas continuam medindo o jogo sem ela.
- `engine/src/customs.test.ts` divide o avanço, compara a visão quando só o oculto muda e junta quatro costumes com Voto,
  Bênção e Queda; `migrations-v54.test.ts` confere o passo; `content/src/academy.test.ts` gera os textos.
- O ensaio está em [balance-v0.7.md](../balance-v0.7.md#as-lições-da-primavera-e-do-verão).
