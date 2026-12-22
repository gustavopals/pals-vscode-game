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
