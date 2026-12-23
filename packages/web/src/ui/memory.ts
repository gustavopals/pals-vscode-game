import type { ViewState } from '@lotg/protocol';

import { formatCost, joinList } from './format';
import { hasVowOffer, isYearTurnVows, vowsWindowOpen } from './vows';

/**
 * A memória do feudo na tela (v0.6, Fase C): as histórias do Conselho, a promessa do ano e a cena da
 * fundação. Os textos de jogo vêm da visão, e todo campo daqui pode faltar em um recibo antigo.
 */

export type Story = NonNullable<ViewState['council']['stories']>[number];
export type PromiseView = NonNullable<ViewState['promise']>;

export const STORY_ICON = 'history';
export const PROMISE_ICON = 'megaphone';

/** A carta de vizinho chega junto das histórias, mas é uma carta: tem remetente. */
export const LETTER_ICON = 'mail';
export const isLetter = (story: Story): boolean => (story.houses?.length ?? 0) > 0;

export const storiesOf = (view: ViewState): readonly Story[] => view.council.stories ?? [];

type Hero = ViewState['guild']['heroes'][number];

/** A história entre dois heróis (Fase D), na forma de folha que `CouncilCard` desenha. */
export type BondStory = Omit<Story, 'origin'> & {
  /** Os dois, na ordem da visão; vazio se a ficha de algum deles não veio. */
  heroes: readonly Hero[];
  origin: string;
  note: string;
};

export const BOND_ICONS = { companions: 'link', rivals: 'flame' } as const;
/** A âncora da história na aba Guilda, e o argumento de `lords.openPanel` que leva a ela. */
export const BOND_ANCHOR = 'bond-title';
export const BOND_SECTION = 'bond';

export function bondStoryOf({ guild }: ViewState): BondStory | null {
  const { bondMoment } = guild;
  if (bondMoment === undefined) {
    return null;
  }
  const { bondId, heroIds, options, ...moment } = bondMoment;
  const found = heroIds.flatMap((id) => guild.heroes.find((hero) => hero.id === id) ?? []);
  return {
    ...moment,
    instanceId: bondId,
    heroes: found.length === heroIds.length ? found : [],
    origin:
      found.length === heroIds.length
        ? `Entre ${joinList(found.map(({ name }) => name))}`
        : 'Uma história entre dois heróis',
    // A frase da visão diz só o que a escolha faz; o preço vai na frente, como nas cartas.
    options: options.map((option) => ({
      ...option,
      effectsText:
        option.cost.length === 0
          ? option.effectsText
          : `−${formatCost(option.cost)}. ${option.effectsText}`,
    })),
  };
}

/** O primeiro dia do feudo, quando a cena da fundação faz sentido. */
export const isFirstDay = ({ calendar }: ViewState): boolean =>
  calendar.year === 1 && calendar.dayOfYear === 1;

/** Quantos pedidos a aba Hoje faz por visita (roadmap da v0.6, §5.2). */
const MAX_REQUESTS = 2;

/**
 * O que a aba Hoje pede além das decisões, na ordem do §5.2: o que expira (as decisões, a janela dos
 * Votos e a promessa, que é só da primavera) ocupa o lugar primeiro; depois as histórias (a do Conselho
 * e a de dois heróis) e a oferenda. O que não cabe continua na sua aba, sem alerta. As decisões aparecem
 * sempre, mesmo que passem de duas: esconder o que expira faria o jogador perdê-lo.
 */
export function todayRequests(
  view: ViewState,
  elapsedSeconds: number,
  /** O jogador preferiu esperar pela próxima folha do sino: Hoje não insiste. */
  bellWaiting = false,
): {
  story: boolean;
  bond: boolean;
  promise: boolean;
  offering: boolean;
  bell: boolean;
  academy: boolean;
} {
  const vowsOpen = vowsWindowOpen(view, elapsedSeconds);
  let room =
    MAX_REQUESTS - view.pendingDecisions.length - (vowsOpen && isYearTurnVows(view) ? 1 : 0);
  const take = (wanted: boolean) => wanted && room-- > 0;
  return {
    // A promessa só se faz na primavera; as histórias esperam o quanto for preciso.
    promise: take((view.promise?.reminder ?? null) !== null),
    story: take(storiesOf(view).length > 0),
    bond: take(view.guild.bondMoment !== undefined),
    offering: take((view.offering?.reminder ?? null) !== null && !hasVowOffer(view) && !vowsOpen),
    // Quem ensina espera o ano inteiro; o caderno do sino vem depois.
    academy: take((view.academy?.reminder ?? null) !== null),
    // O caderno do sino nunca tem pressa: só entra no lugar que sobrar.
    bell: take((view.bell?.reminder ?? null) !== null && !bellWaiting),
  };
}

/** A linha das histórias em Hoje: a mais antiga à espera e, se houver, quantas mais. */
export function storyLine(stories: readonly Story[]): string {
  const [first, ...rest] = stories;
  return first === undefined
    ? ''
    : `${first.origin} “${first.title}”${rest.length === 0 ? '' : `, e mais ${rest.length}`}.`;
}
