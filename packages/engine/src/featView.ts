import { collectionFeats, featRules, scoringFeats, yearChronicleTexts } from '@lotg/content';

import { featKey } from './chronicle';
import { knownLands } from './feats';
import { rumorStarted } from './featStreaks';
import { longFeatViews } from './longFeats';
import { isThreatWatched } from './threat';
import type { FeatView, GameState } from './types';
import { yearStat } from './yearStats';

const STREAK_TOTALS: Partial<Record<string, number>> = {
  belovedLord: featRules.belovedDays,
  wordGiven: featRules.answeredCards,
  noStepBack: featRules.repelledRaids,
};

/**
 * Monta o catálogo visível de Feitos (os seis antigos e os novos não ocultos), os destaques
 * mais próximos de concluir e a linha de próximo Feito da aba Hoje, sem expor segredos nem
 * rumores antes da condição começar.
 */
export function featView(
  state: GameState,
  year: number,
  earnedScoring: readonly string[],
  fromAutumn: boolean,
): { feats: { catalog: FeatView[]; highlights: string[] }; nextFeat: string | null } {
  const catalog: FeatView[] = scoringFeats.map((feat) => ({
    ...feat,
    scoring: true,
    scope: 'year',
    earned: earnedScoring.includes(feat.id),
  }));
  for (const feat of collectionFeats) {
    const { id, label, description, scope, visibility } = feat;
    const won = Boolean(state.stats[featKey(feat)]);
    if (!won && visibility === 'rumor' && !rumorStarted(state, id, year)) continue;
    catalog.push({ id, label, description, scoring: false, scope, earned: won });
  }
  catalog.push(...longFeatViews(state));
  for (const feat of catalog) {
    const streakTotal = STREAK_TOTALS[feat.id];
    if (streakTotal !== undefined) {
      feat.progress = {
        current: feat.earned
          ? streakTotal
          : Math.min(state.stats[`streak:${feat.id}`] ?? 0, streakTotal),
        total: streakTotal,
      };
    }
    if (feat.id === 'cartographer') {
      feat.progress = knownLands(state);
    }
    if (
      feat.id === 'saboteur' &&
      fromAutumn &&
      (feat.earned || (isThreatWatched(state) && state.map.tiles.hordeFortress?.threatActive))
    ) {
      feat.progress = {
        current: Math.min(yearStat(state, 'sabotages'), featRules.sabotagesPerYear),
        total: featRules.sabotagesPerYear,
      };
    }
  }
  // Fração concluída por multiplicação cruzada inteira; empates mantêm a ordem do catálogo.
  const candidates = catalog
    .flatMap((feat) =>
      !feat.earned && feat.progress ? [{ ...feat, progress: feat.progress }] : [],
    )
    .sort((a, b) => b.progress.current * a.progress.total - a.progress.current * b.progress.total);
  const highlights = candidates.slice(0, featRules.highlights).map((feat) => feat.id);
  const next = candidates[0];
  const nextFeat = next
    ? yearChronicleTexts.next
        .replace('{feito}', next.label)
        .replace('{atual}', String(next.progress.current))
        .replace('{total}', String(next.progress.total))
    : null;
  return { feats: { catalog, highlights }, nextFeat };
}
