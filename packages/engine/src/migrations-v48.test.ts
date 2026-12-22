import { expect, it } from 'vitest';
import original from './__fixtures__/state-v47-outposts.json';
import { migrateState } from './migrations';
import { stateV48 } from './migrations/v48';
import { beforeBonds, newGame } from './test-helpers';

/** A forma da versão 48, que é a que estes retratos têm: o passo 48 → 49 vem depois. */
const currentShape = stateV48;

it('v48 preserva o retrato v47, abre a memória, o rival e a Promessa no ano seguinte', () => {
  const before = {
    ...original,
    clock: { ...original.clock, year: 4 },
    vows: { ...original.vows, year: 4 },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const state = migrateState(before, { timeScale: 1 });
  expect(before).toEqual(snapshot);
  // O passo 48 → 49 vem depois: a comparação tira o que só a v49 grava.
  expect({ ...beforeBonds(state), schemaVersion: 48 }).toEqual({
    ...before,
    schemaVersion: 48,
    migratedAtMs: before.lastProcessedAt,
    rules: { renown: 1, memory: 5 },
    council: {
      ...before.council,
      marks: [],
      stories: { open: [], told: [], nextAtMs: 0 },
    },
    horde: {
      ...before.horde,
      warlord: { generation: 1, sinceYear: 5, encounters: 0, last: null, slainYear: null },
    },
    promise: null,
  });
  expect(migrateState(state, { timeScale: 1 })).toBe(state);
  const fresh = newGame();
  expect(fresh).toMatchObject({
    rules: { memory: 1 },
    promise: null,
    council: { marks: [], stories: { open: [], told: [], nextAtMs: 0 } },
    horde: { warlord: { generation: 1, sinceYear: 1, encounters: 0 } },
  });
});

it('v48 confere a forma exata das marcas, das histórias, do rival e da Promessa', () => {
  const state = { ...beforeBonds(migrateState(original, { timeScale: 1 })), schemaVersion: 48 };
  const marks = [
    { id: 'a', year: 1 },
    { id: 'b', year: 2 },
  ];
  const withCouncil = (patch: Record<string, unknown>) => ({
    ...state,
    ids: { ...state.ids, story: 2 },
    council: { ...state.council, ...patch },
  });
  const story = {
    instanceId: 'story-1',
    storyId: 's1',
    markId: 'a',
    markYear: 1,
    arrivedAtMs: 10,
  };
  expect(currentShape(withCouncil({ marks }), '')).toBeNull();
  expect(
    currentShape(withCouncil({ stories: { open: [story], told: ['s1'], nextAtMs: 5 } }), ''),
  ).toBeNull();

  // Identificador que o contador ainda não deu.
  expect(
    currentShape(
      withCouncil({
        stories: { open: [{ ...story, instanceId: 'story-3' }], told: ['s1'], nextAtMs: 0 },
      }),
      '',
    ),
  ).toContain('contador');

  // Marca repetida, história aberta fora de `told` ou repetida, campos sobrando ou faltando.
  expect(currentShape(withCouncil({ marks: [marks[0], marks[0]] }), '')).toContain('marca');
  expect(
    currentShape(withCouncil({ stories: { open: [story], told: [], nextAtMs: 0 } }), ''),
  ).toContain('stories.open');
  expect(
    currentShape(
      withCouncil({
        stories: { open: [story, { ...story, instanceId: 'story-2' }], told: ['s1'], nextAtMs: 0 },
      }),
      '',
    ),
  ).toContain('stories.open');
  expect(
    currentShape(withCouncil({ stories: { open: [], told: ['s1', 's1'], nextAtMs: 0 } }), ''),
  ).toContain('stories.told');
  for (const marksBad of [
    [{ id: 'a' }],
    [{ id: 'a', year: 0 }],
    [{ id: 'a', year: 1, extra: 1 }],
    undefined,
  ]) {
    expect(currentShape(withCouncil({ marks: marksBad }), '')).toContain('marks');
  }
  for (const stories of [
    undefined,
    { open: [], told: [] },
    { open: [], told: [], nextAtMs: -1 },
    { open: [], told: [], nextAtMs: 0, extra: 1 },
    { open: [{ ...story, extra: 1 }], told: ['s1'], nextAtMs: 0 },
    { open: [{ ...story, markYear: 0 }], told: ['s1'], nextAtMs: 0 },
  ]) {
    expect(currentShape(withCouncil({ stories }), '')).toContain('stories');
  }

  const warlord = state.horde.warlord;
  for (const change of [
    { extra: true },
    { generation: 0 },
    { sinceYear: 0 },
    { encounters: -1 },
    { last: { year: 1, result: 'x' } },
    { last: { year: 1 } },
    { slainYear: 0 },
    { slainYear: undefined },
  ]) {
    expect(
      currentShape({ ...state, horde: { ...state.horde, warlord: { ...warlord, ...change } } }, ''),
    ).toContain('warlord');
  }
  expect(
    currentShape(
      {
        ...state,
        horde: {
          ...state.horde,
          warlord: { ...warlord, last: { year: 2, result: 'glorious' }, slainYear: 2 },
        },
      },
      '',
    ),
  ).toBeNull();

  const promise = { year: 1, promiseId: 'warmHearths', fulfilledAtMs: null };
  expect(currentShape({ ...state, promise }, '')).toBeNull();
  expect(currentShape({ ...state, promise: { ...promise, fulfilledAtMs: 7 } }, '')).toBeNull();
  for (const bad of [
    { extra: 1 },
    { year: 0 },
    { promiseId: 3 },
    { fulfilledAtMs: -1 },
    { fulfilledAtMs: undefined },
  ]) {
    expect(currentShape({ ...state, promise: { ...promise, ...bad } }, '')).toContain('promise');
  }
  const { promise: dropped, ...withoutPromise } = { ...state, promise: null };
  void dropped;
  expect(currentShape(withoutPromise, '')).toContain('promise');
  expect(currentShape({ ...state, rules: { renown: 1 } }, '')).toContain('memory');
  expect(currentShape({ ...state, rules: { ...state.rules, memory: 0 } }, '')).toContain('memory');
  expect(currentShape({ ...state, rules: { ...state.rules, extra: 1 } }, '')).toContain('rules');
});
