# Balanceamento da v0.6

> Medido em 2026-12-22 com `pnpm -s sim -- --matrix`, 50 sementes por célula, nas três dificuldades:
> estado v49, com as Fases A a D. São guardas de regressão, **não metas aprovadas pelo autor**.

## O que mudou

Mudaram **12 das 72 células**, quase todas na semana do Rápido (três anos de jogo), para os dois lados.
O primeiro ano, o Normal e o Tranquilo ficaram praticamente iguais. A causa é o caminho: os robôs
passaram a responder às histórias, a fazer a Promessa e a decidir os laços, e cada ordem nova desloca o
que vem depois.

| Célula (semana do Rápido) | Antes | Agora |
| --- | --- | --- |
| Senhor, Regular: maior fome | 9 h | **25 h**, em uma semente |
| Senhor, Regular: maior frio | 15 h | 7 h |
| Senhor, Regular: maior sequência desperdiçando | 69 h | 33 h |
| Senhor, Explorador: maior fome | 14 h | 11 h |
| Senhor, Explorador: maior ouro parado | 32.430 | 48.087 |
| Camponês, Explorador: maior ouro parado | 22.334 | 51.149 |
| Rei de Ferro, Regular: maior fome e maior frio | 8 h e 7 h | 14 h e 15 h |
| Rei de Ferro, Dedicado: maior ouro parado | 103.321 | 65.284 |

As faixas guardam o **pior caso**. Na média, nada piorou: comparando as mesmas 50 sementes do Regular em
Senhor antes e depois, 7 feudos passam fome nas duas versões, a população final média vai de 15,0 para
16,7, e Quedas (1,9 em três anos) e ouro ficam iguais.

As 25 h de fome são da semente 009. Não vêm das histórias: o robô treinou 40 soldados em duas visitas e
ficou com 3 aldeões para plantar.

## Cercos

Com e sem a Memória, em 14 sementes e três anos: 22 e 21 Quedas (Regular), 21 e 22 (Explorador), em 42 anos
cada. O rival é só história: o Cerco dá os mesmos números com ele ligado e desligado (`warlord.test.ts`).

## Anos longos

21 partidas de nove anos no 3×, sete perfis e três dificuldades, sem trava e sem recusa inesperada. Em Rei
de Ferro, quase todo Cerco do Ano 6 em diante termina em Queda. Isso já vinha da escala das ondas da v0.5 e
fica para decisão do autor.

## Novidade ao longo do tempo

Nos dias 11 a 20 do Rápido, 8% do que chega é inédito (antes, 5%). A meta do roadmap é 30% e **não foi
alcançada**: veja o roadmap da v0.6, §7.
