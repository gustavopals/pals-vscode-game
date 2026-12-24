import { BLESSING_IDS, offerings } from '@lotg/content';

import { academyReminder } from './academy';
import { emit } from './chronicle';
import { nextDayBoundary, YEAR_MS, yearOf } from './clock';
import { amountsData, missingResources, payResources } from './construction';
import { costView } from './costView';
import { siegeOver } from './gates';
import { blessed } from './offerings';
import { reject } from './rejections';
import type { BlessingId, GameEvent, GameState, OfferingView, Rejection } from './types';

function sanctuary(state: GameState) {
  return Object.entries(state.map.hexes).find(
    ([, h]) => h && h.fog !== 'unknown' && h.terrain === 'sanctuary',
  )?.[0];
}

function cost(state: GameState) {
  const level = state.settlement.buildings.townHall;
  const { food, gold } = offerings.costPerLevel;
  return { food: food * level, gold: gold * level };
}

function previous(state: GameState, year: number): BlessingId | null {
  return state.offering?.year === year - 1 ? state.offering.blessingId : null;
}

function closed(state: GameState, year: number): Rejection | null {
  if (year < state.rules.renown) return reject('ALTAR_CLOSED');
  if (state.offering?.year === year) return reject('ALREADY_OFFERED');
  if (nextDayBoundary(state.lastProcessedAt) >= year * YEAR_MS) return reject('OFFERING_LATE');
  return null;
}

function blocked(state: GameState, year: number, id: BlessingId): Rejection | null {
  if (id === 'vigil' && siegeOver(state, year)) {
    return reject('VIGIL_ENDED');
  }
  if (id === previous(state, year)) return reject('BLESSING_REPEATED');
  const missing = missingResources(state, cost(state));
  return missing ? reject('INSUFFICIENT_RESOURCES', { missing }) : null;
}

export function makeOffering(
  state: GameState,
  year: unknown,
  id: unknown,
  now: number,
  events: GameEvent[],
): Rejection | null {
  if (typeof year !== 'number' || year !== yearOf(now)) return reject('OFFERING_YEAR');
  if (!sanctuary(state)) return reject('SANCTUARY_HIDDEN');
  const blessingId = BLESSING_IDS.find((b) => b === id);
  if (!blessingId) return reject('INVALID_BLESSING');
  const reason = closed(state, year) ?? blocked(state, year, blessingId);
  if (reason) return reason;
  const price = cost(state);
  payResources(state, price);
  const activeFromMs = nextDayBoundary(now);
  state.offering = { year, blessingId, previousId: previous(state, year), activeFromMs };
  emit(
    events,
    state,
    now,
    'offeringMade',
    { year, blessingId, activeFromMs, ...amountsData('spent', price) },
    { recompensa: offerings[blessingId].label },
  );
  return null;
}

export function offeringView(state: GameState): OfferingView | undefined {
  const hex = sanctuary(state);
  if (!hex) return undefined;
  const year = yearOf(state.lastProcessedAt);
  const base = { hex, year, options: [], cost: [], reminder: null };
  const reason = closed(state, year);
  if (reason) {
    if (reason.code === 'ALREADY_OFFERED' && state.offering) {
      const id = state.offering.blessingId;
      const b = offerings[id];
      const status = (blessed(state, id) ? offerings.active : offerings.pending).replace(
        '{nome}',
        b.label,
      );
      return { ...base, text: `${status} ${b.effect}` };
    }
    return { ...base, text: reason.message };
  }
  const options = BLESSING_IDS.flatMap((id) => {
    const block = blocked(state, year, id);
    const { label, effect } = offerings[id];
    return block?.code === 'VIGIL_ENDED'
      ? []
      : [{ id, label, effect, blockedReason: block?.message ?? null }];
  });
  return {
    ...base,
    text: offerings.description,
    cost: costView(state, cost(state)),
    options,
    reminder:
      // Um pedido por vez: no meio do ano é a vez da Academia.
      academyReminder(state) === null &&
      state.vows.closesAtMs <= state.lastProcessedAt &&
      options.some((o) => !o.blockedReason)
        ? offerings.reminder
        : null,
  };
}
