import {
  advanceTo,
  applyCommand,
  type Command,
  createInitialState,
  deriveViewState,
  type GameState,
} from '@lotg/engine';
import { expect, it } from 'vitest';

import { CommandSchema, ViewStateSchema } from './index';

const MINUTE = 60_000;
const DAY = 120 * MINUTE;
const start = (options: { firstNight?: boolean; gates?: boolean }) =>
  createInitialState('noite-contrato', {
    settlementName: 'Pedra Alta',
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: 20,
    difficulty: 'lord',
    timeScale: 3,
    ...options,
  });
const check = (state: GameState) => {
  const view = deriveViewState(state, state.lastProcessedAt);
  expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
  return view;
};
const order = (state: GameState, scene: string, optionId: string) => {
  const command = {
    commandId: '0b2f7d0e-6f0a-4c35-9f43-6f5a0c1d2e3f',
    type: 'answerFirstNight',
    payload: { scene, optionId },
  } as Command;
  expect(CommandSchema.safeParse(command).error).toBeUndefined();
  const result = applyCommand(state, command, state.lastProcessedAt);
  if (!result.ok) throw new Error(result.message);
  return result.state;
};

it('a primeira noite cabe no contrato em cada passo, e falta em quem nasceu sem ela', () => {
  expect(check(start({})).firstNight).toBeUndefined();
  let state = order(start({ firstNight: true }), 'stake', 'road');
  expect(check(state).firstNight!.scenes).toHaveLength(1);
  state = advanceTo(state, 60 * MINUTE).state;
  expect(check(state).firstNight!.panorama.night).toBe(true);
  state = order(order(state, 'visitor', 'mule'), 'light', 'send');
  expect(check(state).firstNight!.waiting).not.toBeNull();
  state = advanceTo(state, state.lastProcessedAt + 360 * MINUTE).state;
  expect(check(order(state, 'answer', 'soup')).firstNight!.panorama.light).toBe('brigida');
});

it('os portões cabem no contrato fechados, no inverno sem Cerco e depois da virada', () => {
  const born = start({ gates: true });
  expect(check(born).gates).toBeUndefined();
  for (const day of [37, 80, 86]) {
    expect(check(advanceTo(born, day * DAY).state).gates).toMatchObject({ closed: day < 84 });
  }
});

it('a ordem só confere a forma; quem diz se a cena chegou é o motor', () => {
  const parse = (payload: unknown) =>
    CommandSchema.safeParse({
      commandId: '0b2f7d0e-6f0a-4c35-9f43-6f5a0c1d2e3f',
      type: 'answerFirstNight',
      payload,
    }).success;
  expect(parse({ scene: 'nada', optionId: 'nada' })).toBe(true);
  expect(parse({ scene: 'stake' })).toBe(false);
  expect(parse({ scene: 'stake', optionId: 'well', atMs: 1 })).toBe(false);
});
