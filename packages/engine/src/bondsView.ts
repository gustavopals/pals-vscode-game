import { bondMoments, bondTexts, storyTexts } from '@lotg/content';

import { bondId, bondOf } from './bonds';
import { markOf } from './choiceMarks';
import { costView } from './costView';
import type { BondMomentView, GameState, HeroView } from './types';

const nameOf = (state: GameState, heroId: string): string =>
  state.guild.heroes.find((hero) => hero.id === heroId)?.name ?? '';

/** O laço na ficha do herói. A convivência que ainda não virou história não aparece. */
export function heroBondView(
  state: GameState,
  heroId: string,
): NonNullable<HeroView['bond']> | null {
  const bond = bondOf(state, heroId);
  if (bond === null || (bond.status !== 'companions' && bond.status !== 'rivals')) {
    return null;
  }
  const withId = bond.heroIds.find((id) => id !== heroId)!;
  const texts = bondTexts[bond.status];
  return {
    kind: bond.status,
    withId,
    label: texts.label.replace('{heroi}', nameOf(state, withId)),
    text: texts.effect,
  };
}

/** A história entre dois heróis que espera a palavra do senhor; `null` sem nenhuma. */
export function bondMomentView(state: GameState): BondMomentView | null {
  const bond = state.guild.bonds.find((entry) => entry.status === 'open');
  if (bond === undefined) {
    return null;
  }
  const moment = bondMoments[bond.mood];
  const [first, second] = bond.heroIds;
  return {
    bondId: bondId(bond),
    heroIds: [first, second],
    title: moment.title,
    theme: moment.theme,
    text: moment.text
      .replaceAll('{heroi}', nameOf(state, first))
      .replaceAll('{heroi2}', nameOf(state, second)),
    note: bondTexts.note,
    options: moment.options.map((option) => {
      const cost = costView(state, option.cost ?? {});
      return {
        id: option.id,
        label: option.label,
        cost,
        affordable: cost.every((entry) => entry.missing === 0),
        locked: false,
        lockedReason: null,
        effectsText: bondTexts.results[option.result ?? 'none'],
        hint: option.hint,
        ...(markOf(`bond:${bond.mood}`, option.id) === null
          ? {}
          : { remembered: storyTexts.remembered }),
      };
    }),
  };
}
