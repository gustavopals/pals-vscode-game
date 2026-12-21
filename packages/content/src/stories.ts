import type { CouncilEffect } from './council';
import type { ArtThemeId } from './art';
import type { ResourceAmounts } from './ids';

/**
 * Os Ecos (v0.6, Fase C): cartas de história que citam uma decisão antiga e mudam conforme ela.
 *
 * - Não são sorteadas nem ocupam as duas vagas do Conselho, e não têm prazo.
 * - Cada uma chega uma vez por partida, na primeira ocasião depois de `afterYears` anos da escolha.
 * - Nunca castigam: o ganho é sempre ganho, o preço está sempre à vista, e há sempre uma opção
 *   sem custo.
 */

/** O que um eco pode fazer: só ganho, e sempre à vista. */
export type StoryEffect = Extract<
  CouncilEffect,
  { type: 'resources' | 'morale' | 'addWeapons' | 'revealDestination' }
>;

export type StoryOption = {
  readonly id: string;
  readonly label: string;
  readonly cost?: ResourceAmounts;
  readonly effects: readonly StoryEffect[];
  readonly hint: string;
  readonly chronicle: string;
};

/** Um jeito de ler a história: o da escolha `mark`. */
export type StoryReading = {
  /** O identificador de `choiceMarks`. */
  readonly mark: string;
  /** A situação, em 2 a 4 frases, que cita a decisão. */
  readonly text: string;
  /** A frase da Crônica quando a história chega. */
  readonly arrival: string;
  /** Duas ou três; ao menos uma sem custo. */
  readonly options: readonly StoryOption[];
};

export type Story = {
  readonly id: string;
  readonly title: string;
  readonly theme: ArtThemeId;
  /** Anos de jogo entre a escolha e a história. */
  readonly afterYears: 1 | 2 | 3;
  /** Uma por escolha possível; vale a da escolha mais antiga que ainda não teve esta história. */
  readonly readings: readonly StoryReading[];
};

/**
 * As escolhas que o Conselho lembra: a opção `optionId` da carta (ou da história) `cardId`. Escrito
 * fora do catálogo de cartas para não mexer nele, cuja ordem faz parte do sorteio.
 */
export type ChoiceMark = {
  readonly id: string;
  readonly cardId: string;
  readonly optionId: string;
};
export const choiceMarks: readonly ChoiceMark[] = [];

export const stories: readonly Story[] = [];

export const storyRules = {
  /** Quantas histórias esperam resposta ao mesmo tempo; as outras aguardam a vez, sem se perder. */
  maxOpen: 2,
  /** Dias de jogo entre a chegada de uma história e a da seguinte. */
  intervalDays: 3,
  /** O dia do ano a partir do qual chegam: a virada já tem os Votos e a Promessa. */
  firstDayOfYear: 3,
} as const;

export const storyTexts = {
  remembered: 'O Conselho vai lembrar desta escolha.',
  origin: 'Uma lembrança do Ano {ano}.',
  errors: {
    STORY_NOT_OPEN: 'Essa história não está mais à espera de resposta.',
  },
} as const;
