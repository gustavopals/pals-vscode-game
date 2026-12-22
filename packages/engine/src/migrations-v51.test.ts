import { expect, it } from 'vitest';

import original from './__fixtures__/state-v50-council.json';
import { migrateState } from './migrations';
import { stateV51 } from './migrations/v51';
import { firstNamedYear } from './years';
import { beforeNeighbors, newGame } from './test-helpers';

it.each([
  [1, 3],
  [2, 3],
  [4, 5],
])('v51 no Ano %i só acrescenta campos, e o primeiro ano com nome é o %i', (year, first) => {
  const before = {
    ...original,
    clock: { ...original.clock, year },
    vows: { ...original.vows, year },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const state = migrateState(before, { timeScale: 1 });
  expect(before).toEqual(snapshot);
  expect({ ...beforeNeighbors(state), schemaVersion: 51 }).toEqual({
    ...before,
    schemaVersion: 51,
    migratedAtMs: before.lastProcessedAt,
    rules: { ...before.rules, years: year + 1 },
    years: { lived: [], next: null },
    council: { ...before.council, seenLastYear: [] },
  });
  expect(firstNamedYear(state)).toBe(first);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  expect(migrateState(state, { timeScale: 1 })).toBe(state);
});

it('v51 confere a forma exata dos anos, do descanso e da carta na mesa', () => {
  const base = { ...beforeNeighbors(newGame()), schemaVersion: 51 };
  expect(base.rules.years).toBe(1);
  expect(stateV51(base, '')).toBeNull();
  const late = { ...base, clock: { ...base.clock, year: 6 }, vows: { ...base.vows, year: 6 } };
  const years = (value: unknown) => stateV51({ ...late, years: value }, '');
  const three = [
    { id: 'fair', year: 4 },
    { id: 'wolf', year: 5 },
    { id: 'comet', year: 6 },
  ];
  for (const good of [
    { lived: [], next: null },
    { lived: [], next: 'fair' },
    { lived: three, next: 'river' },
  ]) {
    expect(years(good)).toBeNull();
  }
  for (const bad of [
    undefined,
    null,
    [],
    { lived: [] },
    { lived: [], next: null, extra: 1 },
    { lived: [], next: 3 },
    { lived: [], next: '' },
    { lived: [{ id: 'fair', year: 0 }], next: null },
    { lived: [{ id: 'fair', year: 7 }], next: null },
    { lived: [{ id: '', year: 4 }], next: null },
    { lived: [{ id: 'fair', year: 4, extra: 1 }], next: null },
    { lived: [three[0], three[2]], next: null },
    { lived: [three[1], three[0]], next: null },
  ]) {
    expect(years(bad), JSON.stringify(bad)).toContain('years');
  }

  const council = (part: object) =>
    stateV51({ ...base, council: { ...base.council, ...part } }, '');
  expect(council({ seenLastYear: ['toll'] })).toBeNull();
  for (const seenLastYear of [undefined, null, [1], 'toll']) {
    expect(council({ seenLastYear })).toContain('seenLastYear');
  }
  const card = {
    instanceId: 'collapsedWell-1',
    cardId: 'collapsedWell',
    drawnAtMs: 0,
    expiresAtMs: 10,
    origin: null,
  };
  expect(council({ pending: [card] })).toBeNull();
  expect(council({ pending: [{ ...card, year: 'wolf' }] })).toBeNull();
  for (const year of ['', 3, null, undefined]) {
    expect(council({ pending: [{ ...card, year }] })).toContain('year');
  }
  const { years: rule, ...rules } = base.rules;
  void rule;
  for (const bad of [rules, { ...rules, years: 0 }]) {
    expect(stateV51({ ...base, rules: bad }, '')).toContain('rules');
  }
});
