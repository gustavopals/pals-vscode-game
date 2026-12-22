import { advanceTo, applyCommand, createInitialState, deriveViewState } from '@lotg/engine';
import { expect, it } from 'vitest';

import { ViewStateSchema } from './index';

const DAY = 2 * 3_600_000;
const YEAR = 84 * DAY;

it('as casas vizinhas cabem no contrato, antes, durante e depois da primeira carta', () => {
  let state = createInitialState('casas-contrato', {
    settlementName: 'Pedra Alta',
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: 20,
    difficulty: 'lord',
    timeScale: 1,
  });
  const check = () => {
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    return view;
  };
  state = advanceTo(state, 3 * YEAR).state;
  expect(check().neighbors).toBeUndefined();
  // Três anos sem resposta enchem a fila de Ecos; aqui só interessam as cartas.
  state.council.stories.open = [];
  state.council.marks = [];
  state = advanceTo(state, 3 * YEAR + 2 * DAY).state;
  const view = check();
  expect(view.neighbors!.houses).toHaveLength(1);
  const letter = view.council.stories!.find((story) => story.houses !== undefined)!;
  expect(letter.houses).toEqual([view.neighbors!.houses[0]!.id]);
  const answered = applyCommand(
    state,
    {
      commandId: 'resposta',
      type: 'answerStory',
      payload: {
        instanceId: letter.instanceId,
        optionId: letter.options.find((option) => option.cost.length === 0)!.id,
      },
    },
    state.lastProcessedAt,
  );
  if (!answered.ok) throw new Error(answered.code);
  state = answered.state;
  expect(check().neighbors!.houses[0]!.regard).not.toBe('');
});
