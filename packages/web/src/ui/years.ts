import type { ViewState } from '@lotg/protocol';

/**
 * Os anos com nome (v0.7, Fase B), como a visão os conta: o de agora, os que passaram e, no fim do
 * outono, um sinal do que vem. O sinal não diz qual é, e aqui ele nunca ganha identificador.
 */
export type YearsView = ViewState['years'];

/** Um ano com nome: `id` escolhe o emblema e falta quando o servidor não o manda. */
export type NamedYear = { year: number; id: string | undefined; title: string; text?: string };

export const YEAR_SECTION = 'kingdom-year';

export function currentYear(view: Pick<ViewState, 'years' | 'calendar'>): NamedYear | null {
  const current = view.years?.current ?? null;
  return current === null
    ? null
    : {
        year: view.calendar.year,
        id: current.id,
        title: current.title,
        text: current.text,
      };
}

export const pastYears = (years: YearsView): NamedYear[] =>
  (years?.past ?? []).map(({ year, id, title }) => ({ year, id, title }));

/** O nome de um ano já encerrado; `null` antes do primeiro com nome. */
export const pastYear = (years: YearsView, year: number): NamedYear | null =>
  pastYears(years).find((entry) => entry.year === year) ?? null;
