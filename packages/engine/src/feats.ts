import { featRules } from '@lotg/content';

import { earnFeat } from './chronicle';
import { advanceFeatStreak } from './featStreaks';
import { hexDistance, mapCoordinates } from './hexmap';
import type { GameEvent, GameState } from './types';

const CARTOGRAPHER_LANDS = mapCoordinates.filter(
  ({ q, r }) => hexDistance(q, r) <= featRules.cartographerRadius,
);

const CARTOGRAPHER_KEYS = new Set(CARTOGRAPHER_LANDS.map(({ q, r }) => `${q},${r}`));

export function isCartographerLand(key: string): boolean {
  return CARTOGRAPHER_KEYS.has(key);
}

/** Conta os hexágonos explorados ou reivindicados até a distância do Cartógrafo (inclui a sede). */
export function knownLands(state: GameState): { current: number; total: number } {
  const current = CARTOGRAPHER_LANDS.filter(({ q, r }) => {
    const fog = state.map.hexes[`${q},${r}`]?.fog;
    return fog === 'explored' || fog === 'claimed';
  }).length;
  return { current, total: CARTOGRAPHER_LANDS.length };
}

/** Concede `Cartógrafo` uma única vez por partida quando todo o raio 3 está conhecido. */
export function settleCartographer(state: GameState, atMs: number, events: GameEvent[]): void {
  if (state.stats['house:cartographer']) return;
  const { current, total } = knownLands(state);
  if (current === total) earnFeat(events, state, atMs, 'cartographer');
}

/** Conta cada virada de dia com moral no patamar de `Senhor Amado` e zera quando cair abaixo. */
export function recordMoraleDay(state: GameState, atMs: number, events: GameEvent[]): void {
  if (
    advanceFeatStreak(
      state,
      'belovedLord',
      state.settlement.morale >= featRules.belovedMorale,
      featRules.belovedDays,
    )
  ) {
    earnFeat(events, state, atMs, 'belovedLord');
  }
}
