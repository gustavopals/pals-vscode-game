import { yearOfTheAnvils } from './anvils';
import { yearOfTheComet } from './comet';
import { yearOfTheFair } from './fair';
import { yearOfTwoHarvests } from './harvests';
import { yearOfThePilgrims } from './pilgrims';
import { yearOfTheHighRiver } from './river';
import type { NamedYear } from './types';
import { yearOfTheWeddings } from './weddings';
import { yearOfTheWolf } from './wolf';

export type { NamedYear, YearCard, YearTwist } from './types';

/**
 * Os Anos com nome (v0.7, Fase B). Do Ano 3 em diante, cada ano tem um nome, três cartas próprias e
 * uma opção nova em quatro cartas velhas. A ordem em que os nomes chegam sai da semente
 * (`engine/src/years.ts`), e não desta lista: um nono nome não muda os anos já vividos.
 */
export const namedYears: readonly NamedYear[] = [
  yearOfTheWolf,
  yearOfTheFair,
  yearOfTwoHarvests,
  yearOfTheHighRiver,
  yearOfTheComet,
  yearOfThePilgrims,
  yearOfTheAnvils,
  yearOfTheWeddings,
];

export const yearRules = {
  firstYear: 3,
  /** O dia do sinal, no ano anterior: o 19º do outono, 12 h reais antes da virada no 3×. */
  signDay: 67,
  /** O dia a partir do qual cada carta do ano toma uma audiência: primavera, verão e outono. */
  cardDays: [1, 25, 57],
  /** Quanto pesa mais, no sorteio, a carta velha que ganhou opção do ano. */
  twistWeight: 3,
} as const;

export const yearTexts = {
  option: 'Só no {titulo}.',
} as const;
