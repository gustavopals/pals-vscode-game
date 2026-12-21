import { balance, scoringFeats, featRules, yearChronicleTexts, type FeatId } from '@lotg/content';
import type { CalendarDate } from './clock';
import type { GameState, YearProgress } from './types';
import { yearPopulationMax, yearStat } from './yearStats';

const { metrics, renown } = yearChronicleTexts;

/** A data identifica o ano em apuração, inclusive no instante da virada. */
export function calculateYearScore(state: GameState, { year, season }: CalendarDate) {
  const fromAutumn = season.id === 'autumn' || season.id === 'winter';
  const result = state.stats[`siegeResult:${year}`];
  const won = result === 1 || result === 2;
  const achieved: Record<FeatId, boolean> = {
    firstWinter: won,
    intactWall: result === 2,
    hordeKingslayer: fromAutumn && result !== undefined && yearStat(state, 'warlordsSlain') > 0,
    feint: won && yearStat(state, 'feint') === 1,
    saboteur: fromAutumn && yearStat(state, 'sabotages') >= featRules.sabotagesPerYear,
    rescue: yearStat(state, 'heroesRescued') > 0,
  };
  const earned = scoringFeats.filter((feat) => achieved[feat.id]);
  const populationMax = yearPopulationMax(state);
  const battlesWon = yearStat(state, 'battlesWon');
  const expeditions = yearStat(state, 'expeditions');
  const cards = yearStat(state, 'cards');
  const w = balance.score;
  const limited = year >= state.rules.renown;
  const breakdown: YearProgress['breakdown'] = [
    { label: metrics.populationMax, points: populationMax * w.populationMax },
    { label: metrics.battlesWon, points: battlesWon * w.battlesWon },
    {
      label: limited
        ? renown.limited.replace('{limite}', String(w.expeditionLimit))
        : metrics.expeditions,
      points: (limited ? Math.min(expeditions, w.expeditionLimit) : expeditions) * w.expeditions,
    },
    { label: metrics.cards, points: cards * w.cards },
  ];
  if (won) breakdown.push({ label: renown.siege, points: w.siegeVictory });
  if (result === 2) breakdown.push({ label: renown.glorious, points: w.siegeGlorious });
  for (const feat of earned) breakdown.push({ label: feat.label, points: w.feat });
  const score = breakdown.reduce((sum, row) => sum + row.points, 0);
  return {
    score,
    breakdown,
    fromAutumn,
    earned: earned.map((f) => f.id),
    populationMax,
    battles: yearStat(state, 'battles'),
    battlesWon,
    expeditions,
    cards,
    result,
  };
}

function nextFeat(state: GameState, fromAutumn: boolean): string | null {
  if (!yearStat(state, 'heroesRescued') && state.guild.heroes.some((h) => h.status === 'captured'))
    return renown.rescue;
  if (!fromAutumn || !state.map.tiles.hordeFortress?.threatActive) return null;
  const remaining = featRules.sabotagesPerYear - yearStat(state, 'sabotages');
  if (remaining <= 0) return null;
  return remaining === 1
    ? renown.lastSabotage
    : renown.sabotage.replace('{quantidade}', String(remaining));
}

export function yearProgress(state: GameState, date: CalendarDate): YearProgress {
  const { year } = date;
  const { score, breakdown, fromAutumn } = calculateYearScore(state, date);
  return {
    year,
    score,
    breakdown,
    previousScore: year === 1 ? null : (state.stats.yearScore ?? null),
    record: state.stats.renownRecord ?? null,
    nextFeat: nextFeat(state, fromAutumn),
  };
}
