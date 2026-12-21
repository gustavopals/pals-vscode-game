/**
 * O brasão do feudo (ADR 0023): as peças que existem e o nome de cada uma. Só aparência: nada
 * aqui muda regra, estado ou sorteio. O motor escolhe as peças (`engine/src/crest.ts`) e o app as
 * desenha pelo identificador, com um desenho de reserva para o que ainda não conhece.
 *
 * A **ordem e a quantidade** de cada lista fazem parte da escolha: mudá-las troca o brasão dos
 * feudos que já existem.
 */

/** Esmaltes do campo, com o adjetivo da descrição. */
export const crestFields = {
  azure: 'azul',
  gules: 'vermelho',
  vert: 'verde',
  sable: 'preto',
  purpure: 'púrpura',
} as const;

/** Metais da figura e das peças claras: metal sempre sobre esmalte, para se ler de longe. */
export const crestMetals = { gold: 'ouro', silver: 'prata' } as const;

/**
 * Como o campo se divide. `second` diz de onde sai a segunda cor: o metal que a figura não usa
 * (a peça clara aparece sobre o campo) ou outro esmalte (o campo se parte em dois).
 */
export const crestPartitions = {
  chief: { second: 'metal', text: 'campo {campo}, com {figura} sob um chefe de {segunda}' },
  bordure: { second: 'metal', text: 'campo {campo}, com {figura} e bordadura de {segunda}' },
  waves: { second: 'metal', text: 'campo {campo}, com {figura} sobre ondas de {segunda}' },
  perPale: { second: 'field', text: 'campo partido em {campo} e {segunda}, com {figura}' },
  quarterly: { second: 'field', text: 'campo esquartelado em {campo} e {segunda}, com {figura}' },
  perBend: { second: 'field', text: 'campo fendido em {campo} e {segunda}, com {figura}' },
} as const;

/** A figura do meio. */
export const crestFigures = {
  tower: 'torre',
  oak: 'carvalho',
  wolf: 'cabeça de lobo',
  raven: 'corvo',
  sun: 'sol',
  key: 'chave',
  sheaf: 'feixe de trigo',
  swords: 'espadas cruzadas',
  stag: 'cabeça de cervo',
  crown: 'coroa',
} as const;

export type CrestFieldId = keyof typeof crestFields;
export type CrestMetalId = keyof typeof crestMetals;
export type CrestPartitionId = keyof typeof crestPartitions;
export type CrestFigureId = keyof typeof crestFigures;
