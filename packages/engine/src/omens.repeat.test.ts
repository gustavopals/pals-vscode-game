import { balance } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { omenChancePercent } from './hordeMind';
import { revealOmen, turnOmens } from './hordePlan';
import { chance, nextInt } from './random';
import { cloneState } from './state';
import { AUTUMN, DAY, gameAt, YEAR } from './test-helpers';
import type { GameEvent, GameState } from './types';

/** O outono recém-aberto, com a Horda já preparada. */
const prepared = (tower: number) =>
  advanceTo(
    gameAt(AUTUMN - 1, (state) => {
      state.settlement.buildings.watchtower = tower;
    }),
    AUTUMN,
  ).state;

/** `turnOmens` como era: os mesmos dois sorteios, e todo presságio sorteado vira notícia. */
function turnBefore(draft: GameState, atMs: number, events: GameEvent[]): void {
  const plan = draft.horde.wavePlan!;
  const tower = draft.settlement.buildings.watchtower;
  if (!chance(draft, 'horde', { num: omenChancePercent(tower), den: 100 })) return;
  revealOmen(draft, plan.waves[nextInt(draft, 'horde', plan.waves.length)]!, atMs, events);
}

describe('o presságio não se repete', () => {
  it.each([1, 3, 5])('Torre Nv%i: um inverno longo sem repetir, com o mesmo gerador', (tower) => {
    const now = prepared(tower);
    const before = cloneState(now);
    now.horde.omens = [];
    before.horde.omens = [];
    const [seen, seenBefore]: [GameEvent[], GameEvent[]] = [[], []];
    // Quarenta viradas até a véspera do ano novo, com o Cerco à espera.
    for (let atMs = AUTUMN + DAY; atMs < YEAR; atMs += DAY) {
      turnOmens(now, atMs, seen);
      turnBefore(before, atMs, seenBefore);
      expect(now.rng, String(atMs)).toEqual(before.rng);
    }
    const told = now.horde.omens.map((omen) => `${omen.revision}/${omen.wave}/${omen.text}`);
    expect(told.length).toBeGreaterThan(0);
    expect(new Set(told).size).toBe(told.length);
    expect(told.length).toBeLessThanOrEqual(now.horde.wavePlan!.waves.length);
    expect(seen).toHaveLength(told.length);
    expect(now.stats.omens).toBe((before.stats.omens ?? 0) - seenBefore.length + seen.length);
    expect(seenBefore.length).toBeGreaterThan(seen.length);
  });

  it.each([1, 3, 5])('Torre Nv%i: com o Cerco encerrado, os vigias se calam', (tower) => {
    const now = prepared(tower);
    const { state, events } = advanceTo(now, YEAR - 1);
    expect(state.siege?.result).not.toBeNull();
    const endedAtMs = state.siege!.endedAtMs!;
    expect(endedAtMs).toBeLessThan(YEAR - DAY);
    expect(events.filter((e) => e.type === 'omenSeen' && e.atMs > endedAtMs)).toEqual([]);

    // Mesmo sem nada contado ainda, e com o gerador andando como antes.
    state.horde.omens = [];
    const before = cloneState(state);
    const seen: GameEvent[] = [];
    for (let day = 1; day <= 30; day += 1) {
      turnOmens(state, YEAR - DAY, seen);
      turnBefore(before, YEAR - DAY, []);
    }
    expect(seen).toEqual([]);
    expect(state.horde.omens).toEqual([]);
    expect(state.rng).toEqual(before.rng);
  });

  it('preparação nova ou Torre maior é notícia; o presságio pago repete', () => {
    const state = prepared(1);
    state.horde.omens = [];
    const tell = () => {
      for (let day = 0; day < 40; day += 1) turnOmens(state, AUTUMN + DAY, []);
      return state.horde.omens.length;
    };
    const waves = state.horde.wavePlan!.waves.length;
    expect(tell()).toBe(waves);
    expect(tell()).toBe(waves);
    state.settlement.buildings.watchtower = 5;
    expect(tell()).toBe(2 * waves);
    state.horde.omens = [];
    const wave = state.horde.wavePlan!.waves[0]!;
    revealOmen(state, wave, AUTUMN + DAY, []);
    revealOmen(state, wave, AUTUMN + DAY, []);
    expect(state.horde.omens).toHaveLength(2);
    expect(balance.omens.kept).toBeGreaterThanOrEqual(2 * waves);
  });
});
