import { houseOfTheFord } from './ford';
import { houseOfTheHalfWall } from './halfWall';
import { meetings } from './meetings';
import { houseOfSilence } from './silence';
import { houseOfTheSteps } from './steps';
import type { House } from './types';

export { HOUSE_IDS } from './types';
export type { House, HouseId, Letter, LetterOption, LetterPair, Meeting } from './types';
export { meetings };

/**
 * As quatro casas vizinhas (v0.7, Fase C; ADR 0028): gente que escreve, envelhece e briga entre si.
 * Não têm exército, preço nem lugar no mapa, e nenhum texto pode sugerir outros jogadores. Seguem a
 * regra dos Ecos: só há ganho, o preço está à vista e sempre existe uma opção sem custo.
 */
export const houses: readonly House[] = [
  houseOfTheFord,
  houseOfTheSteps,
  houseOfSilence,
  houseOfTheHalfWall,
];

export const houseRules = {
  firstYear: 4,
  /**
   * O dia do ano a partir do qual cada carta do ano pode chegar: são duas. A fila é a dos Ecos, e o
   * meio do ano fica livre para eles.
   */
  letterDays: [3, 43],
  /** Anos entre a apresentação e o aperto, e entre o aperto e a sucessão. */
  yearsToNeed: 1,
  yearsToSuccession: 3,
  /** Anos depois da primeira carta em que quem escreve já aparece mais velho. */
  agedYears: 3,
  /** Encontros por partida; a estima decide quais dos seis. */
  maxMeetings: 4,
  /** A estima vai de menos este número a mais este número. */
  maxRegard: 2,
} as const;

export const houseTexts = {
  origin: 'Carta da {casa}.',
  originOfTwo: 'Carta de duas casas: {casa} e {outra}.',
  pleased: 'a {casa} se agrada',
  offended: 'a {casa} se ofende',
  /** Da mais magoada à mais amiga. */
  regard: [
    '{nome} vira o rosto quando o senhor passa.',
    '{nome} cumprimenta de longe.',
    '{nome} cumprimenta com a cabeça.',
    '{nome} para um pouco, mesmo com pressa.',
    '{nome} guarda uma cadeira para o senhor.',
  ],
} as const;
