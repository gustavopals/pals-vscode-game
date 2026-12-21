import { featRules, type CollectionFeatId } from '@lotg/content';

import type { GameEventType, GameState } from './types';

/**
 * Avança ou zera uma sequência de Feito da casa (`streak:<id>`). Depois que o Feito foi
 * conquistado, a sequência fica travada no total e não volta a disparar.
 */
export function advanceFeatStreak(
  state: GameState,
  id: CollectionFeatId,
  success: boolean,
  total: number,
): boolean {
  if (state.stats[`house:${id}`]) return false;
  const key = `streak:${id}`;
  const current = state.stats[key] ?? 0;
  if (current >= total) return false;
  if (!success) {
    delete state.stats[key];
    return false;
  }
  state.stats[key] = current + 1;
  return state.stats[key] === total;
}

/**
 * Rumores só entram na visão e podem sair quando a condição pública que os abre já começou:
 * ala perdida em combate no Cerco corrente (`Por Um Fio`) ou Queda no ano anterior (`Das Cinzas`).
 */
export function rumorStarted(state: GameState, id: CollectionFeatId, year: number): boolean {
  switch (id) {
    case 'byAThread':
      return state.stats['chronicle:wingLost'] === 1;
    case 'fromTheAshes':
      return state.stats[`siegeResult:${year - 1}`] === 0;
    default:
      return false;
  }
}

/**
 * Sequências guiadas pela resolução real de eventos (cartas e incursões, inclusive as que a
 * Paliçada segura em R1).
 */
export function resolvedFeatStreak(
  state: GameState,
  type: GameEventType,
): CollectionFeatId | undefined {
  switch (type) {
    case 'cardAnswered':
    case 'cardExpired':
      return advanceFeatStreak(state, 'wordGiven', type === 'cardAnswered', featRules.answeredCards)
        ? 'wordGiven'
        : undefined;
    case 'raidRepelled':
    case 'raidSuffered':
      return advanceFeatStreak(
        state,
        'noStepBack',
        type === 'raidRepelled',
        featRules.repelledRaids,
      )
        ? 'noStepBack'
        : undefined;
    default:
      return undefined;
  }
}

/**
 * Marca escassez no ano corrente para `Celeiro Cheio`. Um ano que abre com fome vinda da virada
 * já conta escassez; o frio do inverno anterior que só degela no instante exato da primavera não.
 */
export function recordScarcityForFeat(
  state: GameState,
  type: GameEventType,
  atMs: number,
  data: Record<string, string | number>,
): void {
  if (
    type === 'famineStarted' ||
    type === 'coldStarted' ||
    type === 'famineEnded' ||
    (type === 'yearStarted' && state.settlement.famine !== null) ||
    (type === 'coldEnded' && (data.reason !== 'thaw' || atMs > state.clock.yearStartMs))
  ) {
    state.stats['chronicle:scarcity'] = 1;
  }
}
