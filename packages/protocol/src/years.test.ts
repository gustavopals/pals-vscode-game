import { namedYears } from '@lotg/content';
import { advanceTo, createInitialState, deriveViewState } from '@lotg/engine';
import { expect, it } from 'vitest';

import { ViewStateSchema } from './index';

const DAY = 2 * 3_600_000;
const YEAR = 84 * DAY;

it('os anos com nome cabem no contrato, do silêncio ao selo da opção do ano', () => {
  let state = createInitialState('anos-contrato', {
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
  expect(check().years).toBeUndefined();
  state = advanceTo(state, YEAR + 66 * DAY).state;
  expect(check().years).toMatchObject({ current: null, past: [] });
  expect(check().years!.sign).not.toBeNull();
  state = advanceTo(state, 3 * YEAR).state;
  expect(check().years!.past).toHaveLength(1);
  const { id, twists } = namedYears[0]!;
  state.council.pending = [
    {
      instanceId: `${twists[0]!.cardId}-99`,
      cardId: twists[0]!.cardId,
      year: id,
      drawnAtMs: state.lastProcessedAt,
      expiresAtMs: state.lastProcessedAt + DAY,
      origin: null,
    },
  ];
  const sealed = check().council.pending[0]!.options.filter((option) => option.year !== undefined);
  expect(sealed).toHaveLength(1);
});
