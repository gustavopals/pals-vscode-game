import { offerings } from '@lotg/content';

import { YEAR_MS } from './clock';
import type { BlessingId, GameState } from './types';

export function blessed(state: GameState, id: BlessingId, at = state.lastProcessedAt): boolean {
  const o = state.offering;
  return (
    o?.blessingId === id &&
    o.year >= state.rules.renown &&
    at >= o.activeFromMs &&
    at < o.year * YEAR_MS
  );
}

export function blessedWage(state: GameState, base: number, at = state.lastProcessedAt): number {
  const { num, den } = offerings.road.wage;
  return blessed(state, 'road', at) ? Math.floor((base * num) / den) : base;
}
