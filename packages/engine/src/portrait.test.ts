import { expect, it } from 'vitest';

import { advanceTo } from './advance';
import { gameAt, YEAR } from './test-helpers';

const portraits = (rule: number) => {
  const state = gameAt(YEAR, (draft) => (draft.rules.bonds = rule));
  return advanceTo(state, 2 * YEAR + 1).events.filter((event) => event.type === 'seasonPortrait');
};

it('um quadro por estação, com o ano e a estação que acabaram', () => {
  const events = portraits(1);
  expect(events.map((event) => [event.data.year, event.data.season])).toEqual([
    [2, 'spring'],
    [2, 'summer'],
    [2, 'autumn'],
    [2, 'winter'],
  ]);
  const { events: all } = advanceTo(
    gameAt(YEAR, () => {}),
    2 * YEAR,
  );
  const at = (type: string) => all.map((event) => event.type).lastIndexOf(type as 'yearEnded');
  expect(at('seasonPortrait')).toBeLessThan(at('yearEnded'));
  expect(events[0]!.data.levels).toContain('townHall:1');
  expect(JSON.stringify(events).length).toBeLessThan(2000);
});

it('antes do ano da regra não há quadro', () => {
  expect(portraits(3)).toEqual([]);
});
