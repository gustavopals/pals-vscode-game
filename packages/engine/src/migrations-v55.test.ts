import { firstNight } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import original from './__fixtures__/state-v54-council.json';
import { advanceTo } from './advance';
import { currentShape, migrateState } from './migrations';
import { FIRST_NIGHT_OPTIONS_V55 } from './migrations/v55';
import { DAY, gameAt, HOUR, MINUTE, YEAR } from './test-helpers';
import type { GameState } from './types';

const at = original.lastProcessedAt;

describe('v54 para v55', () => {
  it('só acrescenta: sem primeira noite, e sem portões para quem não diz que é pessoal', () => {
    const snapshot = JSON.parse(JSON.stringify(original));
    for (const personal of [undefined, false]) {
      const state = migrateState(original, {
        timeScale: 1,
        ...(personal === undefined ? {} : { personal }),
      });
      expect(state).toEqual({
        ...original,
        schemaVersion: 55,
        migratedAtMs: at,
        firstNight: null,
        gates: null,
      });
      expect(state.rng).toEqual(original.rng);
      expect(migrateState(state, { timeScale: 1 })).toBe(state);
      expect(advanceTo(state, at + 1).events).toEqual([]);
    }
    expect(original).toEqual(snapshot);
  });

  it('na partida pessoal do Ano 1, o prazo conta da fronteira: nada retroativo, nada perdido', () => {
    const state = migrateState(original, { timeScale: 3, personal: true });
    expect(state.gates).toEqual({ lastOrderAtMs: at, noSiege: false, closure: null });
    // O retrato é de uma partida no ritmo Rápido: um dia real são três de relógio de jogo.
    const day = 72 * HOUR;
    expect(advanceTo(state, at + day).state.gates!.closure).toBeNull();
    expect(advanceTo(state, at + day + 1).state.gates!.closure).toMatchObject({
      closedAtMs: at + day + 1,
    });
  });

  it('do Ano 2 em diante, a partida pessoal também não ganha portões', () => {
    const later = gameAt(YEAR + DAY);
    const { firstNight: night, gates, ...rest } = later;
    void [night, gates];
    const old = { ...rest, schemaVersion: 54 };
    expect(migrateState(old, { timeScale: 1, personal: true }).gates).toBeNull();
  });
});

describe('a forma v55', () => {
  const base = gameAt(3 * HOUR);
  const shape = (edit: Partial<Record<keyof GameState, unknown>>) =>
    currentShape({ ...base, ...edit }, '');
  const scene = (id: string, arrivedAtMs: number, optionId: string | null = null) => ({
    id,
    arrivedAtMs,
    optionId,
    answeredAtMs: optionId === null ? null : arrivedAtMs + MINUTE,
  });
  const gates = (edit: object = {}) => ({
    lastOrderAtMs: 0,
    noSiege: false,
    closure: null,
    ...edit,
  });
  const closure = { closedAtMs: HOUR, openedAtMs: null, turnedAway: 0, siege: false };

  it('aceita as cenas em ordem e os portões em qualquer ponto da vida deles', () => {
    for (const good of [
      {},
      { firstNight: { scenes: [scene('stake', 0)] } },
      { firstNight: { scenes: [scene('stake', 0), scene('light', 18 * MINUTE, 'send')] } },
      {
        firstNight: {
          scenes: [
            scene('stake', 0, 'road'),
            scene('visitor', 9 * MINUTE, 'mule'),
            scene('light', 18 * MINUTE, 'wait'),
            scene('answer', 139 * MINUTE, 'soup'),
          ],
        },
      },
      { gates: gates() },
      { gates: gates({ closure }) },
      {
        gates: gates({ closure: { ...closure, openedAtMs: 2 * HOUR, turnedAway: 3, siege: true } }),
      },
    ]) {
      expect(shape(good), JSON.stringify(good)).toBeNull();
    }
  });

  it('recusa história impossível', () => {
    for (const bad of [
      { firstNight: undefined },
      { firstNight: { scenes: [] } },
      { firstNight: { scenes: [scene('light', 18 * MINUTE)] } },
      { firstNight: { scenes: [scene('stake', 0), scene('stake', 1)] } },
      { firstNight: { scenes: [scene('stake', 0), scene('visitor', 8 * MINUTE)] } },
      { firstNight: { scenes: [scene('stake', 0, 'well'), scene('visitor', 9 * MINUTE, 'mule')] } },
      { firstNight: { scenes: [scene('stake', 0, 'lake')] } },
      { firstNight: { scenes: [{ ...scene('stake', 0, 'well'), answeredAtMs: null }] } },
      { firstNight: { scenes: [scene('stake', 0), scene('light', 4 * HOUR)] } },
    ]) {
      expect(shape(bad), JSON.stringify(bad)).toContain('firstNight');
    }
    for (const bad of [
      { gates: undefined },
      { gates: gates({ lastOrderAtMs: 4 * HOUR }) },
      { gates: gates({ closure: { ...closure, closedAtMs: 4 * HOUR } }) },
      { gates: gates({ closure: { ...closure, openedAtMs: 1 } }) },
      { gates: gates({ closure: { ...closure, turnedAway: -1 } }) },
      { gates: gates({ extra: 1 }) },
    ]) {
      expect(shape(bad), JSON.stringify(bad)).toContain('gates');
    }
  });

  it('conhece as respostas do conteúdo', () => {
    const ids = ({ options }: { options: readonly { id: string }[] }) =>
      options.map(({ id }) => id);
    expect(FIRST_NIGHT_OPTIONS_V55).toEqual({
      stake: ids(firstNight.stake),
      visitor: [...ids(firstNight.visitor.well), ...ids(firstNight.visitor.road)],
      light: ids(firstNight.light),
      answer: ids(firstNight.answer),
    });
  });
});
