# ADR 0026 — A fera ocupa mais de um lugar na onda, e Rei de Ferro cresce por vitória

- **Data:** 2026-12-22
- **Estado:** aprovado pelo autor em 2026-12-22; implementado na V7A-T5.
- **Escopo:** GDD §11.2, §11.5 e §12.1; estado 50. Muda a D-13 do
  [ADR 0022](0022-regras-da-v0.5.md) só em Rei de Ferro.

## Contexto

A medição da v0.6 mostrou que o sorteio da 2ª onda decidia os anos longos. Cada posto recebe um tipo
de inimigo, e a contagem trocava um Lobo (14 de vida) por um Troll (120), um por um. Em Rei de Ferro,
além disso, a Horda crescia 10% por ano sem teto contra um feudo que tem teto de gente.

## Decisão

1. **Lugares.** Do Ano 2 em diante, nas três dificuldades, o tamanho da onda conta lugares: um Ogro
   ocupa 2 e um Troll, 3 (`hordeWavePlaces`). O posto leva `⌊lugares ÷ peso⌋`, no mínimo 1. Os lugares,
   os tipos e os sorteios são os mesmos de antes.
2. **Cercos vencidos.** Em Rei de Ferro, o crescimento de 10% conta os Cercos vencidos nos anos
   anteriores, e não os anos (`siegeGrowth: 'victories'`). Nas outras dificuldades, segue por ano.
3. **Ano de regra.** `rules.siege` vale 1 na partida nova e o ano seguinte na migrada. O Ano 1 nunca
   muda, nem na Temporada.

## Consequências e verificação

- A sabotagem reduz a contagem já dividida. Presságios e prévia leem a onda pronta, então mostram a
  contagem nova. Como o presságio parcial aponta o posto mais numeroso, a fera aparece menos nele.
- Uma vitória obtida neste inverno só pesa no próximo ano: a conta usa o resultado de cada ano.
- Quem vence todos os Cercos em Rei de Ferro enfrenta a mesma Horda de antes; ninguém enfrenta maior.
- `engine/src/siege.places.test.ts` compara as duas regras lado a lado. As faixas da matriz do Ano 2
  em diante precisam ser remedidas na CI.
