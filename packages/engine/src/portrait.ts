import { BUILDING_IDS } from '@lotg/content';

import { calendarAt } from './clock';
import { emit } from './chronicle';
import type { GameEvent, GameState } from './types';

/**
 * O retrato do feudo no fim de cada estação (v0.6, Fase D): é dele que a Crônica do Ano faz os
 * quatro quadros. Só leva o que o dono já via na tela naquele instante, e vai no evento, sem nada no
 * estado. Do primeiro ano inteiro da regra em diante, para um ano nunca ter só dois quadros.
 */
export function recordSeasonPortrait(draft: GameState, atMs: number, events: GameEvent[]): void {
  // A virada já pertence à estação seguinte.
  const { year, season } = calendarAt(atMs - 1);
  if (year < draft.rules.bonds) {
    return;
  }
  const { settlement, map, army } = draft;
  emit(events, draft, atMs, 'seasonPortrait', {
    year,
    season: season.id,
    levels: BUILDING_IDS.filter((id) => settlement.buildings[id] > 0)
      .map((id) => `${id}:${settlement.buildings[id]}`)
      .join(','),
    famine: settlement.famine === null ? 0 : 1,
    outposts: map.outposts.map((post) => post.status).join(','),
    garrison: Object.values(army.units).some((count) => count > 0) ? 1 : 0,
  });
}
