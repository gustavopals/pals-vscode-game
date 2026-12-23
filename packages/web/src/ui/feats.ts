import type { GameEvent, ViewState } from '@lotg/protocol';

export type FeatInfo = NonNullable<ViewState['feats']>['catalog'][number];
/** O que um selo mostra; `note` é o progresso ou o alcance, já em palavras. */
export type SealFeat = Pick<FeatInfo, 'id' | 'label' | 'description' | 'earned'> & {
  note?: string | undefined;
  /** A frase de um Feito longo já ganho. */
  phrase?: string | undefined;
};

const yearOf = (event: GameEvent) => Number(event.data.year ?? 1);
const text = (value: unknown) => (typeof value === 'string' ? value : '');

/** O último ano com o evento de encerramento à mão, para quando nenhum ano foi escolhido. */
export function lastEndedYear(events: readonly GameEvent[] = []): number | null {
  const years = events.filter((event) => event.type === 'yearEnded').map(yearOf);
  return years.length === 0 ? null : Math.max(...years);
}

/**
 * Os Feitos que pontuam em um ano encerrado: os da visão, na ordem dela, marcados pelo que o
 * evento `yearEnded` diz que foi ganho. Um Feito ganho que a visão não conhece entra no fim, sem
 * nome inventado. Vazio quando falta o evento do ano ou o catálogo (uma visão antiga em cache).
 */
export function yearFeats(
  year: number | null,
  events: readonly GameEvent[] = [],
  feats: ViewState['feats'],
): SealFeat[] {
  const ended = [...events]
    .reverse()
    .find((event) => event.type === 'yearEnded' && yearOf(event) === year);
  if (ended === undefined || feats === undefined || typeof ended.data.feats !== 'string') {
    return [];
  }
  const scoring = feats.catalog.filter((feat) => feat.scoring);
  const earned = ended.data.feats.split(',').filter((id) => id !== '');
  return [
    ...scoring.map(({ id, label, description }) => ({
      id,
      label,
      description,
      earned: earned.includes(id),
    })),
    ...earned
      .filter((id) => !scoring.some((feat) => feat.id === id))
      .map((id) => ({ id, label: 'Outro Feito', description: '', earned: true })),
  ];
}

/** Os Feitos de coleção ganhos em um ano, com o título que o evento traz. Só o que foi ganho. */
export function collectionFeats(
  year: number | null,
  events: readonly GameEvent[] = [],
  feats: ViewState['feats'],
): { title: string; feats: SealFeat[] } {
  const earned = events.filter((event) => event.type === 'featEarned' && yearOf(event) === year);
  return {
    title: text(earned[0]?.data.section),
    feats: earned.map((event) => {
      const id = text(event.data.id);
      const known = feats?.catalog.find((feat) => feat.id === id);
      return {
        id,
        label: text(event.data.label),
        description: known?.description ?? '',
        phrase: known?.phrase,
        earned: true,
      };
    }),
  };
}

/** O catálogo do Reino: os ganhos primeiro, com o alcance e o progresso de cada um. */
export function kingdomFeats(feats: NonNullable<ViewState['feats']>): SealFeat[] {
  const seals = feats.catalog.map(
    ({ id, label, description, earned, scope, progress, phrase }) => ({
      id,
      label,
      description,
      earned,
      phrase: earned ? phrase : undefined,
      note:
        (scope === 'year' ? 'Do ano' : 'Da casa') +
        (progress === undefined ? '' : ` · ${progress.current} de ${progress.total}`),
    }),
  );
  return [...seals.filter((feat) => feat.earned), ...seals.filter((feat) => !feat.earned)];
}
