import type { ViewState } from '@lotg/protocol';

import { hasVowOffer, isYearTurnVows, vowsWindowOpen } from './vows';

/**
 * A memória do feudo na tela (v0.6, Fase C): as histórias do Conselho, a promessa do ano e a cena da
 * fundação. Os textos de jogo vêm da visão, e todo campo daqui pode faltar em um recibo antigo.
 */

export type Story = NonNullable<ViewState['council']['stories']>[number];
export type PromiseView = NonNullable<ViewState['promise']>;

export const STORY_ICON = 'history';
export const PROMISE_ICON = 'megaphone';

export const storiesOf = (view: ViewState): readonly Story[] => view.council.stories ?? [];

/** O primeiro dia do feudo, quando a cena da fundação faz sentido. */
export const isFirstDay = ({ calendar }: ViewState): boolean =>
  calendar.year === 1 && calendar.dayOfYear === 1;

/** Quantos pedidos a aba Hoje faz por visita (roadmap da v0.6, §5.2). */
const MAX_REQUESTS = 2;

/**
 * O que a aba Hoje pede além das decisões, na ordem do §5.2: o que expira (as decisões e a janela
 * dos Votos) ocupa o lugar primeiro; depois a história, a promessa e a oferenda. O que não cabe
 * continua na sua aba, sem alerta.
 */
export function todayRequests(
  view: ViewState,
  elapsedSeconds: number,
): { story: boolean; promise: boolean; offering: boolean } {
  const vowsOpen = vowsWindowOpen(view, elapsedSeconds);
  let room =
    MAX_REQUESTS - view.pendingDecisions.length - (vowsOpen && isYearTurnVows(view) ? 1 : 0);
  const take = (wanted: boolean) => wanted && room-- > 0;
  return {
    story: take(storiesOf(view).length > 0),
    promise: take((view.promise?.reminder ?? null) !== null),
    offering: take((view.offering?.reminder ?? null) !== null && !hasVowOffer(view) && !vowsOpen),
  };
}

/** A linha das histórias em Hoje: a mais antiga à espera e, se houver, quantas mais. */
export function storyLine(stories: readonly Story[]): string {
  const [first, ...rest] = stories;
  return first === undefined
    ? ''
    : `${first.origin} “${first.title}”${rest.length === 0 ? '' : `, e mais ${rest.length}`}.`;
}
