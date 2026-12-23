import { promiseRules, promises, promiseTexts, type YearPromise } from '@lotg/content';

import { emit } from './chronicle';
import { nextSeasonBoundary, seasonAt, seasonStartAt, yearOf } from './clock';
import { countPromise } from './longFeats';
import { reject } from './rejections';
import type { GameEvent, GameState, PromiseView, Rejection } from './types';
import { yearPopulationMax, yearStat } from './yearStats';

/**
 * A Promessa do Ano (v0.6, Fase C): uma intenção por ano, dita na primavera. Lê as contas do ano
 * que já existem e não muda nenhuma: não dá ponto, recurso, moral nem Legado.
 */

/** As três deste ano, em rodízio pela ordem do conteúdo. */
export function promisesOf(year: number): readonly YearPromise[] {
  return Array.from(
    { length: promiseRules.perYear },
    (_, index) => promises[((year - 1) * promiseRules.perYear + index) % promises.length]!,
  );
}

function measured(
  state: GameState,
  promise: YearPromise,
): { current: number; total: number } | null {
  const { measure } = promise;
  if (measure.kind === 'noScarcity') {
    return null;
  }
  const current =
    measure.kind === 'population' ? yearPopulationMax(state) : yearStat(state, measure.kind);
  return { current: Math.min(current, measure.target), total: measure.target };
}

const current = (state: GameState) => {
  const made = state.promise;
  const promise = made && promises.find((entry) => entry.id === made.promiseId);
  return made && promise ? { made, promise } : null;
};

function closed(state: GameState, atMs: number): Rejection | null {
  const year = yearOf(atMs);
  if (state.promise?.year === year) return reject('ALREADY_PROMISED');
  if (year < state.rules.memory || seasonAt(atMs).id !== 'spring') return reject('PROMISE_CLOSED');
  return null;
}

export function makePromise(
  draft: GameState,
  year: unknown,
  promiseId: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  if (year !== yearOf(nowMs)) return reject('PROMISE_YEAR');
  const reason = closed(draft, nowMs);
  if (reason !== null) return reason;
  const promise = promisesOf(year as number).find((entry) => entry.id === promiseId);
  if (promise === undefined) return reject('INVALID_PROMISE');
  draft.promise = { year: year as number, promiseId: promise.id, fulfilledAtMs: null };
  emit(
    events,
    draft,
    nowMs,
    'promiseMade',
    { year: year as number, promiseId: promise.id },
    { promessa: promise.label },
  );
  return null;
}

function fulfil(draft: GameState, promise: YearPromise, atMs: number, events: GameEvent[]): void {
  const made = draft.promise!;
  made.fulfilledAtMs = atMs;
  emit(
    events,
    draft,
    atMs,
    'promiseKept',
    { year: made.year, promiseId: promise.id },
    { titulo: promise.title, ano: made.year },
    promise.chronicle,
  );
  countPromise(draft, atMs, events);
}

/** Ao fim de todo instante e de toda ordem: a que se conta se cumpre na hora. */
export function settlePromise(draft: GameState, atMs: number, events: GameEvent[]): void {
  const now = current(draft);
  if (now === null || now.made.fulfilledAtMs !== null || now.made.year !== draft.clock.year) return;
  const progress = measured(draft, now.promise);
  if (progress !== null && progress.current >= progress.total) {
    fulfil(draft, now.promise, atMs, events);
  }
}

/** No fecho do ano, antes de as contas zerarem: a que só se sabe no fim, e a última chance. */
export function closePromiseYear(
  draft: GameState,
  year: number,
  scarce: boolean,
  atMs: number,
  events: GameEvent[],
): void {
  const now = current(draft);
  if (now === null || now.made.fulfilledAtMs !== null || now.made.year !== year) return;
  const progress = measured(draft, now.promise);
  if (progress === null ? !scarce : progress.current >= progress.total) {
    fulfil(draft, now.promise, atMs, events);
  }
}

/**
 * A virada do ano já pede os Votos, e o lembrete espera a janela deles fechar. Ela dura 24 h reais:
 * no ritmo Rápido, mais do que a primavera inteira. Por isso a espera nunca passa do meio da
 * estação, que é quando a janela fecha no ritmo Normal.
 */
function reminderDue(state: GameState, now: number): boolean {
  const halfway = (seasonStartAt(now) + nextSeasonBoundary(now)) / 2;
  return now >= Math.min(state.vows.closesAtMs, halfway);
}

/** Ausente antes da regra e quando não há nada a prometer nem a acompanhar. */
export function promiseView(state: GameState): PromiseView | undefined {
  const now = state.lastProcessedAt;
  const year = yearOf(now);
  const entry = current(state);
  if (entry !== null && entry.made.year === year) {
    const { made, promise } = entry;
    const progress = measured(state, promise);
    const fulfilled = made.fulfilledAtMs !== null;
    return {
      year,
      text: fulfilled
        ? promiseTexts.fulfilled.replace('{titulo}', promise.title)
        : promiseTexts.underway.replace('{promessa}', promise.label.toLowerCase()),
      options: [],
      made: {
        id: promise.id,
        label: promise.label,
        goal: promise.goal,
        title: promise.title,
        fulfilled,
        ...(progress === null ? {} : { progress }),
      },
      reminder: null,
    };
  }
  if (closed(state, now) !== null) return undefined;
  return {
    year,
    text: promiseTexts.description,
    options: promisesOf(year).map(({ id, label, goal, title }) => ({ id, label, goal, title })),
    made: null,
    reminder: reminderDue(state, now) ? promiseTexts.reminder : null,
  };
}
