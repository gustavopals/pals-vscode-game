import { expect, it } from 'vitest';

import original from './__fixtures__/state-v51-council.json';
import { migrateState } from './migrations';
import { stateV52 } from './migrations/v52';
import { firstLetterYear } from './neighbors';
import { beforeAcademy, newGame } from './test-helpers';

it.each([
  [1, 4],
  [3, 4],
  [6, 7],
])('v52 no Ano %i só acrescenta campos, e as cartas começam no Ano %i', (year, first) => {
  const before = {
    ...original,
    clock: { ...original.clock, year },
    vows: { ...original.vows, year },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const state = migrateState(before, { timeScale: 1 });
  expect(before).toEqual(snapshot);
  expect({ ...beforeAcademy(state), schemaVersion: 52 }).toEqual({
    ...before,
    schemaVersion: 52,
    migratedAtMs: before.lastProcessedAt,
    rules: { ...before.rules, neighbors: year + 1 },
    neighbors: { letters: [], regard: {} },
  });
  expect(firstLetterYear(state)).toBe(first);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  expect(migrateState(state, { timeScale: 1 })).toBe(state);
});

it('v52 confere a forma exata da correspondência e da estima', () => {
  const base = { ...beforeAcademy(newGame()), schemaVersion: 52 };
  expect(base.rules.neighbors).toBe(1);
  expect(stateV52(base, '')).toBeNull();
  const late = { ...base, lastProcessedAt: 100, ids: { ...base.ids, story: 3 } };
  const shape = (neighbors: unknown) => stateV52({ ...late, neighbors }, '');
  const one = { id: 'fordToll', instanceId: 'story-1', atMs: 10, optionId: 'pay' };
  const two = { id: 'stepsDinner', instanceId: 'story-3', atMs: 90, optionId: null };
  for (const good of [
    { letters: [], regard: {} },
    { letters: [one, two], regard: { ford: 2, steps: -2, silence: 0 } },
  ]) {
    expect(shape(good)).toBeNull();
  }
  for (const bad of [
    undefined,
    null,
    [],
    { letters: [] },
    { letters: [], regard: {}, extra: 1 },
    { letters: [], regard: { ford: 3 } },
    { letters: [], regard: { ford: 0.5 } },
    { letters: [], regard: { ford: '1' } },
    { letters: [], regard: [], extra: 0 },
    { letters: [{ ...one, extra: 1 }], regard: {} },
    { letters: [{ ...one, optionId: undefined }], regard: {} },
    { letters: [one, { ...two, id: one.id }], regard: {} },
    { letters: [one, { ...two, instanceId: one.instanceId }], regard: {} },
    { letters: [{ ...one, instanceId: 'story-4' }], regard: {} },
    { letters: [{ ...one, instanceId: 'fordToll-1' }], regard: {} },
    { letters: [two, one], regard: {} },
    { letters: [{ ...one, atMs: 101 }], regard: {} },
  ]) {
    expect(shape(bad), JSON.stringify(bad)).toContain('neighbors');
  }
  // Um Eco e uma carta nunca dividem o mesmo número.
  const echo = { instanceId: 'story-3', storyId: 'x', markId: 'y', markYear: 1, arrivedAtMs: 5 };
  const stories = { open: [echo], told: ['x'], nextAtMs: 0 };
  expect(
    stateV52(
      {
        ...late,
        council: { ...late.council, stories },
        neighbors: { letters: [two], regard: {} },
      },
      '',
    ),
  ).toContain('neighbors.letters');
  const { neighbors: rule, ...rules } = base.rules;
  void rule;
  for (const bad of [rules, { ...rules, neighbors: 0 }]) {
    expect(stateV52({ ...base, rules: bad }, '')).toContain('rules');
  }
});
