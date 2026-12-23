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

const DAY = 2 * 3_600_000;
const YEAR = 84 * DAY;

it('a Academia cabe no contrato: antes, por erguer, na lição, no costume e na troca', () => {
  let state: GameState = createInitialState('academia-contrato', {
    settlementName: 'Pedra Alta',
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: 20,
    difficulty: 'lord',
    timeScale: 1,
  });
  const check = () => {
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    return view.academy;
  };
  const order = (type: 'startLesson' | 'cancelLesson' | 'hireCompany', lessonId?: string) => {
    const command = {
      commandId: '0b2f7d0e-6f0a-4c35-9f43-6f5a0c1d2e3f',
      type,
      payload: lessonId === undefined ? {} : { lessonId },
    } as Command;
    expect(CommandSchema.safeParse(command).error).toBeUndefined();
    const result = applyCommand(state, command, state.lastProcessedAt);
    if (!result.ok) throw new Error(result.code);
    state = result.state;
  };
  state = advanceTo(state, YEAR - 1).state;
  expect(check()).toBeUndefined();
  state = advanceTo(state, YEAR).state;
  expect(check()).toMatchObject({ built: false, options: [], active: null });
  state.settlement.buildings.academy = 1;
  state.settlement.resources.gold = 9_000_000;
  expect(check()!.options).toHaveLength(11);
  order('startLesson', 'ditches');
  expect(check()!.active).toMatchObject({ id: 'ditches' });
  order('cancelLesson', 'ditches');
  order('startLesson', 'ditches');
  state = advanceTo(state, YEAR + 12 * DAY).state;
  expect(check()!.windows.find((window) => window.season === 'autumn')!.custom).not.toBeNull();
  order('startLesson', 'cellars');
  state = advanceTo(state, YEAR + 24 * DAY).state;
  expect(check()!.gallery).toHaveLength(1);
  // A Companhia de passagem: o botão, o contrato e o aviso cabem no contrato da visão.
  state = advanceTo(state, YEAR + 25 * DAY).state;
  state.academy.learned.push({
    id: 'company',
    year: 2,
    sinceMs: state.lastProcessedAt,
    untilMs: null,
  });
  state.settlement.resources.food = 450_000;
  expect(check()!.company).toMatchObject({ hired: false, blockedCode: null });
  order('hireCompany');
  expect(check()!.company).toMatchObject({ hired: true, blockedCode: 'COMPANY_HIRED' });
});

it('o comando da lição só confere a forma; quem diz se ela existe é o motor', () => {
  const parse = (payload: unknown) =>
    CommandSchema.safeParse({
      commandId: '0b2f7d0e-6f0a-4c35-9f43-6f5a0c1d2e3f',
      type: 'startLesson',
      payload,
    }).success;
  expect(parse({ lessonId: 'nada' })).toBe(true);
  for (const bad of [{}, { lessonId: '' }, { lessonId: 1 }, { lessonId: 'a', extra: 1 }]) {
    expect(parse(bad)).toBe(false);
  }
});
