import type { GameEvent, ViewState } from '@lotg/protocol';

export type FeatInfo = NonNullable<ViewState['feats']>[number];
export type YearFeat = FeatInfo & { earned: boolean };

const yearOf = (event: GameEvent) => Number(event.data.year ?? 1);

/** O último ano com o evento de encerramento à mão, para quando nenhum ano foi escolhido. */
export function lastEndedYear(events: readonly GameEvent[] = []): number | null {
  const years = events.filter((event) => event.type === 'yearEnded').map(yearOf);
  return years.length === 0 ? null : Math.max(...years);
}

/**
 * Os Feitos de um ano encerrado: os da visão, na ordem dela, marcados pelo que o evento
 * `yearEnded` diz que foi ganho. Um Feito ganho que a visão não conhece entra no fim, sem nome
 * inventado. Vazio quando falta o evento do ano ou a lista da visão (uma visão antiga em cache).
 */
export function yearFeats(
  year: number | null,
  events: readonly GameEvent[] = [],
  feats: ViewState['feats'],
): YearFeat[] {
  const ended = [...events]
    .reverse()
    .find((event) => event.type === 'yearEnded' && yearOf(event) === year);
  if (ended === undefined || feats === undefined || typeof ended.data.feats !== 'string') {
    return [];
  }
  const earned = ended.data.feats.split(',').filter((id) => id !== '');
  return [
    ...feats.map((feat) => ({ ...feat, earned: earned.includes(feat.id) })),
    ...earned
      .filter((id) => !feats.some((feat) => feat.id === id))
      .map((id) => ({ id, label: 'Outro Feito', description: '', earned: true })),
  ];
}
