# ADR 0029 — A Academia ensina lições que viram costume, e oito Feitos contam anos

- **Data:** 2026-12-22
- **Estado:** desenho aceito pelo autor no roadmap da v0.7 (Fase D, G-8 e G-9); implementado na V7D-T1 e na
  V7D-T2. A tela e a leitura dos textos pelo autor ficam pendentes.
- **Escopo:** GDD §6.1, §7.1, §14.11 e Apêndice E; estado 53.

## Contexto

Do Ano 2 em diante o ouro sobra e as regras do feudo já não mudam. Faltava uma escolha de longo prazo que não
virasse árvore de pesquisa nem punisse quem não escolhe.

## Decisão

1. **Um costume por estação.** Cada lição muda uma regra e fica até ser trocada. Entram cinco, três do outono e
   duas do inverno; a sexta, Oficina coberta, ficou fora no ensaio. Primavera e verão ficam para depois.
2. **Do Ano 2 em diante** e, na partida migrada, nunca antes do ano seguinte (`rules.academy`). O Ano 1 e a
   Temporada não mudam.
3. **Nenhum sorteio novo.** As Valas param o golpe depois de gastar a sorte dele, e a batalha segue com os
   mesmos números.
4. **O preço é ouro e vez:** de 500 a 2.500, uma lição por ano no Rápido e duas nos outros ritmos. Não pedir
   nada não custa nada.
5. **Quem é trocado vai embora e deixa um Eco** no ano seguinte, sempre com uma opção sem custo.
6. **Os Feitos longos não dão ponto** e leem o passado que o estado já guarda. Só as Promessas cumpridas contam
   do estado 53 em diante, com a do ano corrente. Numa partida antiga, os já feitos saem em uma linha só.
7. **Ordem do instante.** A lição termina depois dos postos e antes da forja. Na virada do ano, espera o
   fechamento do ano velho. Os Feitos longos vêm depois do nome do ano.
8. **O presságio não se repete, sem regra por ano.** Os dois sorteios da Torre continuam nos mesmos instantes.
   Se o presságio já está em `horde.omens` com a mesma revisão, onda e texto, ou se o Cerco do ano acabou, nada
   é gravado nem emitido. Não usa `rules`: não muda forma, sorteio nem regra de ponto, e o replay de uma partida
   em andamento recomeça na fronteira 52 → 53. A Crônica do Ano 1 e da Temporada fica com menos linhas repetidas.
   O presságio pago por carta ou objetivo não muda.
   **Não é só texto:** o painel guarda seis presságios, e sem os repetidos eles contam mais; a prévia sabe mais, e o
   Plano pode mudar. Em 200 partidas de robô, sem a correção o Ano 1 sai idêntico ao da 0.7.2; com ela, a pontuação do
   Ano 1 mudou em duas, para mais (79 → 85 e 263 → 338). Vale também para a Temporada em curso.
9. **As Fogueiras seguem o plano da Horda.** O plano que nasce sob elas leva `decoy: true`, e o ganho e o preço valem
   até a virada, mesmo que a lição seja trocada. Quem as aprende com o plano já feito espera o próximo outono.
10. **Toda lição passa por um ensaio** com e sem ela, nas mesmas 40 sementes (`pnpm lessons`), antes de entrar.
   A tabela e os cortes estão em [balance-v0.7.md](../balance-v0.7.md#as-lições-da-academia).

## Consequências e verificação

- Os robôs da matriz não usam a Academia: as faixas antigas continuam medindo o jogo sem ela.
- Duas ondas podem render o mesmo texto vago; são presságios diferentes e os dois aparecem.
- `engine/src/academy.test.ts` compara o Ano 1 com e sem a regra, divide o avanço e confere a névoa;
  `longFeats.test.ts`, os Feitos; `migrations-v53.test.ts`, o passo; `omens.repeat.test.ts`, a Torre;
  `content/src/academy.test.ts`, os textos.
