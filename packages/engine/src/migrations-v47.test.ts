import { expect, it } from 'vitest';
import original from './__fixtures__/state-v46-outposts.json';
import { migrateState, currentShape } from './migrations';
import { beforeMemory, newGame } from './test-helpers';

it('v47 preserva o retrato v46, acrescenta nomes e adia a regra até o próximo ano', () => {
  const before = {
    ...original,
    clock: { ...original.clock, year: 4 },
    vows: { ...original.vows, year: 4 },
    stats: { ...original.stats, yearScore: 214 },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const state = migrateState(before, { timeScale: 1 });
  expect(before).toEqual(snapshot);
  // O passo 47 → 48 vem depois: a comparação tira o que só a v48 grava.
  expect({ ...beforeMemory(state), schemaVersion: 47 }).toEqual({
    ...before,
    schemaVersion: 47,
    migratedAtMs: before.lastProcessedAt,
    rules: { renown: 5 },
    offering: null,
    stats: { ...before.stats, renownRecord: 214 },
    map: { ...before.map, outposts: before.map.outposts.map((post) => ({ ...post, name: null })) },
  });
  expect(migrateState(state, { timeScale: 1 })).toBe(state);
  expect(newGame()).toMatchObject({ rules: { renown: 1, memory: 1 }, offering: null });
});

it('v47 confere campos, ids e forma exata da oferenda e dos postos', () => {
  const state = migrateState(original, { timeScale: 1 });
  const offering = { year: 1, blessingId: 'seed', activeFromMs: 100, previousId: null };
  expect(currentShape({ ...state, offering }, '')).toBeNull();
  for (const change of [
    { extra: true },
    { year: 0 },
    { blessingId: 'x' },
    { activeFromMs: -1 },
    { previousId: 'x' },
    { previousId: undefined },
  ]) {
    expect(currentShape({ ...state, offering: { ...offering, ...change } }, '')).toContain(
      'offering',
    );
  }
  for (const rules of [{}, { renown: 0 }, { renown: 1.5 }, { renown: 1, extra: 1 }]) {
    expect(currentShape({ ...state, rules }, '')).toContain('rules');
  }
  for (const name of [undefined, 12, '', 'a'.repeat(25), 'a\u202eb']) {
    state.map.outposts[0]!.name = name as string;
    expect(currentShape(state, '')).toContain('name');
  }
});
