import { lessons } from '@lotg/content';
import { expect, it } from 'vitest';

import original from './__fixtures__/state-v52-council.json';
import { advanceTo } from './advance';
import { currentShape, migrateState } from './migrations';
import { LESSON_SEASON_V53, stateV53 } from './migrations/v53';
import { AUTUMN, beforeSpring, DAY, gameAt, YEAR } from './test-helpers';
import type { GameState } from './types';

it.each([
  [1, 2],
  [2, 3],
  [6, 7],
])('v53 no Ano %i só acrescenta campos, e a Academia abre no Ano %i', (year, opens) => {
  const before = {
    ...original,
    clock: { ...original.clock, year },
    vows: { ...original.vows, year },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const state = migrateState(before, { timeScale: 1 });
  expect(before).toEqual(snapshot);
  expect({ ...beforeSpring(state), schemaVersion: 53 }).toEqual({
    ...before,
    schemaVersion: 53,
    migratedAtMs: before.lastProcessedAt,
    rules: { ...before.rules, academy: opens },
    academy: { active: null, learned: [], evenings: null },
    settlement: {
      ...before.settlement,
      buildings: { ...before.settlement.buildings, academy: 0 },
    },
  });
  expect(state.rng).toEqual(before.rng);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  expect(migrateState(state, { timeScale: 1 })).toBe(state);
});

it('v53 conta a Promessa do ano já cumprida, e não a que ainda está aberta', () => {
  const kept = (fulfilledAtMs: number | null) =>
    migrateState(
      { ...original, promise: { year: 1, promiseId: 'warmHearths', fulfilledAtMs } },
      { timeScale: 1 },
    ).stats.promisesKept;
  expect(kept(null)).toBeUndefined();
  expect(kept(original.lastProcessedAt)).toBe(1);
});

const at2 = () =>
  gameAt(2 * YEAR, (state) => {
    state.settlement.buildings.academy = 1;
  });

it('v53 confere a forma exata da Academia', () => {
  const base = { ...beforeSpring(at2()), schemaVersion: 53 };
  const at = base.lastProcessedAt;
  const pot = { id: 'commonPot', year: 2, sinceMs: YEAR + 40 * DAY, untilMs: null };
  const old = { ...pot, id: 'evenings', sinceMs: YEAR, untilMs: YEAR + 40 * DAY };
  const active = { id: 'cellars', year: 3, startedAtMs: at, endsAtMs: at + 12 * DAY, paid: 1000 };
  const shape = (academy: unknown, edit: (state: GameState) => void = () => {}) => {
    const state = JSON.parse(JSON.stringify(base)) as GameState;
    state.academy = academy as GameState['academy'];
    edit(state);
    return stateV53(state, '');
  };
  for (const good of [
    { active: null, learned: [], evenings: null },
    { active, learned: [old, pot], evenings: [] },
  ]) {
    expect(shape(good)).toBeNull();
  }
  for (const bad of [
    undefined,
    null,
    { active: null, learned: [] },
    { active: null, learned: [], evenings: null, extra: 1 },
    { active: { ...active, paid: -1 }, learned: [], evenings: null },
    { active: { ...active, endsAtMs: at }, learned: [], evenings: null },
    { active: { ...active, startedAtMs: at + 1 }, learned: [], evenings: null },
    { active: null, learned: [pot, { ...pot, sinceMs: pot.sinceMs + 1 }], evenings: null },
    { active: null, learned: [pot, old], evenings: null },
    { active: null, learned: [{ ...pot, untilMs: pot.sinceMs }], evenings: null },
    { active: null, learned: [{ ...pot, sinceMs: at + 1 }], evenings: null },
    { active: null, learned: [], evenings: ['hero-1', 'hero-1'] },
    // Dois costumes vigentes no mesmo lugar: a Panela e os Serões são do inverno.
    { active: null, learned: [{ ...old, untilMs: null }, pot], evenings: null },
  ]) {
    expect(shape(bad), JSON.stringify(bad)).toContain('academy');
  }
  const taught = { active: null, learned: [pot], evenings: null };
  expect(shape(taught, (state) => (state.settlement.buildings.academy = 0))).toContain('academy');
  expect(shape(taught, (state) => (state.settlement.buildings.academy = 2))).toContain('academy');
  expect(shape(taught, (state) => (state.rules.academy = 0))).toContain('rules.academy');
});

it('v53 conhece o lugar das lições do outono e do inverno', () => {
  const old = lessons.filter(({ season }) => season === 'autumn' || season === 'winter');
  expect(LESSON_SEASON_V53).toEqual(
    Object.fromEntries(old.map((lesson) => [lesson.id, lesson.season])),
  );
});

it('v53 só aceita a marca das fogueiras no plano da Horda como verdadeira', () => {
  const plan = advanceTo(gameAt(YEAR + AUTUMN - 1), YEAR + AUTUMN).state;
  const marked = (decoy: unknown) => {
    const state = JSON.parse(JSON.stringify(plan));
    state.horde.wavePlan.decoy = decoy;
    return currentShape(state, '');
  };
  expect(currentShape(plan, '')).toBeNull();
  expect(marked(true)).toBeNull();
  expect(marked(false)).toContain('wavePlan');
});

it('v53 aceita a obra e a planejada da Academia ao lado das da Taverna', () => {
  const work = (building: string) => ({
    building,
    targetLevel: 1,
    startedAtMs: 0,
    finishesAtMs: 3 * YEAR,
  });
  const state = gameAt(YEAR, (draft) => {
    draft.settlement.constructionQueues[0] = work('academy') as never;
  });
  expect(currentShape(state, '')).toBeNull();
});
