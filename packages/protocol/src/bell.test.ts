import { bellSheets } from '@lotg/content';
import { advanceTo, applyCommand, createInitialState, deriveViewState } from '@lotg/engine';
import type { Command, GameState } from '@lotg/engine';
import { describe, expect, it } from 'vitest';

import { CommandSchema, ViewStateSchema } from './index';

const DAY = 2 * 3_600_000;
const YEAR = 84 * DAY;
const uuid = '6f1f7c1e-3a0b-4d58-9d0b-0a1b2c3d4e5f';
const settings = {
  settlementName: 'Pedra Alta',
  timezone: 'America/Sao_Paulo',
  vigilHourLocal: 20,
  difficulty: 'lord',
  timeScale: 1,
  bellEnvelope: '0'.repeat(48),
} as const;

describe('o caderno do sino no contrato', () => {
  it('as ordens têm forma fechada', () => {
    const order = (type: string, payload: object) =>
      CommandSchema.safeParse({ commandId: uuid, type, payload }).success;
    expect(order('noteBellSheet', { sheet: 1, noteId: 'a' })).toBe(true);
    expect(order('noteBellSheet', { sheet: 1.5, noteId: 'a' })).toBe(false);
    expect(order('noteBellSheet', { sheet: 1, noteId: 'a', reading: 1 })).toBe(false);
    expect(order('orderBell', { choice: 'promise' })).toBe(true);
    expect(order('orderBell', { choice: 'frog' })).toBe(false);
    expect(order('orderBell', {})).toBe(false);
  });

  it('a visão cabe no contrato em cada passo, da primeira folha à última cena', () => {
    let state: GameState = createInitialState('sino-contrato', settings);
    const check = () => {
      const { error } = ViewStateSchema.safeParse(deriveViewState(state, state.lastProcessedAt));
      expect(error).toBeUndefined();
      return deriveViewState(state, state.lastProcessedAt).bell;
    };
    const send = (type: Command['type'], payload: object) => {
      const command = { commandId: uuid, type, payload } as Command;
      const result = applyCommand(state, command, state.lastProcessedAt);
      expect(result.ok).toBe(true);
      if (result.ok) state = result.state;
    };
    expect(check()).toBeUndefined();
    state = advanceTo(state, YEAR + 9 * DAY).state;
    expect(check()!.sheets[0]!.notes).toHaveLength(2);
    // As sete primeiras folhas chegam uma por virada, porque a partida já passou de todos os dias.
    state = advanceTo(state, 5 * YEAR).state;
    for (let number = 1; number <= 7; number += 1) {
      send('noteBellSheet', { sheet: number, noteId: bellSheets[number - 1]!.notes[0]!.id });
      check();
      state = advanceTo(state, state.lastProcessedAt + DAY).state;
    }
    expect(check()!.decision!.options).toHaveLength(3);
    send('orderBell', { choice: 'theft' });
    expect(check()).toMatchObject({ order: { choice: 'theft' }, blank: null });
    state = advanceTo(state, state.lastProcessedAt + 10 * DAY).state;
    expect(check()!.ending!.scenes).toEqual([]);
    state = advanceTo(state, 9 * YEAR).state;
    expect(check()!.ending!.scenes).toHaveLength(3);
  });
});
