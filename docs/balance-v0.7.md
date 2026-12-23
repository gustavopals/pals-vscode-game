# Balanceamento da v0.7

> Medido em 2026-12-22 com `pnpm balance:measure`, 50 sementes por célula, nas três dificuldades, sobre as regras de
> guerra do [ADR 0026](decisions/0026-peso-das-feras-e-crescimento-por-vitoria.md). Números em
> `packages/sim-cli/src/__measured__/baseline.json`.

## O que mudou

Só a semana do ritmo Rápido, a única janela da matriz que chega ao Ano 2. As demais células saíram idênticas.

| Semana, Rápido | Antes | Depois |
|---|---|---|
| Regular em Senhor: pior fome | 25 h | 9 h |
| Regular em Senhor: Salão mais baixo | 4 | 5 |
| Regular em Senhor: maior sobra de ouro | 25.931 | 37.150 |
| Explorador em Senhor: maior atraso de soldo | 23,4 h | 10,4 h |
| Regular em Rei de Ferro: menor população | 4 | 8 |

Mais Cercos vencidos deixam mais prédios, mais soldados vivos e mais material parado.

## O caso que piorou

O Explorador em Camponês passou de 11 h para 60 h de fome na pior das 50 sementes (`pedra-alta-009`). Os Cercos saem
iguais nas duas regras. A diferença é que, com menos baixas no Ano 2, ficam 59 soldados e 5 aldeões num feudo de 65
lugares, e a tropa come mais do que o campo dá. O robô nunca dispensa soldados; o jogador pode, no Quartel, e o
dispensado volta a ser aldeão. Fica como limite do robô, não como mudança de regra.

A observar: vencer com poucas baixas pode deixar gente demais em armas. Um aviso em Hoje, quando a tropa come mais do que
o campo produz, ajudaria quem não percebe.

## Vitórias nos anos longos

Amostra de 10 sementes, perfil econômico, ritmo Rápido, medida na implementação (Vitória, com Gloriosa incluída):

| | Ano 2 | Anos 3 a 5 | Anos 6 a 9 |
|---|---|---|---|
| Senhor | 50% → 90% | 27% → 80% | 30% → 75% |
| Rei de Ferro | 10% → 50% | 7% → 43% | 0% → 30% |

Não medido: Camponês e os ritmos Normal e Tranquilo nos anos longos.

## Anos com nome (0.7.1)

Medido de novo em 2026-12-22, com o estado 51. Só a semana do ritmo Rápido muda, porque é a única que chega ao Ano 3. As
variações são pequenas e nos dois sentidos: a pior fome do Regular em Senhor vai de 9 h a 11 h, e a do Explorador em
Camponês, de 60 h a 56 h. Novidade em 6 partidas de 30 dias a 3×: de 7% para 41% nos dias 11 a 20, e de 3% para 16% nos
dias 21 a 30.

## Presságios sem repetição (0.7.3)

Medido de novo em 2026-12-23, com o estado 53, na CI: 30 diferenças, nenhuma com sentido único. Elas aparecem também no
Ano 1 e não vêm da Academia: sem a correção dos presságios, o Ano 1 sai idêntico ao da 0.7.2 (conferido em 200 partidas).
A Torre deixou de repetir o mesmo aviso, o painel guarda mais avisos distintos e o robô, que os lê, forma a tropa de outro
jeito.

- **Melhora:** a pior fome do Explorador em Camponês, no ritmo Rápido, cai de 56 h para 8 h; a do Dedicado em Senhor, de 3 h
  para zero.
- **Piora:** no Regular em Senhor, no ritmo Rápido, uma partida em 50 passa 48 h de jogo seguidas com o celeiro cheio, e não
  33 h. A meta de desperdício já não era cumprida nesse ritmo.
- **Temporada:** a pontuação mudou em 2 de 200 partidas, para mais.

## As lições da Academia

Medido em 2026-12-22, estado 53, ritmo Rápido, com `pnpm lessons`: 40 sementes por célula (`pedra-alta-001` a `-040`). Cada
partida corre até a virada do Ano 2 e se abre em cópias, uma sem lição e uma por lição. O robô é o mesmo; só muda que ele
ergue a Academia e pede aquela lição. A diferença é em pontos percentuais de Vitória, semente a semente, com o
erro-padrão.

**Regra de corte, escrita antes:** volta para a mesa a lição que sobe a Vitória mais de 5 pontos ou que não ajuda em nada.

### Senhor, Anos 2 a 7

| Perfil | Lição | Vitórias | Diferença (erro) | Gloriosas | Pontos/ano | Frio (h/ano) | Aldeões | Níveis | Madeira | Experiência/ano |
|---|---|---|---|---|---|---|---|---|---|---|
| Econômico | Nenhuma | 97,5% | — | 32,5% | 292 | 0,2 | 5,8 | 85,1 | 1407 | 4136 |
| Econômico | Valas e estrepes | 98,3% | +0,8 (1,0) | 37,9% | 298 | 0,4 | 6,0 | 85,4 | 1505 | 4120 |
| Econômico | Fogueiras falsas | 95,4% | -2,1 (2,0) | 46,7% | 300 | 0,3 | 6,1 | 85,4 | 1523 | 4061 |
| Econômico | Porões e passagens | 98,3% | +0,8 (1,2) | 38,3% | 298 | 0,4 | 6,1 | 85,8 | 1661 | 4129 |
| Econômico | Panela comum | 95,4% | -2,1 (1,5) | 37,5% | 293 | 0,1 | 5,7 | 85,5 | 1707 | 4064 |
| Econômico | Oficina coberta (fora) | 97,9% | +0,4 (1,4) | 37,1% | 296 | 0,4 | 5,9 | 85,5 | 1405 | 4140 |
| Econômico | Serões | 98,3% | +0,8 (1,2) | 37,1% | 297 | 0,4 | 6,1 | 85,8 | 1545 | 4707 |
| Explorador | Nenhuma | 97,5% | — | 38,8% | 351 | 0,3 | 6,5 | 92,0 | 2201 | 26888 |
| Explorador | Valas e estrepes | 96,7% | -0,8 (1,5) | 40,8% | 351 | 0,4 | 6,4 | 92,3 | 2178 | 27095 |
| Explorador | Fogueiras falsas | 97,1% | -0,4 (1,3) | 54,2% | 362 | 0,5 | 6,4 | 92,5 | 1959 | 27534 |
| Explorador | Porões e passagens | 97,1% | -0,4 (1,1) | 41,3% | 353 | 0,4 | 6,4 | 92,9 | 2314 | 27069 |
| Explorador | Panela comum | 97,9% | +0,4 (1,3) | 39,2% | 353 | 0,1 | 6,3 | 92,8 | 2286 | 26922 |
| Explorador | Oficina coberta (fora) | 97,1% | -0,4 (1,3) | 41,3% | 353 | 0,8 | 6,3 | 92,6 | 2053 | 27034 |
| Explorador | Serões | 97,9% | +0,4 (0,9) | 40,8% | 354 | 0,4 | 6,5 | 92,8 | 2267 | 27237 |
| Preguiçoso | Nenhuma | 0,0% | — | 0,0% | 57 | 0,0 | 35,4 | 55,0 | 2656 | 1000 |
| Preguiçoso | Valas e estrepes | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 35,4 | 54,9 | 2589 | 1000 |
| Preguiçoso | Fogueiras falsas | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 35,4 | 54,8 | 2559 | 1000 |
| Preguiçoso | Porões e passagens | 0,0% | 0,0 (0,0) | 0,0% | 65 | 0,0 | 49,6 | 62,5 | 3337 | 1000 |
| Preguiçoso | Panela comum | 0,0% | 0,0 (0,0) | 0,0% | 56 | 0,0 | 34,9 | 54,7 | 2570 | 1000 |
| Preguiçoso | Oficina coberta (fora) | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 35,4 | 54,8 | 2542 | 1000 |
| Preguiçoso | Serões | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 35,4 | 54,8 | 2559 | 1797 |

### Rei de Ferro, Anos 2 a 5

| Perfil | Lição | Vitórias | Diferença (erro) | Gloriosas | Pontos/ano | Frio (h/ano) | Aldeões | Níveis | Madeira | Experiência/ano |
|---|---|---|---|---|---|---|---|---|---|---|
| Econômico | Nenhuma | 78,1% | — | 19,4% | 247 | 0,7 | 9,8 | 80,9 | 1231 | 2463 |
| Econômico | Valas e estrepes | 80,0% | +1,9 (3,8) | 20,0% | 250 | 0,4 | 10,5 | 81,4 | 1205 | 2691 |
| Econômico | Fogueiras falsas | 76,3% | -1,9 (3,4) | 21,9% | 246 | 0,3 | 10,5 | 81,2 | 1207 | 2604 |
| Econômico | Porões e passagens | 79,4% | +1,3 (4,4) | 18,1% | 248 | 0,3 | 11,2 | 81,9 | 1317 | 2554 |
| Econômico | Panela comum | 78,1% | 0,0 (4,2) | 15,0% | 244 | 0,0 | 10,2 | 81,5 | 1472 | 2420 |
| Econômico | Oficina coberta (fora) | 81,9% | +3,8 (3,6) | 16,3% | 250 | 0,6 | 10,4 | 81,6 | 1180 | 2559 |
| Econômico | Serões | 80,0% | +1,9 (4,2) | 18,1% | 249 | 0,3 | 10,4 | 81,5 | 1278 | 2808 |
| Explorador | Nenhuma | 76,3% | — | 12,5% | 286 | 0,6 | 11,1 | 85,1 | 1590 | 19322 |
| Explorador | Valas e estrepes | 83,8% | +7,5 (3,6) | 15,6% | 300 | 0,9 | 10,6 | 85,1 | 1632 | 19583 |
| Explorador | Fogueiras falsas | 70,6% | -5,6 (4,1) | 20,6% | 283 | 1,1 | 11,0 | 84,7 | 1599 | 19211 |
| Explorador | Porões e passagens | 76,9% | +0,6 (3,7) | 13,8% | 287 | 0,8 | 10,9 | 85,4 | 1712 | 19388 |
| Explorador | Panela comum | 81,9% | +5,6 (3,8) | 14,4% | 296 | 0,3 | 10,2 | 85,0 | 1756 | 19623 |
| Explorador | Oficina coberta (fora) | 78,1% | +1,9 (3,9) | 13,1% | 289 | 1,5 | 10,7 | 84,8 | 1500 | 19213 |
| Explorador | Serões | 78,8% | +2,5 (3,4) | 15,6% | 292 | 1,1 | 10,4 | 84,9 | 1641 | 19539 |

### O que foi decidido

- **Valas e estrepes: recalibrada.** Nas três alas, em Rei de Ferro, subia +6,3 (4,1) no Econômico e
  +10,0 (3,8) no Explorador, acima do limite. Agora só seguram a Frente do Centro, e é essa versão que está nas
  tabelas. O Explorador ainda marcou +7,5 (3,6). Por isso ela foi medida em outras 40 sementes
  (`--skip 40`): +0,6 (3,2) e 0,0 (4,7). Na média das 80 sementes e dos dois perfis, +2,5. **Fica.**
- **Fogueiras falsas: fica, com ressalva.** Não melhora a Vitória (de −5,6 a −0,4, tudo a menos de dois erros), mas rende mais
  Vitórias Gloriosas nos dois perfis ativos, até +15 pontos em Senhor. É uma troca: vence-se melhor, não mais vezes. Merece
  nova medida depois da tela. Medida de novo em Senhor depois que o ganho e o preço passaram a seguir o plano da Horda:
  números idênticos.
- **Porões e passagens: fica.** Não muda a Vitória. Ajuda quem cai: o Preguiçoso, que perde todo Cerco, termina o ano com
  50 aldeões em vez de 35 e com 7 níveis a mais.
- **Panela comum: fica.** O frio cai à metade ou a menos, e nos dois perfis ativos sobra madeira. O +5,6 do Explorador em
  Rei de Ferro é ruído: ela não toca na guerra, e no Econômico deu zero.
- **Oficina coberta: ficou fora.** Obra começada no inverno sem o atraso da neve, em troca de 25% mais lenha. Ela faz o que
  promete: cada obra de inverno sai em um terço menos de tempo. Só que quase não há obra de inverno: de 0,3 a 0,5 por ano nos
  perfis ativos e 1,4 no Preguiçoso, e a economia fica em menos de uma hora de jogo por ano. Em troca, o frio do Explorador mais que
  dobra. Não há número que conserte isso; ela precisa de outra ideia. O texto está pronto e guardado no branch
  `v7-academia-oficina`.
- **Serões: fica.** Só dá experiência: +14% no Econômico e +80% no Preguiçoso, que quase não usa os heróis.

### Limites

- Robô não é gente. Ele ensaia a defesa com os presságios que não são vagos, e por isso paga o preço das Fogueiras à
  maneira dele; quem lê a Crônica com atenção pode sentir mais.
- Em Senhor, o Econômico e o Explorador já vencem 97%: ali só dá para ver se uma lição atrapalha.
- Panela, Oficina e Serões não tocam no Cerco e mesmo assim variam até 5,6 pontos. É o tamanho do ruído.
- Só uma lição por partida. Não medidos: duas ou mais juntas, os ritmos Normal e Tranquilo, Camponês e os Anos 8 e 9.
- Cada célula de lição custa perto de um minuto com 4 processos, no padrão de 5 anos.

## As lições da primavera e do verão

`pnpm lessons`, estado 54, ritmo Rápido, 40 sementes por célula, do mesmo jeito da seção anterior: Senhor nos Anos 2 a 7 e
Rei de Ferro nos Anos 2 a 5, com os três perfis.

**Regra de corte, escrita antes da medida:**

1. Sai a lição que sobe a Vitória mais de 5 pontos. Se um perfil passar do limite, ela é medida em outras 40 sementes
   (`--skip 40`) e vale a média das 80.
2. Sai a que não ajuda em nada. Cada uma precisa melhorar o que promete, com o robô jogando igual: comida ao fim do ano
   (Centeio e Salga), aldeões ou famílias (Famílias inteiras), níveis (Taipa), hexágonos (Batedores), contratos cumpridos e
   gente na muralha (Companhia).
3. Sai também a que derruba a Vitória mais de 5 pontos na média das 80 sementes.
4. Quatro costumes juntos seguem o mesmo limite de 5 pontos. Se passarem, muda o número da lição que mais pesa.

Os quatro juntos são Centeio, Companhia, Porões e Panela, já em vigor na virada do Ano 2: nas outras linhas, o robô ergue a
Academia e pede a lição. "Companhia nas ondas" soma quem lutou nas três ondas do ano. O "·" marca coluna que não foi guardada
nessa medida.

### Senhor, Anos 2 a 7 (primavera e verão)

| Perfil | Lição | Vitórias | Diferença (erro) | Gloriosas | Pontos/ano | Frio (h/ano) | Fome (h/ano) | Aldeões | Níveis | Comida | Ouro | Soldados | Hexágonos | Famílias/ano | Companhia nas ondas/ano |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Econômico | Nenhuma | 97,5% | — | 32,5% | 292 | 0,2 | 0,0 | 5,8 | 85,1 | 2567 | 22055 | 54,5 | 1,0 | 0,0 | 0,0 |
| Econômico | Centeio de inverno | 95,4% | -2,1 (1,4) | 34,6% | 290 | 0,3 | 0,5 | 4,6 | · | 3114 | 20947 | 53,5 | 1,0 | 0,0 | 0,0 |
| Econômico | Famílias inteiras | 97,1% | -0,4 (1,3) | 41,3% | 299 | 0,4 | 0,0 | 5,7 | · | 2588 | 20230 | 56,1 | 1,0 | 1,4 | 0,0 |
| Econômico | Taipa | 97,1% | -0,4 (1,3) | 37,1% | 295 | 0,3 | 0,0 | 5,9 | 85,8 | 2543 | 21985 | 55,7 | 1,0 | 0,0 | 0,0 |
| Econômico | Batedores | 98,3% | +0,8 (1,2) | 38,3% | 298 | 0,4 | 0,0 | 6,1 | · | 2605 | 21863 | 54,8 | 1,0 | 0,0 | 0,0 |
| Econômico | Companhia de passagem | 97,9% | +0,4 (1,3) | 32,1% | 293 | 0,2 | 0,0 | 6,1 | 85,4 | 2586 | 19078 | 54,1 | 1,0 | 0,0 | 19,2 |
| Econômico | Salga | 94,2% | -3,3 (2,2) | 29,2% | 284 | 0,6 | 1,9 | 4,3 | · | 3939 | 19101 | 52,3 | 1,0 | 0,0 | 0,0 |
| Econômico | Quatro juntos | 93,8% | -3,8 (1,8) | 33,3% | 287 | 0,2 | 0,4 | 4,2 | 85,0 | 3280 | 18101 | 54,5 | 1,0 | 0,0 | 16,8 |
| Explorador | Nenhuma | 97,5% | — | 38,8% | 351 | 0,3 | 0,0 | 6,5 | 92,0 | 2633 | 20060 | 58,1 | 17,0 | 0,0 | 0,0 |
| Explorador | Centeio de inverno | 97,5% | 0,0 (1,3) | 36,7% | 349 | 0,4 | 0,0 | 5,2 | · | 3448 | 19057 | 59,4 | 17,9 | 0,0 | 0,0 |
| Explorador | Famílias inteiras | 98,3% | +0,8 (1,0) | 42,1% | 355 | 0,4 | 0,0 | 6,2 | · | 2658 | 20420 | 59,0 | 17,5 | 1,4 | 0,0 |
| Explorador | Taipa | 97,5% | 0,0 (1,2) | 42,9% | 355 | 0,4 | 0,0 | 6,4 | 92,8 | 2734 | 19878 | 58,6 | 17,7 | 0,0 | 0,0 |
| Explorador | Batedores | 97,9% | +0,4 (1,3) | 42,1% | 355 | 0,6 | 0,0 | 6,5 | · | 2749 | 16728 | 58,9 | 26,1 | 0,0 | 0,0 |
| Explorador | Companhia de passagem | 98,3% | +0,8 (1,0) | 43,3% | 356 | 0,4 | 0,0 | 6,8 | 92,5 | 2736 | 17078 | 57,7 | 17,6 | 0,0 | 14,4 |
| Explorador | Salga | 93,3% | -4,2 (1,4) | 35,0% | 340 | 0,4 | 0,0 | 4,4 | · | 3893 | 13912 | 55,1 | 17,0 | 0,0 | 0,0 |
| Explorador | Quatro juntos | 96,7% | -0,8 (1,6) | 39,6% | 350 | 0,1 | 0,0 | 4,9 | 91,8 | 3669 | 15131 | 56,9 | 18,1 | 0,0 | 9,9 |
| Preguiçoso | Nenhuma | 0,0% | — | 0,0% | 57 | 0,0 | 0,2 | 35,4 | 55,0 | 2490 | 16714 | 0,6 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Centeio de inverno | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,2 | 34,7 | · | 2687 | 16847 | 1,2 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Famílias inteiras | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,2 | 35,0 | · | 2465 | 16349 | 0,7 | 1,0 | 1,4 | 0,0 |
| Preguiçoso | Taipa | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,2 | 35,1 | 54,7 | 2474 | 16162 | 0,7 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Batedores | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,2 | 35,4 | · | 2473 | 16416 | 0,6 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Companhia de passagem | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,2 | 35,3 | 54,6 | 2419 | 15323 | 0,6 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Salga | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,0 | 35,4 | · | 3393 | 15361 | 0,6 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Quatro juntos | 0,0% | 0,0 (0,0) | 0,0% | 65 | 0,0 | 0,0 | 49,7 | 63,1 | 3782 | 39414 | 0,5 | 1,0 | 0,0 | 0,0 |

### Rei de Ferro, Anos 2 a 5 (primavera e verão)

| Perfil | Lição | Vitórias | Diferença (erro) | Gloriosas | Pontos/ano | Frio (h/ano) | Fome (h/ano) | Aldeões | Níveis | Comida | Ouro | Soldados | Hexágonos | Famílias/ano | Companhia nas ondas/ano |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Econômico | Nenhuma | 78,1% | — | 19,4% | 247 | 0,7 | 0,0 | 9,8 | 80,9 | 2229 | 22106 | 34,3 | 1,0 | 0,0 | 0,0 |
| Econômico | Centeio de inverno | 85,0% | +6,9 (3,3) | 19,4% | 258 | 0,4 | 0,0 | 8,3 | · | 2650 | 22762 | 38,1 | 1,0 | 0,0 | 0,0 |
| Econômico | Famílias inteiras | 81,9% | +3,8 (3,6) | 18,8% | 253 | 0,4 | 0,0 | 10,5 | · | 2267 | 25214 | 35,6 | 1,0 | 2,5 | 0,0 |
| Econômico | Taipa | 81,3% | +3,1 (3,9) | 18,1% | 252 | 0,3 | 0,0 | 10,1 | 82,7 | 2297 | 21537 | 37,3 | 1,0 | 0,0 | 0,0 |
| Econômico | Batedores | 80,0% | +1,9 (4,2) | 17,5% | 248 | 0,3 | 0,0 | 10,4 | · | 2262 | 22651 | 36,5 | 1,0 | 0,0 | 0,0 |
| Econômico | Companhia de passagem | 82,5% | +4,4 (3,6) | 20,0% | 254 | 0,3 | 0,0 | 10,2 | 81,3 | 2294 | 23137 | 34,5 | 1,0 | 0,0 | 17,9 |
| Econômico | Salga | 78,1% | 0,0 (4,0) | 14,4% | 242 | 0,5 | 0,0 | 6,0 | · | 2599 | 16340 | 33,1 | 1,0 | 0,0 | 0,0 |
| Econômico | Quatro juntos | 79,4% | +1,3 (4,2) | 16,9% | 246 | 0,0 | 0,0 | 8,1 | 82,0 | 2846 | 20644 | 36,6 | 1,0 | 0,0 | 10,5 |
| Explorador | Nenhuma | 76,3% | — | 12,5% | 286 | 0,6 | 0,2 | 11,1 | 85,1 | 2455 | 25336 | 33,3 | 15,0 | 0,0 | 0,0 |
| Explorador | Centeio de inverno | 76,3% | 0,0 (4,0) | 18,1% | 289 | 1,0 | 0,3 | 9,0 | · | 2901 | 22452 | 34,4 | 15,4 | 0,0 | 0,0 |
| Explorador | Famílias inteiras | 81,3% | +5,0 (3,7) | 15,6% | 297 | 1,3 | 0,3 | 10,7 | · | 2403 | 24257 | 31,3 | 15,6 | 2,8 | 0,0 |
| Explorador | Taipa | 78,8% | +2,5 (3,7) | 18,1% | 295 | 1,1 | 0,3 | 10,3 | 86,3 | 2430 | 22541 | 34,3 | 15,6 | 0,0 | 0,0 |
| Explorador | Batedores | 76,9% | +0,6 (3,5) | 15,0% | 289 | 0,9 | 0,3 | 10,5 | · | 2427 | 22843 | 32,3 | 21,0 | 0,0 | 0,0 |
| Explorador | Companhia de passagem | 78,8% | +2,5 (3,8) | 13,1% | 291 | 0,5 | 0,4 | 11,5 | 85,2 | 2421 | 22818 | 32,6 | 15,4 | 0,0 | 16,6 |
| Explorador | Salga | 76,9% | +0,6 (3,5) | 13,8% | 288 | 1,2 | 1,2 | 5,9 | · | 2639 | 15654 | 32,2 | 15,8 | 0,0 | 0,0 |
| Explorador | Quatro juntos | 79,4% | +3,1 (3,4) | 18,1% | 296 | 0,2 | 0,1 | 10,3 | 86,1 | 3127 | 24903 | 35,5 | 15,3 | 0,0 | 12,4 |
| Preguiçoso | Nenhuma | 0,0% | — | 0,0% | 57 | 0,0 | 0,2 | 35,4 | 52,3 | 1416 | 15048 | 0,3 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Centeio de inverno | 0,0% | 0,0 (0,0) | 0,0% | 56 | 0,0 | 0,2 | 34,7 | · | 1921 | 12423 | 1,3 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Famílias inteiras | 0,0% | 0,0 (0,0) | 0,0% | 55 | 0,0 | 0,3 | 34,5 | · | 1423 | 13405 | 0,6 | 1,0 | 0,7 | 0,0 |
| Preguiçoso | Taipa | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,3 | 35,8 | 53,4 | 1457 | 13257 | 0,5 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Batedores | 0,0% | 0,0 (0,0) | 0,0% | 55 | 0,0 | 0,3 | 34,5 | · | 1426 | 13541 | 0,7 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Companhia de passagem | 0,0% | 0,0 (0,0) | 0,0% | 55 | 0,0 | 0,2 | 34,5 | 52,0 | 1375 | 12135 | 0,7 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Salga | 0,0% | 0,0 (0,0) | 0,0% | 57 | 0,0 | 0,0 | 35,9 | · | 1945 | 11824 | 0,5 | 1,0 | 0,0 | 0,0 |
| Preguiçoso | Quatro juntos | 0,0% | 0,0 (0,0) | 0,0% | 65 | 0,0 | 0,0 | 50,5 | 60,7 | 2392 | 22359 | 0,8 | 1,0 | 0,0 | 0,0 |

### Rei de Ferro, sementes 41 a 80 (`--skip 40`)

| Perfil | Lição | Vitórias | Diferença (erro) | Gloriosas | Pontos/ano | Frio (h/ano) | Fome (h/ano) | Aldeões | Níveis | Comida | Ouro | Soldados | Hexágonos | Famílias/ano | Companhia nas ondas/ano |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Econômico | Nenhuma | 86,3% | — | 13,8% | 256 | 0,5 | 0,0 | 10,1 | 81,7 | 2271 | 25894 | 35,1 | 1,0 | 0,0 | 0,0 |
| Econômico | Centeio de inverno | 87,5% | +1,3 (3,3) | 11,9% | 256 | 0,2 | 0,0 | 7,3 | 82,2 | 2687 | 23424 | 38,8 | 1,0 | 0,0 | 0,0 |
| Econômico | Famílias inteiras | 83,1% | -3,1 (3,5) | 11,3% | 249 | 0,2 | 0,0 | 9,8 | 82,3 | 2209 | 24286 | 35,2 | 1,0 | 2,6 | 0,0 |
| Econômico | Companhia de passagem | 79,4% | -6,9 (3,0) | 18,1% | 248 | 0,2 | 0,0 | 10,2 | 82,1 | 2205 | 21645 | 35,6 | 1,0 | 0,0 | 18,0 |
| Econômico | Quatro juntos | 81,9% | -4,4 (3,7) | 21,3% | 253 | 0,1 | 0,0 | 7,7 | 81,5 | 2822 | 22700 | 37,6 | 1,0 | 0,0 | 14,8 |
| Explorador | Nenhuma | 69,4% | — | 8,8% | 272 | 0,3 | 0,0 | 11,2 | 84,5 | 2461 | 23205 | 29,3 | 15,8 | 0,0 | 0,0 |
| Explorador | Centeio de inverno | 70,0% | +0,6 (3,5) | 16,9% | 277 | 0,5 | 0,0 | 9,1 | 84,1 | 2844 | 22124 | 31,9 | 16,0 | 0,0 | 0,0 |
| Explorador | Famílias inteiras | 70,6% | +1,3 (4,1) | 11,3% | 275 | 0,6 | 0,0 | 11,0 | 84,4 | 2449 | 24863 | 31,0 | 16,2 | 2,9 | 0,0 |
| Explorador | Companhia de passagem | 75,0% | +5,6 (4,4) | 18,1% | 288 | 0,5 | 0,1 | 11,7 | 84,3 | 2469 | 23606 | 30,4 | 18,1 | 0,0 | 16,6 |
| Explorador | Quatro juntos | 74,4% | +5,0 (4,5) | 11,3% | 281 | 0,2 | 0,0 | 8,7 | 85,0 | 3091 | 20370 | 32,2 | 15,6 | 0,0 | 13,4 |

### O que foi decidido sobre a primavera e o verão

As seis ficam. Médias das 80 sementes em Rei de Ferro, para quem chegou perto do limite na primeira medida:

| Lição | Econômico | Explorador |
|---|---|---|
| Centeio de inverno | +4,1 | +0,3 |
| Famílias inteiras | +0,3 | +3,1 |
| Companhia de passagem | -1,3 | +4,1 |
| Quatro juntos | -1,6 | +4,1 |

- **Centeio de inverno: fica.** O feudo termina o ano com 16% a 31% mais comida nos perfis ativos, e 8% e 36% no
  Preguiçoso. Em troca, os ativos ficam com um a três aldeões a menos.
- **Famílias inteiras: fica.** Nos perfis ativos, de 1,4 a 2,8 famílias por ano vêm de graça. Como as outras chegadas demoram mais, o total de
  aldeões quase não muda.
- **Taipa: fica, e é a mais discreta.** Os perfis ativos ganham de 0,7 a 1,8 nível de edifício. O Preguiçoso ganha um em Rei de
  Ferro e perde 0,3 em Senhor.
- **Batedores: fica.** O Explorador desenha 26 hexágonos em vez de 17 em Senhor, e 21 em vez de 15 em Rei de Ferro. Quem não
  manda expedição não sente nada.
- **Companhia de passagem: mudou de forma.** Na primeira versão ela também abria posto vazio da Frente, e a Vitória em Rei de
  Ferro subia +14,4 (3,7) e +18,1 (3,8). O número de soldados não resolvia, porque o que pesava era tapar os buracos das ondas 2
  e 3:

  | Forma medida em Rei de Ferro | Econômico | Explorador |
  |---|---|---|
  | 20 soldados, também em posto vazio | +14,4 (3,7) | +18,1 (3,8) |
  | 8 soldados | +9,4 (3,5) | +7,5 (4,2) |
  | 5 soldados | +9,4 (4,0) | +5,6 (3,6) |
  | 20 soldados, só na primeira onda | +1,9 (3,8) | 0,0 (3,0) |
  | 20 soldados, nas duas primeiras ondas | +10,6 (3,2) | +8,8 (3,2) |
  | **20 soldados, só completando Espadachins** | **+4,4 (3,6)** | **+2,5 (3,8)** |

  A última ficou. Em Senhor, o ouro parado no fim do ano cai perto de 3 mil, o preço do contrato. Quem não tem Espadachins na
  Frente paga à toa: o Preguiçoso contratou e não pôs ninguém em campo. Por isso a tela avisa antes de cobrar.
- **Salga: fica, com ressalva.** O ano termina com 7% a 53% mais comida, mas em Senhor a Vitória caiu -3,3 (2,2) e -4,2 (1,4), dentro
  do limite. O preço em ouro não explica: com a Mina rendendo 9/10 deu -2,9 e -1,7, e sem preço nenhum, -2,9 e -2,9. A hipótese é
  a rotina do robô, que persegue o depósito maior e recruta menos. Merece nova medida depois da tela.
- **Quatro juntos: passam.** De -3,8 (1,8) a -0,8 em Senhor; em Rei de Ferro, a tabela acima. As lições não se multiplicam.

### Limites da segunda medida

- As linhas de Centeio, Famílias, Batedores e Salga vêm da primeira corrida do dia, antes da mudança da Companhia, que não as
  toca. A linha "Nenhuma" saiu idêntica nas duas corridas.
- As formas descartadas da Companhia, menos a primeira, foram medidas só em Rei de Ferro, sem o Preguiçoso. Nenhuma foi repetida
  com `--skip 40`.
- O robô não muda a formação por causa da Companhia. Quem abrir lugar entre os Espadachins deve tirar mais dela.
- Só um grupo de quatro costumes foi medido. Faltam os outros, os ritmos Normal e Tranquilo, Camponês e os Anos 8 e 9.
