import { legacyPoints, vowsForYear } from './vows';

import { emit } from './chronicle';
import { calendarAt } from './clock';
import type { GameEvent, GameState } from './types';
import { resetYearStats } from './yearStats';
import { calculateYearScore } from './yearScore';

/** Fecha o ano antes da abertura do seguinte e de restoreTiles, sem sorteio nem lista nova no estado. */
export function endYear(draft: GameState, atMs: number, events: GameEvent[]): void {
  // A virada já pertence à primavera seguinte. Os habitantes são os de agora.
  const date = calendarAt(atMs - 1);
  const { year } = date;
  const { score, earned, populationMax, battles, battlesWon, expeditions, cards, result } =
    calculateYearScore(draft, date);
  const taken = vowsForYear(draft, year);
  draft.stats.yearScore = score;
  draft.stats.renownRecord = Math.max(draft.stats.renownRecord ?? 0, score);
  draft.stats.yearFeats = earned.length;
  draft.stats.yearsEnded = (draft.stats.yearsEnded ?? 0) + 1;
  emit(
    events,
    draft,
    atMs,
    'yearEnded',
    {
      year,
      populationMax,
      battles,
      battlesWon,
      expeditions,
      cards,
      siegeResult:
        result === 0 ? 'fall' : result === 1 ? 'victory' : result === 2 ? 'glorious' : 'none',
      score,
      feats: earned.join(','),
      ...(taken.length === 0 ? {} : { vows: taken.join(','), legacy: legacyPoints(score, taken) }),
    },
    { ano: year, pontos: score },
  );
  resetYearStats(draft);
}
