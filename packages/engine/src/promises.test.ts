import { promises, promiseTexts } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { applyCommand } from './commands';
import { promisesOf, promiseView } from './promises';
import { calculateYearScore } from './yearScore';
import { calendarAt } from './clock';
import { command, DAY, gameAt, roomy, SUMMER, YEAR } from './test-helpers';
import type { GameState } from './types';

const spring = (edit: (draft: GameState) => void = () => {}, year = 1) =>
  gameAt((year - 1) * YEAR + DAY, (draft) => {
    roomy(draft);
    edit(draft);
  });
const make = (state: GameState, promiseId: string, year = state.clock.year) =>
  applyCommand(state, command('makePromise', { year, promiseId }), state.lastProcessedAt);
const accepted = (state: GameState, id: string) => {
  const result = make(state, id);
  if (!result.ok) throw new Error(result.message);
  return result;
};

describe('a escolha', () => {
  it('três por ano, e o ano seguinte traz as outras', () => {
    const ids = (year: number) => promisesOf(year).map((promise) => promise.id);
    expect(new Set([...ids(1), ...ids(2)]).size).toBe(promises.length);
    expect(ids(3)).toEqual(ids(1));
  });

  it('só na primavera, uma por ano, entre as três, no ano certo', () => {
    const state = spring();
    const code = (result: ReturnType<typeof make>) => (result.ok ? null : result.code);
    expect(code(make(state, 'warmHearths', 2))).toBe('PROMISE_YEAR');
    expect(code(make(state, promisesOf(2)[0]!.id))).toBe('INVALID_PROMISE');
    expect(code(make(accepted(state, 'warmHearths').state, 'openDoors'))).toBe('ALREADY_PROMISED');
    expect(code(make(gameAt(SUMMER + DAY), 'warmHearths'))).toBe('PROMISE_CLOSED');
    expect(
      code(
        make(
          spring((draft) => (draft.rules.memory = 2)),
          'warmHearths',
        ),
      ),
    ).toBe('PROMISE_CLOSED');
  });

  it('a visão oferece, depois acompanha; fora da primavera, sem promessa, some', () => {
    const state = spring();
    expect(promiseView(state)).toMatchObject({ made: null, options: [{}, {}, {}] });
    expect(promiseView(accepted(state, 'openDoors').state)).toMatchObject({
      options: [],
      made: { progress: { current: 0, total: 8 }, fulfilled: false },
    });
    expect(promiseView(gameAt(SUMMER + DAY))).toBeUndefined();
  });
});

describe('o lembrete', () => {
  const HOUR = DAY / 2;
  /** Ano 2, com a janela dos Votos que o ritmo dá: 24 h reais. */
  const reminderAt = (
    hour: number,
    timeScale: number,
    edit: (draft: GameState) => void = () => {},
  ) =>
    promiseView(
      gameAt(YEAR + hour * HOUR, (draft) => {
        roomy(draft);
        draft.settings.timeScale = timeScale;
        draft.vows.closesAtMs = YEAR + 24 * timeScale * HOUR;
        edit(draft);
      }),
    )?.reminder;

  // A primavera tem 48 h de jogo. No 3× a janela dos Votos passaria dela (72 h).
  it.each([
    [0.5, 12],
    [1, 24],
    [3, 24],
  ])('no ritmo %s, chega na hora %s da primavera e fica até o fim dela', (timeScale, due) => {
    expect(reminderAt(0, timeScale)).toBeNull();
    expect(reminderAt(due - 0.001, timeScale)).toBeNull();
    expect(reminderAt(due, timeScale)).toBe(promiseTexts.reminder);
    expect(reminderAt(47.9, timeScale)).toBe(promiseTexts.reminder);
    expect(reminderAt(48, timeScale)).toBeUndefined();
  });

  it.each([0.5, 1, 3])('no ritmo %s, quem já escolheu os Votos é lembrado na hora', (timeScale) => {
    const chosen = (draft: GameState) => (draft.vows.closesAtMs = YEAR + HOUR);
    expect(reminderAt(0.9, timeScale, chosen)).toBeNull();
    expect(reminderAt(1, timeScale, chosen)).toBe(promiseTexts.reminder);
  });

  it('some com a promessa feita', () => {
    const state = accepted(
      spring((draft) => (draft.vows.closesAtMs = 0)),
      'openDoors',
    ).state;
    expect(promiseView(state)?.reminder).toBeNull();
  });
});

it('a frase do objetivo diz o mesmo número que a conta', () => {
  for (const { goal, measure } of promises) {
    expect(goal.match(/\d+/)?.[0]).toBe('target' in measure ? String(measure.target) : undefined);
  }
});

describe('o cumprimento', () => {
  it('a que se conta se cumpre na hora, uma vez, sem mexer na pontuação', () => {
    const state = spring((draft) => (draft.stats['chronicle:cardsAnswered'] = 8));
    const { state: kept, events } = accepted(state, 'openDoors');
    expect(events.map((event) => event.type)).toEqual(['promiseMade', 'promiseKept']);
    expect(promiseView(kept)?.text).toContain('Senhor da Porta Aberta');
    const score = (game: GameState) =>
      calculateYearScore(game, calendarAt(game.lastProcessedAt)).score;
    expect(score(kept)).toBe(score(state));
    const later = advanceTo(kept, kept.lastProcessedAt + 2 * DAY);
    expect(later.events.filter((event) => event.type === 'promiseKept')).toEqual([]);
  });

  it('a do ano inteiro só se sabe na virada, e a escassez a desfaz em silêncio', () => {
    const eve = (scarce: boolean) => {
      const state = gameAt(YEAR - DAY, (draft) => {
        roomy(draft);
        draft.settlement.resources.food = 900_000;
        draft.settlement.resources.wood = 900_000;
        draft.promise = { year: 1, promiseId: 'warmHearths', fulfilledAtMs: null };
        if (scarce) draft.stats['chronicle:scarcity'] = 1;
      });
      return advanceTo(state, YEAR);
    };
    const kept = eve(false).events.filter((event) => event.type === 'promiseKept');
    expect(kept).toHaveLength(1);
    expect(kept[0]!.text).toContain('Ano 1');
    expect(eve(true).events.some((event) => event.type === 'promiseKept')).toBe(false);
  });
});
