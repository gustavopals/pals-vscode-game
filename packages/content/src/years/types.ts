import type { ArtThemeId } from '../art';
import type { CouncilCard, CouncilOption } from '../council';

/** Uma carta que só existe no ano dela. Tem peso zero: o motor a entrega no dia, sem sorteio. */
export type YearCard = { readonly theme: ArtThemeId; readonly card: CouncilCard };

/** A opção do ano numa carta velha: toma o lugar de `replaces` ou, com `null`, soma-se às duas. */
export type YearTwist = {
  readonly cardId: string;
  readonly replaces: string | null;
  readonly option: CouncilOption;
};

/**
 * Um ano com nome (v0.7, Fase B). O ano só muda o que aparece e o que se pode escolher: nada aqui
 * mexe sozinho em número do feudo.
 */
export type NamedYear = {
  readonly id: string;
  /** "Ano da Feira": sai na virada, na Crônica e no Reino. */
  readonly title: string;
  /** Uma frase sobre o ano, para o Reino. */
  readonly text: string;
  readonly chronicle: string;
  /** O sinal do outono anterior: diz que algo vem, e nunca o nome. */
  readonly sign: { readonly text: string; readonly chronicle: string };
  /** Primavera, verão e outono, nesta ordem (`yearRules.cardDays`). */
  readonly cards: readonly [YearCard, YearCard, YearCard];
  readonly twists: readonly YearTwist[];
};
