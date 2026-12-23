/**
 * Portões fechados (v0.8, Fase B; ADR 0031): no Ano 1 de uma partida pessoal, quem some não volta para
 * uma Queda. Textos aprovados pelo autor em 2026-12-23
 * (docs/planejamento-v0.8/textos-v0.8-lote-2.md, parte 2): `firstNight.test.ts` confere que são os de lá.
 */
export const gateRules = {
  /** Sem nenhuma ordem aceita por mais do que isto, em tempo real, o feudo fecha os portões. */
  closeAfterRealMs: 24 * 3_600_000,
  /** O último ano em que a regra vale. */
  lastYear: 1,
} as const;

export const gateTexts = {
  /** Em Hoje, para quem está com a aba aberta quando eles fecham. */
  closed: 'O feudo fechou os portões. A primeira ordem os abre.',
  /** Em Hoje, para quem volta e os acha fechados. */
  onReturn:
    'Os portões estão fechados, e o vigia está com a chave na mão. A primeira ordem os abre.',
  /** A explicação, ao lado. */
  explanation:
    'No Ano 1, depois de um dia inteiro sem ordens, o feudo fecha os portões, e nenhum ataque entra. O trabalho continua, e a fome e o frio também.',
  /** Em Hoje, com o Cerco já marcado: abrir os portões é aceitar a batalha. */
  siegeWarning:
    'A Horda já está a caminho. Quem der uma ordem agora abre os portões e enfrenta o Cerco.',
  report: {
    turned: 'Os portões se fecharam no {dia}º dia {daEstacao}. Quem veio atacar deu meia-volta.',
    quiet: 'Os portões se fecharam no {dia}º dia {daEstacao}. Ninguém veio atacar.',
    countOne: 'Deu meia-volta: 1 ataque.',
    countMany: 'Deram meia-volta: {quantidade} ataques.',
    noSiege: 'Neste inverno não houve Cerco: nem Vitória, nem Queda.',
  },
} as const;
