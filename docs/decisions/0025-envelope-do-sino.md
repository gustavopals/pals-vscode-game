# ADR 0025 — O segredo do Sino Submerso fica num envelope do servidor

- **Data:** 2026-12-22
- **Estado:** aceito pelo autor junto com o desenho do mistério; implementado na V7A-T1.
- **Escopo:** GDD §7.1 (Sino Submerso), §14.11 e §15.4; estado 50.

## Contexto

O mistério tem três verdades, e a de cada partida precisa ficar escondida por vários anos de jogo. O
desenho original a tirava da semente. Não serve: a semente da partida pessoal está na tela e no link
que se copia, e o código é público. Qualquer pessoa faria a conta. Trocar de hash ou usar a data da
fundação não muda nada, porque não há segredo na entrada.

## Decisão

1. **Envelope por partida.** São 24 bytes em hexadecimal: HMAC-SHA256 do rótulo `sino:v1:` com o
   identificador da partida, sob a chave que o servidor já guarda (`RECOVERY_CODE_SECRET`). O rótulo
   separa este uso do hash dos Códigos do Reino. Não há segredo novo para operar.
2. **Uma vez só.** O servidor o entrega na criação e na migração 49 → 50, e ele fica gravado em
   `bell.envelope`. Trocar a chave depois não muda partida nenhuma. O pedido do cliente nunca o traz.
3. **O motor só lê.** Verdade e leituras saem do SHA-256 do envelope, sem sorteio nem fluxo: o mesmo
   estado dá o mesmo futuro, e uma partida sem envelope é igual à de antes.
4. **Nunca sai** em visão, evento, recusa, recibo, Crônica ou registro. O que depende da verdade só
   aparece com o final.
5. **A Temporada não tem envelope**, nem nova nem migrada: ela acaba antes do final.

## Consequências e verificação

- Duas partidas com a mesma semente podem ter verdades diferentes. O mistério não vale ponto.
- Quem tem a chave e o identificador, ou um backup, sabe a resposta. É o mesmo cuidado que os Códigos
  do Reino já pedem.
- O catálogo é público e serve de dicionário: diz o que cada pista desmente, não qual é a verdade.
- `engine/src/bell.test.ts` compara pares de partidas que só diferem no envelope;
  `migrations-v50.test.ts` confere o passo; `server/test/bell.test.ts`, a entrega, o job, a Temporada e
  a troca de chave.
