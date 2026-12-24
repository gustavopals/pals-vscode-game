import { lessons } from '@lotg/content';
import { expect, it } from 'vitest';

import original from './__fixtures__/state-v53-academy.json';
import { advanceTo } from './advance';
import { migrateState } from './migrations';
import { LESSON_SEASON_V54, stateV54 } from './migrations/v54';
import { readySiege } from './siege.test-helpers';
import { beforeFirstNight, DAY, gameAt, YEAR } from './test-helpers';
import type { GameState } from './types';

/** O estado como a v54 o gravava. */
const old = (state: GameState) => ({ ...beforeFirstNight(state), schemaVersion: 54 });

it('v54 só acrescenta a conta das Famílias e o lugar da Companhia, sem mexer no resto', () => {
  const snapshot = JSON.parse(JSON.stringify(original));
  const state = migrateState(original, { timeScale: 1 });
  expect(original).toEqual(snapshot);
  expect({ ...beforeFirstNight(state), schemaVersion: 54 }).toEqual({
    ...original,
    schemaVersion: 54,
    migratedAtMs: original.lastProcessedAt,
    academy: { ...original.academy, families: 0, company: null },
  });
  expect(state.rng).toEqual(original.rng);
  expect(migrateState(state, { timeScale: 1 })).toBe(state);
  // Nada acontece por causa da versão: o primeiro instante depois dela é mudo.
  expect(advanceTo(state, state.lastProcessedAt + 1).events).toEqual([]);
});

it('v54 confere a conta das Famílias, o contrato e o lugar de cada costume', () => {
  const base = old(
    gameAt(2 * YEAR, (state) => {
      state.settlement.buildings.academy = 1;
    }),
  );
  const shape = (edit: Partial<Record<keyof GameState['academy'], unknown>>) =>
    stateV54({ ...base, academy: { ...base.academy, ...edit } }, '');
  const held = (id: string, day: number) => ({
    id,
    year: 2,
    sinceMs: YEAR + day * DAY,
    untilMs: null,
  });
  const four = ['winterRye', 'scouts', 'cellars', 'evenings'].map((id, day) => held(id, day));
  for (const good of [
    {},
    { families: 4, company: { hired: 20, left: 0 } },
    { learned: four, company: { hired: 20, left: 20 } },
  ]) {
    expect(shape(good)).toBeNull();
  }
  for (const bad of [
    { families: -1 },
    { families: undefined },
    { company: undefined },
    { company: { hired: 0, left: 0 } },
    { company: { hired: 20, left: 21 } },
    { company: { hired: 20, left: 20, extra: 1 } },
    { learned: [held('winterRye', 1), held('families', 2)] },
    { learned: [held('company', 1), held('salting', 2)] },
    { learned: [held('ditches', 1), held('cellars', 2)] },
  ]) {
    expect(shape(bad), JSON.stringify(bad)).toContain('academy');
  }
});

it('v54 aceita a parte da Companhia no relatório, e só na forma exata', () => {
  const ready = readySiege('lord', 1, 2);
  ready.settlement.buildings.academy = 1;
  ready.army.units.archer -= 5;
  ready.army.units.swordsman += 5;
  ready.army.formations[0]!.posts.center.front = { unit: 'swordsman', count: 5 };
  ready.academy.company = { hired: 20, left: 20 };
  const { state } = advanceTo(ready, ready.siege!.atMs);
  expect(state.army.reports.at(-1)!.company).toBeDefined();
  expect(stateV54(old(state), '')).toBeNull();
  const wrong = JSON.parse(JSON.stringify(old(state)));
  wrong.army.reports.at(-1).company.fielded = 0;
  expect(stateV54(wrong, '')).toContain('company');
});

it('v54 conhece o lugar de cada lição do conteúdo', () => {
  expect(LESSON_SEASON_V54).toEqual(
    Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson.season])),
  );
});
