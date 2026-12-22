import { exactObject, listOf, literal, nullable, positive, text, type Shape } from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV50 } from './v50';

const yearsShape = exactObject({
  lived: listOf(exactObject({ id: text, year: positive })),
  next: nullable(text),
});

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

type Years = { lived: { id: string; year: number }[]; next: string | null };

/** Depois do primeiro, todo ano tem nome, e nenhum ano ganha nome antes de começar. */
const coherent = ({ lived, next }: Years, year: number): boolean =>
  next !== '' &&
  lived.every(
    (entry, index) =>
      entry.id !== '' &&
      entry.year <= year &&
      (index === 0 || entry.year === lived[index - 1]!.year + 1),
  );

export const stateV51: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.rules)) return `${at('rules')}: raiz sem regras`;
  if (!object(value.council) || !Array.isArray(value.council.pending)) {
    return `${at('council')}: raiz sem Conselho`;
  }
  const { years, ...rest } = value;
  const { years: rule, ...rules } = value.rules;
  const { seenLastYear, ...council } = value.council;
  // A opção do ano é um campo a mais da carta na mesa: conferido aqui e tirado para a forma da v50.
  const pending: unknown[] = [];
  for (const [index, card] of value.council.pending.entries()) {
    if (object(card) && Object.hasOwn(card, 'year')) {
      const { year, ...plain } = card;
      if (typeof year !== 'string' || year === '') {
        return `${at('council')}.pending[${index}].year: esperava um texto`;
      }
      pending.push(plain);
    } else {
      pending.push(card);
    }
  }
  return (
    literal(51)(value.schemaVersion, at('schemaVersion')) ??
    positive(rule, at('rules.years')) ??
    yearsShape(years, at('years')) ??
    listOf(text)(seenLastYear, at('council.seenLastYear')) ??
    stateV50({ ...rest, schemaVersion: 50, rules, council: { ...council, pending } }, path) ??
    (coherent(years as Years, (value.clock as { year: number }).year)
      ? null
      : `${at('years')}: os anos com nome não vêm em sequência`)
  );
};

export const v50ToV51: MigrationStep = {
  from: 50,
  shape: stateV50,
  summary:
    'Abre a lista dos anos com nome, que começam no ano seguinte, e a das cartas em descanso.',
  migrate: (state) => ({
    ...state,
    schemaVersion: 51,
    rules: {
      ...(state.rules as StoredState),
      years: (state.clock as { year: number }).year + 1,
    },
    years: { lived: [], next: null },
    council: { ...(state.council as StoredState), seenLastYear: [] },
  }),
};
