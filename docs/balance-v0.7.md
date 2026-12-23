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
