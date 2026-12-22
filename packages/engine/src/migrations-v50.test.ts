import { expect, it } from 'vitest';

import original from './__fixtures__/state-v49-outposts.json';
import old from './__fixtures__/state-v30-fresh.json';
import { migrateState, StateMigrationError } from './migrations';
import { stateV50 } from './migrations/v50';
import { beforeYears, newGame, NO_BELL } from './test-helpers';

const ENVELOPE = 'ab'.repeat(24);
/** O estado como o passo 49 → 50 o deixa: tira o que só a v51 grava. */
const asV50 = (state: ReturnType<typeof migrateState>) => ({
  ...beforeYears(state),
  schemaVersion: 50,
});

it('v50 preserva o retrato v49 e abre o caderno no ano seguinte, com o envelope de quem chama', () => {
  const before = {
    ...original,
    clock: { ...original.clock, year: 4 },
    vows: { ...original.vows, year: 4 },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const expected = {
    ...before,
    schemaVersion: 50,
    migratedAtMs: before.lastProcessedAt,
    rules: { ...before.rules, bell: 5, siege: 5 },
  };
  const state = migrateState(before, { timeScale: 1, bellEnvelope: ENVELOPE });
  expect(before).toEqual(snapshot);
  expect(asV50(state)).toEqual({ ...expected, bell: { ...NO_BELL, envelope: ENVELOPE } });
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);

  // Sem segredo (a Temporada, o simulador), a partida fica sem mistério.
  expect(asV50(migrateState(before, { timeScale: 1 }))).toEqual({ ...expected, bell: NO_BELL });

  // Quem já está na v50 nunca troca de envelope, nem ganha um depois.
  const other = { timeScale: 1, bellEnvelope: 'cd'.repeat(24) };
  expect(migrateState(state, other)).toBe(state);
  const without = migrateState(before, { timeScale: 1 });
  expect(migrateState(without, other)).toBe(without);

  // O salto de uma versão antiga até a última leva o envelope inteiro.
  expect(migrateState(old, { timeScale: 1, bellEnvelope: ENVELOPE }).bell.envelope).toBe(ENVELOPE);
  expect(newGame()).toMatchObject({ rules: { bell: 1, siege: 1 }, bell: NO_BELL });
});

it('v50 recusa envelope malformado, e a mensagem não o repete', () => {
  for (const bad of ['', 'segredo-aberto', 'AB'.repeat(24), 'ab'.repeat(23), 'ab'.repeat(25)]) {
    let message = '';
    try {
      migrateState(original, { timeScale: 1, bellEnvelope: bad });
    } catch (error) {
      expect(error).toBeInstanceOf(StateMigrationError);
      message = (error as Error).message;
    }
    expect(message).toContain('bell');
    if (bad !== '') expect(message).not.toContain(bad);
  }
});

it('v50 confere a forma exata do caderno', () => {
  const base = asV50(migrateState(original, { timeScale: 1, bellEnvelope: ENVELOPE }));
  const sheets = (count: number, open = false) =>
    Array.from({ length: count }, (_, index) => ({
      number: index + 1,
      year: 2,
      note: open && index === count - 1 ? null : 'a',
      bearer: null as string | null,
    }));
  const shape = (bell: unknown) => stateV50({ ...base, bell }, '');
  const bell = (part: object) => shape({ ...base.bell, ...part });
  const order = { choice: 'works', endsAtMs: 10 };

  for (const good of [
    {},
    { sheets: sheets(1, true) },
    { sheets: sheets(10) },
    { sheets: sheets(7), order },
    { sheets: sheets(8, true), order },
    { sheets: sheets(10), order, endedYear: 5, scenes: 3 },
  ]) {
    expect(bell(good)).toBeNull();
  }
  const [first, second] = sheets(2);
  for (const bad of [
    { extra: 1 },
    { envelope: undefined },
    { envelope: null, sheets: sheets(1) },
    { envelope: null, sheets: sheets(7), order },
    { sheets: sheets(11) },
    { sheets: [second] },
    { sheets: [first, first] },
    { sheets: [{ ...first, note: null }, second] },
    { sheets: [{ ...first, extra: 1 }] },
    { sheets: [{ number: 1, year: 2, note: 'a' }] },
    { sheets: sheets(6), order },
    { sheets: sheets(7, true), order },
    { sheets: sheets(7), order: { ...order, choice: 'frog' } },
    { sheets: sheets(7), order: { ...order, extra: 1 } },
    { sheets: sheets(7), endedYear: 5 },
    { sheets: sheets(7), order, scenes: 1 },
    { sheets: sheets(7), order, endedYear: 5, scenes: 4 },
    { sheets: sheets(7), order, endedYear: 0 },
    { scenes: -1 },
  ]) {
    expect(bell(bad), JSON.stringify(bad)).toContain('bell');
  }
  for (const gone of [undefined, null, []]) expect(shape(gone)).toContain('bell');
  const { bell: rule, ...withoutBell } = base.rules;
  const { siege, ...withoutSiege } = base.rules;
  void [rule, siege];
  for (const rules of [
    withoutBell,
    withoutSiege,
    { ...base.rules, bell: 0 },
    { ...base.rules, siege: 0 },
    { ...base.rules, extra: 1 },
  ]) {
    expect(stateV50({ ...base, rules }, '')).toContain('rules');
  }
});
