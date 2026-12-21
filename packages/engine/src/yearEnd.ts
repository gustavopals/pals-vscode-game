import { legacyPoints, vowsForYear } from './vows';

import { earnFeat, emit } from './chronicle';
import { calendarAt } from './clock';
import { closePromiseYear } from './promises';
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
  // Só um ano inteiro observado comprova que não houve escassez.
  if (
    year >= draft.rules.renown &&
    !draft.stats['chronicle:scarcity'] &&
    !draft.settlement.famine &&
    !draft.settlement.cold
  ) {
    earnFeat(events, draft, atMs, 'fullGranary', year);
  }
  const scarce =
    draft.stats['chronicle:scarcity'] !== undefined ||
    draft.settlement.famine !== null ||
    draft.settlement.cold !== null;
  closePromiseYear(draft, year, scarce, atMs, events);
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
